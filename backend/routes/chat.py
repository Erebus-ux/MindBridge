"""
backend/routes/chat.py
----------------------
POST /api/chat
  - Accepts user message
  - Runs emotion prediction
  - Returns empathetic response + navigation action
  - Logs mood to MongoDB
"""

import random
from datetime import datetime, timezone

from bson import ObjectId
from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from ai.predictor import EmotionPredictor
from models.db import get_db

chat_bp = Blueprint("chat", __name__)

# ── response templates ────────────────────────────────────────────────────────
RESPONSES = {
    "neutral": [
        "I'm here with you. How are things going today?",
        "Thanks for sharing. Is there anything specific on your mind?",
        "It sounds like you're doing okay. I'm here if you need to talk.",
    ],
    "anxiety": [
        "I can hear that you're feeling anxious. That's completely valid. "
        "Let's try a short breathing exercise together — it can really help calm your nervous system.",
        "Anxiety can feel overwhelming. You're not alone in this. "
        "I'm going to suggest a breathing tool that many people find helpful.",
        "When anxiety spikes, grounding yourself with your breath is one of the most effective tools. "
        "Let me guide you to a quick exercise.",
    ],
    "stress": [
        "It sounds like you're carrying a lot right now. Writing your thoughts down in a journal "
        "can help release some of that pressure — would you like to try?",
        "Stress builds up quietly. A few minutes journaling can help you sort through what's weighing on you.",
        "You don't have to handle everything at once. Let's take a moment — "
        "journaling your feelings can bring some clarity.",
    ],
    "depression": [
        "I'm really glad you reached out. What you're feeling matters, and you deserve support. "
        "Please know you're not alone.",
        "Thank you for trusting me with this. These feelings are hard, and it's okay to ask for help. "
        "I'm here with you.",
        "I hear you, and I care about how you're feeling. "
        "You deserve kindness — especially from yourself.",
    ],
    "sadness": [
        "I'm sorry you're going through this. Sadness after a loss or change is a natural response, "
        "and it makes sense you'd feel it deeply.",
        "Thank you for sharing that with me. Grief and sadness can come in waves — "
        "you don't have to rush past them.",
        "It sounds like something important hurts right now. I'm here with you; "
        "jotting down what you miss or what happened can sometimes help you feel a little less alone with it.",
    ],
}

CRISIS_RESPONSE = (
    "I'm very concerned about your safety right now. "
    "Please reach out to a crisis helpline immediately — "
    "iCall India: 9152987821 | Vandrevala Foundation: 1860-2662-345 (24/7). "
    "You are not alone, and help is available right now."
)


@chat_bp.route("", methods=["POST"])
@jwt_required()
def chat():
    user_id = get_jwt_identity()
    data    = request.get_json(silent=True) or {}
    message = data.get("message", "").strip()

    if not message:
        return jsonify({"error": "Message cannot be empty"}), 400

    # ── emotion prediction ────────────────────────────────────────────────────
    predictor = EmotionPredictor.get_instance()
    result    = predictor.predict(message)

    emotion    = result["emotion"]
    confidence = result["confidence"]
    is_crisis  = result["is_crisis"]
    action     = result["action"]
    route      = result["route"]

    # ── build response ────────────────────────────────────────────────────────
    if is_crisis:
        reply = CRISIS_RESPONSE
    else:
        # Import lazy to avoid cyclic issues, use our new Generative Engine
        from ai.generator import ChatGenerator
        generator = ChatGenerator.get_instance()
        reply = generator.generate_reply(message, emotion)

    # ── log mood to MongoDB ───────────────────────────────────────────────────
    db = get_db()
    db.mood_logs.insert_one({
        "user_id":    ObjectId(user_id),
        "message":    message,
        "emotion":    emotion,
        "confidence": confidence,
        "is_crisis":  is_crisis,
        "timestamp":  datetime.now(timezone.utc),
    })

    return jsonify({
        "reply":      reply,
        "emotion":    emotion,
        "confidence": confidence,
        "is_crisis":  is_crisis,
        "action":     action,
        "route":      route,
    }), 200
