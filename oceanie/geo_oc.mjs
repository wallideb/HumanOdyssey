// Géographie de la carte « Océanie » : carte marine (Mercator centrée sur le Pacifique),
// unités géographiques (archipels, îles, parties de l'Australie et de la Nouvelle-Guinée) constantes,
// petites îles agrandies autour de leur centre (positions exactes, tailles exagérées : avertissement affiché).
import fs from 'fs'; import * as topo from 'topojson-client'; import {execSync} from 'child_process';
import {geoMercator,geoPath,geoArea,geoCentroid,geoBounds} from 'd3-geo';
const sh=c=>execSync(c,{stdio:'ignore'});
const W=1300,H=800, LON0=170, AMIN=2.5, KMAX=60; // îles à taille réelle, sauf les plus petites portées à ~2 px (point visible) ; encarts dans la page
const w=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-10m.json'));
const C=JSON.parse(fs.readFileSync('out/c10s.json')).features; // 10m simplifié (2,5 km)
const _l=JSON.parse(fs.readFileSync('node_modules/world-atlas/land-10m.json')); const _lf=topo.feature(_l,_l.objects.land); const LANDF=_lf.type==='FeatureCollection'?_lf.features:[_lf];
const fc=f=>({type:'FeatureCollection',features:f});
const polysOf=g=>(g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[]).map(p=>fixP(p));
const fixP=p=>geoArea({type:'Polygon',coordinates:p})>2*Math.PI?p.map(r=>r.slice().reverse()):p;
const cen=p=>geoCentroid({type:'Polygon',coordinates:p});
const inb=([lo,la],[w_,s,e,n])=>lo>=w_&&lo<=e&&la>=s&&la<=n;
// ---- 1. polygones océaniens répartis en unités ----
const U={}; const add=(u,p)=>(U[u]=U[u]||[]).push(p);
const byName=n=>C.find(f=>f.properties.name===n);
const SIMPLE={"Solomon Is.":"Îles Salomon","Vanuatu":"Vanuatu","New Caledonia":"Nouvelle-Calédonie","Fiji":"Fidji","Tonga":"Tonga","Samoa":"Samoa occidentales","American Samoa":"Samoa orientales","Wallis and Futuna Is.":"Wallis-et-Futuna","Tuvalu":"Tuvalu","Nauru":"Nauru","Marshall Is.":"Îles Marshall","Palau":"Palaos","Guam":"Guam","N. Mariana Is.":"Mariannes du Nord","Cook Is.":"Îles Cook","Niue":"Niue","Pitcairn Is.":"Pitcairn","Norfolk Island":"Norfolk"};
for(const [n,u] of Object.entries(SIMPLE)){ const f=byName(n); if(!f) throw new Error('absent '+n); polysOf(f.geometry).forEach(p=>add(u,p)); }
for(const p of polysOf(byName('Kiribati').geometry)){ const [lo]=cen(p); add(lo>170&&lo<178?'Gilbert':'Phoenix et Line',p); }
for(const p of polysOf(byName('Micronesia').geometry)){ const [lo]=cen(p); add(lo<145?'Yap':lo<155?'Chuuk':lo<161?'Pohnpei':'Kosrae',p); }
for(const p of polysOf(byName('Fr. Polynesia').geometry)){ const [lo,la]=cen(p);
 add(la>-11&&lo>-141.5?'Marquises':(lo<-148&&la>-18&&la<-15.5)?'Société (Tahiti)':(la<-21.2&&lo<-143)?'Australes':'Tuamotu-Gambier',p); }
for(const p of polysOf(byName('New Zealand').geometry)){ const [lo,la]=cen(p);
 add((lo<-170||lo>180)&&la<-40?'Chatham':la>-33?'Kermadec':la>-41.4&&lo>172.5?'Nouvelle-Zélande (île du Nord)':'Nouvelle-Zélande (île du Sud)',p); }
for(const p of polysOf(byName('United States of America').geometry)){ const c=cen(p); if(inb(c,[-161,18.5,-154,23])) add('Hawaï',p); }
for(const p of polysOf(byName('Chile').geometry)){ const c=cen(p); if(inb(c,[-110,-28,-109,-26.8])) add('Rapa Nui',p); }
// Nouvelle-Guinée : partie indonésienne (boîte) + PNG
const NG=[], AUS=[];
for(const p of polysOf(byName('Indonesia').geometry)){ const c=cen(p); if(inb(c,[129.5,-9.5,141.2,1])) NG.push(p); }
{ const ps=polysOf(byName('Papua New Guinea').geometry); const big=ps.reduce((a,b)=>geoArea({type:'Polygon',coordinates:b})>geoArea({type:'Polygon',coordinates:a})?b:a);
  for(const p of ps){ if(p===big){ NG.push(p); continue; } const [lo,la]=cen(p);
   if(lo>154) add('Bougainville',p); else if(la>-6.7&&lo>147.2||la>-3) add('Archipel Bismarck',p); else NG.push(p); } }
for(const p of polysOf(byName('Australia').geometry)){ const [lo,la]=cen(p);
 if(la<-39.2&&lo>143.4) add('Tasmanie',p); else if(la>-10.9&&lo>141.4&&lo<144.5) add('Détroit de Torres',p); else if(lo>158) add('Norfolk',p); else AUS.push(p); }
const mp=ps=>({type:'Feature',properties:{},geometry:{type:'MultiPolygon',coordinates:ps}});
fs.writeFileSync('out/aus.json',JSON.stringify(fc([mp(AUS)]))); fs.writeFileSync('out/ng.json',JSON.stringify(fc([mp(NG)])));
// découpes (anneaux lon/lat approximatifs : frontières coloniales rectilignes, cours du Murray simplifié, limite germano-britannique de 1885)
const R={
 E135:[[135,-45],[156,-45],[156,-8],[135,-8]], W135:[[110,-45],[135,-45],[135,-8],[110,-8]],
 E129:[[129,-45],[156,-45],[156,-8],[129,-8]], W129:[[110,-45],[129,-45],[129,-8],[110,-8]],
 NT:[[129,-26],[138,-26],[138,-8],[129,-8]], SA:[[129,-45],[141,-45],[141,-26],[129,-26]],
 QLD:[[138,-26],[141,-26],[141,-29],[148.9,-29],[150,-28.6],[151.5,-28.9],[152.5,-28.4],[153.6,-28.16],[156,-28.16],[156,-8],[138,-8]],
 VIC:[[140.96,-34],[142.4,-34.6],[143.5,-35.4],[144.9,-36.0],[146.9,-36.1],[148.2,-36.8],[149.98,-37.5],[151,-37.5],[151,-45],[140.96,-45]],
 NSW:[[140.96,-29],[148.9,-29],[150,-28.6],[151.5,-28.9],[152.5,-28.4],[153.6,-28.16],[156,-28.16],[156,-37.5],[149.98,-37.5],[148.2,-36.8],[146.9,-36.1],[144.9,-36.0],[143.5,-35.4],[142.4,-34.6],[140.96,-34]],
 NGW:[[128,-12],[141,-12],[141,2],[128,2]], NGNE:[[141,-5],[144,-5],[148.3,-8],[152,-8],[152,0],[141,0]], NGSE:[[141,-12],[156,-12],[156,-8],[148.3,-8],[144,-5],[141,-5]]
};
function clip(src,ring,name){ fs.writeFileSync('out/_r.json',JSON.stringify(fc([{type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[ring.concat([ring[0]])]}}])));
 sh(`npx mapshaper -i out/${src}.json -clip out/_r.json -o out/_c.json format=geojson geojson-type=FeatureCollection force`);
 const g=JSON.parse(fs.readFileSync('out/_c.json')).features.flatMap(f=>f.geometry?polysOf(f.geometry):[]); return [name,g]; }
const cat=(name,...parts)=>[name,parts.flatMap(p=>p[1])];
const A_SA=clip('aus',R.SA,'x'), A_NT=clip('aus',R.NT,'x'), A_QLD=clip('aus',R.QLD,'x'), A_NSW=clip('aus',R.NSW,'x'), A_VIC=clip('aus',R.VIC,'x'), A_WA=clip('aus',R.W129,'Australie-Occidentale');
const AUSP={
 1000:[['Australie',AUS]],
 1788:[clip('aus',R.W135,'Australie (ouest du 135e méridien)'),clip('aus',R.E135,'Australie (est du 135e méridien)')],
 1825:[A_WA,clip('aus',R.E129,'Australie (est du 129e méridien)')],
 1836:[A_WA,cat('Australie-Méridionale',A_SA),cat('Nouvelle-Galles du Sud',A_NT,A_QLD,A_NSW,A_VIC)],
 1851:[A_WA,cat('Australie-Méridionale',A_SA),cat('Victoria',A_VIC),cat('Nouvelle-Galles du Sud',A_NT,A_QLD,A_NSW)],
 1860:[A_WA,cat('Australie-Méridionale',A_SA),cat('Territoire du Nord',A_NT),cat('Queensland',A_QLD),cat('Nouvelle-Galles du Sud',A_NSW),cat('Victoria',A_VIC)]
};
AUSP[1885]=AUSP[1860];
const NGP={1000:[['Nouvelle-Guinée',NG]],1885:[clip('ng',R.NGW,'Nouvelle-Guinée occidentale'),clip('ng',R.NGNE,'Nouvelle-Guinée du Nord-Est'),clip('ng',R.NGSE,'Nouvelle-Guinée du Sud-Est')]};
NGP[1788]=NGP[1825]=NGP[1836]=NGP[1851]=NGP[1860]=NGP[1000];
export const SNAPS=[1000,1788,1825,1836,1851,1860,1885];
// ---- 2. projection marine ----
const ext={type:'MultiPoint',coordinates:[[108,31],[108,-49],[-102,31],[-102,-49],[170,31],[170,-49],[140,-49],[-140,31]]};
const pr=geoMercator().rotate([-LON0,0]).fitExtent([[10,10],[W-10,H-10]],ext);
const path=geoPath(pr).digits(2);
fs.writeFileSync('out/proj.json',JSON.stringify({s:pr.scale(),t:pr.translate(),m:1,lon0:LON0}));
const d3area=p=>path.area({type:'Polygon',coordinates:p});
let maxK=1;
function polyPath(p){ const A=d3area(p); if(A>=AMIN||A<=0) return path({type:'Polygon',coordinates:p})||'';
 const k=Math.min(KMAX,Math.sqrt(AMIN/A)); maxK=Math.max(maxK,k); const c=pr(cen(p));
 return p.map(r=>'M'+r.map(q=>{const v=pr(q);return [(c[0]+(v[0]-c[0])*k).toFixed(2),(c[1]+(v[1]-c[1])*k).toFixed(2)].join(',');}).join('L')+'Z').join(''); }
function feat(n,ps,isl){ const g={type:'MultiPolygon',coordinates:ps}; const a=Math.round(geoArea(g)*6371*6371); const c=pr(geoCentroid(g));
 return {n,s:'',a:isl?Math.max(a,70000):a,c:c.map(v=>Math.round(v)),d:ps.map(polyPath).join('')}; }
const res={W,H,snaps:{}};
// masque : terres du cadre (contexte asiatique et américain compris)
fs.writeFileSync('out/_land.json',JSON.stringify(fc(LANDF)));
sh('npx mapshaper -i out/_land.json -simplify interval=7000 keep-shapes -o out/mask.json format=geojson geojson-type=FeatureCollection force');
// masque : toutes les terres qui touchent le cadre (sans découpage : d3 coupe lui-même à l'antiméridien de la projection)
const inFrame=p=>{ const [[w_,s_],[e_,n_]]=geoBounds({type:'Polygon',coordinates:p}); if(n_<-60||s_>45) return false; if(w_>e_) return true; return e_>=95||w_<=-85; };
res.mask=JSON.parse(fs.readFileSync('out/mask.json')).features.filter(f=>f.geometry).flatMap(f=>polysOf(f.geometry)).filter(inFrame).map(p=>path({type:'Polygon',coordinates:p})||'').join('');
for(const y of SNAPS){ const L=[]; for(const [n,ps] of AUSP[y]) L.push(feat(n,ps,false)); for(const [n,ps] of NGP[y]) L.push(feat(n,ps,false));
 for(const [n,ps] of Object.entries(U)) L.push(feat(n,ps,!/Nouvelle-Zélande/.test(n))); res.snaps[y]=L.filter(f=>f.d); }
// actuel : mêmes unités regroupées par pays (clé MOD = nom Natural Earth, Hawaï et Rapa Nui à part)
const MODK={"Îles Salomon":"Solomon Is.","Vanuatu":"Vanuatu","Nouvelle-Calédonie":"New Caledonia","Fidji":"Fiji","Tonga":"Tonga","Samoa occidentales":"Samoa","Samoa orientales":"American Samoa","Wallis-et-Futuna":"Wallis and Futuna Is.","Tuvalu":"Tuvalu","Nauru":"Nauru","Îles Marshall":"Marshall Is.","Palaos":"Palau","Guam":"Guam","Mariannes du Nord":"N. Mariana Is.","Îles Cook":"Cook Is.","Niue":"Niue","Pitcairn":"Pitcairn Is.","Norfolk":"Norfolk Island","Gilbert":"Kiribati","Phoenix et Line":"Kiribati","Yap":"Micronesia","Chuuk":"Micronesia","Pohnpei":"Micronesia","Kosrae":"Micronesia","Marquises":"Fr. Polynesia","Société (Tahiti)":"Fr. Polynesia","Australes":"Fr. Polynesia","Tuamotu-Gambier":"Fr. Polynesia","Chatham":"New Zealand","Kermadec":"New Zealand","Nouvelle-Zélande (île du Nord)":"New Zealand","Nouvelle-Zélande (île du Sud)":"New Zealand","Hawaï":"Hawaii","Rapa Nui":"Rapa Nui","Tasmanie":"Australia","Détroit de Torres":"Australia","Bougainville":"Papua New Guinea","Archipel Bismarck":"Papua New Guinea"};
res.snaps.modern=[feat('Australia',AUS,false),...NGP[1885].map(([n,ps])=>feat(n==='Nouvelle-Guinée occidentale'?'Western New Guinea':'Papua New Guinea',ps,false)),
 ...Object.entries(U).map(([n,ps])=>feat(MODK[n],ps,!/Nouvelle-Zélande/.test(n)))].filter(f=>f.d);
// intro : mêmes unités que l'an 1000
const g3={'1000':res.snaps[1000].map(f=>({...f}))};
const R2=[], RI=new Map(); const enc=f=>{ f.r=f.d.split('M').filter(Boolean).map(r=>{ if(!RI.has(r)){ RI.set(r,R2.length); R2.push(r); } return RI.get(r); }); delete f.d; };
for(const k in res.snaps) res.snaps[k].forEach(enc); for(const k in g3) g3[k].forEach(enc);
res.R=R2; fs.writeFileSync('out/geo.json',JSON.stringify(res)); fs.writeFileSync('out/geo3.json',JSON.stringify(g3));
fs.writeFileSync('out/units.json',JSON.stringify({snaps:Object.fromEntries(Object.entries(res.snaps).map(([k,v])=>[k,v.map(f=>f.n)])),maxK}));
console.log('geo',fs.statSync('out/geo.json').size,'maxK',maxK.toFixed(1));
for(const k in res.snaps) console.log(k+':',res.snaps[k].map(x=>x.n).join(' | '));
