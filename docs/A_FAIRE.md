# Reste à faire (état au 1er décembre 2026)

## 1. Décisions de l'utilisateur à appliquer
- **Relecture** (`relecture/`) : les 489 lignes (`relecture-489.json`) ont été reprises le 1er décembre avec les fiches Wikipédia
  (règle de l'utilisateur : quand Wikipédia est la seule source, elle suffit ; ne lui laisser que les vrais conflits). Bilan :
  455 réglées (201 confirmées, 254 corrigées), 16 sans effet à l'écran, 7 sur un point que les fiches ne traitent pas (texte gardé),
  et 11 conflits soumis à l'utilisateur, **tous tranchés et appliqués le jour même** (`relecture/conflits-restants.json` pour les
  énoncés, `relecture/decisions.json` pour ses réponses) : neuf versions de l'écran gardées, Saint-Martin décrit comme île partagée
  depuis 1648, tracé du Protectorat des Régions de l'Ouest arrêté en 439. **Il ne reste rien à appliquer de cette relecture.**
  Détail ligne par ligne : `refonte/relecture2/sorties/*.jsonl` (verdict, ancien, nouveau, fiches lues, preuve) et
  `refonte/relecture2/application.csv`. Les corrections viennent d'agents qui ont lu les fiches ; un échantillon seulement a été
  relu à la main, et quatre corrections douteuses ont été reprises (champ `reprise`).
- **Arbitrages** (`arbitrages/`) : 32 réponses sur 38, toutes appliquées (`arbitrages/reponses.json`, détail dans `docs/JOURNAL.md`,
  sections du 1er décembre). Restent U12 et G1 à G5 : voir `docs/MIGRATION.md`.
- **Voix de l'atlas** (22 décembre 2026) : choix de l'utilisateur, Piper, sur dev seulement. Les huit films sont enregistrés (voix « siwis »,
  133 sons, 43 min, 16 Mo) et branchés. À faire : avis de l'utilisateur sur la voix (siwis, jessica, pierre : `--voix`) et sur les
  prononciations ; événements de l'Essentiel (276), visites, guides ; raccourcir les 206 textes de plus de 30 secondes ; puis main
  (ajouter « voix » à `publication.json`). Licence à garder en tête : les modèles français récents de Piper sont affinés depuis la voix
  anglaise « lessac » (MODEL_CARD), dont le corpus a sa propre licence de recherche (non vérifiée ici) ; l'atlas est gratuit.

## 1 bis. Vue monde (`docs/PLAN-VUE-MONDE.md`, état au 6 décembre 2026)
- Moteur unique des films fait (`monde/src.html`, couches de données) ; les six résumés « avant l'an 1000 » sont dans une seule page
  (`monde/index.html#continent=<carte>`) : à voir par l'utilisateur ; `main` n'est pas touché (`publication.json`).
  Changer de continent recharge encore la page (une couche par continent, chargée à la demande).
- **Exploration libre = parité avec les cartes, sur le globe (demande de l'utilisateur, 7 décembre 2026)** : faits le 7 décembre —
  événements des cartes en Essentiel / Complet (bouton de la frise et réglages), pause et carton illustré sur chaque événement de la
  zone dégagée, États concernés en doré, thèmes, calque des langues, légende, fiches des cartes au clic (Essentiel : l'essentiel ;
  Complet : toutes les rubriques, événements, sources), « Suivre : <pays> » (chronologie du pays en visite), sous-titres des visites,
  nuages au lieu du voile ; puis (7 décembre, suite) drapeaux des fiches, recherche (loupe : États, événements, visites),
  « Deux mondes » (couleurs et compteur de la carte regardée), « Suivre » en mode Complet (événements de la carte et étapes
  « Dans le monde »). **À valider par l'utilisateur** : images des scènes des résumés avant l'an 1000, choisies par
  `monde/outils/images_resumes.py` (recherche Commons de `monde/donnees/images_requetes.json`, licence lue sur la page du fichier) :
  relecture dans `monde/donnees/images_resumes.md` ; retirer ou remplacer une entrée de `monde/donnees/<carte>/images.json`.
- Zones sur le globe (7 décembre 2026) : un État n'est plus coupé à la limite de deux cartes (morceaux réunis : un remplissage, un
  contour, un nom) ; hors de son cœur, le tracé d'une carte comble le vide de la carte du lieu ; limite Europe-Asie à l'Oural et à la
  Volga au lieu du méridien 60° E. Restent des désaccords entre cartes (ex. 1500 : grand-duché de Moscou contre peuples de Sibérie),
  départagés sur la ligne de l'Oural ; deux cartes peuvent combler le même vide (à départager si cela se voit). Hors du cadre de
  sa carte, un État reprend le tracé mondial de la même année (Tchoukotka, 7 décembre) ; les instantanés sans fichier mondial de
  même année (Océanie 1788-1885, Amérique du Nord 1763, « modern ») gardent le tracé de leur carte. Résumés avant l'an 1000 repris
  de même (7 décembre) : hors des tracés de sa propre carte, un État prend le tracé mondial (`donnees/<carte>/topo_globe.json`).
- Exploration libre (`#continent=<carte>&libre[&annee=AAAA]`, bouton de l'écran de fin) : globe et frise des années 1000 → 2026,
  États des six cartes (couleurs communes, territoires dominés hachurés), événements, fiches renvoyant à la carte. À faire :
  parité avec les cartes (fiches complètes, drapeaux, modes Essentiel/Complet, recherche) ; noms encore différents d'une carte
  à l'autre le long des lignes de partage (table `ALIAS` de `monde/outils/coeurs.mjs`, relevé par paires voisines) ; libellés de
  territoires encore en anglais dans les cartes (ex. Europe, à relever) ; poids : 890 Ko gzip chargés à l'entrée (six cartes et
  événements), à mesurer sur un vrai téléphone.
- Données après l'an 1000 sur le globe et le temps (`monde/donnees/monde/`) : à chaque continent modifié, relancer
  `evenements.js` et `fusion.mjs`, relire `liens.md` et compléter `liens.json`. Restent 75 étapes de visites sans événement
  rattaché (lieu et date gardés) et les rapprochements « suite » à étendre pour des visites d'un continent à l'autre.
- Visites guidées faites (`#continent=<carte>&visite=<id>`). Accueil : au survol d'un continent du globe, pastille « Visites
  thématiques », menu circulaire (croix au centre) ; rangée de boutons pour le clavier. À faire : visites d'un continent à l'autre.
- Retours de l'utilisateur sur dev (7 décembre 2026, version 706d9c8), traités le 7 décembre (à revoir par l'utilisateur) :
  globe pixelisé au zoom → tuiles de détail (Natural Earth II 1:10 m, option `detail` de `refonte/globe/terre.js`) ; fondu au noir
  en changeant de continent → photo du globe transmise à la page suivante (pas de voile) ; nuages pixelisés → dessinés plus fins ;
  visites arrêtées par les événements → lecture étape par étape sans pause, frise des années de la visite avec repères
  (événements, étapes), case « frise simple » dans les réglages. La pause sur événement reste en exploration libre hors visite.
  La croix du panneau de visite quitte la visite. À mesurer : poids des tuiles chargées sur téléphone (9 tuiles en 3 × 3, de 29 à 220 Ko chacune, 77 Ko en médiane).
- Mesurer la fluidité sur un vrai ordinateur et un vrai téléphone (objectif 60 / 30 images/s) ; Safari non testé.
- Moteur B (MapLibre) abandonné (évaluation du 6 décembre 2026) : le moteur des films suffit pour l'exploration libre.
- Entrées (6 décembre 2026, demande de l'utilisateur) : les six continents ouvrent le globe partout (accueil, menu, liens ; règle
  `atlasHref` du kit) quand la vue monde est publiée ; les anciennes cartes restent en réserve (`carte:<continent>`, lien discret
  de l'écran de fin des résumés). Le globe a ses modes Essentiel / Complet (bouton de la frise et Réglages, mémorisés) ;
  le choix de l'accueil reste masqué quand le globe est publié.
- Frontières des résumés moins précises que celles des cartes (nombreuses lignes droites, ex. Europe avant l'an 1000) : remarque
  de l'utilisateur du 6 décembre 2026, « on reverra après ». Cause à vérifier (densification et quantification dans
  `monde/outils/extraire.js`, simplification des tracés).

## 2. Contenus
- `corrections/A_RELIRE.csv` : 587 lignes de l'audit du 28 novembre non appliquées ou à relire.
- `refonte/A_FAIRE_PLUS_TARD.md` : sujets non traités, faits retirés faute de source et à rétablir avec source (par exemple la
  capitale de la Papouasie occidentale, le chemin de l'Australie vers la pleine indépendance).
- Quatre événements africains ajoutés le 1er décembre (Kimpa Vita 1704, abolition en Tunisie 1846, Tewodros II 1855, ANC 1912)
  reposent sur la vérification du 29 novembre : à relire.
- 54 événements majeurs sans image.
- Film : les bornes de 20 États ont été alignées sur les fiches Wikipédia (`antiquite/prep.py`, bloc `OVR.update`). L'Empire kouchan,
  qui n'était plus dessiné du tout (borne de début placée après la fin des tracés), est rétabli de 30 à 237. Régénérer les tracés
  demande Cliopatria (`docs/MIGRATION.md`, étape 6).

## 3. Interface
- Relecture visuelle complète (planches de captures) faite pour l'Europe et l'Océanie ; **à faire pour l'Afrique, l'Asie, l'Amérique
  du Nord et l'Amérique du Sud** (environ une heure par carte ; chaque relecture a trouvé des défauts).
- Défauts connus, non corrigés : le panneau « Ce qui change » reste ouvert en mode Complet tant qu'on ne le ferme pas ; une
  infobulle de survol peut apparaître pendant qu'un carton est affiché.
- Jamais testé : tablette, vrai téléphone, vrai processeur graphique.
- Dernier audit complet par clics réels : voir la fin de `docs/JOURNAL.md`.
- **Revue Impeccable du 7 décembre 2026** (accueil 25/36, films 27/40 ; détail dans `.impeccable/critique/`) : erreurs évidentes
  corrigées ; décisions de l'utilisateur appliquées le 7 décembre (accroche « Des premiers outils de pierre au monde actuel »,
  avertissement de fin en une ligne + lien, « Ancienne carte » en petit au pied du menu) et quatre groupes de propositions faits
  (envie d'explorer, téléphone, espaces morts et lisibilité, fluidité). Questions éditoriales tranchées par l'utilisateur le 7 décembre (préambule : le « court film, Le peuplement de la Terre » ; suffixe
  « (région) » retiré des étiquettes de l'accueil). Non corrigé : au téléphone, le panneau de visite rétrécit quand l'introduction
  laisse place à la première étape (voulu) ; « 2026 » colle au bord droit de la frise au téléphone (mineur).
- **Retours du 7 décembre (soir)** traités : nuages variés et posés sur le globe, zone dégagée de taille fixe en kilomètres, film qui
  continue quand on bouge la caméra (« Revenir au film »), entrée Accueil du menu, images et cartons près du lieu sur grand écran.
  À juger par l'utilisateur sur un vrai écran : rendu et fluidité des nuages (contrôlés seulement en rendu logiciel).

## 4. Site
- Signalements : choisir la boîte de réception et régler `ATLAS_SIGNAL` (voir `docs/MIGRATION.md`, G3). Pas de drapeau sur l'accueil ni
  dans le film pour l'instant (non demandé).
- Pages « À propos », crédits, mentions légales, 404 ; licence ; polices et bibliothèques en local (selon G4).
- Mettre un bandeau « cette page a déménagé » sur les anciens artefacts claude.ai, si l'utilisateur le souhaite.

## 5. Retours de l'utilisateur après visionnage de `dev` en ligne (1er décembre 2026) — à traiter après les tâches « avant `main` » en cours
### Accueil « Le peuplement de la Terre »
- Jugé très bon et immersif : ne rien casser.
- Ajouter, quand elles existent, des images de sites fossiles ou de traces d'Homo sapiens et de ses prédécesseurs en même temps que les
  étapes (il y a la place à l'écran).
- Musique : un peu plus forte, pour réduire l'écart avec le volume du système.
### Film « Le monde antique » — état au 2 décembre 2026
Fait : frise et bande des actes glissables partout ; musique de l'accueil (normalisée à −18 LUFS), coupée et remplacée par un tic-tac
pendant les retours en arrière ; États cités par le sous-titre en surbrillance, État absent esquissé avec sa date ; villes citées
placées sur la carte (antiquite/lieux.json, 10 villes ; compléter avec `python3 tools/lieux_film.py` depuis un codespace) ; étincelles
calées sur la phrase qui les cite ; bulle d'information au survol en pause.
Reste : symboles et flèches (guerre, union, commerce, chasseurs-cueilleurs, agriculteurs) ; images Commons (film et accueil) ;
reprise fine de l'horloge quand une phrase cite une date hors du plan (ex. « Carthage, fondée en 814 » dit à 960 av. J.-C.).
### Film « Le monde antique » (demandes initiales)
- Musique : reprendre celle de l'accueil ; interruption et bruit de tic-tac lors des retours en arrière ; volume normalisé entre les deux pistes.
- Frise du bas : pouvoir placer le curseur où l'on veut. Aujourd'hui, un déplacement pendant la lecture ramène au début du chapitre.
- Symboles sur la carte : flèches et pictogrammes de guerre, d'union, de commerce, etc., et pour les chasseurs-cueilleurs, les agriculteurs, etc.
- Synchronisation : nombreuses désynchronisations signalées (étoile qui scintille sans rien de particulier dans le texte, ou avec
  retard ; États qui disparaissent alors que la phrase parle encore d'eux, ou l'inverse). Revoir globalement la synchronisation
  frise / image, jugée trop imprécise.
- Mettre en surbrillance ou faire clignoter les États dont parle le texte.
- Quand on bouge le globe, la pause est bien venue ; proposer alors des informations au survol des États, avec image si possible
  (exemple donné : l'Égypte).
- Images Wikimedia Commons, comme dans les cartes, quand il y en a.
### Sources d'images libres à explorer
- Liste de banques d'images libres de droits ou sous licence de partage tenue par l'INHA :
  https://www.inha.fr/actualites/la-recherche-dimages-libres-de-droits/ (proposée par l'utilisateur ; non encore consultée).

