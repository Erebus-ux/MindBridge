"""backend/models/db.py — MongoDB connection singleton"""

import os
from pymongo import MongoClient
from pymongo.errors import ConnectionFailure

_client = None
_db     = None

def get_db():
    global _client, _db
    if _db is None:
        uri    = os.getenv("MONGO_URI", "mongodb://localhost:27017/mindbridge")
        _client = MongoClient(uri, serverSelectionTimeoutMS=5000)
        try:
            _client.admin.command("ping")
            print("[*] MongoDB connected")
        except ConnectionFailure:
            print("[!] MongoDB connection failed — check MONGO_URI in .env")
            raise
        _db = _client.get_default_database()
    return _db
