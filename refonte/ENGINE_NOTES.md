# Moteur des cartes « Royaumes et empires » — notes d'architecture (M1)

État au 29 novembre 2026, après unification. Le moteur unique est dans `/home/claude/moteur/` ; les six dossiers de cartes ne contiennent plus que des **données** utiles (leurs anciens fichiers moteur ne sont plus lus par `moteur/build.py`).

## 1. Construire

```
python3 moteur/build.py <carte> [--donnees <dossier>] [--sortie <fichier.html>] [--major f] [--images f] [--visites f] [--essai f] [--charset] [--tolerant]
python3 moteur/build.py toutes --donnees refonte/snap --sortie refonte/work      # les six
```
`<carte>` : asie, afrique (dossier `src`), amsud, amnord, europe, oceanie. Par défaut les données sont lues dans le dossier vivant et la page y est écrite ; un fichier `<sortie>.chk.js` (script assemblé, vérifié par `node --check`) est écrit à côté.

Ordre d'assemblage du script (un seul `<script>` en fin de page) :

1. `GEO`, `G2`, `FLAGS`, `PROJ`, `AUTO` (amnord, europe), `G3` depuis `<donnees>/out/*.json` (+ décodage des anneaux `GEO.R`, sauf Afrique).
2. `js/atlas_links.js` (`ATLAS_LINKS`, seule occurrence des huit URL) et `const CARTE={cle,nom,titre}`.
3. Données : fichiers listés dans `moteur/cartes/<carte>.json` (`fichiers`, sous-dossier `data/` pour quatre cartes) ; **tout `dNN_*.js` (NN ≥ 14) présent et non listé est chargé à la suite** (ex. `d14_extra.js`) ; un fichier manquant prend son contenu de repli (`stubs`) ; une erreur de syntaxe arrête la construction (sauf `--tolerant`). Afrique : `GLP`, `GLX`, `PNOW`, `NOWN` sont extraits de `src/gloss.js` (qui mêle données et ancien code).
4. Contrats facultatifs à la racine du dossier de la carte : `x_major.js` (`const MAJOR=[[année,"titre"],…]`), `x_images.js` (`const IMG={…}`) ; replis `[]` et `{}`. Les images sont contrôlées (Commons, crédit, licence, alt : avertissements).
5. Adaptateur `moteur/cartes/<carte>.js` (Asie, Afrique) puis `Object.assign(CFG, cfg)` (options du `.json`), puis `--essai`.
6. Moteur, une seule fonction englobante `(()=>{ … })()` ouverte dans `main_head.js` et fermée dans `main_tail.js` : `main_head.js`, `layers.js`, `gloss_engine.js`, `intro_engine.js`, `main_tail.js`. Le marqueur `/*UX*/` de `main_tail.js` reçoit, dans l'ordre : `arrows.js`, `const UXTOURS=<tours_x.json>`, `ux.js`, `modes.js`, `images.js`, `liens.js` ; le marqueur `/*TW*/` (tout à la fin) reçoit `twoworlds.js`. Tout partage donc la même portée : pas de modules, pas d'export, l'ordre compte pour les `const`/`let` (les `function` sont remontées).
7. Page : `gabarit.html` (structure, champs `{{TITRE}} {{H1}} {{ARIA_CARTE}} {{V_LENT}} {{V_NORMAL}} {{V_RAPIDE}}`) + CSS `css/carte.css`, `ux.css`, `arrows.css`, `m1.css` à l'emplacement `/*CSS*/`.

## 2. Rôle des fichiers

| Fichier | Contenu |
|---|---|
| `main_head.js` | constantes (`Y0`, `Y1`, `SNAPS`, `ERAS`, `PTYPE`), projection, `EV` (événements normalisés), état (`year`, `sel`, `k/tx/ty`, `playing`, `waiting`, `curEvent`, `film`), couleurs, statut d'un territoire (`resolve`, `modStatus`, `lkOf`), drapeaux, morphing entre instantanés (`switchSnap`), `paint()`, épingles, info-bulle, sélection et suivi (`follow`, `raiseFlag`), cadrage, panneau d'accueil (`renderHome`), zoom et déplacement |
| `layers.js` | index temporels, lieux, conflits, modes de remplissage (`fillOf`), `drawOverlays()` et placement des textes, **fiche** (`renderFiche`), page Sources |
| `gloss_engine.js` | glossaire : annotation automatique des noms dans les textes, bulles |
| `intro_engine.js` | « Résumé avant l'an 1000 » (scènes `SCENES`, défilement automatique) |
| `main_tail.js` | chronologie, caméra (`flyTo`), fond pré-rendu, langues, **frise** (`drawTicks`, `setYear`), **carton d'événement** (`showEvent`, `placeCard`, `hideEvent`, `stepEvent`), bandeaux « ailleurs dans le monde », **lecture** (`loop`, `start`, `stop`), mode « histoire d'un pays » (`startFilm`, `endFilm`), recherche, amorçage, encarts (`CFG.insets`), API de test `window.__atlas` |
| `ux.js` | adresse ↔ état (liens profonds), légende, survol liste ↔ carte, frise de présence, État précédent/suivant, thèmes, résumés d'ère (`ERATXT`, `ERAREF` : données des six cartes, indexées par titre d'ère), glossaire consultable, aide, comparaison de deux dates, **visites guidées**, suivi caméra, mise en page (séparateur, volet mobile, lecteur détachable), « Ce qui change », bouton Monde |
| `arrows.js` | flèches d'arrivées et d'invasions (`ARRIVALS`) |
| `modes.js` | mode Essentiel / Complet |
| `images.js` | blocs image |
| `liens.js` | menu de l'atlas provisoire, `atlasA()`, `atlasHref()` |
| `twoworlds.js` | « Deux mondes » |

## 3. Cycle de lecture

- `setYear(y)` → `paint()` : change d'instantané si besoin (`switchSnap`, morphing 1,1 s), remplit chaque territoire (`applyFill`), suit l'entité sélectionnée (`follow`), redessine les calques dont la signature a changé (`drawOverlays`), programme le panneau (`schedulePanel`).
- `start()` lance `loop()` (requestAnimationFrame). `fy` = position décimale ; vitesse = `#speed` × 3 quand aucun événement n'approche (× 0,5 en mode pays). Quand un événement de `pauseList()` (événements représentables, non filtrés par thème, majeurs en mode Essentiel) est atteint : `setYear`, `showEvent(ev,true)`, `waiting` posé. Avec « Attendre à chaque événement » (`#manual`, coché par défaut) la carte attend « Continuer » (`#evgo`) ; sinon elle repart après 4,5 s (barre `#evbar`).
- `run.shown` mémorise les événements déjà présentés depuis le départ ; `run.pos` la dernière année posée par la lecture (si l'utilisateur déplace la frise, nouveau départ). Les événements d'une même année sont présentés l'un après l'autre. Au tout début de la frise, les événements de la première année sont présentés.
- Suivi : si l'entité sélectionnée change profondément, `raiseFlag` arrête la lecture et affiche `#flagcard` (« Continuer » = `#flgo` → `start()`, qui reprend sans perdre l'événement de la même année).
- Fin : `fy ≥ Y1` → `stop()` + événement DOM `atlas:fin` sur `document` (à utiliser en M2 pour l'écran de fin).
- Mode pays (`startFilm(clé de MOD)`) : même boucle sur `film.items` (chronologie locale + événements liés + monde). Visites (`uxTourGo`) : pas de lecture, étapes manuelles.
- Classe `body.playing` pendant la lecture (pour replier l'interface en M2).

### Cause du bug « réaffichage après Continuer » (corrigé)
Le bouton faisait `loop.t=performance.now()`. L'horodatage passé à la trame suivante peut être **antérieur** à cet instant (le clic est traité après le début de la trame) : `dt` négatif, `fy` repassait sous l'année de l'événement, qui était retrouvé (`v.y>fy`) et réaffiché, parfois plusieurs fois de suite. Corrigé par `dt` borné à ≥ 0, `loop.t=null` et le suivi explicite des événements présentés. Reproduction sur les pages d'avant : `node refonte/tests/continuer.js refonte/snap/oceanie/oceanie.html`.

## 4. Structure du DOM attendue par le JS (à conserver en M2)

`gabarit.html` : `.app` › `header.top` (`h1`, `.search` › `#q` + `#sres`, `#resume`, `#srcbtn`) ; `main.stage` › `#mapwrap` (`svg#map` avec `#defs`, `#world` › `#sea #ocean #basemask #langL #layers #hydro #focus #zones #places #prods #flags #labels #pins`, `.ctrls` › `#zin #zout #zreset #langbtn #lay #info`, `#yearbig` › `#erab`, `#layerpop` avec radios `fillmode` (pol, rel, lang, aut dans `#fmautl`) et cases `#optLabels #optFlags #optPlaces #optProd #optPins #optConf #optRivers #optFollow #optZoom #optMorph`, `#filmbar` › `#fbname #fbyear #fbx`, `#toasts`, `#introcard`, `#evcard`, `#flagcard`, `#tip`) + `aside#panel` ; `#srcmodal` › `#srcbody #srcx` ; `footer.timebar` › `.tctrl` (`#prevev #play` › `#playicon`, `#nextev #speed #manual`) + `.track` (`#ybub #eras #ticks #range #scale`) ; `.disc` ; `#evlink`.

Créés par le JS : `#bgmap`, `canvas#bgcv` (fond), `.uxbar` (`#uxleg`, `.uxbtns` : `#twb`, Monde, `#uxlegb`, `#uxlink`, Comparer, Aide), `#uxthb` (Thèmes), `.hbtns` (boutons d'en-tête regroupés : Résumé, Visites, Glossaire, Sources), `.uxsplit`, `.uxgrab`, `.uxtbt` (`#uxcompact`, `#uxfloat`), `.uxtour`, `.uxchg`, `.uxhelp`, `.uxgl`, `.gtip`, `#modesw` (deux boutons `data-mode`), `#atlasb` + `nav#atlasmenu`, `.tw`, `.twc`, `.twt`, `#insetsG`, `.insback`.

Contenus régénérés par `innerHTML` (ne pas y attacher d'état) : `#panel` (accueil : `h2 .hy`, `.eraP`, `.list button[data-lk]`, `.hdet` ; fiche : `.fhead` › `#pclose`, `.snav`, `.facts`, `.ess`, `details.lay#s-<id>`, `[data-film]`), `#evcard` (`figure.aimg`, `.ey`, `h3`, `#evprev #evnext #evf #evgo|#evx`, `.eulink`, `#evbar` ; `data-key="année|titre"`), `#flagcard` (`#flgo #flx #flstop`), `#ticks button[data-i][data-y]`, `#labels`, `#flags`, `#places`, `#pins`.

Classes d'état sur `body` : `mode-essentiel` / `mode-complet`, `playing`, `intro`, `filming`, `fast`, `langmode`, `twon`, `uxcard`, `uxsheet`, `uxnoworld`, `uxdragging`. Sur `#panel` : `shut`. Sur `footer.timebar` : `compact`, `float`.

Ce qu'il ne faut pas casser : les identifiants ci-dessus ; `#range` comme source de vérité de l'année pour les tests ; `placeCard()` positionne `#evcard` par rapport au repère de la frise (si le repère est masqué, repli sur la position de l'année) ; `UPX()`/`SKF()` supposent que `svg#map` occupe `#mapwrap` (viewBox `GEO.W×GEO.H`, ajustement « meet ») ; le fond est dessiné dans `#bgcv` à partir des styles calculés de `#bgmap` (changer `--sea`, `--land`… suffit, le rendu se refait au changement de thème) ; les libellés et drapeaux sont replacés à chaque `drawText()`.

## 5. Où brancher le nouvel habillage (M2)

- Structure : `moteur/gabarit.html` ; styles : `moteur/css/*.css` (jetons sur `:root` au début de `carte.css`). `m1.css` ne contient que l'habillage provisoire des contrôles ajoutés en M1 (bascule de mode, menu, images, cibles tactiles ≥ 40 px).
- Menu de l'atlas : remplacer `js/atlas_links.js` + `js/liens.js` par `refonte/ui/atlas-menu.js` en gardant `ATLAS_LINKS`, `atlasA(cle,texte,hash,classe)` et `atlasHref(cle,hash)` (utilisés par le carton d'événement et l'introduction).
- Centre d'exploration : chaque fonctionnalité a déjà un point d'entrée — visites `uxTourGo(i,0)` (liste `TOURS`), Deux mondes `#twb`, langues `#langbtn`, avant l'an 1000 `#resume` (`introStart`), flèches `#optArr`, pays d'aujourd'hui `startFilm(clé)`, calques `#layerpop`, mode `setMode("essentiel"|"complet")`.
- Écran de fin : écouter `atlas:fin`. Interface repliable en lecture : `body.playing`.
- Carton d'événement : `showEvent()` dans `main_tail.js` (gabarit en une chaîne) ; fiche : `renderFiche()` dans `layers.js` ; accueil du panneau : `renderHome()` dans `main_head.js`.

## 6. Options de `CFG`

Dans les données (`d0_config.js`) pour amsud, amnord, europe, oceanie ; dans `moteur/cartes/asie.js` et `afrique.js` pour les deux premières cartes ; complétées par `cfg` de `moteur/cartes/<carte>.json`.

`title`, `key` (préfixe localStorage `<key>-intro-vue`), `Y0`, `Y1`, `ROT`, `SNAPS`, `ERAS`, `home`, `method`, `flagNote`, `modernFrom` (1945), `listByRef`, `labelOnce`, `zoomLabels`, `maxK`, `insets`, `arrLabel`, `scaleNote` — existants. Ajoutés par l'unification : `euKeys` (pays dont la chronologie renvoie à la carte d'Europe), `colLabel`, `modSpecialFirst`, `langNote`, `lcode`, `coverFix`, `roleUntil`, `roleNote`, `sigYears`, `modDates`, `indep`, `prevText`, `modSrcExtra`, `sourcesGen`, `introRawNames`, `introBlankEmpty`, `hooks` (`resolve`, `lkOf`, `idOf`, `lblOf`, `dePower`).

## 7. Différences entre les six copies d'origine et leur résolution

Base retenue : la copie Europe (la plus générale). `diff` réalisé sur `refonte/snap`.

| Fichier | Différences constatées | Résolution |
|---|---|---|
| `head.html` | titre, `h1`, `aria-label` de la carte ; vitesses 3/6/14 en Afrique (6/12/28 ailleurs) ; radio « Peuples autochtones » seulement amnord et europe | champs du gabarit ; radio partout, masquée sans champ `aut` (elle était proposée à tort en Europe) |
| `main_head.js` | Asie : `SNAPS`, `ERAS`, rotation, textes d'accueil en dur ; projection de Mercator absente d'Asie/amsud ; sources `e:` et `[libellé,url]` selon les copies ; `modernFrom`, `zoomLabels`, `listByRef` ; `MCOL` et `modSpecial` avant `MOD` (Europe) ; lien « carte européenne » neutralisé en Europe | `CFG` ; version la plus complète partout ; `CFG.modSpecialFirst` ; lien Europe actif partout sauf sur la carte d'Europe |
| `main_head.js` Afrique (120 lignes) | `EVENTS` + `EVX` en parallèle, source de repli, cadrage `EVF` ; `SHORT`, `TR`, `PLBL`, `COLMAP` ; statuts particuliers écrits dans `modStatus` ; `byYear` avec dernière valeur ; sources UNESCO `u1…u8` ; `renderFicheOld` (code mort) ; sources générales en dur | `moteur/cartes/afrique.js` : conversion au format commun, `modSpecial`, `REFS` (3e élément = suffixe), `GENSRC`, crochets `CFG.hooks` |
| `main_tail.js` | `modernFrom` ; source par événement local (`ev[8]`) ; clé `-intro-vue` ; encarts (amnord, europe, oceanie) ; `/*TW*/` (amnord seul) ; Afrique : `LCODE`, `LWORD`, note des langues, `COVERFIX`, « Retrait espagnol » du Sahara occidental, expression régulière de `FIRST` | version complète ; `CFG.lcode`, `LANGWORDS`, `CFG.langNote`, `CFG.coverFix`, `CFG.indep` ; expression générale pour `FIRST` |
| `layers.js` | mode `aut` et `labelOnce` (amnord, europe) ; libellé de la rubrique `col` (Europe) ; Afrique : rôle « port de traite » jusqu'en 1870, rubrique `her`, sources `u8`, sources générales | version complète ; `CFG.colLabel`, `roleUntil`, `sigYears`, `modSrcExtra`, `sourcesGen` ; rubrique `her` partout (affichée si présente) |
| `intro_engine.js` | clé localStorage ; Afrique : noms bruts, scène vide | `CFG.key`, `introRawNames`, `introBlankEmpty` |
| `gloss_engine.js` | garde-fous si glossaire vide ou champ absent ; Afrique : mention du port de traite | version complète ; `CFG.roleNote` |
| `build.py` | listes de fichiers, replis, `AUTO`, projection en dur (Afrique), contrôle de syntaxe (Europe) | `moteur/cartes/<carte>.json` |

Reste spécifique à l'Afrique : son adaptateur (modèle de noms `COLMAP`/`PLBL`/`TR`, événements en deux tableaux, glossaire dans `gloss.js`). `src/main.js`, `src/intro.js`, `asie/gloss.js`, `asie/intro.js`, `asie/data*.js` ne sont lus par aucune construction (vestiges).

Vérification : `refonte/tests/equivalence.js` (état de la carte, panneau, fiches, cartons, Sources, légende à 17 dates) entre `refonte/snap/<carte>.html` et la construction unifiée : identiques sur les six cartes, hors corrections voulues (liste §9) et effets d'horloge du test.

## 8. Fonctions ajoutées en M1

- **Liens profonds** (`ux.js`, `uxRestore`/`uxHash`) : `#annee=…&fiche=<id>&evenement=<clé>&mode=essentiel|complet&visite=<id>&etape=<n>` (+ `z,x,y` zoom, `h` thèmes masqués). Clé d'événement = `année-titre-normalisé` (`evSlug`, ex. `1453-prise-de-constantinople`) ; `année|titre` est aussi accepté. Anciens liens `#a=…&s=…` encore lus. Adresse mise à jour par `history.replaceState` toutes les 400 ms au plus, pas pendant l'introduction ; état par défaut : `#mode=…` seul. Un lien d'état ne lance ni l'introduction ni l'aide, ni la lecture. Bouton « Copier le lien » : `#uxlink`.
- **Passerelles** : `#atlasb` → accueil, film, cinq autres cartes à la même année (`#annee=<année>&mode=<mode>`) ; résumé d'avant l'an 1000 → film (`a[data-atlas="antiquite"]`) ; carton d'événement européen → carte d'Europe à l'année de l'événement. Tous les liens internes portent `data-atlas`, `target="_blank" rel="noopener"`.
- **Essentiel / Complet** (`modes.js`) : `MODE`, `setMode()`, `isMajor(v)`. Essentiel : frise, lecture, précédent/suivant, épingles et frise Deux mondes limités à `MAJOR` ; repères et bandeaux « ailleurs dans le monde » et bandeau « Ce qui change » coupés ; fiche = en-tête, deux faits, résumé `.ess` (une à trois phrases prises dans les rubriques existantes : origine, fin, relations ; trajectoire pour un pays) et bouton « Tout afficher » ; éléments `.adv` masqués (remplissages religion et langues, productions, options de comportement, bouton langues, Comparer, Thèmes). `__atlas.majorOrphelins` liste les entrées de `MAJOR` sans événement (année ou titre inexacts).
- **Images** (`images.js`) : `imgHTML(clé,classe)` + `imgWire(racine)` ; carton : clé `année|titre` (aussi pour la chronologie d'un pays) ; fiche : `fiche:<id>` où `<id>` est l'identifiant d'entité (`sel.ref`, `M:<pays>` pour un pays actuel). `loading="lazy"`, `alt`, crédit · licence · lien Commons ; `error` → le bloc est retiré.
- **Deux mondes** (`twoworlds.js`, injecté partout, inactif sans `aut`) : constantes facultatives des données — `TWCFG={a,b,bouton,titre,aria,compteur,unite,note,perte,rencontre,autre,radio,M}` (libellés ; `M:1` : les pays actuels « M:… » comptent du côté « a ») ; `TWX=["année|titre",…]` (événements de rencontre forcés sur la voie « x »). Le remplissage « aut » suit la même règle.

## 9. Défauts corrigés au passage

1. Réaffichage du même événement après « Continuer » (§3).
2. Événements de même année : seul le premier était présenté en lecture.
3. Événement sauté quand une fiche de suivi s'ouvrait la même année ; « Continuer » sans effet après une pause ; double boucle possible (`start()` appelé deux fois).
4. Océanie : page « Sources » en erreur (`s.startsWith` sur une source `[libellé,url]`) ; calque des langues en erreur (`LANGWORDS={}` non itérable). Les sources qui ne sont pas des titres Wikipédia apparaissent maintenant dans la page Sources.
5. Europe : six cartons affichaient « Voir la carte européenne · à venir » sur la carte d'Europe ; option de remplissage « Peuples autochtones » proposée sans données.
6. Légende des langues : la mention « Langues d'Asie » figurait sur quatre autres cartes.
7. Deux mondes actif : le carton d'un événement se plaçait à gauche (repère de frise masqué) ; même cause pour un repère filtré.
8. Précédent / suivant ignoraient le filtre de thèmes.
9. Afrique : « Trajectoire depuis l'indépendance » pour les pays jamais colonisés (devient « Trajectoire contemporaine ») ; épingles hors cadre supprimées comme ailleurs.
10. Cibles tactiles portées à 40 px sur téléphone (zoom, lecture, précédent/suivant).

## 10. API de test `window.__atlas`

`mode`, `setMode(m)`, `year`, `setYear(y)`, `start()`, `stop()`, `playState()`, `pauseKeys()`, `evKeys()`, `evSlug(v)`, `curEvent`, `sel`, `cur`, `film`, `startFilm(clé)`, `modKeys()`, `gotoRef(ref)`, `tours`, `tourGo(i,étape)`, `tour`, `hash()`, `links`, `images`, `majorOrphelins`, `introStart()`, `introGo(i)`, `intro`, `project(lon,lat)`, `coverOf`, `countryOf`, `annotate`, `gContent`.
