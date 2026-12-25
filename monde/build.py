"""Vue monde (plan docs/PLAN-VUE-MONDE.md) : une seule page, le moteur unique des films et une couche par continent (résumé
« avant l'an 1000 »), choisie par l'adresse (#continent=asie). Usage : python3 monde/build.py
Données d'une couche (une fois par carte, ou après une correction de ses scènes ; la page de la carte doit être construite avant) :
 1. node monde/outils/extraire.js <carte>   (scènes de la page de la carte, tracés reconvertis en longitude/latitude)
 2. npx mapshaper -i monde/donnees/<carte>/geo_ll.json -o format=topojson quantization=30000 monde/donnees/<carte>/topo.json
 3. node monde/outils/controle.mjs <carte>   (non-régression par points : 0 écart non expliqué attendu)
 4. node monde/outils/film.mjs <carte>       (plans : bornes de l'horloge, cadrage, parcours de la caméra)
Exploration libre (tous les instantanés, après l'an 1000), une fois les six cartes extraites (étape 1 écrit aussi tout_ll.json, etats.json) :
 5. npx mapshaper -i monde/donnees/<carte>/tout_ll.json -o format=topojson quantization=30000 monde/donnees/<carte>/topo_tout.json
    puis node monde/outils/controle.mjs <carte> 6 tout   (contrôle par points de tous les instantanés : 0 écart non expliqué attendu)
 6. node monde/outils/coeurs.mjs   (partage du globe entre cartes, couleurs communes → monde/donnees/<carte>/exploration.json ;
    résumé : tracés de topo.json complétés hors du cadre de la carte par le tracé mondial → topo_globe.json, celui de la couche)
 7. node monde/outils/fiches.js    (fiches, chronologies par pays, langues, images des cartes → monde/donnees/<carte>/fiches.json)
 8. python3 monde/outils/images_resumes.py   (images des scènes des résumés, Commons → monde/donnees/<carte>/images.json, à relire :
    monde/donnees/images_resumes.md)
Puis python3 monde/build.py → monde/monde.html (fragment, comme les autres pages) et monde/build/monde-test.html (tests).
monde/src.html est le moteur unique des films : le film antique (antiquite/build.py) et chaque résumé de continent n'en sont que des
couches de données ; les textes d'écran communs (monde/textes.html) portent des marques {{le}}, {{de}}… remplies par la couche."""
import json, os, re, sys, glob, shutil, hashlib
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.dirname(ICI); R = RAC + '/refonte/'
sys.path.insert(0, RAC + '/voix'); from voix import couche as couche_voix, voisins as voix_voisins, guide, son, transitions
rd = lambda f: open(f, encoding='utf-8').read()
def textes(s, f):   # textes d'écran de l'exploration (blocs <!--T:nom-->) dans le moteur unique monde/src.html
    for n, v in re.findall(r'<!--T:(\w+)-->\n(.*?)\n(?=<!--T:\w+-->\n|\Z)', open(f, encoding='utf-8').read(), re.S):
        assert s.count('<!--T:%s-->' % n) == 1, n; s = s.replace('<!--T:%s-->' % n, v)
    assert '<!--T:' not in s, 'bloc de texte manquant'; return s
s = textes(rd(ICI + '/src.html'), ICI + '/textes.html')
# source des tracés de chaque couche (texte d'écran « Entités ») ; crédits complets : page Crédits
HB = 'tracés de historical-basemaps (GPL-3.0), ceux de la carte %s, reconvertis en longitude et latitude.'
TRACES = {'oceanie': "unités géographiques de la carte d'Océanie (archipels, îles, parties de l'Australie et de la Nouvelle-Guinée, d'après Natural Earth), reconverties en longitude et latitude ; les petites îles y sont agrandies autour de leur centre (positions exactes, tailles exagérées)."}
DE = {'asie': "d'Asie", 'afrique': "d'Afrique", 'europe': "d'Europe", 'amnord': "d'Amérique du Nord", 'amsud': "d'Amérique du Sud", 'oceanie': "d'Océanie"}
# une couche par continent, chargée à la demande : monde/couches/<carte>.js (?v= empreinte du contenu, pour le cache)
os.makedirs(ICI + '/couches', exist_ok=True); URL = {}; poids = []
for c in DE:
    f = json.load(open(ICI + '/donnees/%s/film.json' % c, encoding='utf-8')); f['traces'] = TRACES.get(c, HB % DE[c])
    fi = ICI + '/donnees/%s/images.json' % c   # images des scènes (monde/outils/images_resumes.py, relues)
    f['images'] = json.load(open(fi, encoding='utf-8')) if os.path.exists(fi) else {}
    f['voix'] = couche_voix(c) or None   # voix/enregistrer.py
    js = 'demarrer(' + json.dumps({'film': f, 'topo': json.load(open(ICI + '/donnees/%s/topo_globe.json' % c, encoding='utf-8'))}, ensure_ascii=False, separators=(',', ':')) + ');'
    open(ICI + '/couches/%s.js' % c, 'w', encoding='utf-8').write(js); poids.append('%s %d Ko' % (c, len(js) // 1024))
    URL[c] = 'couches/%s.js?v=%s' % (c, hashlib.md5(js.encode()).hexdigest()[:8])
# exploration libre (après l'an 1000) : tracés de chaque carte découpés à son cœur (monde/outils/coeurs.mjs) et événements du globe
# et visites (monde/outils/fusion.mjs), chargés à l'entrée dans l'exploration : couches/explo_<carte>.js, evenements.js, visites.js
X = {}
def couche(n, js):
    open(ICI + '/couches/%s.js' % n, 'w', encoding='utf-8').write(js); poids.append('%s %d Ko' % (n, len(js) // 1024))
    return 'couches/%s.js?v=%s' % (n, hashlib.md5(js.encode()).hexdigest()[:8])
# fiches, chronologies par pays, langues, images des cartes (monde/outils/fiches.js) : fiches chargées à la demande, langues avec le calque
FI = {c: json.load(open(ICI + '/donnees/%s/fiches.json' % c, encoding='utf-8')) for c in DE}
for c in DE:   # Deux mondes : petit, chargé avec les tracés
    X[c] = couche('explo_' + c, 'explorer("%s",JSON.parse(%s));explorerTW("%s",%s);' % (c, json.dumps(json.dumps(json.loads(rd(ICI + '/donnees/%s/exploration.json' % c)), ensure_ascii=False, separators=(',', ':')), ensure_ascii=False).replace('</', '<\\/'), c, json.dumps(FI[c].get('tw'), ensure_ascii=False, separators=(',', ':'))))
F = {c: couche('fiches_' + c, 'explorerFiches("%s",%s);' % (c, json.dumps({k: FI[c][k] for k in ('ent', 'det', 'gl', 'fl', 'fd')}, ensure_ascii=False, separators=(',', ':')))) for c in DE}
F['lang'] = couche('langues', 'explorerLangues(' + json.dumps({c: FI[c]['lang'] for c in DE}, ensure_ascii=False, separators=(',', ':')) + ');')
def image(v):   # [src, page, crédit, licence, texte alternatif] de x_images.js (clé « année|titre »), sinon 0
    i = v.get('img') and FI[v['carte']]['img'].get('%d|%s' % (v['y'], v['t']))
    return [i['src'], i.get('page', ''), i.get('credit', ''), i.get('lic', ''), i.get('alt', '')] if i else 0
# version d'un événement : [carte, titre, texte, fin, Essentiel, thème, entité, entités mises en avant, source, image]
EV = [[e['y'], e['ll'], [[v['carte'], v['t'], v['x'], v.get('fin') or 0, 1 if v.get('major') else 0, v.get('type') or '', v.get('ent') or '', v.get('cad') or [], v.get('src') or '', image(v)] for v in e['versions']]] for e in json.load(open(ICI + '/donnees/monde/evenements.json', encoding='utf-8'))]
# guerres (guerres.json : belligérants, années d'entrée et de sortie comprises) et tournants mondiaux (tournants.json) : 4e élément {g, m}
GU = json.load(open(ICI + '/donnees/monde/guerres.json', encoding='utf-8'))
TO = set(json.load(open(ICI + '/donnees/monde/tournants.json', encoding='utf-8'))['ids'])
_ids = [e['id'] for e in json.load(open(ICI + '/donnees/monde/evenements.json', encoding='utf-8'))]
for k in (set(GU) - {'_lisez'}) | TO:
    if k not in _ids: raise SystemExit('guerres.json / tournants.json : événement inconnu ' + k)
_tr = {}   # clés « id » et « id|nom » de chaque carte, telles que ses tracés les portent
for _c in ('europe', 'asie', 'afrique', 'amnord', 'amsud', 'oceanie'):
    _tr[_c] = {x for L in json.load(open(ICI + '/donnees/' + _c + '/exploration.json', encoding='utf-8'))['snaps'].values() for f in L for e in f['e'] if e[1] for x in (e[1], e[1] + '|' + e[3])}
for k, g in GU.items():
    for b in ([] if k == '_lisez' else g['belligerants']):
        if (b.get('a') or g['fin']) < b['de']: raise SystemExit('guerres.json : sortie avant entrée, ' + k + ' / ' + b['nom'])
        for c in b['cles']:
            if c.split('|', 1)[1] not in _tr[c.split('|')[0]]: raise SystemExit('guerres.json : aucun tracé ne porte la clé ' + c + ' (' + k + ')')
for e, i in zip(EV, _ids):
    o = {}
    if i in GU: o['g'] = [[b['cles'], int(b['de'][:4]), int((b.get('a') or GU[i]['fin'])[:4])] for b in GU[i]['belligerants']]   # le globe compte en années
    if i in TO: o['m'] = 1
    if son('evt-' + i): o['a'] = son('evt-' + i)   # voix du premier récit, celui du carton
    if o: e.append(o)
X['vis'] = couche('visites', 'explorerVisites(' + json.dumps([{k: v[k] for k in ('id', 'carte', 'title', 'intro')} | {'a': son('visite-%s-00' % v['id']), 'steps': [[e['y'], e['lon'], e['lat'], e['place'], e['t'], e['x'], e.get('src') or [], son('visite-%s-%02d' % (v['id'], k))] for k, e in enumerate(v['steps'], 1)]} for v in json.load(open(ICI + '/donnees/monde/visites.json', encoding='utf-8'))], ensure_ascii=False, separators=(',', ':')) + ');')   # visites guidées (fusion.mjs)
X['ev'] = couche('evenements', 'explorerEv(' + json.dumps(EV, ensure_ascii=False, separators=(',', ':')) + ');')
# le continent est lu dans l'adresse (#continent=asie) ; changer de continent rejoue le moteur sur la même page (RELAIS de src.html)
charger = ('(function(){ const U=%s, c=(/(?:^|[#&])continent=(\\w+)/.exec(location.hash)||[])[1], s=document.createElement("script"); window.ATLAS_EXPLO=%s; window.ATLAS_RESUMES=U; window.ATLAS_FICHES=%s; window.ATLAS_VISITES=%s; window.ATLAS_TRANS=%s;'
           ' s.src=Object.hasOwn(U,c||"")?U[c]:U.europe; s.onerror=()=>console.error("couche introuvable",s.src); document.head.append(s); })();') % (json.dumps(URL), json.dumps(X), json.dumps(F), json.dumps([[v['id'], v['carte'], v['title'], len(v['steps'])] for v in json.load(open(ICI + '/donnees/monde/visites.json', encoding='utf-8'))], ensure_ascii=False), json.dumps({x['id'][6:]: (son(x['id']) or [0, '']) + [x['texte']] for x in transitions()}, ensure_ascii=False))
# partage du globe entre les six continents : la fonction de monde/outils/coeurs.mjs, telle quelle (une seule règle)
COEUR = re.search(r'const nordAfrique=.*?\n}\n', rd(ICI + '/outils/coeurs.mjs'), re.S).group(0).replace('export function', 'function')
for k, v in [('/*AKCSS*/', rd(R + 'ui/atlas-kit.css')), ('/*AKICONS*/', rd(R + 'ui/atlas-icons.js')), ('/*AKMENU*/', rd(R + 'ui/atlas-menu.js')),
             ('/*TERRE*/', rd(R + 'globe/terre.js')), ('/*TERRE2048*/', rd(R + 'globe/terre_2048.js')),
             ('/*DEMARRER*/', charger), ('/*GUIDE*/', json.dumps(guide('monde'))), ('/*TOPO*/', 'COUCHE.topo'), ('/*POPULATION*/', ''), ('/*IMAGES*/', '{}'), ('/*LIEUX*/', '{}'), ('/*META*/', 'null'), ('/*ANC*/', '[]'), ('/*FILM*/', 'COUCHE.film'), ('/*COEUR*/', COEUR)]:
    assert s.count(k) == 1, k
    s = s.replace(k, v)
open(ICI + '/monde.html', 'w', encoding='utf-8').write(s)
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
open(ICI + '/build/monde-test.html', 'w', encoding='utf-8').write('<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>' + ff + '</style></head><body>' + t + '</body></html>')
for n, src in (('terre_4096.jpg', R + 'globe/terre_4096.jpg'), ('terre_8192.jpg', R + 'globe/terre_8192.jpg'), ('peuplement-musique.mp3', RAC + '/antiquite/musique/Peuplement-musique-4min.mp3'), ('peuplement-musique-bas.mp3', RAC + '/antiquite/musique/Peuplement-musique-4min-bas.mp3')):
    for d in (ICI, ICI + '/build'):
        if os.path.exists(src) and not os.path.exists(os.path.join(d, n)): shutil.copyfile(src, os.path.join(d, n))
for d in (ICI, ICI + '/build'):   # tuiles de détail du globe (option detail de terre.js)
    if not os.path.isdir(d + '/terre_detail'): shutil.copytree(R + 'globe/detail', d + '/terre_detail')
voix_voisins(ICI + '/build')
shutil.rmtree(ICI + '/build/couches', ignore_errors=True); shutil.copytree(ICI + '/couches', ICI + '/build/couches')
print('monde', len(s) // 1024, 'Ko ; couches :', ', '.join(poids))
