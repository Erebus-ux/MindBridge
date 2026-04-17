"""
backend/ai/generator.py
-----------------------
Local generative AI conversational engine using BlenderBot to ensure 
100% free, private, and human-like interactions without cloud APIs.
"""

from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
import torch

class ChatGenerator:
    _instance = None

    def __init__(self):
        print("[*] Loading Local Generative AI (BlenderBot)... This may take a minute on first boot.")
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        model_name = "facebook/blenderbot-400M-distill"
        self.tokenizer = AutoTokenizer.from_pretrained(model_name)
        self.model = AutoModelForSeq2SeqLM.from_pretrained(model_name).to(self.device)
        self.loaded = True
        print(f"[*] Generative AI loaded on {self.device.upper()}!")

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    def generate_reply(self, user_message: str, predicted_emotion: str) -> str:
        """
        Generates a human-like, empathetic reply based on the user's message.
        BlenderBot is natively conversational and empathetic.
        """
        # If the predictor detected severe sadness but the bot might be too casual, 
        # we can pass it directly, Blenderbot handles trauma moderately well natively.
        inputs = self.tokenizer([user_message], return_tensors="pt").to(self.device)
        
        reply_ids = self.model.generate(
            **inputs,
            max_length=150,
            temperature=0.7,
            do_sample=True,
            top_p=0.9
        )
        
        reply = self.tokenizer.batch_decode(reply_ids, skip_special_tokens=True)[0]
        return reply
