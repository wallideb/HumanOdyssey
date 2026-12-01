# Notes de continuité — agent « kit » (mission K)

État au 29 novembre 2026 : mission terminée.

## Livré (`refonte/ui/`)
- `atlas-kit.css` (26,5 Ko), `atlas-icons.js` (4,9 Ko, 51 icônes), `atlas-menu.js` (13,4 Ko) : 44,8 Ko au total (plafond 45 Ko : marge de 160 octets seulement).
- `demo.html` (scène carte, scène espace, planche des composants en clair et en sombre), `README.md` (inclusion, jetons, balisage, fonctions).
- Captures : `refonte/captures/kit-{carte,menu,espace,planche}-{1440,390}-{clair,sombre}.png`, `kit-montage-390.png`.

## Choix faits seul
- Jetons tous préfixés `--ak-` (les cartes ont déjà un `--sea` de carte, différent de l'océan de DESIGN.md) ; alias possibles, voir README.
- Or : `--ak-gold` (#b87a05 en clair) ne passe pas AA en texte sur papier (3,4:1) ; ajout de `--ak-gold-ink` (#855600, 6:1) pour le texte et de `--ak-pri` (#e9b43c, texte sombre 9:1) pour le bouton primaire. Même logique pour `--ak-red-ink`.
- Aucun texte sous 12,5 px, y compris les étiquettes mono.
- Menu : films en lignes (nom + phrase), six cartes en tuiles par ordre alphabétique (ordre neutre), sans phrase par continent (rien à affirmer sans source) ; sous-titre commun « de l'an 1000 à aujourd'hui ».
- Silhouettes tirées de `world-atlas` 110 m (Natural Earth), 140 à 390 octets ; Russie coupée à 62° E (comme la carte d'Europe), Groenland avec l'Amérique du Nord.
- Fondu d'entrée en CSS pur (`html::before`, depuis le noir) : fonctionne dans un fragment sans `<body>` ; classe `ak-noveil` pour le couper.
- Progression entre artefacts : paramètre `vu=` transporté dans l'adresse puis retiré au chargement (origines différentes par artefact). À inclure avant le moteur.
- Petits comportements ajoutés hors liste : `akToast`, `akSeg`, `akIdle`, `atlasShape`, `atlasGo`, `akIcons`, dock, liens illustrés (« La suite »).

## Vérifié
- Playwright : aucune erreur de page, pas de défilement horizontal à 1440 et 390, clair et sombre ; menu au clavier (Entrée, Tab en boucle, Échap, retour du focus), clic extérieur, bascule segmentée aux flèches, toast, liens `data-atlas`, `ATLAS_SAME_TAB`, nettoyage de `vu=`.
- Polices : Google Fonts injoignable ici ; les captures injectent les vraies polices (paquets `@fontsource`) depuis le dossier temporaire.

## Limites et pièges
- Non testé : navigateur réel sans `backdrop-filter`, Safari, lecteur d'écran ; le fondu de sortie `ATLAS_SAME_TAB` n'est testé que jusqu'à la pose des liens (pas de navigation réelle).
- Planche 1440 non revue à l'œil après les deux dernières retouches (horloge sur une ligne, toast statique de la démo).
- `.ak-btn.ak-glass`, `.ak-chip.ak-glass`, `.ak-seg.ak-glass` : fond de verre fort, sans changement de fond au survol.
- Le fond de carte de `demo.html` est injecté par un script temporaire (symbole SVG `#d-fond`) : ne pas le retirer à la main.
- Frise sur téléphone : les segments d'ère ne sont plus cliquables (barres indicatives) ; l'ère se lit dans l'horloge.
- Le mode Essentiel / Complet n'a pas de place dans la barre haute à 390 px : à loger dans le centre d'exploration (M2).
- Budget de poids presque épuisé : toute évolution demandera de retirer quelque chose (candidats : icônes `temps`, `reglages`, `ressource`).
