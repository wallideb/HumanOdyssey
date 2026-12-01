#!/usr/bin/env python3
"""Assemble le site final (noms GitHub Pages, liens relatifs, navigation dans le même onglet).
Usage : python3 tools/build_site.py   →  site/  (+ site.zip)
        ATLAS_NOINDEX=1 python3 tools/build_site.py   →  idem, avec <meta name="robots" content="noindex"> (version dev)
Chaque page source est un fragment d'artefact ; on ajoute le squelette HTML et on remplace
les huit URL d'artefact (une occurrence par fichier, dans ATLAS_LINKS) par des chemins relatifs."""
import os, re, shutil, sys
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
}
ASSETS = {'terre_4096.jpg': 'refonte/globe/terre_4096.jpg', 'terre_8192.jpg': 'refonte/globe/terre_8192.jpg',
          'peuplement-musique.mp3': 'antiquite/musique/Peuplement-musique-4min.mp3'}
S = R + '/site'
NM = R + '/node_modules'
# Polices et bibliothèques copiées dans le site (décision du 1er décembre 2026 : aucune requête vers Google Fonts ni jsDelivr).
# Polices : paquets @fontsource (SIL OFL 1.1), mêmes familles et graisses que l'ancienne adresse Google Fonts.
POLICES = [('young-serif', [400]), ('instrument-sans', [400, 500, 600]), ('jetbrains-mono', [500])]
GF = re.compile(r'<link rel="preconnect" href="https://fonts\.googleapis\.com">\s*|<link rel="stylesheet" href="https://fonts\.googleapis\.com/css2\?[^"]*">')
CDN = re.compile(r'<script src="https://cdn\.jsdelivr\.net/npm/([a-z0-9-]+)@[0-9.]+/dist/([a-z0-9.-]+\.js)"></script>')
NOINDEX = os.environ.get('ATLAS_NOINDEX') == '1'  # version de travail (dev) : pages exclues des moteurs de recherche
shutil.rmtree(S, ignore_errors=True)
os.makedirs(S + '/assets'); bilan = []
for a, src in ASSETS.items(): shutil.copy(R + '/' + src, S + '/assets/' + a)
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
for k, (src, dst, url) in PAGES.items():
    h = open(R + '/' + src, encoding='utf-8').read()
    depth = dst.count('/'); up = '../' * depth
    manq = []
    for k2, (_, d2, u2) in PAGES.items():
        n = h.count(u2)
        if n == 0: manq.append(k2)
        h = h.replace(u2, os.path.relpath(S + '/' + d2, os.path.dirname(S + '/' + dst)))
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
            + '<script>window.ATLAS_SAME_TAB=true</script>\n')
    os.makedirs(os.path.dirname(S + '/' + dst), exist_ok=True)
    open(S + '/' + dst, 'w', encoding='utf-8').write(head + h + '\n</html>\n')
    bilan.append(f"{dst:34s} {len(h)//1024:5d} Ko  liens absents: {','.join(manq) or '-'}  URL d'artefact restantes: {reste}  ressources externes restantes: {externes}")
for pq, f in sorted(libs):   # d3-array, d3-geo, topojson-client (ISC) : version de node_modules (package-lock.json)
    shutil.copy(NM + '/' + pq + '/dist/' + f, S + '/assets/lib/' + f)
    shutil.copy(NM + '/' + pq + '/LICENSE', S + '/assets/lib/LICENCE-' + pq + '.txt')
open(S + '/.nojekyll', 'w').write('')
print('\n'.join(bilan))
shutil.make_archive(R + '/site', 'zip', S); print('archive', os.path.getsize(R + '/site.zip') // 1024, 'Ko')
