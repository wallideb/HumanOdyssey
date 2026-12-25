# Atlas des histoires humaines — instructions pour Claude

Lis ce fichier en entier avant tout travail, puis `docs/DECISIONS-2026-12-01.md` (décisions de l'utilisateur et ordre de travail ;
il l'emporte en cas de contradiction), `docs/MIGRATION.md` et `docs/A_FAIRE.md` (ce qui reste).
Tout nouveau code suit `docs/REGLES-MOTEUR.md` (un seul moteur, règles image par image, une seule règle par notion).
L'historique complet du projet est dans `docs/JOURNAL.md` (à compléter à la fin de chaque séance de travail).

## Le projet
Site statique, en français, publié sur GitHub Pages :
- **accueil** : le peuplement de la Terre (`accueil/`) → `site/index.html` ;
- **six cartes interactives « Royaumes et empires »**, de l'an 1000 à 2026 : Asie, Afrique, Europe, Amérique du Nord, Amérique du Sud, Océanie → `site/cartes/*.html` ;
- **film** « Le monde antique, de l'écriture à 476 » (`antiquite/`) → `site/films/antiquite.html` ;
- **vue monde** (essai, `docs/PLAN-VUE-MONDE.md`) : résumés « avant l'an 1000 » des six continents sur le globe, une page (`monde/`,
  continent choisi par `#continent=<carte>`) → `site/monde/index.html`, ouverte depuis la fin du film antique quand elle est publiée ;
  données après l'an 1000 réunies sur le globe et le temps dans `monde/donnees/monde/` (événements, liens entre continents, visites) ;
  **exploration libre** 1000 → 2026 dans la même page (`#continent=<carte>&libre[&annee=AAAA]`, bouton de l'écran de fin) : tous les
  instantanés des six cartes en lon/lat, chaque point du globe à une seule carte (`monde/outils/coeurs.mjs` → `exploration.json`),
  chargés à la demande, de proche en proche autour de la zone dégagée (`suivreZone`/`chargerExplo` de `monde/src.html` :
  `couches/explo_<carte>.js`, `couches/evenements.js` ; les nuages = données non affichées, rayon = réglage seul) ; **visites guidées** de `visites.json` sur le globe
  (`#continent=<carte>&visite=<id>[&etape=n]`, menu « Visites guidées » de l'accueil, liste injectée par `accueil/build.py`).
Chaque page est un fichier HTML autonome (données et code intégrés). Dans `site/`, polices et bibliothèques sont copiées dans
`assets/` par `tools/build_site.py`, qui en sort aussi le code et la texture communs (kit, `terre.js`, `terre_2048.jpg`, avec `?v=`
empreinte) pour le cache d'une page à l'autre ; seule ressource externe : les images des événements servies par Wikimedia Commons.
Pages annexes : `credits.html` et `mentions-legales.html` (source `pages/`).

## Règles de travail (demandes permanentes de l'utilisateur)
1. Répondre en français. Explications complètes et pédagogiques, mais aller au plus efficace ; économiser les jetons.
2. **Ne rien inventer.** Un fait non vérifié se dit « non vérifié » ; toute source utilisée est citée (dans la réponse, jamais dans les
   textes narratifs de l'atlas : pas de « selon Wikipédia » dans les cartons ni les fiches).
   **Règle des sources (utilisateur, 1er décembre 2026)** : Wikipédia fait foi en l'absence d'autre source ; si une source historique
   documentée diffère de Wikipédia, c'est cette source qui l'emporte ; dans le doute, Wikipédia. Ne soumettre à l'utilisateur que les
   vrais conflits (fiches qui se contredisent). L'atlas est gratuit et fait pour informer : le risque d'erreur est dit dans
   l'avertissement de chaque page, il n'a pas à être rappelé ailleurs.
3. Neutralité et impartialité des textes. Même vocabulaire pour toutes les régions (« peuples », « groupes », pas « tribus »).
4. Créditer chaque outil, donnée, fond de carte et image utilisés (page de crédits du site : voir `docs/MIGRATION.md`).
5. **Corriger les défauts constatés au lieu de les lister.** Ne jamais annoncer « c'est bon » sur la foi des seuls tests automatiques :
   lancer l'audit par clics réels (`tools/ux_tout.sh`) **et regarder les planches de captures** (`tools/planche.py`). Chaque relecture
   visuelle complète d'une carte a trouvé 2 à 7 défauts que les contrôles automatiques ne voyaient pas.
6. Après deux essais infructueux sur une même approche, remettre l'approche en question.
7. Respecter les décisions écrites (arbitrages, `docs/A_FAIRE.md`). En cas de doute sur un choix éditorial, demander.
8. Sous-agents : peu nombreux, consignes courtes, modèle adapté à la tâche ; faire des sauvegardes intermédiaires (commits).
9. Ne jamais relancer `tools/ponctuels/apply_patches.py` (un second passage avait corrompu des textes).

## Arborescence
| Dossier | Contenu |
|---|---|
| `moteur/` | **Moteur unique des six cartes** : `build.py`, `gabarit.html`, `cartes/<carte>.json` (configuration), `css/`, `js/` |
| `asie/`, `src/` (= Afrique), `europe/`, `amnord/`, `amsud/`, `oceanie/` | Données d'une carte : fichiers `d*.js` (dans `data/` pour Europe, Amériques, Océanie), `out/` (géométrie, drapeaux, projection), `x_major.js` (événements majeurs = mode Essentiel), `x_images.js` (images Commons), scripts de géométrie `*.mjs` |
| `tours_<carte>.json` | Visites guidées |
| `accueil/` | Accueil : sources, `build.py`, tests |
| `antiquite/` | Film antique = **couche de données** du moteur unique des films : `film_data.py` (données), `textes.html` (textes d'écran), `build.py`, tests |
| `monde/` | Vue monde : `src.html` (**moteur unique des films** : film antique et résumés de continent, chacun une couche de données + `textes.html`), `build.py`, `textes.html` (textes d'écran communs aux six continents), `donnees/<carte>/` (`brut.json` scènes relues, `topo.json` tracés en lon/lat, `film.json` plans, `evenements.json` événements après 1000), `donnees/monde/` (`evenements.json` liste unique, `liens.json` liens vérifiés, `liens.md` rapport, `visites.json`), `outils/` (extraction, contrôle par points, plans, captures, `evenements.js` + `fusion.mjs` ; chaîne décrite en tête de `build.py`) |
| `refonte/ui/` | Kit d'interface commun (menu de l'atlas, icônes, styles) |
| `refonte/globe/` | Texture et module de la Terre (accueil, film) |
| `refonte/tests/`, `tools/` | Tests et outils (voir plus bas) ; `tools/ponctuels/` : scripts de mise au point anciens, non adaptés au dépôt |
| `relecture/`, `arbitrages/`, `corrections/` | Suivi éditorial : décisions de l'utilisateur, lignes à relire |
| `pages/` | Pages annexes du site : `credits.html`, `mentions-legales.html` (fragments + `pages.css`, assemblés par `tools/build_site.py`, qui y insère le kit, la liste des images et les avis de licence) |
| `voix/` | **Voix de l'atlas** : `films/<film>.md` (versions parlées écrites à la main, une section par plan), `voix.py` → `scripts/*.json` (id = nom du fichier audio, texte sans abréviation) et `BILAN.md` ; `enregistrer.py` (Pocket TTS de Kyutai, voix « estelle », choisie par l'utilisateur, débit d'origine) → `audio/*.mp3` et `audio/index.json` (durée, instant de chaque phrase, note de relecture automatique) ; `prononciation.py` : graphies des noms mal lus |
| `site/` | Site assemblé (produit par `tools/build_site.py`, non versionné si le déploiement passe par une action) |
| `docs/` | Journal, migration, reste à faire, archives |

Les anciens documents citent des chemins `/home/claude/...` : c'est la racine de ce dépôt.

## Construire
```bash
npm install                                   # une fois : d3-geo, d3-array, topojson-client, mapshaper, flag-icons…
python3 moteur/build.py toutes --silencieux   # six cartes → <dossier>/<carte>.html
(cd accueil && python3 build.py)              # accueil
(cd antiquite && python3 film_data.py && python3 build.py)   # film
python3 monde/build.py                        # vue monde, six continents → monde/monde.html (+ monde/build/monde-test.html)
node monde/outils/fusion.mjs                  # données après 1000 : événements des six cartes sur le globe (après evenements.js <carte>)
node monde/outils/coeurs.mjs                  # exploration libre et résumés (topo_globe.json) : tracés des six cartes découpés au cœur de chacune, complétés hors cadre par le tracé mondial (cache monde/.cache/hb/)
node monde/outils/fiches.js                   # exploration libre : fiches, chronologies par pays, langues, images des cartes → donnees/<carte>/fiches.json
python3 monde/outils/images_resumes.py        # images des scènes des résumés (Commons, requêtes de donnees/images_requetes.json) → donnees/<carte>/images.json, à relire
python3 voix/voix.py                          # textes à dire : contrôle (nombres et mots de caméra présents dans la scène) et voix/scripts/*.json ; à relancer si un texte change
python3 voix/enregistrer.py films             # sons (lots : films, transitions, evenements [--majeurs], visites, guides ; --part k/n : un processus par cœur) : seuls les textes changés sont refaits ; puis reconstruire accueil, film, monde
python3 tools/build_site.py                   # site/ + site.zip ; s'arrête en erreur s'il reste une URL d'artefact ou une ressource externe
ATLAS_CIBLE=main python3 tools/build_site.py # version publiée sur main : pages de publication.json seulement
```
`moteur/build.py <carte> --donnees <dossier> --sortie <fichier> --charset` construit une page d'essai ouvrable en `file://`.
Le moteur charge tout fichier `dNN_*.js` (NN ≥ 14) présent dans le dossier de données : c'est la façon d'ajouter des données.
La construction est déterministe : `docs/site.md5` donne l'empreinte attendue de chaque fichier de `site/` à l'état livré.

## Tester (Playwright et Chromium doivent être installés)
```bash
node tools/test_interactif.js [cas…]           # film interactif : relais entre continents, carrefours, fils, mots dorés, élan, accueil, transitions
node tools/test_son_mobile.js                  # son sous les règles d'un téléphone (iPhone, Android) simulées
node tools/test_voix.js [guide]                # voix des films (accueil, film, résumés) : son, horloge, saut, coupure ; guide de première visite
node tools/test_site.js                        # site assemblé : liens, navigation, erreurs console
bash refonte/tests/tout.sh rapide              # fonctions des six cartes : 12 lignes [OK] attendues
node refonte/tests/continuer.js refonte/vivant/<carte>.html --limite=900   # lecture complète avec « Continuer »
RAPIDE=1 node refonte/tests/pauses.js          # pauses sur tous les événements majeurs (oracle : x_major.js)
node tools/test_images.js                      # cartons illustrés, bureau + téléphone (VP=1280x720 pour un portable)
node tools/test_signal.js                      # drapeau de signalement (carton et fiche), images bloquées
(cd accueil && node tests/parcours.js [A,B…])  # accueil : 79 lignes ; parties lançables côte à côte
(cd antiquite && node tools/test_film.js)      # film : 70 contrôles
node monde/outils/captures.js <carte> tous     # vue monde : parcours complet bureau + téléphone (11 à 27 min selon le continent), « TOUT PASSE »
python3 tools/planche.py monde/build/captures/<carte> tel 4 390   # planches de la vue monde (bureau : « bureau 2 900 »)
node monde/outils/oracle.js <page-test.html[#continent=x]> <sortie.json> [captures]   # moteur des films : plans calculés ; --comparer a.json b.json avant/après
bash tools/ux_tout.sh                          # audit par clics réels, 9 pages (dont le globe) × bureau/téléphone, ≈ 45 min, 18 lignes « FIN »
node tools/ux_bilan.js refonte/audit           # bilan de l'audit
python3 tools/planche.py refonte/audit <page>-<bureau|tel> 2 1000   # planches de captures à relire à l'œil
```
`refonte/tests/tout.sh` reconstruit d'abord les pages d'essai `refonte/vivant/*.html` ; les autres tests les supposent à jour.
Les tests servent localement les polices, les bibliothèques (depuis `node_modules`) et des images d'essai à la place de Wikimedia.
Crochet de test dans les cartes : `window.__atlas` (setMode, setYear, start, stop, showEv, pauseKeys, evKeys, playState, curEvent…).

## Points d'attention du moteur
- Modes **Essentiel** (événements de `x_major.js`, pauses) et **Complet**. Les pauses de lecture portent sur `pauseList()` (`main_tail.js`).
- Carton d'événement : image en bandeau sur grand écran, en vignette (`evth`) sur téléphone ou quand la place manque ; boutons collés
  (`evlong`) si le texte défile. Logique dans `moteur/js/m2.js` (`loge`), styles dans `moteur/css/m2.css`.
- `moteur/js/m2.js` et `moteur/css/m2.css` sont chargés en dernier : c'est là que vont les correctifs d'ergonomie.
- **Pages publiées** : `publication.json` (main : accueil, film antique et vue monde, sans les six anciennes cartes ; dev : tout), appliqué par `tools/build_site.py`
  (`ATLAS_CIBLE`, posé par l'action de publication) à `ATLAS_PUBLIEES` du kit. Une page non publiée n'est pas copiée dans `site/` et
  reste grisée dans les menus avec « À venir prochainement ».
- **Veille** : `atlasEveil(on)` du kit empêche la mise en veille pendant une lecture (films, accueil).
- **Téléphone** : une seule règle, `atlasTel()` / `ATLAS_TEL` du kit (`refonte/ui/atlas-menu.js`), utilisée par l'accueil et le film ;
  les cartes gardent encore leur seuil de 820 px (à harmoniser avec le nettoyage de leur CSS).
- **Continents → globe** : quand la vue monde est publiée, `atlasHref` du kit envoie les six continents sur le globe
  (`monde/index.html#continent=<carte>`, ou `&libre&annee=AAAA` si une année ≥ 1000 est demandée) ; `carte:<continent>` ouvre l'ancienne
  carte, gardée en réserve. Résumés : les cinq autres continents sont dessinés à la même année (couches chargées après la première,
  partage du globe par `coeur()` de `monde/outils/coeurs.mjs`, injectée par `monde/build.py`).
- Les liens entre pages sont dans `ATLAS_LINKS` (`refonte/ui/atlas-menu.js`) : URL d'artefacts claude.ai, remplacées par des chemins
  relatifs par `tools/build_site.py`.
- **Globe net au zoom** : tuiles de détail `refonte/globe/detail/` (outil `refonte/globe/outils/tuiles.py`), option `detail` de
  `terre.js`, utilisées par le moteur des films (`FILM_DETAIL`, copiées par `monde/build.py`, `antiquite/build.py` et dans
  `site/assets/terre_detail/`).
- **Sans fondu au noir** d'une page à globe à l'autre : `atlasPhotoPartir` / `atlasCliche` du kit et script `PHOTO` de
  `tools/build_site.py` (site seulement) ; chaque page à globe expose `window.atlasPhoto` et appelle `atlasPhotoFin`.
- **Globe → carte** (zoom 2,25 → 2,8) : une seule image déformée, jamais deux en fondu ; même formule dans le shader de `terre.js`
  (`morphInv` pour le secours 2D) et dans `projDe` de `monde/src.html` : les deux doivent rester identiques.
- **Tracés du globe** : `tracer` de `monde/src.html` (sommets en vecteurs unitaires, une matrice par image) ; même formule que `projDe`,
  d3 en secours pour les anneaux autour d'un pôle ou passant aux antipodes. Toute forme se dessine par `path`/`garde` de `draw`.
- **Films, caméra** : glisser, pincer ou zoomer ne met pas en pause ; la caméra reste où l'utilisateur l'a laissée (`det` de
  `monde/src.html`) jusqu'à la scène suivante ou « Revenir au film ». La zone dégagée (nuages) suit le cadre du film, pas le zoom de
  l'utilisateur. Sur grand écran, images et cartons sont posés près du lieu montré (`placerPres`).
  Calques, de bas en haut : `#terre`, `#cv` (tracés), `#nuages`, `#noms` (`ctxN` : noms et repères).
  Résumés : un clic sur un État d'un autre continent ouvre sa fiche, d'où « Passer au résumé de … » reprend ce résumé à l'année
  montrée (`#continent=<k>&annee=<a>&lecture`).
  « Enchaîner » (`AUTO`, `setAuto`, case `#xAuto` des Réglages) : cartons de l'exploration libre et étapes des visites sans pause ;
  coché par défaut sur téléphone tant que le visiteur n'a rien choisi.
  « Une période, plusieurs continents » (bouton globe de la barre d'outils) : étapes `TOURP` de `monde/src.html`, résumés avant 1000
  (`#continent=<k>&tour=…`), exploration libre après.
- **Film interactif** (23 décembre 2026, `tools/test_interactif.js`) : `RELAIS` de `monde/src.html` rejoue `demarrer()` sur la même page
  (autre continent, voix) : tout écouteur posé sur `window`/`document` prend `SUR` (retiré au relais), toute réception de données de
  l'exploration passe par `RECU` (rejouée), ce qui doit survivre va dans `RELAIS`. Carrefours de fin de scène (`choix`, `carrefour`) :
  résumés → autres continents au même moment ; film antique → fils (`FILS` de `antiquite/film_data.py`) ; exploration → événement majeur
  d'ailleurs dans le carton ; fin de visite → deux autres visites. Mots dorés du sous-titre : `liens`/`regard`. Élan : `atlasElan` du kit.
- **Voix des films** (publiée sur main et dev depuis le 25 décembre 2026 : clé « voix » de `publication.json`) : lecteur commun `atlasVoix` du kit ; quand le son joue,
  il mène l'horloge (`atlasVoix.pas`), sinon le film avance seul. Moteur des films : `FILM.voix` (injecté par les constructions,
  `couche()` de `voix/voix.py`) remplace textes, durées et instants des plans ; bouton `#vx` (touche V) = même plan, par `RELAIS`.
  Les tests des pages coupent la voix (`voix:false` dans `atlas-progress`). **Événements, visites, transitions** (24 décembre 2026) : `voixLibre` de `monde/src.html`,
  sons posés par `monde/build.py` (`son()` de `voix/voix.py`) : `E.a` (carton, `evt-<id>`), 8e valeur d'une étape et `v.a` (visite), `ATLAS_TRANS`
  (liaisons de « une période, plusieurs continents » et des choix de fin de scène) ; sans son enregistré, le temps de lecture d'avant.
  Téléphone : un élément audio se crée par `atlasAudio` du kit (débloqué au premier geste), jamais par `new Audio()` ; test : `tools/test_son_mobile.js`.
- **Guide de première visite** (accueil, globe, film antique) : `ATLAS_GUIDES` et `atlasGuide` du kit (`refonte/ui/atlas-menu.js`,
  styles `.ak-guide` dans `atlas-kit.css`) ; étapes `{id, cible, texte, selon}` (`selon` : variantes d'après le bouton affiché), dites
  par la voix (`atlasGuide.sons`, posé par `guide()` de `voix/voix.py` ; un seul lecteur, `atlasVoix` : les pages attendent) ; sans geste, bouton « Écouter » ; lancé une fois par page (`guide.<page>` dans `atlasProgress`), « Revoir le guide » au pied du
  menu ; quitté dès que le visiteur lance la lecture ou clique ailleurs. Échap = passer, ← → = étapes.
- **Sécurité** : `tools/build_site.py` pose une CSP par empreintes des scripts intégrés et vérifie leur syntaxe (`node --check`) ;
  jamais de commentaire `//` ajouté au milieu d'une ligne de code minifiée (il masque la suite de la ligne).
- Signalement d'une erreur : drapeau (`data-sig`) dans chaque carton et chaque fiche des cartes, dans le carton d'étape de l'accueil
  et dans la barre d'outils du film. Fenêtre commune dans le kit (`atlasSignaler`, `refonte/ui/atlas-menu.js` ; styles `.ak-sig` dans
  `atlas-kit.css`) ; chaque page décrit l'objet visé par `window.atlasSignalCtx` (cartes : `moteur/js/m2.js`). Réception réglée dans
  `ATLAS_SIGNAL` : tickets GitHub du dépôt, sans champ de contact (`contact:false`).
- Audit en ligne : `AUDIT_BASE=https://wallideb.github.io/HumanOdyssey/dev/ node tools/ux_audit.js <page> <vue>` (vraies images).
- Images : `x_images.js` = `{"année|titre": {src, page, credit, lic, alt}}`, `src` de la forme
  `https://commons.wikimedia.org/wiki/Special:FilePath/<fichier>?width=960`. Si l'image ne charge pas, le bloc disparaît.
