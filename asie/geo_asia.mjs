import fs from 'fs'; import {OVR} from './overrides.mjs'; import {geoAzimuthalEqualArea,geoPath,geoArea,geoCentroid,geoGraticule10} from 'd3-geo'; import {execSync} from 'child_process';
const fix=poly=>geoArea({type:'Polygon',coordinates:poly})>2*Math.PI?poly.map(r=>r.slice().reverse()):poly;
function rw(g){ if(!g) return g; if(g.type==='Polygon') g.coordinates=fix(g.coordinates); else if(g.type==='MultiPolygon') g.coordinates=g.coordinates.map(fix); else if(g.type==='GeometryCollection') g.geometries.forEach(rw); return g; }
const W=1060,H=1000;
const mask=JSON.parse(fs.readFileSync('out/mask.json')); rw(mask);
const pr=geoAzimuthalEqualArea().rotate([-95,-40]).fitExtent([[12,12],[W-12,H-12]],mask);
const path=geoPath(pr).digits(1);
fs.writeFileSync('out/proj.json',JSON.stringify({s:pr.scale(),t:pr.translate()}));
const MAIN=[1000,1100,1200,1279,1400,1492,1530,1600,1650,1700,1715,1783,1815,1880,1900,1914,1920,1938];
const INTRO=['bc1',200,400,600,800,900,1000];
const feat=(f,min)=>{ rw(f.geometry); const c=pr(geoCentroid(f)); const p=f.properties; return {n:p.NAME||p.name||'',s:(p.SUBJECTO&&p.SUBJECTO!==p.NAME)?p.SUBJECTO:'',a:Math.round(geoArea(f)*6371*6371),c:c.map(v=>Math.round(v)),d:path(f)}; };
const res={W,H,mask:path(mask),snaps:{}};
function applyOvr(y){ const L=OVR[String(y)]; if(!L) return `out/s${y}.json`;
 const fc={type:'FeatureCollection',features:L.map(([n,r])=>({type:'Feature',properties:{NAME:n,OVR:1},geometry:{type:'Polygon',coordinates:[r.concat([r[0]])]}}))};
 fs.writeFileSync('out/ovr.json',JSON.stringify(fc));
 execSync(`npx mapshaper -i out/ovr.json -clip out/mask.json -o out/ovrc.json format=geojson force`,{stdio:'ignore'});
 execSync(`npx mapshaper -i out/s${y}.json -erase out/ovr.json -o out/se.json format=geojson force`,{stdio:'ignore'});
 const a=JSON.parse(fs.readFileSync('out/se.json')), b=JSON.parse(fs.readFileSync('out/ovrc.json'));
 a.features=a.features.concat(b.features); fs.writeFileSync(`out/so${y}.json`,JSON.stringify(a)); return `out/so${y}.json`; }
for(const y of MAIN){ const d=JSON.parse(fs.readFileSync(applyOvr(y))); res.snaps[y]=d.features.filter(f=>f.geometry).map(feat).filter(x=>x.a>3000&&x.d); }
const mod=JSON.parse(fs.readFileSync('out/asia_countries.json'));
execSync('npx mapshaper -i out/asia_countries.json -simplify interval=0.05 keep-shapes -o out/modern.json format=geojson force',{stdio:'ignore'});
res.snaps.modern=JSON.parse(fs.readFileSync('out/modern.json')).features.filter(f=>f.geometry).map(feat).filter(x=>x.a>250&&x.d);

const g3={}; for(const y of INTRO){ const d=JSON.parse(fs.readFileSync(`out/s${y}.json`)); g3[y==='bc1'?'1':y]=d.features.filter(f=>f.geometry&&(f.properties.NAME)).map(feat).filter(x=>x.a>3000&&x.a<3e7&&x.d).map(({s,...o})=>o); }
const R=[], RI=new Map(); const enc=f=>{ f.r=f.d.split('M').filter(Boolean).map(r=>{ if(!RI.has(r)){ RI.set(r,R.length); R.push(r); } return RI.get(r); }); delete f.d; };
for(const k in res.snaps) res.snaps[k].forEach(enc); for(const k in g3) g3[k].forEach(enc);
res.R=R; fs.writeFileSync('out/geo.json',JSON.stringify(res)); fs.writeFileSync('out/geo3.json',JSON.stringify(g3));
console.log('geo',fs.statSync('out/geo.json').size,'geo3',fs.statSync('out/geo3.json').size,'proj',JSON.stringify({s:pr.scale(),t:pr.translate()}));
for(const k in res.snaps) process.stdout.write(k+':'+res.snaps[k].length+' ');
