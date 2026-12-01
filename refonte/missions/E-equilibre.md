# Mission E — équilibre des points de vue et parcours essentiel d'une carte

L'utilisateur demande de « réévaluer l'équilibre des points de vue pour les nations colonisées, océaniennes, amérindiennes, etc. ». Tu traites **une seule carte** (indiquée dans ta consigne, avec ses points d'attention). Lis d'abord `refonte/SPEC.md` (surtout §4, §6, §9).

## Cadre

- Tu ne modifies que les **fichiers de données** de ta carte (`d*.js`, `data*.js`, `data/…`) et son fichier de visites `tours_<x>.json` à la racine ; jamais les fichiers moteur (liste dans SPEC §2). Tu crées `x_major.js` à la racine du dossier de la carte, et tes rapports dans `refonte/equilibre/`.
- Modèle de données : lis les fichiers de ta carte (entités `ENT` / `POWERS` avec rubriques, `MOD`, `DETAIL` avec `ev`, `EVENTS`, `PLACES`, flèches, glossaire, scènes d'introduction, visites). `node tools/dumpall.js` et `tools/export_facts.py` montrent comment tout lire. Respecte exactement les formats existants, y compris le champ de source de chaque élément.
- Modifie par remplacement exact de chaînes (outil Edit), jamais par script global. Après chaque série de modifications : `tools/test_data.sh <dossier> rapide` (construction + syntaxe) ; à la fin : `tools/test_data.sh <dossier>` (test complet ; pour l'Amérique du Nord, 15 à 25 minutes : lance-le en arrière-plan).
- Avant de modifier un texte existant, vérifie (grep sur un extrait) qu'il ne figure pas dans `corrections/A_RELIRE.csv` : l'utilisateur relit ces lignes en ce moment. S'il y figure, n'y touche pas et signale-le dans ton rapport.
- Sauvegarde avant de commencer : `tools/save.sh avant-equilibre-<carte> <dossier>`.

## Travail

1. **Diagnostic chiffré et qualitatif** (`refonte/equilibre/<carte>.md`) :
   - part des événements, des fiches, des lieux, des étapes de visites et des scènes d'introduction dont les acteurs principaux sont des peuples autochtones, colonisés ou locaux, face à ceux dont le sujet est une puissance extérieure ; longueur moyenne des fiches de chaque groupe ;
   - qui est le sujet grammatical des phrases (les peuples concernés agissent-ils, ou subissent-ils seulement ?) ; événements racontés du seul point de vue du colonisateur ;
   - vocabulaire (SPEC §6) : relevé par grep des termes à éviter et des tournures eurocentrées (« découverte », « Nouveau Monde », « pacification », « tribu », « indigène » comme nom, « primitif », « exploration » d'une terre habitée…) ;
   - noms : endonymes absents, noms coloniaux employés seuls ;
   - silences : résistances, diplomatie et traités, institutions politiques, savoirs et économie, continuités jusqu'à aujourd'hui (nations reconnues, revendications, renaissances linguistiques), traite et travail forcé, effondrements démographiques, déplacements ; périodes ou régions vides ;
   - à l'inverse : passages qui prennent parti, jugements de valeur, anachronismes militants. **Équilibrer n'est pas inverser le biais** : ton neutre, faits datés et sourcés, plusieurs lectures présentées quand les historiens divergent.
2. **Corrections** :
   - reformule les textes eurocentrés ou passifs (même contenu factuel, autre point de vue ou point de vue double) ;
   - ajoute ce qui manque, par ordre d'importance et sans gonfler : de l'ordre de 15 à 30 événements ou enrichissements de fiches, quelques entités ou lieux si une lacune est flagrante **et** si l'entité peut être décrite sans tracé nouveau sur la carte (tu ne peux pas ajouter de frontières) ; chaque ajout avec sa source dans le champ prévu, vérifié sur la page citée (WebFetch / WebSearch ; Wikipédia en français d'abord, en anglais ensuite ; toute date précise confirmée par une seconde page) ; **rien d'inventé** : ce qui n'est pas confirmé n'entre pas ;
   - visites guidées : vérifie le point de vue des visites existantes ; s'il n'y en a pas déjà une, ajoute une visite racontée du point de vue des peuples autochtones ou colonisés (6 à 9 étapes, même format) ; Océanie : le fichier `tours_oceanie.json` n'existe pas encore, crée-le avec trois ou quatre visites ;
   - « Deux mondes » : l'affichage (frise double autochtones / empires, part du territoire) s'appuie sur le champ `aut` des entités, aujourd'hui renseigné seulement pour l'Amérique du Nord (regarde comment dans `amnord/data/` et dans `twoworlds.js`). Suis la consigne propre à ta carte à ce sujet ;
   - tout est consigné dans `refonte/equilibre/<carte>-ajouts.csv` (SPEC §6) : l'utilisateur fera vérifier ce fichier de façon indépendante.
3. **Parcours essentiel** : `x_major.js` (SPEC §4), 35 à 45 événements qui racontent l'histoire rapide de la carte de l'an 1000 à aujourd'hui, répartis dans le temps et l'espace, où les peuples de la région sont acteurs (pas seulement les conquêtes venues d'ailleurs). Titres et années **exactement** comme dans les données finales (vérifie par script que chaque couple année + titre existe).
4. **Rapport** `refonte/equilibre/<carte>.md` : diagnostic avant / après (mêmes chiffres), liste de ce qui a été changé, ce qui reste discutable ou n'a pas pu être sourcé, questions pour l'utilisateur.

Notes de continuité : `refonte/notes/equilibre-<carte>.md`. Rapport final à l'orchestrateur : 15 lignes au plus.
