# Notes de continuité — agent « moteur » (M1)

## Fait
- `moteur/` : moteur unique des six cartes (`build.py`, `gabarit.html`, `css/`, `js/`, `cartes/<carte>.json`, adaptateurs `cartes/asie.js` et `cartes/afrique.js`). Architecture, DOM, options `CFG`, tableau des différences, points de branchement M2 : `refonte/ENGINE_NOTES.md`.
- Unification vérifiée par `refonte/tests/equivalence.js` (pages d'avant = `refonte/snap/<d>/<carte>.html`) : identiques sur les six cartes hors corrections voulues ; journaux `refonte/work/eq/*.log`.
- Bug « Continuer » : cause trouvée, corrigée, test `refonte/tests/continuer.js` (échoue sur les pages d'avant, passe sur les nouvelles).
- Liens profonds, passerelles, menu provisoire de l'atlas ; mode Essentiel / Complet ; images ; Deux mondes partout (`TWCFG`, `TWX`, `TWCFG.M`).
- Tests : `refonte/tests/` (voir `LISEZ-MOI.md`), batterie `tout.sh`.
- Pages construites : `refonte/work/<carte>.html` (données figées), `refonte/work/fx/` (avec jeux d'essai), `refonte/work/vivant/` (données vivantes au 29/11, pour contrôle : 0 entrée MAJOR orpheline, visites d'Océanie lues, Deux mondes actif en Afrique, Amériques, Océanie).
- Sauvegardes : `saves/*-moteur-1-unifie.tgz`, `saves/*-moteur-2-final.tgz`.

## Résultats des tests (29/11, données figées)
- `tout.sh` : 12/12 tests fonctionnels (six cartes, avec et sans jeux d'essai, 30 à 35 vérifications chacun) ; lecture complète « Continuer » sur les six cartes (68, 28, 101, 137, 199 et 121 arrêts, tous les événements attendus présentés une seule fois, fin atteinte) ; variantes Essentiel, téléphone, fiches ouvertes en cours de lecture (fiches de suivi), pause automatique, mode pays : OK ; `tools/sample.js` : 0 fiche suspecte, 0 erreur sur les six cartes. Journaux : `refonte/work/tests-complet.log`, `tests-complet-resume.txt`, `tests.log`.
- Un échec isolé du premier passage (Asie, Essentiel, téléphone) venait du test (carton encore visible compté deux fois) : le test observe désormais les apparitions du carton dans la page ; rejoué deux fois, OK.
- Construction avec les données vivantes (`refonte/work/vivant/`) : aucune erreur de page sur les six cartes.

## Cause du bug « boucle après Continuer »
`main_tail.js`, bouton « Continuer » : `loop.t=performance.now()`. L'horodatage de la trame suivante (requestAnimationFrame) peut être antérieur à cet instant → `dt` négatif → `fy` repasse sous l'année de l'événement → le même événement est retrouvé (`v.y>fy`) et réaffiché. Corrigé : `dt` ≥ 0, `loop.t=null`, ensemble `run.shown` des événements déjà présentés (ce qui règle aussi les événements de même année, dont seul le premier était montré).

## Choix faits seul (à valider)
- Base = copie Europe ; l'Afrique passe par un adaptateur plutôt que par une réécriture de ses données.
- Clé d'événement dans l'adresse : `année-titre-normalisé` (ex. `1453-prise-de-constantinople`).
- En Essentiel : bandeaux et repères « ailleurs dans le monde » coupés, « Ce qui change » coupé ; les résumés d'ère restent. Le résumé de fiche est fait de phrases existantes (origine, fin, relations), sans texte nouveau.
- Clé d'image de fiche : `fiche:<sel.ref>` (donc `fiche:M:France` pour un pays actuel).
- Au tout début de la frise, la lecture présente les événements de l'an 1000 (ils étaient sautés).
- Fichiers de données supplémentaires : tout `dNN_*.js` avec NN ≥ 14 est chargé (pas les autres : les dossiers `asie/` et `src/` contiennent des vestiges `data*.js`, `gloss.js`, `intro.js`, `main.js` qui redéclareraient des constantes).
- Erreur de syntaxe dans un fichier de données : la construction s'arrête (l'ancien build Europe remplaçait silencieusement le fichier par un contenu vide) ; `--tolerant` pour l'ancien comportement.
- Cibles tactiles à 40 px sur téléphone (zoom, lecture) : seul changement visuel hors nouveaux contrôles.

## Reste à faire / pour M2
- Remplacer `js/atlas_links.js` + `js/liens.js` par le kit `refonte/ui/atlas-menu.js` (garder `ATLAS_LINKS`, `atlasA`, `atlasHref`).
- Habillage : bascule de mode, menu, bloc image, fiche Essentiel sont provisoires (`css/m1.css`).
- Bascule des dossiers vivants : quand les agents de contenu ont fini, `python3 moteur/build.py toutes` écrit `<dossier>/<carte>.html` ; `tools/test_data.sh` utilise encore le moteur figé (à faire pointer vers `moteur/build.py`).
- `ux.js` contient encore les textes d'ère (`ERATXT`, `ERAREF`) des six cartes : données à sortir du moteur un jour (`eras_*.json` existent dans `data/`).
- Non traité : écran de fin (événement `atlas:fin` prêt), progression mémorisée, thème sombre des nouveaux contrôles vérifié seulement par jetons.

## Pièges
- Ne jamais lancer les anciens `build.py` depuis `refonte/snap`.
- Pages d'essai en `file://` : construire avec `--charset` (charset + viewport), sinon accents mal décodés et largeur de téléphone fausse.
- Tout le moteur vit dans une seule fonction englobante : l'ordre des fichiers compte pour `const`/`let` ; `modes.js`, `images.js`, `liens.js` sont après `ux.js`.
- `#panel`, `#evcard`, `#ticks` sont régénérés par `innerHTML` : ne pas y accrocher d'état ni d'écouteurs durables.
- Tests de lecture sensibles à la charge : un seul à la fois.
