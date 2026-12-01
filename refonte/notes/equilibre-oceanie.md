# Notes de continuité — équilibre Océanie

Fait (29/11/2026) : 26 événements dans `oceanie/data/d7b_events_b.js` ; 9 reformulations (d1_powers, d2_native, d7b_events_a, d8_detail_a, d8_detail_b) ; `aut:1` sur 36 entités de d2_native (sauf hawaii_rep, pitcairn) ; TWCFG dans d0_config.js ; 2 lieux (d10_places.js) ; 1 flèche (d13_arrivals.js) ; `/home/claude/tours_oceanie.json` (3 visites, 26 étapes) ; `oceanie/x_major.js` (45 événements, vérifié contre les sources par regex sur d0_config + d7b_*). Rapport : `refonte/equilibre/oceanie.md` ; journal : `oceanie-ajouts.csv`.

Reste (non sourcé) : lieux Ngāruawāhia / Tūrangawaewae / Kahoʻolawe, Kōhanga reo 1982, Forum des îles du Pacifique, Bastion Point.

Pièges :
- Longitudes : la Nouvelle-Calédonie et le Vanuatu sont en longitude POSITIVE (165–168), la Polynésie en négative.
- La page de test est un fragment sans `<meta charset>` : chargée en file:// dans Playwright, les accents sont corrompus (mojibake) ; servir la page avec `content-type: text/html; charset=utf-8` (page.route) pour lire les données.
- Le moteur figé n'inclut pas x_major.js ; UXTOURS n'est pas une globale accessible par eval.
- A_RELIRE.csv : OC-01273 (Fusillade du 28 décembre 1929, DETAIL Samoa) et OC-01792 (glossaire Tupaia) en relecture : non modifiés.
