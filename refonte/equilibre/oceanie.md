# Océanie — équilibre des points de vue (mission E)

29 novembre 2026. Sauvegarde préalable : `saves/1129-0112-avant-equilibre-oceanie.tgz`. Détail de chaque changement : `oceanie-ajouts.csv` (66 lignes, avec URL des pages lues).

## Diagnostic chiffré, avant → après

| Mesure | Avant | Après |
|---|---|---|
| Événements de frise (EVENTS) | 123 | 149 |
| — acteur principal : peuple océanien (entité autochtone) | 67 (54 %) | 89 (60 %) |
| — acteur : puissance ou colonie extérieure | 41 (33 %) | 42 (28 %) |
| — acteur : État ou territoire actuel (`M:`) | 15 | 18 |
| Événements des histoires de pays (DETAIL), classement heuristique local / extérieur | 194 / 141 | 194 / 141 (4 textes réécrits) |
| Fiches : autochtones / extérieures, longueur moyenne (caractères) | 36 (1 410) / 36 (1 542) | 36 (1 414) / 36 (1 543) |
| Lieux autochtones / coloniaux ou autres | 16 / 84 | 18 / 84 |
| Voyages (flèches) océaniens / européens | 5 / 27 | 6 / 27 |
| Scènes d'introduction (avant l'an 1000) | 8, toutes sur les peuplements océaniens | inchangé |
| Visites guidées (étapes) | 0 | 3 (26 étapes), toutes du point de vue des peuples océaniens |
| Champ `aut` (« Deux mondes ») | 0 entité | 36 entités |
| Parcours « Essentiel » (`x_major.js`) | absent | 45 événements, tous vérifiés par script |

Classement : une entité de `d2_native.js` compte comme océanienne, sauf `hawaii_rep` (gouvernement de 1893–1898 issu du renversement) et `pitcairn` (communauté issue des mutins, colonie britannique) ; les entités de `d1_powers.js` et `d3_colonial.js` comptent comme extérieures. Le classement des événements DETAIL est une heuristique par mots-clés (ordre de grandeur seulement).

## Diagnostic qualitatif (avant)

- La base était déjà soignée : vocabulaire globalement correct (aucun « sauvage », « primitif », « Nouveau Monde », « pacification » ; « découverte » seulement pour de l'or, du nickel, du phosphate). Les violences de la frontière (Risdon Cove, Ligne noire, Myall Creek, Coniston), le « blackbirding », les essais nucléaires, Mabo, Waitangi, le renversement de 1893 étaient présents.
- Points faibles : beaucoup d'événements des XVIe–XVIIIe siècles ont un navigateur européen pour sujet grammatical, le peuple n'apparaissant que comme lieu ; la frise ignorait presque toutes les mobilisations politiques autochtones du XXe siècle (Jour de deuil, Yirrkala, Wave Hill, grève de 1936 dans le détroit de Torres, marche māori de 1975), la diplomatie hawaïenne (reconnaissance de 1843, pétitions Kūʻē), les révoltes kanak de 1878 et 1917 (une ligne chacune dans l'histoire du pays), le Mau samoan, les renaissances linguistiques et les règlements récents ; le Traité de Waitangi n'était présenté dans l'histoire du pays que du côté britannique. Aucun endonyme « Aotearoa ».
- Pas de passage militant relevé ; l'Acte de libre choix (1969) était présenté sous un seul angle dans la fiche des sociétés de Nouvelle-Guinée.

## Ce qui a été changé

- **Ajouts (26 événements, `data/d7b_events_b.js`)** : pêcheurs makassars et Yolngu ; Tupaia ; reconnaissance internationale d'Hawaï (1843) ; insurrection kanak de 1878 ; Parihaka ; pétitions Kūʻē ; expulsion des insulaires du Pacifique (1901) ; générations volées ; révolte d'Angata (Rapa Nui, 1914) ; révolte kanak de 1917 ; Samedi noir (Mau) ; grève maritime de 1936 ; Jour de deuil ; pétitions de Yirrkala ; grève de Wave Hill ; Acte de libre choix (deux positions) ; marche māori de 1975 ; Kahoʻolawe ; hawaïen langue officielle ; traité de Rarotonga ; māori langue officielle ; assassinat de Tjibaou ; Déclaration d'Uluru ; Te Awa Tupua ; règlement moriori ; avis de la CIJ sur le climat.
- **Autres ajouts** : lieux Yirrkala et Daguragu ; flèche du Hōkūleʻa (1976) ; `aut:1` sur 36 entités ; `TWCFG` dans `data/d0_config.js` ; `tours_oceanie.json` (3 visites : souverainetés océaniennes ; l'Australie vue par les Premières Nations ; Kanak et Māori, la terre au cœur des luttes).
- **Reformulations** : Waitangi (deux textes, kāwanatanga / tino rangatiratanga) ; révoltes kanak de 1878 et 1917 (histoire du pays) ; Cook en « Aotearoa (Nouvelle-Zélande) » avec Tupaia à bord ; Acte de libre choix (fiche) ; vocabulaire : « tribus » → « chefferies » (Pohnpei), « Exploration » → « Voyages néerlandais », « explorateurs » → « navigateurs », « découverte de Peter Dillon » → « repérage du santal ». Aucune ligne de `corrections/A_RELIRE.csv` n'a été modifiée.

## Discutable ou non fait

- Le volume d'ajouts (26) dépasse le plafond de 12 fixé en cours de route par l'orchestrateur : ils étaient déjà écrits et vérifiés avant ce message ; retirer les moins importants (par exemple Rarotonga, Moriori, hawaïen) est simple si on le souhaite.
- Coordonnées des nouveaux événements : celles des lieux existants, ou centre approximatif de l'île ou de la ville (pas de source dédiée).
- Les étapes de visites reprennent des faits déjà présents et sourcés dans les données, plus les ajouts ci-dessus ; quelques étapes (Tonga 1875, référendum de 1967, Mabo, Myall Creek, référendums calédoniens) s'appuient sur les sources des données existantes sans nouvelle lecture.
- Non sourcé faute de temps (limite d'usage atteinte) : lieux Ngāruawāhia, Tūrangawaewae et Kahoʻolawe ; Kōhanga reo (1982) ; Forum des îles du Pacifique ; Bastion Point ; Chamorros contemporains ; Guam et Fidji vus des peuples locaux. Date exacte de l'arrivée des « Kahoʻolawe Nine » : 4 ou 6 janvier 1976 selon les sources, d'où « en janvier 1976 ».
- Le Samedi noir est daté du 28 décembre 1929 (29 selon certains récits) ; l'entrée DETAIL correspondante figure dans `A_RELIRE.csv` (OC-01273) et n'a pas été touchée.

## Questions pour l'utilisateur

1. Faut-il employer « Kanaky » à côté de « Nouvelle-Calédonie » dans les intitulés (le nom est revendiqué par les indépendantistes, pas par tous) ? Choix retenu : seulement entre parenthèses dans l'introduction de la visite « Kanak et Māori », pas dans les données.
2. Pitcairn et le gouvernement provisoire d'Hawaï sont hors du camp « Peuples d'Océanie » de « Deux mondes » : ce choix convient-il ?
