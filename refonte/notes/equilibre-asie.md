# Notes de continuité — équilibre Asie
- Fait (29/11/2026) : 12 événements ajoutés (bloc commenté à la fin de `asie/d7c_maj.js`), 3 textes réécrits (1857, 1947 dans `d7_mod.js` ; Xinjiang 2017 dans `d8_detail.js`), 4 remplacements de « tribu(s) », visite `resistances` (fin de `tours_asie.json`), `asie/x_major.js` (45 événements, vérifiés).
- Sauvegarde avant modification : `saves/1129-0111-avant-equilibre-asie.tgz`.
- Script de lecture des données : `/tmp/claude-0/sc/load.js` (évalue les d*.js dans un contexte vm) ; `diag.js` calcule les indicateurs.
- Pièges : `asie/data*.js` sont des données d'Afrique non construites. Les sources des événements de la frise : seul le préfixe `w:` est interprété ; sinon `URL|libellé`. Les chronologies des pays (DETAIL) n'ont pas de champ source par événement.
- Reste : voir la section « n'a pas pu être sourcé » de `refonte/equilibre/asie.md`.
