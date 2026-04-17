"""
preprocess_dataset.py
---------------------
Loads ESConv from Hugging Face, labels user turns from conversation `emotion_type`,
optional semantic agreement filter via sentence embeddings, writes processed.csv + label_map.json.
"""

from __future__ import annotations

import csv
import json
import os
import re
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(SCRIPT_DIR)
OUTPUT_CSV = os.path.join(ROOT_DIR, "data", "processed.csv")
LABEL_MAP_PATH = os.path.join(ROOT_DIR, "data", "label_map.json")
HF_DATASET = "thu-coai/esconv"

MIN_TURN_LEN = 15
MAX_ROWS = 200_000

# Cosine similarity thresholds (MiniLM-scale; tune if needed)
SEMANTIC_MIN_SIM = 0.28
SEMANTIC_MARGIN = 0.04
# If no encoder: skip semantic filter. If encoder: turns below this max sim → label neutral (0)
NEUTRAL_MAX_PROTO_SIM = 0.22

sys.path.insert(0, os.path.join(ROOT_DIR, "backend"))
from ai.label_taxonomy import (  # noqa: E402
    conversation_label_id,
    label_map_for_json,
    LABEL_ID_TO_NAME,
)

# Prototype utterances per class for embedding agreement (not keyword rules)
PROTOTYPE_TEXTS: dict[int, list[str]] = {
    0: [
        "I'm doing fine overall.",
        "Nothing serious is bothering me right now.",
        "Things are okay today.",
    ],
    1: [
        "I feel anxious and on edge.",
        "I keep worrying and can't calm my thoughts.",
        "I feel panic when I think about what could go wrong.",
    ],
    2: [
        "I'm overwhelmed and under a lot of pressure.",
        "I'm frustrated and angry about everything piling up.",
        "I have too much on my plate and can't cope.",
    ],
    3: [
        "I feel hopeless and empty most of the time.",
        "I have no energy and life feels pointless.",
        "I've felt numb and down for a long stretch.",
    ],
    4: [
        "I'm heartbroken and grieving a loss.",
        "I feel deeply sad about what happened.",
        "I miss them and cry when I think about it.",
    ],
}


def clean(text: str) -> str:
    text = re.sub(r"\s+", " ", text)
    text = text.replace('"', "").replace("'", "").strip()
    return text


def normalize_turn_text(turn) -> str:
    if isinstance(turn, str):
        return clean(turn)
    if not isinstance(turn, dict):
        return ""
    for key in ("content", "text", "utterance", "value"):
        if key in turn and turn[key]:
            return clean(str(turn[key]))
    return ""


def is_user_turn(turn) -> bool:
    if not isinstance(turn, dict):
        return False
    role = str(turn.get("speaker", turn.get("from", turn.get("role", "")))).lower()
    return role in {"seeker", "user", "human", "usr", "client"}


def iter_user_turns(example: dict):
    dialog = example.get("dialog", example.get("conversation", example.get("conversations", [])))
    if not isinstance(dialog, list):
        return
    for turn in dialog:
        text = normalize_turn_text(turn)
        if not text or not is_user_turn(turn):
            continue
        if len(text) < MIN_TURN_LEN:
            continue
        yield text


def _load_semantic_encoder():
    try:
        from sentence_transformers import SentenceTransformer
    except ImportError:
        return None, None
    model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
    return model, "sentence-transformers"


def _build_class_prototype_matrix(model):
    import numpy as np

    labels_sorted = sorted(PROTOTYPE_TEXTS.keys())
    embs = []
    for lid in labels_sorted:
        texts = PROTOTYPE_TEXTS[lid]
        v = model.encode(texts, convert_to_numpy=True, show_progress_bar=False)
        centroid = v.mean(axis=0)
        centroid = centroid / (np.linalg.norm(centroid) + 1e-9)
        embs.append(centroid)
    return np.stack(embs, axis=0), labels_sorted


def semantic_keep(text: str, assigned_id: int, model, proto_matrix, label_order) -> bool:
    """Return True if utterance is semantically consistent with assigned class."""
    import numpy as np

    emb = model.encode([text], convert_to_numpy=True, show_progress_bar=False)[0]
    emb = emb / (np.linalg.norm(emb) + 1e-9)
    sims = proto_matrix @ emb
    best_i = int(sims.argmax())
    second = float(np.partition(sims, -2)[-2]) if len(sims) > 1 else 0.0
    best_lab = label_order[best_i]
    assigned_sim = float(sims[label_order.index(assigned_id)])

    if best_lab == assigned_id and assigned_sim >= SEMANTIC_MIN_SIM:
        return True
    if assigned_sim >= SEMANTIC_MIN_SIM and (assigned_sim - second) >= SEMANTIC_MARGIN:
        return True
    return False


def max_prototype_sim(text: str, model, proto_matrix) -> float:
    import numpy as np

    emb = model.encode([text], convert_to_numpy=True, show_progress_bar=False)[0]
    emb = emb / (np.linalg.norm(emb) + 1e-9)
    sims = proto_matrix @ emb
    return float(sims.max())


def iter_all_examples(ds):
    for split_name in ds.keys():
        for ex in ds[split_name]:
            # HF loader exposes ESConv rows as {"text": "<json object string>"}.
            if isinstance(ex, dict) and set(ex.keys()) == {"text"} and isinstance(ex["text"], str):
                raw = ex["text"].strip()
                if raw.startswith("{") and raw.endswith("}"):
                    try:
                        yield json.loads(raw)
                        continue
                    except json.JSONDecodeError:
                        pass
            yield ex


def main():
    try:
        from datasets import load_dataset
    except ImportError:
        print("Missing dependency: datasets")
        print("Install with: pip install datasets")
        sys.exit(1)

    print(f"Loading dataset: {HF_DATASET}")
    ds = load_dataset(HF_DATASET)

    model, enc_name = _load_semantic_encoder()
    proto_matrix = label_order = None
    if model is not None:
        proto_matrix, label_order = _build_class_prototype_matrix(model)
        print(f"Semantic filter enabled ({enc_name})")
    else:
        print("sentence-transformers not installed — semantic filter disabled")
        print("Install with: pip install sentence-transformers")

    os.makedirs(os.path.dirname(OUTPUT_CSV), exist_ok=True)

    with open(LABEL_MAP_PATH, "w", encoding="utf-8") as f:
        import json

        json.dump(label_map_for_json(), f, indent=2)
    print(f"Wrote {LABEL_MAP_PATH}")

    written = 0
    scanned = 0
    dropped_semantic = 0

    with open(OUTPUT_CSV, "w", newline="", encoding="utf-8") as fout:
        writer = csv.writer(fout)
        writer.writerow(["text", "label"])

        for example in iter_all_examples(ds):
            if written >= MAX_ROWS:
                break
            scanned += 1
            lid = conversation_label_id(example)
            if lid is None:
                continue

            for text in iter_user_turns(example):
                if written >= MAX_ROWS:
                    break
                if model is not None and proto_matrix is not None:
                    if semantic_keep(text, lid, model, proto_matrix, label_order):
                        writer.writerow([text, lid])
                        written += 1
                        continue
                    mx = max_prototype_sim(text, model, proto_matrix)
                    if mx < NEUTRAL_MAX_PROTO_SIM:
                        writer.writerow([text, 0])
                        written += 1
                    else:
                        dropped_semantic += 1
                    continue
                writer.writerow([text, lid])
                written += 1

    if written == 0:
        print("\nNo rows written — check dataset format / filters.")
        sys.exit(1)

    print(f"\nScanned examples: {scanned:,} | Written: {written:,}")
    if dropped_semantic:
        print(f"   Dropped (failed emotion agreement, not neutral): {dropped_semantic:,}")
    print(f"Output: {OUTPUT_CSV}")

    from collections import Counter

    labels = []
    with open(OUTPUT_CSV, "r", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            labels.append(int(row["label"]))
    dist = Counter(labels)
    print("\nClass distribution:")
    for k in sorted(dist.keys()):
        name = LABEL_ID_TO_NAME.get(k, str(k))
        print(f"    {name:12s} ({k}): {dist[k]:,}")


if __name__ == "__main__":
    main()
