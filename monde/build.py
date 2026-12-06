"""Vue monde (plan docs/PLAN-VUE-MONDE.md), premier jalon : page du résumé « avant l'an 1000 » d'un continent.
Usage : python3 monde/build.py [europe]
 1. node monde/outils/extraire.js <carte>   (une fois, ou après une correction des scènes : lit la page de la carte, à construire avant)
 2. npx mapshaper -i monde/donnees/<carte>/geo_ll.json -o format=topojson quantization=30000 monde/donnees/<carte>/topo.json
 3. node monde/outils/controle.mjs <carte>   (non-régression par points : 0 écart non expliqué attendu)
 4. node monde/outils/film.mjs <carte>       (plans : bornes de l'horloge, cadrage, parcours de la caméra)
 5. python3 monde/build.py <carte>           → monde/<carte>.html (fragment, comme les autres pages) et monde/build/<carte>-test.html (tests)
monde/src.html est le moteur unique des films : le film antique (antiquite/build.py) et chaque résumé de continent n'en sont que des
couches de données (données + textes d'écran textes.html, blocs <!--T:nom-->), assemblées par la même fonction textes()."""
import json, os, re, sys, glob, shutil
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.dirname(ICI); R = RAC + '/refonte/'
carte = sys.argv[1] if len(sys.argv) > 1 else 'europe'
rd = lambda f: open(f, encoding='utf-8').read()
D = ICI + '/donnees/' + carte + '/'
def textes(s, f):   # textes d'écran de l'exploration (blocs <!--T:nom-->) dans le moteur unique monde/src.html
    for n, v in re.findall(r'<!--T:(\w+)-->\n(.*?)\n(?=<!--T:\w+-->\n|\Z)', open(f, encoding='utf-8').read(), re.S):
        assert s.count('<!--T:%s-->' % n) == 1, n; s = s.replace('<!--T:%s-->' % n, v)
    assert '<!--T:' not in s, 'bloc de texte manquant'; return s
s = textes(rd(ICI + '/src.html'), D + 'textes.html')
for k, v in [('/*AKCSS*/', rd(R + 'ui/atlas-kit.css')), ('/*AKICONS*/', rd(R + 'ui/atlas-icons.js')), ('/*AKMENU*/', rd(R + 'ui/atlas-menu.js')),
             ('/*TERRE*/', rd(R + 'globe/terre.js')), ('/*TERRE2048*/', rd(R + 'globe/terre_2048.js')),
             ('/*TOPO*/', rd(D + 'topo.json').strip()), ('/*POPULATION*/', ''), ('/*IMAGES*/', '{}'), ('/*LIEUX*/', '{}'), ('/*META*/', 'null'), ('/*ANC*/', '[]'), ('/*FILM*/', json.dumps(json.load(open(D + 'film.json', encoding='utf-8')), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))]:
    assert s.count(k) == 1, k
    s = s.replace(k, v)
open(ICI + '/' + carte + '.html', 'w', encoding='utf-8').write(s)
os.makedirs(ICI + '/build', exist_ok=True); nm = RAC + '/node_modules/'; t = s
for u, f in [('https://cdn.jsdelivr.net/npm/d3-array@3.2.4/dist/d3-array.min.js', 'd3-array/dist/d3-array.min.js'), ('https://cdn.jsdelivr.net/npm/d3-geo@3.1.0/dist/d3-geo.min.js', 'd3-geo/dist/d3-geo.min.js'), ('https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js', 'topojson-client/dist/topojson-client.min.js')]:
    t = t.replace('<script src="%s"></script>' % u, '<script>' + rd(nm + f) + '</script>')
t = re.sub(r'<link[^>]*fonts.googleapis[^>]*>', '', t)
ff = ''
for fam, pq, w in [('Young Serif', 'young-serif', 400), ('Instrument Sans', 'instrument-sans', 400), ('Instrument Sans', 'instrument-sans', 500), ('Instrument Sans', 'instrument-sans', 600), ('JetBrains Mono', 'jetbrains-mono', 500)]:
    g = glob.glob(nm + '@fontsource/%s/files/%s-latin-%d-normal.woff2' % (pq, pq, w))
    if g:
        os.makedirs(ICI + '/build/polices', exist_ok=True); shutil.copyfile(g[0], ICI + '/build/polices/' + os.path.basename(g[0]))
        ff += '@font-face{font-family:"%s";font-weight:%d;src:url("polices/%s") format("woff2")}' % (fam, w, os.path.basename(g[0]))
open(ICI + '/build/' + carte + '-test.html', 'w', encoding='utf-8').write('<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>' + ff + '</style></head><body>' + t + '</body></html>')
for n, src in (('terre_4096.jpg', R + 'globe/terre_4096.jpg'), ('terre_8192.jpg', R + 'globe/terre_8192.jpg'), ('peuplement-musique.mp3', RAC + '/antiquite/musique/Peuplement-musique-4min.mp3')):
    for d in (ICI, ICI + '/build'):
        if os.path.exists(src) and not os.path.exists(os.path.join(d, n)): shutil.copyfile(src, os.path.join(d, n))
print(carte, len(s) // 1024, 'Ko (dont tracés', len(rd(D + 'topo.json')) // 1024, 'Ko, film', os.path.getsize(D + 'film.json') // 1024, 'Ko)')
