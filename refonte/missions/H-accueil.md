# Mission H — l'accueil : « Le peuplement de la Terre » et la porte d'entrée de l'atlas (dossier `accueil/`)

Lis `refonte/SPEC.md`, `refonte/DESIGN.md`, `refonte/ui/README.md` (kit commun), `refonte/globe/README.md` (Terre WebGL haute résolution), puis la page actuelle `accueil/Atlas-des-histoires-humaines.html` (c'est le fichier source, à modifier directement ; `accueil/src.html` est périmé). Sauvegarde d'abord : `tools/save.sh avant-accueil accueil`.

Demande de l'utilisateur : planète et espace en plein écran avec une meilleure résolution ; interface moderne et attrayante, inspirée du jeu vidéo et du cinéma ; les films doivent donner envie d'aller fouiller la suite, défilement et navigation parfaits ; tout doit être fluide et donner envie d'y revenir ; corriger les bugs de lecture, en particulier : « boucle sur un événement avec réaffichage du même événement après avoir mis "Continuer" » (la page a un bouton « Continuer » : reproduis le défaut, trouve la cause, corrige, et écris un test qui le garantit).

## À faire

1. **Image** : Terre en plein écran avec `refonte/globe/terre.js` (texture 2048 intégrée ; 4096 / 8192 depuis des fichiers voisins, URL configurables en tête de fichier ; copie-les dans `accueil/` pour les tests), fond d'espace, routes de migration, repères et étiquettes nets. Conserve le contenu (étapes, textes, dates, repères : vérifiés par l'utilisateur, ne pas les modifier sauf faute manifeste à signaler).
2. **Le film du peuplement, façon cinéma** : ouverture (titre de l'atlas, une phrase, « Commencer »), lecture continue avec pauses aux étapes, barre de progression par étapes avec aperçu, précédent / suivant, clavier (Espace, ← →, F, M), commandes qui s'effacent en lecture, reprise là où l'on s'était arrêté, lien profond `#etape=`. Exploration libre en pause (glisser, zoomer), puis reprise.
3. **Musique** : `antiquite/musique/Peuplement-musique-4min.mp3` (approuvée par l'utilisateur, à garder telle quelle), chargée comme fichier voisin `peuplement-musique.mp3` (copie-la dans `accueil/`), en boucle avec fondu, **uniquement après un geste**, bouton son toujours visible, volume doux, coupée quand l'onglet est masqué ; si le fichier ne charge pas, le bouton disparaît sans erreur.
4. **La porte d'entrée** (`#explorer`) : à la fin du film, et accessible à tout moment (« Passer »), un choix des explorations qui donne envie : le film « Le monde antique » puis les six cartes « Royaumes et empires », chacune en carte illustrée (silhouette ou vue du globe centrée sur le continent, période couverte, une phrase d'accroche, état « déjà visité », « reprendre »). Explique en une ligne les deux façons de lire (Essentiel / Complet). Liens par le menu de l'atlas du kit (`ATLAS_LINKS`, SPEC §3). Pied de page : sources, crédits, avertissement (reprends le contenu existant).
5. **Téléphone** (390×844) : mêmes fonctions, textes lisibles, aucune superposition.

## Tests et sortie

- Playwright : parcours complet du film, « Continuer » à chaque étape (aucune étape ne revient), sauts, clavier, liens vers les huit pages, son (après geste), 390×844 / 1280×720 / 1440×900, aucune erreur de console ; mesure des images par seconde ; captures `refonte/captures/accueil-*.png` (ouverture, étapes, pause, choix des explorations, téléphone), que tu regardes et corriges jusqu'à un résultat vraiment soigné.
- La page reste un fragment d'artefact en fichier unique (sauf textures et musique voisines).
- Sauvegardes intermédiaires `tools/save.sh accueil-<etape> accueil`. Notes : `refonte/notes/accueil.md`. Rapport final : 15 lignes au plus.
