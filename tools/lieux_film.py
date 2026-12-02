#!/usr/bin/env python3
"""Coordonnées des villes nommées dans le film « Le monde antique » (demande de l'utilisateur, décembre 2026 : « quand tu
mentionnes une ville, fais-la apparaître sur la carte »).

Lit les coordonnées sur la Wikipédia anglaise (API, prop=coordinates) et écrit antiquite/lieux.json :
  {"Ninive": [lon, lat, "https://en.wikipedia.org/wiki/Nineveh"], ...}
Le film n'affiche que les villes présentes dans ce fichier ; une ville sans coordonnées sur Wikipédia (ex. Akkad, jamais localisée)
n'est pas placée. Usage : python3 tools/lieux_film.py   (Python 3 seul). Depuis une session cloud, l'API répond parfois 429 :
le lancer alors depuis un codespace ou un ordinateur personnel et verser antiquite/lieux.json dans le dépôt.
"""
import json, os, sys, time, urllib.parse, urllib.request

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# nom affiché dans le film → titre de l'article de la Wikipédia anglaise
VILLES = {
 'Ninive': 'Nineveh', 'Babylone': 'Babylon', 'Uruk': 'Uruk', 'Ur': 'Ur', 'Assur': 'Assur', 'Lagash': 'Lagash', 'Kish': 'Kish (Sumer)',
 'Akkad': 'Akkad (city)', 'Suse': 'Susa', 'Persépolis': 'Persepolis', 'Hattusa': 'Hattusa', 'Ougarit': 'Ugarit', 'Byblos': 'Byblos',
 'Tyr': 'Tyre, Lebanon', 'Jérusalem': 'Jerusalem', 'Abydos': 'Abydos, Egypt', 'Memphis': 'Memphis, Egypt', 'Thèbes': 'Thebes, Egypt',
 'Alexandrie': 'Alexandria', 'Méroé': 'Meroë', 'Aksoum': 'Axum', 'Carthage': 'Carthage', 'Rome': 'Rome', 'Athènes': 'Athens',
 'Corinthe': 'Ancient Corinth', 'Mycènes': 'Mycenae', 'Cnossos': 'Knossos', 'Thessalonique': 'Thessaloniki',
 'Constantinople': 'Constantinople', 'Mohenjo-daro': 'Mohenjo-daro', 'Harappa': 'Harappa', 'Pataliputra': 'Pataliputra',
 'Anyang': 'Yinxu', 'Xianyang': 'Xianyang', "Chang'an": "Chang'an", 'Teotihuacan': 'Teotihuacan', 'Babylon': None,
}
UA = 'atlas-lieux-check/1.0 (verification ponctuelle de coordonnees, python urllib)'


def main():
    titres = sorted({t for t in VILLES.values() if t})
    q = {'action': 'query', 'format': 'json', 'prop': 'coordinates', 'colimit': 'max', 'coprimary': 'primary', 'redirects': '1', 'titles': '|'.join(titres)}
    for essai in range(3):
        try:
            rq = urllib.request.Request('https://en.wikipedia.org/w/api.php?' + urllib.parse.urlencode(q), headers={'User-Agent': UA})
            d = json.load(urllib.request.urlopen(rq, timeout=60))['query']; break
        except urllib.error.HTTPError as e:
            if e.code != 429 or essai == 2: sys.exit(f'API Wikipédia : erreur {e.code}. Rien n\'est écrit ; relancer plus tard ou depuis un autre réseau.')
            time.sleep(30 * (essai + 1))
    red = {x['from']: x['to'] for x in d.get('normalized', []) + d.get('redirects', [])}
    pages = {p['title']: p for p in d['pages'].values()}
    out, manque = {}, []
    for fr, en in VILLES.items():
        if not en: continue
        t = red.get(red.get(en, en), red.get(en, en)); c = (pages.get(t, {}).get('coordinates') or [None])[0]
        if c: out[fr] = [round(c['lon'], 3), round(c['lat'], 3), 'https://en.wikipedia.org/wiki/' + urllib.parse.quote(t.replace(' ', '_'))]
        else: manque.append(f'{fr} ({t})')
    json.dump(out, open(os.path.join(R, 'antiquite', 'lieux.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print(len(out), 'villes placées → antiquite/lieux.json')
    if manque: print('sans coordonnées sur Wikipédia (non placées) :', ', '.join(manque))


if __name__ == '__main__':
    main()
