"""
backend/app.py  — MindBridge Flask Application
"""

import os
from datetime import timedelta

from dotenv import load_dotenv
from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager

load_dotenv()

# ── app factory ───────────────────────────────────────────────────────────────
def create_app():
    app = Flask(__name__)

    # ── config ────────────────────────────────────────────────────────────────
    app.config["JWT_SECRET_KEY"]        = os.getenv("JWT_SECRET_KEY", "dev-secret-change-me")
    app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(hours=12)
    app.config["MONGO_URI"]             = os.getenv("MONGO_URI", "mongodb://localhost:27017/mindbridge")

    # ── extensions ────────────────────────────────────────────────────────────
    CORS(app, origins=["http://localhost:5173", "http://127.0.0.1:5173"])
    JWTManager(app)

    # ── blueprints ────────────────────────────────────────────────────────────
    from routes.auth    import auth_bp
    from routes.chat    import chat_bp
    from routes.mood    import mood_bp
    from routes.journal import journal_bp

    app.register_blueprint(auth_bp,    url_prefix="/api/auth")
    app.register_blueprint(chat_bp,    url_prefix="/api/chat")
    app.register_blueprint(mood_bp,    url_prefix="/api/mood")
    app.register_blueprint(journal_bp, url_prefix="/api/journal")

    @app.route("/api/health")
    def health():
        return {"status": "ok", "service": "MindBridge API"}

    return app


if __name__ == "__main__":
    app  = create_app()
    port = int(os.getenv("PORT", 5000))
    print(f"[*] MindBridge backend running on http://localhost:{port}")
    app.run(host="0.0.0.0", port=port, debug=os.getenv("FLASK_DEBUG", "1") == "1")
