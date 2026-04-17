from transformers import AutoTokenizer, AutoModelForSequenceClassification

model_name = "cardiffnlp/twitter-roberta-base-emotion"

print("Loading tokenizer...")
tokenizer = AutoTokenizer.from_pretrained(model_name)

print("Loading model...")
model = AutoModelForSequenceClassification.from_pretrained(model_name)

print("✅ Model loaded successfully!")

import torch

text = "I feel very sad today"

inputs = tokenizer(text, return_tensors="pt")

outputs = model(**inputs) 

predictions = torch.nn.functional.softmax(outputs.logits, dim=-1)

labels = ["anger", "joy", "optimism", "sadness"]

predicted_class = torch.argmax(predictions).item()

print("Text:", text)
print("Emotion:", labels[predicted_class])