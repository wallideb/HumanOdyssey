# Règles de conception du moteur (accueil, films, cartes, vue monde) — 6 décembre 2026

Tirées de l'audit du 5 décembre 2026 (défauts mesurés dans le dépôt). Elles valent pour tout nouveau code, en particulier le moteur
unique de la vue monde (`docs/PLAN-VUE-MONDE.md`). Mot d'ordre de l'utilisateur : **un seul moteur**, qui dérive plusieurs histoires
et films ne différant que par leurs données, avec les mêmes outils, les mêmes sources de frontières et les mêmes images de fond.

## Image par image
1. **Ne rien recréer à chaque image** : pas de `d3.geoInterpolate`, `d3.geoPath`, `Path2D`, dégradé, tableau filtré ou chaîne HTML
   reconstruits si leurs entrées n'ont pas changé. Mémoriser par plan, par vue ou par clé (exemples : `gi()` et `stateAt()` dans
   `antiquite/src.html`).
2. **Ne jamais relire une taille juste après l'avoir écrite** (`offsetHeight`, `getBoundingClientRect` après une écriture du DOM) :
   c'est une mise en page forcée. Suivre les tailles avec `ResizeObserver`, ou les mesurer une fois quand le contenu change.
3. **N'écrire dans le DOM que ce qui a changé** (comparer avec la dernière valeur écrite, comme `tracer()` de l'accueil).
4. **Ne dessiner que si quelque chose bouge** ; une animation lente et décorative (rotation du globe) se contente de 30 images/s.

## Données et poids
5. **Aucune donnée intégrée en double** : code et texture communs sont des fichiers partagés de `site/assets/` (cache du
   navigateur, `?v=` = empreinte), produits par `tools/build_site.py` ; les doublons de données (drapeaux identiques) sont
   intégrés une fois.
6. Données au poids le plus faible : coordonnées quantifiées, pas de base64 pour une image servie à part.

## Une seule règle par notion
7. **Téléphone** : `atlasTel()` / `ATLAS_TEL` du kit (`refonte/ui/atlas-menu.js`), jamais un seuil propre à la page.
8. Plein écran (`atlasPleinEcran`), vitesses (`ATLAS_VITESSES`), mémorisation du son (clé `son` d'`atlasProgress`), préchargement
   (`atlasPrefetch`) : fonctions du kit. Une nouvelle fonction commune va dans le kit, pas dans une page.
9. Restent à unifier dans le noyau commun (deux versions aujourd'hui, comportements différents) : musique, gestes (glisser, pincer,
   molette), placement des étiquettes, compteur de population.

## Vérifier
10. Les pages d'essai intègrent les vraies polices (`@fontsource`) : sans elles, les tests ne voient pas les chevauchements réels.
11. Toute logique nouvelle à risque a un test qui échoue quand elle casse ; l'action de publication lance `test_site`, le parcours de
    l'accueil et le test du film.
