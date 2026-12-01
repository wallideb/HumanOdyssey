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
NOINDEX = os.environ.get('ATLAS_NOINDEX') == '1'  # version de travail (dev) : pages exclues des moteurs de recherche
shutil.rmtree(S, ignore_errors=True)
os.makedirs(S + '/assets'); bilan = []
for a, src in ASSETS.items(): shutil.copy(R + '/' + src, S + '/assets/' + a)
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
    reste = len(re.findall(r'claude\.ai/artifact', h))
    head = ('<!doctype html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
            + ('<meta name="robots" content="noindex">\n' if NOINDEX else '')
            + '<script>window.ATLAS_SAME_TAB=true</script>\n')
    os.makedirs(os.path.dirname(S + '/' + dst), exist_ok=True)
    open(S + '/' + dst, 'w', encoding='utf-8').write(head + h + '\n</html>\n')
    bilan.append(f"{dst:34s} {len(h)//1024:5d} Ko  liens absents: {','.join(manq) or '-'}  URL d'artefact restantes: {reste}")
open(S + '/.nojekyll', 'w').write('')
print('\n'.join(bilan))
shutil.make_archive(R + '/site', 'zip', S); print('archive', os.path.getsize(R + '/site.zip') // 1024, 'Ko')
