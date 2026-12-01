# Amérique du Sud : équilibre des points de vue (mission E, 29/11/2026)

## Diagnostic chiffré (avant → après)
| Indicateur | Avant | Après |
|---|---|---|
| Événements de la frise | 122 | 134 |
| dont acteurs principaux autochtones ou afro-descendants | 18 (15 %) | 30 (22 %) |
| dont puissance coloniale ou extérieure comme sujet | 38 | 38 |
| dont États nationaux | 66 | 66 |
| Événements à acteurs autochtones ou afro après 1808 | **0** | 6 |
| Événements qui nomment des peuples autochtones ou afro-descendants | 26 | 38 |
| Fiches autochtones / coloniales, longueur moyenne | 18 fiches, 1 240 car. / 21 fiches, 1 255 car. | inchangé |
| Entités marquées `aut` (« Deux mondes ») | 0 | 18 |
| Visites : étapes à acteurs autochtones ou afro | 7 sur 31 | 16 sur 40 |
| Scènes d'introduction | 11 sur 11 (sociétés autochtones) | inchangé |
| Histoire des pays (DETAIL) qui nomme ces peuples | 27 sur 261 | inchangé |
Classement par script (entité de rattachement et titre), donc approximatif.

## Constats
- Les fiches autochtones sont riches et équilibrées : résistances (Tucapel, Curalaba, guerres calchaquíes), effondrement démographique, chiffres actuels. Elles ont presque la même longueur que les fiches coloniales.
- Il y avait un silence net dans la frise : après 1808, les peuples autochtones et afro-descendants n'y apparaissaient que comme victimes (Araucanie, « Conquête du désert », caoutchouc), et jamais comme acteurs. Diplomatie (parlements mapuche), marronnage hors Palmares, époque contemporaine (CONAIE, constitutions plurinationales) : rien.
- L'histoire des pays (DETAIL) reste centrée sur les États nationaux. C'est une limite assumée, non corrigée faute de place.
- Vocabulaire : il était déjà largement propre. Il restait « Indiens » (3 fois), « indigène » (3 fois) et l'expression « pacification », qui n'était pas attribuée. Il y avait aussi 13 mentions de source dans les textes affichés (« selon la source », « la fiche », « l'article », « selon cette page ») : elles sont retirées.

## Corrections
- 12 événements ajoutés à `data/d7b_events_maj.js` : conquête muisca, Tamoios, parlement de Quilín, San Basilio de Palenque, Juan Santos Atahualpa, Saramaka, Cabanagem, génocide des Selk'nam, Napalpí, révolution guna, soulèvement de la CONAIE en 1990, constitution bolivienne de 2009.
- 4 événements reformulés en double point de vue : Manco Inca à Cuzco, Micaela Bastidas, Bartolina Sisa, « pacification de l'Araucanie » attribuée aux autorités chiliennes avec le soulèvement de 1881 non unanime.
- Nouvelle visite `autochtones` de 9 étapes, de 1536 à 2009 ; `aut:1` sur les 18 entités autochtones ; `TWCFG` dans `d0_config.js` ; `x_major.js` de 45 événements, vérifié par script (0 manquant).
- Le détail est dans `amsud-ajouts.csv`.

## Points restants et questions
- `corrections/A_RELIRE.csv` AMS-01285 (Tomás Catari) : la date de mort indique « non précisée dans la source » alors que le texte donne le 15 janvier 1781. Je n'y ai pas touché, car la ligne est en relecture.
- Les faits suivants ont été vérifiés mais pas intégrés, pour respecter le plafond de 12 ajouts : Taki Onqoy (vers 1564–1572), guerres calchaquíes (1560–1667), Berbice (1763), Tapihue (1825), révolte des Malês (1835), Kuruyuki (28 janvier 1892), parc du Xingu (1961), territoire yanomami (1992), Evo Morales (2006), Elisa Loncón (4 juillet 2021). Les textes prêts se trouvent dans `refonte/notes/equilibre-amsud.md`.
- La date exacte de Quilín (6 janvier 1641) n'est confirmée que par une seule page : seule l'année est écrite.
- Question : faut-il aussi rééquilibrer l'histoire des pays (DETAIL), par exemple avec les droits quilombolas de la constitution brésilienne de 1988, la loi 70 de Colombie ou les droits de la nature en Équateur ?
