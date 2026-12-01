# Atlas des histoires humaines : liste de vérification

Export du 23 novembre 2026, avant la publication sur GitHub Pages. Il contient **15 730 lignes** : tous les faits, dates, personnes, lieux et sources affichés dans les six cartes « Royaumes et empires », la page d'accueil (peuplement de la Terre) et le film « Le monde antique ».

## Fichiers

- `Atlas-verification-COMPLET.csv` : tout, en un seul fichier (6 Mo).
- Un fichier par section, plus facile à traiter morceau par morceau :

| Section | Fichier | Lignes | Sans source dédiée |
|---|---|---|---|
| Asie | `AS-Asie.csv` | 3509 | 730 |
| Afrique | `AF-Afrique.csv` | 2615 | 264 |
| Europe | `EU-Europe.csv` | 3295 | 140 |
| Amérique du Nord | `AMN-Amerique-du-Nord.csv` | 2495 | 131 |
| Amérique du Sud | `AMS-Amerique-du-Sud.csv` | 1425 | 330 |
| Océanie | `OC-Oceanie.csv` | 1865 | 216 |
| Accueil (peuplement) | `PE-Accueil-peuplement.csv` | 43 | 1 |
| Film Antiquité | `FI-Film-Antiquite.csv` | 483 | 133 |

- `PERSONNES.csv` : les personnes du glossaire des cartes et les personnes citées dans le film (522 lignes).

Format : séparateur `;`, encodage UTF-8 avec BOM (s'ouvre directement dans Excel ou LibreOffice).

## Colonnes

| Colonne | Contenu |
|---|---|
| ID | Identifiant stable (AS-00001, FI-00042…). **À conserver tel quel** : c'est lui qui permet de reporter les corrections. |
| Section, Catégorie | Où le fait apparaît (carte, film, accueil) et sous quelle forme (événement, fiche, phrase du film…). |
| Identifiant | Clé interne de l'entité, du pays ou du plan du film. |
| Titre | Nom de l'entité, titre de l'événement, de la fiche ou du carton. |
| Année début, Année fin | Années numériques : **négatif = avant J.-C.** ; il n'y a pas d'année 0. Les dates des fiches « Pays actuel » ont la forme AAAA.MM. |
| Période / date en texte | Date telle qu'elle est affichée, type ou statut. |
| Fait | Texte affiché au lecteur. Une ligne peut contenir plusieurs faits : il faut tous les vérifier. |
| Longitude, Latitude | Position du lieu, quand il y en a une. |
| Sources | Sources citées, sous la forme `titre <URL>`. « Pas de source dédiée » signifie qu'il n'y a qu'une piste de recherche : ces lignes sont prioritaires. |
| Verdict | **À remplir** : exact / inexact / imprécis / invérifiable. |
| Correction proposée | **À remplir** : texte ou date corrigés, prêts à être repris. |
| Source de la vérification | **À remplir** : référence indépendante utilisée, avec lien. |

## Catégories principales (nombre de lignes)

| Catégorie | Lignes |
|---|---|
| Fiche État / peuple | 6645 |
| Histoire du pays actuel | 2402 |
| Pays actuel | 1786 |
| Lieu | 997 |
| Événement (frise) | 992 |
| Fiche puissance extérieure | 550 |
| Glossaire (personne) | 506 |
| Glossaire (terme / lieu) | 390 |
| Film : État tracé (période affichée) | 287 |
| Résumé avant l'an 1000 (repère) | 250 |
| Flèche (mouvement) | 192 |
| Repère global | 189 |
| Film : phrase du récit (sous-titre) | 97 |
| Résumé avant l'an 1000 (scène) | 72 |
| Film : aire culturelle (halo) | 48 |
| Ère (texte d'introduction) | 32 |
| Source générale de la carte | 24 |
| Film : tournant (carton) | 24 |
| Film : personne citée | 16 |
| Peuplement : étape | 15 |

## Consignes pour la vérification indépendante

1. **Vérifier chaque ligne avec une source indépendante de celle qui est citée** : article de référence, ouvrage, musée, université, base de données reconnue. Wikipédia peut aider à s'orienter, mais ne suffit pas à confirmer une ligne qui le cite déjà.
2. **Dates anciennes** : préciser le système utilisé. Pour la Mésopotamie, l'atlas suit la chronologie moyenne. Distinguer une date archéologique (A, « vers »), conventionnelle (C) ou de tradition (T, par exemple la fondation de Rome en 753 ou de Carthage en 814). Une date T n'est pas inexacte si elle est présentée comme une tradition.
3. **Ordre de priorité** :
   - les lignes « pas de source dédiée » ;
   - les tournants et les phrases du film ;
   - les événements de la frise et les dates des fiches ;
   - les personnes ;
   - les lieux et le glossaire.
4. **Neutralité** : signaler toute formulation partiale, eurocentrée ou anachronique, même si le fait est exact (verdict « imprécis » et proposition de formulation).
5. **Film** :
   - Les périodes « État tracé » viennent de Cliopatria (v0.2.1). Certaines bornes ont été alignées sur la synthèse chronologique vérifiée le 19/11/2026 ; c'est indiqué dans la colonne « Période ». Vérifier surtout si la période affichée est plausible pour l'entité.
   - Les rayons des halos (aires culturelles) sont indicatifs : seuls comptent le lieu, les dates et le texte.
6. **Rendre le fichier** avec les mêmes colonnes et les mêmes ID. Il suffit de ne garder que les lignes dont le verdict n'est pas « exact ».

## Limites connues, déjà signalées

- Les tracés de frontières sont des reconstructions : historical-basemaps pour les cartes, Cliopatria pour le film. Une frontière ne se « vérifie » pas comme une date. Signaler seulement les erreurs manifestes : une entité affichée hors de sa période, ou un territoire nettement faux.
- Certaines fiches ont plusieurs lignes, une par rubrique (capitale, religion, économie…). Elles ont toutes la même source.
- Les régions sans écriture ni État sont décrites à partir de l'archéologie, avec moins de détails.
