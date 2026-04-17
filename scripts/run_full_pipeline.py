"""
Run preprocessing then training (exit non-zero on failure).
Usage: python scripts/run_full_pipeline.py
"""

import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def run(cmd: list[str]) -> None:
    print("+", " ".join(cmd), flush=True)
    r = subprocess.run(cmd, cwd=str(ROOT))
    if r.returncode != 0:
        sys.exit(r.returncode)


def main():
    run([sys.executable, str(ROOT / "scripts" / "preprocess_dataset.py")])
    run([sys.executable, str(ROOT / "scripts" / "train_emotion_model.py")])
    print("Pipeline finished OK.", flush=True)


if __name__ == "__main__":
    main()
