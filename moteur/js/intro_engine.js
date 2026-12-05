// notes « Sur la carte » de chaque scène (dNN_notes.js : INOTES[index] = [[lieu, note], …]) rattachées ici, pour toutes les cartes
if(typeof INOTES!=="undefined") SCENES.forEach((s,i)=>{ if(INOTES[i]&&INOTES[i].length) s.k=INOTES[i]; });
/* Corrections propres à une scène (dNN_intro_corr.js : INTRO_CORR[index] = {fix:{nom brut: nom affiché | null}, desc:{nom brut: légende}}) :
   plusieurs scènes partagent le même fond de carte, une zone peut donc y être renommée, masquée ou recommentée scène par scène. */
function icorr(S){ return (typeof INTRO_CORR!=="undefined"&&INTRO_CORR[SCENES.indexOf(S)])||{}; }
function ifixS(S){ return Object.assign({},IFIX[S.snap]||{},icorr(S).fix||{}); }
function idescS(S,n){ const c=icorr(S).desc; return (c&&n in c)?c[n]:(typeof IDESC!=="undefined"&&IDESC[n])||""; }
function iname(n,snap){ if(INAME[n]) return INAME[n]; if(CFG.introRawNames) return n; const y=+snap, id=idOf(n,y), l=lblOf(n,y); return l||(id?shortName(id):n); }
const introG=document.createElementNS(NS,"g"); introG.id="introL"; world.insertBefore(introG,langG);
const introTop=document.createElementNS(NS,"g"); introTop.id="introTop"; pinsG.after(introTop);
defs.insertAdjacentHTML("beforeend",Object.entries(ARROW).map(([k2,a])=>`<marker id="ah-${k2}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${a[1]}"/></marker>`).join(""));
let intro=null;
function smooth(pts){ const p=pts.map(([lo,la])=>project(lo,la)); if(p.length<3) return "M"+p.map(q=>q.join(",")).join("L");
 let d=`M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`; for(let i=0;i<p.length-1;i++){ const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c; const c1=[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6], c2=[c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6]; d+=`C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}`; } return d; }
function drawIntroMap(S,prevSnap){
 const sk=1, iu=(typeof UPX==="function"?UPX():1)/((intro&&intro.k)||1); let h=""; const feats=((S.blank&&CFG.introBlankEmpty)||S.vide)?[]:G3[S.snap]; /* vide : scène sans carte d'États adaptée à sa date */
 for(const f of [...feats].sort((a,b)=>b.a-a.a)){ const ppl=PEOPLES.includes(f.n), on=S.hl.includes(f.n);
  h+=`<path d="${f.d}" class="ifeat${ppl?" ppl":""}${on?" on":""}" style="fill:${PAL[hash(f.n)%PAL.length]}"><title>${iname(f.n,S.snap)}</title></path>`; }
 const g=document.createElementNS(NS,"g"); g.innerHTML=h; g.style.opacity=prevSnap===S.snap?1:0; g.style.transition="opacity .7s";
 const old=[...introG.children]; introG.appendChild(g); requestAnimationFrame(()=>{ g.style.opacity=1; old.forEach(o=>{ o.style.opacity=0; setTimeout(()=>o.remove(),700); }); });
 // flèches, lieux, noms (placement sans chevauchement)
 let t=""; const boxes=[]; const hit=b=>boxes.some(q=>b.x0<q.x1&&b.x1>q.x0&&b.y0<q.y1&&b.y1>q.y0);
 S.ar.forEach(([ty,pts],i)=>{ const A=ARROW[ty]; t+=`<path class="iarrow${A[2]?" dashed":""}" d="${smooth(pts)}" style="stroke:${A[1]};stroke-width:${(3.2*iu).toFixed(2)}px;${A[2]?`stroke-dasharray:${A[2]}`:""};animation-delay:${.3+i*.35}s" marker-end="url(#ah-${ty})" pathLength="100"/>`; });
 /* repères ajoutés : lieux cités dans le texte (dNN_intro_lieux.js, INTRO_PLUS) */
 const plus=(typeof INTRO_PLUS!=="undefined"&&INTRO_PLUS[SCENES.indexOf(S)])||[];
 /* points d'abord (tous), puis noms : à droite, à gauche, au-dessus ou au-dessous ; à défaut, la place la moins encombrée */
 const PINS=S.pins.concat(plus.filter(q=>!S.pins.some(p=>p[0]===q[0]))).map(([n,lo,la])=>{ const [x,y]=project(lo,la); boxes.push({x0:x-5*iu,x1:x+5*iu,y0:y-5*iu,y1:y+5*iu}); return [n,x,y]; });
 const gene=b=>boxes.reduce((a,q)=>a+Math.max(0,Math.min(b.x1,q.x1)-Math.max(b.x0,q.x0))*Math.max(0,Math.min(b.y1,q.y1)-Math.max(b.y0,q.y0)),0);
 /* le lieu le plus à l'est d'une scène porte toujours son nom vers l'intérieur (au besoin en chevauchant un peu un voisin) : à droite, il sortait du cadre (Çatalhöyük, téléphone) */
 const xMax=PINS.length>1?Math.max(...PINS.map(q=>q[1])):Infinity;
 for(const [n,x,y] of PINS){ const w=n.length*5.6*iu, o=8*iu, h=11*iu;
  const C0=[[x+o,y+4*iu,"start"],[x-o,y+4*iu,"end"],[x+o*.6,y-o,"start"],[x+o*.6,y+o+h*.7,"start"],[x-o*.6,y-o,"end"],[x-o*.6,y+o+h*.7,"end"]];
  const C=(x===xMax?C0.filter(c=>c[2]==="end"):C0).map(c=>({c,b:c[2]==="start"?{x0:c[0],x1:c[0]+w,y0:c[1]-10*iu,y1:c[1]+1*iu}:{x0:c[0]-w,x1:c[0],y0:c[1]-10*iu,y1:c[1]+1*iu}}));
  let best=C.find(k=>!hit(k.b)); if(!best){ best=C[0]; let g0=gene(C[0].b); for(const k of C){ const g=gene(k.b); if(g<g0){ g0=g; best=k; } } }
  boxes.push(best.b); const pos=best.c;
  t+=`<circle class="ipin" cx="${x}" cy="${y}" r="${4*iu}" style="stroke-width:${1.4*iu}px"/><text class="ipn" x="${pos[0]}" y="${pos[1]}" style="text-anchor:${pos[2]};font-size:${11*iu}px;stroke-width:${3*iu}px">${n}</text>`; }
 const fix=ifixS(S);
 for(const f of [...feats].sort((a,b)=>(S.hl.includes(b.n)-S.hl.includes(a.n))||b.a-a.a)){ let n=f.n in fix?fix[f.n]:iname(f.n,S.snap); if(!n||f.a<45000) continue; const ppl=PEOPLES.includes(f.n);
  const fs=(S.hl.includes(f.n)?12.5:10.5)*iu, w=n.length*fs*.56, [x,y]=f.c; let b=null;
  for(const [dx,dy] of [[0,0],[0,14*iu],[0,-14*iu],[0,28*iu],[0,-28*iu],[w*.6,0],[-w*.6,0],[w*.6,14*iu],[-w*.6,14*iu],[w*.6,-14*iu],[-w*.6,-14*iu]]){ const c={x0:x+dx-w/2,x1:x+dx+w/2,y0:y+dy-fs,y1:y+dy+3}; if(!hit(c)){ b=c; b.y=y+dy; b.x=x+dx; break; } } if(!b) continue; boxes.push(b);
  t+=`<text class="ilbl${ppl?" ppl":""}${S.hl.includes(f.n)?" on":""}" x="${b.x}" y="${b.y}" style="font-size:${fs}px">${n}</text>`; }
 introTop.innerHTML=t;
}
/* ===== Film « Avant l'an 1000 », refonte de décembre 2026 (demande de l'utilisateur) =====
   Même grammaire que les films d'introduction (accueil, monde antique) : carte plein écran, interface allégée, carton détaché à droite,
   frise des scènes en bas (lecture, pause, retour à une scène, vitesse), grande date synchronisée, caméra qui se porte sur chaque scène.
   Mode Essentiel : le récit seul. Mode Complet : en plus, la légende des zones, les flèches et les sources. */
const IVIT=[1,1.5,.75]; let ivit=0; try{ ivit=Math.max(0,IVIT.indexOf(+localStorage.getItem("atlas-intro-vitesse"))); }catch(e){}
const iel=(()=>{ const c=document.createElement("article"); c.className="ak-card ak-glass ak-glass--strong icine-carton"; c.id="icarton"; c.hidden=true; c.setAttribute("aria-label","Scène du film");
 c.innerHTML=`<div class="ak-card__body ak-scroll" id="icCorps"><div aria-live="polite" aria-atomic="true"><p class="ak-card__date" id="icNum"></p><h2 class="ak-card__title" id="icTitre"></h2><p class="ak-card__text" id="icTexte"></p><button type="button" class="icine-lire" id="icLire" aria-expanded="false">Lire la suite</button></div><div id="icPlus"></div></div>
  <div class="ak-card__actions icine-pied"><button type="button" class="ak-btn ak-btn--pri" id="icSuite">Continuer</button><button type="button" class="ak-btn ak-btn--ghost" id="icPasser">Passer le film</button><button type="button" class="ak-btn ak-btn--icon ak-btn--ghost icine-sig" data-sig="intro" aria-label="Signaler une erreur dans cette scène" data-ak-tip="Signaler une erreur" data-ak-tip-pos="top-end">${typeof akIcon==="function"?akIcon("drapeau",18):"⚑"}</button></div>
  <div class="ak-card__bar"><i id="icBar"></i></div>`;
 const f=document.createElement("div"); f.className="ak-frise ak-glass icine-frise"; f.id="ifrise"; f.hidden=true; f.setAttribute("role","group"); f.setAttribute("aria-label","Film : avant l'an 1000");
 f.innerHTML=`<div class="ak-frise__ctl"><button type="button" class="ak-btn ak-btn--icon ak-btn--ghost" id="ifPrec" aria-label="Scène précédente" data-ak-tip="Scène précédente (←)"></button><button type="button" class="ak-btn ak-btn--icon ak-btn--pri ak-btn--round" id="ifLect" aria-label="Pause"></button><button type="button" class="ak-btn ak-btn--icon ak-btn--ghost" id="ifSuiv" aria-label="Scène suivante" data-ak-tip="Scène suivante (→)"></button><button type="button" class="ak-btn ak-btn--icon ak-btn--ghost" id="ifFin" aria-label="Passer le film (aller à l'an 1000)" data-ak-tip="Passer le film"></button></div>
  <div class="icine-scenes" id="ifScenes" role="group" aria-label="Scènes du film"></div>
  <div class="ak-frise__end"><button type="button" class="ak-btn ak-btn--ghost icine-vit" id="ifVit" data-ak-tip="Vitesse du film" data-ak-tip-pos="top-end">×1</button><span class="icine-compte ak-num" id="ifCompte" aria-hidden="true"></span></div>`;
 const tip=document.createElement("div"); tip.className="ak-tip icine-apercu"; tip.id="ifApercu"; tip.setAttribute("aria-hidden","true");
 /* en-tête du carton : numéro de scène, puis « Passer », drapeau et flèche « Continuer » (carton moins haut, bouton à position fixe ;
    décembre 2026, demande de l'utilisateur) ; le pied complet ne sert qu'à la dernière scène (« Entrer dans l'an 1000 ») */
 const tete=document.createElement("div"); tete.className="icine-tete"; tete.append(c.querySelector("#icNum")); c.querySelector("#icCorps").before(tete);
 const mw=$("#mapwrap"); (mw.parentNode||document.body).append(c,f,tip);
 if(typeof akIcon==="function"){ $("#ifPrec").innerHTML=akIcon("precedent"); $("#ifSuiv").innerHTML=akIcon("suivant"); $("#ifFin").innerHTML=akIcon("fin"); }
 return {c,f,tip}; })();
const icomplet=()=>typeof MODE==="undefined"||MODE==="complet";
const itel=()=>innerWidth<=820||innerHeight<=500;   // téléphone (debout ou couché) : carton court (titre + trois lignes), texte complet sur demande
const idur=S=>itel()&&!(intro&&intro.lire)?Math.max(11000,Math.min(S.x.length,240)*55)/IVIT[ivit]:Math.min(110000,Math.max(11000,(S.x.length+(icomplet()?(S.k||[]).reduce((n,q)=>n+q[0].length+q[1].length,0):0))*55))/IVIT[ivit];
function introCard(){ if(!intro) return;
 const S=SCENES[intro.i], N=SCENES.length, used=[...new Set(S.ar.map(a=>a[0]))], der=intro.i===N-1;
 iel.c.hidden=false; iel.f.hidden=false; panel.classList.add("shut");
 iel.c.classList.toggle("is-court",itel()&&!intro.lire); $("#icLire").setAttribute("aria-expanded",intro.lire?"true":"false");
 $("#icNum").textContent=`Scène ${intro.i+1} / ${N}`; $("#icNum").setAttribute("aria-label",`Scène ${intro.i+1} sur ${N}, ${S.d}`); /* la période est déjà affichée en grand en haut de l'écran */ $("#icTitre").textContent=S.t.replace(/ ([:;?!»])/g,"\u00a0$1").replace(/« /g,"«\u00a0"); $("#icTexte").textContent=S.x;
 let plus="";
 if(S.k&&S.k.length) plus+=`<div class="icine-cles">${S.k.map(q=>`<p><b>${q[0]}</b> ${q[1]}</p>`).join("")}</div>`;
 if(icomplet()){
  const fix=ifixS(S), seen=new Set(), L=[];
  for(const f of [...(S.vide?[]:G3[S.snap])].sort((a,b)=>(S.hl.includes(b.n)-S.hl.includes(a.n))||b.a-a.a)){ if(f.a<45000) continue; const n=f.n in fix?fix[f.n]:iname(f.n,S.snap); if(!n||seen.has(n)) continue; seen.add(n);
   L.push(`<dt><i style="background:${PAL[hash(f.n)%PAL.length]}${PEOPLES.includes(f.n)?";opacity:.45;border-style:dashed":""}"></i>${n}</dt>${idescS(S,f.n)?`<dd>${idescS(S,f.n)}</dd>`:""}`); }
  if(used.length) plus+=`<div class="ileg">${used.map(u=>`<span><i style="background:${ARROW[u][1]}"></i>${ARROW[u][0]}</span>`).join("")}</div>`;
  if(L.length) plus+=`<details class="ion iall"><summary class="ionh">Zones sur la carte (${L.length})</summary><dl>${L.join("")}</dl></details>`;
 }
 plus+=`<div class="ak-sources icine-src">Sources : <ul class="src">${srcLinks(S.src)}</ul></div>`;
 if(der) plus+=`<p class="icine-film">${atlasA("antiquite","Voir aussi le film « Le monde antique »","","")}</p>`;
 if(icomplet()) plus+=`<p class="note">Frontières indicatives (jeu historical-basemaps), dénominations anachroniques corrigées ou masquées. Flèches schématiques.</p>`;
 $("#icPlus").innerHTML=plus; $("#icCorps").scrollTop=0;
 const su=$("#icSuite"), pa=$("#icPasser"), sg=iel.c.querySelector(".icine-sig"), pied=iel.c.querySelector(".icine-pied"), tete=iel.c.querySelector(".icine-tete");
 su.innerHTML=der?`Entrer dans l'an 1000${typeof akIcon==="function"?akIcon("fleche-suite",18):" →"}`:(typeof akIcon==="function"?akIcon("fleche-suite",20):"→");
 su.classList.toggle("ak-btn--icon",!der); su.setAttribute("aria-label",der?"Entrer dans l'an 1000":"Continuer");
 pa.hidden=true; // « Passer le film » : bouton fixe #ifFin de la frise
 if(der){ pied.append(su,sg); pied.hidden=false; } else { tete.append(sg,su); pied.hidden=true; }
 $("#icSuite").onclick=()=>{ if(intro) introGo(intro.i+1); }; $("#icPasser").onclick=introEnd;
 ifriseMaj(); }
/* « Lire la suite » (téléphone) : le carton s'ouvre en entier et le film se met en pause ; la scène suivante revient au carton court */
function introLire(){ if(!intro) return; intro.lire=true; introPause(true); iel.c.classList.remove("is-court"); $("#icLire").setAttribute("aria-expanded","true"); }
/* frise : un segment par scène ; clic = aller à la scène (y compris revenir en arrière) ; survol = aperçu */
function ifriseMaj(){ const box=$("#ifScenes"), N=SCENES.length;
 if(box.children.length!==N){ box.innerHTML=SCENES.map((S,i)=>`<button type="button" data-i="${i}" aria-label="Scène ${i+1} : ${S.d.replace(/"/g,"")}"><i></i></button>`).join("");
  /* la scène visée se lit à la position du pointeur : on peut glisser le doigt le long de la frise (aperçu), la scène s'ouvre au relâcher */
  const vise=e=>{ const r=box.getBoundingClientRect(); return Math.max(0,Math.min(N-1,Math.floor((e.clientX-r.left)/r.width*N))); };
  const apercu=i=>{ const S=SCENES[i], r=box.children[i].getBoundingClientRect(), w=iel.tip;
   w.innerHTML=`<span class="ak-label">Scène ${i+1} / ${N}</span><b>${S.d}</b><span>${S.t}</span>`; w.classList.add("is-on");
   const fr=iel.f.getBoundingClientRect(); w.style.left=Math.max(8,Math.min(innerWidth-w.offsetWidth-8,r.left+r.width/2-w.offsetWidth/2))+"px"; w.style.top=(fr.top-w.offsetHeight-8)+"px"; };
  let glisse=false;
  box.onclick=e=>{ if(e.detail!==0) return; const b=e.target.closest("button"); if(b) introGo(+b.dataset.i); }; /* clavier (Entrée, Espace) */
  box.onpointerdown=e=>{ if(e.button>0) return; glisse=true; try{ box.setPointerCapture(e.pointerId); }catch(x){} apercu(vise(e)); };
  box.onpointermove=e=>apercu(vise(e));
  box.onpointerup=e=>{ if(!glisse) return; glisse=false; const i=vise(e); if(e.pointerType!=="mouse") iel.tip.classList.remove("is-on"); if(intro) introGo(i); };
  box.onpointercancel=()=>{ glisse=false; iel.tip.classList.remove("is-on"); };
  box.onpointerleave=()=>{ if(!glisse) iel.tip.classList.remove("is-on"); }; }
 [...box.children].forEach((b,i)=>{ b.classList.toggle("is-fait",i<intro.i); if(i===intro.i) b.setAttribute("aria-current","step"); else b.removeAttribute("aria-current"); });
 $("#ifCompte").textContent=`${intro.i+1} / ${N}`;
 const L=$("#ifLect"); L.innerHTML=typeof akIcon==="function"?akIcon(intro.paused?"lecture":"pause"):(intro.paused?"▶":"⏸"); L.setAttribute("aria-label",intro.paused?"Lecture":"Pause"); L.dataset.akTip=intro.paused?"Lecture (espace)":"Pause (espace)";
 $("#ifVit").textContent="×"+String(IVIT[ivit]).replace(".",","); $("#ifVit").setAttribute("aria-label","Vitesse du film : ×"+String(IVIT[ivit]).replace(".",",")); }
$("#ifPrec").onclick=()=>{ if(intro) introGo(Math.max(0,intro.i-1)); }; $("#ifSuiv").onclick=()=>{ if(intro) introGo(intro.i+1); }; $("#ifFin").onclick=()=>{ if(intro) introEnd(); }; $("#icLire").onclick=introLire;
$("#ifLect").onclick=()=>introPause(!intro.paused);
$("#ifVit").onclick=()=>{ ivit=(ivit+1)%IVIT.length; try{ localStorage.setItem("atlas-intro-vitesse",IVIT[ivit]); }catch(e){} if(intro){ ifriseMaj(); if(!intro.paused) introTick(true); } };
function introPause(p){ if(!intro) return; intro.paused=p; cancelAnimationFrame(intro.raf); if(p) intro.used=(intro.used||0)+(performance.now()-intro.t0); else { intro.t0=performance.now(); introTick(false); } ifriseMaj(); }
/* minuterie de scène : temps écoulé conservé entre pause et reprise, et au changement de vitesse */
function introTick(recal){ if(!intro) return; cancelAnimationFrame(intro.raf); if(recal){ intro.used=(intro.used||0)+(performance.now()-intro.t0)*IVIT[intro.v||0]/IVIT[ivit]; intro.t0=performance.now(); } intro.v=ivit;
 const D=idur(SCENES[intro.i]);
 const tick=t=>{ if(!intro||intro.paused) return; const u=((intro.used||0)+(t-intro.t0))/D, b=$("#icBar"); if(b) b.style.width=Math.min(100,u*100)+"%";
  const sb=$("#ifScenes").children[intro.i]; if(sb&&sb.firstChild) sb.firstChild.style.width=Math.min(100,u*100)+"%";
  if(u>=1){ if(intro.i>=SCENES.length-1){ introPause(true); return; } introGo(intro.i+1); return; } intro.raf=requestAnimationFrame(tick); };
 intro.raf=requestAnimationFrame(tick); }

/* caméra : la scène (flèches, lieux, zones mises en avant) est cadrée dans la partie libre de la carte, entre la date, le carton et la frise */
function introTarget(S){
 const PA=[], lb=[]; S.ar.forEach(a=>a[1].forEach(q=>PA.push(project(q[0],q[1]))));
 const plus=(typeof INTRO_PLUS!=="undefined"&&INTRO_PLUS[SCENES.indexOf(S)])||[]; S.pins.concat(plus).forEach(p=>{const q=project(p[1],p[2]); PA.push(q); lb.push([q,String(p[0]||"").length]);});
 const PZ=[]; if(!S.vide&&G3[S.snap]) for(const f of G3[S.snap]) if(S.hl.includes(f.n)&&f.c) PZ.push(f.c);
 const dans=p=>p[0]>-50&&p[0]<GEO.W+50&&p[1]>-50&&p[1]<GEO.H+50;
 const box=svg.parentNode.getBoundingClientRect(), s0=Math.min(box.width/GEO.W,box.height/GEO.H), ox=(box.width-GEO.W*s0)/2, oy=(box.height-GEO.H*s0)/2, tel=innerWidth<=820;
 /* cadre englobant (unités de carte) ; les étiquettes des repères s'écrivent à droite du point : environ 5,5 px par lettre */
 const cadre=(P,eti)=>{ const ok=P.filter(dans); if(!ok.length) return null; const xs=ok.map(p=>p[0]), ys=ok.map(p=>p[1]);
  let x0=Math.max(0,Math.min(...xs)), x1=Math.min(GEO.W,Math.max(...xs)); const y0=Math.max(0,Math.min(...ys)), y1=Math.min(GEO.H,Math.max(...ys));
  if(eti) for(const [q,n] of lb) if(dans(q)) x1=Math.max(x1,q[0]+5.5*n/(s0*1.6));
  return {x0,x1,y0,y1}; };
 const cT=cadre(PA.concat(PZ),true), cP=cadre(PA,true); if(!cT) return {nk:1,ntx:0,nty:0};
 /* zone libre en pixels, relative au cadre de la carte */
 const cr=iel.c.getBoundingClientRect(), fr=iel.f.getBoundingClientRect(), yb=$("#yearbig").getBoundingClientRect();
 const L=12, R=tel?box.width-12:Math.min(box.width-12,cr.left-box.left-24), T=Math.max(12,yb.bottom-box.top+8), B=tel?Math.min(box.height-12,cr.top-box.top-10):Math.min(box.height-12,fr.top-box.top-12);
 const uw=Math.max(120,R-L), uh=Math.max(100,B-T);
 const fit=c=>Math.min(uw/(Math.max(GEO.W*.22,c.x1-c.x0)*1.35*s0), uh/(Math.max(GEO.H*.18,c.y1-c.y0)*1.35*s0));
 /* on ne dézoome sous 1 que si les repères et flèches eux-mêmes l'exigent (pas pour le centre d'une zone lointaine) */
 const plancher=Math.max(.6,Math.min(1,cP?fit(cP):1)), nk=Math.max(plancher,Math.min(tel?3:2.4,fit(cT)));
 const c=(cP&&nk>fit(cT)+1e-6)?cP:cT;
 const vx=((L+R)/2-ox)/s0, vy=((T+B)/2-oy)/s0; let ntx=vx-nk*(c.x0+c.x1)/2, nty=vy-nk*(c.y0+c.y1)/2;
 /* la carte couvre la zone utile : tout le cadre à gauche du carton (marge de 160 px) sur ordinateur ; la bande au-dessus du carton sur téléphone */
 const vx0=-ox/s0, vx1=((tel?box.width:R-160)-ox)/s0, vy0=((tel?T:0)-oy)/s0, vy1=(B-oy)/s0;
 if(nk*GEO.W>=vx1-vx0) ntx=Math.min(vx0,Math.max(vx1-nk*GEO.W,ntx)); if(nk*GEO.H>=vy1-vy0) nty=Math.min(vy0,Math.max(vy1-nk*GEO.H,nty)); return {nk,ntx,nty}; }
function introCam(T){ if(!T) return; const k0=k,x0=tx,y0=ty,t0=performance.now(); cancelAnimationFrame(intro&&intro.craf);
 if(reduced){ k=T.nk;tx=T.ntx;ty=T.nty;applyT();return; }
 if(T.nk<=k*1.02&&typeof window.bgPre==="function") window.bgPre(T.nk,T.ntx,T.nty);
 const D=1600; const st=t=>{ const u=Math.min(1,(t-t0)/D), e=u<.5?4*u*u*u:1-((-2*u+2)**3)/2; k=k0+(T.nk-k0)*e; tx=x0+(T.ntx-x0)*e; ty=y0+(T.nty-y0)*e; applyT(); if(u<1&&intro) intro.craf=requestAnimationFrame(st); else if(intro) introRescale(); };
 if(intro) intro.craf=requestAnimationFrame(st); }
function introGo(i,keep){
 if(!intro) return; if(i>=SCENES.length){ introEnd(); return; }
 const prev=intro.i>=0?SCENES[intro.i].snap:null; if(!keep&&i!==intro.i) intro.lire=false; intro.i=i; cancelAnimationFrame(intro.raf); intro.used=0; intro.t0=performance.now();
 introCard(); const T=keep?null:introTarget(SCENES[i]); intro.k=T?T.nk:(intro.k||1); if(!keep) drawIntroMap(SCENES[i],prev); introCam(T);
 const yb=$("#yearbig"); yb.classList.remove("icine-date"); void yb.offsetWidth; yb.classList.add("icine-date");
 yb.firstChild.nodeValue=SCENES[i].d.replace(/(\d) (?=\d{3}(?!\d))/g,"$1 "); if(typeof ybPlace==="function") ybPlace(); $("#erab").textContent="Avant l'an 1000"; $("#erab").dataset.t="";
 if(!intro.paused) introTick(false); }
function introStart(){
 stop(); hideEvent(); hideFlag(); if(film) endFilm(); sel=null; camBack=null; k=1;tx=0;ty=0;applyT();
 intro={i:-1,paused:false}; document.body.classList.add("intro"); introGo(0);
}
function introEnd(){
 if(!intro) return; cancelAnimationFrame(intro.raf); cancelAnimationFrame(intro.craf); if(k!==1){ k=1;tx=0;ty=0;applyT(); } intro=null; introG.innerHTML=""; introTop.innerHTML=""; document.body.classList.remove("intro"); SIG.panel=null; if(innerWidth<=820) panel.classList.add("shut"); else panel.classList.remove("shut");
 iel.c.hidden=true; iel.f.hidden=true; iel.tip.classList.remove("is-on");
 try{ localStorage.setItem(CFG.key+"-intro-vue","1"); }catch(e){}
 year=Y0; prevYear=Y0; drawOverlays(true); setYear(Y0); if(typeof ybPlace==="function") ybPlace(); /* rend à la grande date sa taille normale */
}
$("#resume").onclick=introStart;
document.addEventListener("keydown",e=>{ if(!intro||e.target.closest&&e.target.closest("input,textarea")) return; if(e.key==="ArrowRight"){ e.stopImmediatePropagation(); introGo(intro.i+1); } else if(e.key==="ArrowLeft"){ e.stopImmediatePropagation(); introGo(Math.max(0,intro.i-1)); } else if(e.key===" "&&!(e.target.closest&&e.target.closest("button,a,summary"))){ e.preventDefault(); e.stopImmediatePropagation(); introPause(!intro.paused); } else if(e.key==="Escape") introEnd(); },true);

/* Taille constante à l'écran pendant l'intro : quand l'utilisateur zoome, textes, repères et traits sont remis à l'échelle. */
function introRescale(){ if(!intro) return; const r=((intro.k)||1)/k;
 for(const g of [introG,introTop]) g.querySelectorAll("text,circle,path,line,rect").forEach(el=>{ const d=el.dataset;
  if(d.b===undefined){ d.b="1"; d.fs=el.style.fontSize||""; d.sw=el.style.strokeWidth||""; d.r=el.getAttribute("r")||""; }
  if(d.fs) el.style.fontSize=(parseFloat(d.fs)*r)+"px"; if(d.sw) el.style.strokeWidth=(parseFloat(d.sw)*r)+"px"; if(d.r) el.setAttribute("r",parseFloat(d.r)*r); }); }
