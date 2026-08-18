"""Resize/compress the photos for web use. Originals in imagenes/ are
left untouched; optimized copies go to imagenes/web/ and are what the
site actually references."""

from pathlib import Path
from PIL import Image, ImageOps

SRC = Path(__file__).parent / "imagenes"
OUT = SRC / "web"
OUT.mkdir(exist_ok=True)

# (filename, max long-edge px, jpeg quality)
JOBS = [
    ("foto_grupal_1.jpg", 1800, 80),
    ("foto_grupal_2.jpg", 1800, 80),
    ("foto_grupal_3.jpg", 1800, 80),
    ("foto_vertical_1.jpg", 1800, 80),
    ("foto_vertical_2.jpg", 1800, 80),
    ("foto_versiculo.jpg", 1400, 80),
    ("mapa_suecia.jpg", 1600, 82),
]

for name, max_edge, quality in JOBS:
    src_path = SRC / name
    img = Image.open(src_path)
    img = ImageOps.exif_transpose(img)  # bake in rotation, drop EXIF
    img = img.convert("RGB")

    w, h = img.size
    scale = min(1.0, max_edge / max(w, h))
    if scale < 1.0:
        img = img.resize((round(w * scale), round(h * scale)), Image.LANCZOS)

    out_path = OUT / name
    img.save(out_path, "JPEG", quality=quality, optimize=True)
    print(f"{name}: {src_path.stat().st_size:,}B -> {out_path.stat().st_size:,}B "
          f"({img.size[0]}x{img.size[1]})")
