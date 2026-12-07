#!/usr/bin/env python3
"""Tuiles de détail de la Terre (module refonte/globe/terre.js, option « detail ») : le globe zoomé reste net.

La texture la plus fine (terre_8192.jpg) donne 23 pixels par degré ; un résumé de la vue monde zoome jusqu'à demander 46 pixels
réels par degré (écran Retina), l'exploration libre davantage. Les tuiles reprennent la version haute résolution de la même
source, Natural Earth II avec relief ombré et eau, 1:10 m (NE2_HR_LC_SR_W.tif, 21 600 × 10 800, domaine public, « Made with Natural
Earth »), avec l'étalonnage de etalonner.py (mêmes couleurs que la texture de base).

Découpage : 24 × 12 tuiles de 15° × 15°, 1024 × 1024 px (68 px par degré), equirectangulaires ; tuile <i>_<j>.jpg, i = colonne
depuis 180° O, j = rangée depuis 90° N. Le module charge une fenêtre de 4 × 4 tuiles (60°) autour de la caméra.
Source : https://naturalearth.s3.amazonaws.com/10m_raster/NE2_HR_LC_SR_W.zip (325 Mo).
Usage : python3 tuiles.py <NE2_HR_LC_SR_W.tif> [sortie]   (défaut : refonte/globe/detail/ ; ≈ 2 min, pic mémoire ≈ 3 Go)"""
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from etalonner import etalonner
Image.MAX_IMAGE_PIXELS = None

PAS, COTE, QUALITE = 15, 1024, 78
src = Image.open(sys.argv[1]); src.load()
W, H = src.size; assert W == 2 * H, src.size
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'detail')
os.makedirs(OUT, exist_ok=True)
px = W / 360.0; tot = 0
for j in range(180 // PAS):
    for i in range(360 // PAS):
        x0, y0 = round(i * PAS * px), round(j * PAS * px)
        t = src.crop((x0, y0, round((i + 1) * PAS * px), round((j + 1) * PAS * px))).convert('RGB').resize((COTE, COTE), Image.LANCZOS)
        a = etalonner(np.asarray(t), np.random.default_rng(20261207 + j * 100 + i))   # grain fixe, différent d'une tuile à l'autre
        f = os.path.join(OUT, '%d_%d.jpg' % (i, j))
        Image.fromarray(a).save(f, 'JPEG', quality=QUALITE, optimize=True, progressive=True, subsampling=2)
        tot += os.path.getsize(f)
print('%d tuiles, %.1f Mo' % ((360 // PAS) * (180 // PAS), tot / 1e6))
