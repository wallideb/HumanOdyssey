# Décisions de l'utilisateur au 1er décembre 2026 — consignes pour la suite

À déposer dans `docs/`. Ce fichier **complète `docs/MIGRATION.md` et `docs/A_FAIRE.md` et l'emporte sur eux en cas de contradiction**
(notamment : le mode de publication de l'étape 2 et les « questions restées sans réponse », qui sont désormais tranchées).
Les règles de `CLAUDE.md` s'appliquent à chaque tâche ; elles sont rappelées à la fin.

## 1. Décisions

| Sujet | Décision |
|---|---|
| Dépôt | `wallideb/HumanOdyssey`, public. `dev` : branche par défaut et de travail. `main` : version publiée. |
| Titre affiché | « Human Odyssey — Atlas des histoires humaines » |
| Auteur affiché | Aucun nom : seulement le lien vers le dépôt |
| Licences | Code et données : GPL-3.0 (fichier `LICENSE` déjà présent). Textes : CC BY-SA 4.0. Musique et autres créations propres : CC BY-SA 4.0. Images des événements : hors licence du site (Wikimedia Commons, licence affichée sous chaque image). Détail et attributions manquantes : `docs/LICENCES.md`. |
| Polices et bibliothèques | Tout copier dans le site, avec les textes de licence (SIL OFL 1.1, ISC) |
| Adresse | `https://wallideb.github.io/HumanOdyssey/` (pas de nom de domaine) |
| Publication | Les deux versions en ligne en même temps : `main` à la racine, `dev` sous `/dev/` |
| Signalements | Tickets GitHub du dépôt. Drapeau aussi sur l'accueil et dans le film. |
| Trois textes à relire (Tomás Katari ; étapes « Kanem » et « Luanda » de la visite d'Afrique) | Les vérifier sur Wikipédia |
| 98 corrections d'audit non appliquées | Les reprendre avec la règle des sources |
| 254 corrections faites par des agents | Faire contrôler un échantillon de 50 par un second passage indépendant |
| Faits retirés faute de source | Les rétablir quand Wikipédia les confirme |
| 54 événements majeurs sans image | Les laisser sans image |
| Licences des 211 images | Les recontrôler toutes, automatiquement, **avant** la mise en ligne sur `main`, une fois tout le reste opérationnel |
| Relecture visuelle de l'Afrique, de l'Asie, de l'Amérique du Nord et de l'Amérique du Sud | La faire avant la mise en ligne sur `main`, **sur la version `dev` en ligne** |
| Deux défauts connus (panneau « Ce qui change » resté ouvert en mode Complet ; infobulle de survol pendant un carton) | Les corriger |
| Anciennes pages claude.ai | Bandeau « cette page a déménagé » |
| Voix off du film | À voir plus tard : ne rien préparer, ne rien télécharger |
| Défauts encore visibles par l'utilisateur | Aucun signalé pour l'instant : lui reposer la question après la première mise en ligne de `dev` |

## 2. Ordre de travail

1. **Étape 1 de `docs/MIGRATION.md`**, inchangée : décompresser, `npm install`, reconstruire, comparer à `docs/site.md5`, lancer les
   tests, rendre compte avant toute publication. `docs/site.md5` ne décrit que l'état livré : dès la première modification voulue du
   site, il ne sert plus de référence ; le régénérer à chaque version publiée.
2. **Mettre `dev` en ligne sous `/dev/`** (section 3).
3. **Préparer `main`** : tout ce qui est marqué « avant `main` » dans la section 4.
4. **Fusionner `dev` dans `main`** par une demande de fusion, publier à la racine, contrôler le site en ligne.
5. **Après la publication** : le reste de la section 4, puis `docs/A_FAIRE.md`.

## 3. Publication : `main` à la racine, `dev` sous `/dev/`
- Une branche `gh-pages` reçoit les deux constructions : un déploiement déclenché par `main` écrit à la racine sans toucher au dossier
  `dev/`, un déploiement déclenché par `dev` n'écrit que dans `dev/`. Chaque déploiement lance d'abord les quatre constructions et
  `node tools/test_site.js`, et s'arrête si un test échoue.
- Réglage du dépôt, à demander à l'utilisateur s'il n'est pas modifiable depuis la session : Pages → « Deploy from a branch » →
  `gh-pages`, dossier racine.
- Version `dev` : ajouter `<meta name="robots" content="noindex">` à ses pages, pour qu'elle ne concurrence pas la version définitive.
- Tant que `main` n'a pas de site : une page d'attente sobre à la racine, avec un lien vers `/dev/`.
- Vérifier après le premier déploiement : les huit pages, la navigation entre elles (les liens sont relatifs, ils doivent fonctionner
  dans le sous-dossier), les images des événements (jamais vues en conditions réelles), la musique, le film, le téléphone.

## 4. Consignes par tâche

### Avant `main`
- **Titre** : remplacer « Atlas des histoires humaines » par « Human Odyssey — Atlas des histoires humaines » là où il sert de titre du
  site (balises `<title>`, menu de l'atlas, accueil, crédits). Ne pas toucher aux phrases des textes qui parlent de « l'atlas ».
- **Licences et crédits** : appliquer `docs/LICENCES.md` en entier (fichier `LICENSE-TEXTES.md`, mention de licence visible, avis MIT de
  flag-icons, avis ISC de world-atlas, licence de Glottolog à vérifier sur son site, mention des tracés modifiés, page `credits.html`
  reliée depuis chaque page). Sur l'accueil, remplacer « libre de droits » par « CC BY-SA 4.0 » pour la musique. Aucun nom d'auteur :
  le lien vers le dépôt en tient lieu.
- **Polices et bibliothèques en local** : plus aucune requête vers Google Fonts ni jsDelivr ; joindre les textes de licence. Il restera
  les images chargées depuis Wikimedia Commons : le dire dans la page de mentions (l'adresse IP du visiteur est vue par Wikimedia).
- **Signalements** : `ATLAS_SIGNAL.url` = `https://github.com/wallideb/HumanOdyssey/issues/new?title={objet}&body={texte}`
  (`refonte/ui/atlas-menu.js`). Dans ce mode, retirer le champ « Votre contact » (les tickets sont publics) et indiquer qu'un compte
  GitHub est nécessaire ; garder « Copier le signalement ». Ajouter le drapeau sur l'accueil (objet : l'étape du récit affichée) et
  dans le film (objet : le chapitre et l'année affichés). Étendre `tools/test_signal.js` à ces deux pages ; vérifier que la fonction
  « Issues » du dépôt est activée.
- **Deux défauts connus** : les corriger, puis ajouter chacun au parcours `tools/ux_scenarios.js` pour qu'il ne revienne pas.
- **Relecture visuelle des quatre cartes** (Afrique, Asie, Amérique du Nord, Amérique du Sud), sur la version `dev` en ligne, bureau et
  téléphone : audit par clics réels, planches de captures regardées une à une, défauts corrigés puis revérifiés. Rendre compte carte par
  carte : planches regardées, défauts trouvés, défauts corrigés, ce qui n'a pas pu être vérifié.
- **Licences des 211 images** (en dernier, quand tout le reste fonctionne) : relire auteur et licence de chaque fichier par l'API de
  Wikimedia Commons, comparer aux `x_images.js`, corriger les écarts, retirer toute image dont la licence n'est pas libre. Si l'API
  n'est pas joignable depuis la session, le dire et ne rien supposer.

### Contenus (avant ou après `main`, à dire à l'utilisateur)
Méthode commune : celle de `refonte/relecture2/CONSIGNES.md` (lire la fiche française puis anglaise, corriger ou confirmer, retirer un
détail absent, donner une fourchette quand les dates divergent, ne laisser à l'utilisateur que les vrais conflits) et l'outil
`tools/appliquer_relecture.py`.
- **Trois textes** : Tomás Katari (glossaire d'Amérique du Sud), étapes « Kanem » et « Luanda » de la visite « Résister, négocier,
  s'émanciper » (`tours_af.json`).
- **98 corrections d'audit** : les lignes de `corrections/A_RELIRE.csv` dont l'identifiant n'est pas dans
  `relecture/relecture-489.json` (les 489 autres sont déjà traitées, contrairement à ce que laisse entendre `docs/A_FAIRE.md`).
  45 sont des retraits à décider, 35 visent un texte introuvable : vérifier d'abord si la correction est encore d'actualité.
- **Faits retirés faute de source** : `refonte/A_FAIRE_PLUS_TARD.md` et `refonte/equilibre/nettoyage.csv` ; rétablir ceux que
  Wikipédia confirme, laisser les autres retirés.
- **Contrôle des 254 corrections** : tirer 50 lignes au hasard parmi les verdicts « modifier » de `refonte/relecture2/sorties/*.jsonl`,
  réparties entre les cartes et le film ; les faire relire par un passage qui n'a pas produit ces corrections, à partir des fiches et
  non de la justification déjà écrite. Rendre le nombre d'erreurs trouvées et les corriger. Si plus de 5 lignes sur 50 sont fausses,
  s'arrêter et demander à l'utilisateur s'il veut étendre le contrôle.

### Hors de portée de cette conversation
- **Bandeau sur les anciennes pages claude.ai** : ces pages ne se modifient que depuis claude.ai. L'utilisateur le demandera dans la
  conversation d'origine, une fois l'adresse définitive en ligne.
- **Voix off** : en attente d'une décision.

## 5. Règles du dépôt à garder en tête (détail dans `CLAUDE.md`)
- Répondre en français ; aller au plus efficace.
- Ne rien inventer : un fait non vérifié se dit « non vérifié ». Citer les sources dans les réponses, jamais dans les textes de l'atlas.
- Règle des sources : Wikipédia fait foi en l'absence d'autre source ; une source historique documentée qui diffère l'emporte ; dans
  le doute, Wikipédia. L'avertissement de chaque page couvre le risque d'erreur.
- Corriger les défauts constatés au lieu de les lister. Ne jamais conclure sur les seuls tests automatiques : audit par clics réels
  **et** planches de captures regardées.
- Après deux essais infructueux, changer d'approche.
- Peu de sous-agents, consignes courtes ; un commit par étape aboutie ; compléter `docs/JOURNAL.md` à la fin de chaque séance.
- Ne jamais relancer `tools/ponctuels/apply_patches.py`. Ne rien télécharger pour la voix off sans accord.

## 6. Ce qui revient à l'utilisateur
- Régler Pages sur la branche `gh-pages` si la session ne peut pas le faire ; garder « Issues » activé.
- Regarder lui-même le site `dev` en ligne sur son téléphone et son ordinateur, et dire les défauts qu'il voit.
- Décider plus tard de la voix off.
