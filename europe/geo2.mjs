import fs from 'fs'; import {geoAzimuthalEqualArea,geoPath,geoArea,geoGraticule10} from 'd3-geo';
import {execSync} from 'child_process';
const ctx={LANGPOLY:[],LANGSPREAD:[]}; if(fs.existsSync('data/d9_lang.js')){ const S=fs.readFileSync('data/d9_lang.js','utf8'); new Function('ctx',S+';ctx.LANGPOLY=LANGPOLY;ctx.LANGSPREAD=LANGSPREAD')(ctx); }
const fix=poly=>geoArea({type:'Polygon',coordinates:poly})>2*Math.PI?poly.map(r=>r.slice().reverse()):poly;
function rw(g){ if(!g) return g; if(g.type==='Polygon') g.coordinates=fix(g.coordinates); else if(g.type==='MultiPolygon') g.coordinates=g.coordinates.map(fix); else if(g.type==='GeometryCollection') g.geometries.forEach(rw); return g; }
const mask=JSON.parse(fs.readFileSync('out/mask.json')); rw(mask);
const P=JSON.parse(fs.readFileSync('out/proj.json'));
const pr=geoAzimuthalEqualArea().rotate(P.r).scale(P.s).translate(P.t); const path=geoPath(pr).digits(1);
// langues
const feats=[]; ctx.LANGPOLY.forEach(([g,vs],i)=>vs.forEach(([y,ring],j)=>{ const r=ring.concat([ring[0]]); feats.push({type:'Feature',properties:{g,i,y,end:(vs[j+1]||[9999])[0]},geometry:{type:'Polygon',coordinates:[r]}}); }));
fs.writeFileSync('out/lang_in.json',JSON.stringify({type:'FeatureCollection',features:feats}));
if(feats.length) execSync('npx mapshaper -i out/lang_in.json -clip out/mask.json -simplify interval=0.08 -o out/lang_clip.json format=geojson force',{stdio:'ignore'});
const lc=feats.length?JSON.parse(fs.readFileSync('out/lang_clip.json')):{features:[]};
const lang=lc.features.filter(f=>f.geometry).map(f=>{rw(f.geometry);return {g:f.properties.g,i:f.properties.i,y:f.properties.y,e:f.properties.end,d:path(f)}});
const spread=ctx.LANGSPREAD.map(([n,c,vs])=>({n,c,v:vs.map(([y,ring],j)=>({y,e:(vs[j+1]||[9999])[0],d:path(rw({type:'Polygon',coordinates:[ring.concat([ring[0]])]}))}))}));
// fleuves et lacs
if(!fs.existsSync('out/riv.json')){
 execSync('npx mapshaper -i ne/ne_50m_rivers_lake_centerlines.geojson -clip out/mask.json -simplify interval=0.12 -o out/riv.json format=geojson force',{stdio:'ignore'});
 execSync('npx mapshaper -i ne/ne_50m_lakes.geojson -clip out/mask.json -simplify interval=0.08 -o out/lak.json format=geojson force',{stdio:'ignore'}); }
const r2=JSON.parse(fs.readFileSync('out/riv.json'));
const FR={"Volga":"Volga","Danube":"Danube","Donau":"Danube","Dnipro":"Dniepr","Dnepre":"Dniepr","Don":"Don","Dniester":"Dniestr","Rhine":"Rhin","Rhein":"Rhin","Rhin":"Rhin","Rhône":"Rhône","Elbe":"Elbe","Oder":"Oder","Vistula":"Vistule","Seine":"Seine","Loire":"Loire","Garonne":"Garonne","Tajo":"Tage","Tejo":"Tage","Duero":"Douro","Ebro":"Èbre","Po":"Pô","Thames":"Tamise","Daugava":"Daugava (Dvina occ.)","Neva":"Neva","Kama":"Kama","Ural":"Oural","Pechora":"Petchora","Severnaya Dvina":"Dvina septentrionale","Tisza":"Tisza","Tisa":"Tisza","Drava":"Drave","Firat":"Euphrate","Dicle":"Tigre"};
const rivers=r2.features.filter(f=>f.geometry&&!/Canal/.test(f.properties.name||'')).map(f=>({n:FR[f.properties.name]||'',s:f.properties.scalerank,d:path(f)})).filter(r=>r.d);
const lk=JSON.parse(fs.readFileSync('out/lak.json'));
const FRL={"Lake Ladoga":"Lac Ladoga","Lake Onega":"Lac Onega","Vänern":"Vänern","Lake Peipus":"Lac Peïpous","Lake Geneva":"Lac Léman","Bodensee":"Lac de Constance","Lake Balaton":"Lac Balaton","Lake Van":"Lac de Van","Lake Sevan":"Lac Sevan","Lake Saimaa":"Lac Saimaa"};
const RES={"Rybinsk Reservoir":1941,"Kremenchuk Reservoir":1959,"Kakhovka Reservoir":1956,"Samara Reservoir":1955,"IJsselmeer":1932};
const lakes=lk.features.filter(f=>f.geometry).map(f=>{rw(f.geometry);return {n:FRL[f.properties.name]||'',y:RES[f.properties.name]||0,d:path(f)}}).filter(l=>l.d);
const rl={}; for(const f of r2.features){ const n=FR[f.properties.name]; if(!n||!f.geometry) continue; const cs=f.geometry.type==='LineString'?[f.geometry.coordinates]:f.geometry.coordinates; for(const c of cs){ if(!rl[n]||c.length>rl[n].length) rl[n]=c; } }
const RL=["Volga","Danube","Dniepr","Don","Rhin","Elbe","Oder","Vistule","Seine","Loire","Tage","Pô","Dniestr","Oural","Daugava (Dvina occ.)"];
const rlab=Object.entries(rl).filter(([n])=>RL.includes(n)).map(([n,c])=>{const m=c[Math.floor(c.length/2)];const p=pr(m),q=pr(c[Math.min(c.length-1,Math.floor(c.length/2)+2)]);let a=Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI;if(a>90)a-=180;if(a<-90)a+=180;return {n,x:+p[0].toFixed(1),y:+p[1].toFixed(1),a:+a.toFixed(0)}});
const grat=path(geoGraticule10());
const ocean=[["Océan Atlantique",-17,47,0],["Mer du Nord",3.5,56,0],["Mer Baltique",19,57.5,0],["Mer de Norvège",3,66,0],["Mer de Barents",42,70.5,0],["Mer Méditerranée",17,35.5,0],["Mer Noire",34,43.2,0],["Mer Caspienne",50.5,42,0],["Mer Égée",25,38.5,0],["Mer Adriatique",15.5,43,-40],["Golfe de Gascogne",-5,45.3,0],["Mer Tyrrhénienne",11.5,40,0],["Mer Blanche",37.5,65.5,0],["Golfe de Botnie",20.5,62.5,-70]].map(([n,lon,lat,a])=>{const p=pr([lon,lat]);return {n,x:+p[0].toFixed(1),y:+p[1].toFixed(1),a}});
fs.writeFileSync('out/geo2.json',JSON.stringify({lang,spread,rivers,suez:"",lakes,rlab,grat,ocean}));
console.log('lang',lang.length,'rivers',rivers.length,'lakes',lakes.length,'size',fs.statSync('out/geo2.json').size, rlab.map(r=>r.n).join(','));
