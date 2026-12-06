// Extrait le film « avant l'an 1000 » d'une carte tel que la page de la carte l'affiche (noms, corrections, légendes, couleurs),
// puis reconvertit ses tracés projetés en longitude/latitude.  Usage : node monde/outils/extraire.js europe
// Sortie : monde/donnees/<carte>/brut.json (scènes + entités) et geo_ll.json (GeoJSON, une entité par fond et par nom).
const ROOT=require('path').resolve(__dirname,'../..'), fs=require('fs');
const {chromium}=require('playwright');
const carte=process.argv[2]||'europe', CFG=JSON.parse(fs.readFileSync(ROOT+'/moteur/cartes/'+carte+'.json'));
const page=ROOT+'/'+CFG.dossier+'/'+CFG.sortie, OUT=ROOT+'/monde/donnees/'+carte; fs.mkdirSync(OUT,{recursive:true});
(async()=>{
 const b=await chromium.launch(), p=await b.newPage();
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
 await p.route(/cdn\.jsdelivr\.net\/npm\//,r=>{const m=r.request().url().match(/npm\/([a-z0-9-]+)@[^/]+\/(.*)$/);r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(ROOT+'/node_modules/'+m[1]+'/'+m[2])})});
 await p.route(/wikimedia\.org/,r=>r.abort());
 // le moteur des cartes est enfermé dans une fonction : on expose ses fonctions de nommage le temps de l'extraction (copie temporaire)
 const os=require('os'), tmp=fs.mkdtempSync(os.tmpdir()+'/monde-'), html=fs.readFileSync(page,'utf8').replace(/(\nfunction iname\(n,snap\)\{[^\n]*\n)/,'$1window.__ix={ifixS,idescS,iname,hash,PAL,PROJ,ROT:CFG.ROT};\n');
 if(!html.includes('window.__ix')) throw new Error('point d\'injection introuvable'); fs.writeFileSync(tmp+'/p.html',html);
 await p.goto('file://'+tmp+'/p.html'); await p.waitForTimeout(1500);
 const D=await p.evaluate(()=>{ const {ifixS,idescS,iname,hash,PAL,PROJ,ROT}=window.__ix;
  const snaps={}, scenes=SCENES.map((S,i)=>{
   const fix=ifixS(S), feats=((S.blank&&CFG.introBlankEmpty)||S.vide)?[]:(G3[S.snap]||[]);
   const ents=[]; for(const f of feats){ const n=f.n in fix?fix[f.n]:iname(f.n,S.snap); if(!n) continue;
    ents.push({raw:f.n,nom:n,desc:idescS(S,f.n)||"",ppl:PEOPLES.includes(f.n),hl:S.hl.includes(f.n),col:PAL[hash(f.n)%PAL.length],a:f.a});
    (snaps[S.snap]=snaps[S.snap]||{})[f.n]=f.d; }
   const plus=(typeof INTRO_PLUS!=="undefined"&&INTRO_PLUS[i])||[];
   const pins=S.pins.concat(plus.filter(q=>!S.pins.some(p=>p[0]===q[0])));
   return {d:S.d,t:S.t,x:S.x,snap:S.snap,blank:!!S.blank,ar:S.ar,pins,hl:S.hl,src:S.src,k:S.k||null,ents}; });
  return {scenes,snaps,arrow:ARROW,notes:typeof INOTES!=="undefined"?INOTES:null,proj:{...PROJ,rot:ROT}}; });
 await b.close();
 // reconversion : projection de la page (azimutale équivalente tournée, ou Mercator centré pour l'Océanie), inversée point par point
 const d3=await import('d3-geo'), P=D.proj; // gardée dans brut.json pour le contrôle par points
 const pr=P.m?d3.geoMercator().rotate([-P.lon0,0]).scale(P.s).translate(P.t):d3.geoAzimuthalEqualArea().rotate(P.r||P.rot).scale(P.s).translate(P.t);
 // longitudes continues autour du centre de la carte (182° plutôt que −178°) : un tracé qui franchit l'antiméridien (Fidji, Salomon)
 // reste d'un seul tenant pour mapshaper, qui calcule à plat ; le globe (d3, sphérique) lit 182° comme −178°
 const lc=P.m?P.lon0:-(P.r||P.rot)[0], inv=q=>{ const r=pr.invert(q); if(r[0]-lc<-180) r[0]+=360; else if(r[0]-lc>=180) r[0]-=360; return r; };
 const rings=d=>d.split('M').filter(Boolean).map(s=>s.replace(/Z$/,'').split('L').map(q=>q.split(',').map(Number)));
 const inside=(pt,R)=>{ let c=false; for(let i=0,j=R.length-1;i<R.length;j=i++){ const [xi,yi]=R[i],[xj,yj]=R[j]; if((yi>pt[1])!==(yj>pt[1])&&pt[0]<(xj-xi)*(pt[1]-yi)/(yj-yi)+xi) c=!c; } return c; };
 // segments longs densifiés (au-delà de 16 px, un point tous les 8 px) : droits dans le plan d'origine, ils deviendraient des arcs sur la sphère
 const dense=r=>{ const o=[r[0]]; for(let i=1;i<r.length;i++){ const a=r[i-1],b=r[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),k=L>16?Math.ceil(L/8):1; for(let j=1;j<=k;j++) o.push([a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k]); } return o; };
 const close=r=>{ const a=r[0],z=r[r.length-1]; return (a[0]===z[0]&&a[1]===z[1])?r:r.concat([a]); };
 const small=r=>d3.geoArea({type:'Polygon',coordinates:[r]})>2*Math.PI?r.slice().reverse():r; // anneau extérieur : sens d3 (aire < hémisphère)
 const feats=[];
 for(const [snap,ents] of Object.entries(D.snaps)) for(const [n,d] of Object.entries(ents)){
  const Rp=rings(d).filter(r=>r.length>=3);
  // règle non nulle du SVG des cartes : un trou est un anneau d'orientation opposée à celle de l'anneau le plus grand, contenu dans un
  // autre (la parité d'imbrication prenait pour un trou l'une des deux moitiés adjacentes de la Nouvelle-Guinée)
  const sa=r=>r.reduce((s,q,k)=>{ const w=r[(k+1)%r.length]; return s+q[0]*w[1]-w[0]*q[1]; },0), A=Rp.map(sa), sg0=Math.sign(A.reduce((m,a)=>Math.abs(a)>Math.abs(m)?a:m,0));
  const depth=Rp.map((r,i)=>Math.sign(A[i])!==sg0&&Rp.some((o,j)=>j!==i&&Math.sign(A[j])===sg0&&inside(r[0],o))?1:0);
  const polys=[], idx=new Map();
  Rp.forEach((r,i)=>{ if(depth[i]%2===0){ idx.set(i,polys.length); polys.push([small(close(dense(close(r)).map(inv)))]); } });
  Rp.forEach((r,i)=>{ if(depth[i]%2===1){ let best=-1,ba=Infinity; Rp.forEach((o,j)=>{ if(depth[j]%2===0&&inside(r[0],o)){ const a=Math.abs(o.reduce((s,q,k)=>{ const w=o[(k+1)%o.length]; return s+q[0]*w[1]-w[0]*q[1]; },0)); if(a<ba){ba=a;best=j;} } });
   if(best>=0) polys[idx.get(best)].push(small(close(dense(close(r)).map(inv))).slice().reverse()); } });
  feats.push({type:'Feature',properties:{s:snap,n},geometry:polys.length===1?{type:'Polygon',coordinates:polys[0]}:{type:'MultiPolygon',coordinates:polys}}); }
 fs.writeFileSync(OUT+'/geo_ll.json',JSON.stringify({type:'FeatureCollection',features:feats}));
 fs.writeFileSync(OUT+'/projete.json',JSON.stringify(D.snaps)); // tracés d'origine, pour le contrôle de non-régression
 delete D.snaps; fs.writeFileSync(OUT+'/brut.json',JSON.stringify(D,null,1));
 console.log(D.scenes.length,'scènes,',feats.length,'tracés');
})();
