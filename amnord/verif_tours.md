# Vérification des tours, des ères et des repères mondiaux

Sources : pages Wikipédia EN/FR indiquées dans chaque ligne, lues par WebFetch (dates, chiffres et faits comparés aux textes). Les corrections sont appliquées directement dans les fichiers.

## Corrections dans /home/claude/tours_amnord.json

1. Visite 0, étape 13 (Wounded Knee) : « l'armée compte 25 à 31 tués » → « l'armée compte 25 tués et 39 blessés ». https://en.wikipedia.org/wiki/Wounded_Knee_Massacre
2. Visite 1, étape 16 (Tlaxcala) : « fonde Villa Rica de la Vera Cruz en avril » → « fonde Villa Rica de la Vera Cruz début juin, après un débarquement le Vendredi saint (22 avril 1519) ». https://en.wikipedia.org/wiki/Spanish_conquest_of_the_Aztec_Empire
3. Visite 1, étape 16 (Tlaxcala) : « plus de 10 000 guerriers quittent Tlaxcala avec Cortés pour le siège de 1521 » → « accompagnent Cortés lors de la campagne de Texcoco (fin décembre 1520) » ; « les alliés ont pu atteindre 200 000 hommes » → « l'infobox estime la force tlaxcaltèque entre 80 000 et 200 000 hommes ». https://en.wikipedia.org/wiki/Spanish_conquest_of_the_Aztec_Empire
4. Visite 1, étape 17 (Cholula) : l'embuscade de 20 000 soldats mexicas est une affirmation de Cortés dans ses lettres, et non un renseignement de La Malinche ; celui-ci évoquait un meurtre des Espagnols pendant leur sommeil. Phrase réécrite. https://en.wikipedia.org/wiki/Cholula_massacre
5. Visite 1, étape 20 (variole) : retiré « les Espagnols, chez qui la variole était endémique, sont peu touchés » (aucune page ne le confirme). https://en.wikipedia.org/wiki/Siege_of_Tenochtitlan
6. Visite 1, étape 23 (Mixtón) : retiré « La localisation exacte du lieu est approximative » (non confirmé par la page). https://en.wikipedia.org/wiki/Mixt%C3%B3n_War
7. Visite 2, étape 26 (Taïnos) : « marqueurs génétiques amérindiens subsistent dans les populations actuelles des Antilles hispanophones » → « une ascendance amérindienne, souvent par la lignée maternelle, subsiste dans de nombreuses populations caribéennes actuelles » (la page ne parle pas des seules Antilles hispanophones). https://en.wikipedia.org/wiki/Ta%C3%ADno
8. Visite 2, étape 30 (Code noir) : « Le texte n'a jamais été formellement abrogé après 1848 » → « n'a pas été formellement abrogé lors de l'abolition de 1848 ; l'Assemblée nationale en a voté l'abrogation à l'unanimité le 28 mai 2026 ». https://en.wikipedia.org/wiki/Code_Noir et https://lcp.fr/actualites/esclavage-les-deputes-votent-a-l-unanimite-l-abrogation-du-code-noir-437005
9. Visite 2, étape 31 (traite) : retiré « Manning retient environ 12 millions d'embarqués » (non trouvé dans la page) ; conservé « Manning retient environ 1,5 million de morts à bord ». https://en.wikipedia.org/wiki/Atlantic_slave_trade
10. Visite 2, étape 38 (Cuba) : « plus d'un million selon la page citée » → « près de 500 000 selon la page citée » (372 449 + au moins 123 775). https://en.wikipedia.org/wiki/Slavery_in_Cuba

## Corrections dans /home/claude/amnord/data/eras_a.json

11. Ère « Chefferies du Mississippi et cités mésoaméricaines » : ajout que la page Templo Mayor dit aussi la construction « après 1325 » ; la date 1325 est conservée. https://en.wikipedia.org/wiki/Templo_Mayor
12. Ère « Triple Alliance et nations autochtones » : Moctezuma Ier « de 1440 à 1468 » → « de 1440 à 1469 » (infobox et tableau des tlatoani). https://en.wikipedia.org/wiki/Moctezuma_I
13. Ère « Conquête espagnole » : « (30 juin ou 10 juillet 1520) » → « (du 30 juin au 4 juillet 1520 selon les sources) ». https://en.wikipedia.org/wiki/La_Noche_Triste
14. Ère « Puissance américaine » : Wounded Knee « (90 selon les rapports officiels) » → « (90 selon l'infobox de l'article) ». https://en.wikipedia.org/wiki/Wounded_Knee_Massacre

## Repères mondiaux (/home/claude/amnord/data/d8_global.js)

Aucune correction nécessaire : les 33 entrées ont été vérifiées (dates, durées, chiffres, lieux) et sont confirmées par les pages Wikipédia citées. GLOBAL et GSRC ont 33 éléments chacun et restent alignés. Le fichier est syntaxiquement valide (node --check).

## Points non vérifiés ou laissés en l'état

- Coordonnées : vérifiées à grande échelle seulement (écart attendu inférieur à 0,5°). Horse Creek (1851) n'a pas été contrôlé précisément.
- Affirmations non confirmées par les pages lues, mais conservées car plausibles et non contredites : Columbus « 39 hommes retrouvés morts en novembre 1493 » ; Toussaint « meurt en prison dans le Jura » ; Cholula et Tenochtitlan (« dizaine de jours », contrôle de la province du Nord) ; Velázquez et l'expédition de 1519.
- Ère « Empires coloniaux rivaux » : « l'Acadie passe aux Britanniques par le traité d'Utrecht » est conservé. La page du traité parle de la cession de la Nouvelle-Écosse, dont l'Acadie fait partie.
- Cuauhtémoc pendu en 1525 : la page marque cette date « citation needed ». Conservé, à signaler si le texte doit être sourcé.
- Dawes Act : la page donne environ 90 millions d'acres perdus ; le texte « 90 à 100 millions » est conservé.
- Haïti (dette) : la page est incohérente (90 ou 60 millions en 1838) ; le texte garde 90 millions, chiffre du corps de l'article.
