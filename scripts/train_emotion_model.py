import os
import sys
import json
import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader, random_split
from transformers import AutoTokenizer, AutoModel

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT_DIR, "backend"))
from ai.label_taxonomy import NUM_EMOTION_LABELS, label_map_for_json  # noqa: E402

DATA_PATH = os.path.join(ROOT_DIR, "data", "processed.csv")
MODEL_DIR = os.path.join(ROOT_DIR, "backend", "ai", "models")
os.makedirs(MODEL_DIR, exist_ok=True)

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
USE_AMP = DEVICE.type == "cuda"
USE_PIN_MEMORY = DEVICE.type == "cuda"
print(f"Using device: {DEVICE}")

MODEL_NAME = "roberta-base"
MAX_LEN = 128
BATCH_SIZE = 16
EPOCHS = 3
LR = 2e-5

HIDDEN_DIM = 256
NUM_LAYERS = 1
DROPOUT = 0.3
NUM_CLASSES = NUM_EMOTION_LABELS

NUM_WORKERS = 0 if sys.platform == "win32" else 4


class EmotionDataset(Dataset):
    def __init__(self, path, tokenizer):
        import csv

        self.samples = []
        with open(path, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                if row["text"].strip():
                    self.samples.append((row["text"], int(row["label"])))
        self.tokenizer = tokenizer

    def __len__(self):
        return len(self.samples)

    def __getitem__(self, idx):
        text, label = self.samples[idx]
        enc = self.tokenizer(
            text,
            max_length=MAX_LEN,
            padding="max_length",
            truncation=True,
            return_tensors="pt",
        )
        return {
            "input_ids": enc["input_ids"].squeeze(0),
            "attention_mask": enc["attention_mask"].squeeze(0),
            "label": torch.tensor(label),
        }


class RobertaBiLSTM(nn.Module):
    def __init__(self):
        super().__init__()
        self.roberta = AutoModel.from_pretrained(MODEL_NAME)
        self.bilstm = nn.LSTM(
            input_size=768,
            hidden_size=HIDDEN_DIM,
            num_layers=NUM_LAYERS,
            batch_first=True,
            bidirectional=True,
        )
        self.dropout = nn.Dropout(DROPOUT)
        self.fc = nn.Linear(HIDDEN_DIM * 2, NUM_CLASSES)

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


def train():
    tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
    dataset = EmotionDataset(DATA_PATH, tokenizer)
    print(f"Total samples: {len(dataset):,}")

    train_size = int(0.9 * len(dataset))
    val_size = len(dataset) - train_size
    train_ds, val_ds = random_split(dataset, [train_size, val_size])

    train_loader = DataLoader(
        train_ds,
        batch_size=BATCH_SIZE,
        shuffle=True,
        num_workers=NUM_WORKERS,
        pin_memory=USE_PIN_MEMORY,
    )
    val_loader = DataLoader(
        val_ds,
        batch_size=BATCH_SIZE,
        shuffle=False,
        num_workers=NUM_WORKERS,
        pin_memory=USE_PIN_MEMORY,
    )

    model = RobertaBiLSTM().to(DEVICE)
    optimizer = torch.optim.AdamW(model.parameters(), lr=LR)
    criterion = nn.CrossEntropyLoss()
    scaler = torch.amp.GradScaler("cuda") if USE_AMP else None

    hybrid_cfg = {
        "model_type": "roberta_bilstm",
        "model_name": MODEL_NAME,
        "max_len": MAX_LEN,
        "hidden_dim": HIDDEN_DIM,
        "num_layers": NUM_LAYERS,
        "dropout": DROPOUT,
        "num_classes": NUM_CLASSES,
    }
    with open(os.path.join(MODEL_DIR, "hybrid_config.json"), "w", encoding="utf-8") as f:
        json.dump(hybrid_cfg, f, indent=2)

    best_val = 0.0

    for epoch in range(EPOCHS):
        model.train()
        total_loss = 0.0
        correct, total = 0, 0

        for batch in train_loader:
            nb = USE_PIN_MEMORY
            ids = batch["input_ids"].to(DEVICE, non_blocking=nb)
            mask = batch["attention_mask"].to(DEVICE, non_blocking=nb)
            labels = batch["label"].to(DEVICE, non_blocking=nb)

            optimizer.zero_grad()
            if USE_AMP:
                with torch.amp.autocast("cuda"):
                    logits = model(ids, mask)
                    loss = criterion(logits, labels)
            else:
                logits = model(ids, mask)
                loss = criterion(logits, labels)

            if USE_AMP:
                scaler.scale(loss).backward()
                scaler.step(optimizer)
                scaler.update()
            else:
                loss.backward()
                optimizer.step()

            total_loss += loss.item()
            preds = logits.argmax(dim=1)
            correct += (preds == labels).sum().item()
            total += labels.size(0)

        train_acc = correct / total * 100 if total else 0.0

        model.eval()
        v_correct, v_total = 0, 0
        with torch.no_grad():
            for batch in val_loader:
                ids = batch["input_ids"].to(DEVICE)
                mask = batch["attention_mask"].to(DEVICE)
                labels = batch["label"].to(DEVICE)
                if USE_AMP:
                    with torch.amp.autocast("cuda"):
                        logits = model(ids, mask)
                else:
                    logits = model(ids, mask)
                preds = logits.argmax(dim=1)
                v_correct += (preds == labels).sum().item()
                v_total += labels.size(0)

        val_acc = v_correct / v_total * 100 if v_total else 0.0
        best_val = max(best_val, val_acc)

        print(
            f"Epoch {epoch + 1}/{EPOCHS} | Loss: {total_loss:.4f} | "
            f"Train Acc: {train_acc:.2f}% | Val Acc: {val_acc:.2f}%"
        )

        torch.save(model.state_dict(), os.path.join(MODEL_DIR, "hybrid_model.pt"))
        print("Model checkpoint saved.")

    tokenizer.save_pretrained(os.path.join(MODEL_DIR, "tokenizer"))
    with open(os.path.join(MODEL_DIR, "label_map.json"), "w", encoding="utf-8") as f:
        json.dump(label_map_for_json(), f, indent=2)

    print(f"Training complete. Best Val Acc: {best_val:.2f}%")


if __name__ == "__main__":
    train()
