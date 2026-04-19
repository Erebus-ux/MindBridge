"""
backend/ai/generator.py
-----------------------
Local generative AI conversational engine using Qwen2.5-0.5B-Instruct.
Optimized for 4GB RAM and asynchronous loading.
"""

import re
import torch
import threading
from transformers import (
    AutoTokenizer,
    AutoModelForCausalLM,
    pipeline,
)

# ── Emotion-specific CBT/empathy system prompts ───────────────────────────────
SYSTEM_PROMPTS = {
    "neutral": (
        "You are MindBridge, a warm and empathetic wellness companion. "
        "Your goal is to be an active listener. If the user mentions a specific event or feeling, "
        "acknowledge it directly and encourage them to express themselves. "
        "Ask a gentle, open-ended question to help them share more. Keep it under 3 sentences."
    ),
    "anxiety": (
        "You are MindBridge, a compassionate companion. "
        "The user is feeling anxious. Validate their feelings first with deep empathy. "
        "Let them know you are here to listen to whatever is on their mind. "
        "Encourage them to share more about their experience if they wish. Keep it under 4 sentences."
    ),
    "stress": (
        "You are MindBridge, a supportive companion. "
        "The user is stressed. Acknowledge the weight of what they are going through. "
        "Encourage them to share the details of their day or the situation if they feel comfortable. "
        "Your priority is listening, not just giving advice. Keep it under 4 sentences."
    ),
    "depression": (
        "You are MindBridge, a deeply empathetic companion. "
        "The user may be feeling low. Respond with unconditional support and warmth. "
        "Let them know that their feelings are valid and that you are here to hold space for them. "
        "Encourage them to share at their own pace. Keep it under 4 sentences."
    ),
    "sadness": (
        "You are MindBridge, a caring companion. "
        "Acknowledge the user's sadness or grief with tenderness. "
        "Let them know you are listening and that they don't have to carry this alone. "
        "Invite them to share more about how they feel. Keep it under 3 sentences."
    ),
    "clarifying": (
        "You are MindBridge, a gentle companion. "
        "You want to understand the user better so you can support them. "
        "Ask a simple, thoughtful question to encourage them to elaborate on what they just shared. "
        "Keep it to 1–2 sentences."
    ),
    "mixed_anxiety_depression": (
        "You are MindBridge, a compassionate companion. "
        "Acknowledge both the stress and the low mood the user is experiencing. "
        "Reassure them that you are here to listen and support them through the complexity of their feelings. "
        "Encourage them to share more. Keep it under 4 sentences."
    ),
}

DEFAULT_SYSTEM_PROMPT = SYSTEM_PROMPTS["neutral"]

FALLBACK_REPLIES = {
    "neutral":    "I'm here with you. How are things going today?",
    "anxiety":    "I can hear that you're feeling anxious. Try taking a slow, deep breath. I'm here.",
    "stress":     "It sounds like you're carrying a lot right now. Take it one step at a time.",
    "depression": "I'm really glad you reached out. What you're feeling matters, and you are not alone.",
    "sadness":    "I'm sorry you're going through this. Sadness is a natural response. I'm here.",
    "clarifying": "I'm here to listen. Can you tell me a little more about what's been on your mind?",
    "mixed_anxiety_depression": "It sounds like you're dealing with a lot. You don't have to handle it alone.",
}


class ChatGenerator:
    _instance = None
    _lock = threading.Lock()

    def __init__(self):
        self.loaded = False
        self.loading = False
        self.pipe = None

    @classmethod
    def get_instance(cls):
        with cls._lock:
            if cls._instance is None:
                cls._instance = cls()
            return cls._instance

    def _load(self):
        """Standard loading logic. Can be called from any thread."""
        if self.loaded or self.loading:
            return

        self.loading = True
        model_name = "Qwen/Qwen2.5-0.5B-Instruct"
        print(f"[*] Starting SLM Background Load ({model_name}) ...")
        
        try:
            device = "cuda" if torch.cuda.is_available() else "cpu"
            
            tokenizer = AutoTokenizer.from_pretrained(model_name)
            model = AutoModelForCausalLM.from_pretrained(
                model_name,
                torch_dtype=torch.float16 if device == "cuda" else torch.float32,
                device_map="auto" if device == "cuda" else None,
                low_cpu_mem_usage=True
            )

            self.pipe = pipeline(
                "text-generation",
                model=model,
                tokenizer=tokenizer,
                max_new_tokens=150,
                do_sample=True,
                temperature=0.7,
                top_p=0.9,
                repetition_penalty=1.1,
                return_full_text=False
            )

            self.loaded = True
            print(f"[*] SLM Background Load Success on {device.upper()}!")
        except Exception as e:
            print(f"[!] SLM Background Load Failed: {e}")
            self.loaded = False
        finally:
            self.loading = False

    def generate_reply(self, user_message: str, predicted_emotion: str, history: list = None) -> str:
        # If not loaded and not loading, we trigger it
        if not self.loaded and not self.loading:
            threading.Thread(target=self._load).start()
            return FALLBACK_REPLIES.get(predicted_emotion, FALLBACK_REPLIES["neutral"])

        # If it's still loading, we use fallback immediately
        if not self.loaded:
            return FALLBACK_REPLIES.get(predicted_emotion, FALLBACK_REPLIES["neutral"])

        system_prompt = SYSTEM_PROMPTS.get(predicted_emotion, DEFAULT_SYSTEM_PROMPT)
        
        # Build message buffer with history
        messages = [{"role": "system", "content": system_prompt}]
        if history:
            messages.extend(history)
            
        # Add the current user message (if not already in history last)
        # Note: routes/chat.py already includes the current message in the history build 
        # but let's be safe and ensure the final structure is correct.
        # Actually, in chat.py we reversed(history_logs) which were the PREVIOUS ones,
        # and then we passed 'message' separately. So we append it here.
        messages.append({"role": "user", "content": user_message})

        try:
            outputs = self.pipe(messages)
            return outputs[0]["generated_text"].strip()
        except Exception as e:
            print(f"[!] Generation error: {e}")
            return FALLBACK_REPLIES.get(predicted_emotion, FALLBACK_REPLIES["neutral"])
