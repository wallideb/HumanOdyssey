// Données des cartes reprises sur le globe (exploration libre) : node monde/outils/fiches.js [cartes…]
// Lit les fichiers de données de chaque carte (liste de moteur/cartes/<carte>.json, exécutés à part, sans page) et écrit
// monde/donnees/<carte>/fiches.json :
//  ent  : fiche de chaque entité (ENT et POWERS de la carte : n, d, cap, ori, chu, col, her, rel, soc, lng, agr, eco, ric, src) ;
//  det  : chronologie par pays actuel (DETAIL : w page Wikipédia, lks entités liées, ev [année, fin, type, titre, texte, lon, lat, rayon,
//         source]), son nom (MOD[k][0]) et gi, rangs dans gl (GLOBAL : [année, fin, titre, texte]) des événements d'ailleurs qui le concernent —
//         sert à « Suivre ce pays » ;
//  lang : calque des langues (LANGS : clé → [nom, couleur] ; LANGPOLY : [clé, [[année, anneau lon/lat]…]]) ;
//  img  : images des événements (x_images.js, clé « année|titre ») ;
//  fl   : drapeaux par entité ([[année de début, clé, simplifié]…], histFlag de la carte ; pays actuels « M:nom ») ; fd : clé → image ;
//         sym (dans ent) : symboles et emblèmes (SYM) ;
//  tw   : « Deux mondes » (ids ENT.aut, TWCFG), null si la carte n'en a pas.
const vm = require('vm'), fs = require('fs'), path = require('path'), R = path.resolve(__dirname, '../..');
const CHAMPS = ['n', 'd', 'cap', 'ori', 'chu', 'col', 'her', 'rel', 'soc', 'lng', 'agr', 'eco', 'ric', 'src'];
const el = () => new Proxy(function () {}, { get: (t, k) => k === 'style' ? {} : k === 'length' ? 0 : el(), apply: () => el() });
const cartes = process.argv.slice(2).length ? process.argv.slice(2) : ['europe', 'afrique', 'asie', 'amnord', 'amsud', 'oceanie'];
for (const c of cartes) {
  const cf = JSON.parse(fs.readFileSync(R + '/moteur/cartes/' + c + '.json')), dir = path.join(R, cf.dossier, cf.sous_dossier || '');
  let code = '';
  for (const f of cf.fichiers) if (fs.existsSync(path.join(dir, f))) code += fs.readFileSync(path.join(dir, f), 'utf8') + '\n;\n';
  const xi = path.join(R, cf.dossier, 'x_images.js'); if (fs.existsSync(xi)) code += fs.readFileSync(xi, 'utf8') + '\n;\n';
  code += ';globalThis.__o={ENT:typeof ENT!=="undefined"?ENT:{},POWERS:typeof POWERS!=="undefined"?POWERS:{},DETAIL:typeof DETAIL!=="undefined"?DETAIL:{},MOD:typeof MOD!=="undefined"?MOD:{},LANGS:typeof LANGS!=="undefined"?LANGS:{},LANGPOLY:typeof LANGPOLY!=="undefined"?LANGPOLY:[],IMG:typeof IMG!=="undefined"?IMG:{},SYM:typeof SYM!=="undefined"?SYM:{},hf:typeof histFlag==="function"?histFlag:null,TWCFG:typeof TWCFG!=="undefined"?TWCFG:null,GLOBAL:typeof GLOBAL!=="undefined"?GLOBAL:[],REGION:typeof REGION!=="undefined"?REGION:{}};';
  // les fichiers de données sont des scripts de page : un document factice suffit (aucun ne lit le DOM pour ses données)
  const ctx = { console, document: { querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, createElement: () => el(), addEventListener() {} },
    addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: () => null, setItem() {} } };
  const FL = fs.existsSync(path.join(R, cf.dossier, 'out/flags.json')) ? JSON.parse(fs.readFileSync(path.join(R, cf.dossier, 'out/flags.json'))) : {};
  ctx.FLAGS = FL; ctx.window = ctx; vm.createContext(ctx); vm.runInContext(code, ctx);
  const o = ctx.__o, ent = {}, det = {};
  for (const [id, e] of Object.entries({ ...o.POWERS, ...o.ENT })) { const f = {}; for (const k of CHAMPS) if (e[k]) f[k] = e[k]; ent[id] = f; }
  for (const id in ent) if (o.SYM[id]) ent[id].sym = o.SYM[id];
  // drapeaux : même règle que la carte (flagOfId de moteur/js/main_head.js), suivie année par année puis compressée en périodes
  const fl = {}, fd = {}, flagOf = (id, y) => { if (id.startsWith('M:')) return FL[id.slice(2)] ? [id.slice(2), 0] : null; const h = o.hf && o.hf(id, y); return h && FL[h[0]] ? h : null; };
  for (const id of [...Object.keys(ent), ...Object.keys(o.MOD).map(k => 'M:' + k)]) {
    const P = []; let last = '';
    for (let y = 1000; y <= 2026; y++) { const h = flagOf(id, y), k = h ? h[0] + '|' + (h[1] ? 1 : 0) : ''; if (k !== last) { P.push(h ? [y, h[0], h[1] ? 1 : 0] : [y, null, 0]); last = k; } }
    if (P.some(p => p[1])) { fl[id] = P; for (const p of P) if (p[1]) fd[p[1]] = FL[p[1]]; }
  }
  // événements d'ailleurs qui concernent le pays (GLOBAL, portée comme inScope de moteur/js/main_tail.js) : étapes du mode Complet
  const inScope = (sc, k) => sc === 'all' || (Array.isArray(sc) ? sc.includes(k) : String(sc).split(',').some(p => { const [a, b] = p.split(':'); return a === 'col' ? o.MOD[k] && o.MOD[k][2] === b : a === 'reg' ? (o.REGION[b] || []).includes(k) : false; }));
  for (const [k, d] of Object.entries(o.DETAIL)) if (d.ev && d.ev.length) det[k] = { n: (o.MOD[k] || [])[0] || k, w: d.w, lks: d.lks || [], ev: d.ev, gi: o.GLOBAL.map((g, i) => inScope(g[4], k) ? i : -1).filter(i => i >= 0) };
  // Deux mondes (moteur/js/twoworlds.js) : entités du côté « a » (ENT.aut) et libellés TWCFG de la carte ; absent si la carte n'en a pas
  const aut = Object.keys(o.ENT).filter(id => o.ENT[id].aut), tw = aut.length ? { aut, cfg: o.TWCFG || {} } : null;
  const out = { ent, det, gl: o.GLOBAL.map(g => g.slice(0, 4)), lang: { L: o.LANGS, P: o.LANGPOLY }, img: o.IMG, fl, fd, tw };
  fs.writeFileSync(R + '/monde/donnees/' + c + '/fiches.json', JSON.stringify(out));
  console.log(c, Object.keys(ent).length, 'fiches,', Object.keys(det).length, 'pays,', o.LANGPOLY.length, 'aires de langues,', Object.keys(o.IMG).length, 'images,', Object.keys(fl).length, 'drapeaux,',
    Math.round(fs.statSync(R + '/monde/donnees/' + c + '/fiches.json').size / 1024), 'Ko');
}
