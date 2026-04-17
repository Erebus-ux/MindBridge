"""
backend/ai/predictor.py
-----------------------
Loads the trained hybrid (RoBERTa + BiLSTM) checkpoint when available,
falls back to legacy BiLSTM weights, then rule-based fallback.

Label ids follow backend/ai/label_taxonomy.py (neutral, anxiety, stress,
depression, sadness).
"""

import json
import os

import torch
import torch.nn as nn
from transformers import AutoTokenizer, AutoModel

AI_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(AI_DIR, "models")

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

EMOTION_ACTIONS = {
    "neutral":    {"action": "chat",      "route": None},
    "anxiety":    {"action": "breathing", "route": "/tools/breathing"},
    "stress":     {"action": "journal",   "route": "/journal"},
    "depression": {"action": "crisis",    "route": "/crisis"},
    "sadness":    {"action": "journal",   "route": "/journal"},
}

CRISIS_KEYWORDS = [
    "kill myself", "end my life", "want to die", "suicide",
    "no reason to live", "hurt myself", "self harm",
]


class RobertaBiLSTM(nn.Module):
    def __init__(self, model_name: str, hidden_dim: int, num_layers: int,
                 dropout: float, num_classes: int):
        super().__init__()
        self.roberta = AutoModel.from_pretrained(model_name)
        self.bilstm = nn.LSTM(
            input_size=768,
            hidden_size=hidden_dim,
            num_layers=num_layers,
            batch_first=True,
            bidirectional=True,
        )
        self.dropout = nn.Dropout(dropout)
        self.fc = nn.Linear(hidden_dim * 2, num_classes)

    def forward(self, input_ids, attention_mask):
        outputs = self.roberta(
            input_ids=input_ids,
            attention_mask=attention_mask,
        )
        sequence_output = outputs.last_hidden_state
        _, (hidden, _) = self.bilstm(sequence_output)
        hidden = torch.cat((hidden[-2], hidden[-1]), dim=1)
        hidden = self.dropout(hidden)
        return self.fc(hidden)


class BiLSTMClassifier(nn.Module):
    def __init__(self, vocab_size, embed_dim, hidden_dim, num_layers,
                 num_classes, dropout, pad_idx):
        super().__init__()
        self.embedding = nn.Embedding(
            vocab_size, embed_dim, padding_idx=pad_idx
        )
        self.bilstm = nn.LSTM(
            embed_dim, hidden_dim,
            num_layers=num_layers,
            batch_first=True,
            bidirectional=True,
            dropout=dropout if num_layers > 1 else 0,
        )
        self.dropout = nn.Dropout(dropout)
        self.fc = nn.Linear(hidden_dim * 2, num_classes)

    def forward(self, input_ids, attention_mask=None):
        emb = self.dropout(self.embedding(input_ids))
        _, (hidden, _) = self.bilstm(emb)
        hidden = self.dropout(
            torch.cat((hidden[-2], hidden[-1]), dim=1)
        )
        return self.fc(hidden)


class EmotionPredictor:
    _instance = None

    def __init__(self):
        self.model = None
        self.tokenizer = None
        self.label_map = {}
        self.config = {}
        self.backend = None
        self.loaded = False
        self._load()

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    def _load(self):
        hybrid_cfg = os.path.join(MODEL_DIR, "hybrid_config.json")
        hybrid_w = os.path.join(MODEL_DIR, "hybrid_model.pt")
        tok_dir = os.path.join(MODEL_DIR, "tokenizer")
        label_path = os.path.join(MODEL_DIR, "label_map.json")

        if all(os.path.exists(p) for p in (hybrid_cfg, hybrid_w, tok_dir, label_path)):
            self._load_hybrid(hybrid_cfg, hybrid_w, tok_dir, label_path)
            return

        legacy_cfg = os.path.join(MODEL_DIR, "model_config.json")
        legacy_w = os.path.join(MODEL_DIR, "bilstm_model.pt")
        if all(os.path.exists(p) for p in (legacy_cfg, legacy_w, tok_dir, label_path)):
            self._load_legacy_bilstm(legacy_cfg, legacy_w, tok_dir, label_path)
            return

        print("Model files not found — using rule-based fallback.")
        self.loaded = False

    def _load_hybrid(self, cfg_path, weights_path, tok_dir, label_path):
        with open(cfg_path, encoding="utf-8") as f:
            self.config = json.load(f)
        with open(label_path, encoding="utf-8") as f:
            self.label_map = json.load(f)

        self.tokenizer = AutoTokenizer.from_pretrained(tok_dir)
        c = self.config
        self.model = RobertaBiLSTM(
            model_name=c["model_name"],
            hidden_dim=c["hidden_dim"],
            num_layers=c["num_layers"],
            dropout=c.get("dropout", 0.3),
            num_classes=c["num_classes"],
        ).to(DEVICE)
        self.model.load_state_dict(
            torch.load(weights_path, map_location=DEVICE, weights_only=True)
        )
        self.model.eval()
        self.backend = "hybrid"
        self.loaded = True
        print(f"EmotionPredictor loaded (hybrid) on {DEVICE.type.upper()}")

    def _load_legacy_bilstm(self, cfg_path, weights_path, tok_dir, label_path):
        with open(cfg_path, encoding="utf-8") as f:
            self.config = json.load(f)
        with open(label_path, encoding="utf-8") as f:
            self.label_map = json.load(f)

        self.tokenizer = AutoTokenizer.from_pretrained(tok_dir)
        cfg = self.config
        self.model = BiLSTMClassifier(
            vocab_size=cfg["vocab_size"],
            embed_dim=cfg["embed_dim"],
            hidden_dim=cfg["hidden_dim"],
            num_layers=cfg["num_layers"],
            num_classes=cfg["num_classes"],
            dropout=0.0,
            pad_idx=cfg["pad_idx"],
        ).to(DEVICE)
        self.model.load_state_dict(
            torch.load(weights_path, map_location=DEVICE, weights_only=True)
        )
        self.model.eval()
        self.backend = "bilstm"
        self.loaded = True
        print(f"EmotionPredictor loaded (legacy BiLSTM) on {DEVICE.type.upper()}")

    def _rule_based(self, text: str) -> tuple[str, float]:
        t = text.lower()
        if any(kw in t for kw in CRISIS_KEYWORDS):
            return "depression", 0.95
        if any(kw in t for kw in ["anxious", "panic", "worry", "fear", "dread"]):
            return "anxiety", 0.80
        if any(kw in t for kw in ["stress", "pressure", "burnout", "exhausted"]):
            return "stress", 0.80
        if any(kw in t for kw in ["depress", "hopeless", "worthless", "empty"]):
            return "depression", 0.80
        if any(kw in t for kw in ["grief", "heartbroken", "crying", "i miss them"]):
            return "sadness", 0.75
        return "neutral", 0.90

    def predict(self, text: str) -> dict:
        is_crisis = any(kw in text.lower() for kw in CRISIS_KEYWORDS)

        if not self.loaded:
            emotion, confidence = self._rule_based(text)
        else:
            max_len = self.config.get("max_len", 128)
            enc = self.tokenizer(
                text,
                max_length=max_len,
                padding="max_length",
                truncation=True,
                return_tensors="pt",
            )
            with torch.no_grad():
                logits = self.model(
                    enc["input_ids"].to(DEVICE),
                    enc["attention_mask"].to(DEVICE),
                )
                probs = torch.softmax(logits, dim=1).cpu().numpy()[0]
                idx = int(probs.argmax())

            emotion = self.label_map.get(str(idx), "neutral")
            confidence = float(probs[idx])

        # Empathetic Traumatic Override
        t_lower = text.lower()
        if emotion == "neutral":
            if any(kw in t_lower for kw in ["bully", "bullied", "harass", "abuse", "hit me", "attack"]):
                emotion = "sadness"
                confidence = 0.85
            elif any(kw in t_lower for kw in ["fail", "failed", "fired", "lost", "dumped"]):
                emotion = "sadness"
                confidence = 0.80

        if is_crisis:
            emotion = "depression"

        nav = EMOTION_ACTIONS.get(emotion, EMOTION_ACTIONS["neutral"])
        return {
            "emotion": emotion,
            "confidence": round(confidence, 4),
            "is_crisis": is_crisis,
            "action": nav["action"],
            "route": nav["route"],
        }
