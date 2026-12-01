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
const FR={"Amazonas":"Amazone","Paraná":"Paraná","Orinoco":"Orénoque","São  Francisco":"São Francisco","Madeira":"Madeira","Tocantins":"Tocantins","Araguaia":"Araguaia","Xingu":"Xingu","Tapajós":"Tapajós","Purús":"Purus","Japurá":"Japurá","Caquetá":"Japurá","Ucayali":"Ucayali","Marañón":"Marañón","Magdalena":"Magdalena","Meta":"Meta","Uruguay":"Uruguay","Pilcomayo":"Pilcomayo","Salado":"Salado","Colorado":"Colorado","Chubut":"Chubut","Bío-Bío":"Biobío","Mamoré":"Mamoré","Guaporé":"Guaporé","Branco":"Rio Branco","Madre de Dios":"Madre de Dios","Desaguadero":"Desaguadero","Paraiba":"Paraíba do Sul","Grande":"Rio Grande"};
const rivers=r2.features.filter(f=>f.geometry&&!/Canal/.test(f.properties.name||'')).map(f=>({n:FR[f.properties.name]||'',s:f.properties.scalerank,d:path(f)})).filter(r=>r.d);
const lk=JSON.parse(fs.readFileSync('out/lak.json'));
const FRL={"Lago Titicaca":"Lac Titicaca","Lago Llanquihue":"Lac Llanquihue","Laguna Mar Chiquita":"Mar Chiquita","Lago Argentino":"Lac Argentino","Lagoa Mirim":"Lagune Mirim","Lago Buenos Aires":"Lac Buenos Aires","Lago Viedma":"Lac Viedma","Lago Gatun":"Lac Gatún","Itaipú Reservoir":"Barrage d'Itaipú","Represa de Sobradinho":"Barrage de Sobradinho","Represa de Tucuruí":"Barrage de Tucuruí","Represa Três Marias":"Barrage de Três Marias","Van Blommestein Meer":"Lac Brokopondo"};
const RES={"Itaipú Reservoir":1982,"Represa de Sobradinho":1979,"Represa de Tucuruí":1984,"Represa Três Marias":1962,"Van Blommestein Meer":1964,"Lago Gatun":1913};
const lakes=lk.features.filter(f=>f.geometry).map(f=>{rw(f.geometry);return {n:FRL[f.properties.name]||'',y:RES[f.properties.name]||0,d:path(f)}}).filter(l=>l.d);
const rl={}; for(const f of r2.features){ const n=FR[f.properties.name]; if(!n||!f.geometry) continue; const cs=f.geometry.type==='LineString'?[f.geometry.coordinates]:f.geometry.coordinates; for(const c of cs){ if(!rl[n]||c.length>rl[n].length) rl[n]=c; } }
const RL=["Amazone","Paraná","Orénoque","São Francisco","Madeira","Tocantins","Xingu","Tapajós","Magdalena","Uruguay","Pilcomayo","Ucayali","Marañón","Purus","Japurá","Colorado"];
const rlab=Object.entries(rl).filter(([n])=>RL.includes(n)).map(([n,c])=>{const m=c[Math.floor(c.length/2)];const p=pr(m),q=pr(c[Math.min(c.length-1,Math.floor(c.length/2)+2)]);let a=Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI;if(a>90)a-=180;if(a<-90)a+=180;return {n,x:+p[0].toFixed(1),y:+p[1].toFixed(1),a:+a.toFixed(0)}});
const grat=path(geoGraticule10());
const ocean=[["Océan Pacifique",-92,-12,0],["Océan Atlantique",-28,-8,0],["Atlantique Sud",-38,-38,0],["Mer des Caraïbes",-74,14.5,0],["Passage de Drake",-64,-58.5,0],["Pacifique Sud",-90,-42,0]].map(([n,lon,lat,a])=>{const p=pr([lon,lat]);return {n,x:+p[0].toFixed(1),y:+p[1].toFixed(1),a}});
fs.writeFileSync('out/geo2.json',JSON.stringify({lang,spread,rivers,suez:"",lakes,rlab,grat,ocean}));
console.log('lang',lang.length,'rivers',rivers.length,'lakes',lakes.length,'size',fs.statSync('out/geo2.json').size, rlab.map(r=>r.n).join(','));
