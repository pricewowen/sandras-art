"""Center-crop images to 9:16 portrait for Instagram feed."""
from pathlib import Path

from PIL import Image

ASSETS = Path(r"C:\Users\price\.cursor\projects\c-Users-price-OneDrive-Documents-OOSD-CAPSTONE\assets")
OUT = Path(r"C:\Users\price\OneDrive\Documents\OOSD\CAPSTONE\demo\public\images\instagram")
TARGET_W = 1080
TARGET_H = 1920
TARGET_RATIO = 9 / 16

FILES = [
    "ig-workshop-01-sorting.png",
    "ig-workshop-02-clamping.png",
    "ig-workshop-03-tools-wall.png",
    "ig-workshop-04-sanding.png",
    "ig-workshop-05-storage-bins.png",
    "ig-workshop-06-measuring.png",
    "ig-workshop-07-glue-prep.png",
    "ig-workshop-08-gluing.png",
    "ig-workshop-09-cleanup.png",
    "ig-workshop-10-window-light.png",
]


def center_crop_9_16(img: Image.Image) -> Image.Image:
    w, h = img.size
    current_ratio = w / h

    if current_ratio > TARGET_RATIO:
        new_w = int(h * TARGET_RATIO)
        left = (w - new_w) // 2
        cropped = img.crop((left, 0, left + new_w, h))
    else:
        new_h = int(w / TARGET_RATIO)
        top = (h - new_h) // 2
        cropped = img.crop((0, top, w, top + new_h))

    return cropped.resize((TARGET_W, TARGET_H), Image.Resampling.LANCZOS)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)

    for name in FILES:
        src = ASSETS / name
        if not src.exists():
            print(f"SKIP missing: {name}")
            continue

        with Image.open(src) as img:
            rgb = img.convert("RGB")
            out = center_crop_9_16(rgb)
            dest = OUT / name
            out.save(dest, "PNG", optimize=True)
            print(f"OK {name} -> {out.size}")


if __name__ == "__main__":
    main()
