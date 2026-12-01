#!/usr/bin/env python3
"""Reporte dans les sources des cartes les corrections rédigées (corrections/patchs/*.jsonl), à partir des lots (corrections/lots/*.json).
Principe : le texte affiché existe tel quel (échappé JSON) dans les fichiers de données ; on le remplace. Titre et années : dans la même entrée.
Usage : python3 tools/apply_patches.py [--dry]    → rapport dans corrections/rapport_application.json"""
import json, glob, os, re, sys, shutil, collections
os.chdir('/home/claude'); DRY = '--dry' in sys.argv
DIR = {'Asie':'asie','Afrique':'src','Europe':'europe','Amérique du Nord':'amnord','Amérique du Sud':'amsud','Océanie':'oceanie'}
TOUR = {'asie':'tours_asie.json','src':'tours_af.json','europe':'tours_europe.json','amnord':'tours_amnord.json','amsud':'tours_amsud.json','oceanie':'tours_oceanie.json'}
PREF = {'AS':'Asie','AF':'Afrique','EU':'Europe','AMN':'Amérique du Nord','AMS':'Amérique du Sud','OC':'Océanie'}
def files(d):
    fs = [f for f in glob.glob(f'{d}/*.js') + glob.glob(f'{d}/*.json') + glob.glob(f'{d}/data/*.js') + glob.glob(f'{d}/data/*.json')
          if not f.endswith(('chk.js', 'package.json', 'package-lock.json'))]
    if os.path.exists(TOUR[d]): fs.append(TOUR[d])
    return fs
esc = lambda s: json.dumps(s, ensure_ascii=False)[1:-1]
lots = {}
for f in glob.glob('corrections/lots/*.json'):
    for r in json.load(open(f)): lots[r['ID']] = r
src = {}; touched = set(); rep = collections.defaultdict(list)
def load(d):
    if d not in src: src[d] = {f: open(f, encoding='utf-8').read() for f in files(d)}
    return src[d]
def year_fix(text, pos_title, debut, fin, cat):
    """Dans l'entrée qui contient le titre (avant pos_title), remplace l'année de début (et de fin pour l'histoire des pays)."""
    b = text.rfind('[', max(0, pos_title - 80), pos_title)
    if b < 0: return text, False
    seg = text[b:pos_title]; m = re.match(r'\[(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?|null|0)?', seg)
    if not m: return text, False
    new = seg
    if debut is not None: new = new[:m.start(1)] + str(debut) + new[m.end(1):]
    if fin is not None and cat == 'Histoire du pays actuel' and m.group(2) is not None:
        m2 = re.match(r'\[(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?|null|0)', new); new = new[:m2.start(2)] + str(fin) + new[m2.end(2):]
    return text[:b] + new + text[pos_title:], new != seg
for pf in sorted(glob.glob('corrections/patchs/*.jsonl')):
    for line in open(pf, encoding='utf-8'):
        line = line.strip()
        if not line: continue
        try: p = json.loads(line)
        except Exception: rep['json_invalide'].append(line[:80]); continue
        pid = p.get('id', ''); sec = PREF.get(pid.split('-')[0])
        if p.get('a_relire'): rep['a_relire'].append(pid)
        if not sec: continue                      # film et accueil : traités à part
        if p.get('action') == 'garder': rep['garder'].append(pid); continue
        if p.get('action') == 'retirer':
            r = lots.get(pid); d = DIR[sec]; S = load(d); old = r['Fait (texte affiché)'] if r else ''
            q = '"' + esc(old) + '"'; hit = [f for f in S if old and q in S[f]]
            if hit and r['Catégorie'].startswith(('Fiche', 'Pays actuel')):
                for f in hit: S[f] = S[f].replace(q, '""'); touched.add(f)
                rep['retire_vide'].append(pid)
            else: rep['retirer'].append(pid)
            continue
        r = lots.get(pid)
        if not r: rep['id_inconnu'].append(pid); continue
        d = DIR[sec]; S = load(d); old = r['Fait (texte affiché)']; new = p.get('texte'); cat = r['Catégorie']
        key = r['Identifiant (entité / pays / plan)']; Q = '"' + esc(old) + '"'
        NEXT = re.compile(r'\n\s*"?[A-Za-z_][\w\- .\']*"?\s*:\s*(\{|\[\s*")')
        def anchored():
            """Cherche la chaîne entière dans l'entrée de l'entité visée (de sa clé à l'entrée suivante)."""
            out = []
            for f in S:
                for pat in (f'\n{key}:{{', f' {key}:{{', f'{{{key}:{{', f',{key}:{{', f'"{key}":{{', f'"{key}":[', f'\n{key}:[', f' {key}:[', f'"{key}": {{', f'"{key}": [', f'\n{key}: {{', f' {key}: {{'):
                    a0 = S[f].find(pat)
                    if a0 < 0: continue
                    m = NEXT.search(S[f], a0 + len(pat)); end = m.start() if m else len(S[f])
                    j0 = S[f].find(Q, a0, end)
                    if j0 >= 0: out.append((f, j0 + 1))
                    break
            return out
        if cat == 'Pays actuel' and re.fullmatch(r'\d{4}(\.\d+)?', old or ''):
            nv = (new or '').strip()
            if re.fullmatch(r'\d{4}(\.\d+)?', nv) and abs(float(nv) - float(old)) > 1e-6:
                done = False
                for f in S:
                    m = re.search(r'"' + re.escape(key) + r'"\s*:\s*\[\s*"(?:[^"\\]|\\.)*"\s*,\s*(' + re.escape(old) + r')\s*,', S[f])
                    if m: S[f] = S[f][:m.start(1)] + nv + S[f][m.end(1):]; touched.add(f); done = True; break
                rep['applique' if done else 'texte_introuvable'].append(pid)
            else: rep['sans_effet'].append(pid)
            continue
        if cat == 'Flèche (mouvement)' and not new and (p.get('debut') is not None or p.get('titre')):
            done = False
            for f in S:
                j0 = S[f].find('"' + esc(r['Titre']) + '"')
                if j0 < 0: continue
                b0 = S[f].rfind('\n', 0, j0) + 1; m = re.match(r'\s*\[(-?\d+)', S[f][b0:j0])
                if m and p.get('debut') is not None: S[f] = S[f][:b0 + m.start(1)] + str(p['debut']) + S[f][b0 + m.end(1):]; j0 = S[f].find('"' + esc(r['Titre']) + '"')
                if p.get('titre'): S[f] = S[f][:j0] + '"' + esc(p['titre']) + '"' + S[f][j0 + len(esc(r['Titre'])) + 2:]
                touched.add(f); done = True; break
            rep['applique' if done else 'fleche_a_faire'].append(pid); continue
        if cat.startswith(('Fiche', 'Pays actuel', 'Histoire du pays actuel')) and key and old:
            hits = anchored()
        else:
            hits = [(f, S[f].find(Q) + 1) for f in S if old and Q in S[f]]
            if len(hits) == 1 and S[hits[0][0]].count(Q) > 1: hits = []; rep['ambigu'].append(pid); continue
        if len(hits) > 1: rep['ambigu'].append(pid); continue
        # lieux : années de rôle (tableau PLACES ou dictionnaire START) et note actuelle (PNOW)
        if cat == 'Lieu':
            nm = r['Titre']; ok = False; q = '["' + esc(nm) + '",'
            for f in S:
                t = S[f]
                if p.get('debut') is not None and str(p['debut']) != r['Année début']:
                    m = re.search(r'START\s*=\s*\{[^}]*?"' + re.escape(esc(nm)) + r'"\s*:\s*(-?\d+)', t)
                    if m: t = t[:m.start(1)] + str(p['debut']) + t[m.end(1):]; ok = True
                    else:
                        i0 = t.find(q)
                        if i0 >= 0:
                            j0 = t.find(']', i0); seg = t[i0:j0]; parts = seg.split(',')
                            if len(parts) >= 6: parts[4] = ' ' + str(p['debut']); t = t[:i0] + ','.join(parts) + t[j0:]; ok = True
                if p.get('fin') is not None and str(p['fin']) != r['Année fin']:
                    i0 = t.find(q)
                    if i0 >= 0:
                        j0 = t.find(']', i0); parts = t[i0:j0].split(',')
                        if len(parts) >= 6: parts[5] = ' ' + str(p['fin']); t = t[:i0] + ','.join(parts) + t[j0:]; ok = True
                if new:
                    m = re.search(r'"' + re.escape(esc(nm)) + r'"\s*:\s*"((?:[^"\\]|\\.)*)"', t)
                    if m and ('PNOW' in t[max(0, m.start() - 20000):m.start()]): t = t[:m.start(1)] + esc(new) + t[m.end(1):]; ok = True
                if t != S[f]: S[f] = t; touched.add(f)
            if new and not any(re.search(r'"' + re.escape(esc(r['Titre'])) + r'"\s*:\s*"', S[f]) for f in S):
                for f in S:
                    if 'const PNOW={' in S[f]: S[f] = S[f].replace('const PNOW={', 'const PNOW={"' + esc(r['Titre']) + '":"' + esc(new) + '",', 1); touched.add(f); ok = True; break
            rep['applique' if ok else 'lieu_a_faire'].append(pid); continue
        # flèches : coordonnées de départ et d'arrivée relues dans le nouveau texte
        if cat == 'Flèche (mouvement)' and new:
            nums = re.findall(r'\((-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)\)', new); ok = False
            lab = re.match(r'Départ : (.*?) \(', new)
            for f in S:
                tt = '"' + esc(r['Titre']) + '"'; j0 = S[f].find(tt)
                if j0 < 0 or len(nums) < 2: continue
                b0 = S[f].rfind('\n', 0, j0) + 1; seg = S[f][b0:j0]
                m = re.search(r'\[(-?[\d.]+),(-?[\d.]+),"([^"]*)"(.*?)\],\[(-?[\d.]+),(-?[\d.]+)\]', seg)
                if not m: continue
                lb = lab.group(1) if lab else m.group(3)
                seg2 = seg[:m.start()] + f'[{nums[0][0]},{nums[0][1]},"{esc(lb)}"{m.group(4)}],[{nums[1][0]},{nums[1][1]}]' + seg[m.end():]
                S[f] = S[f][:b0] + seg2 + S[f][j0:]; touched.add(f); ok = True; break
            rep['applique' if ok else 'fleche_a_faire'].append(pid); continue
        # histoire des pays : entrée sans texte, repérée par son titre
        if not old and cat == 'Histoire du pays actuel':
            for f in S:
                q = '"' + esc(r['Titre']) + '",""'; j0 = S[f].find(q)
                if j0 >= 0:
                    t = S[f]
                    if new: t = t[:j0] + '"' + esc(p.get('titre') or r['Titre']) + '","' + esc(new) + '"' + t[j0 + len(q):]
                    if p.get('debut') is not None or p.get('fin') is not None:
                        t, _ = year_fix(t, j0, p.get('debut') if str(p.get('debut')) != r['Année début'] else None, p.get('fin') if str(p.get('fin')) != r['Année fin'] else None, cat)
                    S[f] = t; touched.add(f); rep['applique'].append(pid); break
            else: rep['texte_introuvable'].append(pid)
            continue
        if not hits and cat.startswith('Visite guidée') and new:
            tf = TOUR[d]; T = json.loads(S[tf]); done = False
            for tour in T:
                for st in tour.get('steps', []):
                    if ' '.join(x for x in [st.get('t', ''), st.get('x', '')] if x).strip() == old.strip():
                        st['x'] = new[len(st.get('t', '')):].lstrip(' :—-') if st.get('t') and new.startswith(st['t']) else new; done = True
            if done: S[tf] = json.dumps(T, ensure_ascii=False, indent=1); touched.add(tf); rep['applique'].append(pid)
            else: rep['texte_introuvable'].append(pid)
            continue
        if not hits and old.startswith('Sous domination / contrôle de'): rep['non_affiche'].append(pid); continue
        if not hits: rep['texte_introuvable'].append(pid); continue
        ok = True
        for f, i in hits:
            t = S[f]
            # titre et années : dans l'entrée qui précède le texte
            if p.get('titre') and p['titre'] != r['Titre'] and not cat.startswith(('Fiche', 'Pays actuel')):
                q = '"' + esc(r['Titre']) + '"'; j = t.rfind(q, max(0, i - 400), i)
                if j >= 0: t = t[:j] + '"' + esc(p['titre']) + '"' + t[j + len(q):]; i += len(esc(p['titre'])) - len(esc(r['Titre']))
                else: rep['titre_introuvable'].append(pid); ok = False
            if (p.get('debut') is not None and str(p['debut']) != r['Année début']) or (p.get('fin') is not None and str(p['fin']) != r['Année fin'] and cat == 'Histoire du pays actuel'):
                if cat in ('Événement (frise)', 'Histoire du pays actuel'):
                    tt = '"' + esc(p.get('titre') or r['Titre']) + '"'; j = t.rfind(tt, max(0, i - 400), i)
                    t2, done = year_fix(t, j, p.get('debut') if str(p.get('debut')) != r['Année début'] else None, p.get('fin'), cat) if j >= 0 else (t, False)
                    if done: i += len(t2) - len(t); t = t2
                    else: rep['annee_a_faire'].append(pid); ok = False
                else: rep['annee_a_faire'].append(pid); ok = False
            if p.get('fin') is not None and str(p['fin']) != r['Année fin'] and cat == 'Événement (frise)': rep['fin_a_faire'].append(pid)
            if new is not None and new != old:
                t = t[:i] + esc(new) + t[i + len(esc(old)):]
            S[f] = t; touched.add(f)
        rep['applique' if ok else 'partiel'].append(pid)
if not DRY:
    bk = 'bak_pre_audit'; os.makedirs(bk, exist_ok=True)
    for d, S in src.items():
        for f, t in S.items():
            if f in touched:
                b = os.path.join(bk, f); os.makedirs(os.path.dirname(b), exist_ok=True)
                if not os.path.exists(b): shutil.copy(f, b)
                open(f, 'w', encoding='utf-8').write(t)
json.dump(rep, open('corrections/rapport_application.json', 'w'), ensure_ascii=False, indent=1)
print({k: len(v) for k, v in rep.items()}, 'fichiers modifiés :', len(touched), '(simulation)' if DRY else '')
