// Exploration libre : partage de la Terre entre les six cartes (« cœur » de chaque carte, docs/PLAN-VUE-MONDE.md 4.2).
// Les cartes se recouvrent (Méditerranée, Proche-Orient, Caraïbes, Insulinde) ; chaque point du globe appartient à une seule carte, dont
// les tracés y sont gardés. Frontières en mer ou sur les limites usuelles des continents : Oural et Caucase, Bosphore et mer Égée,
// Méditerranée, mer Rouge et Sinaï, isthme de Panama, mers de Timor et d'Arafura, Pacifique.
// Usage : node monde/outils/coeurs.mjs [cartes…] → monde/donnees/<carte>/exploration.json : tracés de tous les instantanés (tout_ll.json,
// extraire.js) découpés au cœur de la carte (topo : un objet topojson par instantané, propriété n = rang dans snaps), avec
// les états de etats.json (snaps, col, nom, y0, y1), cl : couleur de chaque nom affiché (la même d'une carte à l'autre), al : ALIAS. Il faut les six etats.json.
import fs from 'fs';
const D=new URL('../donnees/',import.meta.url).pathname;
// limite nord de l'Afrique en Méditerranée, par tranche de longitude (côtes : Ceuta 35,9° / Tarifa 36,0° ; Algérie ≤ 37,4° ; Malte,
// Lampedusa et la Crète au nord ; delta du Nil ≤ 31,6°)
const nordAfrique=lon=>lon<-1?36:lon<1.5?36.5:lon<12?37.6:lon<30?34.5:lon<32.5?31.7:-90;
// limite Europe-Asie : à l'ouest de la crête de l'Oural, puis du fleuve Oural (Orsk 51,2° N) à la Volga et à la Caspienne. Elle reste
// en deçà du bord de la carte Europe (vers 59,3 à 62° E au nord de 50° N, 49° E plus au sud), sinon des éclats vides apparaissent.
// Avant : le méridien 60° E, qui coupait la Russie et le khanat kazakh en ligne droite.
const oural=lat=>lat>=64?61:lat>=51.2?58.5:48.5;
export function coeur(lon,lat){
 lon=((lon+180)%360+360)%360-180;
 if(lat<25&&(lon>=130||lon<=-115||(lon<=-105&&lat<-10)||(lon>=110&&lat<-11))) return 'oceanie';   // Pacifique, Nouvelle-Guinée, Australie
 if(lon<-30||(lat>=67&&lon<-10)) return lat>=13||(lon<-77.5&&lat>=7)||(lon>-64&&lat>=11.9)?'amnord':'amsud'; // Groenland compris
 // Afrique : à l'ouest de la mer Rouge (Suez 32,5° N 30° → Bab-el-Mandeb 43,4° N 12,6°), au sud de la Méditerranée ; océan Indien ouest
 if(lat<12.6?lon<60:lat<30?lon<32.5+(30-lat)*10.9/17.4:lat<nordAfrique(lon)) return 'afrique';
 if(lon<26||(lon<35&&lat>=34.5)||(lon<45&&lat>=36.7)||(lon<50&&lat>=38.5)||(lat>=47&&lon<oural(lat))) return 'europe';
 return 'asie';
}
// vérification sur des lieux connus
const T={europe:[[2.35,48.85],[49.1,55.8],[50.1,53.2],[56.2,58],[28.98,41.01],[14.5,35.9],[-2.4,36.8],[24.8,35.2],[33.4,35.1],[-5.6,36.01],[44.8,41.7],[55,73]],
 afrique:[[31.2,30.0],[10.2,36.8],[-5.3,35.9],[47.5,-19],[43.1,11.6],[36.8,-1.3]],
 asie:[[77.2,28.6],[61.4,55.2],[60.6,56.8],[53,48],[57,50.3],[35.2,31.8],[45,12.8],[51.4,35.7],[124.5,-9.5],[139.7,35.7],[121,14.6]],
 amnord:[[-99.1,19.4],[-79.5,9],[-76.8,18],[-61.7,12.1],[-20,70],[-150,61]],
 amsud:[[-77,-12],[-74,4.6],[-66.9,10.5],[-61.5,10.7],[-90.4,-0.7]],
 oceanie:[[151.2,-33.9],[-157.8,21.3],[-109.4,-27.1],[147.2,-9.4],[174.8,-36.8],[178.4,-18.1],[-171.8,-13.8]]};
for(const [c,L] of Object.entries(T)) for(const p of L) if(coeur(...p)!==c) throw new Error(`coeur(${p}) = ${coeur(...p)}, attendu ${c}`);
if(process.argv[1]&&process.argv[1].endsWith('coeurs.mjs')){
 const {default:ms}=await import('mapshaper'), H=.25, run=async(cmd,ent)=>JSON.parse((await ms.applyCommands(cmd,ent))['o.json']);
 const cartes=process.argv.slice(2).length?process.argv.slice(2):Object.keys(T), ET={}, coul={};
 // une même entité (même nom) a la même couleur sur tout le globe : celle de la première carte qui la nomme (ordre de T)
 for(const c of Object.keys(T)){ ET[c]=JSON.parse(fs.readFileSync(D+c+'/etats.json')); for(const [id,n] of Object.entries(ET[c].nom)) coul[n.toLowerCase()]||=ET[c].col[id]; }
 // une même entité nommée autrement d'une carte à l'autre (paires relevées le long des lignes de partage) : [nom, nom commun, de, à]
 const ALIAS=[['Russie (tsarat)','Tsarat de Russie'],['Moscovie','Grand-duché de Moscou'],['Aq Qoyunlu (Moutons blancs)','Aq Qoyunlu'],['Russie','URSS',1922,1991],
  // mêmes entités que les résumés à l'an 1000, sous le nom juste à la date (utilisateur, 10 décembre 2026)
  ['Ghana','Empire du Ghana',null,1600],["Manden (avant l'empire)",'Royaumes du Manden'],['Byzance','Empire byzantin',null,1454],['Sames','Sâmes'],
  ['Xia occidentaux','Tangoutes (Xia)',null,1038],['Đại Việt','Đại Cồ Việt',null,1054],['Kahuripan','Mataram (Medang)',null,1019],['Cordoue','Califat de Cordoue',null,1031],
  ['Bulgarie','Premier Empire bulgare',null,1018],['Islande','État libre islandais',null,1262],['Géorgie','Royaumes géorgiens',null,1008],['France','Royaume de France',null,1792]];
 const lib=(E,r)=>r[3]||E.nom[r[1]]||r[1], cl={};
 for(const c of Object.keys(T)) for(const S of Object.values(ET[c].snaps)) for(const f of S){ const o=[];
  for(let i=0;i<f.e.length;i++){ const r=f.e[i], fin=i+1<f.e.length?f.e[i+1][0]:1e4, A=r[1]&&ALIAS.find(x=>x[0]===lib(ET[c],r)&&r[0]<(x[3]??1e4)&&fin>(x[2]??-1e4));
   if(!A){ o.push(r); continue; } const a=Math.max(r[0],A[2]??-1e4), b=Math.min(fin,A[3]??1e4);   // la part de la période renommée
   if(r[0]<a) o.push(r); o.push([a,r[1],r[2],A[1],r[4]]); if(b<fin) o.push([b,...r.slice(1)]); } f.e=o; }
 for(const c of Object.keys(T)){ const E=ET[c]; for(const S of Object.values(E.snaps)) for(const f of S) for(const r of f.e) if(r[1]) cl[lib(E,r).toLowerCase()]||=coul[(E.nom[r[1]]||'').toLowerCase()]||E.col[r[1]]; }
 const CR={};   // les six cœurs : le tracé d'une carte comble le vide d'une autre
 for(const c of Object.keys(T)){ const P=JSON.parse(fs.readFileSync(D+c+'/brut.json')).proj, lc=P.m?P.lon0:-(P.r||P.rot)[0], bandes=[];
  for(let lat=-90;lat<90;lat+=H){ let a=null;
   for(let lon=lc-180;lon<=lc+180;lon+=H){ const ici=lon<lc+180&&coeur(lon+H/2,lat+H/2)===c;
    if(ici&&a==null) a=lon; else if(!ici&&a!=null){ bandes.push({type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[[[a,lat],[lon,lat],[lon,lat+H],[a,lat+H],[a,lat]]]}}); a=null; } } }
  // cœur d'un seul tenant ; sommets alignés retirés, parallèles redécoupés tous les 1° (le globe trace un côté en arc de grand cercle)
  const cr=await run('-i b.json -dissolve -o o.json format=geojson geojson-type=FeatureCollection',{'b.json':{type:'FeatureCollection',features:bandes}});
  for(const f of cr.features) f.geometry.coordinates=(f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates).map(P=>P.map(r=>{
   const o=[]; r=r.slice(0,-1);
   r.forEach((q,i)=>{ const p=r[(i||r.length)-1], n=r[(i+1)%r.length]; if((p[0]===q[0]&&q[0]===n[0])||(p[1]===q[1]&&q[1]===n[1])) return;
    const l=o.length?o[o.length-1]:null; if(l&&l[1]===q[1]) for(let k=1,m=Math.ceil(Math.abs(q[0]-l[0]));k<m;k++) o.push([l[0]+(q[0]-l[0])*k/m,q[1]]); o.push(q); });
   const l=o[o.length-1], q=o[0]; if(l[1]===q[1]) for(let k=1,m=Math.ceil(Math.abs(q[0]-l[0]));k<m;k++) o.push([l[0]+(q[0]-l[0])*k/m,q[1]]);
   return [...o,o[0]]; })), f.geometry.type='MultiPolygon'; CR[c]=cr; }
 // tracés sur le globe (demande de l'utilisateur, 7 décembre 2026 : projeter sur le globe, non plus par région) : chaque carte a été
 // découpée à son cadre (masque des terres de sa région, out/geo.json) ; hors de ce cadre, un État reprend le tracé mondial
 // historical-basemaps de la même année (avant : la Russie de la carte Asie s'arrêtait à 180°, sans la Tchoukotka). Dans le cadre, le
 // tracé de la carte, avec ses corrections, reste seul. Tracés mondiaux téléchargés une fois dans monde/.cache/hb/.
 const R0=new URL('../../',import.meta.url).pathname, HB=R0+'monde/.cache/hb/', {execSync}=await import('child_process'), d3=await import('d3-geo');
 const {BASE:BSUD}=await import(R0+'amsud/overrides.mjs'), WM={}, TL={}, FC=F=>({type:'FeatureCollection',features:F});
 const monde=y=>{ if(y in WM) return WM[y]; const f=HB+'world_'+y+'.geojson';
  if(!fs.existsSync(f)) try{ fs.mkdirSync(HB,{recursive:true}); execSync(`curl -sSf -m 120 -o ${f} https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_${y}.geojson`,{stdio:"ignore"}); }catch(e){ return WM[y]=null; }
  return WM[y]=JSON.parse(fs.readFileSync(f)); };
 const ctr=g=>d3.geoCentroid({type:'MultiPoint',coordinates:(g.type==='Polygon'?[g.coordinates]:g.coordinates).flat(2)});
 // morceaux du tracé mondial (états nommés dans noms) hors du cadre d'une carte, éclats côtiers écartés : [[NAME, Polygon]…]
 const horsCadre=async(W,noms,cadre)=>{ const w=FC(W.features.filter(f=>f.geometry&&noms.has(f.properties.NAME)).map(f=>({type:'Feature',properties:{NAME:f.properties.NAME},geometry:f.geometry}))); if(!w.features.length) return [];
  const h=await run('-i w.json k.json combine-files -simplify target=w 20% keep-shapes -erase target=w k -explode target=w -o target=w o.json format=geojson geojson-type=FeatureCollection',{'w.json':w,'k.json':cadre}), o=[];
  for(const f of (h.features||[]).filter(f=>f.geometry&&f.geometry.type==='Polygon')){ const g={type:'Polygon',coordinates:f.geometry.coordinates}; let A=d3.geoArea(g); if(A>2*Math.PI){ g.coordinates=g.coordinates.map(r=>r.slice().reverse()); A=d3.geoArea(g); }
   const L=d3.geoLength({type:'LineString',coordinates:g.coordinates[0]}), km=A*6371*6371, q=4*Math.PI*A/(L*L);
   if(km<20000&&(q<.3||km<500)) continue;   // éclats le long des côtes (la côte du masque, repassée en lon/lat, ne suit pas exactement celle du tracé mondial)
   o.push([f.properties.NAME,g,f.geometry]); } return o; };
 for(const c of Object.keys(T)){ TL[c]=JSON.parse(fs.readFileSync(D+c+'/tout_ll.json'));
  const P=JSON.parse(fs.readFileSync(D+c+'/brut.json')).proj, lc=P.m?P.lon0:-(P.r||P.rot)[0];
  const pr=P.m?d3.geoMercator().rotate([-P.lon0,0]).scale(P.s).translate(P.t):d3.geoAzimuthalEqualArea().rotate(P.r||P.rot).scale(P.s).translate(P.t);
  const inv=q=>{ const r=pr.invert(q); if(r[0]-lc<-180) r[0]+=360; else if(r[0]-lc>=180) r[0]-=360; return r; };   // comme monde/outils/extraire.js
  const cadre=FC(JSON.parse(fs.readFileSync(R0+({afrique:'src'}[c]||c)+'/out/geo.json')).mask.split('M').filter(Boolean).map(t=>t.replace(/Z/g,'').split('L').map(q=>inv(q.split(',').map(Number)))).filter(r=>r.length>2)
   .map(r=>{ r.push(r[0]); if(d3.geoArea({type:'Polygon',coordinates:[r]})<2*Math.PI) r.reverse(); return {type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[r]}}; }));   // sens des anneaux attendu par mapshaper
  const cen={}; for(const f of TL[c].features) (cen[f.properties.s]||={})[f.properties.n]||=ctr(f.geometry);
  let nb=0;
  for(const [s,E] of Object.entries(ET[c].snaps)){ const y=String(c==='amsud'&&BSUD[s]||s).replace(/^s/,''), W=/^\d+$/.test(y)&&monde(y); if(!W) continue;
   for(const [NAME,g,geo] of await horsCadre(W,new Set(E.map(x=>x.n)),cadre)){
    const I=E.map((x,i)=>x.n===NAME?i:-1).filter(i=>i>=0), p=ctr(g), n=I.length<2?I[0]:I.reduce((a,i)=>cen[s]?.[i]&&(!cen[s]?.[a]||d3.geoDistance(p,cen[s][i])<d3.geoDistance(p,cen[s][a]))?i:a);   // même nom deux fois : le plus proche
    TL[c].features.push({type:'Feature',properties:{s,n:String(n)},geometry:geo}); nb++; } }
  // résumé avant l'an 1000 : même règle pour ses tracés, découpés hors de ceux de la carte (geo_ll.json, un tracé par instantané et par nom du fond ; « 1 » = fond bc1)
  // → topo_globe.json (mêmes tracés, dans le même ordre : les scènes de film.json les désignent par leur rang)
  const G=JSON.parse(fs.readFileSync(D+c+'/geo_ll.json')); let nr=0;
  for(const s of new Set(G.features.map(f=>f.properties.s))){ const W=/^(bc)?\d+$/.test(s)&&monde(s==='1'?'bc1':s); if(!W) continue;
   const F=G.features.filter(f=>f.properties.s===s&&f.geometry);
   // hors des tracés de la carte pour cet instantané (pas seulement hors du masque : celui de l'Europe garde les terres voisines, sans territoires)
   for(const [NAME,g] of await horsCadre(W,new Set(F.map(f=>f.properties.n)),FC(F.map(f=>({type:'Feature',properties:{},geometry:f.geometry}))))){ const f=F.find(f=>f.properties.n===NAME); if(!f) continue;
    if(f.geometry.type==='Polygon') f.geometry={type:'MultiPolygon',coordinates:[f.geometry.coordinates]};
    if(d3.geoArea({type:'Polygon',coordinates:f.geometry.coordinates[0]})>2*Math.PI!==d3.geoArea(g)>2*Math.PI) g.coordinates=g.coordinates.map(r=>r.slice().reverse());   // sens des anneaux du tracé de la carte
    f.geometry.coordinates.push(g.coordinates); nr++; } }
  const tg=await ms.applyCommands('-i g.json -o t.json format=topojson quantization=30000',{'g.json':G}); fs.writeFileSync(D+c+'/topo_globe.json',tg['t.json']);
  console.log(c,nb,'morceaux repris du tracé mondial hors du cadre de la carte ;',nr,'pour le résumé'); }
 // tracés qui portent au moins un État (un tracé sans État ne couvre rien) ; années de chaque instantané [clé, début, fin]
 const PAR={}, SY={}, GAP={};
 for(const c of Object.keys(T)){ PAR[c]={}; for(const f of TL[c].features) if(ET[c].snaps[f.properties.s][+f.properties.n].e.some(r=>r[1])) (PAR[c][f.properties.s]||=[]).push(f);
  const o=Object.keys(ET[c].snaps).map(s=>[s,Math.min(...ET[c].snaps[s].map(x=>x.e[0][0]))]).sort((a,b)=>a[1]-b[1]); SY[c]=o.map(([s,a],i)=>[s,a,i+1<o.length?o[i+1][1]:1e4]); }
 // vide d'une carte dans son cœur, pour un instantané : là où elle ne trace aucun État
 const vide=async(o,s)=>GAP[o+'|'+s]||=(PAR[o][s]||[]).length?await run('-i k.json s.json combine-files -erase target=k s -o target=k o.json format=geojson geojson-type=FeatureCollection',{'k.json':CR[o],'s.json':FC(PAR[o][s])}):CR[o];
 for(const c of cartes){ const cr=CR[c];
  // découpe instantané par instantané (ensemble, mapshaper ajoute aux tracés les croisements d'un instantané à l'autre)
  const T0=TL[c], par={}, ent={};
  for(const f of T0.features) (par[f.properties.s]||=[]).push(f);
  for(const [k,F] of Object.entries(par)){ const r=await run('-i s.json k.json combine-files -clip target=s k -o target=s o.json format=geojson',{'s.json':{type:'FeatureCollection',features:F},'k.json':cr});
   ent[k+'.json']={type:'FeatureCollection',features:r.features.filter(f=>f.geometry).map(f=>({type:'Feature',properties:{n:+f.properties.n},geometry:f.geometry}))};
   // zones sur le globe : hors de son cœur, un tracé est gardé là où la carte du lieu ne trace rien pendant la même période
   // (objet « instantané@carte@instantané de cette carte ») ; shortcut: deux cartes peuvent combler le même vide, à départager si cela se voit
   const cov=PAR[c][k]||[]; if(!cov.length) continue; const [,a,b]=SY[c].find(x=>x[0]===k);
   const hors=await run('-i s.json k.json combine-files -erase target=s k -o target=s o.json format=geojson geojson-type=FeatureCollection',{'s.json':FC(cov),'k.json':cr}); if(!(hors.features||[]).some(f=>f.geometry)) continue;
   for(const o of Object.keys(T)) if(o!==c) for(const [so,ao,bo] of SY[o]){ if(ao>=b||bo<=a) continue;
    const g=await run('-i s.json k.json combine-files -clip target=s k -explode target=s -filter-slivers target=s min-area=3e8 -o target=s o.json format=geojson geojson-type=FeatureCollection',{'s.json':hors,'k.json':await vide(o,so)}), F2=(g.features||[]).filter(f=>f.geometry);
    if(F2.length) ent[k+'@'+o+'@'+so+'.json']=FC(F2.map(f=>({type:'Feature',properties:{n:+f.properties.n},geometry:f.geometry}))); } }
  const out=await ms.applyCommands(`-i ${Object.keys(ent).join(' ')} combine-files -o format=topojson quantization=30000 o.json`,ent);
  for(const id in ET[c].col) ET[c].col[id]=coul[(ET[c].nom[id]||'').toLowerCase()]||ET[c].col[id];
  ET[c].al=ALIAS; ET[c].cl={}; for(const S of Object.values(ET[c].snaps)) for(const f of S) for(const r of f.e) if(r[1]) ET[c].cl[lib(ET[c],r)]=cl[lib(ET[c],r).toLowerCase()];
  for(const A of ALIAS) ET[c].cl[A[1]]||=cl[A[1].toLowerCase()];   // puissance nommée par son nom commun (voir le moteur)
  fs.writeFileSync(D+c+'/exploration.json',JSON.stringify({...ET[c],topo:JSON.parse(out['o.json'])}));
  console.log(c,Object.values(ent).reduce((a,x)=>a+x.features.length,0),'tracés,',Math.round(fs.statSync(D+c+'/exploration.json').size/1024),'Ko'); } }
