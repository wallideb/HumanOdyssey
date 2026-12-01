import fs from 'fs'; import {geoMercator,geoPath,geoArea,geoGraticule} from 'd3-geo';
import {execSync} from 'child_process';
const ctx={LANGPOLY:[],LANGSPREAD:[]}; if(fs.existsSync('data/d9_lang.js')){ const S=fs.readFileSync('data/d9_lang.js','utf8'); new Function('ctx',S+';ctx.LANGPOLY=LANGPOLY;ctx.LANGSPREAD=LANGSPREAD')(ctx); }
const fix=poly=>geoArea({type:'Polygon',coordinates:poly})>2*Math.PI?poly.map(r=>r.slice().reverse()):poly;
function rw(g){ if(!g) return g; if(g.type==='Polygon') g.coordinates=fix(g.coordinates); else if(g.type==='MultiPolygon') g.coordinates=g.coordinates.map(fix); else if(g.type==='GeometryCollection') g.geometries.forEach(rw); return g; }
const mask=JSON.parse(fs.readFileSync('out/mask.json')); rw(mask);
const P=JSON.parse(fs.readFileSync('out/proj.json'));
const pr=geoMercator().rotate([-P.lon0,0]).scale(P.s).translate(P.t); const path=geoPath(pr).digits(1);
// langues
const feats=[]; ctx.LANGPOLY.forEach(([g,vs],i)=>vs.forEach(([y,ring],j)=>{ const r=ring.concat([ring[0]]); feats.push({type:'Feature',properties:{g,i,y,end:(vs[j+1]||[9999])[0]},geometry:{type:'Polygon',coordinates:[r]}}); }));
fs.writeFileSync('out/lang_in.json',JSON.stringify({type:'FeatureCollection',features:feats}));
if(feats.length) execSync('npx mapshaper -i out/lang_in.json -clip out/mask.json -simplify interval=0.08 -o out/lang_clip.json format=geojson force',{stdio:'ignore'});
const lc=feats.length?JSON.parse(fs.readFileSync('out/lang_clip.json')):{features:[]};
const lang=lc.features.filter(f=>f.geometry).map(f=>{rw(f.geometry);return {g:f.properties.g,i:f.properties.i,y:f.properties.y,e:f.properties.end,d:path(f)}});
const spread=ctx.LANGSPREAD.map(([n,c,vs])=>({n,c,v:vs.map(([y,ring],j)=>({y,e:(vs[j+1]||[9999])[0],d:path(rw({type:'Polygon',coordinates:[ring.concat([ring[0]])]}))}))}));
// fleuves et lacs
if(!fs.existsSync('out/riv.json')){
 execSync('npx mapshaper -i ne/ne_50m_rivers_lake_centerlines.geojson -clip out/_box.json -simplify interval=3000 -o out/riv.json format=geojson force',{stdio:'ignore'});
 execSync('npx mapshaper -i ne/ne_50m_lakes.geojson -clip out/_box.json -simplify interval=3000 -o out/lak.json format=geojson force',{stdio:'ignore'}); }
const r2=JSON.parse(fs.readFileSync('out/riv.json'));
const FR={"Murray":"Murray","Darling":"Darling","Murrumbidgee":"Murrumbidgee","Lachlan":"Lachlan","Fly":"Fly","Sepik":"Sepik","Mamberamo":"Mamberamo","Waikato":"Waikato","Clutha":"Clutha","Burdekin":"Burdekin","Fitzroy":"Fitzroy","Diamantina":"Diamantina","Cooper Creek":"Cooper Creek","Victoria":"Victoria","Ord":"Ord","Purari":"Purari","Ramu":"Ramu"};
const rivers=r2.features.filter(f=>f.geometry&&!/Canal/.test(f.properties.name||'')).map(f=>({n:FR[f.properties.name]||'',s:f.properties.scalerank,d:path(f)})).filter(r=>r.d);
const lk=JSON.parse(fs.readFileSync('out/lak.json'));
const FRL={"Lake Eyre":"Lac Eyre","Lake Torrens":"Lac Torrens","Lake Gairdner":"Lac Gairdner","Lake Taupo":"Lac Taupo","Lake Argyle":"Lac Argyle"};
const RES={"Lake Argyle":1972};
const lakes=lk.features.filter(f=>f.geometry).map(f=>{rw(f.geometry);return {n:FRL[f.properties.name]||'',y:RES[f.properties.name]||0,d:path(f)}}).filter(l=>l.d);
const rl={}; for(const f of r2.features){ const n=FR[f.properties.name]; if(!n||!f.geometry) continue; const cs=f.geometry.type==='LineString'?[f.geometry.coordinates]:f.geometry.coordinates; for(const c of cs){ if(!rl[n]||c.length>rl[n].length) rl[n]=c; } }
const RL=["Murray","Darling","Fly","Sepik","Waikato","Mamberamo"];
const rlab=Object.entries(rl).filter(([n])=>RL.includes(n)).map(([n,c])=>{const m=c[Math.floor(c.length/2)];const p=pr(m),q=pr(c[Math.min(c.length-1,Math.floor(c.length/2)+2)]);let a=Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI;if(a>90)a-=180;if(a<-90)a+=180;return {n,x:+p[0].toFixed(1),y:+p[1].toFixed(1),a:+a.toFixed(0)}});
const grat=path(geoGraticule().step([10,10]).extentMajor([[-180,-60],[180,40]])());
const ocean=[["Océan Pacifique",-150,8,0],["Océan Pacifique Sud",-130,-35,0],["Mer de Corail",155,-16,0],["Mer de Tasman",161,-38,0],["Mer d'Arafura",134,-9.6,0],["Mer de Timor",125,-11.8,0],["Mer des Salomon",153,-8.4,0],["Mer des Philippines",132,15,0],["Océan Indien",108,-30,0],["Mer de Bismarck",148,-3.2,0],["Grande Baie australienne",131,-35.5,0]].map(([n,lon,lat,a])=>{const p=pr([lon,lat]);return {n,x:+p[0].toFixed(1),y:+p[1].toFixed(1),a}});
fs.writeFileSync('out/geo2.json',JSON.stringify({lang,spread,rivers,suez:"",lakes,rlab,grat,ocean}));
console.log('lang',lang.length,'rivers',rivers.length,'lakes',lakes.length,'size',fs.statSync('out/geo2.json').size, rlab.map(r=>r.n).join(','));
