#!/usr/bin/env python3
"""Planches-contact des captures d'audit. Usage : planche.py <dossier> <préfixe> <colonnes> [largeur de vignette]
→ <dossier>/planches/<préfixe>-NN.png ; chaque vignette porte le nom de l'étape."""
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
d, pre, cols = sys.argv[1], sys.argv[2], int(sys.argv[3]); tw = int(sys.argv[4]) if len(sys.argv) > 4 else 0
fs = sorted(glob.glob(f'{d}/{pre}-[0-9][0-9]-*.png')); os.makedirs(d + '/planches', exist_ok=True)
rows = 2 if cols <= 2 else 1; per = cols * rows
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
except Exception: font = ImageFont.load_default()
for i in range(0, len(fs), per):
    ims = [Image.open(f) for f in fs[i:i + per]]
    w = tw or ims[0].width; h = int(ims[0].height * w / ims[0].width)
    sheet = Image.new('RGB', (cols * w + (cols - 1) * 6, rows * (h + 30)), '#202020'); dr = ImageDraw.Draw(sheet)
    for j, im in enumerate(ims):
        x, y = (j % cols) * (w + 6), (j // cols) * (h + 30)
        sheet.paste(im.convert('RGB').resize((w, h), Image.LANCZOS), (x, y + 30))
        dr.text((x + 6, y + 4), os.path.basename(fs[i + j])[len(pre) + 1:-4], fill='#ffd36b', font=font)
    sheet.save(f'{d}/planches/{pre}-{i // per + 1:02d}.png')
print(len(fs), 'captures →', (len(fs) + per - 1) // per, 'planches')
