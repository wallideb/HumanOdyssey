# Notes de continuité — agent « accueil » (mission H)

État au 29 novembre 2026 : mission terminée (page refaite, testée, capturée). Rien n'est publié.

## Organisation des fichiers (`accueil/`)
- `page.html` : **source** de la page (balisage, CSS, script). C'est le seul fichier à modifier, avec `donnees.js`.
- `donnees.js` : textes, dates, repères, routes et sources du film (`INSP`, `CONT`, `contOf`, `STEPS`), extraits tels quels de la page d'avant refonte par script (aucune ressaisie).
- `land.js` : terres (TopoJSON), gardé pour le clic sur un continent du globe.
- `build.py` : `python3 build.py [--polices DOSSIER]` assemble `page.html` + `donnees.js` + `land.js` + kit (`refonte/ui/` : CSS, icônes, menu) + globe (`refonte/globe/terre.js`, `terre_2048.js`) en :
  - `Atlas-des-histoires-humaines.html` : la sortie, fragment d'artefact en fichier unique (625 Ko) ; ne pas l'éditer à la main ;
  - `test.html` : même page en document complet pour les tests (d3 intégré, sans Google Fonts ; `--polices` = dossier des paquets `@fontsource` décompressés, pour des captures avec les vraies polices).
  Le script vérifie que chaque morceau est inséré une fois et que les huit adresses n'apparaissent qu'une fois (`ATLAS_LINKS` du kit).
- Fichiers voisins (copiés ici pour les tests, chemins relatifs réglables dans `CONFIG` en tête du script de `page.html`, ou par `window.ATLAS_ACCUEIL`) : `terre_4096.jpg`, `terre_8192.jpg`, `peuplement-musique.mp3` (copie de `antiquite/musique/Peuplement-musique-4min.mp3`, inchangée).
- `tests/outils.js`, `tests/parcours.js` (suite complète, code de sortie 1 en cas d'échec, journal dans `tests/parcours.log`), `tests/captures.js` (captures `refonte/captures/accueil-*.png` aux trois tailles).
- `sauvegardes/avant-refonte.html` : page d'avant refonte. La consigne de l'orchestrateur limitait mes écritures à `accueil/`, `refonte/captures/`, `refonte/notes/` : je n'ai donc pas lancé `tools/save.sh` (il écrit dans `saves/`).
- `src.html` : périmé, laissé en place, plus utilisé. L'ancien `build.py` est remplacé.

## Ce que fait la page
Une scène plein écran, toujours sombre, à trois états (`data-mode` sur `#scene`) :
1. **ouverture** : titre de l'atlas, première phrase du préambule, durée du film, « Commencer » / « Passer le film » ; « Reprendre à l'étape N » si une lecture a été interrompue ; « Choisir une exploration » d'abord si le film a déjà été vu ; « Lire le préambule » (texte complet d'origine, dans un panneau).
2. **film** : 15 étapes. Planète `terre.js`, routes animées, repères, étiquettes ; horloge (date de l'étape) ; carton (titre, texte, sources, « Continuer » toujours visible, barre d'avance) ; frise par étapes (longueur proportionnelle au temps de lecture, aperçu au survol, clic, balayage au doigt, clavier) ; précédent / lecture / suivant. Clavier : Espace, ← →, Début, Fin, F, M, + − 0, Échap. Les commandes s'effacent après 3 s en lecture (`akIdle`), le bouton son reste visible. Glisser ou zoomer met le film en attente (« vue libre ») ; Espace, lecture ou « Recentrer la vue » reprennent.
3. **explorer** (`#explorer`) : film « Le monde antique » puis les six cartes (ordre alphabétique du menu), chacune avec une vue de la planète centrée sur la région (calculée depuis la texture intégrée), période, phrase, « Déjà visitée », « Reprendre » ; bascule Essentiel / Complet avec une ligne d'explication (le choix est ajouté aux liens : `mode=`) ; survol d'une carte = le globe tourne vers la région ; clic sur un continent du globe = ouverture de sa carte ; pied de page (à propos, avertissement sur l'Antiquité, sources, crédits).
Liens profonds : `#etape=<numéro>` (ouvre l'étape, sans lecture ni musique) et `#explorer` ; adresse tenue à jour par `replaceState`. Progression : `reprise.accueil` (convention du kit), `accueil.film` (film vu), `son`, `mode`, `accueil.astuce`.
Musique : chargée en métadonnées seulement, lancée au premier geste de lecture, boucle avec fondus (entrée, sortie, raccord de boucle), volume 0,3, coupée onglet masqué puis reprise, bouton et touche M, préférence mémorisée ; si le fichier manque, le bouton disparaît.

## Le défaut « Continuer » : reproduction, causes, correction
L'ancienne page n'avait pas de bouton nommé « Continuer » (seulement ◀ Lecture ▶ et « Passer le voyage ») ; les défauts de la même famille y ont été reproduits par script (ancienne page, 1280×720) :
1. **retour différé à l'étape 1** : « Passer l'introduction » armait `setTimeout(startTour, 1500)` jamais annulé ; si l'on avait déjà lancé le voyage ou avancé, la minuterie réaffichait « Les premiers humains » (journal relevé : étape 1, puis étape 1 de nouveau 0,8 s plus tard) ;
2. **réaffichage aux extrémités** : `go()` bornait l'indice puis réécrivait la même étape (← sur la première, → sur la dernière : même carton réaffiché, animation et minuterie relancées, autant de fois que d'appuis) ;
3. **minuterie remise à zéro** à chaque pause / lecture (barre relevée à 33 % avant, 4 % après) : l'étape restait à l'écran et se rejouait ;
4. **horloge murale** : `now - stepT0` comparé à 9 s ; au retour d'un onglet masqué l'étape sautait d'un coup (constaté par lecture du code, non reproductible sans tête).
Correction : plus aucune minuterie. Deux horloges avancées image par image avec un pas borné à 80 ms (`tAnim` pour les animations, `tLect` pour la lecture, arrêtée en pause et en vue libre) ; une seule porte d'entrée `afficher(i)` qui refuse l'étape déjà à l'écran et les indices hors bornes ; « Continuer » ignore un clic arrivé moins de 350 ms après un changement d'étape, mesuré sur l'heure du geste (`event.timeStamp`), pas sur l'heure de son traitement (premier essai fautif, vu en test sur machine chargée).
Garantie : `tests/parcours.js`, blocs A (Continuer à chaque étape aux trois tailles, avec doubles et triples clics : journal 0…14, chaque étape une fois), B (pause, blocage de 1,8 s, lecture automatique complète), C (clics répétés pendant l'avance automatique), D (scénarios 1 et 2 ci-dessus). `window.__accueil.journal` enregistre chaque affichage d'étape.

## Choix faits seul
- Le défilement d'ouverture « générique spatial » du préambule est remplacé par l'écran-titre ; le préambule complet reste accessible (écran-titre et choix des explorations), découpé en trois paragraphes sans changer un mot.
- Avance automatique avec temps de lecture selon la longueur du texte (9 à 20 s par étape, 3 à 4 minutes en tout) ; « Continuer » passe tout de suite à la suite. En pause, « Continuer » avance sans relancer la lecture. Avec « mouvement réduit » : pas d'avance automatique d'office, tracés posés d'emblée.
- Zoom par étape calculé d'après l'écart des repères (1 à 1,42 ; 1,22 au plus sur téléphone) ; points de vue d'origine conservés.
- Musique activée par défaut au premier geste (annoncée sur l'écran-titre : « avec musique »), bouton son toujours visible.
- Plein écran sur le document entier (menu et messages restent visibles) ; bouton masqué si le navigateur ne l'autorise pas (cas probable dans un artefact).
- Clic sur un continent : ouverture immédiate dans le geste (pas après l'animation, pour ne pas être bloqué comme fenêtre surgissante).
- Les repères ne clignotent plus sans fin (trois pulsations).
- Sous 900 px de large : planète en haut, carton en bas, frise compacte à balayer.

## Retouches de contenu à signaler à l'utilisateur
- Dernière étape : « …ou choisissez-le dans la colonne d'exploration » devient « …ou choisissez votre exploration dans la liste » (la colonne n'existe plus).
- À propos : la phrase « Le globe de cette page est une vue satellite stylisée… » n'est plus vraie ; remplacée par un crédit (Natural Earth II, domaine public) ; ajout d'un crédit pour la musique (« composition générée pour cet atlas, libre de droits », d'après SPEC §8).
- Phrases des cartes : reprises de l'ancienne page, sans la période (affichée à part) : « Royaumes et empires d'Afrique, avec un résumé de la préhistoire. », « Empires, califats et routes de la soie. », « Royaumes, empires et États. » ; les trois autres inchangées. Film antique : phrase tirée de l'avertissement existant.
- Aucun texte, date, repère ni source des 15 étapes n'a été modifié.

## Vérifié (Chromium sans tête : rendu 2D de repli de terre.js)
- `tests/parcours.js` : dernier passage, 69 contrôles réussis, 0 échec (`tests/parcours.log`) ; 390×844, 1280×720, 1440×900 ; aucune erreur de console ni de page.
- Images par seconde, rendu 2D de repli, machine partagée (trois passages) : 8 à 16 au bureau (1440×900), 20 à 43 au téléphone pendant un déplacement de caméra ; 0 ou 1 rendu en 1,5 s au repos (rien n'est redessiné quand rien ne bouge). Ces chiffres ne disent rien du débit WebGL réel.
- Captures regardées (trois tours) : ouverture, étape en lecture (commandes effacées), pause en vue libre avec aperçu de frise, dernière étape, choix des explorations, aux tailles bureau, portable et téléphone.

## Limites et pièges
- **Jamais vu sur un vrai processeur graphique** : rendu WebGL, textures 4096 / 8192 voisines et débit réel restent à contrôler sur une vraie machine.
- Page ouverte en `file://` avec WebGL : les `.jpg` voisins sont refusés par le navigateur (on reste en 2048, sans erreur) ; ajouter `js:"terre_4096.js"` dans `CONFIG.textures` si l'on veut la haute résolution hors serveur.
- Un fichier de musique absent laisse la ligne réseau du navigateur dans la console (inévitable) ; aucune erreur de page.
- Non testé : Safari, Firefox, lecteur d'écran, plein écran réel, pincement à deux doigts réel (code présent, testé seulement molette et glisser).
- Le clic sur un continent s'appuie sur `contOf` (grandes zones approximatives, comme avant).
- Demande au kit : aucune évolution nécessaire. `.ak-tip` et `.ak-frise` sont réutilisés avec un contenu propre à l'accueil (frise par étapes `.ac-etapes`).
