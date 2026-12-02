# Licence du projet et attributions — recommandation du 1er décembre 2026

Ce document n'est pas un avis juridique. Il rassemble ce que les licences des sources imposent et ce qui manque encore.

## Licence recommandée
La licence n'est pas un choix libre : deux sources du projet sont sous licence « à partage à l'identique », qui s'impose aux œuvres dérivées.

| Partie du projet | Licence | Pourquoi |
|---|---|---|
| Code, données des cartes et tracés dérivés (tout le dépôt par défaut) | **GPL-3.0** | Les frontières dérivent de historical-basemaps, publié sous GPL-3.0 (vérifié sur le dépôt le 01/12/2026 ; « seulement » ou « ou ultérieure » non précisé). Les pages mêlent code et tracés dans un seul fichier : une seule licence pour l'ensemble évite toute ambiguïté. |
| Textes (récits, fiches, cartons, script du film) | **CC BY-SA 4.0** | Ils sont rédigés à partir d'articles de Wikipédia, sous CC BY-SA 4.0. Creative Commons a déclaré CC BY-SA 4.0 compatible à sens unique avec la GPL-3.0 : ces textes peuvent donc figurer dans les pages sous GPL-3.0. |
| Musique et autres créations propres | CC BY-SA 4.0 (ou CC0, au choix de l'auteur) | Aucune contrainte extérieure. |
| Images des événements | Exclues de la licence du site | Elles restent chez Wikimedia Commons, chacune sous sa licence, affichée sous l'image. |

Conséquence : l'atlas peut être copié, modifié et redistribué par tous, y compris à titre commercial, à condition de citer les sources et
de garder les mêmes licences. Il ne peut pas être « libre de droits » au sens strict (CC0, domaine public) ni sous licence permissive (MIT).
La part de droit d'auteur sur des contenus rédigés avec l'aide d'une IA est une question juridique non tranchée ; les licences ci-dessus
restent nécessaires pour respecter les obligations des sources.

## État des attributions
Déjà en place dans les pages : historical-basemaps (nom, auteur, lien, GPL-3.0), Natural Earth, flag-icons (nom, MIT), Glottolog,
Cliopatria (version, CC BY 4.0, tracés simplifiés, bornes d'affichage modifiées), un lien de source par fiche et par événement,
auteur, licence et lien sous chaque image Commons, la musique de l'accueil.

À ajouter (obligatoire) :
1. Fichier `LICENSE` à la racine : texte de la GPL-3.0. Fichier `LICENSE-TEXTES.md` : CC BY-SA 4.0 pour les textes, avec la phrase
   « textes rédigés à partir des articles de Wikipédia liés dans chaque fiche, modifiés ».
2. Mention de licence visible sur le site (pied de page ou page de crédits) : GPL-3.0 pour le code et les données, CC BY-SA 4.0 pour
   les textes, avec le lien vers le dépôt public (la GPL demande que les sources soient disponibles).
3. flag-icons : la licence MIT exige de joindre son avis de droit d'auteur et son texte, pas seulement son nom (les drapeaux sont
   copiés dans les pages).
4. world-atlas (Mike Bostock, ISC) : les contours des terres de l'accueil et du film en viennent ; joindre l'avis ISC et citer le
   paquet à côté de Natural Earth.
5. Glottolog : préciser sa licence (CC BY 4.0, à vérifier sur glottolog.org) à côté de son nom.
6. Indiquer que les tracés de historical-basemaps ont été modifiés (c'est dit sur l'accueil, pas dans les cartes).

À ajouter (non exigé par les licences, demandé par la règle de l'utilisateur : tout créditer) :
7. d3-geo, d3-array, topojson-client (ISC) : chargés depuis jsDelivr, jamais cités. Si les bibliothèques sont copiées dans le site
   (question G4), l'avis ISC devient obligatoire.
8. Polices Young Serif, Instrument Sans, JetBrains Mono (SIL OFL 1.1) : jamais citées. Si elles sont copiées dans le site, joindre
   le texte de l'OFL et les avis de droit d'auteur.
9. Outils de construction et de test : mapshaper (MPL-2.0), svgo (MIT), Playwright (Apache-2.0), Python, Node.js.
10. « Réalisé avec l'aide de Claude (Anthropic) » : absent des cartes.
11. Musique : la créditer aussi dans le film si elle y est utilisée, et remplacer « libre de droits » par la licence choisie.

Tout cela tient dans une page `credits.html` reliée depuis chaque page, plus les fichiers de licence du dépôt. La table détaillée des
sources est dans `docs/archives/PLAN-GITHUB-PAGES-2026-11-19.md`, section 7.

## Sources
- historical-basemaps : https://github.com/aourednik/historical-basemaps
- Compatibilité CC BY-SA 4.0 → GPL-3.0 : https://creativecommons.org/2015/10/08/cc-by-sa-4-0-now-one-way-compatible-with-gplv3/ et https://creativecommons.org/compatible-licenses/
- Liste des licences commentée par la FSF : https://www.gnu.org/licenses/license-list

## État au 1er décembre 2026 (mise en place du dépôt)
Fait, sur `dev` : `LICENSE` (GPL-3.0) et `LICENSE-TEXTES.md` ; page `credits.html` (source `pages/credits.html`, assemblée par
`tools/build_site.py`) reliée depuis le pied du menu de l'atlas sur toutes les pages, et depuis le pied de l'accueil ; avis MIT de
flag-icons et ISC de world-atlas, d3-geo, d3-array, topojson-client (page de crédits et `site/assets/lib/LICENCE-*.txt`) ; textes OFL
des polices (`site/assets/polices/`) ; Glottolog : CC BY 4.0, vérifié sur https://glottolog.org/meta/cite (« Glottolog 5.4 edited by
Hammarström, Harald & Forkel, Robert & Haspelmath, Martin & Bank, Sebastian is licensed under a Creative Commons Attribution 4.0
International License » ; version utilisée par l'atlas non notée) ; tracés de historical-basemaps signalés comme modifiés ; outils de
construction ; aide de Claude ; musique de l'accueil en CC BY-SA 4.0 (au lieu de « libre de droits »). Page `mentions-legales.html` :
hébergeur (adresse vérifiée dans la déclaration de confidentialité de GitHub), absence de cookies, stockage local, adresse IP vue par
GitHub Pages et par Wikimedia Commons pour les images.
Reste : créditer la musique dans le film quand elle y sera utilisée ; recontrôle des licences des 211 images (DECISIONS, section 4).
