import fs from 'fs'; import {OVR,BASE} from './overrides.mjs'; import {geoAzimuthalEqualArea,geoPath,geoArea,geoCentroid} from 'd3-geo'; import {execSync} from 'child_process';
const fix=poly=>geoArea({type:'Polygon',coordinates:poly})>2*Math.PI?poly.map(r=>r.slice().reverse()):poly;
function rw(g){ if(!g) return g; if(g.type==='Polygon') g.coordinates=fix(g.coordinates); else if(g.type==='MultiPolygon') g.coordinates=g.coordinates.map(fix); else if(g.type==='GeometryCollection') g.geometries.forEach(rw); return g; }
const sh=c=>execSync(c,{stdio:'ignore'});
const W=860,H=1060;
const mask=JSON.parse(fs.readFileSync('out/mask.json')); rw(mask);
const pr=geoAzimuthalEqualArea().rotate([62,16]).fitExtent([[12,12],[W-12,H-12]],mask);
const path=geoPath(pr).digits(1);
fs.writeFileSync('out/proj.json',JSON.stringify({s:pr.scale(),t:pr.translate(),r:[62,16]}));
export const MAIN=[1000,1200,1400,1470,1530,1550,1600,1650,1715,1783,1800,1815,1825,1830,1880,1900,1914,1938];
const INTRO=['bc3000','bc1000','bc1',400,600,800,1000];
const feat=(f)=>{ rw(f.geometry); const c=pr(geoCentroid(f)); const p=f.properties; return {n:p.NAME||p.name||'',s:(p.SUBJECTO&&p.SUBJECTO!==p.NAME)?p.SUBJECTO:'',a:Math.round(geoArea(f)*6371*6371),c:c.map(v=>Math.round(v)),d:path(f)}; };
const box=([w,s,e,n])=>({type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[[[w,s],[e,s],[e,n],[w,n],[w,s]]]}});
const fc=fs2=>({type:'FeatureCollection',features:fs2});
function ovrFeature(name,spec){
 if(Array.isArray(spec)){ fs.writeFileSync('out/_o.json',JSON.stringify(fc([{type:'Feature',properties:{NAME:name,OVR:1},geometry:{type:'Polygon',coordinates:[spec.concat([spec[0]])]}}])));
  sh('npx mapshaper -i out/_o.json -clip out/mask.json -o out/_oc.json format=geojson force'); }
 else { const src=JSON.parse(fs.readFileSync(`out/${spec.from}.json`)); const f=src.features.filter(x=>x.properties[spec.prop||'NAME']===spec.name).map(x=>({type:'Feature',properties:{NAME:name,OVR:1},geometry:x.geometry}));
  if(!f.length) throw new Error('absent '+spec.name+' in '+spec.from); fs.writeFileSync('out/_o.json',JSON.stringify(fc(f)));
  if(spec.clip){ fs.writeFileSync('out/_b.json',JSON.stringify(fc([box(spec.clip)]))); sh('npx mapshaper -i out/_o.json -clip out/_b.json -o out/_oc.json format=geojson force'); }
  else fs.copyFileSync('out/_o.json','out/_oc.json'); }
 return JSON.parse(fs.readFileSync('out/_oc.json')).features; }
function build(y){ let cur=JSON.parse(fs.readFileSync(`out/${BASE[y]||'s'+y}.json`)); const L=OVR[String(y)]||[];
 for(const [name,spec] of L){ const add=ovrFeature(name,spec); fs.writeFileSync('out/_cur.json',JSON.stringify(cur)); fs.writeFileSync('out/_add.json',JSON.stringify(fc(add)));
  sh('npx mapshaper -i out/_cur.json -erase out/_add.json -o out/_e.json format=geojson force'); cur=JSON.parse(fs.readFileSync('out/_e.json')); cur.features=cur.features.concat(add); }
 // fusion des polygones de même nom ajoutés par corrections
 const byN=new Map(), rest=[]; for(const f of cur.features){ if(f.properties&&f.properties.OVR&&f.geometry){ const n=f.properties.NAME; const g=f.geometry; const polys=g.type==='Polygon'?[g.coordinates]:g.coordinates; if(byN.has(n)) byN.get(n).geometry.coordinates.push(...polys); else byN.set(n,{type:'Feature',properties:f.properties,geometry:{type:'MultiPolygon',coordinates:polys.slice()}}); } else rest.push(f); }
 cur.features=rest.concat([...byN.values()]);
 fs.writeFileSync(`out/so${y}.json`,JSON.stringify(cur)); return cur; }
const res={W,H,mask:path(mask),snaps:{}};
for(const y of MAIN){ const d=build(y); res.snaps[y]=d.features.filter(f=>f.geometry).map(feat).filter(x=>x.a>2500&&x.d); }
sh('npx mapshaper -i out/sa_countries.json -simplify interval=0.04 keep-shapes -o out/modern.json format=geojson force');
res.snaps.modern=JSON.parse(fs.readFileSync('out/modern.json')).features.filter(f=>f.geometry).map(feat).filter(x=>x.a>250&&x.d);
const g3={}; for(const y of INTRO){ const d=JSON.parse(fs.readFileSync(`out/s${y}.json`)); g3[y==='bc1'?'1':y]=d.features.filter(f=>f.geometry&&(f.properties.NAME)).map(feat).filter(x=>x.a>2500&&x.a<3e7&&x.d).map(({s,...o})=>o); }
const R=[], RI=new Map(); const enc=f=>{ f.r=f.d.split('M').filter(Boolean).map(r=>{ if(!RI.has(r)){ RI.set(r,R.length); R.push(r); } return RI.get(r); }); delete f.d; };
for(const k in res.snaps) res.snaps[k].forEach(enc); for(const k in g3) g3[k].forEach(enc);
res.R=R; fs.writeFileSync('out/geo.json',JSON.stringify(res)); fs.writeFileSync('out/geo3.json',JSON.stringify(g3));
console.log('geo',fs.statSync('out/geo.json').size,'geo3',fs.statSync('out/geo3.json').size,'proj',JSON.stringify({s:pr.scale(),t:pr.translate()}));
for(const k in res.snaps) console.log(k+':',res.snaps[k].map(x=>x.n+':'+Math.round(x.a/1000)).join(', ').slice(0,260));
