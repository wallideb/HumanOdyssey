#!/usr/bin/env python3
"""Applique les verdicts « modifier » de la relecture par Wikipédia (refonte/relecture2/sorties/*.jsonl).

  python3 tools/appliquer_relecture.py [--essai] [lot…]

Chaque remplacement exige que `ancien` figure une seule fois dans `fichier` ; après remplacement, la syntaxe du fichier est
vérifiée (JavaScript ou JSON), sinon le fichier est remis en l'état. Une ligne déjà appliquée (ancien absent, nouveau présent)
est reconnue : le script peut être relancé sans dommage. Journal : refonte/relecture2/application.csv."""
import csv, glob, json, os, subprocess, sys

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(R)
essai = '--essai' in sys.argv
lots = [a for a in sys.argv[1:] if not a.startswith('--')]
AUTORISES = ('src/', 'asie/', 'europe/', 'amnord/', 'amsud/', 'oceanie/', 'tours_', 'accueil/donnees.js')


def syntaxe(p, t):
    if p.endswith('.json'):
        try:
            json.loads(t); return True
        except Exception:
            return False
    r = subprocess.run(['node', '-e', "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{try{new Function(s)}catch(e){process.exit(1)}})"], input=t.encode())
    return r.returncode == 0


DOSSIERS = {'af': ['src'], 'as': ['asie'], 'eu': ['europe/data'], 'amn': ['amnord/data'], 'ams': ['amsud/data'], 'oc': ['oceanie/data', 'accueil']}
ANCIENS = {'main_head.js', 'main_tail.js', 'layers.js', 'intro_engine.js', 'gloss_engine.js', 'intro.js', 'main.js', 'newfiche.js', 'chk.js'}


def fichiers_du_lot(lot):
    """fichiers de données réellement lus par la construction pour la carte de ce lot"""
    cle = ''.join(c for c in lot if not c.isdigit())
    L = []
    for d in DOSSIERS.get(cle, []):
        for g in sorted(glob.glob(d + '/*.js') + glob.glob(d + '/*.json')):
            b = os.path.basename(g)
            if b in ANCIENS or b.endswith('.chk.js') or b.startswith('x_') or (d == 'asie' and (b == 'gloss.js' or b.startswith('data'))):
                continue
            L.append(g)
    return L + sorted(glob.glob('tours_*.json'))


def retrouver(lot, p, a):
    """fichier donné sans dossier, ou copie ancienne non lue : cherche l'unique fichier de la carte qui contient `ancien`"""
    L = fichiers_du_lot(lot)
    if p in L:
        return p
    for g in L:
        if os.path.basename(g) == os.path.basename(p) and a and open(g, encoding='utf-8').read().count(a) == 1:
            return g
    c = [g for g in L if a and a in open(g, encoding='utf-8').read()]
    return c[0] if len(c) == 1 else p


journal, bilan = [], {}
for f in sorted(glob.glob('refonte/relecture2/sorties/*.jsonl')):
    lot = os.path.basename(f)[:-6]
    if lots and lot not in lots:
        continue
    for l in open(f, encoding='utf-8'):
        if not l.strip():
            continue
        try:
            r = json.loads(l)
        except Exception:
            journal.append([lot, '?', 'ligne illisible', '', l[:80]]); continue
        v, p, a, n = r.get('verdict'), (r.get('fichier') or '').replace('/home/claude/', ''), r.get('ancien') or '', r.get('nouveau') or ''
        etat = v
        if v == 'modifier' and lot != 'film':
            p = retrouver(lot, p, a)
        if v == 'modifier':
            if lot == 'film' or not p.startswith(AUTORISES) or p.endswith('.html'):
                etat = 'à la main (hors données des cartes)'
            elif not os.path.isfile(p):
                etat = 'à la main (fichier introuvable)'
            elif not a or a == n:
                etat = 'à la main (ancien vide ou identique)'
            else:
                t = open(p, encoding='utf-8').read()
                k = t.count(a)
                if k == 0 and n and n in t:
                    etat = 'déjà appliquée'
                elif k != 1:
                    etat = f'à la main (ancien trouvé {k} fois)'
                else:
                    t2 = t.replace(a, n)
                    if not syntaxe(p, t2):
                        etat = 'à la main (syntaxe invalide après remplacement)'
                    else:
                        if not essai:
                            open(p, 'w', encoding='utf-8').write(t2)
                        etat = 'appliquée'
        bilan[etat] = bilan.get(etat, 0) + 1
        journal.append([lot, r.get('id', ''), etat, p, (r.get('note') or '')[:200]])
if not essai:
    with open('refonte/relecture2/application.csv', 'w', newline='', encoding='utf-8') as g:
        w = csv.writer(g, delimiter=';'); w.writerow(['lot', 'id', 'etat', 'fichier', 'note']); w.writerows(journal)
for k, v in sorted(bilan.items(), key=lambda x: -x[1]):
    print(f'{v:4d}  {k}')
