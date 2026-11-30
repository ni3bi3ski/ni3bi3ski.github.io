#!/usr/bin/env python3
"""Generuje lekkie miniatury dla strony.

Uzycie (z glownego katalogu repozytorium):
    pip install Pillow
    python tools/make-thumbs.py

1) Dla kazdego pliku kadry/<kategoria>/<nazwa>.jpg powstaje kadry/<kategoria>/thumbs/<nazwa>.jpg
   (dluzszy bok 900 px). Oryginaly nie sa zmieniane. Istniejace, aktualne miniatury sa pomijane.
   Dodatkowo ustawia w kadry.json znacznik "_thumbs": true. Dzieki niemu strona uzywa miniatur w kafelkach,
   a pelny plik pobiera dopiero w podgladzie. Brakujace miniatury sa zastepowane oryginalem.
2) Zdjecie DSC06720-2.jpg z glownego katalogu (sekcja "O mnie") zmniejsza do img/about.jpg
   (dluzszy bok 1000 px, bez metadanych EXIF).
3) Z tego samego zdjecia sklada obrazek podgladu linku img/og.jpg (1200x630): zdjecie w calosci po lewej,
   imie i nazwisko po prawej. Zdjecie poziome jest zamiast tego kadrowane na cala powierzchnie.
"""
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

REPO = Path(__file__).resolve().parent.parent
ROOT = REPO / "kadry"
MANIFEST = REPO / "kadry.json"
MAX_SIDE = 900
QUALITY = 80
EXTENSIONS = {".jpg", ".jpeg"}

ABOUT_SRC = REPO / "DSC06720-2.jpg"
ABOUT_OUT = REPO / "img" / "about.jpg"
ABOUT_SIDE = 1000
ABOUT_QUALITY = 82

OG_OUT = REPO / "img" / "og.jpg"
OG_SIZE = (1200, 630)
OG_BG = (11, 11, 11)
OG_ACCENT = (200, 163, 82)
OG_TEXT = (237, 234, 227)
OG_MUTED = (143, 138, 130)
FONT_BOLD = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
]
FONT_REGULAR = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
]


def make_about():
    if not ABOUT_SRC.exists():
        return 0
    if ABOUT_OUT.exists() and ABOUT_OUT.stat().st_mtime >= ABOUT_SRC.stat().st_mtime:
        return 0
    ABOUT_OUT.parent.mkdir(exist_ok=True)
    with Image.open(ABOUT_SRC) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        im.thumbnail((ABOUT_SIDE, ABOUT_SIDE), Image.LANCZOS)
        im.save(ABOUT_OUT, "JPEG", quality=ABOUT_QUALITY, optimize=True, progressive=True)
        print("OK", ABOUT_OUT.relative_to(REPO), im.size)
    return 1


def load_font(candidates, size):
    for path in candidates:
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    return ImageFont.load_default(size)


def make_og():
    if not ABOUT_SRC.exists():
        return 0
    newest = max(ABOUT_SRC.stat().st_mtime, Path(__file__).stat().st_mtime)
    if OG_OUT.exists() and OG_OUT.stat().st_mtime >= newest:
        return 0
    OG_OUT.parent.mkdir(exist_ok=True)
    width, height = OG_SIZE
    with Image.open(ABOUT_SRC) as src:
        photo = ImageOps.exif_transpose(src).convert("RGB")
    if photo.width / photo.height >= 1.5:
        canvas = ImageOps.fit(photo, OG_SIZE, Image.LANCZOS, centering=(0.5, 0.3))
    else:
        canvas = Image.new("RGB", OG_SIZE, OG_BG)
        panel_w = min(round(height * photo.width / photo.height), 560)
        canvas.paste(ImageOps.fit(photo, (panel_w, height), Image.LANCZOS, centering=(0.5, 0.2)), (0, 0))
        draw = ImageDraw.Draw(canvas)
        x = panel_w + 64
        draw.text((x, 190), "FOTOGRAF \u00b7 BIELSKO-BIA\u0141A", font=load_font(FONT_REGULAR, 24), fill=OG_ACCENT)
        name_font = load_font(FONT_BOLD, 76)
        draw.text((x, 240), "Jarek", font=name_font, fill=OG_TEXT)
        draw.text((x, 326), "\u017burawski", font=name_font, fill=OG_TEXT)
        draw.text((x, 450), "Reporta\u017c \u00b7 Portret \u00b7 Ulica", font=load_font(FONT_REGULAR, 28), fill=OG_MUTED)
        draw.text((x, 500), "jarekzurawski.pl", font=load_font(FONT_REGULAR, 26), fill=OG_ACCENT)
    canvas.save(OG_OUT, "JPEG", quality=85, optimize=True, progressive=True)
    print("OK", OG_OUT.relative_to(REPO), canvas.size, OG_OUT.stat().st_size, "B")
    return 1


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
    made += make_about()
    made += make_og()
    if MANIFEST.exists():
        data = json.loads(MANIFEST.read_text(encoding="utf-8"))
        if isinstance(data, dict) and data.get("_thumbs") is not True:
            data["_thumbs"] = True
            MANIFEST.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
            print("Ustawiono _thumbs w kadry.json")
    print(f"Gotowe: {made} nowych, {skipped} pominietych.")


if __name__ == "__main__":
    main()
