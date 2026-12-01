// Géographie « Amérique du Nord »
// 1000–1715 : fonds historical-basemaps découpés + corrections (overrides.mjs)
// 1763 → aujourd'hui : unités fixes (États des É.-U., provinces du Canada découpées, parties du Mexique, pays d'Amérique centrale, côte des Mosquitos, Groenland) ; c'est la table par année (NAMEMAP) qui dit qui les gouverne.
// Caraïbes : îles = unités fixes à toutes les dates, petites îles agrandies autour de leur centre (positions exactes).
import fs from 'fs'; import {OVR,BASE} from './overrides.mjs'; import {geoAzimuthalEqualArea,geoPath,geoArea,geoCentroid,geoContains} from 'd3-geo'; import {execSync} from 'child_process';
const fix=poly=>geoArea({type:'Polygon',coordinates:poly})>2*Math.PI?poly.map(r=>r.slice().reverse()):poly;
function rw(g){ if(!g) return g; if(g.type==='Polygon') g.coordinates=fix(g.coordinates); else if(g.type==='MultiPolygon') g.coordinates=g.coordinates.map(fix); else if(g.type==='GeometryCollection') g.geometries.forEach(rw); return g; }
const sh=c=>execSync(c,{stdio:'ignore'});
const rd=p=>JSON.parse(fs.readFileSync(p)); const wr=(p,o)=>fs.writeFileSync(p,JSON.stringify(o));
const fc=fs2=>({type:'FeatureCollection',features:fs2});
const polys=g=>!g?[]:g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];
const box=([w,s,e,n])=>({type:'Polygon',coordinates:[[[w,s],[e,s],[e,n],[w,n],[w,s]]]});
const ringF=(name,r)=>({type:'Feature',properties:{NAME:name},geometry:{type:'Polygon',coordinates:[r.concat([r[0]])]}});
// opérations mapshaper sur des listes d'entités
function ms(a,op,b,extra=''){ wr('out/_a.json',fc(a)); wr('out/_b.json',fc(b)); sh(`npx mapshaper -i out/_a.json -${op} out/_b.json ${extra} -o out/_r.json format=geojson geojson-type=FeatureCollection force`); return rd('out/_r.json').features.filter(f=>f.geometry); }
const W=1000;
// ---------- pays (Natural Earth 50 m, préparés par geo_mask.mjs) ----------
const NC=rd('out/na_countries.json').features;
// îles Aléoutiennes à l'ouest de 172° O retirées (cadre)
for(const f of NC){ if(f.properties.name==='United States of America'){ f.geometry={type:'MultiPolygon',coordinates:polys(f.geometry).filter(p=>{ const c=geoCentroid({type:'Polygon',coordinates:p}); return c[0]<0&&c[0]>-172; })}; } }
// Antilles françaises → Guadeloupe / Martinique
{ const i=NC.findIndex(f=>f.properties.name==='Antilles françaises'); const f=NC[i]; NC.splice(i,1); const P=polys(f.geometry);
  const gp=P.filter(p=>geoCentroid({type:'Polygon',coordinates:p})[1]>15.5), mq=P.filter(p=>geoCentroid({type:'Polygon',coordinates:p})[1]<=15.5);
  NC.push({type:'Feature',properties:{name:'Guadeloupe'},geometry:{type:'MultiPolygon',coordinates:gp}}); NC.push({type:'Feature',properties:{name:'Martinique'},geometry:{type:'MultiPolygon',coordinates:mq}}); }
NC.forEach(f=>rw(f.geometry));
const byName=n=>NC.find(f=>f.properties.name===n);
const MASK0={type:'FeatureCollection',features:NC.map(f=>({type:'Feature',properties:{},geometry:f.geometry}))};
const pr=geoAzimuthalEqualArea().rotate([96,-44]).fitWidth(W-24,MASK0);
{ const b=geoPath(pr).bounds(MASK0); pr.translate([pr.translate()[0]+12-b[0][0],pr.translate()[1]+12-b[0][1]]); }
const H=Math.ceil(geoPath(pr).bounds(MASK0)[1][1]+12);
const path=geoPath(pr).digits(1);
fs.writeFileSync('out/proj.json',JSON.stringify({s:pr.scale(),t:pr.translate(),r:[96,-44]}));
// ---------- Caraïbes : unités insulaires agrandies ----------
const CARIB=['Cuba','Haiti','Dominican Rep.','Jamaica','Bahamas','Puerto Rico','Turks and Caicos Is.','Cayman Is.','Bermuda','Antigua and Barb.','St. Kitts and Nevis','Dominica','Saint Lucia','St. Vin. and Gren.','Grenada','Barbados','Montserrat','Anguilla','British Virgin Is.','U.S. Virgin Is.','Aruba','Curaçao','Sint Maarten','St-Martin','St-Barthélemy','Guadeloupe','Martinique','St. Pierre and Miquelon'];
const AMIN=55, KMAX=1; // îles à taille réelle (encart « Antilles » dans la page) // aire minimale visée (px²) et facteur linéaire maximal
const pa=p=>geoPath(pr).area({type:'Polygon',coordinates:p});
const isl=[]; // {u, p, c(lonlat), cp(px), a(px²), k}
for(const n of CARIB){ const f=byName(n); if(!f){ console.log('absent',n); continue; }
 for(const p of polys(f.geometry)){ const a=pa(p); if(a<0.15&&polys(f.geometry).length>1) continue; const c=geoCentroid({type:'Polygon',coordinates:p}); isl.push({u:n,p,c,cp:pr(c),a,k:a<AMIN?Math.min(KMAX,Math.sqrt(AMIN/Math.max(a,AMIN/(KMAX*KMAX)))):1}); } }
// éviter que deux îles agrandies de territoires différents se recouvrent
for(let it=0;it<40;it++){ let ch=0; for(let i=0;i<isl.length;i++) for(let j=i+1;j<isl.length;j++){ const A=isl[i],B=isl[j]; if(A.u===B.u||(A.k===1&&B.k===1)) continue;
  const d=Math.hypot(A.cp[0]-B.cp[0],A.cp[1]-B.cp[1]), rA=Math.sqrt(A.a/Math.PI)*A.k, rB=Math.sqrt(B.a/Math.PI)*B.k;
  if(rA+rB>d*0.92){ const s=Math.max(0.6,(d*0.92)/(rA+rB)); if(A.k>1) A.k=Math.max(1,A.k*s); if(B.k>1) B.k=Math.max(1,B.k*s); ch++; } } if(!ch) break; }
const scaleP=(p,c,k)=>p.map(r=>r.map(([x,y])=>[c[0]+(x-c[0])*k/Math.cos(0)*1,c[1]+(y-c[1])*k]));
const UNITS_C=CARIB.map(n=>{ const ps=isl.filter(x=>x.u===n).map(x=>x.k>1?scaleP(x.p,x.c,x.k):x.p); return ps.length?{type:'Feature',properties:{NAME:'u:'+n},geometry:{type:'MultiPolygon',coordinates:ps}}:null; }).filter(Boolean);
console.log('îles agrandies',isl.filter(x=>x.k>1).length,'k max',Math.max(...isl.map(x=>x.k)).toFixed(1));
// masque des terres (îles agrandies comprises)
const MASKF=NC.filter(f=>!CARIB.includes(f.properties.name)).map(f=>({type:'Feature',properties:{},geometry:f.geometry})).concat(UNITS_C.map(f=>({type:'Feature',properties:{},geometry:f.geometry})));
wr('out/mask_big.json',fc(MASKF));
// zone caraïbe : les entités des fonds dont le centre y tombe sont remplacées par les unités insulaires
const CZ=[box([-85.3,10.8,-58,27.6]),box([-66,31.5,-63.5,33.2]),box([-57,46.5,-55.8,47.3])];
const CZX=box([-85.3,10.8,-82,21.2]); // côte caraïbe de l'Amérique centrale exclue
const inCZ=c=>CZ.some(b=>geoContains(b,c))&&!geoContains(CZX,c)&&!(c[0]>-82&&c[1]<12&&c[0]<-77);
// ---------- unités continentales (1763 → aujourd'hui) ----------
{ const a=rd('ne/adm1.geojson'); a.features=a.features.filter(f=>['United States of America','Canada'].includes(f.properties.admin)&&f.properties.name!=='Hawaii').map(f=>({type:'Feature',properties:{name:f.properties.name},geometry:f.geometry})); wr('out/_adm.json',a); sh('npx mapshaper -i out/_adm.json -simplify interval=5000 keep-shapes -filter-slivers min-area=150km2 -o out/adm_s.json format=geojson force'); }
const A1=rd('out/adm_s.json').features;
A1.forEach(f=>{ f.properties.admin=1; rw(f.geometry); if(f.properties.name==='Alaska') f.geometry={type:'MultiPolygon',coordinates:polys(f.geometry).filter(p=>{ const c=geoCentroid({type:'Polygon',coordinates:p}); return c[0]<0&&c[0]>-172; })}; });
const U=[]; const addU=(n,g)=>U.push({type:'Feature',properties:{NAME:'u:'+n},geometry:g});
const cut=(f,b,keepIn)=>{ const r=ms([f],keepIn?'clip':'erase',[{type:'Feature',properties:{},geometry:b}]); return r.length?{type:'MultiPolygon',coordinates:r.flatMap(x=>polys(x.geometry))}:null; };
for(const f of A1){ const n=f.properties.name; if(n==='District of Columbia') continue;
 if(n==='Québec'){ const b=box([-80,44,-57,52]); addU('Québec S',cut(f,b,true)); addU('Québec N',cut(f,b,false)); continue; }
 if(n==='Ontario'){ const b=box([-96,41,-74,51]); addU('Ontario S',cut(f,b,true)); addU('Ontario N',cut(f,b,false)); continue; }
 if(n==='Newfoundland and Labrador'){ const b=box([-60,46,-52,51.8]); addU('Terre-Neuve',cut(f,b,true)); addU('Labrador',cut(f,b,false)); continue; }
 addU(n,f.geometry); }
// Mexique : nord/centre, Yucatán, Quintana Roo (zone de Chan Santa Cruz), Chiapas
{ const mx=byName('Mexico'); const YU=[[-92,21.9],[-86.5,21.9],[-86.5,17.75],[-90.4,17.75],[-91.4,18.2],[-92,18.65]], QR=[[-88.95,21.9],[-86.5,21.9],[-86.5,17.75],[-88.95,17.75]], CH=[[-94.15,17.95],[-91.4,18.2],[-90.4,17.75],[-90.4,16.1],[-91.7,16.05],[-92.2,14.4],[-94.2,15.5]];
  const pg=r=>({type:'Polygon',coordinates:[r.concat([r[0]])]});
  const yu=cut(mx,pg(YU),true); const qr=cut({type:'Feature',properties:{},geometry:yu},pg(QR),true); const yuw=cut({type:'Feature',properties:{},geometry:yu},pg(QR),false);
  const ch=cut(mx,pg(CH),true); let rest=cut(mx,pg(YU),false); rest=cut({type:'Feature',properties:{},geometry:rest},pg(CH),false);
  addU('Mexique',rest); addU('Yucatán',yuw); addU('Quintana Roo',qr); addU('Chiapas',ch); }
// Amérique centrale + côte des Mosquitos (bande caraïbe du Nicaragua et de l'est du Honduras)
{ const MOS=[[-85.3,16.1],[-83.0,15.2],[-83.4,10.8],[-84.35,10.9],[-84.4,13.3],[-84.9,14.5],[-85.9,15.2]]; const pg={type:'Polygon',coordinates:[MOS.concat([MOS[0]])]};
  for(const n of ['Guatemala','Belize','El Salvador','Costa Rica']) addU(n,byName(n).geometry);
  for(const n of ['Honduras','Nicaragua']){ addU(n,cut(byName(n),pg,false)); }
  const m=['Honduras','Nicaragua'].map(n=>cut(byName(n),pg,true)).filter(Boolean); addU('Mosquitos',{type:'MultiPolygon',coordinates:m.flatMap(polys)}); }
addU('Greenland',byName('Greenland').geometry);
U.forEach(f=>rw(f.geometry));
const UNITS=U.filter(f=>f.geometry).concat(UNITS_C);
// ---------- fonds historiques 1000–1715 ----------
const MAIN=[1000,1200,1400,1492,1530,1600,1650,1700,1715];
const INTRO=['bc3000','bc1000','bc1',400,600,800,1000];
function ovrFeature(name,spec){
 if(Array.isArray(spec)) return ms([ringF(name,spec)],'clip',[{type:'Feature',properties:{},geometry:{type:'MultiPolygon',coordinates:NC.flatMap(f=>polys(f.geometry))}}]).map(f=>({...f,properties:{NAME:name,OVR:1}}));
 const src=rd(`out/${spec.from}.json`); src.features.forEach(f=>rw(f.geometry));
 let f=src.features.filter(x=>x.geometry&&(spec.all?true:x.properties[spec.prop||'NAME']===spec.name));
 if(spec.all) f=f.map(x=>({type:'Feature',properties:{NAME:x.properties.NAME||'',OVR:2},geometry:x.geometry})); else f=f.map(x=>({type:'Feature',properties:{NAME:name,OVR:1},geometry:x.geometry}));
 if(!f.length) throw new Error('absent '+spec.name+' in '+spec.from);
 if(spec.clip) f=ms(f,'clip',[{type:'Feature',properties:{},geometry:box(spec.clip)}]);
 return f; }
function build(y){ const cur0=rd(`out/${BASE[y]||'s'+y}.json`); cur0.features.forEach(f=>rw(f.geometry)); let cur=cur0.features.filter(f=>f.geometry);
 for(const [name,spec] of (OVR[String(y)]||[])){ const add=ovrFeature(name,spec); cur=ms(cur,'erase',add).concat(add); }
 // fusion des polygones ajoutés de même nom
 const byN=new Map(), rest=[]; for(const f of cur){ if(f.properties&&f.properties.OVR===1){ const n=f.properties.NAME; const ps=polys(f.geometry); if(byN.has(n)) byN.get(n).geometry.coordinates.push(...ps); else byN.set(n,{type:'Feature',properties:{NAME:n},geometry:{type:'MultiPolygon',coordinates:ps.slice()}}); } else rest.push(f); }
 cur=rest.concat([...byN.values()]);
 // zones sans nom dans le fond : rattachées à leur aire culturelle
 for(const f of cur) if(!(f.properties&&f.properties.NAME)){ f.properties=f.properties||{}; f.properties.NAME='~'+area(geoCentroid(f),''); }
 // Caraïbes → unités insulaires
 cur=cur.filter(f=>!inCZ(geoCentroid(f)));
 cur=ms(cur,'erase',UNITS_C).concat(UNITS_C);
 return cur; }
const feat=f=>{ rw(f.geometry); const c=pr(geoCentroid(f)); const p=f.properties; return {n:p.NAME||p.name||'',a:Math.round(geoArea(f)*6371*6371),c:c.map(v=>Math.round(v)),d:path(f)}; };
const res={W,H,mask:path(fc(MASKF)),snaps:{}};
const allNames=new Map();
const RAW={};
for(const y of MAIN){ const d=build(y); RAW[y]=d;
 for(const f of d){ const n=f.properties.NAME; if(n&&!n.startsWith('u:')&&!allNames.has(n)) allNames.set(n,geoCentroid(f)); } }
res.snaps[1763]=UNITS.map(feat).filter(x=>x.d);
// actuel : pays (îles agrandies)
res.snaps.modern=NC.filter(f=>!CARIB.includes(f.properties.name)).map(f=>({type:'Feature',properties:{NAME:f.properties.name},geometry:f.geometry})).concat(UNITS_C.map(f=>({type:'Feature',properties:{NAME:f.properties.NAME.slice(2)},geometry:f.geometry}))).map(feat).filter(x=>x.d);
// résumé avant l'an 1000
const g3={}; for(const y of INTRO){ const d=rd(`out/s${y}.json`); g3[y==='bc1'?'1':y]=d.features.filter(f=>f.geometry&&f.properties.NAME).map(feat).filter(x=>x.a>2500&&x.a<3e7&&x.d); }
g3.none=[];
// ---------- aires culturelles pour les petites nations sans fiche ----------
function area([x,y],n){ const s=n.toLowerCase();
 if(/inuit|inupia|inuvialuit|nunavik|kalaallit|thule/.test(s)) return 'inuit'; if(/yup|aleut|unangan|eyak|eyaq|suspiaq|alutiiq/.test(s)) return 'aleut';
 if(y>66||(x>-75&&y>59)) return 'inuit';
 if(y<23.5&&x>-106) return x>-87.5&&y<15.5?'isthmo':'meso_g';
 if(y<31.5&&x<-97) return 'mx_north';
 if(y>53||(y>49&&x>-95)) return 'na_sub';
 if(y>42&&(x<-121.5||(y>48&&x<-123))) return 'coast_salish';
 if(y>=32&&y<=42.5&&(x<-118.5||(y<35.5&&x<-115.3))) return 'california';
 if(y>42&&x<-113.5) return 'na_plateau';
 if(x<-103.5) return 'na_sw';
 if(x<-95) return 'na_plains';
 return 'na_east'; }
const clean=n=>{ const m=n.match(/\(([^)]*[A-Za-z][^)]*)\)/); let t=m?m[1]:n; t=t.replace(/[^\u0000-ɏḀ-ỿ'’ \-\/]/g,'').replace(/\s+/g,' ').trim(); return t||n; };
const auto={}; for(const [n,c] of allNames) auto[n]=[area(c,n),clean(n),+c[1].toFixed(1)];
// ---------- petites nations : fusion par entité de rattachement (lisibilité) ----------
// Les noms sans fiche propre (AUTO) sont rattachés à une aire culturelle ou à une entité (d6_map.js) ; leurs polygones
// sont fusionnés par entité et par instantané, pour ne garder qu'une forme et un nom par aire.
{ const vm=await import('vm'); const src=fs.readFileSync('data/d6_map.js','utf8');
  const ev=A=>{ const c={AUTO:A}; vm.createContext(c); vm.runInContext(src+';this.NM=NAMEMAP',c); return c.NM; };
  const base=ev({}), full=ev(auto);
  const idAt=(v,y)=>{ if(!Array.isArray(v)) return v; for(const [u,id] of v) if(y<u) return id; return v[v.length-1][1]; };
  for(const y of MAIN){ const keep=[], grp=new Map();
   for(const f of RAW[y]){ const n=f.properties.NAME; if(n&&!n.startsWith('u:')&&!(n in base)&&(n in full)){ const id=idAt(full[n],y); if(id){ if(!grp.has(id)) grp.set(id,[]); grp.get(id).push(f); continue; } } keep.push(f); }
   for(const [id,fs_] of grp){ if(fs_.length===1){ keep.push(fs_[0]); continue; }
    wr('out/_d.json',fc(fs_.map(f=>({type:'Feature',properties:{g:1},geometry:f.geometry})))); sh('npx mapshaper -i out/_d.json -dissolve2 -o out/_dr.json format=geojson geojson-type=FeatureCollection force'); const m=rd('out/_dr.json').features.filter(f=>f.geometry);
    for(const f of m){ f.properties={NAME:'~'+id}; rw(f.geometry); keep.push(f); auto['~'+id]=['~'+id]; } }
   res.snaps[y]=keep.map(feat).filter(x=>(x.a>2500||x.n.startsWith('u:'))&&x.d); } }
wr('out/auto.json',auto);
wr('out/units.json',UNITS.map(f=>[f.properties.NAME,geoCentroid(f).map(v=>+v.toFixed(2))]));
// ---------- encodage ----------
const R=[], RI=new Map(); const enc=f=>{ f.r=f.d.split('M').filter(Boolean).map(r=>{ if(!RI.has(r)){ RI.set(r,R.length); R.push(r); } return RI.get(r); }); delete f.d; };
for(const k in res.snaps) res.snaps[k].forEach(enc); for(const k in g3) g3[k].forEach(enc);
res.R=R; wr('out/geo.json',res); wr('out/geo3.json',g3);
console.log('W×H',W,H,'geo',fs.statSync('out/geo.json').size,'geo3',fs.statSync('out/geo3.json').size,'unités',UNITS.length,'noms',allNames.size);
