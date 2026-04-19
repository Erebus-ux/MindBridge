"""
backend/app.py  — MindBridge Flask Application
"""

import os
import threading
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
    # Ensure JSON responses are not sorted to maintain predictability
    app.config["JSON_SORT_KEYS"] = False

    # ── extensions ────────────────────────────────────────────────────────────
    CORS(app, origins=[
        "http://localhost:5173", "http://127.0.0.1:5173",
        "http://localhost:5174", "http://127.0.0.1:5174"
    ], supports_credentials=True)

    JWTManager(app)

    # ── blueprints ────────────────────────────────────────────────────────────
    from routes.auth     import auth_bp
    from routes.chat     import chat_bp
    from routes.mood     import mood_bp
    from routes.journal  import journal_bp
    from routes.activity import activity_bp

    app.register_blueprint(auth_bp,     url_prefix="/api/auth")
    app.register_blueprint(chat_bp,     url_prefix="/api/chat")
    app.register_blueprint(mood_bp,     url_prefix="/api/mood")
    app.register_blueprint(journal_bp,  url_prefix="/api/journal")
    app.register_blueprint(activity_bp, url_prefix="/api/activity")

    @app.route("/api/health")
    def health():
        return {"status": "ok", "service": "MindBridge API"}

    # Trigger background load of heavy AI models so they don't block requests
    # Use WERKZEUG_RUN_MAIN to ensure this only runs once in the reloader
    if os.environ.get('WERKZEUG_RUN_MAIN') == 'true' or os.getenv("FLASK_DEBUG") == '0':
        def preload_models():
            try:
                from ai.predictor import EmotionPredictor
                from ai.generator import ChatGenerator
                
                print("[*] Background model pre-load started...")
                # Predictor load is usually faster but can be heavy
                EmotionPredictor.get_instance()
                # Generator load is the main bottleneck (SLM)
                ChatGenerator.get_instance()._load()
                print("[*] All models pre-loaded in background.")
            except Exception as e:
                print(f"[!] Background pre-load error: {e}")

        threading.Thread(target=preload_models, daemon=True).start()



    return app


if __name__ == "__main__":
    app  = create_app()
    port = int(os.getenv("PORT", 5000))
    print(f"[*] MindBridge backend running on http://localhost:{port}")
    # threaded=True is default in Flask 1.0+, but explicit for clarity
    # debug=True can sometimes cause the startup thread to run twice
    app.run(host="0.0.0.0", port=port, debug=os.getenv("FLASK_DEBUG", "1") == "1", threaded=True)
