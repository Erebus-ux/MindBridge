"""
backend/routes/journal.py
-------------------------
Encrypted journal entries using Fernet symmetric encryption.
"""

import base64
import os
from datetime import datetime, timezone

from bson import ObjectId
from cryptography.fernet import Fernet
from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from models.db import get_db

journal_bp = Blueprint("journal", __name__)


def _get_cipher():
    key = os.getenv("ENCRYPTION_KEY")
    if not key:
        # generate a key for dev (not persistent across restarts)
        key = base64.urlsafe_b64encode(os.urandom(32)).decode()
    # ensure correct Fernet key format
    raw = base64.urlsafe_b64decode(key + "==")[:32]
    fernet_key = base64.urlsafe_b64encode(raw)
    return Fernet(fernet_key)


@journal_bp.route("", methods=["POST"])
@jwt_required()
def create_entry():
    user_id = get_jwt_identity()
    data    = request.get_json(silent=True) or {}
    content = data.get("content", "").strip()
    title   = data.get("title",   "Untitled").strip()

    if not content:
        return jsonify({"error": "Content cannot be empty"}), 400

    cipher           = _get_cipher()
    encrypted_content = cipher.encrypt(content.encode()).decode()

    db     = get_db()
    result = db.journals.insert_one({
        "user_id":   ObjectId(user_id),
        "title":     title,
        "content":   encrypted_content,
        "timestamp": datetime.now(timezone.utc),
    })

    return jsonify({"id": str(result.inserted_id), "message": "Journal saved"}), 201


@journal_bp.route("", methods=["GET"])
@jwt_required()
def get_entries():
    user_id = get_jwt_identity()
    limit   = int(request.args.get("limit", 20))

    db      = get_db()
    entries = list(
        db.journals
          .find({"user_id": ObjectId(user_id)})
          .sort("timestamp", -1)
          .limit(limit)
    )

    cipher = _get_cipher()
    result = []
    for entry in entries:
        try:
            decrypted = cipher.decrypt(entry["content"].encode()).decode()
        except Exception:
            decrypted = "[Could not decrypt entry]"
        result.append({
            "id":        str(entry["_id"]),
            "title":     entry.get("title", "Untitled"),
            "content":   decrypted,
            "timestamp": entry["timestamp"].isoformat(),
        })

    return jsonify({"entries": result}), 200


@journal_bp.route("/<entry_id>", methods=["DELETE"])
@jwt_required()
def delete_entry(entry_id):
    user_id = get_jwt_identity()
    db      = get_db()
    result  = db.journals.delete_one({
        "_id":     ObjectId(entry_id),
        "user_id": ObjectId(user_id),
    })
    if result.deleted_count == 0:
        return jsonify({"error": "Entry not found"}), 404
    return jsonify({"message": "Deleted"}), 200
