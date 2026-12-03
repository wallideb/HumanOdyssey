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
 for(const [n,x,y] of PINS){ const w=n.length*5.6*iu, o=8*iu, h=11*iu;
  const C=[[x+o,y+4*iu,"start"],[x-o,y+4*iu,"end"],[x+o*.6,y-o,"start"],[x+o*.6,y+o+h*.7,"start"],[x-o*.6,y-o,"end"],[x-o*.6,y+o+h*.7,"end"]].map(c=>({c,b:c[2]==="start"?{x0:c[0],x1:c[0]+w,y0:c[1]-10*iu,y1:c[1]+1*iu}:{x0:c[0]-w,x1:c[0],y0:c[1]-10*iu,y1:c[1]+1*iu}}));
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
function introCard(){
 const S=SCENES[intro.i], used=[...new Set(S.ar.map(a=>a[0]))];
 panel.classList.remove("shut"); panel.scrollTop=0; panel.innerHTML=`<div class="introp"><div class="iplayer"><div class="row"><button class="btn" id="iprev" aria-label="Scène précédente">‹</button><button class="btn" id="ipause">${intro.paused?"▶ Reprendre":"⏸ Pause"}</button><button class="btn" id="inext" aria-label="Scène suivante">›</button><button class="btn pri" id="iskip">${intro.i===SCENES.length-1?"Commencer en l'an 1000 →":"Passer l'introduction →"}</button></div><div class="bar"><i id="ibar"></i></div></div><div class="ey">AVANT L'AN 1000 · ${intro.i+1}/${SCENES.length}</div><div class="idate">${S.d}</div><h3>${S.t}</h3><p>${S.x}</p>${S.k&&S.k.length?`<div class="ion"><div class="ionh">Sur la carte</div><dl>${S.k.map(([a,b,n])=>{ const f=n&&G3[S.snap].find(q=>q.n===n); return `<dt>${f?`<i style="background:${PAL[hash(n)%PAL.length]}${PEOPLES.includes(n)?";opacity:.45;border-style:dashed":""}"></i>`:""}${a}</dt><dd>${b}</dd>`; }).join("")}</dl></div>`:""}${(()=>{ if(S.blank) return ""; const cov=new Set((S.k||[]).map(q=>q[2]).filter(Boolean)), fix=ifixS(S), seen=new Set(), L=[];
  for(const f of [...(S.vide?[]:G3[S.snap])].sort((a,b)=>b.a-a.a)){ if(f.a<45000||cov.has(f.n)) continue; const n=f.n in fix?fix[f.n]:iname(f.n,S.snap); if(!n||seen.has(n)) continue; seen.add(n);
   L.push(`<dt><i style="background:${PAL[hash(f.n)%PAL.length]}${PEOPLES.includes(f.n)?";opacity:.45;border-style:dashed":""}"></i>${n}</dt>${idescS(S,f.n)?`<dd>${idescS(S,f.n)}</dd>`:""}`); }
  return L.length?`<details class="ion iall" open><summary class="ionh">Autres zones visibles (${L.length})</summary><dl>${L.join("")}</dl></details>`:""; })()}${used.length?`<div class="ileg">${used.map(u=>`<span><i style="background:${ARROW[u][1]}"></i>${ARROW[u][0]}</span>`).join("")}</div>`:""}<p class="ifilm">${atlasA("antiquite","▶ Voir le film « Le monde antique »","","btn")}</p><details class="isrc"><summary>Sources</summary><ul class="src">${srcLinks(S.src)}</ul></details><p class="note">Frontières indicatives (jeu historical-basemaps), certaines dénominations corrigées ou masquées lorsqu'elles sont anachroniques. Flèches schématiques.</p></div>`;
 $("#iprev").onclick=()=>introGo(Math.max(0,intro.i-1)); $("#inext").onclick=()=>introGo(intro.i+1); $("#iskip").onclick=introEnd;
 $("#ipause").onclick=()=>{ intro.paused=!intro.paused; introGo(intro.i,true); };
}
/* plafond porté de 60 à 110 s (décembre 2026) : les longues scènes (Amérique du Sud, Océanie) changeaient avant la fin de la lecture */
const IDUR=11000; const idur=S=>Math.min(110000,Math.max(IDUR,(S.x.length+(S.k||[]).reduce((n,q)=>n+q[0].length+q[1].length,0))*55));

/* cadrage mobile : la scène (flèches + lieux) est centrée dans la partie visible au-dessus du panneau */
function introTarget(S){
 if(innerWidth>820) return null; const P=[];
 S.ar.forEach(a=>a[1].forEach(q=>P.push(project(q[0],q[1])))); (S.pins||[]).forEach(p=>P.push(project(p[1],p[2])));
 const ok=P.filter(p=>p[0]>-50&&p[0]<GEO.W+50&&p[1]>-50&&p[1]<GEO.H+50); if(!ok.length) return {nk:1,ntx:0,nty:0};
 const xs=ok.map(p=>p[0]), ys=ok.map(p=>p[1]); let x0=Math.max(0,Math.min(...xs)), x1=Math.min(GEO.W,Math.max(...xs)), y0=Math.max(0,Math.min(...ys)), y1=Math.min(GEO.H,Math.max(...ys));
 const box=svg.parentNode.getBoundingClientRect(), s0=Math.min(box.width/GEO.W,box.height/GEO.H), ox=(box.width-GEO.W*s0)/2, oy=(box.height-GEO.H*s0)/2;
 let hv=box.height*.5; try{ const pr=panel.getBoundingClientRect(); if(pr.top>box.top+100&&pr.top<box.bottom) hv=pr.top-box.top; }catch(e){}
 const bw=Math.max(GEO.W*.25,x1-x0), bh=Math.max(GEO.H*.18,y1-y0), uw=box.width-58, nk=Math.max(1,Math.min(3,uw/(bw*1.3*s0),hv/(bh*1.35*s0)));
 const vx=(uw/2-ox)/s0, vy=(hv/2-oy)/s0; return {nk,ntx:vx-nk*(x0+x1)/2,nty:vy-nk*(y0+y1)/2}; }
function introCam(T){ if(!T) return; const k0=k,x0=tx,y0=ty,t0=performance.now(); cancelAnimationFrame(intro&&intro.craf);
 if(reduced){ k=T.nk;tx=T.ntx;ty=T.nty;applyT();return; }
 const st=t=>{ const u=Math.min(1,(t-t0)/900), e=u<.5?4*u*u*u:1-((-2*u+2)**3)/2; k=k0+(T.nk-k0)*e; tx=x0+(T.ntx-x0)*e; ty=y0+(T.nty-y0)*e; applyT(); if(u<1&&intro) intro.craf=requestAnimationFrame(st); };
 if(intro) intro.craf=requestAnimationFrame(st); }
function introGo(i,keep){
 if(!intro) return; if(i>=SCENES.length){ introEnd(); return; }
 const prev=intro.i>=0?SCENES[intro.i].snap:null; intro.i=i; cancelAnimationFrame(intro.raf);
 const T=keep?null:introTarget(SCENES[i]); intro.k=T?T.nk:(intro.k||1); if(!keep) drawIntroMap(SCENES[i],prev); introCard(); introCam(T);
 $("#yearbig").firstChild.nodeValue=SCENES[i].d.replace(/(\d) (?=\d{3}(?!\d))/g,"$1\u00a0"); if(typeof ybPlace==="function") ybPlace(); $("#erab").textContent="Introduction · avant la carte principale"; $("#erab").dataset.t=""; /* sinon l'étiquette d'ère restait « Introduction » après la sortie */
 const t0=performance.now(); const tick=t=>{ if(!intro||intro.paused) return; const u=(t-t0)/idur(SCENES[intro.i]), b=$("#ibar"); if(b) b.style.width=Math.min(100,u*100)+"%"; if(u>=1){ introGo(intro.i+1); return; } intro.raf=requestAnimationFrame(tick); };
 if(!intro.paused) intro.raf=requestAnimationFrame(tick);
}
function introStart(){
 stop(); hideEvent(); hideFlag(); if(film) endFilm(); sel=null; camBack=null; k=1;tx=0;ty=0;applyT();
 intro={i:-1,paused:false}; document.body.classList.add("intro"); introGo(0);
}
function introEnd(){
 if(!intro) return; cancelAnimationFrame(intro.raf); cancelAnimationFrame(intro.craf); if(k!==1){ k=1;tx=0;ty=0;applyT(); } intro=null; introG.innerHTML=""; introTop.innerHTML=""; document.body.classList.remove("intro"); SIG.panel=null; if(innerWidth<=820) panel.classList.add("shut");
 try{ localStorage.setItem(CFG.key+"-intro-vue","1"); }catch(e){}
 year=Y0; prevYear=Y0; drawOverlays(true); setYear(Y0); if(typeof ybPlace==="function") ybPlace(); /* rend à la grande date sa taille normale */
}
$("#resume").onclick=introStart;
document.addEventListener("keydown",e=>{ if(!intro) return; if(e.key==="ArrowRight"){ e.stopImmediatePropagation(); introGo(intro.i+1); } else if(e.key==="ArrowLeft"){ e.stopImmediatePropagation(); introGo(Math.max(0,intro.i-1)); } else if(e.key==="Escape") introEnd(); },true);

/* Taille constante à l'écran pendant l'intro : quand l'utilisateur zoome, textes, repères et traits sont remis à l'échelle. */
function introRescale(){ if(!intro) return; const r=((intro.k)||1)/k;
 for(const g of [introG,introTop]) g.querySelectorAll("text,circle,path,line,rect").forEach(el=>{ const d=el.dataset;
  if(d.b===undefined){ d.b="1"; d.fs=el.style.fontSize||""; d.sw=el.style.strokeWidth||""; d.r=el.getAttribute("r")||""; }
  if(d.fs) el.style.fontSize=(parseFloat(d.fs)*r)+"px"; if(d.sw) el.style.strokeWidth=(parseFloat(d.sw)*r)+"px"; if(d.r) el.setAttribute("r",parseFloat(d.r)*r); }); }
