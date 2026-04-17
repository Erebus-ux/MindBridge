"""
Interactive emotion smoke test.
Uses hybrid checkpoint (RoBERTa + BiLSTM) when present, otherwise legacy BiLSTM.
"""

import json
import os
import sys

import torch
import torch.nn as nn
from transformers import AutoTokenizer, AutoModel

MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "backend", "ai", "models")
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")


class RobertaBiLSTM(nn.Module):
    def __init__(self, cfg: dict):
        super().__init__()
        self.roberta = AutoModel.from_pretrained(cfg["model_name"])
        self.bilstm = nn.LSTM(
            input_size=768,
            hidden_size=cfg["hidden_dim"],
            num_layers=cfg["num_layers"],
            batch_first=True,
            bidirectional=True,
        )
        self.dropout = nn.Dropout(cfg.get("dropout", 0.3))
        self.fc = nn.Linear(cfg["hidden_dim"] * 2, cfg["num_classes"])

    def forward(self, input_ids, attention_mask):
        out = self.roberta(input_ids=input_ids, attention_mask=attention_mask)
        seq = out.last_hidden_state
        _, (hidden, _) = self.bilstm(seq)
        h = torch.cat((hidden[-2], hidden[-1]), dim=1)
        return self.fc(self.dropout(h))


class BiLSTMClassifier(nn.Module):
    def __init__(self, vocab_size, embed_dim, hidden_dim, num_layers,
                 num_classes, dropout, pad_idx):
        super().__init__()
        self.embedding = nn.Embedding(vocab_size, embed_dim, padding_idx=pad_idx)
        self.bilstm = nn.LSTM(
            embed_dim,
            hidden_dim,
            num_layers=num_layers,
            batch_first=True,
            bidirectional=True,
            dropout=dropout if num_layers > 1 else 0,
        )
        self.dropout = nn.Dropout(dropout)
        self.fc = nn.Linear(hidden_dim * 2, num_classes)

    def forward(self, input_ids, attention_mask):
        emb = self.dropout(self.embedding(input_ids))
        _, (hidden, _) = self.bilstm(emb)
        h = self.dropout(torch.cat((hidden[-2], hidden[-1]), dim=1))
        return self.fc(h)


def _load_hybrid():
    cfg_path = os.path.join(MODEL_DIR, "hybrid_config.json")
    w_path = os.path.join(MODEL_DIR, "hybrid_model.pt")
    tok_dir = os.path.join(MODEL_DIR, "tokenizer")
    label_path = os.path.join(MODEL_DIR, "label_map.json")
    if not all(os.path.exists(p) for p in (cfg_path, w_path, tok_dir, label_path)):
        return None, None, None, None
    with open(cfg_path, encoding="utf-8") as f:
        cfg = json.load(f)
    with open(label_path, encoding="utf-8") as f:
        label_map = json.load(f)
    tokenizer = AutoTokenizer.from_pretrained(tok_dir)
    model = RobertaBiLSTM(cfg)
    model.load_state_dict(
        torch.load(w_path, map_location=DEVICE, weights_only=True)
    )
    model.to(DEVICE)
    model.eval()
    return model, tokenizer, label_map, cfg.get("max_len", 128)


def _load_legacy():
    cfg_path = os.path.join(MODEL_DIR, "model_config.json")
    w_path = os.path.join(MODEL_DIR, "bilstm_model.pt")
    tok_dir = os.path.join(MODEL_DIR, "tokenizer")
    label_path = os.path.join(MODEL_DIR, "label_map.json")
    if not all(os.path.exists(p) for p in (cfg_path, w_path, tok_dir, label_path)):
        return None, None, None, None
    with open(cfg_path, encoding="utf-8") as f:
        cfg = json.load(f)
    with open(label_path, encoding="utf-8") as f:
        label_map = json.load(f)
    tokenizer = AutoTokenizer.from_pretrained(tok_dir)
    model = BiLSTMClassifier(
        cfg["vocab_size"],
        cfg["embed_dim"],
        cfg["hidden_dim"],
        cfg["num_layers"],
        cfg["num_classes"],
        cfg["dropout"],
        cfg["pad_idx"],
    )
    model.load_state_dict(
        torch.load(w_path, map_location=DEVICE, weights_only=True)
    )
    model.to(DEVICE)
    model.eval()
    return model, tokenizer, label_map, cfg.get("max_len", 128)


def main():
    print(f"Device: {DEVICE}")
    loaded = _load_hybrid()
    mode = "hybrid"
    if loaded[0] is None:
        loaded = _load_legacy()
        mode = "legacy BiLSTM"
    model, tokenizer, label_map, max_len = loaded
    if model is None:
        print("No model found under backend/ai/models (hybrid or legacy). Train first.")
        sys.exit(1)
    print(f"Loaded: {mode}")

    def predict(text: str) -> str:
        enc = tokenizer(
            text,
            max_length=max_len,
            padding="max_length",
            truncation=True,
            return_tensors="pt",
        )
        ids = enc["input_ids"].to(DEVICE)
        mask = enc["attention_mask"].to(DEVICE)
        with torch.no_grad():
            logits = model(ids, mask)
            pred = torch.argmax(logits, dim=1).item()
        return label_map[str(pred)]

    while True:
        text = input("\nEnter a sentence (or 'exit'): ")
        if text.lower() == "exit":
            break
        print(f"Predicted emotion: {predict(text)}")


if __name__ == "__main__":
    main()
