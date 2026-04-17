"""
Shared emotion taxonomy for ESConv → app labels.
Used by preprocessing (via import path) and training/inference.
"""

# integer id → display name (must stay contiguous 0..N-1)
LABEL_ID_TO_NAME = {
    0: "neutral",
    1: "anxiety",
    2: "stress",
    3: "depression",
    4: "sadness",
}

NUM_EMOTION_LABELS = len(LABEL_ID_TO_NAME)

# ESConv `emotion_type` (lowercase) → label id
ESCONV_EMOTION_TO_LABEL_ID = {
    "anxiety": 1,
    "nervousness": 1,
    "fear": 1,
    "depression": 3,
    "sadness": 4,
    "anger": 2,
    "disgust": 2,
    "shame": 3,
    "guilt": 3,
    "pain": 3,
    "jealousy": 2,
}


def label_map_for_json() -> dict:
    """JSON-serializable map with string keys for inference."""
    return {str(i): name for i, name in LABEL_ID_TO_NAME.items()}


def conversation_label_id(example: dict) -> int | None:
    """Return integer label from example metadata, or None if unknown."""
    raw = example.get("emotion_type")
    if raw is None:
        return None
    key = str(raw).strip().lower()
    return ESCONV_EMOTION_TO_LABEL_ID.get(key)
