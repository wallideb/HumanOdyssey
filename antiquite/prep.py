"""Prépare les tracés Cliopatria pour le film : sélection −3400 → 476, bornes vérifiées, noms français, dédoublonnage."""
import json, collections
from names import N, FAM
d = json.load(open('dl/geo/cliopatria_polities_only_v021.geojson'))
# Bornes d'affichage alignées sur les dates vérifiées (synthèse critique du 19/11/2026) ; None = garder Cliopatria
OVR = {'Akkadian Empire': (-2334, -2154), 'Indus Valley Civilization': (-2600, -1900), 'Shang Dynasty': (None, -1047), 'Zhou Dynasty': (None, -771), 'Han Dynasty': (None, 220), 'Olmec Civilization': (None, -400), 'Carthage': (None, -146), 'Western Roman Empire': (None, 476), 'Early Dynastic Period of Egypt': (-3100, -2687), 'Old Kingdom of Egypt': (-2686, -2181), 'Teotihuacan': (-100, None), 'Ptolemaic Kingdom': (-323, -30), 'Ankhwennefer': (-206, -186), 'Atropatene': (-323, None), 'Hyksos': (-1650, -1530), 'Judea': (None, -37), 'Kingdom of Judah': (-930, -586), 'Roman Kingdom': (-753, -509), 'Trưng sisters': (40, 43), 'Twenty-second Dynasty of Egypt': (-943, -746), 'Western Satraps': (None, 405), 'Xin Dynasty': (9, 23), 'Huns': (None, 454), 'New Kingdom of Egypt': (-1570, -1069), 'Twenty-sixth Dynasty of Egypt': (-664, -525), 'Gallic Empire': (260, 274), 'Assyrian Egypt': (-671, -655), 'Chámpa': (192, None), 'Cimmerian Bosporus': (-438, None), 'Kushan Empire': (240, 270), 'Illyrian Kingdom': (-260, -168), 'Kalinga': (None, -261), 'Kingdom of Armenia': (None, 428), 'Kingdom of Bithynia': (-330, -74), 'Kingdom of Cappadocia': (-320, 17), 'Kingdom of Israel': (-930, -722), 'Kingdom of Pontus': (None, -63), 'Liu Song Dynasty': (420, None), 'Minaeans': (-650, 100), 'Minoan civilization': (-2000, None), 'Minyue': (-306, -110), 'Palmyrene Empire': (None, 272), 'Parthian Empire': (-247, 224), 'Ripuarian Franks': (250, None), 'Sasanian Empire': (224, None), 'Tarumanagara': (358, None), 'Thracian Kingdom': (None, 46), 'Twenty-third Dynasty of Egypt': (-845, -730), 'Xu': (None, -512), 'Achaemenid Empire': (None, -330), 'Alodia': (400, None), 'Cao': (None, -487), 'Cao Cao': (None, 220), 'Chen': (None, -479), 'Eastern Wu': (222, 280), 'First Sealand Dynasty': (-1720, -1475), 'Former Zhao': (304, 329), 'Gojoseon': (None, -108), 'Greek City-States': (None, -146), 'Gutian Dynasty': (-2150, -2050), 'Han': (None, -230), 'Hittites': (None, -1180), 'Indo-Greeks': (-180, 10), 'Janapada of Kāśī': (None, -460), 'Kidarites': (390, 467), 'Kingdom of Alamannia': (260, None), 'Kingdom of Kush': (-800, 350), 'Kingdom of Sophene': (None, -94), 'Kingdom of Urartu': (None, -590), 'Later Zhao': (319, 351), 'Magadha - Shaishunaga dynasty': (-413, -345), 'Mahameghavahana Dynasty': (None, -1), 'Maurya Empire': (-321, -185), 'Nabataeans': (None, 106), 'Nanyue': (-203, None), 'Neo-Babylonian Empire': (-626, -539), 'Neo-Hittite states': (-1180, -700), 'Odrysian Kingdom': (None, -342), 'Peloponnesian League': (None, -366), 'Pyu City-States': (-200, None), 'Qi': (None, -221), 'Roman Republic': (-509, None), 'Seleucid Empire': (-312, -63), 'Shunga Empire': (-185, -73), 'Sixteenth Dynasty of Egypt': (-1630, -1540), 'Tabal Kingdom': (None, -713), 'Wei': (None, -225), 'Western Jin': (None, 420), 'Western Liang': (400, 421), 'Western Qin': (385, 431), 'Wu': (None, -473), 'Xia': (407, 431), 'Yan': (None, -222), 'Zheng': (None, -375), 'Qin Dynasty': (-221, -206)}
# Relecture par Wikipédia du 01/12/2026 (refonte/relecture2/sorties/film.jsonl) : bornes lues sur les fiches des entités
OVR.update({'Alodia': (350, None), 'Atropatene': (-323, 226), 'First Sealand Dynasty': (-1732, -1475), 'Minaeans': (-625, 100),
            'Mahameghavahana Dynasty': (None, 300), 'Odrysian Kingdom': (-480, -342), 'Anurādhapura': (-437, None),
            'Athenian Coalition': (None, -261), 'Kingdom of Adiabene': (-164, 379), 'Kingdom of Gordyene': (-189, None),
            'Makuria': (400, None), 'Mayan City-States': (-400, None), 'Nobatia': (400, None), 'Southern Xiongnu': (48, 216),
            'Teng': (None, -414), 'Tuyuhun': (284, None), 'White Huns': (440, None), 'Wusun': (-162, 436), 'Xianbei': (None, 235)})
# L'ancienne borne (240, 270) commençait après la fin des tracés (43-237) : l'Empire kouchan n'était plus dessiné du tout.
# Fiche anglaise lue le 01/12/2026 : vers 30 à vers 375, scission en 225 ; les tracés d'après 237 sont ceux des Kouchans orientaux et occidentaux.
OVR['Kushan Empire'] = (30, None)
# Décision de l'utilisateur (01/12/2026) : garder le tracé du Protectorat des Régions de l'Ouest et l'arrêter en 439 (fiche anglaise).
OVR['Protectorate of the Western Regions'] = (None, 439)
rows = []; seen = set(); miss = set()
for f in d['features']:
    p = f['properties']; n = p['Name']
    if n.startswith('(') or p['FromYear'] > 476: continue
    if n not in N: miss.add(n); continue
    k = (n, p['FromYear'], p['ToYear'])
    if k in seen: continue
    seen.add(k); rows.append([n, p['FromYear'], min(p['ToYear'], 476), p.get('Wikipedia') or '', p.get('Area') or 0, f['geometry']])
print('manquants', miss)
by = collections.defaultdict(list)
for r in rows: by[r[0]].append(r)
for n, (a, b) in OVR.items():
    L = sorted(by[n], key=lambda r: r[1])
    if a is not None:
        L = [r for r in L if r[2] >= a]
        if not L: print('borne de début après la fin des tracés :', n, a); by[n] = []; continue
        L[0][1] = a
        for r in L: r[1] = max(r[1], a)
    if b is not None:
        L = [r for r in L if r[1] <= b]
        if not L: print('borne de fin avant le début des tracés :', n, b); by[n] = []; continue
        L[-1][2] = b
        for r in L: r[2] = min(r[2], b)
    by[n] = L
rows = [r for n in by for r in by[n] if r[1] <= r[2]]
rows.sort(key=lambda r: (r[1], r[0]))
ents = sorted({r[0] for r in rows}); ei = {n: i for i, n in enumerate(ents)}
feats = [{'type':'Feature','properties':{'i':i},'geometry':r[5]} for i, r in enumerate(rows)]
json.dump({'type':'FeatureCollection','features':feats}, open('build/rows.geojson','w'))
meta = {'ents':[[N[n][0], N[n][1], max(r[3] for r in by[n])] for n in ents],
        'rows':[[ei[r[0]], r[1], r[2], round(r[4] / 1000)] for r in rows], 'fam':FAM}
json.dump(meta, open('build/meta.json','w'), ensure_ascii=False, separators=(',',':'))
print(len(ents), 'entités', len(rows), 'tracés')
