"""
Mendora ilova ikonkalarini yasaydi.

Nima qiladi:
  - mipmap-*/ic_launcher.png        -> yumaloq burchakli, gradient indigo fon + oq "M"
  - mipmap-*/ic_launcher_round.png  -> dumaloq variant
  - mipmap-*/ic_launcher_foreground.png -> adaptive icon uchun shaffof (transparent) rasm

Ishga tushirish:  python scripts/gen-icons.py
"""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

RES = Path("android/app/src/main/res")

# Mendora brend ranglari (tailwind.config.ts dagi brand-500 / brand-900)
C1 = (99, 102, 241)    # #6366f1
C2 = (49, 46, 129)     # #312e81
FONT = "C:/Windows/Fonts/segoeuib.ttf"

# Android ekran zichligi (density) -> ikonka o'lchami
SIZES = {
    "mdpi": 48,
    "hdpi": 72,
    "xhdpi": 96,
    "xxhdpi": 144,
    "xxxhdpi": 192,
}


def gradient(size):
    """Chap yuqoridan o'ng pastga qarab rang o'tadigan fon."""
    small = Image.new("RGB", (64, 64))
    px = small.load()
    for y in range(64):
        for x in range(64):
            t = (x + y) / 126  # 0 dan 1 gacha
            px[x, y] = tuple(round(C1[i] + (C2[i] - C1[i]) * t) for i in range(3))
    return small.resize((size, size), Image.LANCZOS)


def draw_m(draw, box, size):
    """Oq 'M' harfini box markaziga chizadi."""
    font = ImageFont.truetype(FONT, size)
    l, t, r, b = draw.textbbox((0, 0), "M", font=font)
    draw.text(
        (box[0] - (r - l) / 2 - l, box[1] - (b - t) / 2 - t),
        "M",
        font=font,
        fill=(255, 255, 255, 255),
    )


def make_icon(size, round_shape):
    """To'liq ikonka: gradient fon + oq M."""
    base = gradient(size).convert("RGBA")
    mask = Image.new("L", (size, size), 0)
    md = ImageDraw.Draw(mask)
    if round_shape:
        md.ellipse((0, 0, size - 1, size - 1), fill=255)
    else:
        md.rounded_rectangle((0, 0, size - 1, size - 1), radius=int(size * 0.22), fill=255)

    icon = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    icon.paste(base, (0, 0), mask)

    d = ImageDraw.Draw(icon)
    c = size / 2
    draw_m(d, (c, c), int(size * 0.62))
    return icon


def make_foreground(size):
    """Adaptive icon uchun: shaffof fon, o'rtada kichikroq oq M."""
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # adaptive icon kanvasi katta, ko'rinadigan qismi ~61% -> M ni shunga moslaymiz
    draw_m(d, (size / 2, size / 2), int(size * 0.60))
    return img


def main():
    for density, size in SIZES.items():
        folder = RES / f"mipmap-{density}"
        folder.mkdir(parents=True, exist_ok=True)
        make_icon(size, False).save(folder / "ic_launcher.png")
        make_icon(size, True).save(folder / "ic_launcher_round.png")
        make_foreground(round(size * 2.25)).save(folder / "ic_launcher_foreground.png")
        print(f"{density}: {size}px tayyor")

    # adaptive icon foni uchun brend rangi
    colors = RES / "values" / "ic_launcher_background.xml"
    colors.write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n'
        "<resources>\n"
        '    <color name="ic_launcher_background">#4F46E5</color>\n'
        "</resources>\n",
        encoding="utf-8",
    )
    print("Rang yangilandi: #4F46E5")


if __name__ == "__main__":
    main()
