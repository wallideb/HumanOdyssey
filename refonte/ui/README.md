# Kit d'interface de l'atlas — « L'observatoire »

Trois fichiers, sans dépendance, moins de 45 Ko au total. Ne pas les modifier : demander une évolution à l'agent « kit ».

| Fichier | Rôle |
|---|---|
| `atlas-kit.css` | jetons `--ak-*`, composants `.ak-*` |
| `atlas-icons.js` | `akIcon("nom")` : 51 icônes SVG en ligne |
| `atlas-menu.js` | `ATLAS_LINKS`, liens internes, menu de l'atlas, progression locale, `akToast`, `akSeg`, `akIdle` |
| `demo.html` | démonstration de tous les composants (ouvrir dans un navigateur) |

## Inclusion

Les pages sont des fichiers uniques : les scripts de construction recopient le kit en ligne, **avant** le CSS et les scripts de la page.

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Young+Serif&family=Instrument+Sans:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap">
<style>/* atlas-kit.css */ … /* puis le CSS de la page */</style>
…
<script>/* atlas-icons.js */</script>
<script>/* atlas-menu.js */</script>   <!-- avant le moteur : il nettoie l'adresse (paramètre vu=) -->
<script>/* la page */</script>
```

- `atlas-menu.js` déclare `const ATLAS_LINKS` : retirer toute déclaration provisoire du même nom dans la page.
- Rien n'est stylé hors préfixe `ak-`, sauf `html::before` (fondu d'entrée depuis le noir, 0,55 s ; à désactiver avec la classe `ak-noveil` sur `<html>` ; attendre 700 ms avant une capture).
- Typographie de base : classe `ak` sur un conteneur (ou reprendre `font:15px/1.5 var(--ak-f-body)` sur `body`).

## Thèmes et jetons

- Clair par défaut (cartes) ; sombre avec `data-theme="dark"` (sur `<html>` ou n'importe quel conteneur), ou selon le système si `<html>` n'a pas `data-theme="light"`.
- Films et accueil : classe **`ak-scene`** sur le conteneur de la scène (toujours sombre, fond `--ak-space`).
- Jetons : `--ak-bg` `--ak-panel` `--ak-ink` `--ak-muted` `--ak-line` `--ak-gold` (traits, filets, focus) `--ak-gold-2` `--ak-gold-ink` (texte doré, contraste AA) `--ak-pri` / `--ak-on-pri` (bouton primaire) `--ak-red` / `--ak-red-ink` `--ak-glass` / `--ak-glass-2` (verre, verre de lecture) `--ak-veil` `--ak-chip` `--ak-hover` `--ak-shadow` ; constants : `--ak-space` `--ak-space-2` `--ak-sea` ; Deux mondes : `--ak-tw-a` (terre : nations autochtones, pouvoirs locaux) `--ak-tw-b` (ardoise : empires et États coloniaux ou extérieurs) `--ak-tw-x` (rencontre) ; `--ak-f-display` `--ak-f-body` `--ak-f-mono` ; `--ak-ease` `--ak-t` `--ak-r`.
- Les noms sans préfixe de DESIGN.md (`--ink`, `--gold`…) ne sont pas définis par le kit (les cartes ont déjà un `--sea` de carte). Pour les aligner : `:root{--ink:var(--ak-ink);--muted:var(--ak-muted);--panel:var(--ak-panel);--rule:var(--ak-line);--gold:var(--ak-gold)}`.
- Texte doré : toujours `--ak-gold-ink` (jamais `--ak-gold`, insuffisant sur papier). Aucun texte sous 12,5 px.

## Mise en scène

`.ak-stage` : conteneur plein écran (`100dvh`, `position:relative`). Frise, dock, panneau latéral et feuille montante s'y placent en `position:absolute`. Calage : `--ak-side-top`, `--ak-side-bottom` (panneau latéral), `--ak-dock-bottom` (dock sur téléphone), `--ak-peek` (feuille entrouverte). Sous 720 px : le panneau latéral devient une feuille montante, le dock une barre basse, la frise se compacte.

Niveaux (`z-index`) : dock 5, frise 6, panneau 8, feuille 9, menu 20, infobulles 30, toast 40, voile 9999.

## Composants (balisage)

**Panneau de verre** — `.ak-glass` ; `.ak-glass--strong` pour tout bloc de lecture (carton, fiche, menu).

**Bouton** — `.ak-btn` + `--pri` (or), `--ghost` (discret), `--icon` (icône seule, 40 px ; toujours `aria-label`), `--round`, `--lg` ; état actif `aria-pressed="true"`.
```html
<button class="ak-btn ak-btn--pri">Continuer</button>
<button class="ak-btn ak-btn--icon ak-btn--ghost" aria-label="Fermer" data-ak-tip="Fermer"><span data-ak-icon="fermer"></span></button>
```
`akIcons(racine)` remplit les `data-ak-icon` ; sinon `el.innerHTML=akIcon("fermer")`.

**Puce** — `<span class="ak-chip"><i></i>Texte</span>` ; couleurs Deux mondes `ak-chip--a|b|x` ou `style="--c:#…"` ; cliquable en `<button>` / `<a>` ; actif : `.is-on` ou `aria-pressed="true"`.

**Bascule segmentée**
```html
<div class="ak-seg" role="radiogroup" aria-label="Niveau de détail">
 <button role="radio" aria-checked="true" data-value="essentiel">Essentiel</button>
 <button role="radio" aria-checked="false" data-value="complet">Complet</button>
</div>
<script>const seg=akSeg(el,v=>setMode(v)); seg.set("complet")</script>
```

**Interrupteur** — `<label class="ak-switch"><input type="checkbox" checked><i></i>Rivières <small>calque</small></label>`

**Carte de fonctionnalité** (centre d'exploration ; grille `.ak-features`)
```html
<button class="ak-feature" aria-pressed="true">
 <span class="ak-feature__ic" data-ak-icon="deux-mondes" data-ak-size="22"></span>
 <span class="ak-feature__name">Deux mondes</span>
 <span class="ak-feature__text">Distingue les nations autochtones des empires et États coloniaux.</span>
 <span class="ak-feature__state">Actif</span>
</button>
```
Sans `aria-pressed` : carte d'action (l'état peut porter « 5 visites », un chevron…).

**Carton d'événement** — `.ak-card--turn` pour un tournant (repère rouge).
```html
<article class="ak-card ak-glass ak-glass--strong">
 <figure class="ak-card__img"><img src="…" alt="…" loading="lazy" onerror="this.closest('figure').remove()">
  <figcaption><a href="page Commons" target="_blank" rel="noopener">Crédit</a>, domaine public</figcaption></figure>
 <div class="ak-card__body ak-scroll">
  <p class="ak-card__date">1453</p><h3 class="ak-card__title">Titre</h3><p class="ak-card__text">Texte.</p>
  <div class="ak-card__actions"><button class="ak-btn ak-btn--pri">Continuer</button><button class="ak-btn">Voir la fiche</button></div>
 </div>
 <div class="ak-card__bar"><i style="width:40%"></i></div>   <!-- avance automatique, facultatif -->
</article>
```
La classe `ak-mode-essentiel` sur un ancêtre agrandit le texte du carton et le résumé de la fiche.

**Panneau latéral et fiche** — ouvrir avec `.is-open`.
```html
<aside class="ak-side ak-glass ak-glass--strong is-open" aria-label="Fiche">
 <header class="ak-fiche__head"><span class="ak-fiche__flag" style="--c:#8c6f4a"></span>   <!-- ou <img class="ak-fiche__flag"> -->
  <div><h2 class="ak-fiche__name">Nom</h2><p class="ak-fiche__dates">vers 1299 – 1922</p></div>
  <button class="ak-btn ak-btn--icon ak-btn--ghost" aria-label="Fermer la fiche">…</button></header>
 <div class="ak-side__body ak-scroll">
  <figure class="ak-card__img ak-fiche__img">…</figure>          <!-- image "fiche:<id>", facultatif -->
  <p class="ak-fiche__lead">Résumé.</p>
  <dl class="ak-facts"><div><dt>Capitale</dt><dd>…</dd></div></dl>
  <details class="ak-fold"><summary>Histoire</summary><p>…</p></details>
  <div class="ak-sources">Sources : <a href="…">…</a></div>
 </div>
</aside>
```

**Feuille montante** — `.ak-sheet` + `.is-open` (ou `.is-peek`, hauteur `--ak-peek`) : `<section class="ak-sheet ak-glass ak-glass--strong"><button class="ak-sheet__grip" aria-label="Replier"></button><div class="ak-sheet__body ak-scroll">…</div></section>`

**Infobulle** — attribut `data-ak-tip="Texte"` (+ `data-ak-tip-pos="bottom|right"`) sur un bouton ; bulle riche placée par le script de la page : `<div class="ak-tip"><b>Nom</b><span>précision</span></div>`.

**Horloge** — `<div class="ak-clock"><span class="ak-clock__era">Ère</span><output class="ak-clock__year">1453</output><span class="ak-clock__sub">…</span></div>` (`<small>` dans l'année pour « av. J.-C. »).

**Frise** — position du curseur : variable `--p` (pourcentage) sur `.ak-frise__track` ; segments proportionnels par `style="flex:<durée>"` ; graduations `<i style="left:…%">`, `.is-major` (événement majeur), `.is-turn` (tournant) ; aperçu au survol : `--h` + `.is-on` sur `.ak-frise__peek` ; le `input[type=range]` invisible donne le clavier et le glisser.
```html
<div class="ak-frise ak-glass ak-autohide">
 <div class="ak-frise__ctl">
  <button class="ak-btn ak-btn--icon ak-btn--ghost" aria-label="Événement précédent">…</button>
  <button class="ak-btn ak-btn--icon ak-btn--pri ak-btn--round" aria-label="Lecture">…</button>
  <button class="ak-btn ak-btn--icon ak-btn--ghost" aria-label="Événement suivant">…</button>
 </div>
 <div class="ak-frise__track" style="--p:44.1%">
  <div class="ak-frise__segs"><button style="flex:206">Ère 1</button><button style="flex:162" class="is-on">Ère 2</button></div>
  <div class="ak-frise__rule"><i style="left:12%"></i><i class="is-major" style="left:44.1%"></i></div>
  <input class="ak-frise__range" type="range" min="1000" max="2027" value="1453" aria-label="Année">
  <div class="ak-frise__cursor"></div><div class="ak-frise__peek">1650</div>
  <div class="ak-frise__years"><span>1000</span><span>1500</span><span>2027</span></div>
 </div>
 <div class="ak-frise__end"><button class="ak-btn ak-btn--ghost ak-frise__speed" aria-label="Vitesse">×1</button></div>
</div>
```

**Dock** — `<nav class="ak-dock ak-glass" aria-label="Outils">` contenant des `.ak-btn` (icône, `aria-label`, `data-ak-tip` + `data-ak-tip-pos="right"`, `aria-pressed`) et des `<hr>`.

**Toast** — `akToast("Lien copié")`. **Voile** — `<div class="ak-veil">` + `.is-on` (fondu au noir ; créé tout seul par `atlasGo`).

**Interface qui s'efface** — `.ak-autohide` sur les commandes ; `const repos=akIdle(scene,3000); repos.on()` au début d'une lecture, `repos.off()` à la pause.

**Liens illustrés** (écran de fin « La suite » ; grille `.ak-next`)
```html
<a class="ak-link" data-atlas="asie" data-atlas-hash="annee=1000">
 <span class="ak-link__pic"></span>            <!-- el.innerHTML=atlasShape("asie") -->
 <span class="ak-link__name">Asie</span><span class="ak-link__text">Que devient la Perse ?</span>
 <span class="ak-link__state">an 1000</span></a>
```

**Utilitaires** — `.ak-display` (grand titre), `.ak-h`, `.ak-lead`, `.ak-label` (capitales mono), `.ak-num` (chiffres tabulaires), `.ak-sr` (lecteurs d'écran), `.ak-scroll` (barres fines), `.ak-ic`.

## Fonctions

| Fonction | Effet |
|---|---|
| `akIcon(nom, taille=20)` | chaîne SVG (trait 1,75, `currentColor`). Accents et majuscules tolérés. |
| `akIcons(racine)` | remplit les éléments `data-ak-icon="nom"` (`data-ak-size`) |
| `ATLAS_LINKS` | les huit adresses (seule occurrence) ; clés : `accueil antiquite afrique asie europe amnord amsud oceanie` |
| `atlasHref(cle, hash)` | adresse complète ; `hash` : chaîne `"annee=1000"` ou objet `{annee:1000, explorer:true}` |
| `atlasGo(cle, hash)` | navigue (nouvel onglet, ou même onglet avec fondu si `ATLAS_SAME_TAB`) |
| `<a data-atlas="asie" data-atlas-hash="annee=1453">` | `href`, `target`, `rel` posés automatiquement (au chargement, puis au survol, au focus et au clic : le hash peut être mis à jour à tout moment) ; `atlasLinks(racine)` pour forcer |
| `window.ATLAS_SAME_TAB=true` | site final : même onglet, fondu de sortie puis d'entrée |
| `atlasMenu({page, mount, label, mapHash})` | bouton « Atlas » + panneau ; `mapHash: cle=>"annee="+annee` ajoute l'année courante aux liens vers les autres cartes ; renvoie `{el, open, close, toggle, refresh}` ; appelle `atlasProgress.visit(page)` |
| `atlasProgress.visit(page)` / `.seen(page)` | pages visitées |
| `atlasProgress.get()` / `.get(cle)` / `.set(cle, valeur)` | stockage libre (`localStorage`, clé `atlas-progress`, repli en mémoire). Convention : `"reprise.<page>"` = hash de reprise (`"plan=12"`), repris par le menu ; `"visites"` = identifiants des visites terminées ; `"mode"`. `set(cle,null)` efface. |
| `atlasShape(cle, taille)` | vignette SVG (silhouette du continent, globe, tablette) |
| `akToast(texte, ms)` · `akSeg(el, fn)` · `akIdle(el, ms)` | voir plus haut |

Icônes : menu, accueil, film, globe, carte, lecture, pause, precedent, suivant, vitesse, recherche, calques, langues, deux-mondes, visite, essentiel, complet, image, source, lien, partager, copier, externe, fermer, coche, plein-ecran, reduire, son, son-coupe, plus, moins, recadrer, info, aide, chevron-haut, chevron-bas, chevron-gauche, chevron-droite, fleche-suite, lieu, drapeau, reprise, mouvements, pays, avant, etiquette, riviere, ressource, reglages, theme, temps.

## À savoir

- Entre artefacts, chaque page a sa propre origine : la progression ne se partage pas. Le kit transporte donc les pages vues dans l'adresse (`…#annee=1000&vu=accueil.asie`), les enregistre à l'arrivée et retire `vu=` de l'adresse avant que la page ne lise ses paramètres. Sans effet avec `ATLAS_SAME_TAB`.
- Le conteneur du menu ne doit avoir ni `transform` ni `filter` (le panneau est en `position:fixed` sur téléphone).
- Menu : Échap, clic extérieur, Tab en boucle, flèches, Début / Fin ; le focus revient au bouton.
- `prefers-reduced-motion` : les déplacements deviennent des fondus.
