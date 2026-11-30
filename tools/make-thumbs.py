#!/usr/bin/env python3
"""Generuje lekkie miniatury dla galerii "Wybrane kadry".

Uzycie (z glownego katalogu repozytorium):
    pip install Pillow
    python tools/make-thumbs.py

Dla kazdego pliku kadry/<kategoria>/<nazwa>.jpg powstaje kadry/<kategoria>/thumbs/<nazwa>.jpg
(dluzszy bok 900 px). Oryginaly nie sa zmieniane. Istniejace, aktualne miniatury sa pomijane.
Dodatkowo ustawia w kadry.json znacznik "_thumbs": true. Dzieki niemu strona uzywa miniatur w kafelkach,
a pelny plik pobiera dopiero w podgladzie. Brakujace miniatury sa zastepowane oryginalem.
"""
import json
from pathlib import Path

from PIL import Image, ImageOps

REPO = Path(__file__).resolve().parent.parent
ROOT = REPO / "kadry"
MANIFEST = REPO / "kadry.json"
MAX_SIDE = 900
QUALITY = 80
EXTENSIONS = {".jpg", ".jpeg"}


def main():
    made = skipped = 0
    for category in sorted(p for p in ROOT.iterdir() if p.is_dir()):
        for src in sorted(category.iterdir()):
            if not src.is_file() or src.suffix.lower() not in EXTENSIONS:
                continue
            out = category / "thumbs" / src.name
            if out.exists() and out.stat().st_mtime >= src.stat().st_mtime:
                skipped += 1
                continue
            out.parent.mkdir(exist_ok=True)
            with Image.open(src) as im:
                im = ImageOps.exif_transpose(im).convert("RGB")
                im.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)
                im.save(out, "JPEG", quality=QUALITY, optimize=True, progressive=True)
            made += 1
            print("OK", out.relative_to(ROOT.parent))
    if MANIFEST.exists():
        data = json.loads(MANIFEST.read_text(encoding="utf-8"))
        if isinstance(data, dict) and data.get("_thumbs") is not True:
            data["_thumbs"] = True
            MANIFEST.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
            print("Ustawiono _thumbs w kadry.json")
    print(f"Gotowe: {made} nowych, {skipped} pominietych.")


if __name__ == "__main__":
    main()
