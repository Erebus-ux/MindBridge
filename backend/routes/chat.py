"""
backend/routes/chat.py
----------------------
POST /api/chat
  - Accepts user message
  - Runs emotion prediction
  - Returns empathetic response
  - Logs mood to MongoDB
GET /api/chat/status
  - Returns whether the SLM is pre-loaded
"""

from datetime import datetime, timezone, timedelta
from bson import ObjectId
from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from ai.predictor import EmotionPredictor
from ai.generator import ChatGenerator
from models.db import get_db

chat_bp = Blueprint("chat", __name__)

CRISIS_RESPONSE = (
    "I'm very concerned about your safety right now. "
    "Please reach out to a crisis helpline immediately — "
    "iCall India: 9152987821 | Vandrevala Foundation: 1860-2662-345 (24/7). "
    "You are not alone, and help is available right now."
)

@chat_bp.route("/status", methods=["GET"])
def get_status():
    """Check if the generative model is ready (Public)."""
    generator = ChatGenerator.get_instance()
    return jsonify({
        "ready": generator.loaded,
        "loading": generator.loading
    }), 200

@chat_bp.route("", methods=["POST"])
@jwt_required()
def chat():
    user_id = get_jwt_identity()
    data    = request.get_json(silent=True) or {}
    message = data.get("message", "").strip()

    if not message:
        return jsonify({"error": "Message cannot be empty"}), 400

    # ── conversation history for SLM ──────────────────────────────────────────
    db = get_db()
    # "Current session only" - Last 30 minutes
    session_cutoff = datetime.now(timezone.utc) - timedelta(minutes=30)
    
    # Fetch last 5 logs to provide context to the generator
    history_logs = list(db.mood_logs.find({
        "user_id": ObjectId(user_id),
        "timestamp": {"$gte": session_cutoff}
    }).sort("timestamp", -1).limit(5))
    
    # Format history for the SLM: [{"role": "user", "content": "..."}, {"role": "assistant", "content": "..."}]
    slm_history = []
    for log in reversed(history_logs):
        slm_history.append({"role": "user", "content": log.get("message", "")})
        if log.get("reply"):
            slm_history.append({"role": "assistant", "content": log["reply"]})

    # ── emotion prediction context ────────────────────────────────────────────
    # Keep the clarifying logic: merge consecutive messages if they were unclear
    combined_message = message
    previous_clarifying_texts = []
    for log in history_logs[:3]: # check top 3
        if log.get("emotion") == "clarifying":
            previous_clarifying_texts.append(log.get("message", ""))
        else:
            break
            
    if previous_clarifying_texts:
        previous_clarifying_texts.reverse()
        combined_message = " ".join(previous_clarifying_texts) + " " + message

    # ── emotion prediction ────────────────────────────────────────────────────
    predictor = EmotionPredictor.get_instance()
    result    = predictor.predict(combined_message)

    emotion    = result["emotion"]
    confidence = result["confidence"]
    emotions   = result.get("emotions", {})
    is_crisis  = result["is_crisis"]
    action     = result["action"]
    route      = result["route"]

    # ── refine emotion ────────────────────────────────────────────────────────
    if not is_crisis and emotion != "depression" and confidence < 0.65:
        emotion = "clarifying"
        action = "chat"
        route = None

    if not is_crisis and emotions.get("anxiety", 0) > 0.80 and emotions.get("depression", 0) > 0.50:
        action = "mixed"
        route = "/mixed"
        emotion = "mixed_anxiety_depression"

    # ── build response ────────────────────────────────────────────────────────
    if is_crisis:
        reply = CRISIS_RESPONSE
    else:
        # Use our Singleton Generator with history
        generator = ChatGenerator.get_instance()
        reply = generator.generate_reply(message, emotion, history=slm_history)

    # ── log interaction ───────────────────────────────────────────────────────
    db.mood_logs.insert_one({
        "user_id":    ObjectId(user_id),
        "message":    message,
        "reply":      reply, # Added for memory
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

@chat_bp.route("/history", methods=["GET"])
@jwt_required()
def get_history():
    """Retrieve the recent chat history for the user."""
    user_id = get_jwt_identity()
    db = get_db()
    
    # Fetch last 20 logs to restore session context
    logs = list(db.mood_logs.find({
        "user_id": ObjectId(user_id)
    }).sort("timestamp", -1).limit(20))
    
    # Reverse to get chronological order
    logs.reverse()
    
    history = []
    try:
        for log in logs:
            # Safely handle missing timestamp or non-datetime objects
            ts = log.get("timestamp")
            ts_iso = ts.isoformat() if hasattr(ts, 'isoformat') else str(ts) if ts else None
            
            # User message
            history.append({
                "id": str(log["_id"]),
                "role": "user",
                "text": log.get("message", ""),
                "timestamp": ts_iso
            })
            # Bot reply
            if log.get("reply"):
                history.append({
                    "id": str(log["_id"]) + "_bot",
                    "role": "bot",
                    "text": log["reply"],
                    "emotion": log.get("emotion"),
                    "confidence": log.get("confidence"),
                    "timestamp": ts_iso
                })
    except Exception as e:
        print(f"[!] Error processing chat history: {e}")
        # Return what we have so far or an empty list if it crashed early
            
    return jsonify(history), 200


