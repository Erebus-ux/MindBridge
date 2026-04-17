# 🧠 MindBridge — AI-Based Mental Health Support System
**Minor Project | 3rd Year AIML | Garvit Rana & Prabh Deep Singh**
> Guided by: Dr. Mohammad Ahsan

---

## 📁 Project Structure

```
mindbridge/
├── frontend/          # React.js + Vite (UI)
├── backend/           # Flask (Python API)
├── scripts/           # Dataset preprocessing & model training
├── data/              # Place your train.csv here
└── README.md
```

---

## ⚙️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js + Vite + Chart.js |
| Backend | Flask (Python 3.10+) |
| Emotion Engine | MentalRoBERTa + BiLSTM (PyTorch) |
| Generative AI | BlenderBot (HuggingFace Seq2Seq) |
| Database | MongoDB (via PyMongo) |
| Styling | Tailwind CSS |

---

## 🚀 Quick Start (Cursor)

### Step 1 — Place Dataset
```
Copy your train.csv into: mindbridge/data/train.csv
```

### Step 2 — Backend Setup
```bash
cd backend
python -m venv venv

# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

pip install -r requirements.txt
```

### Step 3 — Preprocess Dataset & Train Model
```bash
# From backend/ folder:
python ../scripts/preprocess_dataset.py   # cleans data → data/processed.csv
python ../scripts/train_emotion_model.py  # trains BiLSTM → saves to backend/ai/models/
```
> ⏱️ Training takes ~10–20 min on CPU, ~2–5 min on GPU.

### Step 4 — Start MongoDB
```bash
# Make sure MongoDB is installed and running:
mongod --dbpath ./data/db
```

### Step 5 — Start Flask Backend
```bash
cd backend
python app.py
# Runs on http://localhost:5000
```

### Step 6 — Start React Frontend
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

---

## 🧪 Features
- 💬 Empathetic Generative AI Chatbot (Local BlenderBot Inference)
- 😟 Emotion Detection (anxiety / stress / depression / sadness / neutral) with Heuristic Traumatic Override
- 📊 Mood Trend Charts (Chart.js)
- 🌬️ Breathing Exercise Tool
- 📓 Encrypted Journal
- 🆘 Crisis Alert System
- 🔐 JWT Auth + bcrypt encryption

---

## 🗂️ API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat` | Send message, get emotion + response |
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login, get JWT token |
| GET | `/api/mood/history` | Get past mood logs |
| POST | `/api/journal` | Save encrypted journal entry |
| GET | `/api/journal` | Retrieve journal entries |

---

## 📌 Notes for Cursor
- Open the **mindbridge/** root folder in Cursor
- Use the integrated terminal to run backend and frontend in **split terminals**
- The `.env` files hold your secrets — never commit them
