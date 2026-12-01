# Amérique du Nord — équilibre des points de vue (mission E, 29 novembre 2026)

Périmètre réduit sur consigne de l'orchestrateur (limite d'usage) : champ `aut`, reformulations flagrantes, 12 ajouts au plus, `x_major.js`, rapport court.

## Diagnostic chiffré (heuristique, script `scratchpad/amnord_eq/diag.js`)
| Mesure | Avant | Après |
|---|---|---|
| Événements de la frise | 236 | 248 |
| … dont entité de référence autochtone (`aut`) | 93 (39 %) | 102 (41 %) |
| … dont texte mentionnant un peuple autochtone | 126 | 141 |
| … type « autochtone » | 96 | 107 |
| Chronologies des pays (DETAIL) : événements mentionnant autochtones / personnes asservies | 109 + 70 sur 379 | inchangé |
| Fiches : autochtones / coloniales ; longueur moyenne | 63 / 37 ; 1 402 / 1 227 car. | inchangé |
| Lieux liés aux autochtones (heuristique) | 34 / 131 | inchangé |
| Scènes d'introduction centrées sur les peuples autochtones | 9 / 13 | inchangé |
| Flèches (ARRIVALS) d'acteurs autochtones | 10 / 37 | inchangé |

Par période (événements / dont réf. autochtone) : 1000–1491 15/15 ; 1492–1606 22→23/8→9 ; 1607–1762 38→39/11 ; 1763–1820 40→41/17→18 ; 1821–1889 51→55/22→26 ; 1890–1944 20→21/6→7 ; 1945–2026 50→54/14→16.

## Constats
- `aut` : couvre toutes les entités autochtones (63, y compris aires culturelles et `indian_territory`) ; aucune entité coloniale marquée. `indian_territory` compte comme autochtone dans la part de territoire (défendable : gouvernements des Cinq nations jusqu'en 1906) — à arbitrer.
- Coutures « Deux mondes » : le moteur classe un événement « couture » seulement si sa liste de cadrage contient les deux mondes. 26 événements (traités, guerres, déportations avec les États-Unis, pensionnats canadiens) n'avaient qu'un monde ; ajouter `usa` au cadrage aurait surligné tout le pays, d'où la constante `TWX` (data/d14_extra.js) à lire par le moteur refondu. Mixtón : cadrage `mx_north` ajouté.
- Le fil autochtone est déjà riche (traités, déportations, Red Power, Nunavut, CVR). Lacunes : Comanches absents de la frise ; Batoche 1885 seulement dans la chronologie du Canada ; pas d'internats américains ; diplomatie et savoirs (syllabaire cherokee) ; Marrons ; traités modernes canadiens ; renaissance linguistique.
- Petites îles des Caraïbes : chronologies très coloniales (« Colomb aperçoit/baptise l'île » partout en type « conquête ») ; non modifié.
- Vocabulaire : « tribu(s) » (11), « indigènes » (2), « Nouveau Monde » (2), une mention de la source dans un texte affiché (Fort Laramie 1851) ; une vingtaine d'autres « selon la source », « l'encadré », « date à confirmer », « non vérifié » restent dans des fiches et chronologies.

## Changements
10 modifications et 12 ajouts, détaillés dans `amnord-ajouts.csv` : Enriquillo, Marrons de Jamaïque, paix comanche de 1786, syllabaire cherokee, Quanah Parker et la guerre de la rivière Rouge, Carlisle, Résistance du Nord-Ouest, code talkers navajos, Livre blanc / Livre rouge, Baie-James, traité nisga'a, loi mexicaine sur les langues de 2003. Titre « Dakota War » → « Guerre des Dakotas de 1862 ». `x_major.js` : 45 événements, tous vérifiés par script (année + titre).
Visite : « La conquête de l'Ouest vue par les nations autochtones » existe déjà ; pas de nouvelle visite.

## Reste à faire / discutable
- Notes de travail et mentions de source visibles restant dans les fiches et DETAIL (d2_native l.39, 48, 49, 83, 89, 111, 246 ; d2b_native l.98, 167, 283, 350 ; d3b_colonial l.95, 124 ; d7_mod_a l.9 ; d8_detail_a l.28, 33, 36, 49, 57, 58, 63, 66 ; d8_detail_b l.10, 24, 51, 55 ; eras_a.json l.7 ; d8_detail_c l.228). Non touchées dans A_RELIRE : d2b_native l.12 (AMN-01508) et l.454 (AMN-00886).
- « tribu(s) » encore dans 6 fiches (d2b_native) et une étape de visite ; « Nouveau Monde » dans le glossaire et dans une étape (AMN-02476, en relecture).
- Faits vérifiés mais non ajoutés (quota) : Medicine Lodge 1867, indemnité d'Haïti 1825 (déjà en chronologie et en visite), loi d'Alaska de 1945 (Peratrovich), déplacement dans l'Extrême-Arctique (1953–1955), Calder 1973 seul, Déclaration de l'ONU de 2007, prix Nobel de Rigoberta Menchú, loi canadienne sur les langues autochtones de 2019.
- Questions : garder `indian_territory` en `aut` ? Le moteur refondu lira-t-il `TWX` ?
