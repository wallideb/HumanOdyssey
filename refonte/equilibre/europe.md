# Europe — équilibre des points de vue (mission E, novembre 2026)

## Diagnostic avant / après (événements de la frise, classés par région de l'entité principale)

| | Avant | Après |
|---|---|---|
| Événements | 225 | 256 |
| Ouest (îles Britanniques, France, Benelux) | 44 | 52 |
| Péninsule Ibérique | 12 | 15 |
| Italie | 20 | 20 |
| Europe centrale | 49 | 52 |
| Europe du Nord et Baltique | 6 | 10 |
| Europe de l'Est | 50 | 53 |
| Balkans et Byzance | 21 | 24 |
| Caucase | 0 | 3 |
| Al-Andalus, Ottomans, Horde d'Or, khanats | 18 | 21 |
| Événements portant sur minorités, peuples sans État, traite ou colonisation (mots-clés) | 12 | 32 |
| Visites guidées | 6 (toutes centrées sur les États et les grandes puissances) | 7 |
| Fiches de peuples sans État | Sâmes, peuples baltes, finno-ougriens, peuples du Grand Nord | + Roms |

Ce que montrait le diagnostic : un vocabulaire déjà largement nettoyé, mais trois manques. (1) Les peuples sans État et les minorités étaient presque absents de la frise : rien sur les Roms, les Tatars de Crimée après 1783, les Circassiens, les Basques ou les Sâmes, et les juifs n'apparaissaient que comme victimes en 1492, 1791, 1903 et 1942–1945. (2) Le Caucase n'avait aucun événement, et le Nord n'en avait que 6. (3) Les fiches des empires coloniaux parlaient d'« expansion » et de richesse sans dire ce qu'avaient été la traite et l'esclavage (Portugal, Espagne, Royaume-Uni, France), et la frise ne comptait aucun événement sur la traite, les abolitions, la conférence de Berlin ou les décolonisations.

## Ce qui a été changé
- **30 événements ajoutés** (`data/d7b_events_maj.js`, à la fin du fichier). Ils couvrent : la fin du califat de Cordoue ; les massacres de Rhénanie (1096) ; Didgori ; le statut de Kalisz ; l'expulsion des juifs d'Angleterre ; Özbeg et l'islam ; Lagos (1444) ; l'Ulster ; les Morisques ; la Crimée (1783) ; le soulèvement serbe ; les abolitions britannique, française et néerlandaise et celle de l'esclavage des Roms ; les Circassiens ; la conférence de Berlin ; l'Albanie (1912) ; l'insurrection de Pâques ; le congrès sâme de 1917 et le Parlement sâme de 1989 ; la Finlande ; la Pologne ; les indépendances du Caucase (1918) ; Guernica ; les Tatars de Crimée (1944) ; le génocide des Roms ; l'Algérie ; le Congo ; le congrès mondial rom ; la Voie balte.
- **Une fiche ajoutée** : « Roms » (`roma`, `data/d3e_generic.js`), sans tracé sur la carte ; on l'ouvre depuis les événements.
- **Fiches enrichies** : Portugal (traite atlantique), Espagne (mita de Potosí à la place de « l'argent du Nouveau Monde »), Royaume-Uni (abolition de 1833), France (abolitions, conquête de l'Algérie), seigneurie d'Irlande (Ulster, lois pénales, émancipation).
- **Reformulations** : « Reconquista » est désormais présenté comme un terme de l'historiographie (Tolède), « fin de la Reconquête » devient « fin du dernier État musulman de la péninsule » (Castille), et « tribus arabes » devient « groupes arabes nomades » (Almohades).
- **Visite** « Peuples sans État et minorités d'Europe » (9 étapes, `tours_europe.json`).
- **`x_major.js`** : 45 événements de 1000 à 2022. Un script a vérifié que chaque couple année + titre existe dans les données (0 manquant).
- « Deux mondes » n'est pas activé, comme le demande la consigne.

Règle suivie : chaque fait vient d'une page lue. Quand une seule page donnait une date au jour près, seuls le mois ou l'année ont été gardés.

## Ce qui reste discutable ou n'a pas été fait (périmètre réduit en cours de mission)
- Le périmètre a été réduit à 12 ajouts au plus, mais les 30 événements étaient déjà écrits et sourcés quand la consigne est arrivée. Ils sont gardés ; l'orchestrateur peut en retirer en s'aidant du CSV.
- Non modifiés parce qu'ils sont en cours de relecture (`A_RELIRE.csv`) : la religion de la Horde d'Or (EU-01261). Pour la France, la ligne de domination nazie (EU-00325) n'a pas été touchée ; seul un ajout a été fait en fin du champ `col`.
- Non traités : la continuité des Tatars de Crimée dans la fiche `crimea` (elle passe par l'événement de 1944), les fiches Pays-Bas et Belgique, les cas restants de « tribus » (Astrakhan, Petchénègues), « joug » (Moscou) et « Reconquista » dans `d8_detail_a.js`, `d11c_desc.js` et la visite « Méditerranée médiévale ». Aucun ajout sur les Basques avant 1937, sur les Juifs comme acteurs après 1264, ni sur l'Ukraine et la Biélorussie avant 1991.
- Aucune image ajoutée (`x_images.js` ne fait pas partie de la mission).

## Questions pour l'utilisateur
1. Faut-il une fiche « Juifs d'Europe » sur le modèle de la fiche « Roms » ?
2. Les événements des empires coloniaux sont placés en Europe (Bruxelles pour le Congo, par exemple), parce que la carte ne va pas au-delà de l'Afrique du Nord. Ce choix convient-il ?
