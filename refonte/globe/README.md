# terre.js — la Terre en haute résolution

Module de rendu WebGL sans dépendance pour l'accueil et le film de l'Atlas. Un seul appel de dessin par image (un triangle plein écran : ciel étoilé, atmosphère et Terre calculés dans le nuanceur), aucun calcul par pixel côté processeur. Repli automatique en canvas 2D.

## Fichiers

| Fichier | Taille | Rôle |
|---|---|---|
| `terre.js` | 35 Ko | le module (`createTerre`) |
| `terre_2048.jpg` / `.js` | 321 Ko / 428 Ko | texture de base ; le `.js` l'enregistre en URI de données (`createTerre.fournir(2048,"data:…")`) : **à coller dans la page en fichier unique** |
| `terre_4096.jpg` / `.js` | 1,33 Mo / 1,77 Mo | texture intermédiaire (fichier voisin) |
| `terre_8192.jpg` / `.js` | 4,84 Mo / 6,45 Mo | texture fine (fichier voisin, écrans larges seulement) |
| `detail/<i>_<j>.jpg` | 288 tuiles, 25 Mo | tuiles de détail (option `detail`) : 15° × 15°, 1024 px (68 px par degré), i = colonne depuis 180° O, j = rangée depuis 90° N |
| `demo.html`, `cotes_50m.js` | | démonstration (côtes vectorielles Natural Earth 1:50 m pour contrôler le calage) |
| `outils/etalonner.py` | | régénère les textures depuis `refonte/terre/NE2_50M_LC_SR_W.tif` (10 s, pic mémoire ≈ 1,2 Go) |
| `outils/tuiles.py` | | régénère `detail/` depuis Natural Earth II 1:10 m (`NE2_HR_LC_SR_W.tif`, adresse dans l'outil ; ≈ 1 min) avec l'étalonnage de `etalonner.py` |
| `outils/test.js` | | `node outils/test.js [captures]` : calage, aplatissement, repli, perte de contexte, débit, captures |

Textures : Natural Earth II 1:50 m (domaine public, « Made with Natural Earth »), équirectangulaires, −180…180 × 90…−90. Mers remplacées par une rampe bleu nuit désaturée pilotée par la luminance d'origine (profondeur et relief sous-marin lisibles, mer type ≈ `#0d2d48`, proche de `--sea`) ; terres désaturées (× 0,80), assombries (gamma 1,45), hautes lumières comprimées (blanc maximal ≈ 231) ; grain léger cuit (σ 2,4 niveaux sur terre, 1,3 sur mer).

Les variantes `.jpg` ne sont utilisables par WebGL que si la page est servie en HTTP(S) de même origine. Page ouverte par double-clic (`file://`) : le navigateur interdit ces images à WebGL ; le module charge alors la variante `.js` si elle est indiquée (`js:`), qui fonctionne partout.

## API

```js
const terre = createTerre(canvas, options);      // canvas : dimensionné par le CSS (width/height en CSS obligatoires)
terre.render({lon, lat, z});                     // ou {ll:[lon,lat], z} ; facultatifs : flat (0…1), cx, cy, R (pixels CSS)
terre.project(lon, lat, out?, mode?)             // → [x, y, visible, cosc] en pixels CSS ; mode 0 globe, 1 carte ; défaut : projection dominante
terre.invert(x, y, mode?)                        // → [lon, lat] ou null hors de la Terre
terre.d3(mode?)                                  // → {rotate:[-lon,-lat,0], scale:R, translate:[cx,cy]} pour configurer une projection d3
terre.view                                       // {W, H, dpr, scale, cx, cy, R, lon, lat, z, flat, mode} après le dernier render
terre.stats                                      // {renderer:"webgl2|webgl1|canvas2d", gpu, texture, maxTexture, anisotropy, scale, benchMs, fallback}
terre.resize(); terre.setTexture(url|image|canvas, cb?); terre.destroy();
createTerre.fournir(taille, uri)                 // registre des textures intégrées (createTerre.textures)
createTerre.projeter(vue, lon, lat, mode, out) / createTerre.inverser(vue, x, y, mode) / createTerre.aplatissement(z)   // fonctions pures
```

**Caméra, identique à celle du film** : centre `(lon, lat)`, rayon `R = r0 × min(W, H) × z` centré sur le canvas, aplatissement `flat = smoothstep(2,25 ; 2,8 ; z)` — fondu enchaîné du globe orthographique vers la carte équirectangulaire tournée (pas de morphose, comme aujourd'hui). `project` reproduit exactement `d3.geoOrthographic()` / `d3.geoEquirectangular()` avec `.rotate([-lon,-lat]).scale(R).translate([cx,cy])` : les pages peuvent garder leurs projections d3 et `geoPath` telles quelles sur un canvas 2D transparent posé au-dessus.

Options (valeurs par défaut) : `texture` (base ; défaut : texture 2048 enregistrée), `textures: [{size, url, js}]` (plus fines, facultatif), `progressive: true`, `large: 1200` (largeur CSS minimale pour la 8192), `r0: 0.43`, `flatRange: [2.25, 2.8]` (`null` : jamais d'aplatissement), `dprMax: 2`, `scale: 1`, `adaptive: true`, `budgetMs: 11`, `stars: 1`, `nebula: 1`, `atmosphere: 1`, `shade: 1` (0 : éclairage uniforme), `parallax: 0.55` (px de ciel par degré de rotation), `light: [-0.42, 0.5, 0.76]`, `space: [5, 7, 13]`, `anisotropy: 8`, `autoResize: true`, `forceCanvas2D: false`, `detail` (dossier des tuiles, ex. `"terre_detail/"` ; `null` : aucune), `onTexture(taille)`, `onFallback(raison)`.

**Détail au zoom** (option `detail`) : quand l'écran demande plus de 1,15 × les pixels par degré de la texture active, le module charge une fenêtre de n × n tuiles autour du centre de l'écran (n = 4 sur écran ≥ `large` et `deviceMemory` ≥ 4 ; 3 en WebGL 2 ; 2 sinon), dans une texture RGBA (alpha 0 tant qu'une tuile manque), mélangée à la texture de base avec des bords fondus ; la fenêtre suit la caméra avec une marge (pas de rechargement à chaque petit déplacement), 40 tuiles au plus restent en mémoire. Mêmes couleurs que la base (même étalonnage). `stats.detail` : tuiles posées dans la fenêtre. Page en `file://` : tuiles refusées par WebGL, détail désactivé.

Chargement progressif : la base s'affiche dès son décodage ; puis 4096, puis 8192 seulement si `MAX_TEXTURE_SIZE` ≥ 8192, écran ≥ 1200 px CSS, `deviceMemory` ≥ 4 Go (quand connu) et pas d'économie de données (`saveData`, 2G). Chaque arrivée se fait en fondu de 0,42 s. Une texture qui ne charge pas est ignorée sans exception (le navigateur inscrit tout de même sa propre ligne réseau pour un 404 : n'indiquer que des fichiers qui existent).

## Intégration dans une page en fichier unique

```html
<canvas id="terre" style="position:absolute;inset:0;width:100%;height:100%"></canvas>
<canvas id="cv" style="position:absolute;inset:0;width:100%;height:100%"></canvas>  <!-- tracés 2D, transparent -->
<script>/* contenu de terre.js */</script>
<script>/* contenu de terre_2048.js */</script>
```

À la construction, coller `terre.js` puis `terre_2048.js` (dans cet ordre). Site final : `textures:[{size:4096,url:"…/terre_4096.jpg",js:"…/terre_4096.js"},{size:8192,url:"…/terre_8192.jpg",js:"…/terre_8192.js"}]` avec le chemin relatif choisi par l'orchestrateur. Artefact sans fichier voisin : ne pas passer `textures` (on reste en 2048), ou coller aussi `terre_4096.js` et passer `textures:[{size:4096}]` (prise dans le registre, + 1,77 Mo).

**Film** (`antiquite/src.html`) : `const terre=createTerre($("#terre"),{textures:[…]})` (les défauts `r0` et `flatRange` sont ceux du film). Dans `draw(st)` : remplacer `ctx.drawImage(stars(),0,0)` par un `clearRect`, appeler `terre.render({ll, z})`, puis supprimer halo, océan vectoriel, découpe des terres + `paintTex`, grain et dégradé de bord ; garder graticule, aires, États, côtes, étiquettes (projections d3 inchangées). `buildTex`, `BIOME`, `MOUNT`, `PLATEAU`, `grain`, `stars` deviennent inutiles. `fit()` : `W`, `H` doivent rester la taille CSS du canvas (c'est le cas).

**Accueil** : `createTerre(canvas,{r0:262/640, flatRange:null})`, `terre.render({lon:-rot[0], lat:-rot[1], z})` ; supprimer `drawStars`, `buildTex`, la boucle par pixel de `drawEarth` et le canvas `#stars` ; le SVG `#ov` et `proj` ne changent pas (même centre, même rayon).

Rien ne bouge sans geste : le module ne dessine que sur `render()` (plus le fondu d'arrivée d'une texture et les redimensionnements).

## Vérifications faites (Chromium sans tête, 29 novembre 2026)

- **Calage nuanceur ↔ `project`** : 7 caméras (globe et carte, z de 1 à 5, pôle, antiméridien), repères blancs rendus par le nuanceur puis barycentre mesuré : écart moyen 0,07 à 0,42 px (les valeurs hautes viennent des repères proches du limbe, écrasés par la perspective). **`project` ↔ d3-geo** : ≤ 5 × 10⁻¹² px. Aller-retour `invert(project())` : ≤ 2 × 10⁻¹³ °.
- **Calage texture ↔ côtes vectorielles** (world-atlas `land-50m`, sur la 8192) : meilleur décalage (0, 0) ; 97,6 % des points de côte à 1 px ou moins du contour terre/mer, 98,8 % à 2 px.
- Aplatissement : 0 à z ≤ 2,25 ; 0,5 à z = 2,525 ; 1 à z ≥ 2,8. Perte de contexte : passage en canvas 2D puis retour en WebGL à la restauration. Aucune erreur de page.
- Captures : `refonte/captures/globe-*.png` (1440×900 et 390×844 ; globe, z 2, transition, carte z 4 et z 8 avec côtes, Pacifique, repli 2D).

## Performance mesurée, et ce qu'on peut en déduire

Cette machine n'a pas de processeur graphique : Chromium y émule WebGL (SwiftShader, 2 cœurs). **Aucune mesure sur un vrai GPU n'a été faite.**

- WebGL émulé, 1440×900 : ≈ 655 ms par image (globe), ≈ 500 à 540 ms (transition, carte) ; un nuanceur trivial coûte déjà 66 à 100 ms sur cet émulateur. Le nuanceur de la Terre vaut donc environ 7 à 10 fois un remplissage simple ; ce rapport laisse attendre un coût faible sur un GPU réel, mais c'est une déduction, à confirmer avec le bouton « Mesurer » de `demo.html` sur les machines cibles.
- Repli canvas 2D, 1440×900 : 9,6 ms par image au calme (≈ 130 000 pixels calculés puis agrandis, comme le rendu actuel). Une seconde série, machine chargée par d'autres agents, a donné 52 ms et 9,5 images/s avec les côtes : les chiffres de cette machine varient d'un facteur 5 selon la charge.
- Conséquence : quand WebGL est émulé (nom du GPU contenant SwiftShader, llvmpipe…) ou que l'essai de démarrage (un neuvième de l'écran, 2 à 4 images) dépasse dix fois le budget, le module passe de lui-même en canvas 2D ; entre une et dix fois le budget, il réduit la résolution interne (jusqu'à × 0,5).
- Chargement en HTTP local, émulé : 2048 à 0,1 s, 4096 à 2,5 s, 8192 à 6,8 s (surtout la génération des mipmaps par le processeur).

## Limites connues

- Non testé sur GPU réel, ni sous Firefox ou Safari. La précision de `asin`/`atan` de certains GPU mobiles n'est pas garantie par la norme : vérifier le calage avec les côtes de la démonstration sur téléphone.
- Repli 2D : texture 2048, image calculée à ≈ 130 000 pixels, étoiles fixes sans parallaxe ni nébulosité.
- La 8192 occupe ≈ 135 à 180 Mo de mémoire graphique ; son envoi peut causer un à-coup unique. Au-delà de z ≈ 3,4 (écran 900 px, densité 1) ou 1,7 (densité 2), elle est agrandie et s'adoucit.
- L'essai de débit lit un pixel (`readPixels`) : certains pilotes OpenGL affichent alors un avertissement de performance (pas une erreur). `adaptive:false` le supprime.
- Parallaxe du ciel cumulée image après image : après un saut de caméra de plus de 60° le ciel ne bouge pas, et deux chargements à la même caméra peuvent montrer un ciel décalé.
- Pas de nuages, de nuit ni de glaces de mer ; lacs rendus comme les mers. L'éclairage est plus doux que celui du film actuel (réglable : `shade`, `light`).
