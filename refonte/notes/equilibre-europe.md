# Notes de continuité — équilibre Europe
- Sauvegarde avant travaux : saves/1129-0112-avant-equilibre-europe.tgz.
- Ajouts : fin de data/d7b_events_maj.js (bloc commenté « Rééquilibrage… »), fiche roma dans data/d3e_generic.js, visite « peuples-sans-etat » en fin de tours_europe.json, europe/x_major.js (45 événements, vérifiés).
- Piège : WebFetch échoue sur les URL Wikipédia avec accents ou apostrophes non encodés ; encoder en %XX.
- Piège : `UXTOURS` n'est pas lisible par page.evaluate (portée) ; valider le JSON directement.
- Reste : voir la section « reste discutable » de refonte/equilibre/europe.md.
