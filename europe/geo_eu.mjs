// Géographie « Europe » : fonds historical-basemaps découpés (out/sAAAA.json) + surcharges (overrides.mjs) ; frontières actuelles (Natural Earth 50 m).
import fs from 'fs'; import {OVR,BASE} from './overrides.mjs'; import {geoAzimuthalEqualArea,geoPath,geoArea,geoCentroid} from 'd3-geo'; import {execSync} from 'child_process';
const fix=poly=>geoArea({type:'Polygon',coordinates:poly})>2*Math.PI?poly.map(r=>r.slice().reverse()):poly;
function rw(g){ if(!g) return g; if(g.type==='Polygon') g.coordinates=fix(g.coordinates); else if(g.type==='MultiPolygon') g.coordinates=g.coordinates.map(fix); else if(g.type==='GeometryCollection') g.geometries.forEach(rw); return g; }
const sh=c=>execSync(c,{stdio:'ignore'}); const rd=p=>JSON.parse(fs.readFileSync(p)); const wr=(p,o)=>fs.writeFileSync(p,JSON.stringify(o));
const fc=a=>({type:'FeatureCollection',features:a}); const polys=g=>!g?[]:g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];
const box=([w,s,e,n])=>({type:'Polygon',coordinates:[[[w,s],[e,s],[e,n],[w,n],[w,s]]]});
function ms(a,op,b){ wr('out/_a.json',fc(a)); wr('out/_b.json',fc(b)); sh(`npx mapshaper -i out/_a.json -${op} out/_b.json -o out/_r.json format=geojson geojson-type=FeatureCollection force`); return rd('out/_r.json').features.filter(f=>f.geometry); }
const W=1000;
const NC=rd('out/eu_countries.json').features; NC.forEach(f=>rw(f.geometry));
const CTX=rd('out/context.json').features; CTX.forEach(f=>rw(f.geometry));
const EUM={type:'FeatureCollection',features:NC.map(f=>({type:'Feature',properties:{},geometry:f.geometry}))};
const pr=geoAzimuthalEqualArea().rotate([-15,-52]).fitWidth(W-24,EUM);
{ const b=geoPath(pr).bounds(EUM); pr.translate([pr.translate()[0]+12-b[0][0],pr.translate()[1]+12-b[0][1]]); }
const H=Math.ceil(geoPath(pr).bounds(EUM)[1][1]+12);
const path=geoPath(pr).digits(1);
wr('out/proj.json',{s:pr.scale(),t:pr.translate(),r:[-15,-52]});
// masque : terres d'Europe + terres voisines (contexte, sans territoires)
const MASKF=EUM.features.concat(CTX.map(f=>({type:'Feature',properties:{},geometry:f.geometry})));
const MAIN=[1000,1100,1200,1279,1300,1400,1492,1500,1530,1600,1650,1700,1715,1783,1800,1815,1880,1900,1914,1920,1930,1938,1945,1960,1994,2000];
const INTRO=['bc3000','bc1000','bc500','bc323','bc200','bc1',200,400,600,800,900,1000];
function ringF(name,r){ return {type:'Feature',properties:{NAME:name},geometry:{type:'Polygon',coordinates:[r.concat([r[0]])]}}; }
function ovrFeature(name,spec){
 if(Array.isArray(spec)) return ms([ringF(name,spec)],'clip',[{type:'Feature',properties:{},geometry:{type:'MultiPolygon',coordinates:NC.flatMap(f=>polys(f.geometry))}}]).map(f=>({...f,properties:{NAME:name,OVR:1}}));
 const src=rd(`out/${spec.from}.json`); src.features.forEach(f=>rw(f.geometry));
 let f=src.features.filter(x=>x.geometry&&(spec.all?true:x.properties[spec.prop||'NAME']===spec.name));
 f=spec.all?f.map(x=>({type:'Feature',properties:{NAME:x.properties.NAME||'',OVR:2},geometry:x.geometry})):f.map(x=>({type:'Feature',properties:{NAME:name,OVR:1},geometry:x.geometry}));
 if(!f.length) throw new Error('absent '+spec.name+' in '+spec.from);
 if(spec.clip) f=ms(f,'clip',[{type:'Feature',properties:{},geometry:box(spec.clip)}]);
 return f; }
function build(y){ const c0=rd(`out/${BASE[y]||'s'+y}.json`); c0.features.forEach(f=>rw(f.geometry)); let cur=c0.features.filter(f=>f.geometry);
 for(const [name,spec] of (OVR[String(y)]||[])){ const add=ovrFeature(name,spec); cur=ms(cur,'erase',add).concat(add); }
 const byN=new Map(), rest=[]; for(const f of cur){ if(f.properties&&f.properties.OVR===1){ const n=f.properties.NAME; const ps=polys(f.geometry); if(byN.has(n)) byN.get(n).geometry.coordinates.push(...ps); else byN.set(n,{type:'Feature',properties:{NAME:n},geometry:{type:'MultiPolygon',coordinates:ps.slice()}}); } else rest.push(f); }
 return rest.concat([...byN.values()]); }
const feat=f=>{ rw(f.geometry); const c=pr(geoCentroid(f)); const p=f.properties; return {n:p.NAME||p.name||'',a:Math.round(geoArea(f)*6371*6371),c:c.map(v=>Math.round(v)),d:path(f)}; };
// polygones sans nom dans historical-basemaps : règles explicites (vérifiées sur aperçu) puis, pour les petites îles, voisin nommé le plus proche
const UNR=[[y=>y>=1994,[5,45.8,10.6,47.9],'Switzerland'],[y=>y===1815,[3,50.7,7.3,53.6],'Netherlands'],[y=>y>=1600&&y<=1715,[36,41,50,47],'~Caucase du Nord'],[y=>y>=1600&&y<=1715,[-25,63,-13,67],'~Islande danoise'],
 [y=>y===1100||y===1200,[19,53,28.5,59.5],'Baltic tribes'],[y=>y===1200,[21,43,30,47.5],'Cuman Khanates'],[y=>y===1783,[14,49.5,19,52],'Prussia'],[y=>y===1920,[25,39,31,42.5],'Ottoman Sultanate'],[y=>y<=1200,[-8,56,-2,59],'Scotland'],[y=>y<1669,[23,34.8,26.5,35.8],'Venice'],[y=>y>=1913,[23,34.8,26.5,35.8],'Greece']];
function nameUnnamed(y,d){ if(y===1920){ const add=[]; for(const f of d){ if(f.properties.NAME!=='Italy'||!f.geometry||f.geometry.type!=='MultiPolygon') continue; const out=f.geometry.coordinates.filter(c=>c[0][0][0]>26); if(!out.length) continue; f.geometry.coordinates=f.geometry.coordinates.filter(c=>c[0][0][0]<=26); add.push({type:'Feature',properties:{NAME:'~Zone italienne d\'Anatolie'},geometry:{type:'MultiPolygon',coordinates:out}}); } d.push(...add); } const named=d.filter(f=>f.properties.NAME&&f.properties.NAME.trim()).map(f=>[f.properties.NAME,geoCentroid(f)]);
 for(const f of d){ if(f.properties.NAME&&f.properties.NAME.trim()) continue; const [lo,la]=geoCentroid(f);
  const r=UNR.find(([t,b])=>t(y)&&lo>b[0]&&lo<b[2]&&la>b[1]&&la<b[3]); if(r){ f.properties.NAME=r[2]; continue; }
  if(geoArea(f)*6371*6371<10000){ let best=null,bd=1e9; for(const [n,c] of named){ const dd=(c[0]-lo)**2*Math.cos(la*Math.PI/180)**2+(c[1]-la)**2; if(dd<bd){bd=dd;best=n;} } if(best&&bd<16) f.properties.NAME=best; } } return d; }
const res={W,H,mask:path(fc(MASKF)),snaps:{}};
const allNames=new Set();
for(const y of MAIN){ const d=nameUnnamed(y,build(y)); res.snaps[y]=d.map(feat).filter(x=>x.a>1500&&x.d); d.forEach(f=>f.properties.NAME&&allNames.add(f.properties.NAME)); }
res.snaps.modern=NC.map(f=>({type:'Feature',properties:{NAME:f.properties.name},geometry:f.geometry})).map(feat).filter(x=>x.d);
const g3={}; for(const y of INTRO){ const d=rd(`out/s${y}.json`); g3[y==='bc1'?'1':y]=d.features.filter(f=>f.geometry&&f.properties.NAME).map(feat).filter(x=>x.a>2500&&x.d); }
g3.none=[];
fs.writeFileSync('out/allnames.txt',[...allNames].sort().join('\n'));
const R=[], RI=new Map(); const enc=f=>{ f.r=f.d.split('M').filter(Boolean).map(r=>{ if(!RI.has(r)){ RI.set(r,R.length); R.push(r); } return RI.get(r); }); delete f.d; };
for(const k in res.snaps) res.snaps[k].forEach(enc); for(const k in g3) g3[k].forEach(enc);
res.R=R; wr('out/geo.json',res); wr('out/geo3.json',g3);
console.log('W×H',W,H,'geo',fs.statSync('out/geo.json').size,'geo3',fs.statSync('out/geo3.json').size,'noms',allNames.size);
