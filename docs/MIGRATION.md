# Migration vers GitHub Pages — marche à suivre

État de départ (1er décembre 2026) : ce dépôt contient tout ce qu'il faut pour reconstruire le site à l'identique. La vérification
a été faite avant la remise : dossier recopié ailleurs, `npm install`, constructions, comparaison fichier par fichier avec le site
d'origine (`docs/site.md5`), puis tests. Le résultat de cette vérification est consigné à la fin de `docs/JOURNAL.md`.

Trois fichiers ont été remis à l'utilisateur :
- `atlas-depot.zip` : ce dépôt ;
- `atlas-geometrie.zip` : fichiers intermédiaires de géométrie (reste des dossiers `out/`, tracés bruts du film). **Ne pas verser
  dans le dépôt.** Ne sert que pour régénérer la géométrie d'une carte ou du film (voir étape 6) ;
- `site.zip` : le site déjà assemblé, publiable tel quel.

## Questions à poser à l'utilisateur avant de commencer (restées sans réponse)
| | Question | Conséquence |
|---|---|---|
| G1 | Nom du dépôt (il donne l'adresse `utilisateur.github.io/nom-du-depot`) | Étape 1 |
| G2 | Licence : textes en CC BY-SA 4.0 et code sous autre licence, tout en CC BY-SA 4.0, tous droits réservés, ou plus tard. **Attention** : les tracés dérivent de historical-basemaps (GPL-3.0), ce qui pèse sur la licence du code et des données dérivées (voir le plan archivé, § 7.3 ; ce n'est pas un avis juridique) | Fichiers `LICENSE`, page de crédits |
| G3 | Nom affiché (page « À propos ») et **boîte de réception des signalements**. Le drapeau « Signaler une erreur » existe déjà dans les cartons et les fiches ; l'utilisateur veut une boîte unique rassemblant contacts et signalements. Trois formes lui ont été proposées le 1er décembre, sans réponse à la remise : formulaire en ligne prérempli (aucun compte pour le visiteur, recommandé), tickets GitHub, courriel | Régler `ATLAS_SIGNAL.url` dans `refonte/ui/atlas-menu.js` (jetons `{carte} {objet} {lien} {message} {contact} {texte}`), puis `node tools/test_signal.js` |
| G4 | Polices et bibliothèques : les laisser sur Google Fonts et jsDelivr, ou tout copier dans le site (aucune requête vers un tiers ; recommandé) | Étape 4 |
| G5 | Adresse : `github.io` ou nom de domaine personnel | Étape 2 |
| U12 | Défauts que l'utilisateur voit encore (page, année, appareil) : à ajouter au parcours de test | `tools/ux_scenarios.js` |

## Étape 1 — créer le dépôt et vérifier qu'on reconstruit à l'identique
1. `git init`, premier commit de l'archive telle quelle, dépôt GitHub (public si GitHub Pages gratuit ; la GPL-3.0 des tracés demande
   de toute façon des sources disponibles).
2. `npm install`, puis les quatre commandes de construction de `CLAUDE.md`.
3. `(cd site && md5sum -c --quiet ../docs/site.md5) && echo identique` : les quarante fichiers doivent correspondre (sous macOS : `md5 -r`).
4. Tests : `node tools/test_site.js`, `bash refonte/tests/tout.sh rapide` (12 `[OK]`), `node tools/test_images.js`,
   `(cd accueil && node tests/parcours.js)`, `(cd antiquite && node tools/test_film.js)`.
   Si Playwright n'est pas installé : `npm install -D playwright && npx playwright install chromium`.
   Environnement prévu : Linux ou macOS (ou WSL). Sous Windows sans WSL, lancer les `.sh` avec Git Bash et remplacer `python3` par `python`.

## Étape 2 — publier
> **Remplacé** par `docs/DECISIONS-2026-12-01.md`, section 3 : branche `gh-pages`, `main` à la racine, `dev` sous `/dev/`
> (noindex), workflow `.github/workflows/pages.yml`. Les questions G1 à G5 et U12 ci-dessus sont tranchées dans ce même fichier.

- `.github/workflows/pages.yml` : Python 3 + Node, `npm ci`, les quatre constructions, `node tools/test_site.js`, puis
  `actions/upload-pages-artifact` (dossier `site/`) et `actions/deploy-pages`. Réglage du dépôt : « Pages : GitHub Actions ».
- Variante sans action : pousser le contenu de `site/` sur une branche `gh-pages`. `site/.nojekyll` est déjà présent.
- Contrôler sur le site en ligne : les huit pages, la navigation entre elles, **les images des événements** (elles n'ont jamais pu
  être vues en vrai : les artefacts claude.ai bloquaient les images externes, et les tests utilisent des images locales), le film,
  la musique, le téléphone.

## Étape 3 — ce que la mise en ligne permet enfin de vérifier
- Images Wikimedia Commons : 211 événements majeurs sur 265 en ont une. Vérifier le cadrage réel (portraits, cartes anciennes),
  le poids, et que les 54 événements sans image restent propres. Licences contrôlées à la main sur 12 fichiers seulement ; les
  autres viennent de l'extraction automatique (`refonte/images/`) : en recontrôler un échantillon plus large.
- Tablette et vrai téléphone (jamais testés autrement qu'en émulation).

## Étape 4 — pages et mentions à ajouter
- `a-propos.html`, `credits.html`, `mentions-legales.html`, `404.html` (contenu attendu : plan archivé, § 6.5).
- **Crédits** : la table du plan archivé (`docs/archives/PLAN-GITHUB-PAGES-2026-11-19.md`, § 7) reste la référence. À y ajouter :
  images Wikimedia Commons (auteur et licence par image, déjà dans chaque `x_images.js`) ; textures de la Terre tirées des rasters
  Natural Earth (`refonte/globe/README.md`) ; musique, produite par les scripts `antiquite/musique/gen*.py` (pas d'œuvre tierce).
  historical-basemaps a été utilisé au commit `4b5039e` (2 novembre 2026). Le fichier `.pmtiles` évoqué dans le plan n'est pas utilisé.
- Les pages portent encore `<meta name="claude:viewport-fit-sides">` et des liens d'artefacts dans les sources : `tools/build_site.py`
  les traite pour `site/` ; vérifier qu'il ne reste aucune URL `claude.ai` dans `site/`.

## Étape 5 — reprendre le travail éditorial (voir `docs/A_FAIRE.md`)
Relecture en cours par l'utilisateur, arbitrages restants, voix off, lignes à relire, relecture visuelle des quatre cartes non revues.

## Étape 6 — seulement si la géométrie doit être régénérée
- Cartes : `git clone https://github.com/aourednik/historical-basemaps.git src/hb` (commit `4b5039e`), liens `hb`, `ne` et
  `node_modules` dans chaque dossier de carte vers `src/hb`, `src/ne`, `node_modules`, restaurer les fichiers de
  `atlas-geometrie.zip`, puis lancer les scripts `*.mjs` de la carte. **Non revérifié depuis le dépôt** : comparer `out/geo*.json`
  avant et après.
- Film : Cliopatria v0.2.1 (doi:10.5281/zenodo.13363121) dans `antiquite/dl/`, puis `antiquite/prep.py`.
- Option de rangement : renommer `src/` en `afrique/` (`moteur/cartes/afrique.json`, `tools/build_site.py`, tests à adapter).
