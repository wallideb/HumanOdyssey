#!/usr/bin/env python3
"""Images des scènes des résumés « avant l'an 1000 » (vue monde) : une image Wikimedia Commons par scène, à relire.

Pour chaque scène (monde/donnees/<carte>/film.json) : d'abord la recherche Commons de monde/donnees/images_requetes.json (objet ou
site de l'époque, premiers résultats JPEG), puis les articles de ses sources (« e:Titre » = Wikipédia anglaise, « w:Titre » =
française) sont lus dans l'ordre ; l'image principale de l'article (balise og:image) puis celles de ses figures : la première est gardée si elle est hébergée sur Commons,
est une photographie (JPEG : les cartes, drapeaux et schémas sont en PNG, GIF ou SVG) sans « map », « flag »… dans son nom (le globe montre déjà les territoires) et porte une licence libre lisible sur la page du
fichier (auteur et licence relevés sur cette page). Pages HTML seulement : l'API Wikimedia refuse les sessions cloud.

Sorties : monde/donnees/<carte>/images.json {rang de la scène: {src, page, credit, lic, alt, article}} (choix par défaut, à corriger
à la main : supprimer une entrée retire l'image) et monde/donnees/images_resumes.md (page de relecture, vignettes).
Une requête vide ("") dans images_requetes.json laisse la scène sans image ; un crédit illisible se corrige à la main.
Usage : python3 monde/outils/images_resumes.py [cartes…]   (une requête toutes les trois secondes ; une entrée déjà présente est gardée)"""
import html, json, os, re, sys, time, urllib.parse, urllib.request

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = 'atlas-images-resumes/1.0 (selection ponctuelle d\'images libres, python urllib)'
CARTES = sys.argv[1:] or ['europe', 'afrique', 'asie', 'amnord', 'amsud', 'oceanie']
# cartes, drapeaux, et vues des villes d'aujourd'hui (une source « ville » sert au lieu, pas à l'époque)
EXCLU = re.compile(r'(map|carte|karte|location|locator|extent|territor|flag|drapeau|\.svg$|aerea|aerial|skyline|panorama|view|vue_|blick|night|street|montage|(?<!\d)(19[5-9]|20[0-2])\d(?!\d))', re.I)

def lire(url):
    time.sleep(3)
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=30) as r: return r.read().decode('utf-8', 'replace')
    except Exception as e:
        print('  échec', url, e); return ''

texte = lambda h: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'<style.*?</style>', '', h, flags=re.S)))).strip()   # sans les styles intégrés des modèles Commons

def fichiers(article):   # images Commons de l'article : l'image principale (og:image), puis celles des figures, dans l'ordre
    lg, t = ('fr', article[2:]) if article[:2] in ('w:', 'f:') else ('en', article[2:] if article.startswith('e:') else article)   # w: Wikipédia (fr), e: anglaise
    h = lire('https://%s.wikipedia.org/wiki/%s' % (lg, urllib.parse.quote(t.replace(' ', '_'))))
    L = re.findall(r'<meta property="og:image" content="([^"]+)"', h) + re.findall(r'<img[^>]+src="(//upload\.wikimedia\.org/wikipedia/commons/[^"]+)"', h)
    o = []
    for u in L:
        u = html.unescape(u).split('?')[0]
        f = urllib.parse.unquote(u.split('/thumb/')[1].split('/')[2] if '/thumb/' in u else u.split('/')[-1])
        if '/wikipedia/commons/' in u and re.search(r'\.jpe?g$', f, re.I) and not EXCLU.search(f) and f not in o: o.append(f)
    return o[:4]

CARTE_SEULE = re.compile(r'(map|carte|karte|locator|flag|drapeau)', re.I)
def recherche(q):   # recherche Commons (page HTML), fichiers JPEG dans l'ordre des résultats
    h = lire('https://commons.wikimedia.org/w/index.php?search=%s&ns6=1&fulltext=1' % urllib.parse.quote(q)); o = []
    for f in re.findall(r'href="/wiki/File:([^"]+?\.jpe?g)"', h, re.I):
        f = urllib.parse.unquote(html.unescape(f)).replace('_', ' ')
        if not CARTE_SEULE.search(f) and f not in o: o.append(f)
    return o[:4]

def image(article):
    for f in fichiers(article):
        im = verifier(f, article)
        if im: return im

def verifier(f, article):
    page = 'https://commons.wikimedia.org/wiki/File:' + urllib.parse.quote(f.replace(' ', '_'))
    p = lire(page)
    lic = re.search(r'class="licensetpl(?:_|&#95;)short"[^>]*>(.*?)</span>', p, re.S)
    if not lic: return None   # licence non lisible : image écartée
    aut = re.search(r'id="fileinfotpl(?:_|&#95;)aut"[^>]*>.*?</td>\s*<td[^>]*>(.*?)</td>', p, re.S)
    credit = texte(aut.group(1)) if aut else ''
    credit = re.sub(r'\s*(Talk|Contributions|Other versions).*$', '', credit)[:120] or 'auteur : voir la page du fichier'
    return {'src': 'https://commons.wikimedia.org/wiki/Special:FilePath/%s?width=960' % urllib.parse.quote(f.replace(' ', '_')), 'page': page,
            'credit': credit, 'lic': texte(lic.group(1)), 'article': article}

REQ = json.load(open(ICI + '/donnees/images_requetes.json', encoding='utf-8'))
md = ['# Images des scènes des résumés (à relire)', '',
      'Choix par défaut : image principale du premier article source qui en a une libre. Pour retirer une image, supprimer son entrée',
      'dans `monde/donnees/<carte>/images.json` ; pour la changer, remplacer `src`, `page`, `credit`, `lic`.', '']
for c in CARTES:
    F = json.load(open(ICI + '/donnees/%s/film.json' % c, encoding='utf-8'))
    fi = ICI + '/donnees/%s/images.json' % c
    I = json.load(open(fi, encoding='utf-8')) if os.path.exists(fi) else {}
    md.append('## ' + c)
    for i, S in enumerate(F['scenes']):
        k = str(i)
        if REQ.get(c + ':' + k) == '': I.pop(k, None)   # requête vide : scène sans image (choix relu)
        elif k not in I and REQ.get(c + ':' + k):   # recherche ciblée d'abord (monde/donnees/images_requetes.json)
            for f in recherche(REQ[c + ':' + k]):
                im = verifier(f, 'Commons : ' + REQ[c + ':' + k])
                if im: I[k] = dict(im, alt=S['t']); break
        if k not in I and REQ.get(c + ':' + k) != '':
            for a in [a for a in S.get('src') or [] if re.match(r'^[we]:', a)]:   # articles Wikipédia seulement (les autres sources sont des liens)
                im = image(a)
                if im: I[k] = dict(im, alt=S['t']); break
        im = I.get(k)
        md.append('%d. **%s** — %s' % (i + 1, S['t'], ('![](%s) %s, %s (%s)' % (im['src'].replace('width=960', 'width=200'), im['credit'], im['lic'], im['article'])) if im else 'aucune image'))
        print(c, i + 1, S['t'][:50], '→', im['page'].split('File:')[1] if im else '—')
    json.dump(I, open(fi, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    md.append('')
open(ICI + '/donnees/images_resumes.md', 'w', encoding='utf-8').write('\n'.join(md) + '\n')
