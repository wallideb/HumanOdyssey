# Tests du moteur des cartes (M1)

Tout se lance depuis `/home/claude`. Playwright et Chromium sont installés. Les pages d'essai sont construites à partir des données figées de `refonte/snap` ; rien n'est écrit dans les dossiers des cartes.

| Commande | Rôle | Durée |
|---|---|---|
| `refonte/tests/construire.sh [carte…]` | construit `refonte/work/<carte>.html` (moteur + données figées) et `refonte/work/fx/<carte>.html` (avec jeux d'essai) | 1 min |
| `refonte/tests/tout.sh rapide` | construction + tests fonctionnels des six cartes (12 pages) | 12 min |
| `refonte/tests/tout.sh` | idem + lecture complète « Continuer » (six cartes et variantes) + `tools/sample.js` (six cartes) ; journal `refonte/work/tests.log` | 1 h 30 environ |
| `node refonte/tests/fonctions.js <page> [--fx] [--bref]` | chargement sans erreur de console, identifiants DOM, bascule Essentiel / Complet, fiche réduite, liens profonds (année, fiche, événement, visite, anciens liens, mise à jour de l'adresse, copie), menu de l'atlas et passerelles, unicité des URL, recherche, visites guidées, images (`--fx`), Deux mondes, téléphone 390×844 (pas de défilement horizontal, cibles ≥ 40 px, lecture) | 1 min |
| `node refonte/tests/continuer.js <page> [--mobile] [--auto] [--fiche] [--film=auto\|<clé>] [--mode=essentiel] [--debut=année] [--delai=ms]` | non-régression du bug « Continuer » : lit toute la frise en cliquant « Continuer » ; échoue si un événement réapparaît, si un événement attendu n'est jamais présenté, si la lecture se bloque ou n'atteint pas la fin | 1 à 6 min |
| `node refonte/tests/equivalence.js <avant.html> <après.html> [--pas=6] [--captures=dossier]` | compare deux constructions d'une carte (état de la carte, panneau, fiches, cartons, Sources, légende, captures) : à utiliser pour toute refonte interne du moteur | 3 à 8 min |
| `node refonte/tests/capture.js <page[#lien]> <sortie.png> [--mobile] [--sombre] [--clic=sélecteur]` | capture d'écran | 5 s |
| `node tools/sample.js /chemin/absolu/page.html intro-vu` | outil existant : ouvre les fiches et les événements à six dates | 2 à 25 min |

Depuis M2 (30/11) : `construire.sh` et `tout.sh` travaillent sur les **données vivantes** et écrivent dans `refonte/vivant/` (et `refonte/vivant/fx/` avec les images d'essai). Outils ajoutés : `node refonte/tests/captures.js <page> <carte> [noms]` (série de captures `refonte/captures/carte-<carte>-<nom>.png`, avec contrôle du défilement horizontal, des textes sous 12,5 px et des erreurs de console) et `node refonte/tests/perf.js <page>` (temps de mise à jour d'une année, images par seconde en lecture). Ne pas reconstruire `refonte/vivant/` pendant qu'un test tourne.

Le bug d'origine se reproduit ainsi : `node refonte/tests/continuer.js refonte/snap/oceanie/oceanie.html` (ÉCHEC attendu sur la page d'avant refonte).

## Jeux d'essai (`refonte/work/fixtures`, fabriqués par `node refonte/work/outils/fixtures.js`)

- `x_major_<carte>.js` : une quarantaine d'événements majeurs provisoires, pris régulièrement dans les données ;
- `x_images_<carte>.js` : une image locale (`essai.png`) sur un événement et sur une fiche, et une image volontairement introuvable ;
- `aut_<carte>.js` : champ `aut` provisoire sur une entité sur deux + `TWCFG` (cartes sans `aut` ; Afrique avec `M:1`) ;
- `tours_oceanie.json` : visite d'essai faite de quatre événements de la carte.

Aucun de ces fichiers n'est un contenu : ils ne servent qu'à vérifier le moteur.

## Pièges

- Une page ouverte en `file://` sans `<meta charset>` peut être mal décodée par Chromium, et sans `<meta name="viewport">` l'émulation de téléphone prend une largeur de 980 px : construire les pages d'essai avec `--charset` (ce que fait `construire.sh`) ; `equivalence.js` ajoute lui-même le charset aux deux pages comparées.
- Hors ligne, les polices Google et les images de Wikimedia ne chargent pas : les erreurs « Failed to load resource » sont ignorées par les tests.
- Ne jamais lancer les anciens `build.py` depuis `refonte/snap` (ils écrivent dans leur dossier).
- Les tests de lecture sont sensibles à la charge de la machine : ne pas en lancer plusieurs à la fois.
