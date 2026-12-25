"""Assemble la page du film : src.html + kit d'interface + module terre.js (texture 2048) + tracés + storyboard
→ Le-monde-antique.html (fragment d'artefact ; textures fines terre_4096.jpg / terre_8192.jpg en fichiers voisins)
→ build/test.html (autonome pour les tests : bibliothèques et polices locales)."""
import base64, json, re, os, glob, sys, filecmp
R = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'refonte') + '/'
rd = lambda f: open(f, encoding='utf-8').read()
sys.path.insert(0, os.path.dirname(R.rstrip('/')) + '/voix'); from voix import couche as couche_voix, guide, voisins as voix_voisins
voix_voisins('build')
def textes(s, f):   # textes d'écran de l'exploration (blocs <!--T:nom-->) dans le moteur unique monde/src.html
    for n, v in re.findall(r'<!--T:(\w+)-->\n(.*?)\n(?=<!--T:\w+-->\n|\Z)', open(f, encoding='utf-8').read(), re.S):
        assert s.count('<!--T:%s-->' % n) == 1, n; s = s.replace('<!--T:%s-->' % n, v)
    assert '<!--T:' not in s, 'bloc de texte manquant'; return s
s = textes(rd('../monde/src.html'), 'textes.html')   # moteur unique (docs/REGLES-MOTEUR.md)
img = '{}'
if os.path.exists('film_images.json'):
    try: img = json.dumps(json.loads(rd('film_images.json')) or {}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    except Exception as e: print('film_images.json ignoré :', e)
lieux = rd('lieux.json') if os.path.exists('lieux.json') else '{}'
for k, v in [('/*DEMARRER*/', 'demarrer();'), ('/*GUIDE*/', json.dumps(guide('antiquite'))), ('/*LIEUX*/', json.dumps(json.loads(lieux), ensure_ascii=False, separators=(',', ':'))), ('/*AKCSS*/', rd(R + 'ui/atlas-kit.css')), ('/*POPULATION*/', rd(R + 'ui/population.js')), ('/*AKICONS*/', rd(R + 'ui/atlas-icons.js')), ('/*AKMENU*/', rd(R + 'ui/atlas-menu.js')),
             ('/*TERRE*/', rd(R + 'globe/terre.js')), ('/*TERRE2048*/', rd(R + 'globe/terre_2048.js')), ('/*IMAGES*/', img),
             ('/*TOPO*/', 'JSON.parse(' + json.dumps(json.dumps(json.loads(rd('build/topo.json')), ensure_ascii=False, separators=(',', ':')), ensure_ascii=False).replace('</', '<\\/') + ')'), ('/*META*/', rd('build/meta.json')), ('/*FILM*/', json.dumps({**json.loads(rd('build/film.json')), 'voix': couche_voix('antiquite') or None}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')), ('/*ANC*/', rd('build/anc.json'))]:
    assert s.count(k) == 1, k
    s = s.replace(k, v)
open('Le-monde-antique.html', 'w', encoding='utf-8').write(s)
nm = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'node_modules') + '/'; t = s
for u, f in [('https://cdn.jsdelivr.net/npm/d3-array@3.2.4/dist/d3-array.min.js', 'd3-array/dist/d3-array.min.js'), ('https://cdn.jsdelivr.net/npm/d3-geo@3.1.0/dist/d3-geo.min.js', 'd3-geo/dist/d3-geo.min.js'), ('https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js', 'topojson-client/dist/topojson-client.min.js')]:
    t = t.replace('<script src="%s"></script>' % u, '<script>' + rd(nm + f) + '</script>')
t = re.sub(r'<link[^>]*fonts.googleapis[^>]*>', '', t)
# polices locales pour les captures (Google Fonts n'est pas joignable d'ici) : paquets @fontsource de node_modules,
# ou --polices DOSSIER (comme accueil/build.py)
ff = ''; _pol = sys.argv[sys.argv.index('--polices') + 1] if '--polices' in sys.argv else nm + '@fontsource'
for fam, pat, w in [('Young Serif', 'young-serif-latin-400-normal', 400), ('Instrument Sans', 'instrument-sans-latin-400-normal', 400), ('Instrument Sans', 'instrument-sans-latin-500-normal', 500), ('Instrument Sans', 'instrument-sans-latin-600-normal', 600), ('JetBrains Mono', 'jetbrains-mono-latin-500-normal', 500)]:
    g = glob.glob(os.path.join(_pol, '**', pat + '.woff2'), recursive=True)
    if g: ff += '@font-face{font-family:"%s";font-weight:%d;src:url(data:font/woff2;base64,%s) format("woff2")}' % (fam, w, base64.b64encode(open(g[0], 'rb').read()).decode())
open('build/test.html', 'w', encoding='utf-8').write('<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>' + ff + '</style></head><body>' + t + '</body></html>')
print(len(s) // 1024, 'Ko')

# fichiers voisins attendus par la page (textures fines, musique) : recopiés quand ils manquent ou diffèrent de leur source
import shutil
for _a, _n in ((R + 'globe/terre_4096.jpg', 'terre_4096.jpg'), (R + 'globe/terre_8192.jpg', 'terre_8192.jpg'), ('musique/Peuplement-musique-4min.mp3', 'peuplement-musique.mp3'), ('musique/Peuplement-musique-4min-bas.mp3', 'peuplement-musique-bas.mp3')):
    for _d in ('.', 'build'):
        _b = os.path.join(_d, _n)
        if os.path.exists(_a) and (not os.path.exists(_b) or not filecmp.cmp(_a, _b, shallow=False)): shutil.copyfile(_a, _b)
for _d in ('.', 'build'):   # tuiles de détail du globe (option detail de terre.js)
    if not os.path.isdir(os.path.join(_d, 'terre_detail')): shutil.copytree(R + 'globe/detail', os.path.join(_d, 'terre_detail'))
