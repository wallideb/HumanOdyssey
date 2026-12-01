# Notes — mission F, film « Le monde antique » (`antiquite/`)

Sauvegardes : `saves/1129-1700-avant-film.tgz` (départ), `saves/1129-1724-film-moteur.tgz`, puis `film-final`.
Construction : `cd antiquite && python3 film_data.py && python3 build.py` → `Le-monde-antique.html` (1,9 Mo, fragment) et `build/test.html`.
À publier avec deux fichiers voisins : `terre_4096.jpg` et `terre_8192.jpg` (copiés dans `antiquite/`, liens dans `build/`).

## Choix arrêtés (personne à qui demander)
- Moteur réécrit dans `src.html` ; `build.py` recopie en ligne le kit (`refonte/ui` : CSS, icônes, menu avant le moteur), `terre.js` et `terre_2048.js`. Le fond `accueil/land.js` et la texture procédurale ne servent plus (côtes vectorielles 1:110 m retirées : elles ne suivaient pas la texture 1:50 m).
- Deux canvas : `#terre` (module `terre.js`) et `#cv` (tracés 2D transparents, densité de pixels ≤ 2). Modèle de caméra, aplatissement (fondu croisé des tracés comme de la texture), fondus de tracés, halos, étincelles et retours en arrière repris tels quels ; minutage et narration inchangés (`stateAt` recopié sans retouche).
- Textures fines : `FILM_TEXTURES` en tête du script (chemins relatifs ; `null` pour rester en 2048). `?gl=force` dans l'adresse garde WebGL même émulé (tests).
- Tout l'affichage est dérivé du seul temps du film (carton, bandeau, étincelles d'écriture, sous-titre, rappel de carte) : plus de minuterie ; un saut reconstruit tout. Les étincelles s'allument à l'instant du film où l'horloge atteint leur date pour la première fois.
- Carton de tournant : sur le côté gauche (sous l'horloge sur téléphone), 5 s avec barre d'avance et bouton « Continuer » ; bloc image alimenté par `film_images.json` (clé = titre exact du tournant ; absent ou vide : rien ne change ; image qui ne charge pas : bloc retiré).
- Liens profonds : `#plan=N` (numéro à partir de 1), `#annee=-323` (première fois que l'horloge atteint l'année) ; lus au chargement (film placé, en pause) et sur `hashchange` ; `#plan=` tenu à jour à chaque plan. Reprise : `atlasProgress`, clé `reprise.antiquite` = `plan=N`, effacée à la fin ; préférences `antiquite.son`, `antiquite.st`.
- Écran-titre : globe décalé à droite (au-dessus du texte sur téléphone), travelling de 1,9 s vers le premier plan au départ (supprimé en mouvement réduit). Les deux avertissements d'origine (sources inégales, frontières reconstruites) sont conservés mot pour mot dans un volet replié « À savoir ».
- Écran de fin : six cartes (Asie, Europe, Afrique, Amérique du Nord, Amérique du Sud, Océanie), accroches tirées de la narration, lien `#annee=1000`. Rappel discret pendant les 9 dernières secondes de chaque acte : I, II, VI → Asie ; III → Océanie ; IV → Afrique ; V, VIII → Europe ; VII → Amérique du Nord.
- Fiche d'un territoire (clic sur un État ou un halo, met en pause) : panneau du kit, « En savoir plus » (Wikipédia ou source), « Et ensuite ? Carte de … » (continent déduit des coordonnées, approximation : `regionOf`), « Reprendre le film ».
- Pas de musique (le film d'origine n'en avait pas ; seuls les tintements des foyers d'écriture). `musique/Antiquite-musique-essai.mp3` existe mais n'a pas été intégrée (non demandé).
- Seul texte retouché : « À propos », ligne du fond de carte (« relief et côtes actuelles … Natural Earth, domaine public »). Durée affichée calculée : « Environ 13 minutes » (13 min 39 ; l'ancien écran disait 12).

## Outils (`antiquite/tools/`)
- `test_film.js` : cartons (aucun réaffichage après pause, « Continuer », saut, retour, reprise), reconstruction exacte sur 60 instants, clavier, barre, fiche, images, fin, liens profonds, reprise, trois tailles, mouvement réduit. Journal : `build/test_film.log`.
- `fps.js` (images par seconde par plan), `prof.js` (temps d'un saut), `captures.js` (captures dans `refonte/captures/film-*`), `fumee.js` (essai rapide).
- API de test : `window.__film` (`seek`, `advance(dt)` déterministe, `LOG`, `locate(nom)`, `images`, `view()`…).

## Pièges
- Sans carte graphique, `terre.js` rend en canvas 2D (≈ 130 000 pixels agrandis) : image floue dans les captures ordinaires, et des pointes de 0,4 à 1,6 s viennent de ce repli quand la machine est chargée. Capture en vrai WebGL : `FILM_URL=http://localhost:8765/test.html?gl=force FILM_GL=1 node tools/captures.js 1440 900 webgl lecture` (serveur `python3 -m http.server 8765` dans `build/`).
- Les polices locales de `build/test.html` viennent du dossier temporaire de la session (`@fontsource`) ; absentes, les captures retombent sur les polices du système.
- Les territoires ne sont pas atteignables au clavier (canvas) ; tout le reste l'est.

## État au 29 novembre 2026 (fin de mission)
- Fait : les 7 points de la mission. Tests `tools/test_film.js` : 67 vérifications réussies, 0 échec, 0 erreur de console (1440×900, 1280×720, 390×844, mouvement réduit).
- Captures regardées : `refonte/captures/film-{titre,lecture,carton,fiche,barre,fin,repos}-1440.png`, `film-{reprise,bandeau}-1280.png`, `film-{titre,lecture,carton,fiche,fin}-390.png`, `film-lecture-webgl.png` (vrai rendu WebGL, émulé).
- Mesures (machine sans carte graphique, 2 cœurs partagés, donc repli 2D de la Terre) : 5,5 à 15 images/s en lecture à 1440×900 (ancien film dans les mêmes conditions : 7,5 à 17,5) ; par image, 11 à 60 ms pour le repli 2D de la Terre, 3 à 15 ms pour les tracés et l'interface ; saut + reconstruction : médiane 20 à 30 ms, pointes de 0,2 à 1,6 s dues au repli sous charge. Aucune mesure sur un vrai GPU.
- Bug « boucle après Continuer » : non reproduit dans le film (l'ancien film n'avait pas de bouton « Continuer ») ; le carton dépend maintenant du seul temps du film et le test garantit qu'il ne revient ni après pause, ni après « Continuer », saut, retour ou reprise.

## Reste à faire ou à décider
- Vérifier sur un vrai navigateur avec GPU (fluidité, textures 4096 / 8192, plein écran dans un artefact, sons).
- `film_images.json` (autre agent) : rien à changer dans le moteur ; relancer `build.py`.
- Demandes au kit : une icône « sous-titres » (dessinée ici en ligne) ; un rappel d'ouverture du menu (`onOpen`) pour mettre le film en pause sans écouter le clic.
- Idées non faites : musique, fiche atteignable au clavier, vignettes d'image dans l'aperçu de la barre.
