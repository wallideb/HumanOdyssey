# Plan — une seule vue monde à la place des six cartes (4 décembre 2026)

Demande de l'utilisateur : intégrer les cartes continentales à la vue monde. On choisit un continent, la caméra s'en approche, comme
dans le film antique, et l'histoire se vit avec la caméra, les bulles et, si possible, des sous-titres. Les six cartes actuelles
restent en ligne tant que la vue monde n'a pas atteint la parité.
Priorités :
1. Fluidité, à la manière d'un jeu vidéo : on suit un continent en se déplaçant ; si l'on change de continent, tout se charge de proche
   en proche. L'échelle de temps est unique pour tout le projet.
2. Voir ce qui est proche sans tout charger, avec un « brouillard » au-delà d'une certaine distance. Exemple : depuis l'Afrique du
   Nord, on voit l'Espagne, le sud de la France et les îles de la Méditerranée.
3. Le zoom aplanit naturellement la carte.

Ce document est un plan : rien n'est codé.

---

## 0. Décisions de l'utilisateur (4 décembre 2026) — elles l'emportent sur le reste de ce plan

| Question | Décision | Conséquence pour le plan |
|---|---|---|
| Film antique absorbé dans la vue monde ? | **Non.** Il reste un film à part, comme « Le peuplement de la Terre » : peu d'informations, il donne envie d'aller plus loin | La vue monde couvre l'an 1000 → 2026 en exploration libre. Avant l'an 1000, chaque continent a un **résumé sur rail** (les scènes d'intro actuelles). **Précision de l'utilisateur (6 décembre 2026)** : tout se passe sur un seul globe où l'on peut aller regarder partout ailleurs, la caméra restant centrée sur l'exploration choisie ; le brouillard n'est qu'un voile visuel (les autres continents sont dessinés à la même année) |
| Fond de carte | **Le globe du film** (texture satellite), même au zoom fort | Pas de style « carte ancienne ». Textures plus fines seulement si nécessaire, par niveaux de détail (LOD) selon le zoom |
| Première version | **Le film « avant l'an 1000 » d'un seul continent** | Enchaînement : fin du film antique → invitation à choisir un continent (cartes à droite, comme aujourd'hui) → la caméra vole vers ce continent → question « Voulez-vous voir le résumé avant l'an 1000, restreint à ce continent, avant de poursuivre l'exploration librement ? ». Ce premier jalon valide le moteur, le rendu, la fluidité, l'affichage des informations et l'interactivité |
| Portée du brouillard | Réglable si le travail se fait sur l'appareil de l'utilisateur, sinon fixe | Le dessin se fait **entièrement dans le navigateur** (site statique, aucun serveur de calcul) : la portée sera **réglable**, avec une valeur par défaut choisie selon l'appareil (téléphone plus serré) |
| Phrases de liaison entre continents | **Oui** | Écrites puis relues selon la règle des sources de `CLAUDE.md` |
| Volume de téléchargement | Aucun téléchargement à faire par l'utilisateur ; **données au poids le plus faible possible** | Tout ce qui peut l'être devient nombres et vecteurs compacts (voir 6.1) ; seuls les textures et les textes restent tels quels |
| Calendrier | Ce travail se fera **sur `dev`, après la publication du travail actuel sur `main`**, pour que les films « Le peuplement de la Terre » et « Le monde antique » soient explorables en attendant | Étape préalable : terminer l'ordre de travail de `docs/DECISIONS-2026-12-01.md` (section 2) et publier `main` |
| Films modèles (6 décembre 2026) | Les films « avant l'an 1000 » construits sur les **événements du mode Essentiel** (`x_major.js`) servent de **modèle pour chaque pays** | Un film de pays = le même moteur et la même mise en scène que le film antique, seules les données changent |
| Menu (6 décembre 2026) | **Le même menu, graphiquement, pour toutes les pages** : celui de l'accueil et des films sert de référence ; celui des cartes de continent, moins abouti, disparaît | Réglé par construction quand le globe est la base unique et que époques et continents ne sont que des informations affichées dessus |

Précision sur la « séance » de la question 6 : il s'agissait d'une visite du site. Le navigateur récupère des données au fil de la
visite ; l'utilisateur n'a rien à installer ni à télécharger lui-même. L'objectif retenu est que ce volume soit minimal.

---

## 1. État des lieux (mesuré dans le dépôt le 4 décembre 2026)

| Élément | Constat | Conséquence |
|---|---|---|
| Géométrie des six cartes | Tracés **déjà projetés** dans le plan de chaque carte (ex. Europe : `europe/out/geo.json`, 1,3 Mo, chemins SVG sur un cadre de 1000 × 847, projection propre `proj.json`, 27 instantanés de 1000 à 2026) | Inutilisables tels quels sur un globe : il faut **repartir des tracés en longitude/latitude** |
| Origine des tracés | Fonds *historical-basemaps* découpés + surcharges (`overrides.mjs`, `ovr_af.mjs`…) + Natural Earth pour les frontières actuelles ; scripts `*.mjs` | Les fonds bruts ne sont pas dans le dépôt ; la régénération par les scripts est notée « non vérifiée depuis le dépôt » (`docs/JOURNAL.md`) |
| Événements | 803 événements, chacun avec longitude et latitude (champs de `d7b_events*.js`), événements majeurs dans `x_major.js`, images dans `x_images.js` | Directement réutilisables sur un globe |
| Film antique | Globe orthographique `d3-geo` dessiné sur un canvas, texture de 8192 px, tracés Cliopatria en lon/lat (−3400 → 476), plans, cartons, sous-titres, compteur de population | C'est déjà le prototype du moteur « monde » : caméra, sous-titres, bulles, rythme téléphone |
| Poids des pages | Cartes de 1,5 à 3,5 Mo chacune, film 2 Mo, accueil 0,7 Mo ; chaque page est autonome (données intégrées) | Le chargement progressif oblige à **quitter le principe « une page = un fichier autonome »** (`CLAUDE.md`) pour la vue monde |
| Trou chronologique | Le film s'arrête en 476, les cartes commencent en 1000 ; 476 → 1000 n'est couvert que par les scènes d'introduction | À combler pour une échelle de temps continue (voir 4.3) |

---

## 2. Principe d'ensemble

Une seule page `monde.html` et un seul moteur. L'état de la vue tient en quatre nombres : **longitude, latitude, zoom, année**.
Tout le reste en découle : ce qu'on dessine, ce qu'on charge, ce qu'on raconte.

```
              ┌────────────── index global (léger, chargé au départ) ──────────────┐
              │ liste des « morceaux » : zone, période, niveau de détail, taille    │
              └─────────────────────────────────────────────────────────────────────┘
caméra (lon, lat, zoom) + année ──► ordonnanceur ──► file de téléchargement par priorité ──► cache
                                         │                                                    │
                                         └──── rendu : net au centre, brouillard au-delà ◄────┘
```

### 2.1 Les « morceaux » (chunks, comme dans un jeu à monde ouvert)
- **Découpage dans l'espace** : grille de cellules sur le globe (proposition : 15° × 15°, raffinée en 7,5° là où la carte est dense,
  Europe et Méditerranée). Un territoire coupé par une cellule est découpé ; pour éviter les coutures visibles, on garde aussi
  l'identifiant de l'entité, et le rendu redessine la frontière commune.
- **Découpage dans le temps** : par siècle, aligné sur les instantanés existants (un morceau contient les états de la cellule pour
  les années du siècle) ; les événements sont rangés par cellule et par décennie.
- **Niveaux de détail** (LOD, « level of detail ») : 3 versions simplifiées de chaque tracé (globe entier / continent / région),
  produites par `mapshaper`, déjà installé. Plus la caméra est loin, plus on charge grossier.
- **Format** : petits fichiers statiques (JSON compacté ou binaire, coordonnées quantifiées comme TopoJSON), cible ≤ 150 Ko par
  morceau. Un simple fichier par morceau évite de dépendre des requêtes partielles HTTP (voir 6.2).

### 2.2 L'ordonnanceur : charger de proche en proche
- La priorité d'un morceau est fonction de sa **distance au point visé** par la caméra, pondérée par sa **distance dans le temps** à
  l'année affichée.
- **Préchargement dans le sens du mouvement**, comme le « streaming » de niveau des jeux à monde ouvert (référence : système
  *World Partition* d'Unreal Engine, qui charge les cellules d'une grille autour du joueur) :
  - pendant la lecture, on charge le siècle suivant ;
  - pendant un déplacement, on charge les cellules situées sur la trajectoire.
- **Changement de continent** : la caméra voyage le long d'un grand cercle ; on charge en premier les cellules survolées en
  détail grossier, le détail fin seulement à l'arrivée. On ne voit jamais de trou, seulement du flou qui se précise.
- **Cache** en mémoire (on écarte d'abord les morceaux les moins récemment vus) et cache du navigateur (Service Worker) pour les
  visites suivantes.

### 2.3 Le brouillard
Trois couronnes autour du point visé, dont le rayon dépend du zoom :

| Couronne | Ce qu'on voit | Ce qu'on charge |
|---|---|---|
| Netteté (ex. rayon de 1500 km au zoom « région ») | Territoires colorés, frontières fines, noms, repères, événements, bulles | Détail fin |
| Pénombre (×2) | Territoires désaturés, frontières épaisses, seulement les grands noms, pas d'événements | Détail moyen |
| Brouillard (au-delà) | Relief et côtes sous un voile (dégradé radial atmosphérique), aucune donnée historique | Rien de plus que le globe de base |

- Depuis Tunis en 1200, la Sicile, la Sardaigne, l'Espagne et la Provence sont dans la netteté ou la pénombre ; Bagdad est dans le
  brouillard.
- Le voile se dessine dans l'espace de l'écran, au-dessus de la carte (dégradé radial, ou nuanceur WebGL selon le moteur retenu) :
  il coûte presque rien et masque les morceaux pas encore arrivés.
- **Portée réglable** (décision du 4 décembre) : un curseur « portée de vue », comme dans les réglages d'un jeu, mémorisé dans le
  navigateur. Valeur par défaut selon l'appareil (téléphone plus serré). L'ordonnanceur ne charge rien au-delà de la portée.
- Option exploratoire, à soumettre : un **brouillard du temps**. Les événements d'avant et d'après la fenêtre courante pâlissent,
  comme une traînée, pour faire sentir ce qui vient de se passer et ce qui approche.

### 2.4 Le zoom qui aplanit
- Sur un globe orthographique, la portion visible devient presque plane quand on s'approche : la courbure disparaît d'elle-même,
  sans changer de projection. C'est déjà le cas dans le film antique.
- Si l'on choisit MapLibre (voir 3), son mode globe passe aussi en projection plane (Mercator) au zoom fort. Le seuil exact de cette
  bascule n'est pas documenté dans les sources lues : **non vérifié**.
- Limite de la texture actuelle : 8192 px pour 40 075 km d'équateur, soit environ 4,9 km par pixel. C'est suffisant pour une vue de
  continent ou de grande région. Pour un zoom plus fort (une ville, un delta), il faut des **tuiles d'image** à plusieurs
  résolutions, chargées elles aussi par proximité.

---

## 3. Choix du moteur de rendu (à trancher par un prototype, pas sur le papier)

| Option | Pour | Contre |
|---|---|---|
| **A. `d3-geo` + canvas 2D** (moteur du film antique) | Connu, léger, déjà testé (téléphone, sous-titres, cartons) ; pas de nouvelle dépendance | Redessine tout à chaque image : risque de saccades avec des milliers de polygones et un brouillard ; pas de tuiles d'image natives |
| **B. MapLibre GL JS 5 en mode globe** (WebGL) | Mode globe depuis la version 5.0 (janvier 2025) ; tuiles vectorielles, filtres sur les propriétés (année de début/fin) sans recharger ; tuiles d'image ; couches personnalisées sur le globe | Nouvelle bibliothèque (licence BSD-3, à copier dans `assets/`) ; style cartographique actuel à reproduire ; seuil globe → plan non documenté |
| **C. WebGL sur mesure** (three.js ou deck.gl) | Contrôle total : brouillard en nuanceur, effets de jeu | Le plus long à écrire et à maintenir |

Recommandation : **prototyper A et B sur la même scène** (Méditerranée, 1000 → 1500, ~100 entités, brouillard, une traversée vers
l'Asie). On mesure sur un ordinateur portable et sur un téléphone d'entrée de gamme :
- images par seconde : objectif 60 sur ordinateur, ≥ 30 sur téléphone ;
- mémoire ;
- octets téléchargés par minute de lecture.

On garde A si l'objectif est tenu (continuité avec le film), sinon B.

---

## 4. Unifier les données (le plus gros du travail)

### 4.1 Revenir en longitude/latitude
- Récupérer les fonds sources :
  - *historical-basemaps* pour 1000 → 2026 ;
  - Cliopatria pour l'Antiquité ;
  - Natural Earth pour les frontières actuelles.
- Rejouer les surcharges des scripts `*.mjs` **avant projection**. Les surcharges écrites en coordonnées projetées, s'il y en a, sont à
  reconvertir. À inventorier : non vérifié.
- Contrôle automatique de non-régression : pour chaque carte et chaque année d'instantané, tirer une grille de points et vérifier que
  chaque point tombe dans la même entité dans l'ancienne carte (projetée) et dans les nouveaux tracés. Tout écart est corrigé ou
  expliqué.

### 4.2 Recoller les six continents
Les cartes se recouvrent :
- Afrique du Nord et Méditerranée (Afrique / Europe / Asie) ;
- Proche-Orient (Europe / Asie) ;
- Mésoamérique et Caraïbes (Amérique du Nord / Amérique du Sud) ;
- Insulinde (Asie / Océanie).

Pour chacun de ces recouvrements :
- un seul tracé par entité et par période ; règle par défaut : la carte dont la zone est le « cœur » l'emporte ;
- les identifiants d'entités, les fiches et les glossaires sont fusionnés, et les doublons d'événements retirés (même titre, même
  année, lieux proches) ;
- les **vrais conflits** (deux fiches qui se contredisent) sont soumis à l'utilisateur, selon la règle des sources de `CLAUDE.md`.

### 4.3 Une échelle de temps unique, deux régimes
- L'échelle de temps reste **unique** (années entières, négatives avant notre ère), mais le film antique reste à part
  (décision du 4 décembre).
- **Avant l'an 1000** : résumé sur rail, propre à chaque continent ; c'est la suite des scènes d'intro actuelles. Leurs instantanés
  (`geo3.json`, eux aussi déjà projetés) sont à reconvertir en lon/lat comme les cartes.
- **De l'an 1000 à 2026** : exploration libre, morceaux chargés par proximité.
- Entre deux instantanés, les frontières restent fixes puis changent par fondu, comme aujourd'hui : on n'interpole pas des
  frontières, ce serait inventer.

---

## 5. Le récit : caméra, bulles, sous-titres

- **Deux façons de regarder** :
  - **Récit** : la caméra suit un rail ;
  - **Libre** : on glisse, on zoome, l'année avance ou non, comme le mode carte actuel.
  Un seul bouton passe de l'une à l'autre. Sur téléphone, le mode Récit est proposé par défaut.
- **Rail d'un continent** : une suite de clés (lon, lat, zoom, année), courbes lissées entre elles. Les clés sont produites à partir
  de ce qui existe déjà :
  - les événements majeurs (`x_major.js`, avec leurs coordonnées) ;
  - les visites guidées (`tours_<carte>.json`) ;
  - les scènes des intros ;
  - les plans du film antique.
- **Changer de continent** en cours de récit : la caméra rejoint le rail de l'autre continent à **la même année**. Le temps est
  unique, il ne repart pas en arrière.
- **Bulles** : étiquettes et cartons existants. Le carton bref du téléphone, sans arrêt, devient la règle partout en mode Récit ;
  l'arrêt reste en mode Libre.
- **Sous-titres** : le système du film antique (phrases défilantes, temps de lecture calculé). **Aucun texte nouveau inventé** : les
  sous-titres sont tirés des textes déjà relus (cartons, fiches, scènes). Il reste à écrire quelques phrases de liaison entre
  continents ; elles seront relues avec la même méthode (`refonte/relecture2/CONSIGNES.md`).
- **Voix off** : écartée pour l'instant (décision du 1er décembre).

---

## 6. Contraintes et risques

### 6.1 Poids des données (objectif : le plus faible possible)
- Hébergement GitHub Pages : site publié ≤ 1 Go, bande passante « souple » de 100 Go par mois
  ([documentation GitHub](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)).
- Conversion systématique en **données chiffrées compactes** :
  - **Tracés** : aujourd'hui du texte SVG (`"740.2,799.4L740.4,801…"`). Ils deviennent des entiers quantifiés, enregistrés comme
    écarts entre points successifs, avec des frontières partagées et stockées une seule fois (principe de TopoJSON), dans un
    tableau binaire. Les tracés qui ne changent pas d'un instantané à l'autre sont stockés une fois et référencés.
  - **Dates, coordonnées, couleurs, liens entité ↔ événement** : tableaux numériques avec index, au lieu d'objets répétant les
    noms de champs.
  - **Textes** : un seul exemplaire par texte (aujourd'hui, des fiches existent en double entre cartes), regroupés par continent
    et par siècle, chargés seulement à l'ouverture d'un carton ou d'une fiche.
  - **Drapeaux** (`flags.json`, 0,7 Mo pour l'Europe) : un seul jeu commun aux six continents, sans doublon.
  - Compression gzip à la volée par GitHub Pages pour les fichiers texte (non vérifiée pour les fichiers binaires : à mesurer).
- Ordre de grandeur attendu : plusieurs fois moins que les 14 Mo actuels des six pages. Ce n'est qu'une **estimation**, à mesurer
  au prototype, continent par continent.
- **Textures** : niveaux de détail selon le zoom, chargés seulement pour la zone visible.

### 6.2 Format des tuiles
- PMTiles (un seul fichier, lu par requêtes partielles HTTP) est fait pour l'hébergement statique ([Protomaps](https://docs.protomaps.com/pmtiles/)).
- Son fonctionnement sur GitHub Pages n'est attesté que par des billets ([exemple](https://dev.to/ronitjadhav/how-to-host-and-test-pmtiles-on-github-pages-the-easiest-way-to-serve-maps-without-a-server-2ei8)) ;
  un ticket du projet le déconseille comme hébergement principal ([protomaps/pmtiles#25](https://github.com/protomaps/pmtiles/issues/25)).
- D'où la préférence pour de **petits fichiers séparés**, qui marchent partout, y compris dans `site.zip` et en local.

### 6.3 Le reste
- **Fin des pages autonomes** pour la vue monde : `CLAUDE.md`, `tools/build_site.py`, les tests et `docs/site.md5` doivent prévoir des
  dossiers de morceaux. Les tests servent déjà les fichiers localement, donc l'adaptation est limitée.
- **Licences** : redistribuer les tracés découpés en morceaux reste une redistribution, à vérifier pour *historical-basemaps* et
  Cliopatria dans `docs/LICENCES.md` (non vérifié ici).
- **Parité fonctionnelle** : les cartes ont beaucoup de fonctions. Tant qu'elles ne sont pas toutes reprises, les six cartes restent
  le parcours complet (décision de l'utilisateur : les garder). Fonctions à reprendre :
  - fiches, calque des langues, « Deux mondes », visites, recherche, centre d'exploration ;
  - modes Essentiel et Complet, pauses, signalement, drapeaux.
  - (ajout du 7 décembre 2026, demande de l'utilisateur) événements avec leurs cartons et leurs **images** (exploration libre et
    résumés avant l'an 1000), légendes, calque des langues, filtre des événements par thèmes ; le brouillard filtre visuellement
    tout ce qui s'affiche, événements et images compris.
- **Téléphone** : la mémoire est la limite la plus probable. D'où un budget explicite (proposition : ≤ 250 Mo pour la page) et un
  brouillard plus serré sur téléphone.

---

## 7. Étapes

Chaque étape est commitée, testée et vérifiée sur les planches de captures, puis rendue compte avant la suivante.

| Étape | Contenu | Livrable et critère de fin |
|---|---|---|
| 0. Préalable | Publier le travail actuel sur `main` (ordre de travail de `docs/DECISIONS-2026-12-01.md`) | Site `main` en ligne avec l'accueil et le film antique |
| 1. Données du premier continent | Tracés en lon/lat (sources + surcharges rejouées), scènes « avant l'an 1000 » reconverties, format compact (6.1) | Fichiers compacts + contrôle de non-régression par points sur chaque scène : 0 écart non expliqué ; poids mesuré |
| 2. Prototype moteur | Moteurs A et B (section 3) sur ces données : vol de caméra, scènes sur rail, cartons, sous-titres, brouillard réglable | Mesures (images par seconde ordinateur/téléphone, mémoire, octets) ; choix du moteur |
| 3. Premier jalon visible | Fin du film antique → choix du continent → vol de la caméra → question « résumé avant l'an 1000 ? » → résumé sur rail → invitation à l'exploration libre | Page sur `dev`, audit par clics réels (bureau et téléphone), planches relues |
| 4. Exploration libre, premier continent | 1000 → 2026, morceaux par proximité, brouillard, fiches, événements, modes Essentiel/Complet | Parité avec la carte actuelle du continent (tableau de parité) |
| 5. Autres continents | Mêmes étapes pour les cinq autres ; recollage des recouvrements (4.2) ; changement de continent en vol, même année ; phrases de liaison relues | Toute la Terre explorable ; vrais conflits soumis à l'utilisateur |
| 6. Vérification | Scénarios `tools/ux_scenarios.js`, audit complet, budget de poids et de performance | « FIN » sur tous les scénarios, défauts corrigés |
| 7. Intégration | Lien depuis l'accueil et le menu ; les six cartes restent accessibles (**fait sur `dev` le 6 décembre 2026** : les continents ouvrent le globe, cartes en réserve, lien discret) | Mise en ligne sur `dev`, puis décision de l'utilisateur pour `main` et pour le retrait éventuel des cartes |

### État des étapes (5 décembre 2026, Europe)
- **Étape 1 faite** : `monde/outils/extraire.js` relit les 13 scènes de la carte d'Europe et ramène leurs tracés en longitude et
  latitude (segments densifiés avant l'inversion de la projection) ; TopoJSON quantifié par mapshaper : 127 Ko (41 Ko compressé).
  Contrôle par points (`monde/outils/controle.mjs`, une grille de 6 px sur chaque scène) : 211 923 points, 33 écarts, tous
  expliqués (bords de tracés, à moins de 1,5 px), 0 non expliqué.
- **Étape 2 en partie** : le moteur A (celui du film antique) est repris pour le résumé ; **le moteur B n'a pas été prototypé** et
  le prototype prévu (Méditerranée 1000 → 1500, ~100 entités) reste à faire avant l'exploration libre (étape 4), où le nombre de
  polygones sera bien plus grand. Mesures faites dans le bac à sable (rendu WebGL logiciel, sans carte graphique, donc sans valeur
  absolue) : la vue monde tourne au même rythme que le film antique dans les mêmes conditions (bureau 21 à 24 images/s contre 17 à
  27 ; téléphone émulé, processeur ralenti ×4 : 5 à 6 contre 5 à 7). L'objectif 60 / 30 images/s n'est **pas vérifié** : il faut
  une mesure sur un vrai ordinateur et un vrai téléphone.
- **Étape 3 faite sur `dev`** (page `monde/europe.html`, source `monde/src.html`, construction `monde/build.py`) : fin du film
  antique → carte « Europe » → la caméra vole vers l'Europe → question « Voulez-vous voir le résumé avant l'an 1000… » → résumé
  sur rail (13 scènes, 8 min 51 s sur ordinateur, 7 min 3 s sur téléphone) → écran de fin vers la carte d'Europe à partir de l'an
  1000 (l'exploration libre n'existe pas encore). Rythme retravaillé sans texte nouveau : sous-titres phrase par phrase,
  horloge qui suit les années citées, caméra qui s'approche du lieu nommé par la phrase, flèches de migration qui se tracent,
  lieux cités en surbrillance, brouillard avec portée réglable (500 à 4 000 km, 1 800 par défaut sur ordinateur, 1 200 sur
  téléphone, gardée dans le navigateur). Les autres continents mènent à leur carte actuelle (an 1000).
  Parcours contrôlé par `monde/outils/captures.js` (bureau et téléphone, planches relues).
- **6 décembre 2026** : la vue monde suit les volets 1 et 2 de l'optimisation (fusion à trois de `monde/src.html` avec le film
  antique optimisé) : règle téléphone du kit (`atlasTel`), plein écran du kit, clé `son` commune, état et tracés mémorisés, kit,
  `terre.js` et texture 2048 en fichiers partagés (page : 805 → 309 Ko). Boîtes du bandeau et du sous-titre mesurées quand ils
  changent, plus à chaque image (`docs/REGLES-MOTEUR.md`, règle 2). Menu : celui des films (kit `atlasMenu`), décision 3.
  Décision 2 (films modèles « construits sur les événements du mode Essentiel ») : `x_major.js` ne contient aucun événement
  avant l'an 1000 (les six fichiers commencent en 1000) ; le film « avant l'an 1000 » reste donc fait des scènes d'introduction,
  celles que les cartes affichent en mode Essentiel (« le récit seul », `moteur/js/intro_engine.js`). **Confirmé par l'utilisateur
  (6 décembre 2026)** : ce sont les anciennes « introductions-résumés » de chaque continent.
- **Moteur unique des films (6 décembre 2026, demande de l'utilisateur : « chaque exploration comme couche de données, comme un jeu
  vidéo », priorité absolue)** : `antiquite/src.html` est supprimé ; `monde/src.html` est le seul moteur. Le film antique et le résumé
  d'Europe n'en sont que des couches : données (`film_data.py` / `donnees/<carte>/`) et textes d'écran (`textes.html`). Le moteur lit
  la forme des données (`RESUME` : scènes ou actes) ; il n'y a plus de code propre à un film. Contrôle : `monde/outils/oracle.js`
  (plans calculés et captures avant/après). La mise en scène commune a corrigé dans le film antique publié deux sous-titres coupés
  (« av. » / « -C. » isolés) et deux années sautées (326, 220) ; dans la vue monde, les années citées d'une scène qui franchit l'an 0
  (Auguste → Théodose) et l'évitement des étiquettes à l'arrêt. **Étape suivante** : une seule page dont les couches se chargent à la
  demande (passer du film antique à l'Europe sans changer de page) ; l'accueil et les cartes restent hors du moteur pour l'instant.

- **Six continents (6 décembre 2026, demande de l'utilisateur : « les intros films de tous les autres continents »)** : une seule
  page `monde/index.html` (source `monde/src.html`, construction `python3 monde/build.py`) contient les six couches (Europe, Afrique,
  Asie, Amérique du Nord, Amérique du Sud, Océanie), choisies par l'adresse (`#continent=asie`) ; les textes d'écran sont communs
  (`monde/textes.html`, jetons `{{nom}}`, `{{le}}`…). Chaîne de données par continent : `extraire.js` (lit la carte, Mercator pour
  l'Océanie, longitudes continues à l'antiméridien, trous des polygones par la règle « non nul ») → `controle.mjs` (0 écart non
  expliqué sur les six) → `film.mjs` (années des scènes lues dans leurs dates : « il y a … ans », millénaires, siècles, fourchettes).
  Durées sur ordinateur : Europe 8 min 52 s, Afrique 8 min 16 s, Asie 6 min 22 s, Amérique du Nord 12 min 1 s, Amérique du Sud
  14 min 48 s, Océanie 8 min 40 s ; parcours complets bureau et téléphone sans erreur, planches relues. Défauts trouvés à la relecture
  et corrigés dans le moteur commun : « 13 000 » lu comme l'an 13, effectifs (« 500 000 personnes ») lus comme des années, flèches
  qui faisaient le tour du globe à l'antiméridien (Fidji – Tonga), sous-titres de six lignes sur téléphone (coupés aux « ; » et
  « : » au-delà de 200 signes), titre de scène caché sous le menu, caméra envoyée en Europe pour une scène sans lieu. Film antique :
  plans identiques (oracle). Raccourci assumé : changer de continent recharge la page ; le chargement à la demande viendra avec
  l'exploration libre.
- **Données après l'an 1000, globe + temps (6 décembre 2026, même demande : « la seule donnée sur laquelle l'ensemble est construit
  est globe+temps »)** : les cartes restent rangées par continent parce que leurs fiches le sont ; la vue monde, elle, ne connaît que
  des points datés. `monde/outils/evenements.js <carte>` extrait les événements d'une carte (lieu, dates, Essentiel, image) ;
  `monde/outils/fusion.mjs` en fait une seule liste, `monde/donnees/monde/evenements.json` (1 113 → 1 094 événements). Un fait
  raconté par plusieurs cartes devient **un** événement qui garde chaque version (rien n'est choisi ni réécrit) ; liens vérifiés
  dans `monde/donnees/monde/liens.json` : `meme` (même fait), `partie` (épisode d'un ensemble : Révolution d'Octobre ⊂ Révolutions
  russes), `suite` (le récit continue sur une autre carte : Vasco de Gama à Malindi puis à Calicut), `distinct` (rapprochement
  refusé), `etapes` (étape de visite → événement, quand les titres diffèrent). Une clé qui ne correspond plus à rien arrête la
  fusion. Rapport `liens.md` : écarts de date ou de lieu entre versions (souvent voulus : chaque carte place le fait là où il touche
  son continent). Les 28 visites guidées des six cartes sont réunies dans `monde/donnees/monde/visites.json`, chaque étape rattachée
  à l'événement du globe qu'elle raconte (162 étapes sur 237 ; les autres gardent leur lieu et leur date) : de quoi proposer les
  visites depuis l'accueil, sans carte, et les faire passer d'un continent à l'autre. **Règle pour chaque continent ajouté ou
  modifié** : relancer `evenements.js` puis `fusion.mjs`, relire `liens.md` et les candidats (même année, lieux proches, mots
  communs), compléter `liens.json`.

---

## 8. Questions encore ouvertes
1. ~~Quel continent pour le premier jalon ?~~ **Décidé par l'utilisateur (5 décembre 2026) : l'Europe en premier.** C'est la carte
   la plus fournie, et elle permet de tester le brouillard sur la Méditerranée : Afrique du Nord et Proche-Orient visibles en
   pénombre. Le travail commence sur `dev`, puisque `main` est publié (accueil et film antique) depuis le 5 décembre 2026.
2. ~~Le résumé « avant l'an 1000 » sur rail : garder les scènes ou les retravailler ?~~ **Décidé par l'utilisateur (5 décembre
   2026)** : « les scènes actuelles sont importantes, voir si retravailler le rythme suffit à en faire un film intéressant. N'invente
   rien. Tout doit être sourcé ; en l'absence de sources multiples, Wikipédia fait foi. Respecter l'aspect graphique et la fluidité
   des films initiaux. » Appliqué au premier jalon : textes, titres, dates, lieux et flèches des 13 scènes de l'Europe repris tels
   quels ; seul le rythme est retravaillé (voir l'état des étapes ci-dessous).
