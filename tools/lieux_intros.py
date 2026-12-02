#!/usr/bin/env python3
"""Lieux cités dans les films « Avant l'an 1000 » des six cartes mais sans repère (relecture de décembre 2026, demande de
l'utilisateur : « quelques villes / lieux manquants alors que cités »). Liste établie à la main scène par scène (pas de
rapprochement automatique : « Vladimir », « Léon III » ou « détroit » donnaient de faux lieux).

Coordonnées lues sur la Wikipédia anglaise (API, prop=coordinates, coordonnée principale) ; écrit, pour chaque carte,
<dossier de données>/d14_intro_lieux.js :  var INTRO_PLUS={<indice de scène>:[[nom, lon, lat], ...]};
Le moteur charge tout fichier dNN_*.js (NN >= 14) et ajoute ces repères à la scène. Un lieu sans coordonnées sur Wikipédia
n'est pas placé (il est listé à l'écran).
Usage : python3 tools/lieux_intros.py   (Python 3 seul ; depuis un codespace si l'API répond 429 dans la session cloud).
"""
import json, os, sys, time, urllib.parse, urllib.request

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# carte : (dossier de données, {scène: [(nom affiché, article de la Wikipédia anglaise)]})
LIEUX = {
 'asie': ('asie', {0: [('Indus (Mohenjo-daro)', None)], 3: [('Nalanda', 'Nalanda')], 6: [('Qadisiyya', 'Battle of al-Qadisiyyah'), ('Nahavand', 'Nahavand')],
          10: [("Chang'an", "Chang'an")]}),
 'afrique': ('src', {0: [('Lomekwi', 'Lomekwi')], 2: [('Gizeh', 'Giza pyramid complex')], 7: [('Timgad', 'Timgad'), ('Volubilis', 'Volubilis')],
          10: [('Tahert', 'Tahert'), ('Carthage', 'Carthage')], 11: [('Tahert', 'Tahert'), ('Aoudaghost', 'Awdaghust'), ('Tadmekka', 'Tadmekka'), ('Manda', 'Manda Island'), ('Kilwa', 'Kilwa Kisiwani')],
          12: [('Mapungubwe', 'Mapungubwe'), ('Aksoum', 'Axum')]}),
 'europe': ('europe/data', {1: [('Cnossos', 'Knossos'), ('Franchthi', 'Franchthi Cave')], 3: [('Tarente', 'Taranto'), ('Cyrène', 'Cyrene, Libya'), ('Utique', 'Utica, Tunisia')],
          4: [('Zama', 'Battle of Zama'), ('Ilipa', 'Battle of Ilipa')], 8: [('Séville', 'Seville'), ('Grenade', 'Granada')], 10: [('Lindisfarne', 'Lindisfarne')]}),
 'amnord': ('amnord/data', {3: [('Paisley Caves', 'Paisley Caves'), ("Cooper's Ferry", "Cooper's Ferry")], 5: [('Jaketown', 'Jaketown Site')],
          6: [('Grave Creek (Moundsville)', 'Moundsville, West Virginia')], 7: [('Newark Earthworks', 'Newark Earthworks'), ('Crystal River', 'Crystal River Archaeological State Park')],
          8: [('Tres Zapotes', 'Tres Zapotes')], 9: [('Tikal', 'Tikal')], 10: [('Toniná', 'Toniná'), ('Teotihuacan', 'Teotihuacan')], 12: [('Hvalsey', 'Hvalsey Church')]}),
 'amsud': ('amsud/data', {3: [('Lima', 'Lima')], 8: [('Ayacucho', 'Ayacucho'), ('Moquegua', 'Moquegua'), ('Cusco', 'Cusco')], 10: [('Trujillo', 'Trujillo, Peru'), ('Moquegua', 'Moquegua')]}),
 'oceanie': ('oceanie/data', {0: [('Mungo', 'Lake Mungo'), ('Timor', 'Timor'), ('Sulawesi', 'Sulawesi')], 4: [('Teouma', 'Teouma'), ('Nenumbo', 'Nenumbo')], 6: [('Pohnpei', 'Pohnpei')]}),
}
UA = 'atlas-lieux-check/1.0 (verification ponctuelle de coordonnees, python urllib)'


def coords(titres):
    out = {}
    for i in range(0, len(titres), 40):
        q = {'action': 'query', 'format': 'json', 'prop': 'coordinates', 'colimit': 'max', 'coprimary': 'primary', 'redirects': '1', 'titles': '|'.join(titres[i:i + 40])}
        for essai in range(3):
            try:
                rq = urllib.request.Request('https://en.wikipedia.org/w/api.php?' + urllib.parse.urlencode(q), headers={'User-Agent': UA})
                d = json.load(urllib.request.urlopen(rq, timeout=60))['query']; break
            except urllib.error.HTTPError as e:
                if e.code != 429 or essai == 2: sys.exit(f'API Wikipédia : erreur {e.code}. Rien n\'est écrit.')
                time.sleep(30 * (essai + 1))
        red = {x['from']: x['to'] for x in d.get('normalized', []) + d.get('redirects', [])}
        pages = {p['title']: p for p in d['pages'].values()}
        for t in titres[i:i + 40]:
            u = red.get(red.get(t, t), red.get(t, t)); c = (pages.get(u, {}).get('coordinates') or [None])[0]
            if c: out[t] = (round(c['lon'], 3), round(c['lat'], 3))
        time.sleep(1)
    return out


def main():
    C = coords(sorted({t for _, sc in LIEUX.values() for L in sc.values() for _, t in L if t}))
    manque = []
    for carte, (dos, sc) in LIEUX.items():
        plus = {}
        for i, L in sc.items():
            for nom, t in L:
                if t and t in C: plus.setdefault(i, []).append([nom, *C[t]])
                elif t: manque.append(f'{carte} / scène {i} : {nom} ({t})')
        f = os.path.join(R, dos, 'd14_intro_lieux.js')
        open(f, 'w', encoding='utf-8').write('/* Lieux cités dans le film « Avant l\'an 1000 » et ajoutés comme repères (tools/lieux_intros.py ;\n'
                                             '   coordonnées : Wikipédia anglaise). */\nvar INTRO_PLUS=' + json.dumps(plus, ensure_ascii=False) + ';\n')
        print(carte, sum(len(v) for v in plus.values()), 'lieux →', os.path.relpath(f, R))
    if manque: print('sans coordonnées sur Wikipédia (non placés) :\n  ' + '\n  '.join(manque))


if __name__ == '__main__':
    main()
