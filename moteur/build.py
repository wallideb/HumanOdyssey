#!/usr/bin/env python3
"""Construction d'une carte « Royaumes et empires » à partir du moteur unique.

  python3 moteur/build.py <carte> [--donnees <dossier>] [--sortie <fichier.html>]
                          [--major <x_major.js>] [--images <x_images.js>] [--visites <tours.json>] [--essai <fragment.js>] [--tolerant] [--silencieux]

  <carte>      asie | afrique | amsud | amnord | europe | oceanie | toutes   (« src » est accepté pour l'Afrique)
  --donnees    dossier des données de la carte (par défaut le dossier vivant, ex. /home/claude/asie) ;
               les visites guidées sont cherchées dans le dossier parent (tours_<x>.json)
  --sortie     fichier produit (par défaut <dossier vivant>/<carte>.html) ; avec « toutes » : un dossier
  --major, --images, --visites   remplacent x_major.js, x_images.js et tours_<x>.json (essais)
  --essai      fragment JavaScript ajouté après les données (essais seulement : champ aut provisoire, TWCFG…)
  --charset    ajoute <meta charset="utf-8"> et <meta name="viewport"> en tête (pages d'essai ouvertes en file:// ; les artefacts publiés n'en ont pas besoin)
  --tolerant   un fichier de données à la syntaxe invalide est remplacé par son contenu de repli au lieu d'arrêter la construction

Le moteur (moteur/js, moteur/css, moteur/gabarit.html) est le même pour les six cartes ; ce qui diffère est dans
moteur/cartes/<carte>.json (titres, liste des fichiers de données, options) et, pour l'Asie et l'Afrique, dans
moteur/cartes/<carte>.js (configuration que les quatre autres cartes portent dans leur d0_config.js).
"""
import argparse, base64, json, os, re, subprocess, sys

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(ICI)
CARTES = ['asie', 'afrique', 'amsud', 'amnord', 'europe', 'oceanie']
ALIAS = {'src': 'afrique', 'af': 'afrique'}
MOTEUR_JS = ['main_head.js', 'layers.js', 'gloss_engine.js', 'intro_engine.js', 'main_tail.js']
# modules insérés à l'emplacement /*UX*/ de main_tail.js, dans cet ordre (UXTOURS est inséré après arrows.js)
MODULES_UX = ['arrows.js', 'ux.js', 'modes.js', 'images.js', 'liens.js']
CSS = ['carte.css', 'ux.css', 'arrows.css', 'm1.css', 'm2.css']
KIT = os.path.join(RACINE, 'refonte', 'ui')  # kit d'interface commun (lecture seule) : atlas-kit.css, atlas-icons.js, atlas-menu.js
G2_VIDE = '{"lang":[],"spread":[],"rivers":[],"suez":"","lakes":[],"rlab":[],"grat":"","ocean":[]}'


def lire(p):
    with open(p, encoding='utf-8') as f:
        return f.read()


def compact(u):
    """drapeau SVG en base64 -> data:image/svg+xml compacte"""
    svg = base64.b64decode(u.split(',', 1)[1]).decode()
    svg = svg.replace('"', "'").replace('%', '%25').replace('#', '%23').replace('\n', '')
    return 'data:image/svg+xml,' + svg


def syntaxe_ok(js):
    """vrai si le texte est du JavaScript syntaxiquement valide (vérifié par node)"""
    r = subprocess.run(['node', '-e', "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{try{new Function(s)}catch(e){console.error(String(e));process.exit(1)}})"],
                       input=js.encode(), capture_output=True)
    return r.returncode == 0, r.stderr.decode().strip()


def extraire_decl(src, nom):
    """extrait l'instruction « const NOM=…; » (début de ligne) d'un fichier qui mêle données et code (Afrique : gloss.js)"""
    m = re.search(r'^const ' + re.escape(nom) + r'\s*=', src, re.M)
    if not m:
        return None
    i, n, prof, q = m.end(), len(src), 0, None
    while i < n:
        c = src[i]
        if q:
            if c == '\\':
                i += 2
                continue
            if c == q:
                q = None
        elif c in '"\'`':
            q = c
        elif c in '[{(':
            prof += 1
        elif c in ']})':
            prof -= 1
        elif c == ';' and prof == 0:
            return src[m.start():i + 1]
        elif c == '\n' and prof == 0 and src[i - 1] not in ',=':
            return src[m.start():i] + ';'
        i += 1
    return src[m.start():]


def controle_images(src):
    """avertissements SPEC §5 : fichier de Wikimedia Commons, crédit et licence obligatoires"""
    r = subprocess.run(['node', '-e', "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const I=new Function(s+';return IMG')();const o=[];for(const k in I){const m=I[k]||{};if(!/\\/wikipedia\\/commons\\/|commons\\.wikimedia\\.org\\/wiki\\/Special:FilePath\\//.test(m.src||''))o.push(k+' : src hors Wikimedia Commons');if(!m.credit||!m.lic)o.push(k+' : crédit ou licence manquant');if(!m.alt)o.push(k+' : alt manquant');}console.log(JSON.stringify(o))})"],
                       input=src.encode(), capture_output=True)
    try:
        return ['IMAGE ' + x for x in json.loads(r.stdout.decode() or '[]')][:12]
    except Exception:
        return ['contrôle des images impossible']


def construire(carte, a):
    cfg = json.loads(lire(os.path.join(ICI, 'cartes', carte + '.json')))
    D = os.path.abspath(a.donnees) if a.donnees else os.path.join(RACINE, cfg['dossier'])
    sortie = a.sortie or os.path.join(RACINE, cfg['dossier'], cfg['sortie'])
    if a.carte == 'toutes' and a.sortie:
        sortie = os.path.join(a.sortie, carte + '.html')
    notes, manquants = [], []
    out = lambda f: os.path.join(D, 'out', f)

    # --- 1. géométrie, drapeaux, projection (produits par les scripts geo*.mjs de la carte, dans <donnees>/out) ---
    fl = json.loads(lire(out('flags.json'))) if os.path.exists(out('flags.json')) else {}
    fl = {k: compact(v) for k, v in fl.items()}
    g2 = lire(out('geo2.json')) if os.path.exists(out('geo2.json')) else G2_VIDE
    proj = cfg['geo'].get('proj') or lire(out('proj.json'))
    vus, alias = {}, ''   # drapeaux identiques (ex. Mexico et _mexico) : intégrés une fois, l'autre clé pointe sur le premier
    for k2, v in list(fl.items()):
        if v in vus: alias += 'FLAGS[%s]=FLAGS[%s];' % (json.dumps(k2), json.dumps(vus[v])); del fl[k2]
        else: vus[v] = k2
    js = "const GEO=" + lire(out('geo.json')) + ";\nconst G2=" + g2 + ";\nconst FLAGS=" + json.dumps(fl, ensure_ascii=False) + ";" + alias + "\nconst PROJ=" + proj + ";\n"
    if cfg['geo'].get('auto'):
        js += "const AUTO=" + (lire(out('auto.json')) if os.path.exists(out('auto.json')) else "{}") + ";\n"
    js += "const G3=" + lire(out('geo3.json')) + ";\n"
    if cfg['geo'].get('decoderR'):
        js += "(()=>{const R=GEO.R;const dec=f=>{f.d=f.r.map(i=>'M'+R[i]).join('');delete f.r;};for(const k in GEO.snaps)GEO.snaps[k].forEach(dec);for(const k in G3)G3[k].forEach(dec);delete GEO.R;})();\n"

    # --- 2. liens de l'atlas et identité de la carte (avant tout le reste) ---
    # ATLAS_LINKS vient du kit (atlas-menu.js), recopié dans un <script> placé avant celui-ci
    js += "const CARTE=" + json.dumps({'cle': cfg['cle'], 'nom': cfg['nom'], 'titre': cfg['titre']}, ensure_ascii=False) + ";\n"

    # --- 3. données ---
    sd = os.path.join(D, cfg.get('sous_dossier') or '')
    # fichiers de données supplémentaires : tout dNN_*.js (NN >= 14) présent et non listé est chargé après les autres
    extra = sorted((f for f in os.listdir(sd) if (lambda m: m and int(m.group(1)) >= 14)(re.match(r'^d(\d+)[a-z]?_.*\.js$', f)) and f not in cfg['fichiers']),
                   key=lambda f: (int(re.match(r'^d(\d+)', f).group(1)), f))
    if extra:
        notes.append('données supplémentaires : ' + ','.join(extra))
    for f in cfg['fichiers'] + extra:
        p = os.path.join(sd, f)
        src = lire(p) if os.path.exists(p) else None
        if src is not None:
            ok, err = syntaxe_ok(src)
            if not ok:
                if not a.tolerant:
                    sys.exit(f"[{carte}] syntaxe invalide dans {p} : {err}\n(--tolerant pour construire quand même avec le contenu de repli)")
                notes.append(f"syntaxe invalide, repli : {f}")
                src = None
        if src is None:
            if f not in cfg['stubs']:
                sys.exit(f"[{carte}] fichier de données manquant et sans repli : {p}")
            src = cfg['stubs'][f]
            manquants.append(f)
        js += src + "\n"
    for ex in cfg.get('extraire', []):
        src = lire(os.path.join(D, ex['fichier']))
        for nom in ex['noms']:
            d = extraire_decl(src, nom)
            if d is None:
                sys.exit(f"[{carte}] déclaration {nom} introuvable dans {ex['fichier']}")
            js += d + "\n"

    # --- 4. contrats facultatifs : événements majeurs (x_major.js), images (x_images.js), Deux mondes (TWCFG dans les données) ---
    for opt, nom, repli, const in (('major', 'x_major.js', 'const MAJOR=[];', 'MAJOR'), ('images', 'x_images.js', 'const IMG={};', 'IMG')):
        p = getattr(a, opt) or os.path.join(D, nom)
        if os.path.exists(p):
            src = lire(p)
            ok, err = syntaxe_ok(src + f"\n;if(typeof {const}==='undefined') throw new SyntaxError('{const} non déclaré');")
            if not ok:
                if not a.tolerant:
                    sys.exit(f"[{carte}] {p} invalide : {err}")
                notes.append(f"{nom} invalide, ignoré")
                src = repli
            else:
                notes.append(f"{nom} : {os.path.relpath(p, RACINE)}")
                if const == 'IMG':
                    notes.extend(controle_images(src))
            js += src + "\n"
        else:
            js += repli + "\n"

    # --- 5. adaptateur de la carte et options du moteur ---
    if cfg.get('adaptateur'):
        js += lire(os.path.join(ICI, 'cartes', cfg['adaptateur'])) + "\n"
    if cfg.get('cfg'):
        js += "Object.assign(CFG," + json.dumps(cfg['cfg'], ensure_ascii=False) + ");\n"

    if a.essai:  # essais : fragment JS ajouté après les données (ex. champ aut provisoire, TWCFG)
        js += lire(a.essai) + "\n"
        notes.append('fragment d\'essai : ' + os.path.basename(a.essai))

    # --- 6. moteur ---
    for f in MOTEUR_JS:
        js += lire(os.path.join(ICI, 'js', f)) + "\n"
    pt = a.visites or os.path.join(os.path.dirname(D), cfg['tours'])
    tours = lire(pt) if os.path.exists(pt) else '[]'
    try:
        nt = len(json.loads(tours))
    except Exception as e:
        if not a.tolerant:
            sys.exit(f"[{carte}] {pt} n'est pas un JSON valide : {e}")
        notes.append("visites invalides, ignorées")
        tours, nt = '[]', 0
    ux = ''
    for m in MODULES_UX:
        p = os.path.join(ICI, 'js', m)
        if not os.path.exists(p):
            continue
        ux += lire(p) + "\n"
        if m == 'arrows.js':
            ux += 'const UXTOURS=' + tours.strip() + ';\n'
    for marque, contenu in (('/*UX*/', ux), ('/*TW*/', lire(os.path.join(ICI, 'js', 'twoworlds.js')) + "\n" + lire(os.path.join(ICI, 'js', 'm2.js')))):  # m2.js (habillage) en dernier : il s'appuie sur tout le reste, Deux mondes compris
        if js.count(marque) != 1:
            sys.exit(f"marqueur {marque} absent ou multiple dans le moteur")
        js = js.replace(marque, contenu, 1)

    # --- 7. page ---
    h = ('<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' if a.charset else '') + lire(os.path.join(ICI, 'gabarit.html'))
    css = lire(os.path.join(KIT, 'atlas-kit.css')) + "\n" + "\n".join(lire(os.path.join(ICI, 'css', c)) for c in CSS if os.path.exists(os.path.join(ICI, 'css', c)))
    kit = lire(os.path.join(KIT, 'atlas-icons.js')) + "\n" + lire(os.path.join(KIT, 'atlas-menu.js')) + "\n"
    pr = os.path.join(ICI, 'relief', carte + '.json')  # fond en relief facultatif (moteur/relief/<carte>.json : {"src":"data:…","x":…,"y":…,"w":…,"h":…})
    js = "const RELIEF=" + (lire(pr).strip() if os.path.exists(pr) else "null") + ";\n" + js
    v = cfg['vitesses']
    for k, val in (('/*CSS*/', css), ('{{TITRE}}', cfg['titre']), ('{{H1}}', cfg['h1']), ('{{ARIA_CARTE}}', cfg['aria']), ('{{NOM}}', cfg['nom']),
                   ('{{V_LENT}}', str(v[0])), ('{{V_NORMAL}}', str(v[1])), ('{{V_RAPIDE}}', str(v[2]))):
        h = h.replace(k, val)
    reste = re.findall(r'\{\{[A-Z_]+\}\}', h)
    if reste:
        sys.exit(f"gabarit : champs non remplis {reste}")
    os.makedirs(os.path.dirname(os.path.abspath(sortie)), exist_ok=True)
    chk = os.path.splitext(sortie)[0] + '.chk.js'
    with open(chk, 'w', encoding='utf-8') as f:
        f.write(kit + js)
    r = subprocess.run(['node', '--check', chk], capture_output=True)
    if r.returncode:
        sys.exit(f"[{carte}] erreur de syntaxe dans le script assemblé ({chk}) :\n" + r.stderr.decode()[:1500])
    with open(sortie, 'w', encoding='utf-8') as f:
        f.write(h + "<script>\n" + kit + "</script>\n<script>\n" + js + "\n</script>\n")
    if not a.silencieux:
        print(f"[{carte}] {os.path.relpath(sortie, RACINE)} : {len((h + kit + js).encode())} octets, {nt} visite(s)"
              + (", replis : " + ",".join(manquants) if manquants else "") + ("".join(" ; " + n for n in notes)))
    return sortie


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('carte')
    ap.add_argument('--donnees')
    ap.add_argument('--sortie')
    ap.add_argument('--major')
    ap.add_argument('--images')
    ap.add_argument('--visites')
    ap.add_argument('--essai')
    ap.add_argument('--charset', action='store_true')
    ap.add_argument('--tolerant', action='store_true')
    ap.add_argument('--silencieux', action='store_true')
    a = ap.parse_args()
    a.carte = ALIAS.get(a.carte, a.carte)
    if a.carte == 'toutes':
        if a.donnees and not os.path.isdir(a.donnees):
            sys.exit("--donnees doit être un dossier contenant les dossiers des cartes")
        base = a.donnees
        for c in CARTES:
            if base:
                a.donnees = os.path.join(base, json.loads(lire(os.path.join(ICI, 'cartes', c + '.json')))['dossier'])
            construire(c, a)
    elif a.carte in CARTES:
        construire(a.carte, a)
    else:
        sys.exit(f"carte inconnue : {a.carte} (attendu : {', '.join(CARTES)} ou toutes)")
