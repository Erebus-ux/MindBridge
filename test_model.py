import sys
import os

# Add backend directory to sys.path to import local AI modules
sys.path.append(os.path.join(os.path.dirname(__file__), "backend"))

from ai.predictor import EmotionPredictor

print("Loading your custom trained model...")
predictor = EmotionPredictor.get_instance()

if predictor.loaded:
    print(f"✅ Model loaded successfully! (Backend: {predictor.backend})")
else:
    print("⚠️ Custom weights not found. Using Rule-Based fallback.")

print("\n==================================")
print("     Type a sentence to test      ")
print("   Type 'quit' or 'exit' to stop ")
print("==================================")

while True:
    try:
        text = input("\nEnter sentence: ")
        if text.strip().lower() in ['quit', 'exit']:
            print("Exiting...")
            break
            
        if not text.strip():
            continue
            
        # Your custom predictor handles everything and returns the 5 categories
        result = predictor.predict(text)
        
        print(f"-> Predicted Category: {result['emotion'].upper()}")
        print(f"-> Confidence Score:   {result['confidence']:.2f}")
        
        if result['is_crisis']:
            print("-> ⚠️ CRISIS DETECTED")
        
    except KeyboardInterrupt:
        print("\nExiting...")
        break
    except Exception as e:
        print(f"Error: {e}")