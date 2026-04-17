import json
import os
import torch
import torch.nn as nn
from transformers import AutoTokenizer, AutoModel

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "backend", "ai", "models")

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"Using device: {DEVICE}")

with open(os.path.join(MODEL_DIR, "label_map.json"), "r", encoding="utf-8") as f:
    label_map = json.load(f)

with open(os.path.join(MODEL_DIR, "hybrid_config.json"), "r", encoding="utf-8") as f:
    cfg = json.load(f)


class RobertaBiLSTM(nn.Module):
    def __init__(self):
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
        outputs = self.roberta(
            input_ids=input_ids,
            attention_mask=attention_mask,
        )
        seq_output = outputs.last_hidden_state
        _, (hidden, _) = self.bilstm(seq_output)
        hidden = torch.cat((hidden[-2], hidden[-1]), dim=1)
        hidden = self.dropout(hidden)
        return self.fc(hidden)


tokenizer = AutoTokenizer.from_pretrained(os.path.join(MODEL_DIR, "tokenizer"))
model = RobertaBiLSTM()
model.load_state_dict(
    torch.load(
        os.path.join(MODEL_DIR, "hybrid_model.pt"),
        map_location=DEVICE,
        weights_only=True,
    )
)
model.to(DEVICE)
model.eval()

_max_len = cfg.get("max_len", 128)


def predict(text: str) -> str:
    inputs = tokenizer(
        text,
        max_length=_max_len,
        padding="max_length",
        truncation=True,
        return_tensors="pt",
    )
    ids = inputs["input_ids"].to(DEVICE)
    mask = inputs["attention_mask"].to(DEVICE)
    with torch.no_grad():
        logits = model(ids, mask)
        pred = torch.argmax(logits, dim=1).item()
    return label_map[str(pred)]


if __name__ == "__main__":
    while True:
        text = input("\nEnter a sentence (or 'exit'): ")
        if text.lower() == "exit":
            break
        print(f"Predicted emotion: {predict(text)}")
