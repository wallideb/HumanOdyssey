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

### 4.3 Une échelle de temps continue
- Antiquité (−3400 → 476, Cliopatria), puis 476 → 1000 (aujourd'hui seulement les scènes des intros), puis 1000 → 2026
  (*historical-basemaps*).
- Pour 476 → 1000 :
  - Cliopatria couvre peut-être cette période : **à vérifier sur le jeu de données** (le film le coupe à 476 dans `prep.py`) ;
  - à défaut, les instantanés d'*historical-basemaps* antérieurs à l'an 1000 servent de base ;
  - les textes viennent des scènes des intros.
- Raccord entre deux sources : fondu sur 20 à 30 ans de lecture pour éviter le saut de style des frontières.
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

### 6.1 Hébergement
- GitHub Pages : site publié ≤ 1 Go, bande passante « souple » de 100 Go par mois ([documentation GitHub](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)).
  Avec `dev` et `main` côte à côte, garder la vue monde sous ~200 Mo, tuiles d'image comprises.
- Avec ~150 Ko par morceau et une lecture qui en demande quelques dizaines par minute, l'ordre de grandeur est de quelques Mo par
  minute de lecture : à mesurer dans le prototype.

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
- **Téléphone** : la mémoire est la limite la plus probable. D'où un budget explicite (proposition : ≤ 250 Mo pour la page) et un
  brouillard plus serré sur téléphone.

---

## 7. Étapes

Chaque étape est commitée, testée et vérifiée sur les planches de captures, puis rendue compte avant la suivante.

| Étape | Contenu | Livrable et critère de fin |
|---|---|---|
| 0. Décisions | Réponses aux questions de la section 8 | Décisions consignées dans `docs/` |
| 1. Prototype | Méditerranée 1000 → 1500, moteurs A et B, morceaux, brouillard, une traversée vers l'Asie | Page d'essai + mesures (images par seconde, mémoire, octets) ; choix du moteur |
| 2. Chaîne de données | Sources en lon/lat, surcharges rejouées, recollage des six cartes et de l'Antiquité, découpage en morceaux et LOD | Dossier de morceaux + index ; contrôle de non-régression par points : 0 écart non expliqué ; liste des vrais conflits soumise |
| 3. Moteur monde | Caméra, temps unique, ordonnanceur, cache, brouillard, étiquettes, cartons, sous-titres, signalement | `monde.html` en mode Libre sur toute la Terre, −3400 → 2026 |
| 4. Récit | Rails des six continents et de l'Antiquité, raccords entre continents, sous-titres | Mode Récit complet ; lecture d'un bout à l'autre sans trou (test « continuer » adapté) |
| 5. Parité | Fonctions des cartes reprises une à une (liste en 6.3) | Tableau de parité rempli |
| 6. Vérification | Scénarios `tools/ux_scenarios.js` pour `monde`, audit bureau et téléphone, planches relues, budget de performance mesuré | 2 lignes « FIN », défauts corrigés |
| 7. Intégration | Lien depuis l'accueil (« Explorer le monde »), menu de l'atlas ; les six cartes restent accessibles | Mise en ligne sur `dev`, puis décision de l'utilisateur pour `main` et pour le retrait éventuel des cartes |

---

## 8. Questions pour l'utilisateur
1. Le film antique est-il absorbé dans la vue monde (temps continu −3400 → 2026), ou reste-t-il un film à part ?
2. Style du fond : le globe « satellite » du film, ou le style « carte ancienne » des cartes continentales, ou un passage de l'un à
   l'autre selon le zoom ?
3. Priorité entre le mode Récit et le mode Libre pour la première version ?
4. Rayons de netteté et de brouillard : réglage fixe, ou réglable par l'utilisateur, comme une « portée de vue » de jeu ?
5. Phrases de liaison entre continents : accord pour en écrire quelques-unes, relues selon la règle des sources ?
6. Budget de téléchargement acceptable pour une séance (ex. ≤ 30 Mo) ?
