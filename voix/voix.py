#!/usr/bin/env python3
"""Textes à enregistrer pour la voix de l'atlas : films, événements, visites, guides.
  python3 voix/voix.py            → voix/scripts/*.json et voix/BILAN.md ; s'arrête en erreur si une règle n'est pas tenue
Sources : voix/films/<film>.md (versions parlées, écrites à la main, une section « ## n » par plan) ; événements, visites et guides : textes de l'atlas.
Chaque entrée : id (= nom du fichier audio, sans extension), titre, texte (sous-titre), voix (texte à dire, sans abréviation ni signe), s (durée estimée).
Règles contrôlées : tout nombre d'un texte de film est dans la scène d'origine ; les mots qui déplacent la caméra y sont ; rien d'imprononçable."""
import json, os, re, sys, subprocess
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.dirname(ICI)
lire = lambda p: json.load(open(os.path.join(RAC, p), encoding='utf-8'))
DEBIT = 14.0   # signes par seconde, voix posée de documentaire ; + 0,35 s par phrase

# ---------- de l'écrit au parlé ----------
UN = 'zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf vingt'.split()
def lettres(n): return UN[n] if n <= 20 else 'vingt et un' if n == 21 else 'vingt-' + UN[n - 20] if n < 30 else str(n)
def ordinal(n, fem=False):
    if n == 1: return 'première' if fem else 'premier'
    m = lettres(n)
    if m.isdigit(): return m + 'e'
    return {'cinq': 'cinquième', 'neuf': 'neuvième', 'dix-neuf': 'dix-neuvième'}.get(m) or (m[:-1] if m.endswith('e') else m) + 'ième'
def romain(s):
    v = dict(I=1, V=5, X=10, L=50, C=100, D=500, M=1000); t = 0
    for a, b in zip(s, s[1:] + ' '): t += -v[a] if b in v and v[b] > v[a] else v[a]
    return t
R = r'(?=[IVX])(?:X{0,3})(?:IX|IV|V?I{0,3})'   # jusqu'à XXXIX : siècles, souverains, dynasties
def parle(t):
    t = re.sub(r'[\u00a0\u202f\u2009]', ' ', t).replace('’', "'").replace('ʻ', '')
    for a, b in ((r'\bav\. J\.-C\.', 'avant Jésus-Christ'), (r'\bapr\. J\.-C\.', 'après Jésus-Christ'), (r'\bJ\.-C\.', 'Jésus-Christ'), (r'\benv\.', 'environ'),
                 (r'\bv\. (?=\d)', 'vers '), (r'≈ ?', 'environ '), (r'≥ ?', 'au moins '), (r'km²', 'kilomètres carrés'), (r'(?<=\d) ?km\b', ' kilomètres'), (r'(?<=\d) m\b(?! ?[\'’])', ' mètres'),
                 (r'(?<=\d) ha\b', ' hectares'), (r' ?%', ' pour cent'), (r'(\d+)°(?: ?([NSEO])\b)?', lambda m: m[1] + ' degrés' + {'N': ' nord', 'S': ' sud', 'E': ' est', 'O': ' ouest', None: ''}[m[2]]),
                 (r'\bn° ?', 'numéro '), (r'\bcf\.', 'voir'), (r'\betc\.', 'et cetera')): t = re.sub(a, b, t)
    t = re.sub(r'(?<=\d) (?=\d{3}\b)', '', t)                                   # 45 000 → 45000 : un seul nombre
    t = re.sub(r'\b(' + R + r')(er|re|e)\b(?: ?s\.)?(?P<s>)', lambda m: ordinal(romain(m[1]), m[2] == 're') + (' siècle' if m[0].endswith('s.') else ''), t)
    t = re.sub(r"(?<=[a-zà-ÿ]) (" + R + r")(?=[\s,;:.)»]|$)", lambda m: ' ' + lettres(romain(m[1])) if m[1] and not (m[1] == 'X' and 'Malcolm' in t) else m[0], t)
    t = re.sub(r'\b1er\b', 'premier', t); t = re.sub(r'\b1re\b', 'première', t); t = re.sub(r'\b(\d{1,2})e\b', lambda m: ordinal(int(m[1])), t)
    t = re.sub(r'(?<=\d)\s?[–-]\s?(?=\d)', ' à ', t); t = re.sub(r'\s[–—]\s', ', ', t); t = re.sub(r'(?<=\w)/(?=\w)', ' ou ', t); t = t.replace('–', '-')
    t = re.sub(r'[«»“”"]', '', t); t = re.sub(r'\s*\(', ', ', t); t = re.sub(r'\)\s*(?=[.,;:!?])', '', t); t = t.replace(')', ',')
    t = re.sub(r"(?<!')\b([Ee])n (\d{4}) à (\d{4})\b", lambda m: ('D' if m[1] == 'E' else 'd') + 'e ' + m[2] + ' à ' + m[3], t)
    t = re.sub(r'\s*;', '.', t); t = re.sub(r'\s+', ' ', t); t = re.sub(r'\s+([.,])', r'\1', t); t = re.sub(r',\s*([.,:;!?])', r'\1', t); t = re.sub(r'\.\.(?!\.)', '.', t)
    t = re.sub(r'([.!?]) ([a-zà-ÿ])', lambda m: m[1] + ' ' + m[2].upper(), t)
    return t.strip()
def duree(v): return round(len(v) / DEBIT + .35 * len(re.findall(r'[.!?](?:\s|$)', v)), 1)
def controle(v):   # ce qu'une voix ne sait pas dire
    return re.findall(r'[^\w\s.,:!?\'…-]|\b(?:av|apr|env|cf|etc|St|Ste|Mgr)\.|\b[IVX]{2,}(?:e|er)?\b', v)

# ---------- films ----------
def sections(p):
    return [x.strip() for x in re.split(r'^## \d+[^\n]*\n', open(p, encoding='utf-8').read() + '\n', flags=re.M)[1:]]
def plans_antiquite():
    src = open(RAC + '/antiquite/film_data.py', encoding='utf-8').read(); import builtins, io
    g = {'__file__': RAC + '/antiquite/film_data.py', '__name__': 'voix', 'open': lambda p, m='r', *a, **k: io.StringIO() if 'w' in m else builtins.open(p, m, *a, **k), 'print': lambda *a: None}
    exec(compile(src, 'film_data.py', 'exec'), g)
    for p in g['PLANS']:
        cam = [q[2] for q in p[4]['path'] if len(q) > 2 and isinstance(q[2], str)] if isinstance(p[4], dict) else []
        yield p[8] or '', cam + ([p[7][3]] if p[7] and len(p[7]) > 3 else []), ' '.join(map(str, [abs(p[1]), abs(p[2])] + ([p[7][1]] if p[7] else []))), p[6]
def plans_resume(c):
    for s in lire('monde/donnees/%s/film.json' % c)['scenes']:
        yield s['x'], [q[2] for q in s['cam']['path'] if len(q) > 2] if isinstance(s['cam'], dict) else [], s['d'] + ' ' + s['t'], s['t']
def plans_accueil():
    s = open(RAC + '/accueil/donnees.js', encoding='utf-8').read()
    for m in re.finditer(r'\{t:"(.*?)",d:"(.*?)",view:(.*?)x:"(.*?)",s:', s, re.S): yield m[4], [], m[2] + ' ' + m[3], m[1]
nombres = lambda t: set(re.findall(r'\d+(?:,\d+)?', re.sub(r'(?<=\d)[\s\u00a0\u202f](?=\d{3}\b)', '', t)))
ANNONCES = {('antiquite', '100'), ('accueil', '1,8'), ('accueil', '100000'), ('accueil', '40000'), ('accueil', '3500'), ('accueil', '2200'), ('amnord', '1600'), ('amnord', '14000'), ('amnord', '13000'), ('amsud', '3000')}   # arrondis assumés d'un nombre de la scène
def films(erreurs):
    out = {}
    for c, src in [('accueil', plans_accueil())] + [('antiquite', plans_antiquite())] + [(c, plans_resume(c)) for c in ('europe', 'asie', 'afrique', 'amnord', 'amsud', 'oceanie')]:
        P, S = list(src), sections(ICI + '/films/%s.md' % c)
        if len(P) != len(S): erreurs.append('%s : %d textes pour %d plans' % (c, len(S), len(P)))
        L = []
        for i, ((x, kw, d, titre), v) in enumerate(zip(P, S), 1):
            for n in nombres(v) - nombres(x + ' ' + d):
                if (c, n) not in ANNONCES: erreurs.append('%s %d : « %s » absent de la scène' % (c, i, n))
            for k in kw:
                if k in x and k not in v: erreurs.append('%s %d : mot de caméra « %s » absent' % (c, i, k))
            if v: L.append({'id': 'film-%s-%02d' % (c, i), 'titre': titre, 'texte': v, 'voix': parle(v), 's': duree(parle(v)), 'avant': len(x)})
        out[c] = L
    return out

def evenements():
    E = lire('monde/donnees/monde/evenements.json'); L = []
    for e in E:
        for k, x in enumerate(e['versions']):
            v = parle(x['t'] + '. ' + x['x']); y = str(x['y'])
            if y not in v: v = 'En ' + y + '. ' + v
            L.append({'id': 'evt-' + e['id'] + ('-' + x['carte'] if k else ''), 'titre': x['t'], 'annee': x['y'], 'majeur': bool(x['major']), 'texte': x['x'], 'voix': v, 's': duree(v)})
    return L
def visites():
    L = []
    for V in lire('monde/donnees/monde/visites.json'):
        for i, (t, x) in enumerate([(V['title'], V['intro'])] + [(s['t'], s['x']) for s in V['steps']]):
            v = parle(t + '. ' + x); L.append({'id': 'visite-%s-%02d' % (V['id'], i), 'titre': t, 'texte': x, 'voix': v, 's': duree(v)})
    return L
CONTINENTS = {'europe': ("l'Europe", 'en Europe'), 'asie': ("l'Asie", 'en Asie'), 'afrique': ("l'Afrique", 'en Afrique'), 'amnord': ("l'Amérique du Nord", 'en Amérique du Nord'),
              'amsud': ("l'Amérique du Sud", 'en Amérique du Sud'), 'oceanie': ("l'Océanie", 'en Océanie')}
def transitions():   # liaisons entre continents : parcours « une période, plusieurs continents » et choix en fin de scène
    M = {'debut': "Commençons par {0}.", 'alors': "Que se passe-t-il à la même époque {1} ?", 'retour': "Revenons au début de la période, cette fois {1}.", 'fin': "Et pour finir, la même période {1}.",
         'apres': "L'an mille est passé. Voyons la suite, {1}.", 'revenir': "Et maintenant, revenons {1}."}
    L = [('%s-%s' % (k, c), m.format(*n)) for k, m in M.items() for c, n in CONTINENTS.items()] + [('bilan', 'Le parcours est terminé : vous avez suivi la même période sur chaque continent choisi.')]
    return [{'id': 'trans-' + k, 'titre': k, 'texte': t, 'voix': parle(t), 's': duree(parle(t))} for k, t in L]
def guides():
    s = open(RAC + '/refonte/ui/atlas-menu.js', encoding='utf-8').read()
    s = s[s.index('const ATLAS_GUIDES={'):s.index('/* Voix des films')]; L = re.findall(r'\{id:"([\w-]+)",(?:cible:"[^"]*",)?texte:"([^"]*)"|\["[^"]*","([\w-]+)","([^"]*)"\]', s)
    return [{'id': 'guide-' + i, 'titre': i, 'texte': t, 'voix': parle(t), 's': duree(parle(t))} for i, t in ((a or c, b or d) for a, b, c, d in L)]   # étapes et leurs variantes (selon)

def couche(film):   # pour les constructions : [durée, [[instant, phrase], …], son] par plan (0 : pas de son), ou [] si le film n'est pas enregistré
    f = ICI + '/audio/index.json'; X = json.load(open(f, encoding='utf-8')) if os.path.exists(f) else {}
    S = sections(ICI + '/films/%s.md' % film); L = [X.get('film-%s-%02d' % (film, i)) for i in range(1, len(S) + 1)]
    return [x and [x['d'], x['s'], 'film-%s-%02d.mp3?v=%s' % (film, i, x['h'])] or 0 for i, x in enumerate(L, 1)] if any(L) else []
def son(id_):   # [durée, fichier] d'un son enregistré, sinon None
    x = _SONS.setdefault('i', json.load(open(ICI + '/audio/index.json', encoding='utf-8')) if os.path.exists(ICI + '/audio/index.json') else {}).get(id_)
    return [x['d'], id_ + '.mp3?v=' + x['h']] if x else None
def guide(page): return {x['id'][6:]: son(x['id']) for x in guides() if x['id'].startswith('guide-' + page + '-') and son(x['id'])}   # sons du guide de première visite : {étape: [durée, fichier]}
_SONS = {}
def voisins(d):   # sons à côté d'une page d'essai (lien : jamais versionné)
    if os.path.isdir(d) and not os.path.lexists(d + '/voix'): os.symlink(ICI + '/audio', d + '/voix')
def essai():
    for a, b in {'Vers 1250 av. J.-C., à Anyang': 'Vers 1250 avant Jésus-Christ, à Anyang', 'Louis XIV (1643–1715) règne': 'Louis quatorze, 1643 à 1715, règne',
                 'au XIIe siècle': 'au douzième siècle', 'François Ier et Henri VIII.': 'François premier et Henri huit.', 'le 1er mai, 45 000 km²': 'le premier mai, 45000 kilomètres carrés',
                 'Il naît (1069) ; il meurt.': 'Il naît, 1069. Il meurt.', 'la 4e cataracte, 19 m': 'la quatrième cataracte, 19 mètres', 'Étienne Ier est roi': 'Étienne premier est roi', 'IXe s.': 'neuvième siècle'}.items():
        assert parle(a) == b, (a, parle(a), b)

if __name__ == '__main__':
    essai(); err = []; F = films(err); lots = {'films': [x for L in F.values() for x in L], 'evenements': evenements(), 'visites': visites(), 'guides': guides(), 'transitions': transitions()}
    ids = [x['id'] for L in lots.values() for x in L]
    if len(ids) != len(set(ids)): err.append('identifiants en double')
    for L in lots.values():
        for x in L:
            q = controle(x['voix'])
            if q: err.append(x['id'] + ' : ' + ' '.join(map(str, q)) + ' ← ' + x['voix'][:160])
    if err: print('\n'.join(err)); sys.exit('%d défaut(s)' % len(err))
    os.makedirs(ICI + '/scripts', exist_ok=True)
    for n, L in lots.items(): json.dump(L, open(ICI + '/scripts/%s.json' % n, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    mn = lambda s: '%d min %02d' % divmod(round(s), 60); lig = lambda n, L: '| %s | %d | %s | %s |' % (n, len(L), format(sum(len(x['voix']) for x in L), ',').replace(',', ' '), mn(sum(x['s'] for x in L)))
    NOM = dict(accueil='Le peuplement de la Terre', antiquite='Le monde antique', europe='Résumé Europe', asie='Résumé Asie', afrique='Résumé Afrique', amnord='Résumé Amérique du Nord', amsud='Résumé Amérique du Sud', oceanie='Résumé Océanie')
    maj = [x for x in lots['evenements'] if x['majeur']]
    open(ICI + '/BILAN.md', 'w', encoding='utf-8').write('# Textes à enregistrer (produit par voix.py)\n\nDurées estimées à %d signes par seconde.\n\n| Lot | Textes | Signes | Durée parlée |\n|---|---|---|---|\n' % DEBIT + '\n'.join(
        [lig(NOM[c], L) for c, L in F.items()] + [lig('**Tous les films**', lots['films']), lig('Événements de l’Essentiel', maj), lig('Autres événements', [x for x in lots['evenements'] if not x['majeur']]), lig('Visites guidées', lots['visites']), lig('Guides de première visite', lots['guides']), lig('**Total**', [x for L in lots.values() for x in L])]) + '\n')
    print(open(ICI + '/BILAN.md', encoding='utf-8').read())
