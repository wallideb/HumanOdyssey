#!/usr/bin/env python3
"""Assemble le site final (noms GitHub Pages, liens relatifs, navigation dans le même onglet).
Usage : python3 tools/build_site.py   →  site/  (+ site.zip)
        ATLAS_NOINDEX=1 python3 tools/build_site.py   →  idem, avec <meta name="robots" content="noindex"> (version dev)
        ATLAS_CIBLE=main python3 tools/build_site.py  →  seulement les pages publiées sur main (publication.json)
Chaque page source est un fragment d'artefact ; on ajoute le squelette HTML et on remplace
les huit URL d'artefact (une occurrence par fichier, dans ATLAS_LINKS) par des chemins relatifs."""
import base64, hashlib
import json, os, re, shutil, subprocess, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = {  # clé : (source, chemin final, URL d'artefact)
 'accueil':  ('accueil/Atlas-des-histoires-humaines.html', 'index.html',                    'https://claude.ai/artifact/Ng7WKDWzFdJPaTYdemjCSt'),
 'antiquite':('antiquite/Le-monde-antique.html',           'films/antiquite.html',          'https://claude.ai/artifact/S4w32NiiWdf2yRN1QdRtZ5'),
 'afrique':  ('src/afrique.html',                          'cartes/afrique.html',           'https://claude.ai/artifact/95mhVs2vJTYZYaRHWXZ1FB'),
 'asie':     ('asie/asie.html',                            'cartes/asie.html',              'https://claude.ai/artifact/VJSF7ai2eHr2LXfSnK1739'),
 'europe':   ('europe/europe.html',                        'cartes/europe.html',            'https://claude.ai/artifact/CCHqnLD3sKnrQtTZcsPNE3'),
 'amnord':   ('amnord/amnord.html',                        'cartes/amerique-du-nord.html',  'https://claude.ai/artifact/DoiAGtp3H3u6Hof9GX22oj'),
 'amsud':    ('amsud/amsud.html',                          'cartes/amerique-du-sud.html',   'https://claude.ai/artifact/Mu3Lo1ydZZ2ZeGQKLF84AK'),
 'oceanie':  ('oceanie/oceanie.html',                      'cartes/oceanie.html',           'https://claude.ai/artifact/DpAzkgXb9Zzs41vGkLNpNR'),
 'monde':    ('monde/monde.html',                          'monde/index.html',              None),   # vue monde : six continents avant l'an 1000 (pas d'artefact : lien « @site/ »)
}
ASSETS = {'terre_4096.jpg': 'refonte/globe/terre_4096.jpg', 'terre_8192.jpg': 'refonte/globe/terre_8192.jpg',
          'peuplement-musique.mp3': 'antiquite/musique/Peuplement-musique-4min.mp3', 'peuplement-musique-bas.mp3': 'antiquite/musique/Peuplement-musique-4min-bas.mp3',
          'terre_detail/': 'refonte/globe/detail'}   # dossier : tuiles de détail du globe (films, vue monde)
S = R + '/site'
NM = R + '/node_modules'
# Polices et bibliothèques copiées dans le site (décision du 1er décembre 2026 : aucune requête vers Google Fonts ni jsDelivr).
# Polices : paquets @fontsource (SIL OFL 1.1), mêmes familles et graisses que l'ancienne adresse Google Fonts.
POLICES = [('young-serif', [400]), ('instrument-sans', [400, 500, 600]), ('jetbrains-mono', [500])]
GF = re.compile(r'<link rel="preconnect" href="https://fonts\.googleapis\.com">\s*|<link rel="stylesheet" href="https://fonts\.googleapis\.com/css2\?[^"]*">')
CDN = re.compile(r'<script src="https://cdn\.jsdelivr\.net/npm/([a-z0-9-]+)@[0-9.]+/dist/([a-z0-9.-]+\.js)"></script>')
# passage d'une page à globe à l'autre (atlasPhotoPartir du kit) : la photo de la page quittée est affichée dès la tête de la
# suivante, sans voile noir ; la page l'efface (atlasPhotoFin) quand son globe est dessiné, au plus tard après 4 s
PHOTO = ('try{var P=JSON.parse(sessionStorage.getItem("atlas-photo")||"null");sessionStorage.removeItem("atlas-photo");'
         'if(P&&Date.now()-P.t<15000&&P.to===location.pathname){window.ATLAS_PHOTO=P;var d=document.documentElement;'
         'd.classList.add("ak-noveil","ak-photo");d.style.setProperty("--ak-photo","url("+JSON.stringify(P.src)+")");setTimeout(atlasPhotoFin,4000)}}catch(e){}'
         'function atlasPhotoFin(){var d=document.documentElement;if(!d.classList.contains("ak-photo")||d.classList.contains("ak-photo-fin"))return;'
         'd.classList.add("ak-photo-fin");setTimeout(function(){d.classList.remove("ak-photo","ak-photo-fin");d.style.removeProperty("--ak-photo")},600)}')
NOINDEX = os.environ.get('ATLAS_NOINDEX') == '1'  # version de travail (dev) : pages exclues des moteurs de recherche
# Pages publiées (publication.json, décision du 4 décembre 2026) : ATLAS_CIBLE=main → accueil et film antique ; dev (défaut) → tout.
CIBLE = os.environ.get('ATLAS_CIBLE') or 'dev'
_PUB = json.load(open(R + '/publication.json', encoding='utf-8'))
if CIBLE not in _PUB: sys.exit('ATLAS_CIBLE inconnue : %r (attendu : main ou dev)' % CIBLE)   # une cible inconnue ne doit pas tout publier
PUBLIEES = _PUB[CIBLE]
def publiee(k): return PUBLIEES is None or k in PUBLIEES
if publiee('voix') and os.path.isdir(R + '/voix/audio'): ASSETS['voix/'] = 'voix/audio'   # sons des films (voix/enregistrer.py) ; main : seulement si publication.json le dit
shutil.rmtree(S, ignore_errors=True)
os.makedirs(S + '/assets'); bilan = []
for a, src in ASSETS.items(): (shutil.copytree if a.endswith('/') else shutil.copy)(R + '/' + src, S + '/assets/' + a)
import hashlib
# Code et texture communs à plusieurs pages : intégrés par les constructions, sortis ici en fichiers partagés (cache du navigateur
# d'une page à l'autre). ?v= : empreinte du contenu, pour qu'une page ne reçoive jamais une ancienne version en cache.
PARTAGES = []
for nom, src in (('atlas-kit.css', 'refonte/ui/atlas-kit.css'), ('atlas-icons.js', 'refonte/ui/atlas-icons.js'),
                 ('terre.js', 'refonte/globe/terre.js'), ('terre_2048.jpg', 'refonte/globe/terre_2048.jpg')):
    b = open(R + '/' + src, 'rb').read(); shutil.copy(R + '/' + src, S + '/assets/' + nom)
    PARTAGES.append((nom, nom + '?v=' + hashlib.md5(b).hexdigest()[:8]))
TEXTE = {n: open(R + '/' + f, encoding='utf-8').read().strip() for n, f in (('atlas-kit.css', 'refonte/ui/atlas-kit.css'),
         ('atlas-icons.js', 'refonte/ui/atlas-icons.js'), ('terre.js', 'refonte/globe/terre.js'), ('terre_2048.jpg', 'refonte/globe/terre_2048.js'))}
def partager(h, up):
    for nom, url in PARTAGES:
        t = TEXTE[nom]
        if t not in h: continue
        if nom.endswith('.css'):
            h = h.replace(t, '', 1).replace('<style>', '<link rel="stylesheet" href="' + up + 'assets/' + url + '">\n<style>', 1)
        else:
            rem = ('<script>createTerre.fournir(2048,"' + up + 'assets/' + url + '")</script>') if nom.endswith('.jpg') else ('<script src="' + up + 'assets/' + url + '"></script>')
            if nom.endswith('.jpg') and t in h:   # la texture se télécharge dès l'en-tête, pas seulement à l'exécution du script
                h = h.replace('<style>', '<link rel="preload" as="fetch" crossorigin href="' + up + 'assets/' + url + '">\n<style>', 1)
            h = re.sub(r'<script>\s*' + re.escape(t) + r'\s*</script>', lambda m: rem, h, count=1)   # sinon (cartes : icônes et menu d'un bloc) reste intégré
    return h
os.makedirs(S + '/assets/polices'); os.makedirs(S + '/assets/lib'); css = []
for pq, poids in POLICES:
    d = NM + '/@fontsource/' + pq
    shutil.copy(d + '/LICENSE', S + '/assets/polices/LICENCE-' + pq + '.txt')
    for w in poids:
        t = open(d + '/%d.css' % w, encoding='utf-8').read()
        t = re.sub(r",\s*url\(\./files/[^)]+\.woff\) format\('woff'\)", '', t)   # woff2 seulement
        for f in re.findall(r'url\(\./files/([^)]+\.woff2)\)', t): shutil.copy(d + '/files/' + f, S + '/assets/polices/' + f)
        css.append(t.replace('url(./files/', 'url('))
open(S + '/assets/polices/polices.css', 'w', encoding='utf-8').write(
    '/* Young Serif, Instrument Sans, JetBrains Mono : SIL Open Font License 1.1 (fichiers LICENCE-*.txt), paquets @fontsource. */\n' + ''.join(css))
libs = set()
# Pages annexes (pages/*.html) : kit d'interface, liste des images et avis de licence insérés ici.
ANNEXES = [('pages/credits.html', 'credits.html'), ('pages/mentions-legales.html', 'mentions-legales.html')]
import html as H
def lire(*c): return open(os.path.join(R, *c), encoding='utf-8').read()
def table_images():
    cartes = [(n, d) for n, d, k in [('Afrique', 'src', 'afrique'), ('Amérique du Nord', 'amnord', 'amnord'), ('Amérique du Sud', 'amsud', 'amsud'), ('Asie', 'asie', 'asie'), ('Europe', 'europe', 'europe'), ('Océanie', 'oceanie', 'oceanie')] if publiee(k)]
    out, total = [], 0
    for nom, d in cartes:
        t = lire(d, 'x_images.js'); imgs = json.loads(re.search(r'=\s*(\{.*\})\s*;?\s*$', t, re.S).group(1))
        lignes = ''.join('<tr><td>%s</td><td>%s</td><td>%s</td><td>%s</td></tr>' % (
            H.escape(k.split('|')[0]), H.escape('|'.join(k.split('|')[1:])),
            '<a href="%s">%s</a>' % (H.escape(v.get('page', ''), True), H.escape(v.get('credit') or 'voir la page du fichier')) if v.get('page') else H.escape(v.get('credit', '')),
            H.escape(v.get('lic', ''))) for k, v in sorted(imgs.items(), key=lambda kv: (int(re.match(r'-?\d+', kv[0]).group()), kv[0])))
        total += len(imgs)
        out.append('<details><summary>%s : %d images</summary><table class="pg-t pg-imgs"><thead><tr><th>Année</th><th>Événement</th><th>Auteur (page du fichier)</th><th>Licence</th></tr></thead><tbody>%s</tbody></table></details>' % (nom, len(imgs), lignes))
    # film « Le monde antique » (cartons des tournants) et accueil (étapes) : choix de l'utilisateur, refonte/images/choix.json
    for nom, f, lbl in (('Film « Le monde antique »', 'antiquite/film_images.json', 'Tournant'), ('Accueil « Le peuplement de la Terre »', 'accueil/images.json', 'Étape')):
        if not os.path.exists(os.path.join(R, f)): continue
        # une étape peut avoir deux images (liste) : une ligne par image
        imgs = json.loads(lire(f)); imgs = {(k + ' (%d)' % (i + 1) if isinstance(v, list) and len(v) > 1 else k): w for k, v in imgs.items() for i, w in enumerate(v if isinstance(v, list) else [v])}; total += len(imgs)
        lignes = ''.join('<tr><td>%s</td><td>%s</td><td>%s</td></tr>' % (H.escape(k), '<a href="%s">%s</a>' % (H.escape(v.get('page', ''), True), H.escape(v.get('credit') or 'voir la page du fichier')), H.escape(v.get('lic', ''))) for k, v in imgs.items())
        out.append('<details><summary>%s : %d images</summary><table class="pg-t pg-imgs"><thead><tr><th>%s</th><th>Auteur (page du fichier)</th><th>Licence</th></tr></thead><tbody>%s</tbody></table></details>' % (nom, len(imgs), lbl, lignes))
    # vue monde : images des scènes des résumés avant l'an 1000 (monde/donnees/<carte>/images.json), si la vue monde est publiée
    if publiee('monde'):
        for nom, k in (('Afrique', 'afrique'), ('Amérique du Nord', 'amnord'), ('Amérique du Sud', 'amsud'), ('Asie', 'asie'), ('Europe', 'europe'), ('Océanie', 'oceanie')):
            f = 'monde/donnees/%s/images.json' % k
            if not os.path.exists(os.path.join(R, f)): continue
            imgs = json.loads(lire(f)); total += len(imgs)
            lignes = ''.join('<tr><td>%s</td><td>%s</td><td>%s</td></tr>' % (H.escape(v.get('alt', '')), '<a href="%s">%s</a>' % (H.escape(v.get('page', ''), True), H.escape(v.get('credit') or 'voir la page du fichier')), H.escape(v.get('lic', ''))) for i, v in sorted(imgs.items(), key=lambda kv: int(kv[0])))
            out.append('<details><summary>Vue monde, %s avant l\'an 1000 : %d images</summary><table class="pg-t pg-imgs"><thead><tr><th>Scène</th><th>Auteur (page du fichier)</th><th>Licence</th></tr></thead><tbody>%s</tbody></table></details>' % (nom, len(imgs), lignes))
    return '<p>%d images au total.</p>\n' % total + '\n'.join(out)
def avis():
    L = [('flag-icons (MIT)', NM + '/flag-icons/LICENSE'), ('world-atlas (ISC)', NM + '/world-atlas/LICENSE'),
         ('d3-geo (ISC)', NM + '/d3-geo/LICENSE'), ('d3-array (ISC)', NM + '/d3-array/LICENSE'), ('topojson-client (ISC)', NM + '/topojson-client/LICENSE')]
    return '\n'.join('<details><summary>%s</summary><pre>%s</pre></details>' % (n, H.escape(open(f, encoding='utf-8').read().strip())) for n, f in L)
def annexe(src):
    h = lire(src)
    for m, v in (('/*KIT_CSS*/', lire('refonte/ui/atlas-kit.css')), ('/*PAGE_CSS*/', lire('pages/pages.css')), ('/*KIT_ICONS*/', lire('refonte/ui/atlas-icons.js')),
                 ('/*KIT_MENU*/', lire('refonte/ui/atlas-menu.js')), ('<!--IMAGES-->', table_images()), ('<!--AVIS-->', avis())):
        h = h.replace(m, v)
    return h
SOURCES = [(dst, lire(src)) for k, (src, dst, url) in PAGES.items() if publiee(k)] + [(dst, annexe(src)) for src, dst in ANNEXES]
if publiee('monde'): shutil.copytree(R + '/monde/couches', S + '/monde/couches')  # couches de la vue monde, chargées à la demande (monde/build.py)
for dst, h in SOURCES:
    depth = dst.count('/'); up = '../' * depth
    manq = []
    for k2, (_, d2, u2) in PAGES.items():
        if u2 is None: continue
        n = h.count(u2)
        if n == 0: manq.append(k2)
        h = h.replace(u2, os.path.relpath(S + '/' + d2, os.path.dirname(S + '/' + dst)))
    if PUBLIEES is not None:   # interrupteur du kit (refonte/ui/atlas-menu.js)
        assert 'const ATLAS_PUBLIEES=null;' in h, dst + ' : interrupteur ATLAS_PUBLIEES introuvable'
        h = h.replace('const ATLAS_PUBLIEES=null;', 'const ATLAS_PUBLIEES=' + json.dumps(PUBLIEES) + ';')
    h = partager(h, up)
    h = re.sub(r'"@site/([^"]+)"', lambda m: '"' + up + m.group(1) + '"', h)   # liens vers les pages annexes (ATLAS_LINKS)
    for a in ASSETS:
        h = re.sub(r'(["\'])' + re.escape(a) + r'\1', lambda m: m.group(1) + up + 'assets/' + a + m.group(1), h)
    n_gf = len(GF.findall(h)); h = GF.sub('', h, count=0)
    if n_gf: h = h.replace('<style>', '<link rel="stylesheet" href="' + up + 'assets/polices/polices.css">\n<style>', 1)
    for pq, f in CDN.findall(h): libs.add((pq, f))
    h = CDN.sub(lambda m: '<script src="' + up + 'assets/lib/' + m.group(2) + '"></script>', h)
    externes = len(re.findall(r'fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net', h))
    reste = len(re.findall(r'claude\.ai/artifact', h))
    head = ('<!doctype html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
            + ('<meta name="robots" content="noindex">\n' if NOINDEX else '')
            + '<script>window.ATLAS_SAME_TAB=true;' + PHOTO + '</script>\n')
    page = head + h + '\n</html>\n'
    # Content-Security-Policy : scripts du site et scripts intégrés de cette page seulement (empreintes), images Commons
    sha = sorted({"'sha256-" + base64.b64encode(hashlib.sha256(m.encode()).digest()).decode() + "'" for m in re.findall(r'<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>', page, re.S)})
    csp = ("default-src 'self'; script-src 'self' " + ' '.join(sha) + "; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: "
           "https://*.wikimedia.org; media-src 'self' blob:; font-src 'self' data:; connect-src 'self'; "
           "object-src 'none'; base-uri 'none'; form-action 'none'")
    page = page.replace('<meta charset="utf-8">\n', '<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n', 1)
    os.makedirs(os.path.dirname(S + '/' + dst), exist_ok=True)
    open(S + '/' + dst, 'w', encoding='utf-8').write(page)
    for i, js in enumerate(re.findall(r'<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>', page, re.S)):   # syntaxe de chaque script intégré
        r = subprocess.run(['node', '--check', '-'], input=js, capture_output=True, text=True)
        if r.returncode: sys.exit('ÉCHEC : erreur de syntaxe dans ' + dst + ' (script ' + str(i) + ') :\n' + r.stderr[:800])
    bilan.append(f"{dst:34s} {len(h)//1024:5d} Ko  liens absents: {','.join(manq) or '-'}  URL d'artefact restantes: {reste}  ressources externes restantes: {externes}")
for pq in ('flag-icons', 'world-atlas'):   # avis de licence des données copiées dans les pages (drapeaux, contours)
    shutil.copy(NM + '/' + pq + '/LICENSE', S + '/assets/lib/LICENCE-' + pq + '.txt')
for pq, f in sorted(libs):   # d3-array, d3-geo, topojson-client (ISC) : version de node_modules (package-lock.json)
    shutil.copy(NM + '/' + pq + '/dist/' + f, S + '/assets/lib/' + f)
    shutil.copy(NM + '/' + pq + '/LICENSE', S + '/assets/lib/LICENCE-' + pq + '.txt')
open(S + '/.nojekyll', 'w').write('')
print('version visée :', CIBLE, '— pages publiées :', 'toutes' if PUBLIEES is None else ', '.join(PUBLIEES))
print('\n'.join(bilan))
shutil.make_archive(R + '/site', 'zip', S); print('archive', os.path.getsize(R + '/site.zip') // 1024, 'Ko')
if any(not l.endswith('restantes: 0') or "restantes: 0  r" not in l for l in bilan):
    sys.exit('ÉCHEC : URL d\'artefact ou ressources externes restantes (voir ci-dessus)')
