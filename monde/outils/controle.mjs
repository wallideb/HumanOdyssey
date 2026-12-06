// Contrôle de non-régression (plan vue monde, étape 1) : pour chaque fond de carte des scènes, une grille de points du cadre de la carte
// d'origine ; chaque point doit tomber dans la même entité dans le tracé projeté d'origine et dans le tracé reconverti (lon/lat, quantifié).
// Un écart à moins de TOL pixels d'une frontière d'origine est expliqué par l'arrondi ; tout autre écart est signalé.
// Usage : node monde/outils/controle.mjs europe [pas en px] [tout]   (tout : instantanés de l'exploration libre, topo_tout.json)
import fs from 'fs'; import {geoAzimuthalEqualArea,geoMercator,geoContains,geoArea} from 'd3-geo'; import {feature} from 'topojson-client';
const carte=process.argv[2]||'europe', PAS=+(process.argv[3]||6), TOL=1.5, ROOT=new URL('../..',import.meta.url).pathname;
const D=ROOT+'monde/donnees/'+carte+'/', P=JSON.parse(fs.readFileSync(D+'brut.json')).proj; // projection de la page de la carte (extraire.js)
const pr=P.m?geoMercator().rotate([-P.lon0,0]).scale(P.s).translate(P.t):geoAzimuthalEqualArea().rotate(P.r||P.rot).scale(P.s).translate(P.t);
const SUF=process.argv[4]==='tout'?'_tout':'', ORIG=JSON.parse(fs.readFileSync(D+'projete'+SUF+'.json')), TOPO=JSON.parse(fs.readFileSync(D+'topo'+SUF+'.json'));
const feats=feature(TOPO,TOPO.objects[Object.keys(TOPO.objects)[0]]).features;
for(const f of feats) if(geoArea(f)>2*Math.PI){ const rv=p=>p.map(r=>r.slice().reverse()); const g=f.geometry; g.coordinates=g.type==='Polygon'?rv(g.coordinates):g.coordinates.map(rv); }
const rings=d=>d.split('M').filter(Boolean).map(s=>s.replace(/Z$/,'').split('L').map(q=>q.split(',').map(Number)));
const wind=(pt,R)=>{ let w=0; for(let i=0,j=R.length-1;i<R.length;j=i++){ const [xi,yi]=R[i],[xj,yj]=R[j]; if(yj<=pt[1]){ if(yi>pt[1]&&(xi-xj)*(pt[1]-yj)-(pt[0]-xj)*(yi-yj)>0) w++; } else if(yi<=pt[1]&&(xi-xj)*(pt[1]-yj)-(pt[0]-xj)*(yi-yj)<0) w--; } return w; };
const dseg=(p,a,b)=>{ const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy, t=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l)):0; return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy); };
let tot=0, ecarts=0, expl=0; const det=[];
for(const [snap,ents] of Object.entries(ORIG)){
 const E=Object.entries(ents).map(([n,d])=>({n,R:rings(d)})), N=feats.filter(f=>f.properties.s===snap);
 let ec=0, ex=0, nb=0;
 for(let x=PAS/2;x<1000;x+=PAS) for(let y=PAS/2;y<847;y+=PAS){ const pt=[x,y];
  const a=E.filter(e=>e.R.reduce((w,r)=>w+wind(pt,r),0)!==0).map(e=>e.n).sort().join('|');
  const ll=pr.invert(pt), b=N.filter(f=>geoContains(f,ll)).map(f=>f.properties.n).sort().join('|'); nb++;
  if(a===b) continue;
  const near=E.some(e=>e.R.some(r=>r.some((q,i)=>dseg(pt,r[(i||r.length)-1],q)<TOL))); // segment de fermeture compris (dernier → premier point)
  if(near) ex++; else { ec++; if(det.length<15) det.push(`${snap} (${x},${y}) origine « ${a||'—'} » / reconverti « ${b||'—'} »`); } }
 tot+=nb; ecarts+=ec; expl+=ex; console.log(`${snap.padEnd(7)} ${String(E.length).padStart(3)} entités, ${nb} points : ${ex} écarts au bord d'une frontière (arrondi), ${ec} écarts non expliqués`); }
console.log(`TOTAL ${tot} points, ${expl} écarts expliqués (< ${TOL} px d'une frontière), ${ecarts} non expliqués`); det.forEach(s=>console.log('  '+s));
process.exitCode=ecarts?1:0;
