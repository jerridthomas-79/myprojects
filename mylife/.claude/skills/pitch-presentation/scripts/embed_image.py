#!/usr/bin/env python3
"""Embed a logo/image into a deck so it stays a single standalone file.

Usage: python3 embed_image.py <deck.html> <image> [--placeholder __LOGO__] [--width 480]

Resizes the image to at most --width pixels wide, encodes it as WebP (PNG if Pillow can't write WebP),
and replaces every occurrence of the placeholder with a data: URI. Prints the added size.
"""
import argparse, base64, io, sys
from pathlib import Path

ap = argparse.ArgumentParser()
ap.add_argument('deck'); ap.add_argument('image')
ap.add_argument('--placeholder', default='__LOGO__'); ap.add_argument('--width', type=int, default=480)
a = ap.parse_args()

html = Path(a.deck).read_text(encoding='utf-8')
if a.placeholder not in html:
    sys.exit(f'{a.placeholder} not found in {a.deck}')
try:
    from PIL import Image
    im = Image.open(a.image)
    if im.width > a.width:
        im = im.resize((a.width, round(im.height * a.width / im.width)), Image.LANCZOS)
    buf = io.BytesIO()
    try:
        im.save(buf, 'WEBP', quality=82); mime = 'image/webp'
    except Exception:
        buf = io.BytesIO(); im.save(buf, 'PNG', optimize=True); mime = 'image/png'
    data = buf.getvalue()
except ImportError:  # no Pillow: embed the file as-is
    data = Path(a.image).read_bytes()
    ext = Path(a.image).suffix.lower().lstrip('.')
    mime = {'jpg': 'image/jpeg', 'jpeg': 'image/jpeg', 'svg': 'image/svg+xml'}.get(ext, f'image/{ext}')
uri = f'data:{mime};base64,' + base64.b64encode(data).decode()
Path(a.deck).write_text(html.replace(a.placeholder, uri), encoding='utf-8')
print(f'embedded {len(data)//1024} KB ({mime}) at {html.count(a.placeholder)} place(s)')
