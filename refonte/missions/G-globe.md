# Mission G — la Terre en haute résolution (dossier `refonte/globe/`)

L'utilisateur demande : « planète et espace en plein écran, meilleure résolution ». Aujourd'hui l'accueil et le film dessinent le globe en canvas 2D pixel par pixel avec une texture de 2048×1024, ce qui limite la finesse. Tu écris un module de rendu WebGL réutilisable par le film (`antiquite/src.html`) et par l'accueil (`accueil/Atlas-des-histoires-humaines.html`). Lis d'abord `refonte/SPEC.md`, `refonte/DESIGN.md`, puis le rendu actuel du film (fonctions de caméra, de projection, d'aplatissement entre z 2,25 et 2,8, textures TEX/TEXc) et celui de l'accueil, pour que ton module puisse les remplacer sans changer leur modèle de caméra.

## Livrables (tu n'écris que dans `refonte/globe/`)

1. **Textures étalonnées** à partir de `refonte/terre/` (Natural Earth, domaine public) : `terre_2048.jpg`, `terre_4096.jpg`, `terre_8192.jpg` — océans assombris et désaturés pour un rendu « vu de l'espace » (bathymétrie encore lisible), terres légèrement adoucies pour que des aplats de couleur translucides (territoires historiques) restent lisibles par-dessus, relief ombré conservé, léger grain cuit dans l'image. Vise ≤ 350 Ko, ≤ 1,4 Mo, ≤ 5 Mo. Attention à la mémoire (8 Go) : traite par bandes si besoin.
2. `terre.js` — module sans dépendance :
   - `createTerre(canvas, options)` → objet avec `render(camera)`, `resize()`, `setTexture(url|image)`, `destroy()` ;
   - caméra identique à celle du film : centre (lon, lat), zoom z, et taux d'aplatissement (globe orthographique → carte équirectangulaire tournée, en fondu) ; expose les mêmes fonctions de projection (`project(lon,lat)` → x,y,visible et son inverse) que celles dont le film et l'accueil ont besoin pour dessiner leurs tracés vectoriels sur un canvas 2D superposé, avec un calage au pixel près (vérifie-le : côtes vectorielles superposées à la texture) ;
   - rendu : sphère texturée avec filtrage anisotrope et mipmaps, halo atmosphérique discret au limbe, léger assombrissement vers le bord, **fond d'espace** (champ d'étoiles procédural fixe, fin, non clignotant, à faible parallaxe quand la Terre tourne ; très légère nébulosité, pas de violet) ; rien qui bouge en permanence sans geste ;
   - chargement progressif : texture 2048 intégrée (URI de données) affichée immédiatement, puis 4096, puis 8192 seulement si `MAX_TEXTURE_SIZE` ≥ 8192, écran large et pas d'économie de données ; les grandes textures sont des fichiers voisins (`terre_4096.jpg`, `terre_8192.jpg`) dont l'URL est configurable ; si elles ne chargent pas, on reste sur la précédente sans erreur ;
   - netteté : gère `devicePixelRatio` (plafonné à 2), plein écran `100dvh`, redimensionnement ;
   - repli automatique en canvas 2D (rendu actuel) si WebGL est indisponible ou si le contexte est perdu.
3. `demo.html` — démonstration plein écran : glisser pour tourner, molette pour zoomer jusqu'à l'aplatissement, côtes vectorielles superposées pour contrôler le calage, compteur d'images par seconde. Captures (1440×900 et 390×844) à plusieurs zooms dans `refonte/captures/globe-*.png` ; regarde-les et corrige jusqu'à un rendu vraiment beau (comparaison avec le rendu actuel du film : `antiquite/build/test.html`).
4. `README.md` — API, intégration dans une page en fichier unique, repères de performance mesurés (Chromium sans tête utilise un rendu logiciel : indique la mesure et ce qu'on peut en déduire), limites connues.

## Exigences

- Fluidité : pas de recalcul par pixel côté processeur ; un seul appel de dessin pour la Terre. Mesure les images par seconde.
- Aucune ressource externe. Aucune erreur de console. 
- Tiens `refonte/notes/globe.md`. Rapport final : 15 lignes au plus (API, tailles, mesures, limites).
