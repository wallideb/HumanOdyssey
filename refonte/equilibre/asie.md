# Asie : équilibre des points de vue (mission E, périmètre réduit)

Données : `asie/d*.js`, `tours_asie.json`. Les fichiers `asie/data*.js` sont des restes de la carte d'Afrique : `build.py` ne les utilise pas, je n'y ai pas touché. Détail ligne par ligne : `asie-ajouts.csv` (27 lignes).

## Diagnostic avant / après (script `diag.js`, classement fait par mots-clés, donc approximatif)

| Indicateur | Avant | Après |
|---|---|---|
| Événements de la frise | 150 | 162 |
| Acteur principal : puissance européenne ou américaine / État ou société de la région / peuple autochtone ou minorité | 16 / 130 / 3 | 17 / 138 / 6 |
| Événements liés à une domination extérieure (après 1490) / dont résistance ou action locale nommée | 35 / 8 | 43 / 14 |
| Frise : Asie centrale, Tibet et Xinjiang / Sibérie / Arabie | 7 / 2 / 4 | 9 / 2 / 4 |
| Visites / étapes / étapes centrées sur un acteur européen | 4 / 28 / 10 | 5 / 36 / 10 |
| Fiches : puissances extérieures / peuples autochtones (longueur moyenne) | 9 (659 car.) / 9 (373 car.) | inchangé |
| Chronologies des pays : événements / textes vides | 426 / 250 | 426 / 250 |

Constats :
- Le ton est déjà neutre et daté. Les sujets disputés (Tibet 1950, Nakba, Cachemire 1947) donnent déjà les deux points de vue.
- Les colonisations sont surtout racontées par leurs jalons militaires et diplomatiques (Plassey, traité de Saïgon, Union indochinoise). Les acteurs asiatiques n'y apparaissent souvent que comme vaincus.
- Les peuples autochtones ont des fiches courtes et presque aucun événement : seuls les Seediq (Wushe) et les Aïnous (Shakushain) sont cités, et seulement dans les chronologies des pays.
- Aucune visite n'était racontée du côté des sociétés colonisées.
- Vocabulaire : « tribu(s) » apparaissait six fois. Je n'ai relevé aucune « découverte » de terre habitée, aucun « indigène » employé comme nom, aucun « sauvage ».

## Changements
- **12 événements ajoutés à la frise** (`d7c_maj.js`) :
  - Chamil et l'imamat du Caucase (1834) ;
  - révolte des Santals (1855) ;
  - Ezo devient Hokkaidō, avec la suite pour les Aïnous jusqu'à la loi de 2019 (1869) ;
  - annexion du royaume de Ryūkyū (1879) ;
  - mouvement Cần Vương (1885) ;
  - révolte de 1916 en Asie centrale, ou Ürkün ;
  - le Kurdistan de Sèvres à Lausanne (1920) ;
  - Serment de la jeunesse indonésienne (1928) ;
  - rébellion de Saya San (1930) ;
  - famine du Bengale (1943) ;
  - République du Turkestan oriental (1944) ;
  - fin du statut spécial du Jammu-et-Cachemire (2019).
- **Textes réécrits :**
  - la révolte de 1857 : acteurs indiens et noms donnés à la révolte de chaque côté ;
  - la partition de 1947 : estimations des morts et des déplacés ;
  - Xinjiang 2017 : position de Pékin, rapport du Haut-Commissariat de l'ONU de 2022, rejet chinois.
- **Vocabulaire :** quatre emplois de « tribu(s) » remplacés (noms de mongols_t et arab_t, libellé « Peuples slaves » du résumé, Manzikert). Il reste « tribus qizilbash », « chef tribal » et « confédération(s) tribale(s) » : ce sont des termes d'usage pour l'Iran et la steppe, et je les ai laissés.
- **Nouvelle visite** « Les sociétés d'Asie face aux empires coloniaux », en 8 étapes : Diponegoro, Hul des Santals, 1857, Cần Vương, Ürkün, Serment de la jeunesse, marche du sel, indépendances de 1945.
- **`x_major.js`** : 45 événements de 1005 à 1991. Un script a vérifié que chaque couple année + titre existe dans la frise.
- Rien de ce qui figure dans `corrections/A_RELIRE.csv` n'a été touché.

## Ce qui n'a pas été fait ou n'a pas pu être sourcé
Je n'ai pas pu vérifier les ajouts suivants, faute de pouvoir lire assez de pages, et ils n'ont donc pas été faits :
- excuses de la présidente Tsai aux peuples autochtones de Taïwan (2016) ;
- création de l'État du Jharkhand (2000) ;
- Orang Asli ;
- peuples de Sibérie, pour lesquels la frise n'a toujours aucun événement propre.

Trois autres ajouts étaient vérifiés mais ont été laissés de côté pour respecter la limite de 12 : la République de Mahabad (1946), la loi philippine de 1997 sur les droits des peuples autochtones et la famine kazakhe de 1930-1933 (chiffres en cours de vérification).

Restent aussi à faire :
- 250 textes vides dans les chronologies des pays, notamment Shakushain, Kenesary, la guerre d'Aceh et la Nakba ;
- les fiches des peuples autochtones, qui restent courtes.

## « Deux mondes »
Non activé, comme demandé. Mon avis : en Asie, une opposition binaire entre autochtones et colons ne tient pas. Les Qing, la Russie et le Japon sont à la fois des États de la région et des empires conquérants, et la plupart des États colonisés étaient eux-mêmes des royaumes, pas des « peuples autochtones ». Une variante « puissances européennes et américaines / États et sociétés d'Asie » serait possible sur le plan factuel, mais elle laisserait de côté les colonisations russe et japonaise. Je la déconseille.

## Questions pour l'utilisateur
1. Faut-il compter les expansions russe, qing et japonaise comme « extérieures » dans les indicateurs ?
2. Faut-il remplacer aussi « tribus qizilbash » et « confédération tribale » ?
