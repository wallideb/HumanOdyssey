#!/usr/bin/env python3
"""Liste exhaustive pour vérification indépendante : tous les faits, personnes, dates et sources de l'atlas
(6 cartes + page d'accueil « peuplement » + film « Le monde antique »).
Réutilise l'export des cartes (export_facts.py) et ajoute l'accueil et le film. Une ligne = un fait vérifiable, avec un identifiant stable."""
import json, csv, re, os, runpy, collections
from urllib.parse import quote
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
# 1) cartes : on exécute export_facts.py, qui remplit sa liste « rows » (et réécrit Atlas-faits-et-sources.csv)
ns = runpy.run_path('tools/export_facts.py')
rows = [list(r) for r in ns['rows']]
SRCHINT = ns['SRCHINT']
def add(carte, cat, ident, titre, y1, y2, per, txt, lon, lat, src):
    rows.append([carte, cat, ident, titre, '' if y1 in (None,) else y1, '' if y2 in (None,) else y2, per or '', (txt or '').strip(), '' if lon is None else lon, '' if lat is None else lat, ' | '.join(dict.fromkeys(src)) if src else ''])
yr = lambda y: '' if y is None else (f"{-y} av. J.-C." if y < 0 else f"{y} apr. J.-C.")
# 2) page d'accueil : résumé du peuplement de la Terre
for i, s in enumerate(json.load(open('export/raw_accueil.json'))):
    src = [f"{a} <{u}>" for a, u in (s.get('s') or [])] or [SRCHINT(s.get('t', ''))]
    add('Accueil (peuplement)', 'Peuplement : étape', f'étape {i+1}', s.get('t'), '', '', s.get('d'), s.get('x'), '', '', src)
    for m in s.get('m') or []:
        add('Accueil (peuplement)', 'Peuplement : site sur le globe', f'étape {i+1}', m.get('l'), '', '', s.get('d'), 'Repère placé sur le globe', m['at'][0], m['at'][1], src)
    for r in s.get('r') or []:
        if r.get('d'): add('Accueil (peuplement)', 'Peuplement : trajet (flèche)', f'étape {i+1}', s.get('t'), '', '', r.get('d'), 'Trajet : ' + ' → '.join(f"({p[0]}, {p[1]})" for p in r['p']), '', '', src)
# 3) film « Le monde antique »
F = json.load(open('antiquite/build/film.json')); M = json.load(open('antiquite/build/meta.json'))
VER = 'Synthèse critique des repères chronologiques fournie par l\'utilisateur (19/11/2026, 22 références) — fichier Dates_historiques_consensuelles_et_sources.pdf'
CL = 'Cliopatria v0.2.1, Seshat Global History Databank, CC BY 4.0 <https://github.com/Seshat-Global-History-Databank/cliopatria>'
FILM = 'Film Antiquité'
for k, p in enumerate(F['plans']):
    act = F['acts'][p[0]]; plan = f"plan {k+1} (acte {act[0] or 'épilogue'})"
    if p[7]:
        t = p[7]; add(FILM, 'Film : tournant (carton)', plan, t[0], t[2], '', t[1], f"Carton affiché quand l'horloge atteint {yr(t[2])}", '', '', [VER] if t[2] in (-3100, -2334, -2600, -1900, -1595, -1185) else [SRCHINT(t[0])])
    for snt in re.findall(r'[^.!?]+[.!?]+', p[8]):
        add(FILM, 'Film : phrase du récit (sous-titre)', plan, p[6], p[1], p[2], f"{yr(p[1])} → {yr(p[2])}", snt.strip(), '', '', [SRCHINT(snt.strip()[:60])])
    cam = p[4]
    if isinstance(cam, dict) and all(len(q) > 2 and isinstance(q[2], (int, float)) for q in cam['path']):
        add(FILM, 'Film : itinéraire daté (caméra)', plan, p[6], cam['path'][0][2], cam['path'][-1][2], '', 'La caméra suit ces étapes datées : ' + ' ; '.join(f"{yr(round(q[2]))} (lon {q[0]}, lat {q[1]})" for q in cam['path']), '', '', [SRCHINT('Alexandre le Grand' if k < 30 else 'Huns')])
for c in F['cult']:
    add(FILM, 'Film : aire culturelle (halo)', 'halo', c[0], c[4], c[5], f"statut {c[6]} ; rayon {c[3]} km", c[7], c[1], c[2], [c[8] if c[8].startswith('http') else c[8]])
for s in F['spark']:
    add(FILM, 'Film : foyer d\'écriture', 'étoile', f"{s[0]} — {s[4]}", s[3], '', yr(s[3]), f"Première écriture attestée à {s[0]} : {s[4]}", s[1], s[2], [s[5]])
# États tracés : période d'affichage par entité (bornes vérifiées appliquées, voir prep.py) et nom original Cliopatria
OVR = {'Akkadian Empire':'(-2334,-2154)','Indus Valley Civilization':'(-2600,-1900)','Shang Dynasty':'fin -1047','Zhou Dynasty':'début -1046','Han Dynasty':'fin 220',
       'Olmec Civilization':'fin -400','Carthage':'fin -146','Western Roman Empire':'fin 476','Early Dynastic Period of Egypt':'(-3100,-2687)','Old Kingdom of Egypt':'(-2686,-2181)',
       'Teotihuacan':'début -100','Ptolemaic Kingdom':'début -323'}
rng = collections.defaultdict(lambda: [9999, -9999, 0])
for e, a, b, ar in M['rows']:
    r = rng[e]; r[0] = min(r[0], a); r[1] = max(r[1], b); r[2] += 1
for i, (fr, fam, wk) in enumerate(M['ents']):
    a, b, n = rng[i]; note = f"bornes alignées sur les dates vérifiées {OVR[wk]}" if wk in OVR else 'bornes de Cliopatria'
    src = [CL] + ([f"Wikipédia EN : {wk} <https://en.wikipedia.org/wiki/{quote(wk.replace(' ', '_'))}>"] if wk else []) + ([VER] if wk in OVR else [])
    add(FILM, 'Film : État tracé (période affichée)', f"Cliopatria : {wk}", fr, a, b, f"{n} tracé(s) ; {note}", f"{fr} apparaît sur le globe de {yr(a)} à {yr(b)}", '', '', src)
# personnes citées dans le récit du film
PERS = [('Sargon d\'Akkad', -2334, 'soumet les cités sumériennes vers 2334 (chronologie moyenne)'), ('Hammurabi', -1792, 'roi de Babylone, fait graver ses lois (règne 1792–1750, chronologie moyenne)'),
 ('Cyrus II', -550, 'fonde l\'empire perse (avec Cambyse et Darius, vers 550–500)'), ('Cambyse II', -530, 'étend l\'empire perse à l\'Égypte'), ('Darius Ier', -522, 'étend l\'empire jusqu\'à l\'Indus, gouverne par provinces'),
 ('Confucius', -551, 'enseigne au Ve siècle av. J.-C. (« à peu près »)'), ('Siddhartha Gautama, le Bouddha', -500, 'enseigne au Ve siècle av. J.-C. (« à peu près »)'), ('Socrate', -470, 'enseigne au Ve siècle av. J.-C.'),
 ('Alexandre le Grand', -334, 'part de Macédoine en 334, meurt à Babylone en 323 à trente-deux ans'), ('Chandragupta Maurya', -322, 'fonde l\'empire maurya'), ('Ashoka', -268, 'petit-fils de Chandragupta ; guerre du Kalinga ; édits sur piliers'),
 ('Qin Shi Huang (« son roi »)', -221, 'se proclame premier empereur en 221, unifie écriture, poids et mesures'), ('Hannibal Barca', -218, 'mène des éléphants en Italie (deuxième guerre punique)'),
 ('Cléopâtre VII', -30, 'l\'Égypte devient romaine en 30 av. J.-C.'), ('Constantin Ier', 330, 'fonde Constantinople'), ('Ezana d\'Aksoum', 330, 'se convertit au christianisme (vers 330–350)')]
for n, y, t in PERS:
    add(FILM, 'Film : personne citée', 'personne', n, y, '', yr(y), t, '', '', [SRCHINT(n)])
# 4) écriture : identifiants stables + colonnes de vérification
H = ['ID', 'Section', 'Catégorie', 'Identifiant (entité / pays / plan)', 'Titre', 'Année début', 'Année fin', 'Période / type / date en texte', 'Fait (texte affiché)', 'Longitude', 'Latitude', 'Sources (titre <URL>)', 'Verdict (à remplir : exact / inexact / imprécis / invérifiable)', 'Correction proposée', 'Source de la vérification']
pref = {'Asie':'AS','Afrique':'AF','Amérique du Sud':'AMS','Océanie':'OC','Amérique du Nord':'AMN','Europe':'EU','Accueil (peuplement)':'PE',FILM:'FI'}
cnt = collections.Counter(); out = []
for r in rows:
    cnt[r[0]] += 1; out.append([f"{pref.get(r[0],'X')}-{cnt[r[0]]:05d}"] + r + ['', '', ''])
os.makedirs('export/verification', exist_ok=True)
def w(path, R):
    with open(path, 'w', newline='', encoding='utf-8-sig') as fh: x = csv.writer(fh, delimiter=';'); x.writerow(H); x.writerows(R)
w('export/verification/Atlas-verification-COMPLET.csv', out)
for sec, p in pref.items():
    w(f"export/verification/{p}-{re.sub(r'[^A-Za-z]+','-',sec.replace('é','e').replace('è','e').replace('à','a')).strip('-')}.csv", [r for r in out if r[1] == sec])
w('export/verification/PERSONNES.csv', [r for r in out if 'personne' in r[2].lower()])
print(len(out), 'lignes'); print(collections.Counter((r[1]) for r in out)); print(collections.Counter(r[2] for r in out if r[1] in (FILM, 'Accueil (peuplement)')))
print('sans source dédiée', sum(1 for r in out if r[11].startswith('(pas de source')))
