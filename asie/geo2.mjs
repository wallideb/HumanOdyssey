import fs from 'fs'; import {geoAzimuthalEqualArea,geoPath,geoArea,geoGraticule10} from 'd3-geo';
import {execSync} from 'child_process';
const S=fs.readFileSync('d9_lang.js','utf8'); const ctx={}; new Function('ctx',S+';ctx.LANGPOLY=LANGPOLY;ctx.LANGSPREAD=LANGSPREAD')(ctx);
const fix=poly=>geoArea({type:'Polygon',coordinates:poly})>2*Math.PI?poly.map(r=>r.slice().reverse()):poly;
function rw(g){ if(!g) return g; if(g.type==='Polygon') g.coordinates=fix(g.coordinates); else if(g.type==='MultiPolygon') g.coordinates=g.coordinates.map(fix); else if(g.type==='GeometryCollection') g.geometries.forEach(rw); return g; }
const mask=JSON.parse(fs.readFileSync('out/mask.json')); rw(mask);
const P=JSON.parse(fs.readFileSync('out/proj.json'));
const pr=geoAzimuthalEqualArea().rotate([-95,-40]).scale(P.s).translate(P.t); const path=geoPath(pr).digits(1);
// langues
const feats=[]; ctx.LANGPOLY.forEach(([g,vs],i)=>vs.forEach(([y,ring],j)=>{ const r=ring.concat([ring[0]]); feats.push({type:'Feature',properties:{g,i,y,end:(vs[j+1]||[9999])[0]},geometry:{type:'Polygon',coordinates:[r]}}); }));
fs.writeFileSync('out/lang_in.json',JSON.stringify({type:'FeatureCollection',features:feats}));
execSync('npx mapshaper -i out/lang_in.json -clip out/mask.json -simplify interval=0.08 -o out/lang_clip.json format=geojson force',{stdio:'ignore'});
const lc=JSON.parse(fs.readFileSync('out/lang_clip.json'));
const lang=lc.features.filter(f=>f.geometry).map(f=>{rw(f.geometry);return {g:f.properties.g,i:f.properties.i,y:f.properties.y,e:f.properties.end,d:path(f)}});
const spread=ctx.LANGSPREAD.map(([n,c,vs])=>({n,c,v:vs.map(([y,ring],j)=>({y,e:(vs[j+1]||[9999])[0],d:path(rw({type:'Polygon',coordinates:[ring.concat([ring[0]])]}))}))}));
// fleuves et lacs
if(!fs.existsSync('out/riv.json')){
 execSync('npx mapshaper -i ne/ne_50m_rivers_lake_centerlines.geojson -clip out/mask.json -simplify interval=0.12 -o out/riv.json format=geojson force',{stdio:'ignore'});
 execSync('npx mapshaper -i ne/ne_50m_lakes.geojson -clip out/mask.json -simplify interval=0.08 -o out/lak.json format=geojson force',{stdio:'ignore'}); }
const r2=JSON.parse(fs.readFileSync('out/riv.json'));
const FR={"Chang Jiang":"Yangzi Jiang","Yangtze":"Yangzi Jiang","Jinsha":"Yangzi Jiang","Tongtian":"Yangzi Jiang","Huang":"Fleuve Jaune","Mekong":"Mékong","Lancang":"Mékong","Ganges":"Gange","Indus":"Indus","Brahmaputra":"Brahmapoutre","Yarlung":"Brahmapoutre","Dihang":"Brahmapoutre","Ayeyarwady":"Irrawaddy","Irrawaddy Delta":"Irrawaddy","Euphrates":"Euphrate","Al Furat":"Euphrate","Firat":"Euphrate","Tigris":"Tigre","Dicle":"Tigre","Amu  Darya":"Amou-Daria","Panj":"Amou-Daria","Syr Darya":"Syr-Daria","Amur":"Amour","Heilong Jiang":"Amour","Ob":"Ob","Irtysh":"Irtych","Ertis":"Irtych","Ertix":"Irtych","Salween":"Salouen","Nu":"Salouen","Hong":"Fleuve Rouge","Xi":"Xi Jiang","Godävari":"Godavari","Krishna":"Krishna","Narmada":"Narmada","Yamuna":"Yamuna","Tarim":"Tarim","Selenge (Selenga)":"Selenga","Angara":"Angara","Songhua":"Soungari","Liao":"Liao","Shatt al Arab":"Chatt-el-Arab","Sutlej":"Sutlej","Helmand":"Helmand","Han":"Han","Ural":"Oural","Mahäna Nadï":"Mahanadi","Jordan":"Jourdain","Ili":"Ili","Volga":"Volga","Don":"Don","Kama":"Kama","Lena":"Léna","Yenisey":"Ienisseï","Verkhniy Yenisey":"Ienisseï","Kolyma":"Kolyma","Indigirka":"Indiguirka","Pechora":"Petchora","Severnaya Dvina":"Dvina du Nord","Aldan":"Aldan","Vilyuy":"Vilioui","Khatanga":"Khatanga","Anadyr’":"Anadyr","Lower Tunguska":"Toungouska inférieure","Neva":"Neva","Dnepre":"Dniepr","Dnipro":"Dniepr"};
const rivers=r2.features.filter(f=>f.geometry&&!/Suez|Ismailiya|Canal/.test(f.properties.name||'')).map(f=>({n:FR[f.properties.name]||'',s:f.properties.scalerank,d:path(f)})).filter(r=>r.d);
const lk=JSON.parse(fs.readFileSync('out/lak.json'));
const FRL={"Lake Baikal":"Lac Baïkal","Lake Balkhash":"Lac Balkhach","Issyk-Kul":"Issyk-Koul","Qinghai Hu":"Qinghai Hu","Tonlé Sap":"Tonlé Sap","Lake Urmia":"Lac d'Ourmia","Lake Van":"Lac de Van","Dead Sea":"Mer Morte","North Aral Sea":"Mer d'Aral","South Aral Sea":"Mer d'Aral"};
const RES={"Bratsk Reservoir":1964,"Toktogul Res.":1975,"Nam Ngum Reservoir":1971,"Shardara Bögeni":1966,"Lake Tharthar":1956,"Razzaza Lake":1970,"Lake Habbaniyah":1956};
const lakes=lk.features.filter(f=>f.geometry).map(f=>{rw(f.geometry);return {n:FRL[f.properties.name]||'',y:RES[f.properties.name]||0,d:path(f)}}).filter(l=>l.d);
const rl={}; for(const f of r2.features){ const n=FR[f.properties.name]; if(!n||!f.geometry) continue; const cs=f.geometry.type==='LineString'?[f.geometry.coordinates]:f.geometry.coordinates; for(const c of cs){ if(!rl[n]||c.length>rl[n].length) rl[n]=c; } }
const RL=["Volga","Léna","Ienisseï","Kolyma","Don","Petchora","Yangzi Jiang","Fleuve Jaune","Mékong","Gange","Indus","Brahmapoutre","Irrawaddy","Euphrate","Tigre","Amou-Daria","Syr-Daria","Amour","Irtych","Salouen","Fleuve Rouge","Xi Jiang","Godavari","Tarim","Ob"];
const rlab=Object.entries(rl).filter(([n])=>RL.includes(n)).map(([n,c])=>{const m=c[Math.floor(c.length/2)];const p=pr(m),q=pr(c[Math.min(c.length-1,Math.floor(c.length/2)+2)]);let a=Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI;if(a>90)a-=180;if(a<-90)a+=180;return {n,x:+p[0].toFixed(1),y:+p[1].toFixed(1),a:+a.toFixed(0)}});
const grat=path(geoGraticule10());
const ocean=[["Océan Indien",80,0,0],["Mer d'Arabie",64,14,0],["Golfe du Bengale",89,15,0],["Mer de Chine méridionale",114,13,-40],["Mer de Chine orientale",126,29,-35],["Mer du Japon",134,40,-40],["Océan Pacifique",150,26,0],["Golfe Persique",51.5,27,-30],["Mer Rouge",38.5,20.5,60],["Mer Caspienne",50.5,41.5,-80],["Mer Noire",34,43.3,0],["Mer d'Azov",36.6,46.2,0],["Méditerranée",30,34.2,0],["Mer d'Okhotsk",148,53,0],["Mer de Java",111,-5,0],["Mer des Philippines",132,15,0],["Océan Arctique",105,79,0],["Mer de Barents",42,72,0],["Mer de Béring",178,58,0],["Mer de Kara",68,74,0],["Mer de Laptev",125,76,0]].map(([n,lon,lat,a])=>{const p=pr([lon,lat]);return {n,x:+p[0].toFixed(1),y:+p[1].toFixed(1),a}});
fs.writeFileSync('out/geo2.json',JSON.stringify({lang,spread,rivers,suez:"",lakes,rlab,grat,ocean}));
console.log('lang',lang.length,'rivers',rivers.length,'lakes',lakes.length,'size',fs.statSync('out/geo2.json').size, rlab.map(r=>r.n).join(','));
