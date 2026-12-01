# Afrique — équilibre des points de vue (mission E, 29/11/2026)

Périmètre réduit par l'orchestrateur en cours de mission (12 ajouts au plus). Données : `src/data.js`, `data5.js`, `intro_desc.js`, `d14_maj.js` (nouveau bloc `EVE`, `TWCFG`, `aut`), `src/x_major.js`, `tours_af.json`. Détail de chaque changement : `afrique-ajouts.csv`.

## Diagnostic avant / après

| Mesure | Avant | Après |
|---|---|---|
| Événements de la frise (EVENTS) | 136 | 144 |
| dont rattachés à une puissance extérieure (champ entité) | 17 (13 %) | 17 (12 %) |
| Depuis 1800 : événements dont le sujet grammatical est une puissance extérieure ou un régime colonial (lecture manuelle) | environ 20 sur 59 (34 %) | environ 18 sur 66 (27 %) |
| Longueur moyenne des fiches (caractères) : États africains / puissances extérieures | 416 / 1 102 | 417 / 1 104 |
| Visites : étapes dont le sujet est un acteur africain | environ 13 sur 31 | environ 21 sur 39 |
| Scènes d'introduction (avant l'an 1000) | 13, toutes centrées sur les sociétés africaines | inchangé |

Constats :
- Avant 1700, les sociétés africaines sont le plus souvent sujets des phrases (Mali, Songhaï, Kongo, Éthiopie, Bénin, Kilwa…). Le déséquilibre porte sur le XIXe et le XXe siècle : résistances, négociations et traités figuraient surtout dans les chronologies par pays (`DETAIL`), presque pas dans la frise principale.
- Traites : la traite atlantique était vue par ses comptoirs européens ; la traite transsaharienne n'avait pas d'événement propre ; la traite orientale passait seulement par Zanzibar. Il y a désormais un événement chiffré pour chacune, avec le rôle des acteurs africains, arabes, berbères et européens.
- Violences coloniales : l'État indépendant du Congo n'était décrit que par son statut ; c'est corrigé (1908). Herero et Nama sont maintenant acteurs du récit de 1904.
- Vocabulaire : « tribu(s) » (6 cas dans des textes affichés), « indigènes » (2), « explorations », « Abyssinie » dans une visite : corrigés. Aucun « ethnie » ni « découverte » d'une terre habitée.
- Les fiches des puissances extérieures restent environ 2,6 fois plus longues que celles des États africains. Je ne les ai pas enrichies, faute de périmètre.

## Changements
- 8 événements ajoutés : traite atlantique (1780), traite transsaharienne (1800), traité de la Tafna (1837), fermeture du marché aux esclaves de Zanzibar (1873), prise de Khartoum par les mahdistes (1885), première Chimurenga (1896), insurrection malgache (1947), « non » de la Guinée (1958).
- 4 événements réécrits avec les acteurs africains : Urabi (1882), conférence de Berlin (absence africaine, règles du tracé des frontières), Herero et Nama (1904), violences de l'État indépendant du Congo (1908).
- Visites : mentions de source et notes de travail retirées. Nouvelle visite « Résister, négocier, s'émanciper » (8 étapes, de 1526 à 1958).
- `x_major.js` : 40 événements de 1054 à 2011, tous vérifiés par script (année et titre).
- « Deux mondes » : `aut:1` sur 113 entités d'`ENT` (toutes sauf `netherlands`, `cordoba` et `cape`, dont le centre du pouvoir est hors d'Afrique). Les puissances de `POWERS`, dont l'Empire ottoman, ne figurent pas dans `ENT` et restent donc extérieures. Les périodes de domination passent par le champ `ctrl` existant. Constante : `TWCFG={a:"Pouvoirs africains",b:"Puissances extérieures",M:1}`.

## Discutable, non fait, questions
- **Moteur, à prévoir** : après les indépendances, les territoires ont pour référence `M:<pays>`, qui n'est pas dans `ENT`. Avec le `twoworlds.js` actuel, ils compteraient comme extérieurs. J'ai ajouté la clé `M:1` dans `TWCFG` pour signaler cette convention : le moteur doit traiter `M:` comme africain, et les `by` de `modStatus` comme ils sont aujourd'hui.
- Cas limites marqués africains selon le critère « centre du pouvoir » : les républiques boers, l'Union sud-africaine et le Liberia ; Zanzibar, alors que la cour était à Mascate jusqu'en 1832 ou 1840 ; les régences d'Alger, de Tunis et de Tripoli, dont la suzeraineté ottomane n'est pas codée dans `ctrl`. Faut-il ajouter cette suzeraineté ?
- Textes en relecture (`A_RELIRE.csv`), auxquels je n'ai pas touché : l'étape « Kanem » de la visite sur l'islam, qui contient « les coordonnées données sont celles de la région », et l'étape « Luanda » de la visite sur la traite, qui commence par un point parasite.
- Vérifiés mais non intégrés, par manque de périmètre : Kimpa Vita (1704-1706), l'abolition en Tunisie (1846), Tewodros II (1855), Moshoeshoe (1868, présent seulement dans la visite), Wuchale (1889, présent seulement dans la visite), l'ANC (1912), Chilembwe (1915), la révolution égyptienne (1919-1922), la guerre du Rif, le Congo-Océan, la guerre des femmes d'Aba, Omar al-Mokhtar, la résolution du Caire sur les frontières (1964), les restitutions des bronzes du Bénin (2022). Les faits et les liens sont dans `refonte/notes/equilibre-afrique.md`.
- Les dates précises connues d'une seule page ont été ramenées à l'année : Tafna (30 mai 1837), Wuchale (2 mai 1889), Khartoum (25-26 janvier 1885).
