"""backend/routes/mood.py — Mood history & chart data"""

from datetime import datetime, timezone, timedelta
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


@mood_bp.route("/weekly-report", methods=["GET"])
@jwt_required()
def weekly_report():
    """Returns aggregated mood data for the last 7 days."""
    user_id = get_jwt_identity()
    db = get_db()
    
    # Last 7 days
    now = datetime.now(timezone.utc)
    # Start of the day 7 days ago
    start_date = (now - timedelta(days=6)).replace(hour=0, minute=0, second=0, microsecond=0)
    
    logs = list(db.mood_logs.find({
        "user_id": ObjectId(user_id),
        "timestamp": {"$gte": start_date}
    }).sort("timestamp", 1))

    # Prepare daily buckets
    daily_data = {}
    for i in range(7):
        day = (start_date + timedelta(days=i)).strftime("%Y-%m-%d")
        daily_data[day] = {"scores": [], "emotions": {}}

    for log in logs:
        # Simple date string from timestamp
        day_str = log["timestamp"].strftime("%Y-%m-%d")
        if day_str in daily_data:
            score = EMOTION_SCORES.get(log["emotion"], 0)
            daily_data[day_str]["scores"].append(score)
            emo = log["emotion"]
            daily_data[day_str]["emotions"][emo] = daily_data[day_str]["emotions"].get(emo, 0) + 1

    report_days = []
    all_scores = []
    emotion_counts = {}

    for day, data in sorted(daily_data.items()):
        avg_score = sum(data["scores"]) / len(data["scores"]) if data["scores"] else None
        dominant = max(data["emotions"], key=data["emotions"].get) if data["emotions"] else "No entries"
        
        report_days.append({
            "day": day,
            "avg_score": avg_score,
            "dominant_emotion": dominant,
            "count": len(data["scores"]),
            "breakdown": data["emotions"]
        })
        
        if avg_score is not None:
            all_scores.append(avg_score)
        
        for emo, count in data["emotions"].items():
            emotion_counts[emo] = emotion_counts.get(emo, 0) + count

    # Stability calculation (variance of scores)
    stability = "Stable"
    if len(all_scores) > 1:
        import statistics
        variance = statistics.variance(all_scores)
        if variance > 1.0: stability = "Volatile"
        elif variance > 0.5: stability = "Moderate"

    return jsonify({
        "days": report_days,
        "weekly_avg": sum(all_scores) / len(all_scores) if all_scores else 0,
        "total_logs": len(logs),
        "dominant_weekly_emotion": max(emotion_counts, key=emotion_counts.get) if emotion_counts else "None",
        "stability": stability,
        "emotion_distribution": emotion_counts
    }), 200
