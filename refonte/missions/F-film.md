# Mission F — le film « Le monde antique » (dossier `antiquite/`)

Lis `refonte/SPEC.md`, `refonte/DESIGN.md`, `refonte/ui/README.md` (kit commun : jetons, composants `ak-`, icônes, menu de l'atlas, liens), `refonte/globe/README.md` (rendu WebGL haute résolution de la Terre), puis le film actuel : `antiquite/src.html` (moteur), `film_data.py` (plans, narration, cartons), `build.py`, `tools/*.js` (tests). Sauvegarde d'abord : `tools/save.sh avant-film antiquite`.

Demande de l'utilisateur : planète et espace en plein écran avec une meilleure résolution ; interface moderne, inspirée du jeu vidéo et du cinéma ; « les films doivent donner envie d'aller fouiller la suite, rends leur défilement et la navigation parfaits » ; tout doit être fluide ; corriger les bugs de lecture.

## À faire

1. **Image** : remplace le rendu pixel du globe par `refonte/globe/terre.js` (texture 2048 intégrée ; 4096 et 8192 chargées depuis des fichiers voisins `terre_4096.jpg` / `terre_8192.jpg`, URL configurables en tête de fichier ; copie-les dans `antiquite/` pour les tests). Scène en plein écran (`100dvh`, bord à bord), fond d'espace, tracés historiques et étiquettes nets en haute densité de pixels. Conserve exactement le modèle de caméra, l'aplatissement globe → carte, les fondus de tracés, les halos, les étoiles d'écriture, les retours en arrière visibles.
2. **Interface de lecteur de cinéma** (composants du kit) : écran-titre (titre, phrase d'accroche, durée, « Commencer », reprise « Reprendre à l'acte N » si une lecture a été interrompue, choix du chapitre parmi les actes) ; commandes qui s'effacent après 3 s sans geste pendant la lecture et reviennent au moindre mouvement ; barre de progression par actes avec repères des tournants, aperçu (année + titre du plan) au survol, clic et glisser pour se déplacer n'importe où, l'état du film étant alors reconstruit exactement (année, caméra, cartons, sous-titres, sons) ; précédent / suivant (plan), vitesse (0,75×, 1×, 1,5×), sous-titres, son, plein écran ; raccourcis clavier (Espace, ← →, F, M, C, ?) avec aide ; téléphone : mêmes fonctions, gestes simples.
3. **Rythme et fluidité** : aucune saccade (mesure les images par seconde sur tout le film avec `tools/fps.js` adapté, et le temps de reconstruction après un saut) ; transitions douces entre plans ; cartons de tournant lisibles sans masquer l'événement ; pause propre (glisser / molette pour explorer, « Reprendre »).
4. **Donner envie de fouiller** : en pause ou au clic sur un territoire, fiche courte avec « En savoir plus » ; écran de fin « La suite » : cartes par région (Asie, Afrique, Europe, Amériques, Océanie) avec une phrase d'accroche tirée du film (« Que devient… ? ») et lien profond vers la carte à l'an 1000 (`#annee=1000`), plus « Revoir » et l'accueil ; pendant le film, discret rappel en fin d'acte de la carte correspondante. Liens via le menu de l'atlas du kit.
5. **Images** : prévois le bloc image du carton de tournant, alimenté par `antiquite/film_images.json` (SPEC §5 ; fichier écrit plus tard par un autre agent ; teste avec une image locale ; rien ne change si le fichier est absent ou vide).
6. **Liens profonds** `#plan=` / `#annee=` (SPEC §3), reprise mémorisée.
7. **Bugs** : l'utilisateur signale, sans préciser la page, une « boucle sur un événement avec réaffichage du même événement après avoir mis "Continuer" ». Vérifie qu'aucun carton ne se réaffiche après une pause, un saut, un retour en arrière ou une reprise ; écris un test qui le garantit.

Ne modifie pas les textes de narration ni les dates (vérifiés par l'utilisateur), sauf faute manifeste (à signaler).

## Tests et sortie

- `python3 film_data.py && python3 build.py` → `antiquite/Le-monde-antique.html` (fragment d'artefact, fichier unique, sauf textures voisines) et `build/test.html`.
- Playwright : parcours complet, sauts aléatoires, clavier, téléphone 390×844, 1280×720, 1440×900 ; aucune erreur de console ; captures dans `refonte/captures/film-*.png` (écran-titre, lecture, carton, pause avec fiche, barre survolée, fin), que tu regardes et corriges jusqu'à un résultat vraiment soigné.
- Sauvegardes intermédiaires `tools/save.sh film-<etape> antiquite`. Notes : `refonte/notes/film.md`. Rapport final : 15 lignes au plus.
