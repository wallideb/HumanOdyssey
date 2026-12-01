# Mission K — kit d'interface commun (dossier `refonte/ui/`)

Tu crées le socle visuel partagé par toutes les pages de l'atlas (accueil, film, six cartes), pour qu'elles aient exactement la même identité. Lis d'abord `refonte/SPEC.md` et `refonte/DESIGN.md`, charge la compétence `frontend-design`, puis regarde rapidement l'existant pour t'y raccorder : `ux.css`, `asie/head.html` (CSS et structure des cartes), `antiquite/src.html` (film), `accueil/Atlas-des-histoires-humaines.html`.

## Livrables (tu n'écris que dans `refonte/ui/`)

1. `atlas-kit.css` — jetons (scène sombre, thème clair et thème sombre des cartes, selon DESIGN.md ; attributs `data-theme` et `prefers-color-scheme`), typographie, et composants préfixés `ak-` (aucune collision avec les classes existantes) : panneau de verre, bouton (primaire, discret, icône seule), puce, bascule segmentée (Essentiel / Complet), interrupteur, carte de fonctionnalité (icône, nom, phrase, état actif), carton d'événement avec bloc image et crédit, feuille montante (téléphone), panneau latéral, infobulle, barre de frise (segments, graduations, curseur), horloge (année géante), toast, voile de transition de page, états `:focus-visible`, barres de défilement fines, `prefers-reduced-motion`.
2. `atlas-icons.js` — un jeu d'icônes cohérent en SVG en ligne (trait 1,75 px, grille 24) : `akIcon("nom")` renvoie la chaîne SVG. Au minimum : menu, accueil, film, globe, carte, lecture, pause, précédent, suivant, vitesse, recherche, calques, langues, deux-mondes, visite (boussole), essentiel, complet, image, source (livre), lien, partager, fermer, plein-écran, son, son-coupé, plus, moins, recadrer, info, aide, chevrons, flèche-suite, repère de lieu, drapeau, reprise.
3. `atlas-menu.js` — composant autonome (sans dépendance) :
   - `const ATLAS_LINKS={…}` : la seule occurrence des huit URL de SPEC §3 ; `atlasHref(cle, hash)` ; attribut `data-atlas` géré automatiquement (liens internes : nouvel onglet dans un artefact ; prévoir un drapeau global `ATLAS_SAME_TAB` qui, s'il vaut vrai, navigue dans le même onglet avec un fondu de sortie puis d'entrée) ;
   - `atlasMenu({page:"asie", mount:element})` : bouton « Atlas » + panneau listant l'accueil, le film et les six cartes, chacune avec une petite vignette (silhouette du continent en SVG très simplifié, quelques centaines d'octets chacune ; tu peux les tirer de `node_modules/world-atlas` s'il est installé quelque part sous `/home/claude`, sinon les dessiner à gros traits), le nom, une phrase, et l'état « visité » ; page courante mise en évidence ; fermeture par Échap et clic extérieur ; piège à focus correct ;
   - progression locale : `atlasProgress.visit(page)`, `.get()`, `.set(cle,valeur)` (reprise de lecture, visites terminées) dans `localStorage`, toujours sous try/catch, la page fonctionnant sans ;
   - fondu d'entrée de page.
4. `demo.html` — page de démonstration qui montre tous les composants sur un fond de carte et sur un fond d'espace, en clair et en sombre ; captures Playwright (1440×900 et 390×844, clair et sombre) rangées dans `refonte/captures/kit-*.png`, que tu regardes toi-même et corriges jusqu'à ce que ce soit vraiment beau et net.
5. `README.md` — mode d'emploi court : comment inclure le kit (les pages sont des fichiers uniques : le CSS et le JS sont recopiés en ligne par les scripts de construction), liste des classes et fonctions, exemples de balisage pour chaque composant.

## Exigences

- Poids total (CSS + JS) sous 45 Ko non compressés. Aucune ressource externe en dehors des polices Google (Young Serif, Instrument Sans, JetBrains Mono).
- Contrastes AA ; cibles tactiles ≥ 40 px ; tout au clavier.
- Qualité visuelle élevée : c'est la signature de l'atlas. Sobre, cinématographique, précis ; pas de néon, pas de dégradé violet.
- Tiens `refonte/notes/kit.md`. Rapport final : 15 lignes au plus (fichiers, API, limites).
