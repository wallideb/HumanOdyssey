# Atlas des histoires humaines

Atlas historique interactif en français : le peuplement de la Terre, six cartes « Royaumes et empires » de l'an 1000 à 2026
(Asie, Afrique, Europe, Amérique du Nord, Amérique du Sud, Océanie) et un film sur le monde antique.

Les textes sont rédigés principalement à partir de Wikipédia (en français et en anglais), complétés par des sources de référence ;
ils sont donnés à titre indicatif. Fonds de carte : historical-basemaps (GPL-3.0), Natural Earth (domaine public),
Cliopatria (CC BY 4.0) pour le film. Images des événements : Wikimedia Commons, crédit et licence affichés sous chaque image.
Le détail des crédits et la licence du site sont à finaliser (voir `docs/MIGRATION.md`).

## Construire et tester
Voir `CLAUDE.md` (commandes) : `npm install`, `python3 moteur/build.py toutes`, `python3 tools/build_site.py`, puis les tests.
Prérequis : Python 3, Node.js 20 ou plus, Playwright avec Chromium pour les tests.
