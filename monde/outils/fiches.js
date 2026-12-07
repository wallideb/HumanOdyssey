// Données des cartes reprises sur le globe (exploration libre) : node monde/outils/fiches.js [cartes…]
// Lit les fichiers de données de chaque carte (liste de moteur/cartes/<carte>.json, exécutés à part, sans page) et écrit
// monde/donnees/<carte>/fiches.json :
//  ent  : fiche de chaque entité (ENT et POWERS de la carte : n, d, cap, ori, chu, col, her, rel, soc, lng, agr, eco, ric, src) ;
//  det  : chronologie par pays actuel (DETAIL : w page Wikipédia, lks entités liées, ev [année, fin, type, titre, texte, lon, lat, rayon,
//         source]) et son nom (MOD[k][0]) — sert à « Suivre ce pays » ;
//  lang : calque des langues (LANGS : clé → [nom, couleur] ; LANGPOLY : [clé, [[année, anneau lon/lat]…]]) ;
//  img  : images des événements (x_images.js, clé « année|titre »).
const vm = require('vm'), fs = require('fs'), path = require('path'), R = path.resolve(__dirname, '../..');
const CHAMPS = ['n', 'd', 'cap', 'ori', 'chu', 'col', 'her', 'rel', 'soc', 'lng', 'agr', 'eco', 'ric', 'src'];
const el = () => new Proxy(function () {}, { get: (t, k) => k === 'style' ? {} : k === 'length' ? 0 : el(), apply: () => el() });
const cartes = process.argv.slice(2).length ? process.argv.slice(2) : ['europe', 'afrique', 'asie', 'amnord', 'amsud', 'oceanie'];
for (const c of cartes) {
  const cf = JSON.parse(fs.readFileSync(R + '/moteur/cartes/' + c + '.json')), dir = path.join(R, cf.dossier, cf.sous_dossier || '');
  let code = '';
  for (const f of cf.fichiers) if (fs.existsSync(path.join(dir, f))) code += fs.readFileSync(path.join(dir, f), 'utf8') + '\n;\n';
  const xi = path.join(R, cf.dossier, 'x_images.js'); if (fs.existsSync(xi)) code += fs.readFileSync(xi, 'utf8') + '\n;\n';
  code += ';globalThis.__o={ENT:typeof ENT!=="undefined"?ENT:{},POWERS:typeof POWERS!=="undefined"?POWERS:{},DETAIL:typeof DETAIL!=="undefined"?DETAIL:{},MOD:typeof MOD!=="undefined"?MOD:{},LANGS:typeof LANGS!=="undefined"?LANGS:{},LANGPOLY:typeof LANGPOLY!=="undefined"?LANGPOLY:[],IMG:typeof IMG!=="undefined"?IMG:{}};';
  // les fichiers de données sont des scripts de page : un document factice suffit (aucun ne lit le DOM pour ses données)
  const ctx = { console, document: { querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, createElement: () => el(), addEventListener() {} },
    addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: () => null, setItem() {} } };
  ctx.window = ctx; vm.createContext(ctx); vm.runInContext(code, ctx);
  const o = ctx.__o, ent = {}, det = {};
  for (const [id, e] of Object.entries({ ...o.POWERS, ...o.ENT })) { const f = {}; for (const k of CHAMPS) if (e[k]) f[k] = e[k]; ent[id] = f; }
  for (const [k, d] of Object.entries(o.DETAIL)) if (d.ev && d.ev.length) det[k] = { n: (o.MOD[k] || [])[0] || k, w: d.w, lks: d.lks || [], ev: d.ev };
  const out = { ent, det, lang: { L: o.LANGS, P: o.LANGPOLY }, img: o.IMG };
  fs.writeFileSync(R + '/monde/donnees/' + c + '/fiches.json', JSON.stringify(out));
  console.log(c, Object.keys(ent).length, 'fiches,', Object.keys(det).length, 'pays,', o.LANGPOLY.length, 'aires de langues,', Object.keys(o.IMG).length, 'images,',
    Math.round(fs.statSync(R + '/monde/donnees/' + c + '/fiches.json').size / 1024), 'Ko');
}
