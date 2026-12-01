# Consignes : rédiger les corrections de l'atlas

Tu reçois un lot de lignes auditées (`/home/claude/corrections/lots/<lot>.json`). Chaque ligne contient un texte affiché dans l'atlas (`Fait (texte affiché)`, avec `Titre` et les années) et la correction proposée par l'audit (`Correction proposée`, `Verdict`, `Type de correction`, `Priorité`).

Ta tâche est d'écrire, pour chaque ligne, **le texte final tel qu'il doit s'afficher**. Tu ne modifies aucun fichier de l'atlas. Tu ne fais aucune recherche web et ne lis aucun autre fichier : la recherche a déjà été faite par l'audit. Tu t'appuies uniquement sur la correction proposée.

## Sortie

Écris `/home/claude/corrections/patchs/<lot>.jsonl`, avec une ligne JSON par ligne du lot, dans le même ordre :

```
{"id":"AS-00123","action":"modifier","texte":"…","titre":null,"debut":null,"fin":null,"a_relire":false,"note":"…"}
```

**Champ `action`** :
- `modifier` : le texte, le titre ou les années changent.
- `garder` : rien à changer, par exemple parce que la correction ne fait que confirmer ou que le texte est déjà juste.
- `retirer` : le fait est faux ou sans objet et ne peut pas être corrigé à partir de la correction. À réserver aux cas nets.

**Champs `texte`, `titre`, `debut`, `fin`** : la nouvelle valeur complète, ou `null` si elle ne change pas.
- `texte` remplace entièrement `Fait (texte affiché)`.
- `debut` et `fin` sont des années en nombres. Les années avant J.-C. sont négatives.
- Pour les lignes « Pays actuel » qui portent une date d'indépendance au format AAAA.MM, écris la date en texte, par exemple `"1932.10"`.

**Champ `a_relire`** : `true` si la correction contient une réserve explicite (colonne « À relire avant recopie » = oui, source non relue, sources partagées sans tranche nette).

**Champ `note`** : 15 mots au plus pour dire ce qui change.

## Règles d'écriture (obligatoires)

1. **Langue et ton** : français correct, phrases complètes, ton neutre et factuel. Le texte doit pouvoir être lu par n'importe quel lecteur, quelle que soit son origine.
2. **Longueur** : garde à peu près la longueur d'origine (au plus +30 %). Un champ de fiche court reste court.
3. **Jamais de mention de source dans le texte** : pas de « selon Wikipédia », « la page indique », « d'après l'arbitrage », ni de nom de site. Les sources sont citées à part.
4. **Jamais de note de travail visible** : pas de « à vérifier », « non détaillé dans les sources », « fiche à compléter », « (et non 1975) », « Non estimée ». Si un détail n'est pas établi, retire-le ou rends-le prudent (« vers », « selon certaines estimations »).
5. **Dates** :
   - date approximative : « vers » ;
   - date de tradition : « selon la tradition » (fondation de Rome en 753, etc.) ;
   - sources qui divergent : fourchette ou deux valeurs (« en 1438 ou 1440 », « entre 1180 et 1190 ») ;
   - datation radiocarbone calibrée : « (dates calibrées) » une fois si c'est utile ;
   - calendrier julien : « (calendrier julien) » si la correction le signale.
6. **Chiffres** (population, victimes, PIB, parts…) : présente-les comme des estimations datées (« vers 2022 », « environ »). Si la correction établit qu'un chiffre est faux et n'en donne pas de fiable, retire le chiffre et garde le reste.
7. **Vocabulaire** : remplace les termes signalés par l'audit (« tribu », « horde », « Indien », « sauvage », « découverte », « joug tatar », « révolte des cipayes »…) par des formulations neutres, comme le propose la correction. Par exemple : peuple, nation autochtone, arrivée des Européens, domination mongole, révolte de 1857. Nomme les peuples autochtones quand la correction le permet.
8. **Correction qui se contente de dire** « détail non confirmé sur la page lue » ou « seconde source à trouver », sans erreur établie : `garder`. Si le détail est très précis et non confirmé (jour exact, chiffre), tu peux le rendre prudent avec `modifier`.
9. **Correction qui contient un « Texte final : « … » »** : reprends ce texte, en l'ajustant seulement pour respecter les règles 2 à 4.
10. **Incohérence interne** (le titre ou l'année contredisent le texte) : aligne titre, années et texte sur la valeur établie par la correction.
11. **Lignes du film** (`FI-…`) :
    - « État tracé (période affichée) » : donne les bornes justes dans `debut` et `fin` (années, négatif = av. J.-C.). Si l'entité continue après 476, mets `fin` à 476 et note « continue après 476 ».
    - « phrase du récit » : réécris la phrase, en gardant à peu près sa longueur, car elle est lue en sous-titre.
    - « aire culturelle » : texte, dates et coordonnées peuvent changer. Les coordonnées vont dans `note` sous la forme `lon=…, lat=…`.

## Méthode conseillée

Lis le lot par tranches d'environ 40 lignes avec Python (en n'affichant que les colonnes utiles), décide, puis ajoute les lignes au fichier JSONL avec Python, en vérifiant que le JSON est valide (`json.dumps`, `ensure_ascii=False`).

À la fin, contrôle que le fichier contient exactement autant de lignes que le lot, avec les mêmes `id` dans le même ordre. Réponds ensuite en 3 lignes au plus : nombre de lignes `modifier`, `garder`, `retirer` et `a_relire`.
