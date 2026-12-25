#!/usr/bin/env python3
"""Assemble la page d'accueil de l'atlas en un seul fichier.

  python3 build.py [--polices DOSSIER]

Source : page.html (balisage, CSS et script de l'accueil) + donnees.js (textes et repères du film) + land.js (terres, pour
le clic sur un continent) + le kit commun (refonte/ui) + la planète (refonte/globe/terre.js et terre_2048.js).
Sorties :
  Atlas-des-histoires-humaines.html  fragment d'artefact en fichier unique (fichiers voisins : terre_4096.jpg, terre_8192.jpg,
                                     peuplement-musique.mp3) ;
  test.html                          la même page en document complet pour les tests locaux (d3 intégré, sans Google Fonts ;
                                     --polices : dossier contenant les paquets @fontsource décompressés, pour des captures fidèles).
Ne pas modifier la sortie à la main : modifier page.html puis relancer ce script.
"""
import base64, glob, json, os, sys
ICI = os.path.dirname(os.path.abspath(__file__)); RACINE = os.path.dirname(ICI)
sys.path.insert(0, RACINE + '/voix'); from voix import couche as couche_voix, guide, voisins as voix_voisins
voix_voisins(ICI)
lire = lambda *p: open(os.path.join(*p), encoding='utf8').read()
page = lire(ICI, 'page.html')
MORCEAUX = {
    '/*KIT_CSS*/': lire(RACINE, 'refonte/ui/atlas-kit.css'),
    '/*LAND*/': lire(ICI, 'land.js'),
    '/*KIT_ICONS*/': lire(RACINE, 'refonte/ui/atlas-icons.js'),
    '/*KIT_MENU*/': lire(RACINE, 'refonte/ui/atlas-menu.js'),
    '/*TERRE*/': lire(RACINE, 'refonte/globe/terre.js'),
    '/*TERRE_2048*/': lire(RACINE, 'refonte/globe/terre_2048.js'),
    '/*DONNEES*/': lire(ICI, 'donnees.js'),
    '/*VOIX*/': json.dumps(couche_voix('accueil'), ensure_ascii=False).replace('</', '<\\/'),
    '/*GUIDE*/': json.dumps(guide('accueil')),
    '/*POPULATION*/': lire(RACINE, 'refonte/ui/population.js'),
    '/*LEGENDES*/': (lire(ICI, 'legendes.json') if os.path.exists(os.path.join(ICI, 'legendes.json')) else '{}').replace('</', '<\\/'),
    '/*VISITES*/': json.dumps([[v['id'], v['carte'], v['title'], len(v['steps']), v['intro']] for v in json.load(open(os.path.join(RACINE, 'monde/donnees/monde/visites.json'), encoding='utf8'))], ensure_ascii=False).replace('</', '<\\/'),
    '/*IMAGES_ETAPES*/': (lire(ICI, 'images.json') if os.path.exists(os.path.join(ICI, 'images.json')) else '{}').replace('</', '<\\/'),
}
for cle, txt in MORCEAUX.items():
    assert page.count(cle) == 1, cle
    assert '</script' not in txt.lower() and '</style' not in txt.lower(), cle
    page = page.replace(cle, txt.strip())
assert page.count('claude.ai/artifact/') == 8, "les huit adresses ne doivent apparaître qu'une fois (ATLAS_LINKS)"
open(os.path.join(ICI, 'Atlas-des-histoires-humaines.html'), 'w', encoding='utf8').write(page)

# page de test : document complet, d3 en local, polices locales facultatives
t = page; nm = os.path.join(RACINE, 'node_modules')
for u, f in [('d3-array@3.2.4/dist/d3-array.min.js', 'd3-array/dist/d3-array.min.js'), ('d3-geo@3.1.0/dist/d3-geo.min.js', 'd3-geo/dist/d3-geo.min.js'),
             ('topojson-client@3.1.0/dist/topojson-client.min.js', 'topojson-client/dist/topojson-client.min.js')]:
    b = '<script src="https://cdn.jsdelivr.net/npm/%s"></script>' % u
    assert b in t, u
    t = t.replace(b, '<script>' + lire(nm, f) + '</script>')
deb = t.index('<link rel="preconnect"'); fin = t.index('<style>')
faces = ''
if True:   # polices : --polices DOSSIER, sinon les paquets @fontsource de node_modules
    d = sys.argv[sys.argv.index('--polices') + 1] if '--polices' in sys.argv else os.path.join(nm, '@fontsource')
    for fam, motif, poids in [('Young Serif', 'young-serif-latin-400-normal', [400]), ('Instrument Sans', 'instrument-sans-latin-%d-normal', [400, 500, 600]),
                              ('JetBrains Mono', 'jetbrains-mono-latin-%d-normal', [500])]:
        for w in poids:
            nom = (motif % w if '%d' in motif else motif) + '.woff2'
            f = glob.glob(os.path.join(d, '**', nom), recursive=True)
            if f: faces += '@font-face{font-family:"%s";font-weight:%d;src:url(data:font/woff2;base64,%s) format("woff2")}\n' % (fam, w, base64.b64encode(open(f[0], 'rb').read()).decode())
t = t[:deb] + ('<style>' + faces + '</style>\n' if faces else '') + t[fin:]
open(os.path.join(ICI, 'test.html'), 'w', encoding='utf8').write(
    '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>' + t + '</body></html>')
print('Atlas-des-histoires-humaines.html : %d Ko ; test.html : %d Ko ; polices locales : %d' % (len(page.encode()) // 1024, len(t.encode()) // 1024, faces.count('@font-face')))

# fichiers voisins attendus par la page (textures fines, musique) : recopiés quand ils manquent ou diffèrent de leur source
import filecmp, shutil
for _src, _dst in (('refonte/globe/terre_4096.jpg', 'terre_4096.jpg'), ('refonte/globe/terre_8192.jpg', 'terre_8192.jpg'),
                   ('antiquite/musique/Peuplement-musique-4min.mp3', 'peuplement-musique.mp3'), ('antiquite/musique/Peuplement-musique-4min-bas.mp3', 'peuplement-musique-bas.mp3')):
    _a, _b = os.path.join(RACINE, _src), os.path.join(ICI, _dst)
    if os.path.exists(_a) and (not os.path.exists(_b) or not filecmp.cmp(_a, _b, shallow=False)):
        shutil.copyfile(_a, _b)
