#!/usr/bin/env python3
"""Assemble le dépôt à migrer vers GitHub dans un dossier de préparation (par défaut /home/claude/depot-atlas).

  python3 tools/paquet_github.py [dossier]

Ne copie que ce qui sert à construire, tester et continuer le travail : moteur, données, outils, documents.
Laisse de côté les sauvegardes, les captures, les copies anciennes du moteur dans chaque carte, node_modules, le dépôt
historical-basemaps (src/hb), Cliopatria (antiquite/dl) et les rasters Natural Earth (refonte/terre/*.tif).
Les fichiers intermédiaires de géométrie (le reste des dossiers out/) vont dans <dossier>-geometrie/, livré à part.
"""
import os, re, shutil, sys, fnmatch

SRC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DST = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(SRC, 'depot-atlas')
GEO = DST + '-geometrie'
CARTES = ['asie', 'src', 'europe', 'amnord', 'amsud', 'oceanie']
OUT_UTILES = {'geo.json', 'geo2.json', 'geo3.json', 'flags.json', 'proj.json', 'auto.json'}
# copies anciennes du moteur et essais restés dans les dossiers des cartes (le moteur unique est dans moteur/)
ANCIENS = {'main_head.js', 'main_tail.js', 'layers.js', 'intro_engine.js', 'gloss_engine.js', 'intro.js', 'main.js', 'newfiche.js',
           'intro.css', 'extra.css', 'head.html', 'build.py', 'build.sh', 'patch_head.py', 'shot.py', 'test2.py', 'test3.py',
           'app.html', 'mob.html', 'chk.js', 'audit.json', 'package-lock.json', 'package.json'}
MOTIFS_EXCLUS = ['*.png', '*.zip', '*.bak', '*.bak1', '*.chk.js', '*.html', '*.log', '*.pyc', 'wire_*']
GARDE_AFRIQUE = {'gloss.js'}  # lu par la construction de l'Afrique
OUTILS = ['build_site.py', 'paquet_github.py', 'test_site.js', 'test_images.js', 'ux_audit.js', 'ux_scenarios.js', 'ux_bilan.js', 'ux_tout.sh',
          'planche.py', 'pauses_diag.js', 'save.sh', 'export_facts.py', 'export_verif.py', 'dumphome.js', 'dumpall.js', 'dumpev.js', 'sample.js', 'appliquer_relecture.py', 'test_signal.js']
n = 0


def copie(a, b):
    global n
    os.makedirs(os.path.dirname(b), exist_ok=True)
    shutil.copy2(a, b)
    n += 1


def arbre(rel, dst_rel=None, exclus=(), garde=None):
    base = os.path.join(SRC, rel)
    for d, ds, fs in os.walk(base, followlinks=False):
        ds[:] = [x for x in ds if x not in ('__pycache__', 'node_modules', 'sauvegardes') and not os.path.islink(os.path.join(d, x))]
        for f in fs:
            p = os.path.join(d, f)
            r = os.path.relpath(p, base)
            if os.path.islink(p) or any(fnmatch.fnmatch(f, m) or fnmatch.fnmatch(r, m) for m in exclus):
                continue
            if garde and not garde(r):
                continue
            copie(p, os.path.join(DST, dst_rel or rel, r))


NM = os.path.join(DST, 'node_modules'); NM_TMP = DST + '-node_modules'
if os.path.isdir(NM):
    os.rename(NM, NM_TMP)  # dépendances déjà installées : conservées
for d in (DST, GEO):
    if os.path.exists(d):
        shutil.rmtree(d)
os.makedirs(DST)
if os.path.isdir(NM_TMP):
    os.rename(NM_TMP, NM)

# --- moteur, kit, tests, globe ---
arbre('moteur', exclus=['*.pyc'])
arbre('refonte/ui')
arbre('refonte/tests', exclus=['*.log'])
copie(os.path.join(SRC, 'refonte/work/outils/fixtures.js'), os.path.join(DST, 'refonte/work/outils/fixtures.js'))
arbre('refonte/work/fixtures', garde=lambda r: r == 'essai.png' or re.match(r'^(aut|x_images)_', r))
arbre('refonte/globe', exclus=['terre_8192.js', 'terre_4096.js', 'demo.html'])
for f in ('apercu.jpg', 'portrait.jpg'):
    copie(os.path.join(SRC, 'refonte/terre', f), os.path.join(DST, 'refonte/terre', f))
for d in ('notes', 'equilibre', 'missions'):
    arbre('refonte/' + d)
arbre('refonte/relecture2', garde=lambda r: not r.startswith('lots/'))
arbre('refonte/images', exclus=['raw/*'])
for f in ('ENGINE_NOTES.md', 'A_FAIRE_PLUS_TARD.md'):
    if os.path.exists(os.path.join(SRC, 'refonte', f)):
        copie(os.path.join(SRC, 'refonte', f), os.path.join(DST, 'refonte', f))

# --- cartes : données, géométrie utile, scripts de géométrie, notes ---
for c in CARTES:
    base = os.path.join(SRC, c)
    for f in sorted(os.listdir(base)):
        p = os.path.join(base, f)
        if os.path.islink(p):
            continue
        if os.path.isfile(p):
            if c == 'src' and f in GARDE_AFRIQUE:
                copie(p, os.path.join(DST, c, f)); continue
            if f in ANCIENS or f in ('gloss.js', 'audit.py') or (c != 'src' and re.match(r'^data\d*\.js$', f)) or any(fnmatch.fnmatch(f, m) for m in MOTIFS_EXCLUS) or re.match(r'^(intro|main_head)\.bak', f):
                continue
            copie(p, os.path.join(DST, c, f))
        elif f == 'out':
            for g in sorted(os.listdir(p)):
                q = os.path.join(p, g)
                if os.path.isfile(q):
                    copie(q, os.path.join(DST if g in OUT_UTILES else GEO, c, 'out', g))
                elif os.path.isdir(q):
                    for d2, _, fs2 in os.walk(q):
                        for h in fs2:
                            copie(os.path.join(d2, h), os.path.join(GEO, c, 'out', os.path.relpath(os.path.join(d2, h), p)))
        elif f in ('data', 'ne'):
            arbre(c + '/' + f, exclus=['*.png', '*.log'])
for f in sorted(os.listdir(SRC)):
    if re.match(r'^tours_.*\.json$', f):
        copie(os.path.join(SRC, f), os.path.join(DST, f))

# --- accueil et film ---
for f in ('build.py', 'donnees.js', 'land.js', 'page.html', 'src.html'):
    if os.path.exists(os.path.join(SRC, 'accueil', f)):
        copie(os.path.join(SRC, 'accueil', f), os.path.join(DST, 'accueil', f))
arbre('accueil/tests', exclus=['*.log'])
for f in ('build.py', 'film_data.py', 'prep.py', 'names.py', 'src.html'):
    copie(os.path.join(SRC, 'antiquite', f), os.path.join(DST, 'antiquite', f))
for f in ('anc.json', 'film.json', 'meta.json', 'topo.json'):
    copie(os.path.join(SRC, 'antiquite/build', f), os.path.join(DST, 'antiquite/build', f))
for f in ('rows.geojson', 'topo_3000.json', 'topo_6000.json', 'topo_10000.json'):
    if os.path.exists(os.path.join(SRC, 'antiquite/build', f)):
        copie(os.path.join(SRC, 'antiquite/build', f), os.path.join(GEO, 'antiquite/build', f))
for f in ('Peuplement-musique-4min.mp3', 'gen.py', 'gen_long.py', 'lib.py'):
    copie(os.path.join(SRC, 'antiquite/musique', f), os.path.join(DST, 'antiquite/musique', f))
arbre('antiquite/sources')
for f in sorted(os.listdir(os.path.join(SRC, 'antiquite/tools'))):
    if f.endswith('.js'):
        copie(os.path.join(SRC, 'antiquite/tools', f), os.path.join(DST, 'antiquite/tools', f if f in ('test_film.js', 'captures.js', 'fumee.js') else os.path.join('ponctuels', f)))

# --- outils : les outils courants à la racine de tools/, les scripts ponctuels à part ---
for f in sorted(os.listdir(os.path.join(SRC, 'tools'))):
    p = os.path.join(SRC, 'tools', f)
    if os.path.isfile(p):
        copie(p, os.path.join(DST, 'tools', f if f in OUTILS else os.path.join('ponctuels', f)))

# --- suivi : journal, relecture, arbitrages, corrections, plan précédent ---
copie(os.path.join(SRC, 'CHECKPOINT.md'), os.path.join(DST, 'docs/JOURNAL.md'))
arbre('relecture')
arbre('arbitrages', exclus=[])
for f in ('A_RELIRE.csv', 'CONSIGNES.md', 'rapport_application.json', 'rapport_passe1.json'):
    if os.path.exists(os.path.join(SRC, 'corrections', f)):
        copie(os.path.join(SRC, 'corrections', f), os.path.join(DST, 'corrections', f))
copie(os.path.join(SRC, 'export/verification/LISEZ-MOI.md'), os.path.join(DST, 'export/verification/LISEZ-MOI.md'))
copie(os.path.join(SRC, 'github-pages/PLAN-GITHUB-PAGES.md'), os.path.join(DST, 'docs/archives/PLAN-GITHUB-PAGES-2026-11-19.md'))

# --- chemins : les scripts courants ne dépendent plus de /home/claude (racine calculée depuis l'emplacement du script) ---
def js_rel(rel, prof):
    p = os.path.join(DST, rel); t = open(p, encoding='utf-8').read()
    if '/home/claude' not in t and '/tmp/claude-0' not in t:
        return
    t = t.replace("'file:///home/claude/refonte/terre/apercu.jpg'", "'../../refonte/terre/apercu.jpg'").replace('"file:///home/claude/refonte/terre/apercu.jpg"', '"../../refonte/terre/apercu.jpg"')
    for q in ("'", '"'):
        t = t.replace(q + 'file:///home/claude/', q + 'file://' + q + '+ROOT+' + q + '/').replace(q + '/home/claude/', 'ROOT+' + q + '/').replace(q + '/home/claude' + q, 'ROOT')
    t = re.sub(r"'/tmp/claude-0/-home-claude/[0-9a-f-]+/scratchpad/", "ROOT+'/export/", t)
    t = t.replace("ROOT+'/src/node_modules/", "ROOT+'/node_modules/").replace('ROOT+"/src/node_modules/', 'ROOT+"/node_modules/')
    t = re.sub(r'(//[^\n]*)/home/claude/', r'\1', t)  # commentaires
    tete = "const ROOT=require('path').resolve(__dirname," + ','.join(["'..'"] * prof) + ");\n"
    t = (t.split('\n', 1)[0] + '\n' + tete + t.split('\n', 1)[1]) if t.startswith('#!') else tete + t
    open(p, 'w', encoding='utf-8').write(t)


def sh_rel(rel, prof):
    p = os.path.join(DST, rel); t = open(p, encoding='utf-8').read()
    if '/home/claude' not in t:
        return
    tete = 'ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/' + '/'.join(['..'] * prof) + '" && pwd)"\n'
    a, b = t.split('\n', 1)
    open(p, 'w', encoding='utf-8').write(a + '\n' + tete + b.replace('/home/claude', '$ROOT'))


def py_rel(rel, remplacements):
    p = os.path.join(DST, rel); t = open(p, encoding='utf-8').read()
    for a, b in remplacements:
        assert a in t, (rel, a)
        t = t.replace(a, b)
    open(p, 'w', encoding='utf-8').write(t)


# jeux d'essai d'images : chemin relatif (construire.sh copie essai.png à côté des pages d'essai)
for f in os.listdir(os.path.join(DST, 'refonte/work/fixtures')):
    if f.startswith('x_images_'):
        p = os.path.join(DST, 'refonte/work/fixtures', f)
        t = open(p, encoding='utf-8').read()
        open(p, 'w', encoding='utf-8').write(t.replace('file:///home/claude/refonte/work/fixtures/', ''))
RACINE_PY = "os.path.dirname(os.path.dirname(os.path.abspath(__file__)))"
for f in os.listdir(os.path.join(DST, 'tools')):
    if f.endswith('.js'):
        js_rel('tools/' + f, 1)
    elif f.endswith('.sh'):
        sh_rel('tools/' + f, 1)
for f in os.listdir(os.path.join(DST, 'refonte/tests')):
    if f.endswith('.js'):
        js_rel('refonte/tests/' + f, 2)
    elif f.endswith('.sh'):
        sh_rel('refonte/tests/' + f, 2)
for f in ('test_film.js', 'captures.js', 'fumee.js'):
    js_rel('antiquite/tools/' + f, 2)
js_rel('refonte/globe/outils/test.js', 3)
for f in os.listdir(os.path.join(DST, 'refonte/work/outils')):
    if f.endswith('.js'):
        js_rel('refonte/work/outils/' + f, 3)
py_rel('tools/build_site.py', [("R = '/home/claude'", "R = " + RACINE_PY), ("→  /home/claude/site/", "→  site/")])
py_rel('accueil/build.py', [("os.path.join(RACINE, 'src/node_modules')", "os.path.join(RACINE, 'node_modules')")])
py_rel('accueil/tests/outils.js', [("require('/opt/npm-tools/node_modules/playwright')", "(()=>{try{return require('playwright')}catch(e){return require('/opt/npm-tools/node_modules/playwright')}})()")])
py_rel('tools/export_facts.py', [("os.chdir('/home/claude')", "os.chdir(" + RACINE_PY + ")")])
py_rel('tools/export_verif.py', [("os.chdir('/home/claude')", "os.chdir(" + RACINE_PY + ")")])
py_rel('antiquite/build.py', [("R = '/home/claude/refonte/'", "R = os.path.join(" + RACINE_PY + ", 'refonte') + '/'"),
                              ("nm = '/home/claude/src/node_modules/'", "nm = os.path.join(" + RACINE_PY + ", 'node_modules') + '/'")])

# --- dépendances npm à la racine (les scripts de géométrie des cartes les trouvent en remontant l'arborescence) ---
import json
pk = json.load(open(os.path.join(SRC, 'src/package.json')))
pk = {'name': 'atlas-des-histoires-humaines', 'private': True, 'description': "Atlas des histoires humaines : cartes interactives, accueil et film",
      'dependencies': dict(sorted({**pk.get('dependencies', {}), 'd3-array': '^3.2.4'}.items()))}
json.dump(pk, open(os.path.join(DST, 'package.json'), 'w'), indent=2, ensure_ascii=False)
open(os.path.join(DST, '.gitignore'), 'w').write("node_modules/\n__pycache__/\n*.pyc\n*.chk.js\n# pages et journaux produits par les constructions et les tests\n/site/\n/asie/asie.html\n/src/afrique.html\n/europe/europe.html\n/amnord/amnord.html\n/amsud/amsud.html\n/oceanie/oceanie.html\n/accueil/Atlas-des-histoires-humaines.html\n/accueil/test.html\n/antiquite/Le-monde-antique.html\n/antiquite/build/test.html\n/antiquite/terre_*.jpg\n/accueil/terre_*.jpg\n/refonte/signal-*.png\nrefonte/vivant/\nrefonte/audit/\nrefonte/captures/\nrefonte/work/*.html\nrefonte/work/*.log\nsaves/\nsite.zip\n# sources lourdes, à récupérer seulement pour régénérer la géométrie ou le film (voir docs/MIGRATION.md)\nsrc/hb/\n*/hb\n*/ne\n!src/ne/\nantiquite/dl/\nrefonte/terre/*.tif\n")
# --- documents du dépôt (rédigés dans depot-docs/), empreinte du site attendu, décisions exportées de l'utilisateur ---
import hashlib
for d, _, fs in os.walk(os.path.join(SRC, 'depot-docs')):
    for f in fs:
        p = os.path.join(d, f)
        copie(p, os.path.join(DST, os.path.relpath(p, os.path.join(SRC, 'depot-docs'))))
lignes = []
for d, _, fs in os.walk(os.path.join(SRC, 'site')):
    for f in fs:
        p = os.path.join(d, f)
        lignes.append(hashlib.md5(open(p, 'rb').read()).hexdigest() + '  ./' + os.path.relpath(p, os.path.join(SRC, 'site')))
open(os.path.join(DST, 'docs/site.md5'), 'w').write('\n'.join(sorted(lignes, key=lambda l: l.split('  ', 1)[1])) + '\n')
print(f"{n} fichiers copiés → {DST} (+ {GEO})")
