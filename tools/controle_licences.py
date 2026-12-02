#!/usr/bin/env python3
"""Contrôle des licences des images des événements (décisions du 1er décembre 2026, section 4 : « avant main »).

Pour chaque fichier cité dans les six x_images.js, lit l'auteur et la licence sur Wikimedia Commons (API, extmetadata),
les compare à ce que l'atlas affiche (champs credit et lic), et signale :
  - LICENCE  : licence différente de celle affichée ;
  - NON-LIBRE: licence qui n'est ni Creative Commons (hors NC/ND), ni domaine public, ni CC0, ni GFDL, ni Art libre
               (l'image doit alors être retirée) ;
  - AUTEUR   : auteur absent du crédit affiché ;
  - ABSENT   : fichier introuvable sur Commons.

Usage (Python 3, aucune bibliothèque à installer) :
  python3 tools/controle_licences.py            → refonte/licences/rapport.csv et résumé à l'écran
Depuis une session cloud, l'API répond parfois 429 (adresse partagée limitée par Wikimedia) : lancer alors le script sur un
ordinateur personnel et verser refonte/licences/rapport.csv dans le dépôt. Le script n'écrit rien d'autre.
"""
import csv, html, json, os, re, sys, time, urllib.parse, urllib.request

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CARTES = [('Afrique', 'src'), ('Amérique du Nord', 'amnord'), ('Amérique du Sud', 'amsud'), ('Asie', 'asie'), ('Europe', 'europe'), ('Océanie', 'oceanie')]
API = 'https://commons.wikimedia.org/w/api.php'
UA = 'atlas-licence-check/1.0 (controle ponctuel des licences, python urllib)'


def fichiers():
    F = {}
    for nom, d in CARTES:
        t = open(os.path.join(R, d, 'x_images.js'), encoding='utf-8').read()
        for k, v in json.loads(re.search(r'=\s*(\{.*\})\s*;?\s*$', t, re.S).group(1)).items():
            f = urllib.parse.unquote(re.search(r'FilePath/([^?]+)', v['src']).group(1)).replace('_', ' ')
            F.setdefault(f, []).append((nom, d, k, v.get('credit', ''), v.get('lic', '')))
    return F


def commons(noms):
    out = {}
    for i in range(0, len(noms), 50):
        q = {'action': 'query', 'format': 'json', 'formatversion': '2', 'prop': 'imageinfo', 'iiprop': 'extmetadata',
             'iiextmetadatafilter': 'LicenseShortName|Artist|Credit|UsageTerms|Restrictions',
             'titles': '|'.join('File:' + n for n in noms[i:i + 50])}
        for essai in range(3):
            try:
                rq = urllib.request.Request(API + '?' + urllib.parse.urlencode(q), headers={'User-Agent': UA})
                d = json.load(urllib.request.urlopen(rq, timeout=60)); break
            except urllib.error.HTTPError as e:
                if e.code != 429 or essai == 2: sys.exit(f'API Commons : erreur {e.code}. Rien n\'est supposé ; relancer plus tard ou depuis un autre réseau.')
                time.sleep(30 * (essai + 1))
        norm = {x['to']: x['from'] for x in d['query'].get('normalized', [])}
        for p in d['query']['pages']:
            t = norm.get(p['title'], p['title'])[5:]
            if p.get('missing') or 'imageinfo' not in p: out[t] = None; continue
            m = p['imageinfo'][0].get('extmetadata', {})
            out[t] = {k: m.get(k, {}).get('value', '') for k in ('LicenseShortName', 'Artist', 'Credit', 'UsageTerms', 'Restrictions')}
        time.sleep(1)
    return out


texte = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s or ''))).strip()
cle = lambda s: re.sub(r'[^a-z0-9]', '', texte(s).lower().replace('public domain', 'pd').replace('domaine public', 'pd'))


def libre(lic):
    l = lic.lower()
    if re.search(r'\b(nc|nd)\b|non-?commercial|no ?deriv|fair use', l): return False
    return bool(re.search(r'cc[ -]?by|cc[ -]?sa|cc[ -]?0|cc0|public domain|domaine public|^pd|gfdl|free art|art libre|attribution|copyrighted free use', l))


def main():
    F = fichiers(); C = commons(sorted(F))
    os.makedirs(os.path.join(R, 'refonte', 'licences'), exist_ok=True)
    sortie = os.path.join(R, 'refonte', 'licences', 'rapport.csv'); n = {}
    with open(sortie, 'w', newline='', encoding='utf-8-sig') as fh:
        w = csv.writer(fh, delimiter=';')
        w.writerow(['verdict', 'carte', 'événement', 'fichier', 'licence affichée', 'licence Commons', 'auteur affiché', 'auteur Commons', 'restrictions'])
        for f, usages in sorted(F.items()):
            m = C.get(f)
            for carte, d, k, cred, lic in usages:
                if m is None: v = ['ABSENT']
                else:
                    v = []
                    if not libre(m['LicenseShortName']): v.append('NON-LIBRE')
                    if cle(m['LicenseShortName']) != cle(lic): v.append('LICENCE')
                    a = texte(m['Artist'])
                    if a and cle(a)[:12] not in cle(cred): v.append('AUTEUR')
                    v = v or ['OK']
                for x in v: n[x] = n.get(x, 0) + 1
                w.writerow([' '.join(v), carte, k, f, lic, m and m['LicenseShortName'], cred, m and texte(m['Artist']), m and texte(m['Restrictions'])])
    print(f'{len(F)} fichiers, {sum(len(u) for u in F.values())} usages →', sortie)
    print(' ; '.join(f'{k} : {v}' for k, v in sorted(n.items())))


if __name__ == '__main__':
    main()
