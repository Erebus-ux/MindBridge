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
| Frontend | React.js + Vite + Framer Motion |
| Icons | Lucide React |
| Backend | Flask (Python 3.10+) |
| Emotion Engine | MentalRoBERTa + BiLSTM (PyTorch) |
| Generative AI | BlenderBot (HuggingFace Seq2Seq) |
| Database | MongoDB (via PyMongo) |
| Path Tracking | Custom Activity Logger |
| Styling | Glassmorphism (Vanilla CSS + Tailwind) |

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
- 💬 **Empathetic AI Chatbot**: Local BlenderBot inference with conversational memory.
- 😟 **Emotion Detection**: MentalRoBERTa engine for nuanced emotional analysis.
- 📊 **Weekly Reports**: Deep analysis of stability and dominant emotional patterns.
- 🎮 **Zenith Arcade**: Classic games (2048, Snake, Runner) reimagined for focus.
- 🧠 **Personalized Navigation**: Smart suggestions based on your activity.
- 🌬️ **Breathing Tool**: Interactive exercises for stress management.
- 📓 **Encrypted Journal**: Secure space for personal reflection.
- 🆘 **Crisis Support**: Immediate trigger detection and resource access.
- 🎨 **Zenith UI**: Premium glassmorphic design with NeuralNoise aesthetics.

---

## 🖼️ Visual Showcase

### 🏠 Homepage & Landing
<p align="center">
  <img src="assets/screenshots/start_page_1.png" width="45%" alt="Landing Page 1" />
  <img src="assets/screenshots/start_page_4.png" width="45%" alt="Landing Page 2" />
</p>

### 📊 Dashboard & Analytics
<p align="center">
  <img src="assets/screenshots/dashboard.png" width="90%" alt="Dashboard" />
</p>

### 💬 AI Chat & Support
<p align="center">
  <img src="assets/screenshots/chat_page.png" width="45%" alt="AI Chat" />
  <img src="assets/screenshots/crisis_page.png" width="45%" alt="Crisis Support" />
</p>

### 🎮 Zenith Arcade 
<p align="center">
  <img src="assets/screenshots/game_1.png" width="45%" alt="Game 1" />
  <img src="assets/screenshots/game_section_2.png" width="45%" alt="Game Section" />
</p>

### 🌬️ Wellness Tools
<p align="center">
  <img src="assets/screenshots/breathing_exercise.png" width="45%" alt="Breathing Tool" />
  <img src="assets/screenshots/mood_journal.png" width="45%" alt="Mood Journal" />
</p>

### 📅 Weekly Reports
<p align="center">
  <img src="assets/screenshots/weekly_report_page_1.png" width="45%" alt="Weekly Report 1" />
  <img src="assets/screenshots/weekly_report_page_2.png" width="45%" alt="Weekly Report 2" />
</p>

---

## 🗂️ API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat` | Send message, get response |
| GET | `/api/chat/history` | Retrieve recent conversation history |
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login, get JWT token |
| GET | `/api/mood/history` | Get past mood logs |
| GET | `/api/mood/weekly-report` | Aggregated analysis of last 7 days |
| POST | `/api/activity/log` | Track page views/game plays |
| GET | `/api/activity/suggestions` | Get personalized navigation items |
| POST/GET | `/api/activity/scores` | Manage high scores for Arcade |
| POST | `/api/journal` | Save encrypted journal entry |
| GET | `/api/journal` | Retrieve journal entries |

---

## 📌 Notes for Cursor
- Open the **mindbridge/** root folder in Cursor
- Use the integrated terminal to run backend and frontend in **split terminals**
- The `.env` files hold your secrets — never commit them
