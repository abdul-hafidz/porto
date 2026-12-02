"""Segmentasi subjek dengan rembg.

Pakai:
  scripts/.venv/Scripts/python.exe -I scripts/cutout_person.py [model] [src] [out]
Default: foto L4 → assets/processed/l4-person-mask.png dengan model u2net_human_seg.
Contoh Asta: ... cutout_person.py isnet-anime assets/images/asta.jpg assets/processed/asta-cutout.png
Grading & penempatan dilakukan oleh process-assets.mjs.
"""
from pathlib import Path
import sys

from rembg import new_session, remove
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
model = sys.argv[1] if len(sys.argv) > 1 else "u2net_human_seg"
SRC = ROOT / (sys.argv[2] if len(sys.argv) > 2 else "assets/images/Background4.jpeg")
OUT = ROOT / (sys.argv[3] if len(sys.argv) > 3 else "assets/processed/l4-person-mask.png")

session = new_session(model)
img = Image.open(SRC).convert("RGB")
cut = remove(img, session=session, post_process_mask=True)
OUT.parent.mkdir(parents=True, exist_ok=True)
cut.save(OUT)
print(f"{model}: {SRC.name} {img.size} -> {OUT}")
