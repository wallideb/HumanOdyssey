# Notes de continuité — agent « cartes » (M2)

État au 30 novembre 2026. Les six cartes sont construites avec les **données vivantes** (`asie`, `src`, `europe`, `amnord`, `amsud`, `oceanie`).

## Ce qui a été fait

- **Architecture** : habillage par surcouche. `moteur/css/m2.css` (chargé en dernier ; le kit `refonte/ui/atlas-kit.css` est recopié en tête) et `moteur/js/m2.js` (inséré après `twoworlds.js`, à l'emplacement `/*TW*/` : il s'appuie sur tout le reste). Les identifiants du DOM (ENGINE_NOTES §4) sont conservés. `css/m1.css` reste (règles de mode), son habillage provisoire est recouvert.
- **Kit** : `atlas-icons.js` + `atlas-menu.js` recopiés dans un `<script>` distinct placé avant le moteur ; `js/atlas_links.js` n'est plus inclus (fichier laissé en place, inutilisé) ; `js/liens.js` ne garde que `atlasA()` et le montage du menu du kit (`#atlasb` et `#atlasmenu` sont posés sur le bouton et le panneau du kit).
- **Carte plein écran** : `#mapwrap` devient la « zone utile » (entre barre haute, dock, fiche et frise) avec `overflow:visible` ; le SVG et le fond pré-rendu débordent jusqu'aux bords de l'écran (marge du fond portée de 25 % à 45 %). Tous les calculs du moteur (cadrage, zoom, carton ancré au repère de la frise) restent valables puisqu'ils se réfèrent à `#mapwrap`. Variables CSS : `--m2-it` (haut), `--m2-il` (gauche), `--m2-ir` (droite), `--m2-ib` et `--m2-fb` (bas, calculés d'après la hauteur réelle de la frise par `m2Layout`). Voiles haut et bas (`.stage::before/::after`) pour garder l'horloge et la frise lisibles quand la carte zoomée passe dessous.
- **Barre haute** : menu de l'atlas du kit (nom du continent), recherche, bascule Essentiel / Complet (`#modesw`, toujours visible, téléphone compris), bouton de thème clair / sombre (`#m2theme`, mémorisé dans `atlas-theme`, pose `data-theme` sur `<html>`).
- **Horloge** : `#yearbig` en haut au centre de la zone utile (ère en capitales dorées, précision des frontières en mode Complet).
- **Dock** (`.ctrls`, à gauche ; barre basse sur téléphone) : Explorer, Visites, Deux mondes (si la carte a des entités `aut`), Langues (Complet), Calques, Légende, Recherche (téléphone), zoom, recadrage, liste / fiche. Icônes du kit, infobulles `data-ak-tip`.
- **Centre d'exploration** (`#m2hub`, bouton `#m2hubb`, touche E) : rappel du niveau de détail avec la bascule, cartes de fonctionnalité (visites avec progression, Deux mondes avec les libellés de `TWCFG`, langues, avant l'an 1000, pays d'aujourd'hui, mouvements et flèches, suivi d'un territoire, film), outils (calques, légende, recherche, copie du lien, comparaison, thèmes, « ailleurs dans le monde », glossaire, sources, aide), avertissement. Sous-vues : liste illustrée des visites (terminée / en cours, barre de progression), choix d'un pays, aide et raccourcis. Les fonctions avancées portent l'étiquette « Complet » en mode Essentiel et y basculent au clic.
- **Première visite** : présentation en trois écrans (frise, dock / centre, Essentiel ou Complet), « Passer » possible (`uxHelp`, textes réécrits) ; pastille dorée sur le bouton Explorer tant que le centre n'a pas été ouvert.
- **Frise** : barre de verre flottante ; ères cliquables (`#eras button[data-era]`, ère en cours marquée) ; repères en traits verticaux colorés par type (majeurs plus hauts : `data-mj`) ; curseur doré (l'ancienne bulle `#ybub`) ; `#range` invisible superposé (clavier et glisser) ; aperçu de l'année ou de l'événement au survol (`.m2peek`) ; vitesse, pauses, thèmes, frise compacte.
- **Carton d'événement** : image en tête (crédit, licence), date, type, titre, texte, « Continuer », « Voir la fiche », source, « Voir sur la carte d'Europe », précédent / suivant et compteur en tête ; trait doré d'ancrage vers le repère de la frise.
- **Fiche** : panneau de verre à droite (feuille montante sur téléphone), résumé en premier, rubriques repliables en titres, sources en bas ; bouton « Tout voir (mode Complet) ».
- **Lecture façon cinéma** : après 3 s sans geste, barre haute, dock, frise et volet d'accueil s'effacent (`akIdle` du kit, `.ak-idle`) ; une fiche ouverte reste. Flou des panneaux coupé pendant la lecture (`--m2-blur:none`).
- **Fin de frise** : écran « La suite » (`#m2fin`, sur `atlas:fin`) : cinq autres cartes à l'an 1000, film, accueil, « Revoir depuis l'an 1000 », prochaine visite non terminée.
- **Progression** (`atlasProgress`) : `reprise.<carte>` (année et mode, mis à jour au fil de la navigation), `visites` (identifiants `carte:id` des visites terminées, posés à la vue d'ensemble de la visite), `fin.<carte>`.
- **Deux mondes** : bouton au dock, carte au centre, compteur en haut à gauche de la carte avec légende des deux couleurs et de la rencontre (jetons `--ak-tw-a/b/x`).
- **Fond en relief** : `refonte/work/outils/relief.py` reprojette `refonte/terre/relief_gris_8192.jpg` dans la projection de chaque carte → `moteur/relief/<carte>.json` (WebP avec transparence, 30 à 135 Ko ; ombres noires, lumières blanches, plaines et océans transparents). Image posée dans le SVG (`#m2relief`) au-dessus des territoires et sous les fleuves, les noms et les repères ; opacité `--m2-relief-o`. Composition ordinaire : un essai en mode de fusion « soft-light » coûtait 6 images par seconde en lecture sur l'Europe, abandonné. Supprimer `moteur/relief/<carte>.json` suffit à retirer le relief.
- **Europe, fiche `roma`** (sans tracé) : s'ouvre par lien profond (`#fiche=roma`) et depuis un événement, reste stable de 1000 à 2000, aucune erreur.

## Choix faits seul (à valider)

- Avertissement « À titre indicatif » : une ligne sous la frise (dépliable au clic comme avant), repris dans le centre d'exploration et dans la page Sources.
- Le libellé « Source : Wikipédia » est conservé sur le carton plutôt que « En savoir plus » (la source reste nommée).
- Le résumé d'ère n'est plus doublé en bandeau quand le volet d'accueil, qui l'affiche déjà, est visible (grand écran).
- Lecteur détachable (`#uxfloat`) masqué : la frise flotte déjà sur la carte (le code reste). Les boutons de l'ancienne barre d'outils (`.uxbtns`) et de l'en-tête (`.hbtns`) sont masqués et déclenchés depuis le dock et le centre.
- Touches + et − : zoom. Touche E : centre d'exploration.
- Sur téléphone, zoom par pincement (boutons + / − retirés du dock), bascule de mode en haut (elle tient à 390 px et à 360 px) et aussi dans le centre.

## Tests

- `refonte/tests/construire.sh` construit désormais les données vivantes dans `refonte/vivant/` (+ `fx/` : images d'essai ; Asie et Europe y reçoivent le champ `aut` provisoire pour essayer Deux mondes). `tout.sh` pointe sur `refonte/vivant`.
- `fonctions.js` : 12 vérifications M2 ajoutées (plein écran, dock, centre, visites, ères, aide, thème, fin de frise, effacement en lecture) ; test du menu adapté au kit.
- `captures.js <page> <carte> [noms]` : série de captures `refonte/captures/carte-<carte>-<nom>.png`, contrôle du défilement horizontal, des textes sous 12,5 px et des erreurs de console. `perf.js <page>` : temps de `setYear` et images par seconde.

## Résultats (30/11, données vivantes)

- `tout.sh rapide` : 12/12 (six cartes, avec et sans images d'essai ; 41 à 58 vérifications par page). À l'arrivée, la batterie M1 passait aussi 12/12 : rien à corriger de l'interruption de M1.
- Lecture complète « Continuer » (`continuer.js`, journal `refonte/work/lecture-m2.log`) : Océanie, Asie (Essentiel, téléphone), Afrique (`--fiche`), Amérique du Sud (`--auto`), Amérique du Nord (`--film=auto`), Europe (Essentiel) : six sur six. `tools/sample.js` sur l'Asie : 278 fiches ouvertes, aucune suspecte, 54 événements, aucune erreur. La batterie longue complète (`tout.sh` sans argument, 1 h 30) n'a pas été relancée.
- `captures.js` sur les six cartes (17 scènes chacune) : aucun défilement horizontal, aucun texte sous 12,5 px, aucune erreur de console.
- Fluidité (Chromium sans carte graphique, 1440×900, lecture continue 6 s) : Europe 59,5 images/s avec relief contre 59,3 avant habillage ; `setYear` 4,6 ms contre 4,4 ms. Amérique du Nord : 56,7 contre 57,8.
- Captures regardées : Asie (accueil, lecture, carton avec image, fiche Essentiel et Complet, centre, visite, introduction, fin, sombre, téléphone), Afrique (Deux mondes, centre sur téléphone), Amérique du Nord (sombre), Europe (fiche `roma`, lecture), Océanie (fiche sur téléphone). Les autres captures de `refonte/captures/carte-*` sont produites mais non regardées une à une.
- `python3 moteur/build.py toutes` a écrit les six pages finales (fragments d'artefact) dans les dossiers vivants.

## Reste à faire

- Images : aucun `x_images.js` dans les dossiers vivants au 30/11 ; le bloc image n'a été vérifié qu'avec l'image d'essai.
- `ux.js` contient toujours les textes d'ère des six cartes (données à sortir du moteur un jour).
- Le bord du cadre géographique reste visible quand la fenêtre est plus large que la carte (terres coupées net) : il faudrait des tracés plus larges que le cadre pour l'éviter.
- `tools/test_data.sh` (moteur figé d'avant refonte) n'est plus à utiliser : `python3 moteur/build.py <carte> --sortie … --charset` le remplace.
- Non fait : action « Voir sur une autre carte » depuis une fiche (le menu de l'atlas ouvre les autres cartes à la même année ; le carton garde le lien vers l'Europe pour les événements marqués).

## Pièges

- Ne pas reconstruire `refonte/vivant/` pendant qu'un test tourne.
- `m2.js` doit rester le dernier module (il lit `#twb`, `.twc`, `TOURS`, `MSW`…).
- `#ticks`, `#evcard`, `#panel` sont régénérés par `innerHTML` : `m2.js` n'y accroche que des observateurs.
- Les règles d'origine portant `!important` (téléphone) imposent `!important` dans `m2.css` pour le dock et les boutons de lecture.
