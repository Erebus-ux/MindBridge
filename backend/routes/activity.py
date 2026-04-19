"""backend/routes/activity.py — Personalization & Game Records"""

from datetime import datetime
from bson import ObjectId
from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from models.db import get_db

activity_bp = Blueprint("activity", __name__)

@activity_bp.route("/log", methods=["POST"])
@jwt_required()
def log_activity():
    user_id = get_jwt_identity()
    data = request.get_json(silent=True) or {}
    type = data.get("type")    # "page_view" or "game_play"
    item = data.get("item")    # e.g., "/chat" or "2048"

    if not type or not item:
        return jsonify({"error": "Missing type or item"}), 400

    db = get_db()
    db.activity_logs.insert_one({
        "user_id": ObjectId(user_id),
        "type": type,
        "item": item,
        "timestamp": datetime.utcnow()
    })
    return jsonify({"status": "logged"}), 201

@activity_bp.route("/suggestions", methods=["GET"])
@jwt_required()
def get_suggestions():
    user_id = get_jwt_identity()
    db = get_db()

    # Get top 5 most frequent items
    pipeline = [
        {"$match": {"user_id": ObjectId(user_id)}},
        {"$group": {
            "_id": "$item",
            "count": {"$sum": 1},
            "type": {"$first": "$type"}
        }},
        {"$sort": {"count": -1}},
        {"$limit": 8}
    ]
    results = list(db.activity_logs.aggregate(pipeline))
    
    # Get last active item
    last_active = db.activity_logs.find_one(
        {"user_id": ObjectId(user_id)},
        sort=[("timestamp", -1)]
    )

    suggestions = []
    for r in results:
        suggestions.append({
            "item": r["_id"],
            "count": r["count"],
            "type": r["type"]
        })

    return jsonify({
        "suggestions": suggestions,
        "last_active": {
            "item": last_active["item"],
            "type": last_active["type"]
        } if last_active else None
    }), 200

@activity_bp.route("/scores", methods=["POST", "GET"])
@jwt_required()
def handle_scores():
    user_id = get_jwt_identity()
    db = get_db()

    if request.method == "POST":
        data = request.get_json(silent=True) or {}
        game_id = data.get("game_id")
        score = data.get("score")

        if not game_id or score is None:
            return jsonify({"error": "Missing game_id or score"}), 400

        # Only update if it's actually a high score
        existing = db.high_scores.find_one({"user_id": ObjectId(user_id), "game_id": game_id})
        if not existing or score > existing["score"]:
            db.high_scores.update_one(
                {"user_id": ObjectId(user_id), "game_id": game_id},
                {"$set": {"score": score, "timestamp": datetime.utcnow()}},
                upsert=True
            )
            return jsonify({"status": "updated", "best": score}), 200
        return jsonify({"status": "no change", "best": existing["score"]}), 200

    else:
        scores = list(db.high_scores.find({"user_id": ObjectId(user_id)}))
        return jsonify({
            "scores": {s["game_id"]: s["score"] for s in scores}
        }), 200
