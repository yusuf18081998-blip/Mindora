"""
MINDOR logotipidan barcha ilova ikonkalarini yasaydi.

Manba: o'quvchi yuborgan logo (ko'k kitob "M" belgisi + MINDOR yozuvi).
Nima qiladi:
  - public/logo.png, public/logo-mark.png      -> sayt tepasi uchun logo
  - public/icons/*.png                          -> PWA / brauzer ikonkasi
  - electron/build/icon.png, icon.ico           -> Windows/Linux ilova ikonkasi
  - android/.../mipmap-*/ic_launcher*.png       -> Android APK ikonkasi

Ishga tushirish:  python scripts/gen-logo-icons.py
"""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
NAVY = (18, 49, 94)        # to'q ko'k
LIGHT = (14, 165, 233)     # och ko'k
ORANGE = (245, 166, 35)    # sariq nuqta
WHITE = (255, 255, 255)
FONT = "C:/Windows/Fonts/segoeuib.ttf"
S = 1024  # asosiy chizma o'lchami


def bezier(p0, p1, p2, n=40):
    pts = []
    for i in range(n + 1):
        t = i / n
        x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t ** 2 * p2[0]
        y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t ** 2 * p2[1]
        pts.append((x, y))
    return pts


def draw_mark(d):
    """Kitob 'M' belgisini chizadi (1024 kanvas, markazda)."""
    w = 34
    # chap tashqi (to'q ko'k) va ichki (och ko'k) ustunlar
    d.line([(395, 335), (395, 545), (485, 495), (485, 410)], fill=NAVY, width=w, joint="curve")
    d.line([(440, 290), (440, 500), (485, 475)], fill=LIGHT, width=w, joint="curve")
    # o'ng ichki va tashqi ustunlar
    d.line([(584, 290), (584, 500), (539, 475)], fill=LIGHT, width=w, joint="curve")
    d.line([(629, 335), (629, 545), (539, 495), (539, 410)], fill=NAVY, width=w, joint="curve")
    # o'rtadagi egri chiziq (V)
    d.line(bezier((440, 360), (512, 485), (584, 360)), fill=NAVY, width=26, joint="curve")
    # sariq nuqta
    r = 15
    d.ellipse([512 - r, 462 - r, 512 + r, 462 + r], fill=ORANGE)


def draw_text(d):
    """MINDOR yozuvini harflar oralig'i bilan chizadi."""
    word = "MINDOR"
    font = ImageFont.truetype(FONT, 118)
    gap = 16
    widths = [d.textlength(ch, font=font) for ch in word]
    total = sum(widths) + gap * (len(word) - 1)
    x = (S - total) / 2
    for ch, cw in zip(word, widths):
        d.text((x, 600), ch, font=font, fill=NAVY)
        x += cw + gap


def full_logo(size, pad_scale=1.0):
    """To'liq logo: oq fon + belgi + MINDOR yozuvi."""
    img = Image.new("RGBA", (S, S), WHITE + (255,))
    d = ImageDraw.Draw(img)
    draw_mark(d)
    draw_text(d)
    if pad_scale != 1.0:
        inner = img.resize((int(S * pad_scale), int(S * pad_scale)), Image.LANCZOS)
        img = Image.new("RGBA", (S, S), WHITE + (255,))
        img.paste(inner, ((S - inner.width) // 2, (S - inner.height) // 2), inner)
    return img.resize((size, size), Image.LANCZOS)


def mark_only(size, scale=0.82):
    """Faqat belgi (yozuvsiz), shaffof fon — kichik ikonkalar uchun."""
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    draw_mark(d)
    # belgini kanvas markaziga kichraytirib joylaymiz
    box = img.getbbox()
    crop = img.crop(box)
    side = int(S * scale)
    crop = crop.resize((side, int(side * crop.height / crop.width)), Image.LANCZOS)
    out = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    out.paste(crop, ((S - crop.width) // 2, (S - crop.height) // 2), crop)
    return out.resize((size, size), Image.LANCZOS)


def save(img, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path)
    print("tayyor:", path.relative_to(ROOT))


def main():
    # Sayt logosi
    save(full_logo(1024), ROOT / "public/logo.png")
    save(mark_only(1024), ROOT / "public/logo-mark.png")

    # PWA / brauzer ikonkasi
    save(full_logo(512), ROOT / "public/icons/icon-512.png")
    save(full_logo(192), ROOT / "public/icons/icon-192.png")
    save(full_logo(512, pad_scale=0.8), ROOT / "public/icons/icon-maskable-512.png")
    save(full_logo(180), ROOT / "public/icons/apple-touch-icon.png")

    # Windows / Linux (Electron) ikonkasi
    save(full_logo(512), ROOT / "electron/build/icon.png")
    ico = full_logo(256)
    ico.save(ROOT / "electron/build/icon.ico", sizes=[(16, 16), (24, 24), (32, 32),
             (48, 48), (64, 64), (128, 128), (256, 256)])
    print("tayyor: electron/build/icon.ico")

    # Android APK ikonkasi
    res = ROOT / "android/app/src/main/res"
    sizes = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
    for density, size in sizes.items():
        folder = res / f"mipmap-{density}"
        save(full_logo(size), folder / "ic_launcher.png")
        save(mark_only(size * 2), folder / "ic_launcher_foreground.png")
    (res / "values").mkdir(parents=True, exist_ok=True)
    (res / "values" / "ic_launcher_background.xml").write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n'
        '    <color name="ic_launcher_background">#FFFFFF</color>\n</resources>\n',
        encoding="utf-8",
    )
    print("Android fon rangi oq qilindi")


if __name__ == "__main__":
    main()
