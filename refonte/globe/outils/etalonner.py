#!/usr/bin/env python3
"""Étalonnage des textures de la Terre pour l'Atlas (module refonte/globe/terre.js).

Source : Natural Earth II avec relief ombré et eau, 1:50 m (NE2_50M_LC_SR_W.tif, domaine public,
« Made with Natural Earth »). Le fichier contient déjà les terres (occupation du sol + relief ombré)
et les mers (teinte de profondeur + relief sous-marin) : on le ré-étalonne point par point.

  - mers : repérées par leur dominante bleue (B − R), remplacées par une rampe bleu nuit désaturée
    pilotée par la luminance d'origine (profondeur + relief sous-marin restent lisibles) ;
  - terres : désaturées, assombries, hautes lumières (glaces, déserts) comprimées ;
  - grain léger cuit dans l'image (plus faible sur les mers), fixe (graine constante).

Usage : python3 etalonner.py [apercu]      (apercu : ne produit que la version 2048 dans /tmp)
Mémoire : traitement par bandes de 512 lignes ; pic ≈ 1,2 Go pour la version 8192.
"""
import sys, os, base64
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None

ICI = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ICI, '..', '..', 'terre', 'NE2_50M_LC_SR_W.tif')
OUT = os.path.join(ICI, '..')

# ---- réglages (valeurs linéaires 0..1 sur les composantes sRGB) ----
MER_PROFONDE = np.array([0.020, 0.078, 0.150], np.float32)   # fosses, plaines abyssales
MER_PLATEAU  = np.array([0.086, 0.262, 0.392], np.float32)   # plateaux continentaux, hauts-fonds
MER_L0, MER_L1, MER_GAMMA = 0.455, 0.665, 1.35               # luminance d'origine → 0..1
TERRE_SAT, TERRE_GAMMA, TERRE_GAIN = 0.80, 1.45, 0.90
TERRE_EPAULE = 0.80            # au-dessus : compression douce des hautes lumières
TERRE_MAX = 0.905              # blanc maximal (glaces)
TEINTE = np.array([1.015, 1.0, 0.975], np.float32)           # très léger réchauffement des terres
GRAIN_TERRE, GRAIN_MER = 2.4, 1.3                            # écart type, en niveaux sur 255
QUALITE = {2048: 84, 4096: 85, 8192: 84}

def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)

def etalonner(band, rng):
    """band : uint8 (h, w, 3) → uint8 (h, w, 3)"""
    c = band.astype(np.float32) / 255.0
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    L = 0.2126 * r + 0.7152 * g + 0.0722 * b
    eau = smoothstep(28 / 255, 72 / 255, b - r)[..., None]
    # mers
    t = np.clip((L - MER_L0) / (MER_L1 - MER_L0), 0, 1) ** MER_GAMMA
    mer = MER_PROFONDE + (MER_PLATEAU - MER_PROFONDE) * t[..., None]
    # terres
    terre = L[..., None] + (c - L[..., None]) * TERRE_SAT
    terre = np.clip(terre, 0, 1) ** TERRE_GAMMA * TERRE_GAIN * TEINTE
    # épaule : au-dessus de TERRE_EPAULE, on tend vers TERRE_MAX sans écrêter
    m = terre.max(axis=-1, keepdims=True)
    over = np.maximum(m - TERRE_EPAULE, 0)
    span = TERRE_MAX - TERRE_EPAULE
    m2 = np.where(m > TERRE_EPAULE, TERRE_EPAULE + span * (1 - np.exp(-over / span)), m)
    terre = terre * (m2 / np.maximum(m, 1e-4))
    out = terre * (1 - eau) + mer * eau
    # grain (luminance), plus discret sur les mers
    n = rng.standard_normal(L.shape).astype(np.float32)
    amp = (GRAIN_TERRE * (1 - eau[..., 0]) + GRAIN_MER * eau[..., 0]) / 255.0
    out = out + (n * amp)[..., None] * np.array([1.0, 1.0, 0.9], np.float32)
    return (np.clip(out, 0, 1) * 255.0 + 0.5).astype(np.uint8)

def produire(src, w, chemin, qualite):
    h = w // 2
    im = src.resize((w, h), Image.LANCZOS)
    a = np.asarray(im)
    out = np.empty_like(a)
    rng = np.random.default_rng(20261129 + w)
    for y in range(0, h, 512):
        out[y:y + 512] = etalonner(a[y:y + 512], rng)
    Image.fromarray(out).save(chemin, 'JPEG', quality=qualite, optimize=True, progressive=True, subsampling=2)
    print(f'{chemin}: {os.path.getsize(chemin) / 1024:.0f} Ko (q={qualite})')

def enveloppe(w):
    """terre_<w>.js : la même image en URI de données, utilisable hors serveur (page ouverte en file://)
    et à coller telle quelle dans une page en fichier unique (version 2048)."""
    jpg = os.path.join(OUT, f'terre_{w}.jpg'); js = os.path.join(OUT, f'terre_{w}.js')
    b64 = base64.b64encode(open(jpg, 'rb').read()).decode('ascii')
    with open(js, 'w') as f:
        f.write(f'/* Terre {w}×{w // 2} — Natural Earth II (domaine public), ré-étalonnée pour l\'Atlas des histoires humaines. */\n')
        f.write(f'createTerre.fournir({w},"data:image/jpeg;base64,{b64}");\n')
    print(f'{js}: {os.path.getsize(js) / 1024:.0f} Ko')

if __name__ == '__main__':
    src = Image.open(SRC)
    src.load()
    if len(sys.argv) > 1 and sys.argv[1] == 'apercu':
        produire(src, 2048, sys.argv[2] if len(sys.argv) > 2 else '/tmp/terre_apercu.jpg', 90)
    else:
        for w in (2048, 4096, 8192):
            produire(src, w, os.path.join(OUT, f'terre_{w}.jpg'), QUALITE[w])
            enveloppe(w)
