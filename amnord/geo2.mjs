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
const FR={"Mississippi":"Mississippi","Missouri":"Missouri","Ohio":"Ohio","Rio Grande":"Rio Grande","Colorado":"Colorado","Columbia":"Columbia","Snake":"Snake","Arkansas":"Arkansas","Tennessee":"Tennessee","St. Lawrence":"Saint-Laurent","Mackenzie":"Mackenzie","Yukon":"Yukon","Nelson":"Nelson","Saskatchewan":"Saskatchewan","North Saskatchewan":"Saskatchewan Nord","South Saskatchewan":"Saskatchewan Sud","Hudson":"Hudson","Fraser":"Fraser","Peace":"Paix","Athabasca":"Athabasca","Churchill":"Churchill","Brazos":"Brazos","Usumacinta":"Usumacinta","Ottawa":"Outaouais","R. des Outaouais":"Outaouais","Gila":"Gila","Sacramento":"Sacramento","Alabama":"Alabama","Savannah":"Savannah","Potomac":"Potomac","Coco":"Coco","Río Grande de Santiago":"Santiago","Slave":"rivière des Esclaves","Liard":"Liard","Kuskokwim":"Kuskokwim","Wabash":"Wabash","Niagara":"Niagara","Pánuco":"Pánuco"};
const rivers=r2.features.filter(f=>f.geometry&&!/Canal/.test(f.properties.name||'')).map(f=>({n:FR[f.properties.name]||'',s:f.properties.scalerank,d:path(f)})).filter(r=>r.d);
const lk=JSON.parse(fs.readFileSync('out/lak.json'));
const FRL={"Lake Superior":"Lac Supérieur","Lake Michigan":"Lac Michigan","Lake Huron":"Lac Huron","Lake Erie":"Lac Érié","Lake Ontario":"Lac Ontario","Lake Winnipeg":"Lac Winnipeg","Great Slave Lake":"Grand lac des Esclaves","Great Bear Lake":"Grand lac de l'Ours","Great Salt Lake":"Grand Lac Salé","Lago de Nicaragua":"Lac Nicaragua","Lake Athabasca":"Lac Athabasca","Lago de Chapala":"Lac de Chapala","Lake Okeechobee":"Lac Okeechobee","Lake Champlain":"Lac Champlain"};
const RES={"Lake Mead":1936,"Lake Powell":1966,"Fort Peck Lake":1940,"Ft. Peck Lake":1940,"Lake Sakakawea":1953,"Lake Oahe":1962,"Lake Francis Case":1952,"Kentucky Lake":1944,"Wheeler Lake":1936,"Smallwood Reservoir":1971,"Réservoir Manicouagan":1968,"Rés. de La Grande 2":1979,"Rés. de La Grande 3":1981,"Réservoir de Caniapiscau":1981,"Williston Lake":1968,"Kinbasket Lake":1973,"Amistad Reservoir":1969,"Falcon Lake":1954,"Lake Havasu":1938,"Shasta Lake":1945,"J. Strom Thurmond Lake":1952,"Millerton Lake":1942,"Réservoir Gouin":1918,"Cabonga Reservoir":1929,"Réservoir Baskatong":1927,"Réservoir Pipmuacan":1956};
const lakes=lk.features.filter(f=>f.geometry).map(f=>{rw(f.geometry);return {n:FRL[f.properties.name]||'',y:RES[f.properties.name]||0,d:path(f)}}).filter(l=>l.d);
const rl={}; for(const f of r2.features){ const n=FR[f.properties.name]; if(!n||!f.geometry) continue; const cs=f.geometry.type==='LineString'?[f.geometry.coordinates]:f.geometry.coordinates; for(const c of cs){ if(!rl[n]||c.length>rl[n].length) rl[n]=c; } }
const RL=["Mississippi","Missouri","Ohio","Rio Grande","Colorado","Columbia","Saint-Laurent","Mackenzie","Yukon","Nelson","Saskatchewan Nord","Fraser","Arkansas","Usumacinta","Hudson","Churchill"];
const rlab=Object.entries(rl).filter(([n])=>RL.includes(n)).map(([n,c])=>{const m=c[Math.floor(c.length/2)];const p=pr(m),q=pr(c[Math.min(c.length-1,Math.floor(c.length/2)+2)]);let a=Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI;if(a>90)a-=180;if(a<-90)a+=180;return {n,x:+p[0].toFixed(1),y:+p[1].toFixed(1),a:+a.toFixed(0)}});
const grat=path(geoGraticule10());
const ocean=[["Océan Pacifique",-135,32,0],["Océan Atlantique",-52,33,0],["Golfe du Mexique",-90.5,25.2,0],["Mer des Caraïbes",-77,14.6,0],["Baie d'Hudson",-85.5,59.5,0],["Mer de Beaufort",-140,72.3,0],["Mer de Béring",-172,56,0],["Golfe d'Alaska",-149,55.5,0],["Mer du Labrador",-57.5,56.8,0],["Baie de Baffin",-62,72.5,0]].map(([n,lon,lat,a])=>{const p=pr([lon,lat]);return {n,x:+p[0].toFixed(1),y:+p[1].toFixed(1),a}});
fs.writeFileSync('out/geo2.json',JSON.stringify({lang,spread,rivers,suez:"",lakes,rlab,grat,ocean}));
console.log('lang',lang.length,'rivers',rivers.length,'lakes',lakes.length,'size',fs.statSync('out/geo2.json').size, rlab.map(r=>r.n).join(','));
