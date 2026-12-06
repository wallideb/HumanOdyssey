// Vue monde, données après l'an 1000 : une seule liste d'événements sur le globe et le temps, quelle que soit la carte d'origine.
// Usage : node monde/outils/fusion.mjs   (après node monde/outils/evenements.js <carte> pour les six cartes)
// Sortie : monde/donnees/monde/evenements.json et monde/donnees/monde/liens.md (rapport).
// Les cartes sont rangées par continent parce que leurs fiches l'étaient ; ici, un événement est un point (lon, lat) à une date.
// Un même fait raconté par deux cartes (conférence de Berlin, traité de Tordesillas…) devient un seul événement qui garde chaque version
// (« versions ») : rien n'est choisi ni réécrit ici ; les écarts de date ou de lieu entre versions sont listés dans le rapport.
import fs from 'fs'; import {geoDistance} from 'd3-geo';
const D=new URL('../donnees/',import.meta.url).pathname, CARTES=['europe','asie','afrique','amnord','amsud','oceanie'];
const sansAcc=t=>t.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const VIDES=new Set('le la les de des du d l un une et en a au aux sur dans par pour avec sous entre vers est sont son sa ses leur leurs qui que premier premiere fin debut'.split(' '));
const mots=t=>new Set(sansAcc(t).replace(/[^a-z0-9]+/g,' ').split(' ').filter(w=>w.length>2&&!VIDES.has(w)));
const jac=(a,b)=>{ let n=0; for(const w of a) if(b.has(w)) n++; return n/(a.size+b.size-n||1); };
// mots trop généraux pour lier deux faits à eux seuls (« Traité de Ganghwa » n'est pas « Traité no 6 », Verdun n'est pas Vimy)
const GEN=new Set('bataille traite guerre prise siege fondation conference revolution royaume empire debut chute mort roi reine independance accords accord paix crise grande nouvelle nouveau'.split(' '));
const propre=(a,b)=>[...a].some(w=>b.has(w)&&!GEN.has(w));
const KM=6371;
const E=[]; for(const c of CARTES){ const L=JSON.parse(fs.readFileSync(D+c+'/evenements.json')); L.forEach((e,i)=>E.push({...e,carte:c,k:c+':'+i,m:mots(e.t)})); }
// même fait : années à un an près, et titres proches (ou lieux proches avec des titres qui se recoupent)
// liens vérifiés (monde/donnees/monde/liens.json) : « même fait », « partie de », rapprochements refusés ; une clé absente arrête tout
const LI=JSON.parse(fs.readFileSync(D+'monde/liens.json')), cle=e=>e.carte+'|'+e.y+'|'+e.t, IX=new Map(E.map((e,i)=>[cle(e),i]));
const ix=k=>{ if(!IX.has(k)) throw new Error('liens.json : événement introuvable '+k); return IX.get(k); };
const NON=new Set(LI.distinct.map(([a,b])=>[ix(a),ix(b)].sort((x,y)=>x-y).join('|')));
const parent=E.map((_,i)=>i), f=i=>parent[i]===i?i:(parent[i]=f(parent[i]));
for(let i=0;i<E.length;i++) for(let j=i+1;j<E.length;j++){ const a=E[i], b=E[j]; if(a.carte===b.carte||Math.abs(a.y-b.y)>1||NON.has(i+'|'+j)) continue;
 const s=jac(a.m,b.m), d=geoDistance(a.ll,b.ll)*KM; if(propre(a.m,b.m)&&(s>=.5||(s>=.25&&d<600))){ parent[f(i)]=f(j); } }
for(const [a,b] of LI.meme) parent[f(ix(a))]=f(ix(b));
const G=new Map(); E.forEach((e,i)=>{ const r=f(i); if(!G.has(r)) G.set(r,[]); G.get(r).push(e); });
const slug=t=>sansAcc(t).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);
const ids=new Set(), out=[], rap=[];
for(const g of G.values()){ g.sort((a,b)=>CARTES.indexOf(a.carte)-CARTES.indexOf(b.carte)); const a=g[0];
 let id=a.y+'-'+slug(a.t); while(ids.has(id)) id+='-'; ids.add(id);
 const versions=g.map(({m,k,...e})=>e);
 out.push({id,y:a.y,ll:a.ll,cartes:[...new Set(g.map(e=>e.carte))],versions});
 if(g.length>1){ const dy=Math.max(...g.map(e=>e.y))-Math.min(...g.map(e=>e.y)), dd=Math.max(...g.flatMap(e=>g.map(o=>geoDistance(e.ll,o.ll)*KM)));
  rap.push({id,dy,dd:Math.round(dd),lignes:g.map(e=>`${e.carte} · ${e.y}${e.fin?'–'+e.fin:''} · ${e.t} · (${e.ll.map(v=>v.toFixed(1)).join(', ')})${e.major?' · Essentiel':''}`)}); } }
// « partie de » : l'épisode pointe vers l'ensemble, l'ensemble liste ses épisodes (identifiants du globe)
const idOf=new Map(); for(const o of out) for(const v of o.versions) idOf.set(v.carte+'|'+v.y+'|'+v.t,o);
for(const [a,b] of LI.partie){ ix(a); ix(b); const p=idOf.get(a), t=idOf.get(b); (p.dans=p.dans||[]).push(t.id); (t.episodes=t.episodes||[]).push(p.id); }
// « suite » : le même récit continue sur une autre carte (Vasco de Gama : Malindi puis Calicut) ; de quoi enchaîner une visite d'un continent à l'autre
for(const [a,b] of LI.suite||[]){ ix(a); ix(b); const p=idOf.get(a), t=idOf.get(b); if(p===t) throw new Error('liens.json : suite dans un même événement '+a); (p.puis=p.puis||[]).push(t.id); (t.avant=t.avant||[]).push(p.id); }
out.sort((a,b)=>a.y-b.y||a.id.localeCompare(b.id));
fs.mkdirSync(D+'monde',{recursive:true});
fs.writeFileSync(D+'monde/evenements.json',JSON.stringify(out).replace(/\},\{"id"/g,'},\n{"id"'));
rap.sort((a,b)=>(b.dy>0)-(a.dy>0)||b.dd-a.dd);
const md=['# Événements racontés par plusieurs cartes (produit par monde/outils/fusion.mjs)','',
 `${E.length} événements des six cartes → ${out.length} événements sur le globe ; ${rap.length} sont racontés par plusieurs cartes.`,
 `Écarts à relire : ${rap.filter(r=>r.dy>0).length} de date, ${rap.filter(r=>r.dd>300).length} de lieu (plus de 300 km). Liens « partie de » : ${LI.partie.length}, « suite » : ${(LI.suite||[]).length}.`,
 'Un écart de lieu est souvent voulu : chaque carte place le fait là où il touche son continent (traité signé en Europe, ligne de partage en Amérique).',''];
for(const r of rap) md.push(`- **${r.id}**${r.dy?` — écart de date : ${r.dy} an(s)`:''}${r.dd>300?` — écart de lieu : ${r.dd} km`:''}`,...r.lignes.map(l=>'  - '+l));
fs.writeFileSync(D+'monde/liens.md',md.join('\n')+'\n');
console.log(md.slice(2,4).join('\n'));
// visites guidées (tours_*.json) : une seule liste, chaque étape rattachée à l'événement du globe qu'elle raconte (même titre, ou titre
// proche à moins de 300 km, à un an près) ; une étape sans événement garde son lieu et sa date. Une visite ne dépend plus d'une carte.
const TOURS={europe:'europe',asie:'asie',afrique:'af',amnord:'amnord',amsud:'amsud',oceanie:'oceanie'}, R=new URL('../../',import.meta.url).pathname;
const V=out.flatMap(o=>o.versions.map(v=>({o,v,m:mots(v.t)}))); let nE=0,nR=0; const vis=[], vu=new Set();
for(const [c,f] of Object.entries(TOURS)) for(const t of JSON.parse(fs.readFileSync(R+'tours_'+f+'.json'))){
 const steps=t.steps.map(s=>{ nE++; const m=mots(s.t), ll=[s.lon,s.lat];
  const ke=c+'-'+t.id+'|'+s.y+'|'+s.t, k=LI.etapes&&LI.etapes[ke]; if(k) vu.add(ke); const h=k?(ix(k),V.find(({v})=>cle(v)===k)):V.find(({v})=>Math.abs(v.y-s.y)<=1&&sansAcc(v.t)===sansAcc(s.t))||V.find(({v,m:w})=>Math.abs(v.y-s.y)<=1&&propre(m,w)&&jac(m,w)>=.5&&geoDistance(v.ll,ll)*KM<300);
  if(h) nR++; return {...s,ev:h?h.o.id:null}; });
 vis.push({id:c+'-'+t.id,carte:c,title:t.title,intro:t.intro,cartes:[...new Set(steps.filter(s=>s.ev).flatMap(s=>out.find(o=>o.id===s.ev).cartes))],steps}); }
for(const k in LI.etapes||{}) if(!vu.has(k)) throw new Error('liens.json : étape introuvable '+k);
fs.writeFileSync(D+'monde/visites.json',JSON.stringify(vis).replace(/\},\{"id"/g,'},\n{"id"'));
console.log(`visites : ${vis.length}, étapes ${nE}, dont ${nR} rattachées à un événement du globe`);
