# Notes de continuité — agent « globe » (mission G)

État au 29 novembre 2026 : mission terminée, livrables dans `refonte/globe/` (voir `README.md` pour l'API et l'intégration).

## Fait
- Textures `terre_2048/4096/8192.jpg` (321 Ko, 1,33 Mo, 4,84 Mo) + variantes `.js` en URI de données. Script : `outils/etalonner.py`.
- `terre.js` : WebGL 2 (repli WebGL 1), un appel de dessin, étoiles et nébulosité procédurales, atmosphère, mipmaps + anisotropie 8, couture de l'antiméridien corrigée (gradients explicites), fondu entre textures, densité plafonnée à 2, repli canvas 2D (WebGL absent, émulé, trop lent ou contexte perdu).
- `demo.html` + `cotes_50m.js` ; `outils/test.js` ; captures `refonte/captures/globe-*.png`.

## Choix pris seul
- Source : `NE2_50M_LC_SR_W.tif` seul (il contient déjà mers et relief sous-marin). Les `terre_*.jpg` et `masque_eau_4096.png` de `refonte/terre/` ne sont pas utilisés : leur océan est postérisé et le « masque » n'est pas binaire.
- Aplatissement en fondu enchaîné, comme le film (pas de morphose).
- Variantes `.js` ajoutées parce qu'une page ouverte en `file://` ne peut pas donner un `.jpg` voisin à WebGL.
- Bascule automatique en canvas 2D quand WebGL est émulé : sur cette machine, 655 ms par image en WebGL contre 9,6 ms en 2D.
- Démonstration sans Google Fonts (aucune ressource externe) : polices système.

## Pièges
- Le canvas doit avoir une taille CSS explicite ; sinon `resize()` agrandit le tampon à chaque appel.
- Tests WebGL : servir en HTTP (`outils/test.js` le fait) et passer `?adaptatif=0`, sinon le module bascule en 2D sous Chromium sans tête.
- Les mesures de temps de cette machine varient d'un facteur 5 selon la charge des autres agents.
- Avertissements « GPU stall due to ReadPixels » dans les tests : dus aux lectures de pixels des tests et à la composition logicielle, pas au module (sauf l'essai de débit, une fois).

## Reste à faire (hors mission)
- Intégration dans le film et l'accueil (README, section « Intégration »).
- Mesure sur un vrai GPU, Firefox, Safari, téléphone (bouton « Mesurer » de la démonstration).
- Deux retouches non recapturées après le second tour : bord du disque et halo du repli 2D (vérifiées par lecture de pixels seulement).
- Pistes : envoi de la 8192 par bandes pour éviter l'à-coup ; filtrage bicubique au-delà de la résolution de la texture.
