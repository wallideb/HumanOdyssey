"""Fondu des bords du fond en relief (moteur/relief/<carte>.json).
Quand la caméra recule (téléphone, intro « avant l'an 1000 »), le bord rectangulaire de l'estompage se voyait.
On rend les bords transparents progressivement (6 % de chaque côté). Idempotent : la clé "fondu" marque les fichiers traités."""
import base64, io, json, os
import numpy as np
from PIL import Image
ICI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'moteur', 'relief')
for nom in sorted(os.listdir(ICI)):
    p = os.path.join(ICI, nom); d = json.load(open(p))
    if d.get('fondu'): print(nom, 'déjà traité'); continue
    im = Image.open(io.BytesIO(base64.b64decode(d['src'].split(',', 1)[1]))).convert('RGBA')
    a = np.asarray(im).astype(np.float32); H, W = a.shape[:2]
    def rampe(n):
        k = max(2, int(n * .06)); r = np.ones(n, np.float32); t = np.linspace(0, 1, k, dtype=np.float32); t = t * t * (3 - 2 * t)
        r[:k] = t; r[-k:] = t[::-1]; return r
    a[..., 3] *= np.outer(rampe(H), rampe(W))
    buf = io.BytesIO(); Image.fromarray(a.round().astype(np.uint8), 'RGBA').save(buf, 'WEBP', quality=40, method=6)
    av = len(d['src']); d['src'] = 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode(); d['fondu'] = True
    json.dump(d, open(p, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(nom, av, '→', len(d['src']))
