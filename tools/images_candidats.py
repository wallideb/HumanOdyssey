#!/usr/bin/env python3
"""Images candidates pour les tournants du film « Le monde antique » et les étapes de l'accueil (demande de l'utilisateur,
décembre 2026 : images Wikimedia Commons ; pour l'accueil, sites fossiles et traces d'Homo sapiens et de ses prédécesseurs).

Pour chaque tournant / étape : un ou plusieurs articles de la Wikipédia anglaise (sources du texte, ou article du sujet exact).
Le script relève l'image principale de chaque article puis quelques autres images de l'article, et ne garde que celles qui sont
hébergées sur Wikimedia Commons sous licence libre (les images « fair use » de Wikipédia sont écartées). Il n'intègre rien.

Sorties (rien d'autre n'est modifié) :
  refonte/images/candidats.md    page à relire (vignettes, auteur, licence) : s'affiche telle quelle sur GitHub
  refonte/images/candidats.json  mêmes données, pour l'intégration
  refonte/images/choix.json      choix par défaut (1er candidat) : à corriger (numéro du candidat, ou null pour aucune image)
Usage : python3 tools/images_candidats.py   (Python 3 seul ; depuis un codespace : l'API Wikimedia bloque souvent la session cloud)
"""
import html, json, os, re, sys, time, urllib.parse, urllib.request

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = 'atlas-images-candidats/1.0 (selection ponctuelle d\'images libres, python urllib)'
PAR_SUJET = 3   # candidats gardés par tournant / étape

# clé (titre du tournant, ou « accueil:<n° d'étape> ») → articles de la Wikipédia anglaise, du plus précis au plus général
SUJETS = {
 # film : tournants (antiquite/film_data.py, 8e champ des plans)
 "Naissance de l'écriture": ['Proto-cuneiform', 'Kish tablet', 'Uruk period'],
 "Unification de l'Égypte": ['Narmer Palette', 'Narmer'],
 "Villes planifiées de l'Indus": ['Mohenjo-daro', 'Harappa'],
 "Akkad, souvent présenté comme le premier empire": ['Bronze head of an Akkadian ruler', 'Akkadian Empire', 'Sargon of Akkad'],
 "Fin de la phase urbaine de l'Indus": ['Late Harappan', 'Indus Valley Civilisation'],
 "Sac de Babylone": ['Mursili I', 'First Babylonian Empire', 'Babylon'],
 "Un système international": ['Amarna letters', 'Amarna Period'],
 "Écriture chinoise": ['Oracle bone', 'Oracle bone script'],
 "Crise de la fin de l'âge du bronze": ['Late Bronze Age collapse', 'Sea Peoples'],
 "Alphabet phénicien": ['Ahiram sarcophagus', 'Phoenician alphabet'],
 "Conquête Zhou": ['Battle of Muye', 'Western Zhou', 'Li gui'],
 "Chute de Ninive": ['Battle of Nineveh (612 BC)', 'Nineveh'],
 "Le plus grand empire de son temps": ['Behistun Inscription', 'Achaemenid Empire', 'Darius the Great'],
 "Des traditions de pensée en Grèce, en Inde et en Chine": ['Axial Age', 'Confucius'],
 "Fin de l'empire perse": ['Alexander Mosaic', 'Battle of Gaugamela', 'Persepolis'],
 "Premier empire à couvrir l'essentiel du sous-continent": ['Lion Capital of Ashoka', 'Edicts of Ashoka', 'Maurya Empire'],
 "Unification de la Chine": ['Terracotta Army', 'Qin Shi Huang'],
 "Destruction de Carthage": ['Third Punic War', 'Carthage'],
 "L'Égypte devient romaine": ['Battle of Actium', 'Cleopatra'],
 "L'Eurasie reliée d'un bout à l'autre": ['Silk Road', 'Silk Road transmission of Buddhism'],
 "Chute des Han": ['Yellow Turban Rebellion', 'End of the Han dynasty'],
 "Les empires changent de dieux": ['Ezana Stone', 'Edict of Thessalonica', 'Constantine the Great'],
 "Partage de l'Empire romain": ['Missorium of Theodosius I', 'Theodosius I'],
 "Fin de l'Empire romain d'Occident": ['Romulus Augustulus', 'Fall of the Western Roman Empire'],
 # accueil : étapes (accueil/donnees.js), sites fossiles et traces
 'accueil:0': ['LD 350-1', 'Ledi-Geraru'],
 'accueil:1': ['Dmanisi hominins', 'Dmanisi'],
 'accueil:2': ['Jebel Irhoud', 'Omo remains'],
 'accueil:3': ['Skhul and Qafzeh hominins', 'Qafzeh'],
 'accueil:4': ['Recent African origin of modern humans', 'Early human migrations'],
 'accueil:5': ['Madjedbebe', 'Arnhem Land'],
 'accueil:6': ['Bacho Kiro Cave', 'Bacho Kiro'],
 'accueil:7': ['Tianyuan man', 'Zhoukoudian'],
 'accueil:8': ['Yana Rhinoceros Horn Site', 'Yana River'],
 'accueil:9': ['White Sands footprints', 'White Sands National Park'],
 'accueil:10': ['Monte Verde'],
 'accueil:11': ['Lapita culture', 'Lapita pottery'],
 'accueil:12': ['History of Madagascar', 'Austronesian peoples'],
 'accueil:13': ['Wairau Bar', 'History of New Zealand'],
 # accueil : étapes ajoutées le 3 décembre 2026 (clé = titre de l'étape) ; à lancer avec --nouveaux
 "accueil:Les premiers outils de pierre": ['Lomekwi', 'Oldowan'],
 "accueil:La maîtrise du feu": ['Wonderwerk Cave', 'Control of fire by early humans'],
 "accueil:Des signes et des parures": ['Blombos Cave', 'Behavioral modernity'],
 "accueil:Rencontres avec d'autres humains": ['Neanderthal', 'Denisovan', 'Interbreeding between archaic and modern humans'],
 "accueil:Le chien, compagnon avant l'agriculture": ['Domestication of the dog', 'Bonn–Oberkassel dog'],
 "accueil:L'agriculture": ['Neolithic Revolution', 'Göbekli Tepe', 'Fertile Crescent'],
 "accueil:Le bétail": ['Aurochs', 'Domestication of cattle', 'Cattle'],
 "accueil:Le chat, gardien des greniers": ['Shillourokambos', 'Domestication of the cat', 'African wildcat'],
 "accueil:Le cheval, domestiqué deux fois": ["Przewalski's horse", 'Horse', 'Sintashta culture'],
}
LIBRE = re.compile(r'cc[ -]?by|cc[ -]?sa|cc0|public domain|^pd|gfdl|free art|copyrighted free use|attribution', re.I)
NONLIBRE = re.compile(r'\b(nc|nd)\b|non-?commercial|no ?deriv|fair use', re.I)
BRUIT = re.compile(r'(icon|logo|flag|symbol|commons-logo|wiki|edit-|question|ambox|padlock|locator|location map|map\b|_map|carte|\.svg$)', re.I)


def api(url, q):
    for essai in range(3):
        try:
            rq = urllib.request.Request(url + '?' + urllib.parse.urlencode(q), headers={'User-Agent': UA})
            return json.load(urllib.request.urlopen(rq, timeout=60))
        except urllib.error.HTTPError as e:
            if e.code != 429 or essai == 2: sys.exit(f'API Wikimedia : erreur {e.code}. Rien n\'est écrit ; relancer plus tard ou depuis un autre réseau.')
            time.sleep(30 * (essai + 1))


def fichiers_article(titre):
    d = api('https://en.wikipedia.org/w/api.php', {'action': 'query', 'format': 'json', 'formatversion': '2', 'redirects': '1', 'titles': titre,
                                                     'prop': 'pageimages|images', 'piprop': 'name', 'imlimit': '40'})
    p = (d.get('query', {}).get('pages') or [{}])[0]
    princ = p.get('pageimage'); autres = [i['title'][5:] for i in p.get('images', [])]
    L = ([princ.replace('_', ' ')] if princ else []) + [f for f in autres if not BRUIT.search(f) and re.search(r'\.(jpe?g|png|tiff?)$', f, re.I)]
    return list(dict.fromkeys(L))[:8], p.get('title', titre)


def infos_commons(noms):
    if not noms: return {}
    d = api('https://commons.wikimedia.org/w/api.php', {'action': 'query', 'format': 'json', 'formatversion': '2', 'titles': '|'.join('File:' + n for n in noms),
                                                         'prop': 'imageinfo', 'iiprop': 'url|extmetadata|size', 'iiurlwidth': '320',
                                                         'iiextmetadatafilter': 'LicenseShortName|Artist|ImageDescription|ObjectName'})
    norm = {x['to']: x['from'] for x in d['query'].get('normalized', [])}; out = {}
    for p in d['query']['pages']:
        if p.get('missing') or 'imageinfo' not in p: continue          # absent de Commons : image locale de Wikipédia (souvent non libre)
        ii = p['imageinfo'][0]; m = ii.get('extmetadata', {}); v = lambda k: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', m.get(k, {}).get('value', '')))).strip()
        lic = v('LicenseShortName')
        if not lic or NONLIBRE.search(lic) or not LIBRE.search(lic): continue
        if ii.get('width', 0) < 500: continue
        nom = norm.get(p['title'], p['title'])[5:]
        out[nom] = {'fichier': nom, 'src': 'https://commons.wikimedia.org/wiki/Special:FilePath/' + urllib.parse.quote(nom.replace(' ', '_')) + '?width=960',
                    'page': ii.get('descriptionurl', ''), 'vignette': ii.get('thumburl', ''), 'credit': v('Artist')[:120] or 'Auteur inconnu', 'lic': lic,
                    'alt': (v('ObjectName') or v('ImageDescription'))[:160], 'taille': f"{ii.get('width')}×{ii.get('height')}"}
    return out


def main():
    nouveaux = '--nouveaux' in sys.argv   # seulement les étapes ajoutées (clé non numérique) ; fichiers suffixés -nouveaux
    C = {}
    for cle, articles in SUJETS.items():
        if nouveaux and not (cle.startswith('accueil:') and not cle[8:].isdigit()): continue
        if '--seul' in sys.argv and sys.argv[sys.argv.index('--seul') + 1].lower() not in cle.lower(): continue   # ex. --seul cheval
        cands = []
        for a in articles:
            noms, t = fichiers_article(a); I = infos_commons(noms)
            for n in noms:
                if n in I and all(c['fichier'] != n for c in cands): cands.append({**I[n], 'article': 'https://en.wikipedia.org/wiki/' + urllib.parse.quote(t.replace(' ', '_'))})
            if len(cands) >= PAR_SUJET: break
            time.sleep(.5)
        C[cle] = cands[:PAR_SUJET]; print(f'{cle[:60]:60s} {len(C[cle])} candidat(s)')
    d = os.path.join(R, 'refonte', 'images'); os.makedirs(d, exist_ok=True)
    suf = ('-nouveaux' if nouveaux else '') + ('-' + sys.argv[sys.argv.index('--seul') + 1].lower() if '--seul' in sys.argv else '')
    json.dump(C, open(os.path.join(d, 'candidats' + suf + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    choix = os.path.join(d, 'choix' + suf + '.json')
    if not os.path.exists(choix): json.dump({k: (1 if v else None) for k, v in C.items()}, open(choix, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    md = ['# Images candidates (film « Le monde antique » et accueil)', '',
          'Licences libres de Wikimedia Commons seulement. Pour chaque sujet, le choix par défaut est le candidat 1 : indiquez dans',
          '`refonte/images/choix.json` le numéro retenu, ou `null` pour ne pas mettre d\'image. Rien n\'est intégré avant votre choix.', '']
    for cle, cands in C.items():
        md.append(f'## {cle.replace("accueil:", "Accueil, étape ")}')
        if not cands: md += ['Aucune image libre trouvée.', '']; continue
        md.append('| ' + ' | '.join(f'{i + 1}' for i in range(len(cands))) + ' |'); md.append('|' + '---|' * len(cands))
        md.append('| ' + ' | '.join(f'<img src="{c["vignette"]}" width="220">' for c in cands) + ' |')
        md.append('| ' + ' | '.join(f'[{html.escape(c["fichier"][:40])}]({c["page"]})<br>{html.escape(c["credit"][:60])}<br>**{c["lic"]}** · {c["taille"]}' for c in cands) + ' |'); md.append('')
    open(os.path.join(d, 'candidats' + suf + '.md'), 'w', encoding='utf-8').write('\n'.join(md))
    print(f'→ refonte/images/candidats{suf}.md, candidats{suf}.json, choix{suf}.json')


if __name__ == '__main__':
    main()
