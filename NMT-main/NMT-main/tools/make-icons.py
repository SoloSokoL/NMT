#!/usr/bin/env python3
"""Генерує іконку сайту: icon.svg і PNG для PWA (icons/*.png).
Іконка — геометрична літера «Н» (дві білі стійки) з жовтою перекладиною-«сходинкою вгору»
на синьому градієнті. Шрифти не потрібні — лише Pillow.
Запуск з кореня сайту:  python3 tools/make-icons.py"""
from PIL import Image, ImageDraw
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOP, BOT = (0x5B, 0x93, 0xFF), (0x1C, 0x3F, 0x97)
WHITE, YEL = (255, 255, 255), (0xF8, 0xDE, 0x55)

# геометрія на полотні 512×512: ліва стійка нижча за праву (росте вгору), жовта перекладина між ними
BAR_W = 64
BARS = ((118, 156, 394), (330, 96, 394))     # (x, верх, низ)
CROSS = (182, 330, 246, 296)                  # x0, x1, y0, y1

def svg():
    x0, x1, y0, y1 = CROSS
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">'
            '<defs><linearGradient id="g" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#5B93FF"/><stop offset="1" stop-color="#1C3F97"/></linearGradient></defs>'
            '<rect width="512" height="512" rx="112" fill="url(#g)"/>'
            + '<rect x="%d" y="%d" width="%d" height="%d" fill="#F8DE55"/>' % (x0, y0, x1 - x0, y1 - y0)
            + ''.join('<rect x="%d" y="%d" width="%d" height="%d" rx="%d" fill="#fff"/>' % (x, t, BAR_W, b - t, BAR_W // 2) for x, t, b in BARS)
            + '</svg>\n')

def gradient(S):
    img = Image.new('RGB', (S, S))
    px = img.load()
    for y in range(S):
        for x in range(S):
            t = min(1, max(0, (y / S) * 0.9 + (x / S) * 0.1))
            px[x, y] = tuple(int(TOP[i] + (BOT[i] - TOP[i]) * t) for i in range(3))
    return img

def png(size, scale, rounded, name, ss=3):
    S = size * ss
    k = S / 512.0
    bg = gradient(S) if S <= 1600 else gradient(S)
    img = bg.convert('RGBA')
    d = ImageDraw.Draw(img)
    # масштаб символу навколо центру (для maskable — менший, щоб влізти у безпечну зону)
    def P(x, y): return (S / 2 + (x - 256) * k * scale, S / 2 + (y - 256) * k * scale)
    x0, x1, y0, y1 = CROSS
    d.rectangle([P(x0, y0)[0], P(x0, y0)[1], P(x1, y1)[0], P(x1, y1)[1]], fill=YEL)
    for x, t, bt in BARS:
        a0, b0 = P(x, t); a1, b1 = P(x + BAR_W, bt)
        d.rounded_rectangle([a0, b0, a1, b1], radius=(a1 - a0) / 2, fill=WHITE)
    if rounded:
        mask = Image.new('L', (S, S), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 112 / 512), fill=255)
        img.putalpha(mask)
    img = img.resize((size, size), Image.LANCZOS)
    if not rounded: img = img.convert('RGB')
    img.save(os.path.join(ROOT, 'icons', name), optimize=True)

if __name__ == '__main__':
    os.makedirs(os.path.join(ROOT, 'icons'), exist_ok=True)
    open(os.path.join(ROOT, 'icon.svg'), 'w', encoding='utf-8').write(svg())
    png(192, 1.0, True, 'icon-192.png')
    png(512, 1.0, True, 'icon-512.png')
    png(512, 0.68, False, 'icon-maskable-512.png')   # maskable: суцільний фон, символ у центральних ~70 %
    png(180, 0.92, False, 'apple-touch-icon.png')
    print('ok')
