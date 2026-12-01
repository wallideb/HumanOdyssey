import fs from 'fs'; import {geoAzimuthalEqualArea,geoPath,geoArea,geoGraticule10,geoBounds} from 'd3-geo';
import {execSync} from 'child_process';
const S=fs.readFileSync('data3.js','utf8'); const ctx={}; new Function('ctx',S+';ctx.LANGPOLY=LANGPOLY;ctx.LANGSPREAD=LANGSPREAD;ctx.DETAIL=DETAIL')(ctx);
const fix=poly=>geoArea({type:'Polygon',coordinates:poly})>2*Math.PI?poly.map(r=>r.slice().reverse()):poly;
function rw(g){ if(!g) return g; if(g.type==='Polygon') g.coordinates=fix(g.coordinates); else if(g.type==='MultiPolygon') g.coordinates=g.coordinates.map(fix); else if(g.type==='GeometryCollection') g.geometries.forEach(rw); return g; }
const mask=JSON.parse(fs.readFileSync('out/mask.json')); rw(mask);
const pr=geoAzimuthalEqualArea().rotate([-17,-3]).fitExtent([[12,12],[988,1048]],mask); const path=geoPath(pr).digits(1);
// langues
const feats=[]; ctx.LANGPOLY.forEach(([g,vs],i)=>vs.forEach(([y,ring],j)=>{ if(!ring.length) return; if(j===0&&y===1700) y=g==='arabe'?1300:1000; const r=ring.concat([ring[0]]); feats.push({type:'Feature',properties:{g,i,y,end:(vs[j+1]||[9999])[0]},geometry:{type:'Polygon',coordinates:[r]}}); }));
fs.writeFileSync('out/lang_in.json',JSON.stringify({type:'FeatureCollection',features:feats}));
execSync('npx mapshaper -i out/lang_in.json -clip out/mask.json -o out/lang_clip.json format=geojson force',{stdio:'ignore'});
const lc=JSON.parse(fs.readFileSync('out/lang_clip.json'));
const lang=lc.features.filter(f=>f.geometry).map(f=>{rw(f.geometry);return {g:f.properties.g,i:f.properties.i,y:f.properties.y,e:f.properties.end,d:path(f)}});
const spread=ctx.LANGSPREAD.map(([n,c,vs])=>({n,c,v:vs.map(([y,ring],j)=>({y,e:(vs[j+1]||[9999])[0],d:path(rw({type:'Polygon',coordinates:[ring.concat([ring[0]])]}))}))}));
// fleuves et lacs
const riv=JSON.parse(fs.readFileSync('out/riv.json'));
execSync('npx mapshaper -i out/riv.json -clip out/mask.json -o out/riv2.json format=geojson force',{stdio:'ignore'});
const r2=JSON.parse(fs.readFileSync('out/riv2.json'));
const FR={"Nile":"Nil","Niger":"Niger","Congo":"Congo","Zambezi":"Zambèze","Orange":"Orange","Limpopo":"Limpopo","Sénégal":"Sénégal","Volta":"Volta","Benue":"Bénoué","Bénoué":"Bénoué","Chari":"Chari","Ubangi":"Oubangui","Kasai":"Kasaï","Abay":"Nil Bleu","El Bahr el Azraq":"Nil Bleu","El Bahr el Abyad":"Nil Blanc","Lualaba":"Lualaba","Okavango":"Okavango","Cubango":"Okavango","Jubba":"Juba","Vaal":"Vaal","Ruvuma":"Rovuma","Atbara":"Atbara","Bahr el Jebel":"Nil Blanc","Shire":"Shire","Kwango":"Kwango","Sanaga":"Sanaga"};
const rivers=r2.features.filter(f=>f.geometry&&!/Suez|Ismailiya/.test(f.properties.name||'')).map(f=>({n:FR[f.properties.name]||'',s:f.properties.scalerank,d:path(f)}));
const suez=riv.features.filter(f=>/Suez Canal/.test(f.properties.name||'')).map(f=>path(f)).join('');
execSync('npx mapshaper -i out/lak.json -clip out/mask.json -o out/lak2.json format=geojson force',{stdio:'ignore'});
const lk=JSON.parse(fs.readFileSync('out/lak2.json'));
const RES={"Lake Volta":1965,"Lake Kariba":1959,"Kainji Reservoir":1968};
const FRL={"Lake Victoria":"Lac Victoria","Lake Tanganyika":"Lac Tanganyika","Lake Malawi":"Lac Malawi","Lake Chad":"Lac Tchad","Lake Turkana":"Lac Turkana","Lake Volta":"Lac Volta","Lake Kariba":"Lac Kariba"};
const lakes=lk.features.filter(f=>f.geometry).map(f=>{rw(f.geometry);return {n:FRL[f.properties.name]||'',y:RES[f.properties.name]||0,d:path(f)}});
// étiquettes de fleuves : point au milieu du plus long tronçon
const rl={}; for(const f of r2.features){ const n=FR[f.properties.name]; if(!n||!f.geometry) continue; const cs=f.geometry.type==='LineString'?[f.geometry.coordinates]:f.geometry.coordinates; for(const c of cs){ if(!rl[n]||c.length>rl[n].length) rl[n]=c; } }
const rlab=Object.entries(rl).filter(([n])=>["Nil","Niger","Congo","Zambèze","Orange","Limpopo","Sénégal","Bénoué","Oubangui","Kasaï","Nil Bleu","Nil Blanc","Volta","Chari"].includes(n)).map(([n,c])=>{const m=c[Math.floor(c.length/2)];const p=pr(m),q=pr(c[Math.min(c.length-1,Math.floor(c.length/2)+2)]);let a=Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI;if(a>90)a-=180;if(a<-90)a+=180;return {n,x:+p[0].toFixed(1),y:+p[1].toFixed(1),a:+a.toFixed(0)}});
const grat=path(geoGraticule10());
const ocean=[["Océan Atlantique",-22,2,-60],["Océan Indien",62,-12,70],["Mer Méditerranée",17,35.6,0],["Golfe de Guinée",3,1.5,0],["Mer Rouge",38.8,20.5,58],["Canal du Mozambique",40.5,-19,72]].map(([n,lon,lat,a])=>{const p=pr([lon,lat]);return {n,x:+p[0].toFixed(1),y:+p[1].toFixed(1),a}});
// boîtes des pays actuels
const geo=JSON.parse(fs.readFileSync('out/geo.json'));
fs.writeFileSync('out/geo2.json',JSON.stringify({lang,spread,rivers,suez,lakes,rlab,grat,ocean}));
console.log('lang',lang.length,'rivers',rivers.length,'lakes',lakes.length,'size',fs.statSync('out/geo2.json').size, rlab.map(r=>r.n).join(','));
