"""backend/routes/mood.py — Mood history & chart data"""

from datetime import datetime, timezone
from bson import ObjectId
from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from models.db import get_db

mood_bp = Blueprint("mood", __name__)

EMOTION_SCORES = {"neutral": 0, "anxiety": 1, "stress": 2, "depression": 3}


@mood_bp.route("/history", methods=["GET"])
@jwt_required()
def history():
    user_id = get_jwt_identity()
    limit   = int(request.args.get("limit", 30))

    db   = get_db()
    logs = list(
        db.mood_logs
          .find({"user_id": ObjectId(user_id)})
          .sort("timestamp", -1)
          .limit(limit)
    )

    result = []
    for log in reversed(logs):   # chronological order for chart
        result.append({
            "id":         str(log["_id"]),
            "emotion":    log["emotion"],
            "confidence": log.get("confidence", 0),
            "score":      EMOTION_SCORES.get(log["emotion"], 0),
            "timestamp":  log["timestamp"].isoformat(),
        })

    return jsonify({"history": result}), 200


@mood_bp.route("/summary", methods=["GET"])
@jwt_required()
def summary():
    user_id = get_jwt_identity()
    db      = get_db()

    pipeline = [
        {"$match": {"user_id": ObjectId(user_id)}},
        {"$group": {
            "_id":   "$emotion",
            "count": {"$sum": 1},
        }},
    ]
    agg = list(db.mood_logs.aggregate(pipeline))
    return jsonify({"summary": {item["_id"]: item["count"] for item in agg}}), 200
