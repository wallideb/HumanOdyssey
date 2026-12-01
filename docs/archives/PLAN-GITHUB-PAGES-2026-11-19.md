# Atlas des histoires humaines — passage sur GitHub Pages

Plan de travail pour le projet Claude Code chargé de la migration. Version du 19 novembre 2026.

## 1. Objectif

L'atlas existe aujourd'hui sous forme d'artefacts privés sur claude.ai : une page d'accueil (peuplement de la Terre), six cartes « Royaumes et empires » par continent et un film sur l'Antiquité. Le but est de les publier ensemble sur GitHub Pages, comme un site cohérent :

- des noms de pages standardisés et des liens relatifs entre toutes les pages ;
- une navigation commune et des liens profonds entre les fiches des cartes ;
- une page de crédits et de licences complète, avec un lien depuis chaque page ;
- une construction reproductible depuis les sources, testée automatiquement.

**Règle de conduite** : ne rien inventer. Ce qui n'est pas vérifiable dans les sources ou dans ce plan est signalé comme « à vérifier » plutôt que supposé. Avant tout travail, lire `CHECKPOINT.md` (historique et décisions du projet) et ce plan.

## 2. Ce qui est remis

- **`atlas-sources.zip`** (environ 65 Mo, 818 fichiers) : sources de toutes les pages, scripts de construction, données intermédiaires (`out/`), outils de test (`tools/`), export CSV des faits (`export/`), `CHECKPOINT.md`.
- **Exclus de l'archive, à récupérer** :
  - `node_modules` : réinstaller avec `npm install` dans `src/` (`package.json` : d3-geo, topojson-client, mapshaper, svgo, flag-icons, world-atlas) ;
  - le dépôt historical-basemaps (`src/hb/`, 157 Mo) : à recloner seulement pour régénérer la géographie ;
  - Cliopatria v0.2.1 (172 Mo), seulement pour régénérer le film ;
  - les captures d'écran et les sauvegardes `bak_*`.
- Ce plan, en Markdown et en PDF.

## 3. Inventaire de l'existant

| Page | Artefact actuel | Dossier source | Construction | Taille | Liens sortants actuels |
|---|---|---|---|---|---|
| Accueil, peuplement de la Terre | claude.ai/artifact/Ng7WKDWzFdJPaTYdemjCSt | `accueil/` | `Atlas-des-histoires-humaines.html` est la référence (voir 6.1) | 97 Ko | les 6 cartes et le film (URL claude.ai) |
| Afrique | …/95mhVs2vJTYZYaRHWXZ1FB | `src/` (à renommer `afrique/`) | `python3 build.py` → `afrique.html` | 1,1 Mo | carte Europe |
| Asie | …/VJSF7ai2eHr2LXfSnK1739 | `asie/` | `build.py` → `asie.html` | 2,4 Mo | carte Europe |
| Amérique du Sud | …/Mu3Lo1ydZZ2ZeGQKLF84AK | `amsud/` | `build.py` → `amsud.html` | 1,3 Mo | carte Europe |
| Amérique du Nord | …/DoiAGtp3H3u6Hof9GX22oj | `amnord/` | `build.py` → `amnord.html` | 2,9 Mo | carte Europe |
| Europe | …/CCHqnLD3sKnrQtTZcsPNE3 | `europe/` | `build.py` → `europe.html` | 3,1 Mo | aucun |
| Océanie | …/DpAzkgXb9Zzs41vGkLNpNR | `oceanie/` | `build.py` → `oceanie.html` | 1,2 Mo | carte Europe |
| Film « Le monde antique » | …/S4w32NiiWdf2yRN1QdRtZ5 | `antiquite/` | chaîne en 6 étapes (voir 6.1) → `Le-monde-antique.html` | 1,5 Mo | accueil |

### Particularités techniques

- **Cartes** : pages autonomes en un seul fichier. Toutes les données et le code sont intégrés, la seule ressource externe est Google Fonts.
  - Chaque `build.py` concatène `head.html` (styles, dont une copie de `ux.css`), les données `d*.js` et le moteur (`main_head.js`, `layers.js`, `intro_engine.js`, `main_tail.js`).
  - Il y injecte les modules partagés de la racine au marqueur `/*UX*/` : `ux.js`, `arrows.js`, et `twoworlds.js` pour l'Amérique du Nord.
- **Accueil et film** : en plus de Google Fonts, ils chargent d3-array 3.2.4, d3-geo 3.1.0 et topojson-client 3.1.0 depuis cdn.jsdelivr.net.
- **Forme des fichiers** : ce sont des fragments d'artefact, sans `<!doctype>`, `<html>` ni `<head>` ; claude.ai ajoutait le squelette à la publication. Ils contiennent `<meta name="claude:viewport-fit-sides">`, à retirer. Ils n'utilisent aucune API propre à claude.ai, et `localStorage` ne sert qu'à des préférences locales.
- **Fichiers `Royaumes-et-empires-*.html` des dossiers** : pour l'Asie, l'Afrique et les deux Amériques, ce sont des copies plus anciennes qui contiennent encore des mentions « selon l'article … de Wikipédia », retirées depuis. **La référence est la sortie de `build.py`.**
- **Liens entre pages** : aujourd'hui, ce sont des URL claude.ai écrites en dur, par exemple `EUROPE_URL` dans `main_head.js` de chaque carte et les liens de l'accueil et du film.

## 4. Arborescence cible et noms standardisés

Règles de nommage :
- minuscules, ASCII sans accents, mots séparés par des tirets, extension `.html` ;
- liens toujours relatifs ;
- noms stables, car ils deviennent des adresses publiques.

```
/index.html                       Accueil : peuplement de la Terre, choix des explorations
/cartes/afrique.html              Royaumes et empires d'Afrique
/cartes/asie.html                 Royaumes et empires d'Asie
/cartes/europe.html               Royaumes et empires d'Europe
/cartes/amerique-du-nord.html     Royaumes et empires d'Amérique du Nord
/cartes/amerique-du-sud.html      Royaumes et empires d'Amérique du Sud
/cartes/oceanie.html              Royaumes et empires d'Océanie
/films/antiquite.html             Le monde antique, de l'écriture à 476
/a-propos.html                    Projet, méthode, avertissement, règles de sourçage
/credits.html                     Crédits et licences (voir section 7)
/mentions-legales.html            Éditeur, hébergeur, données personnelles (aucun cookie)
/404.html                         Page introuvable, avec un lien vers l'accueil
/donnees/atlas-faits-et-sources.csv   Tous les faits, leurs dates et leurs sources (régénéré)
/donnees/index.html               Présentation des données téléchargeables et de leurs licences
/assets/vendor/                   d3-array, d3-geo, topojson-client (copies locales, avec leurs licences)
/assets/fonts/                    Young Serif, Instrument Sans, JetBrains Mono, Outfit (OFL, avec leurs licences)
/assets/css/site.css              Barre de navigation et pied de page communs
/assets/js/site.js                Navigation commune, liens profonds, registre des pages
/assets/img/                      favicon, images de partage (Open Graph)
/sitemap.xml  /robots.txt  /.nojekyll
```

La page de méthode est `a-propos.html` (et non `methode.html`) parce qu'elle regroupe aussi l'avertissement et les règles de sourçage déjà rédigés dans les cartes. Les crédits et licences ont leur page à part pour qu'aucune attribution ne soit perdue dans un long texte.

## 5. Dépôt et construction

### 5.1 Structure du dépôt

```
README.md  LICENSE  LICENSE-DATA.md  CLAUDE.md  CHECKPOINT.md (historique)
sources/
  shared/      ux.js ux.css arrows.js twoworlds.js nav.js nav.css registry.json links.json
  accueil/  afrique/  asie/  europe/  amerique-du-nord/  amerique-du-sud/  oceanie/  antiquite/
  tours/       tours_*.json
tools/         build_all.py  wrap_page.py  tests Playwright  export_facts.py  dumpall.js
site/          généré par build_all.py (non suivi par git)
.github/workflows/pages.yml
```

Les dossiers sont renommés (`src` → `afrique`, `amnord` → `amerique-du-nord`, `amsud` → `amerique-du-sud`). Les chemins `../ux.js` et `../tours_*.json` des `build.py` sont adaptés en conséquence.

### 5.2 Script de construction unique : `tools/build_all.py`

1. **Construire chaque carte** : `python3 build.py` dans chaque dossier ; les `build.py` existants restent inchangés, sauf leurs chemins.
2. **Film** :
   - données déjà préparées : `python3 film_data.py`, puis `python3 build.py` ;
   - géographie à régénérer : toute la chaîne de la section 6.1.
3. **Envelopper chaque page** avec `tools/wrap_page.py` :
   - squelette complet : `<!doctype html>`, `<html lang="fr">`, `<head>` (charset, viewport, title, description, canonical, Open Graph, favicon) ;
   - suppression de la balise `claude:` ;
   - remplacement de Google Fonts et de jsDelivr par `/assets/fonts` et `/assets/vendor` ;
   - injection de `site.css` et `site.js`.
4. **Remplacer toutes les URL claude.ai** par des chemins relatifs, à partir de `links.json`, le registre des pages (identifiant → chemin).
5. **Copier dans `site/`** les assets, le CSV, `sitemap.xml`, `robots.txt` et `.nojekyll`.
6. **Vérifier** : refuser la construction s'il reste la moindre URL `claude.ai/artifact` dans `site/`.

### 5.3 Publication

- **GitHub Actions** (`.github/workflows/pages.yml`) :
  - installe Python et Node, puis lance `npm ci` ;
  - exécute `build_all.py` et les tests (section 8) ;
  - publie `site/` avec `actions/upload-pages-artifact` puis `actions/deploy-pages`.
- **Branche** : `main`. Dans les réglages du dépôt, choisir « Pages : GitHub Actions ».
- **Domaine personnalisé** : facultatif (fichier `CNAME`) ; choix laissé à l'utilisateur.
- **Limites de GitHub Pages** : environ 1 Go par site et 100 Mo par fichier. La plus grosse page fait 3,1 Mo et GitHub Pages compresse les fichiers à l'envoi.

## 6. Plan d'intégration, par étapes

### 6.1 Étape 0 : reprendre les sources et vérifier qu'on reconstruit à l'identique

- Décompresser l'archive, lancer `npm install` et reconstruire chaque page avec la commande d'origine.
- Comparer le résultat aux pages en ligne sur claude.ai : l'utilisateur fournit les HTML exportés, ou on compare des captures d'écran.
- Accueil : `accueil/src.html` est **en retard** sur `Atlas-des-histoires-humaines.html`, qui a été modifié directement (lien Europe actif, avertissement Antiquité et lien vers le film). Il faut **reporter ces modifications dans `src.html`**, puis construire avec `build.py`. Une sauvegarde de la version précédente existe : `bak_accueil_v10.html`, non incluse dans l'archive.
- Film : chaîne complète, à exécuter depuis `antiquite/` :
  1. `prep.py` : sélection −3400 → 476, bornes vérifiées, noms français. Il lit Cliopatria dans `dl/geo/`.
  2. `mapshaper build/rows.geojson -simplify visvalingam interval=3000 keep-shapes -o format=topojson quantization=80000 build/topo.json`
  3. `node tools/anchors.js`
  4. `python3 film_data.py`
  5. `python3 build.py`
- **Critère** : pages reconstruites identiques à celles en ligne, sans erreur de console.

### 6.2 Étape 1 : pages autonomes et propres

- Squelette HTML complet et métadonnées : titre, description, langue, image de partage.
- Polices et bibliothèques hébergées sur le site. Ne plus appeler Google Fonts évite de transmettre l'adresse IP des visiteurs à un tiers. Ne plus utiliser jsDelivr supprime une dépendance externe.
- Garder les jetons de couleur, le mode sombre et le comportement sur téléphone tels quels.

### 6.3 Étape 2 : navigation commune entre les pages

- **Barre fine et commune** (`nav.js` et `nav.css`), injectée dans chaque page sans casser la mise en page plein écran des cartes :
  - Accueil · Cartes (menu des six continents) · Film Antiquité · À propos · Crédits ;
  - repliée en menu sur téléphone.
- **Pied de page commun** : « Données et licences : voir Crédits », date de construction, lien vers le dépôt GitHub.
- **Accueil** : cartes des continents et clic sur le globe → `cartes/<continent>.html` ; bouton du film → `films/antiquite.html`.
- **Film** : l'écran de fin renvoie à l'accueil et aux six cartes, à l'an 1000.
- **Cartes** :
  - `EUROPE_URL` est remplacé par le registre `links.json` ;
  - le bouton « Voir la carte européenne » devient un lien profond (étape 3) ;
  - un lien « autres continents » s'ajoute dans le menu de chaque carte.

### 6.4 Étape 3 : liens profonds et lien entre les fiches

**État de chaque page dans l'adresse.** Il est noté après le `#`, pour qu'on puisse partager un lien vers une année, une fiche ou un événement :

```
cartes/asie.html#annee=1453&fiche=ottomans
cartes/europe.html#annee=1453&evenement=prise-de-constantinople
films/antiquite.html#plan=22          (plan du film ; ou #annee=-330)
```

- **Au chargement**, chaque moteur lit l'adresse : il place l'année, ouvre la fiche ou l'événement, et ne lance pas la lecture automatique.
- **Quand on navigue**, il met l'adresse à jour avec `history.replaceState`, au plus quelques fois par seconde, sans créer d'entrée d'historique à chaque année.
- **Identifiants** : on reprend ceux qui existent dans les données (clés de `ENT`, `POWERS`, `MOD` et des événements). Pour les événements qui n'en ont pas de stable, on en génère un : titre sans accents, en minuscules, avec tirets, plus l'année. La table de correspondance est enregistrée pour que les liens ne changent plus.
- **Bouton « Copier le lien »** dans chaque fiche.

**Registre des entités communes à plusieurs cartes** (`registry.json`). Il sert à relier les fiches d'une même puissance d'une carte à l'autre : Ottomans, Russie, Perse, Mongols, califats, puissances coloniales (Espagne, Portugal, France, Royaume-Uni, Pays-Bas…), etc.

- **Construction** : un script lit toutes les fiches (`ENT`, `POWERS`) et les regroupe par leur source principale, c'est-à-dire l'article Wikipédia lié dans le champ `src`. Un fichier de rapprochements manuels traite les cas ambigus.
- **Contrôle** : aucun rapprochement automatique n'est accepté sans relecture ; la liste des groupes est produite dans un rapport.
- **Dans la fiche** : une ligne « Aussi sur : carte d'Europe ↗ · carte d'Afrique ↗ » renvoie à la même année et à la même entité (lien profond).
- **Événements partagés**, par exemple la conférence de Berlin ou les traités : même principe. Le bouton existant « Voir la carte européenne » utilise ce mécanisme.

**Film et cartes** : le film s'arrête en 476 et les cartes commencent vers l'an 1000, donc il n'y a pas de recouvrement d'années.
- L'écran de fin propose, par région, « La suite en Afrique, en Asie… » vers chaque carte, à l'an 1000.
- Le résumé « avant l'an 1000 » de chaque carte renvoie au film, au plan de la région concernée (`#plan=…`).

### 6.5 Étape 4 : pages nouvelles

- **`a-propos.html`** :
  - but du projet, avertissement : données à vérifier, frontières reconstruites, neutralité ;
  - règles de sourçage déjà définies : une source par fait, dates avec leur statut A (archéologique), C (conventionnel) ou T (traditionnel), système chronologique indiqué, pas de mention de source dans le récit ;
  - limites : régions sans écriture ni État, connues par l'archéologie.
- **`credits.html`** : voir la section 7.
- **`mentions-legales.html`** : éditeur, hébergeur (GitHub, Inc.), absence de cookies et de mesure d'audience. Le contenu est à valider par l'utilisateur.
- **`donnees/index.html`** : description du CSV (colonnes, séparateur `;`, encodage UTF-8 avec BOM) et licences des données.

### 6.6 Étape 5 : après la mise en ligne

- **Anciens artefacts claude.ai** : les mettre à jour avec un bandeau « Cette page a déménagé » et le lien du site, si l'utilisateur le souhaite.
- **CSV des faits** : le régénérer à chaque construction avec `node tools/dumpall.js && python3 tools/export_facts.py`.

## 7. Crédits, attributions et licences

Exigence de l'utilisateur : **mentionner tous les outils, données, cartes et liens utilisés, que la licence l'exige ou non**. Toute attribution est préférable à son absence. Ces crédits apparaissent à trois endroits :
- sur `credits.html`, au complet ;
- en résumé dans le pied de page de chaque page ;
- dans la fenêtre « À propos / sources » déjà présente dans chaque carte et dans le film.

### 7.1 Données géographiques et historiques

| Ressource | Usage dans l'atlas | Licence | Attribution à afficher |
|---|---|---|---|
| historical-basemaps (André Ourednik et contributeurs), github.com/aourednik/historical-basemaps | Frontières historiques des six cartes | **GPL-3.0** | Nom, auteur, lien, licence. Les tracés dérivés publiés doivent rester sous GPL-3.0, avec leurs sources disponibles : un dépôt public y répond. |
| Cliopatria, Seshat Global History Databank, v0.2.1, github.com/Seshat-Global-History-Databank/cliopatria ; données sur Zenodo, doi:10.5281/zenodo.13363121 ; article doi:10.1038/s41597-025-04516-9 | Frontières des États du film (−3400 → 476) | **CC BY 4.0** | Nom, version, lien, licence, mention « tracés simplifiés et bornes de dates modifiées ». |
| Natural Earth (naturalearthdata.com) : côtes, pays, régions administratives (admin-1), lacs, fleuves, en 10, 50 et 110 m | Fonds de carte, masques, rivières et lacs | Domaine public | « Made with Natural Earth », lien. Pas obligatoire, mais demandé par la règle de l'utilisateur. |
| world-atlas (Mike Bostock), npm `world-atlas` 2.x : version TopoJSON de Natural Earth (`countries-50m`, `countries-10m`, `land-10m`, `land-110m`) | Contours des pays et des terres, globe de l'accueil et du film | ISC (paquet) ; données Natural Earth | Nom, auteur, licence, et mention de Natural Earth. |
| flag-icons (Panayiotis Lipiridis et contributeurs), npm `flag-icons` 7.x | Drapeaux des pays actuels dans les fiches | MIT | Nom, auteurs, lien, licence (texte MIT à joindre). |
| Wikipédia (articles en français, anglais et autres langues) | Source citée pour chaque fait, avec un lien dans chaque fiche ; textes rédigés, pas copiés | Articles sous CC BY-SA 4.0 | Mention générale « Sources : articles Wikipédia liés dans chaque fiche », et liens conservés. |
| Synthèse critique des repères chronologiques (19/11/2026, 22 références : UCL Digital Egypt, Metropolitan Museum, UNESCO, Livius, Antiquity, Radiocarbon, etc.) | Dates vérifiées du film | Selon chaque référence | Liste complète des 22 références avec liens. Elle est déjà dans le film ; à reprendre sur `credits.html`. |
| Sources des aires culturelles du film (articles liés dans chaque halo) | Halos du film | Selon chaque source | Lien par aire culturelle, déjà présent dans la fiche, et liste sur `credits.html`. |
| Autres sources citées dans les cartes : rubriques « Méthode et sources » et liens de fiches | Faits, dates, lieux | Selon chaque source | Garder telles quelles et les relier depuis `credits.html`. |

**À vérifier** : un fichier `historical-basemaps.pmtiles` est mentionné une fois dans les scripts. Il faut vérifier s'il est réellement utilisé, et le créditer si c'est le cas.

### 7.2 Bibliothèques et outils

| Outil | Usage | Licence | Attribution |
|---|---|---|---|
| d3-geo 3.1, d3-array 3.2 (Mike Bostock, Observable) | Projections et dessin des cartes et du globe | ISC | Nom, auteur, licence (texte joint dans `/assets/vendor/`) |
| topojson-client 3.1 (Mike Bostock) | Lecture des données TopoJSON | ISC | idem |
| mapshaper (Matthew Bloch) | Simplification des tracés (construction) | MPL-2.0 | Nom, lien, licence |
| svgo | Optimisation des drapeaux SVG (construction) | MIT | Nom, lien, licence |
| Playwright (Microsoft) | Tests automatiques et captures | Apache-2.0 | Nom, lien, licence |
| Python, Node.js | Scripts de construction | PSF, MIT | Mention |
| Polices Young Serif, Instrument Sans, JetBrains Mono, Outfit | Typographie | SIL Open Font License 1.1 | Nom, auteurs, licence (fichiers OFL joints) |
| Claude (Anthropic) | Aide à la conception, à la rédaction et au code | — | « Réalisé avec l'aide de Claude (Anthropic) » |

### 7.3 Licences du site lui-même : à décider par l'utilisateur, proposition

Ce qui suit n'est pas un avis juridique. Points à valider :

- **Code et données dérivées** : **GPL-3.0**, imposée par les tracés issus de historical-basemaps. La FSF considère CC BY 4.0 comme compatible avec la GPL-3.0, ce qui permet d'y intégrer les dérivés de Cliopatria en gardant l'attribution.
- **Textes rédigés** (récits, fiches, script du film) : licence au choix de l'utilisateur, par exemple CC BY-SA 4.0.
- **Musiques et voix à venir** : créditer l'auteur et la licence de chaque fichier fourni.
- **Fichiers** :
  - `LICENSE` (code) et `LICENSE-DATA.md`, avec la liste des données et de leurs licences ;
  - textes des licences tierces dans `/assets/vendor/` et `/assets/fonts/`.

## 8. Tests et critères de réussite

Les outils existent déjà dans `tools/` et dans chaque dossier (`sample.js`, `shots.js`, `sweep.js`, `ui.js`…). Ils sont à adapter aux nouveaux chemins et à lancer dans GitHub Actions.

1. **Erreurs** : chaque page se charge sans erreur de console, sur un écran de bureau (1280 px) et de téléphone (390 px, iPhone 13), sans défilement horizontal.
2. **Liens** :
   - aucun lien cassé, internes comme externes ; les liens externes sont vérifiés à part, sans bloquer la publication ;
   - aucune URL `claude.ai/artifact` ne reste dans `site/`.
3. **Liens profonds** : aller-retour vérifié. On ouvre `#annee=…&fiche=…`, on vérifie l'année et la fiche, on navigue, puis on vérifie que l'adresse a été mise à jour. Les liens « Aussi sur » ouvrent la bonne carte et la bonne entité.
4. **Ressources externes** : Google Fonts et jsDelivr ne sont plus appelés (contrôle des requêtes réseau).
5. **Crédits** : `credits.html` contient chaque ressource des tableaux 7.1 et 7.2. Le pied de page de chaque page y renvoie. La fenêtre « À propos » de chaque page cite les sources de ses propres données.
6. **Performance** : lecture du film à 25 images par seconde ou plus sur un ordinateur récent ; poids de chaque page sous 3,5 Mo.

## 9. Ordre de travail conseillé et premier message pour Claude Code

1. Créer le dépôt, importer l'archive en respectant la structure 5.1, puis rédiger `CLAUDE.md` à partir de ce plan.
2. Étape 0, reconstruction à l'identique. Corriger l'écart de l'accueil.
3. Construction unique et enveloppe HTML (`build_all.py` et `wrap_page.py`), avec les assets hébergés sur le site.
4. Navigation commune et remplacement des liens.
5. `credits.html`, `a-propos.html`, `mentions-legales.html` et `donnees/`.
6. Liens profonds, registre des entités et liens entre les fiches.
7. Tests dans GitHub Actions, puis publication.
8. Bandeau « a déménagé » sur les artefacts claude.ai, si l'utilisateur le souhaite.

**Premier message suggéré** : « Lis CLAUDE.md, CHECKPOINT.md et PLAN-GITHUB-PAGES.md. Commence par l'étape 0 : reconstruis chaque page depuis les sources et signale toute différence avec les pages publiées, sans rien corriger encore. »

**Décisions qui reviennent à l'utilisateur** :
- nom du dépôt et éventuel domaine personnalisé ;
- licence des textes ;
- contenu des mentions légales ;
- bandeau sur les anciens artefacts ;
- ajout ou non d'une mesure d'audience. Par défaut : aucune.
