// Empire d'Alexandre, 331 → 324 av. J.-C. : Cliopatria y garde la seule Macédoine (218 000 km²) entre deux tracés justes (333 et 323).
// Les tracés manquants sont réunis à partir de ceux du même fichier : territoires pris à la Perse, puis dernier tracé perse, puis partage de 323.
//   node antiquite/tools/alexandre.mjs      (après prep.py et la simplification ; sans effet s'il est déjà passé)   → build/topo.json, build/meta.json, build/anc.json
import fs from 'fs'; import assert from 'assert'; import mapshaper from 'mapshaper'; import * as topojson from 'topojson-client';
const D=new URL('../build/',import.meta.url).pathname, lire=f=>JSON.parse(fs.readFileSync(D+f,'utf8'));
const T=lire('topo.json'), M=lire('meta.json'), O=T.objects.rows, id=n=>{ const i=M.ents.findIndex(e=>e[0]===n); assert(i>=0,n); return i; };
const MAC=id("Macédoine, puis empire d'Alexandre"), rg=(e,a)=>{ const i=M.rows.findIndex(r=>r[0]===e&&r[1]===a); assert(i>=0,e+' '+a); return i; };
if(M.rows[rg(MAC,-331)][3]>1000){ console.log('déjà fait'); process.exit(0); }
const geo=i=>topojson.feature(T,O.geometries.find(g=>g.properties.i===i));
const P=(n,a)=>rg(id(n),a), M33=rg(MAC,-333), M31=rg(MAC,-331), M26=rg(MAC,-326), EG=P('Royaume lagide',-323), SY=P('Satrapie de Laomédon',-323), PE=P('Empire perse achéménide',-331);
const reunir=async L=>{ const r=await mapshaper.applyCommands('-i a.json -dissolve2 gap-fill-area=3000km2 -filter-islands min-area=100km2 -o o.json format=geojson',{'a.json':JSON.stringify({type:'FeatureCollection',features:L.map(i=>({type:'Feature',properties:{},geometry:geo(i).geometry}))})});
  const j=JSON.parse(r['o.json']), g=j.geometries?j.geometries[0]:j.features[0].geometry; return g.type==='Polygon'?[g.coordinates]:g.coordinates; };
const {scale:[kx,ky],translate:[tx,ty]}=T.transform;
const arc=R=>{ let X=0,Y=0; const o=[]; for(const [x,y] of R){ const a=Math.round((x-tx)/kx),b=Math.round((y-ty)/ky); if(o.length&&a===X&&b===Y) continue; o.push([a-X,b-Y]); X=a; Y=b; } T.arcs.push(o); return [T.arcs.length-1]; };
const poser=async(i,L)=>{ const c=await reunir(L); O.geometries=O.geometries.filter(g=>g.properties.i!==i); O.geometries.push({type:'MultiPolygon',arcs:c.map(p=>p.map(arc)),properties:{i}}); M.rows[i][3]=Math.round(aire(c)); console.log(M.rows[i], c.length,'polygone(s)'); };
const aire=c=>c.reduce((s,p)=>s+p.reduce((t,R,k)=>{ let a=0; for(let q=0;q<R.length-1;q++) a+=(R[q+1][0]-R[q][0])*Math.PI/180*(2+Math.sin(R[q][1]*Math.PI/180)+Math.sin(R[q+1][1]*Math.PI/180)); return t+(k?-1:1)*Math.abs(a)*6371**2/2; },0),0)/1000;   // milliers de km²
const PRIS=[M33,EG,SY], M29=M.rows.push([MAC,-329,-327,0])-1; M.rows[M31][2]=-330;
const partage=M.rows.flatMap((r,i)=>r[1]===-323&&['Macédoine, puis empire d\'Alexandre','Royaume lagide','Satrapie de Laomédon','Régence de Perdiccas','Royaume de Lysimaque','Atropatène'].includes(M.ents[r[0]][0])?[i]:[]); assert.equal(partage.length,6);
await poser(M31,PRIS); await poser(M29,[...PRIS,PE]); await poser(M26,partage);
const A=lire('anc.json'); A[M31]=A[M33]; A[M29]=A[M26]=A[rg(MAC,-323)];   // place du nom
fs.writeFileSync(D+'anc.json',JSON.stringify(A)); fs.writeFileSync(D+'topo.json',JSON.stringify(T)); fs.writeFileSync(D+'meta.json',JSON.stringify(M));
