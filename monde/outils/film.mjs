// Film « avant l'an 1000 » d'un continent pour la vue monde : scènes existantes (brut.json) → plans du moteur des films.
// Aucun texte nouveau : textes, titres, dates, lieux et flèches sont ceux des scènes relues. Seuls sont calculés ici :
//  - les bornes de l'horloge, lues dans la date affichée de chaque scène (« Il y a 46 000 – 35 000 ans », « 264 – 146 av. J.-C. »…) ;
//  - le cadrage (centre et zoom englobant lieux, flèches et entités mises en avant) ;
//  - le parcours de la caméra : elle s'approche de chaque lieu quand la phrase qui le nomme s'affiche.
// Usage : node monde/outils/film.mjs europe  →  monde/donnees/<carte>/film.json
import fs from 'fs'; import {geoCentroid,geoDistance,geoArea,geoInterpolate} from 'd3-geo'; import {feature} from 'topojson-client';
const carte=process.argv[2]||'europe', D=new URL('../donnees/'+carte+'/',import.meta.url).pathname;
const B=JSON.parse(fs.readFileSync(D+'brut.json')), TOPO=JSON.parse(fs.readFileSync(D+'topo.json'));
const feats=feature(TOPO,TOPO.objects[Object.keys(TOPO.objects)[0]]).features;
for(const f of feats) if(geoArea(f)>2*Math.PI){ const rv=p=>p.map(r=>r.slice().reverse()); const g=f.geometry; g.coordinates=g.type==='Polygon'?rv(g.coordinates):g.coordinates.map(rv); }
const FI=new Map(feats.map((f,i)=>[f.properties.s+'|'+f.properties.n,i]));
const ROM={I:1,V:5,X:10,L:50,C:100,M:1000}, rom=s=>[...s].reduce((a,c,i,t)=>ROM[c]<(ROM[t[i+1]]||0)?a-ROM[c]:a+ROM[c],0);
const num=s=>+s.replace(/\s/g,'');
function bornes(d){ let m; const av=/av\. J\.-C\./.test(d);
 if((m=/Il y a[^0-9]*([\d ]+)\s*[–-]\s*([\d ]+)\s*ans/.exec(d))) return [1950-num(m[1]),1950-num(m[2])];         // années avant le présent (1950)
 if((m=/Du ([IVXLC]+)e au ([IVXLC]+)e siècle/.exec(d))){ const a=rom(m[1]),b=rom(m[2]); return av?[-a*100,-(b-1)*100-1]:[(a-1)*100+1,b*100]; }
 if((m=/(\d+)\s*av\. J\.-C\.\s*[–-]\s*(\d+)\s*apr/.exec(d))) return [-num(m[1]),num(m[2])];
 if((m=/(\d[\d ]*?)\s*(?:[–-]|à)\s*(\d[\d ]*)/.exec(d))) return av?[-num(m[1]),-num(m[2])]:[num(m[1]),num(m[2])];
 throw new Error('date illisible : '+d); }
// mots qui désignent un lieu dans le texte : nom sans précision, sinon ses noms propres (≥ 4 lettres)
const sansAcc=t=>t.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
function cles(n){ const base=n.replace(/,\s*\d+$/,''), court=base.split(' (')[0].trim(), par=(base.match(/\(([^)]*)\)/)||[])[1]||'';
 return [court, ...par.replace(/repère\s*:\s*/,'').split(/,\s*/).filter(w=>w&&!/^\d/.test(w)), ...court.split(/[\s'’-]+/).filter(w=>/^\p{Lu}/u.test(w)&&w.length>=4)]; }
function premier(x,n){ const t=sansAcc(x); let best=null; for(const k of cles(n)){ const re=new RegExp('(^|[^a-z])'+sansAcc(k).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![a-z])'); const m=re.exec(t); if(m&&(best==null||m.index<best[0])) best=[m.index+m[1].length,x.substr(m.index+m[1].length,k.length)]; } return best; }
const anchor=f=>{ const g=f.geometry, P=g.type==='Polygon'?[g.coordinates]:g.coordinates; let b=null,ba=-1; for(const p of P){ const a=geoArea({type:'Polygon',coordinates:p}); if(a>ba){ba=a;b=p;} } return geoCentroid({type:'Polygon',coordinates:b}); };
const scenes=B.scenes.map((S,i)=>{
 const [y0,y1]=bornes(S.d);
 const ents=S.ents.map(e=>{ const fi=FI.get(S.snap+'|'+e.raw); if(fi==null) throw new Error('tracé absent '+S.snap+' '+e.raw); return [fi,e.nom,e.desc,e.col,e.hl?1:0,e.ppl?1:0,Math.round(e.a/1000)]; });
 const notes=new Map((B.notes&&B.notes[i]||[]).map(([n,t])=>[n,t]));
 const pins=S.pins.map(([n,lo,la])=>{ const m=premier(S.x,n); return [n,lo,la,m?m[1]:null,notes.get(n)||'']; });
 // entités mises en avant : retenues si elles sont à moins de 2 500 km des lieux et des flèches (un empire lointain, comme le califat
 // abbasside de la scène d'Al-Andalus, éloignait la caméra au point de rendre la scène illisible)
 const lieux=[...S.pins.map(p=>[p[1],p[2]]), ...S.ar.flatMap(a=>a[1])], c0=lieux.length?geoCentroid({type:'MultiPoint',coordinates:lieux}):null;
 const pts=[...lieux, ...S.ents.filter(e=>e.hl).map(e=>anchor(feats[FI.get(S.snap+'|'+e.raw)])).filter(a=>!c0||geoDistance(a,c0)<.4)];
 const c=pts.length?geoCentroid({type:'MultiPoint',coordinates:pts}):[15,50], th=pts.length?Math.max(...pts.map(p=>geoDistance(c,p))):.5;
 const z=+Math.min(3.4,Math.max(1.15,.85/Math.sin(th+.06))).toFixed(2);
 // caméra : point de départ = cadrage de la scène ; puis vers chaque lieu (à 40 %) dans l'ordre où le texte le nomme, si le lieu est à plus de 3°
 const cites=pins.map(p=>({p,at:(premier(S.x,p[0])||[1e9])[0]})).filter(q=>q.at<1e9).sort((a,b)=>a.at-b.at);
 const path=[[+c[0].toFixed(2),+c[1].toFixed(2)]]; let last=c;
 for(const {p} of cites){ const q=geoInterpolate(c,[p[1],p[2]])(.4); if(geoDistance(q,last)<.05) continue; path.push([+q[0].toFixed(2),+q[1].toFixed(2),p[3]]); last=q; }
 return {d:S.d,t:S.t,x:S.x,y0,y1,cam:path.length>1?{path,z}:[path[0][0],path[0][1],z],ents,ar:S.ar,pins,src:S.src,blank:S.blank,snap:S.snap}; });
fs.writeFileSync(D+'film.json',JSON.stringify({carte,arrow:B.arrow,scenes}));
scenes.forEach((s,i)=>console.log(i,s.y0,s.y1,JSON.stringify(s.cam),s.pins.map(p=>p[3]).join(' | ')));
