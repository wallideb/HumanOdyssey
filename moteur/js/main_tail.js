/* ---------- éléments de chronologie : événements principaux, détails par pays, monde ---------- */
const TCODE={c:"conflit",q:"conquete",f:"fondation",p:"politique",e:"economie",i:"independance"};
EV.forEach(v=>{ v.kind="main"; const key=snapFor(v.y), pred=evPred(v); v.rep=GEO.snaps[key].some(f=>{ const o={f,lk:lkOf(f,key),r:resolve(f,key,v.y)}; return o.r.ref&&pred(o); }); });
const GL=GLOBAL.map(g=>({y:g[0],y2:g[1]||0,t:g[2],x:g[3],scope:g[4],kind:"global",type:"politique"}));
function inScope(g,key){ const sc=g.scope; if(sc==="all") return true; if(Array.isArray(sc)) return sc.includes(key);
 return sc.split(",").some(p=>{ const [a,b]=p.split(":"); if(a==="col") return MOD[key]&&MOD[key][2]===b; if(a==="reg") return (REGION[b]||[]).includes(key); return false; }); }
// première année de présence de chaque entité (pour la recherche)
const FIRST={}; for(const key of ORDER){ const y0=key==="modern"?(CFG.modernFrom||1945):+key; for(const f of GEO.snaps[key]){ const r=resolve(f,key,y0); for(const id of [r.ref,r.by]) if(id&&FIRST[id]==null) FIRST[id]=y0; } }
for(const k2 in ENT) if(FIRST[k2]==null){ const m=(ENT[k2].d||"").match(/1\d\d\d|[89]\d\d/); if(m) FIRST[k2]=Math.max(Y0,+m[0]); }

/* ---------- pays de rattachement d'une sélection ---------- */
const modernG=document.createElementNS(NS,"g"); modernG.setAttribute("visibility","hidden"); world.appendChild(modernG);
const MP={}; for(const f of GEO.snaps.modern){ const p=document.createElementNS(NS,"path"); p.setAttribute("d",f.d); modernG.appendChild(p); MP[f.n]=p; }
function countryOf(s){
 if(!s) return null; if(s.ref&&s.ref.startsWith("M:")) return s.ref.slice(2);
 for(const k2 in LKM) if(LKM[k2]===s.lk&&MOD[k2]) return k2;
 for(const k2 in DETAIL) if(DETAIL[k2].lks.includes(s.lk)) return k2;
 if(s.pt){ const pt=svg.createSVGPoint(); pt.x=s.pt[0]; pt.y=s.pt[1]; for(const k2 in MP){ try{ if(MP[k2].isPointInFill(pt)&&MOD[k2]) return k2; }catch(e){} } }
 return null;
}

/* ---------- caméra ---------- */
let camRaf;
/* exact=true : cadre voulu tel quel (encarts, visites, film). Sinon on garde du contexte : un cadrage automatique ne descend
   jamais sous 30 % de la carte (une île minuscule laissait l'écran rempli de mer). */
function flyTo(b,dur=900,oy=0,exact=false){
 if(b&&!exact){ const w=b.w??b.width, h=b.h??b.height, mw=GEO.W*.3, mh=GEO.H*.3; b={x:b.x,y:b.y,w,h}; if(w<mw){ b.x-=(mw-w)/2; b.w=mw; } if(h<mh){ b.y-=(mh-h)/2; b.h=mh; } }
 // b = {x,y,w,h} en coordonnées carte ; null = vue entière
 const vb=svg.parentNode.getBoundingClientRect(), s=Math.min(vb.width/GEO.W,vb.height/GEO.H), vw=vb.width/s, vh=vb.height/s;
 let nk=1,ntx=0,nty=0;
 if(b){ nk=Math.max(1,Math.min((CFG.maxK||6),Math.min(GEO.W/(b.w*1.15),GEO.H/(b.h*1.15)))); const cx=b.x+b.w/2, cy=b.y+b.h/2; ntx=GEO.W/2-cx*nk; nty=GEO.H/2-cy*nk+(oy&&s>0?oy/s:0); }
 if(!isFinite(nk)||!isFinite(ntx)||!isFinite(nty)) return; /* garde : jamais de transformation invalide (carte momentanément sans taille) */
 const k0=k,x0=tx,y0=ty,t0=performance.now(); cancelAnimationFrame(camRaf);
 if(reduced){ k=nk;tx=ntx;ty=nty;applyT();drawOverlays();return; }
 const st=t=>{ const u=Math.min(1,(t-t0)/dur), e=u<.5?4*u*u*u:1-((-2*u+2)**3)/2; k=k0+(nk-k0)*e; tx=x0+(ntx-x0)*e; ty=y0+(nty-y0)*e; applyT(); if(u<1) camRaf=requestAnimationFrame(st); else { drawOverlays(); if(curEvent) focusEvent(curEvent); } };
 camRaf=requestAnimationFrame(st);
}
function bboxOf(list){ let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(const p of list){ const b=p.getBBox(); x0=Math.min(x0,b.x);y0=Math.min(y0,b.y);x1=Math.max(x1,b.x+b.width);y1=Math.max(y1,b.y+b.height); } return x1<x0?null:{x:x0,y:y0,w:x1-x0,h:y1-y0}; }
const pad=(b,f)=>{ const w=b.w??b.width, h=b.h??b.height; return {x:b.x-w*(f-1)/2,y:b.y-h*(f-1)/2,w:w*f,h:h*f}; };

/* ---------- océan, fleuves, lacs, langues ---------- */
(function initBase(){
 const ml=GEO.mask; let h="";
 /* halo côtier : contour allégé (points espacés d'au moins 4 px, îlots écartés), 3 traits */
 const mlS=ml.split("M").filter(Boolean).map(r=>{ const p=r.replace(/Z/g,"").split("L").map(s=>s.split(",").map(Number)); if(p.length<10) return ""; const o=[p[0]]; let l=p[0];
  for(const q of p) if(Math.hypot(q[0]-l[0],q[1]-l[1])>=4){ o.push(q); l=q; } return o.length>3?"M"+o.map(q=>q.join(",")).join("L")+"Z":""; }).join("");
 /* 3/12/2026 : halo élargi (bleu soutenu au ras des côtes, qui s'éclaircit vers le large) ; les deux traits larges (wx) sont masqués en mode sombre */
 [[70,.07],[44,.1],[26,.14],[13,.2],[5,.34]].forEach(([w,o])=>h+=`<path d="${mlS}" class="wline${w>30?" wx":""}" style="stroke-width:${w};opacity:${o}"/>`);
 h+=`<path d="${G2.grat}" class="grat"/>`;
 const og=document.createElementNS("http://www.w3.org/2000/svg","g"); og.id="olbls"; og.innerHTML=G2.ocean.map(o=>`<text class="olbl" transform="translate(${o.x},${o.y}) rotate(${o.a})">${o.n}</text>`).join(""); world.insertBefore(og,world.firstChild);
 h+=`<path d="${ml}" class="landshadow"/>`;
 oceanG.innerHTML=h;
 let r="";
 G2.lakes.forEach((l,i)=>r+=`<path d="${l.d}" class="lake" data-y="${l.y}"/>`);
 G2.rivers.forEach(v=>r+=`<path d="${v.d}" class="river r${v.s<=3?0:v.s<=5?1:2}" vector-effect="non-scaling-stroke" style="stroke-width:${v.s<=3?1.7:v.s<=5?1.15:.75}"/>`);
 r+=`<path d="${G2.suez}" class="river canal" id="suez" vector-effect="non-scaling-stroke"/>`;
 r+=`<g id="rlab">${G2.rlab.map(l=>`<text class="rlbl" transform="translate(${l.x},${l.y}) rotate(${l.a})">${l.n}</text>`).join("")}</g>`;
 hydroG.innerHTML=r;
})();
/* ---------- fond pré-rendu en image : mer, halo et terres sont dessinés une fois (puis à chaque fin de zoom),
   et non plus à chaque changement d'année. En cas d'échec, le fond vectoriel (#bgmap) reste affiché. ---------- */
(function bgBitmap(){
 const wrap=svg.parentNode, cv=document.createElement("canvas"); cv.id="bgcv"; cv.setAttribute("aria-hidden","true"); wrap.insertBefore(cv,bgsvg);
 const M=.45; let ren=null, tm=null, seq=0;
 const fit=()=>{ const W=wrap.clientWidth, H=wrap.clientHeight, s=Math.min(W/GEO.W,H/GEO.H); return {W,H,s,ox:(W-GEO.W*s)/2,oy:(H-GEO.H*s)/2}; };
 function place(){ if(!ren) return false; const f=fit(), a=(f.s*k)/(ren.s*ren.k), bx=f.ox+f.s*tx-a*(ren.ox+ren.s*ren.tx), by=f.oy+f.s*ty-a*(ren.oy+ren.s*ren.ty), x0=bx-a*M*ren.W, y0=by-a*M*ren.H;
  cv.style.transform=`translate(${x0}px,${y0}px) scale(${a})`;
  return a>.85&&a<1.2&&x0<=0&&y0<=0&&x0+a*ren.W*(1+2*M)>=f.W&&y0+a*ren.H*(1+2*M)>=f.H; }   // l'image couvre encore la vue, à une échelle proche
 function render(){ const f=fit(); if(!f.W||!f.H) return; const dpr=Math.min(2,window.devicePixelRatio||1), cw=f.W*(1+2*M), ch=f.H*(1+2*M), my=++seq, st=Object.assign({k,tx,ty},f);
  const g=bgw.cloneNode(true), src=bgw.querySelectorAll("*"), dst=g.querySelectorAll("*");
  src.forEach((e,i)=>{ if(e.tagName==="g") return; const c=getComputedStyle(e), d=dst[i];
   d.setAttribute("style",`fill:${e.id==="sea"?"url(#sg)":c.fill};stroke:${c.stroke};stroke-width:${c.strokeWidth};opacity:${c.opacity};fill-opacity:${c.fillOpacity};stroke-linejoin:${c.strokeLinejoin};stroke-dasharray:${c.strokeDasharray}`);
   d.removeAttribute("class"); if(c.transform&&c.transform!=="none") d.setAttribute("transform",c.transform); });
  g.setAttribute("transform",`translate(${M*f.W+f.ox},${M*f.H+f.oy}) scale(${f.s}) translate(${tx},${ty}) scale(${k})`);
  const stops=[...document.querySelectorAll("#seagrad stop")].map(s=>getComputedStyle(s).stopColor);
  const str=`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(cw*dpr)}" height="${Math.round(ch*dpr)}" viewBox="0 0 ${cw} ${ch}"><defs><radialGradient id="sg" cx="48%" cy="48%" r="65%"><stop offset="0" stop-color="${stops[0]}"/><stop offset="1" stop-color="${stops[1]||stops[0]}"/></radialGradient></defs>${new XMLSerializer().serializeToString(g)}</svg>`;
  const img=new Image(); img.onload=()=>{ if(my!==seq) return; cv.width=Math.round(cw*dpr); cv.height=Math.round(ch*dpr); cv.style.width=cw+"px"; cv.style.height=ch+"px";
   cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height); ren=st; bgsvg.style.visibility="hidden"; place(); };
  img.onerror=()=>{ bgsvg.style.visibility=""; cv.style.display="none"; bgSync=null; };
  img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(str); }
 let besoin=false;   // fond redessiné seulement s'il ne couvre plus la vue, si l'échelle a trop changé, ou sur demande (taille, thème)
 bgSync=force=>{ besoin=!place()||force===true||besoin; clearTimeout(tm); if(besoin) tm=setTimeout(()=>{ besoin=false; render(); },200); };
 /* film : fond rendu d'avance pour la vue d'arrivée (dézoom ou déplacement), sans quoi ses bords manquent pendant le mouvement */
 window.bgPre=(K,X,Y)=>{ if(!bgSync) return; const o=[k,tx,ty]; k=K;tx=X;ty=Y; try{ render(); } finally{ [k,tx,ty]=o; } };
 if(window.ResizeObserver) new ResizeObserver(()=>{ bgSync&&bgSync(true); clearTimeout(window._rzT); window._rzT=setTimeout(()=>drawOverlays(),120); }).observe(wrap);
 try{ matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>bgSync&&bgSync(true)); new MutationObserver(()=>bgSync&&bgSync(true)).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme","class"]}); }catch(e){}
 render();
})();
function drawHydroYear(){
 hydroG.dataset.z=k<1.6?0:k<2.6?1:2;
 hydroG.style.display=opt("optRivers")?"":"none";
 hydroG.querySelectorAll(".lake").forEach(l=>{ const y=+l.dataset.y; l.style.display=y&&year<y?"none":""; });
 const sz=$("#suez"); if(sz) sz.style.display=year>=1869?"":"none";
 const sk=SKF(); const rl=$("#rlab"); if(rl) rl.style.display="none";
 world.querySelectorAll(".olbl").forEach(t=>t.style.fontSize=(14/sk)+"px");
}
function drawLang(){
 let h=""; for(const f of G2.lang) if(year>=f.y&&year<f.e) h+=`<path d="${f.d}" fill="${LANGS[f.g][1]}" class="lng"><title>${LANGS[f.g][0]}</title></path>`;
 for(const s of G2.spread) for(const v of s.v) if(year>=v.y&&year<v.e) h+=`<path d="${v.d}" class="spread" style="stroke:${s.c}"><title>${s.n}</title></path>`;
 langG.innerHTML=h;
}
const LCODE=CFG.lcode||{france:"fr",britain:"en",portugal:"pt",spain:"es",netherlands:"nl",usa:"en",russia:"ru",japan:"ja",italy:"it",greece:"el"};
const LWORD=typeof LANGWORDS==="undefined"?[]:Array.isArray(LANGWORDS)?LANGWORDS:Object.entries(LANGWORDS);
function offCodes(r){ if(!r||!r.ref) return ""; if(r.by&&LCODE[r.by]) return LCODE[r.by];
 if(r.ref.startsWith("M:")){ const m=MOD[r.ref.slice(2)]; if(!m) return ""; const c=[]; for(const [w,cd] of LWORD) if(m[4].includes(w)&&!c.includes(cd)) c.push(cd); return c.slice(0,3).join(" · "); }
 return ""; }
function langLegend(){ return `<h4>Familles de langues (schéma)</h4><div class="legend">${Object.values(LANGS).map(l=>`<div><span class="sw" style="background:${l[1]}"></span>${l[0]}</div>`).join("")}${G2.spread.map(s=>`<div><span class="sw" style="background:transparent;border:2px dashed ${s.c}"></span>${s.n}</div>`).join("")}</div><p class="note">Langues majoritaires à très grande échelle, contours schématiques ; sous les noms, langues officielles ou de l'administration à la date affichée (fr, en, pt…). ${CFG.langNote||"Sources : Glottolog ; Ethnologue ; Wikipédia, articles des familles citées."}</p>`; }

/* ---------- frise ---------- */
const pct=y=>((y-Y0)/(Y1-Y0))*100;
$("#eras").innerHTML=ERAS.map((e,i)=>`<button type="button" data-era="${i}" data-y="${e[0]}" style="width:${pct(Math.min(e[1],Y1))-pct(e[0])}%;--c:${e[3]}" title="${e[2]} (${e[0]}–${Math.min(e[1]-1,Y1)})" aria-label="Aller à l'ère : ${e[2]} (${e[0]}–${Math.min(e[1]-1,Y1)})"><span>${e[2]}</span></button>`).join("");
$("#eras").addEventListener("click",e=>{ const b=e.target.closest("button[data-era]"); if(!b) return; if(typeof intro!=="undefined"&&intro) introEnd(); stop(); hideEvent(); setYear(Math.max(Y0,+b.dataset.y)); });
function drawTicks(){
 const list=film?film.items:EV;
 $("#ticks").innerHTML=list.map((v,i)=>{ const T=v.kind==="global"?["Monde","#5a6b8c"]:(PTYPE[v.type]||PTYPE.politique); const nr=v.kind==="main"&&!v.rep;
  return `<button class="${nr?"nr":""}${v.kind==="global"?" gl":""}" style="left:${pct(v.y)}%;border-color:${T[1]}" data-y="${v.y}" data-i="${i}" data-mj="${typeof modeReady!=="undefined"&&modeReady&&MAJSET.size&&v.kind==="main"&&MAJSET.has(v.y+"|"+v.t)?1:0}" aria-label="${v.y} : ${v.t}" title="${v.y} · ${v.t}${nr?"":v.kind==="global"?" — ailleurs dans le monde":""}"></button>`; }).join("");
 $("#ticks").querySelectorAll("button").forEach(b=>b.onclick=e=>{ let tk=b; if(e&&e.clientX){ let best=1e9; for(const q of $("#ticks").children){ if(q.style.display==="none") continue; const r=q.getBoundingClientRect(); if(!r.width) continue; const d=Math.hypot(r.left+r.width/2-e.clientX,(r.top+r.height/2-e.clientY)*.5); if(d<best-.5){ best=d; tk=q; } } } stop(); const v=list[+tk.dataset.i]; setYear(v.y); if(v.kind==="global") showToast(v); else showEvent(v,false); });
 document.querySelectorAll(".ticks button").forEach(b=>b.classList.toggle("done",+b.dataset.y<=year));
 uxTicks(list);
}
$("#range").addEventListener("input",e=>{ const v=+e.target.value; if(typeof intro!=="undefined"&&intro) introEnd(); stop(); hideEvent(); setYear(v); });
$("#scale").innerHTML=[1000,1100,1200,1300,1400,1500,1600,1700,1800,1900,2026].map(y=>`<span style="left:${pct(y)}%">${y}</span>`).join("");
let fastT=0,fastTm=null;
function setYear(y){ if(intro) introEnd(); /* tout déplacement dans la frise (touche Espace, flèches, recherche, lien) ferme l'introduction : sinon ses tracés restaient mêlés à la carte */ const nw=performance.now(); if(nw-fastT<140){ document.body.classList.add("fast"); clearTimeout(fastTm); fastTm=setTimeout(()=>document.body.classList.remove("fast"),260); } fastT=nw;
 year=Math.max(Y0,Math.min(Y1,Math.round(y))); paint(); const yb=$("#ybub"); yb.textContent=year; yb.style.left=pct(year)+"%"; yb.parentNode.style.setProperty("--p",pct(year)+"%"); if(typeof m2Year==="function") m2Year(); if(film) $("#fbyear").textContent=year; }

/* ---------- cartes d'événement ---------- */
const card=$("#evcard");
function showEvent(v,auto){
 curEvent=v; lastEv=v; const T=PTYPE[v.type]||PTYPE.politique;
 let n=0, label;
 if(v.kind==="local"){ label=MOD[v.k][0]; n=focusPred(o=>o.lk===LKM[v.k]||(DETAIL[v.k]&&DETAIL[v.k].lks.includes(o.lk)),label); }
 else n=focusEvent(v);
 const list=navList(), idx=list.indexOf(v);
 const kindTxt=v.kind==="local"?`Chronologie détaillée · ${MOD[v.k][0]}`:(MAJSET.size&&!MAJSET.has(evKey(v))?"":"Majeur");
 const refName=v.kind==="local"?MOD[v.k][0]:nameOf(v.ref);
 const src=v.kind==="local"&&v.src?`<a class="btn" href="${v.src}" target="_blank" rel="noopener">Source</a>`:v.kind==="local"?`<a class="btn" href="https://fr.wikipedia.org/w/index.php?search=${encodeURIComponent((DETAIL[v.k]||{w:"Histoire de "+MOD[v.k][0]}).w)}" target="_blank" rel="noopener">Source : Wikipédia</a>`:(v.src?`<a class="btn" href="${v.src.split("|")[0]}" target="_blank" rel="noopener">Source : ${v.src.split("|")[1]||v.src.replace(/^https?:\/\/(www\.)?/,"").split("/")[0]}</a>`:"");
 const srcTxt=v.kind==="local"?(v.src?"Source":"Source : Wikipédia"):(v.src?"Source : "+(v.src.split("|")[1]||v.src.replace(/^https?:\/\/(www\.)?/,"").split("/")[0]):"");
 const srcUrl=v.kind==="local"?(v.src||"https://fr.wikipedia.org/w/index.php?search="+encodeURIComponent((DETAIL[v.k]||{w:"Histoire de "+MOD[v.k][0]}).w)):(v.src?v.src.split("|")[0]:"");
 const fn=refName.replace(/\s*\(.*\)$/,"");
 card.innerHTML=imgHTML(evKey(v),"evimg")+`<div class="evin"><div class="ey"><i class="evdot" style="background:${T[1]}"></i><b>${v.y}${v.y2&&v.y2!==v.y?"–"+v.y2:""}</b><span style="color:${T[1]}" class="evty">${T[0]}</span><span class="evkind">${kindTxt}</span><span class="evnav"><button class="btn" id="evprev" aria-label="Événement précédent" title="Événement précédent">‹</button>${idx>=0?`<span class="cnt">${idx+1}/${list.length}</span>`:""}<button class="btn" id="evnext" aria-label="Événement suivant" title="Événement suivant">›</button><button class="btn sigbtn" data-sig="ev" aria-label="Signaler une erreur sur cet événement" title="Signaler une erreur">${typeof akIcon==="function"?akIcon("drapeau",15):"⚑"}</button>${auto?"":`<button class="btn" id="evx" aria-label="Fermer" title="Fermer">×</button>`}</span></div><h3>${v.t}</h3>${v.x?`<p>${v.x}</p>`:""}<div class="row evacts">${auto?`<button class="btn pri" id="evgo">Continuer</button>`:""}${v.kind!=="local"&&!film?`<button class="btn" id="evf" title="Fiche : ${escA(fn)}" aria-label="Voir la fiche : ${escA(fn)}">Voir la fiche</button>`:""}<button class="btn sigbtn sigtel" data-sig="ev" aria-label="Signaler une erreur sur cet événement" title="Signaler une erreur">${typeof akIcon==="function"?akIcon("drapeau",16):"⚑"}</button>${srcUrl?`<a class="btn evsrc" href="${srcUrl}" target="_blank" rel="noopener" title="En savoir plus (nouvel onglet)">${srcTxt}</a>`:""}${EUROPE_ON&&(v.kind==="local"?EUK.has(v.k):v.eu)?atlasA("europe","Voir sur la carte d'Europe","annee="+v.y+"&mode="+MODE,"btn eulink"):""}${typeof XVERS!=="undefined"&&XVERS[evKey(v)]&&XNOM[XVERS[evKey(v)]]?atlasA(XVERS[evKey(v)],"Voir sur la carte "+XNOM[XVERS[evKey(v)]],"annee="+Math.max(1000,v.y)+"&mode="+MODE,"btn eulink"):""}</div>${imgCredit(evKey(v))}</div>${auto&&!$("#manual").checked?`<div class="bar"><i id="evbar"></i></div>`:""}`;
 card.dataset.key=evKey(v); card.hidden=false; placeCard(card,v); imgWire(card,()=>{ if(curEvent===v&&!card.hidden) placeCard(card,v); }); drawPins(); drawZones();
 if($("#evf")) $("#evf").onclick=()=>selectRef(v.ref,refName);
 $("#evprev").onclick=()=>stepEvent(-1); $("#evnext").onclick=()=>stepEvent(1);
 if($("#evx")) $("#evx").onclick=hideEvent;
 if($("#evgo")) $("#evgo").onclick=()=>{ const ce=curEvent; hideEvent(); waiting=null; loop.t=null; if(!playing) start(ce); };
 if(!film&&opt("optZoom")){ const hits=cur.feats.filter(o=>o.r&&o.r.ref&&evPred(v)(o)).map(o=>o.p); let b=bboxOf(hits);
  /* cartes à configuration evCentre : pas de zoom sur le territoire ou la ville, la carte se centre sur le lieu de l'événement
     (ou le centre du territoire) dans la zone libre, à l'échelle courante */
  if(CFG.evCentre){ const c=v.at||(b&&[b.x+b.w/2,b.y+b.h/2]); if(!c) return; const ev0=v;
   /* le lieu doit être dans la zone libre (entre l'année et le carton, hors des bords) : sinon la carte glisse juste assez pour l'y amener.
      Calcul différé : le carton n'a sa taille et sa place définitives qu'après sa mise en page. */
   setTimeout(()=>{ if(curEvent!==ev0) return;
    const wr=$("#mapwrap").getBoundingClientRect(), vb=svg.parentNode.getBoundingClientRect(), s0=Math.min(vb.width/GEO.W,vb.height/GEO.H); if(!s0) return;
    const cr=card.hidden?null:card.getBoundingClientRect(), top=Math.max(wr.top,$("#yearbig").getBoundingClientRect().bottom)+40;
    const bot=(cr&&cr.width&&cr.top>top+80?cr.top:wr.bottom)-40, x0=wr.left+60, x1=wr.right-60;
    /* position à l'écran calculée depuis la caméra (k, tx, ty) et non depuis le SVG, qui peut être en plein vol */
    const a=s0*k, sx=vb.left+(vb.width-GEO.W*s0)/2+s0*tx+c[0]*a, sy=vb.top+(vb.height-GEO.H*s0)/2+s0*ty+c[1]*a;
    const dx=sx<x0?x0-sx+40:sx>x1?x1-sx-40:0, dy=sy<top?top-sy+30:sy>bot?bot-sy-30:0;
    if(!dx&&!dy) return; if(!camBack) camBack={k,tx,ty};
    const kk=Math.max(1,k), w=GEO.W/(kk*1.15), h=GEO.H/(kk*1.15), cx=(GEO.W/2-tx)/k-dx/a, cy=(GEO.H/2-ty)/k-dy/a;
    flyTo({x:cx-w/2,y:cy-h/2,w,h},800,0,true); },150); return; }
  if(!b&&v.at) b={x:v.at[0]-60,y:v.at[1]-60,w:120,h:120};
  if(b&&b.w<GEO.W*.4&&b.h<GEO.H*.4){ if(!camBack) camBack={k,tx,ty};
   /* le carton occupe le bas de la carte : on cadre le lieu dans la partie restée libre au-dessus, pour qu'il ne soit pas caché */
   const pb=pad(b,2.2), wr=$("#mapwrap").getBoundingClientRect(), wh=wr.height||1;
   /* garder du contexte : jamais un zoom qui ne montre que la mer autour d'un îlot */
   { const mw=GEO.W*.3, mh=GEO.H*.3; if(pb.w<mw){ pb.x-=(mw-pb.w)/2; pb.w=mw; } if(pb.h<mh){ pb.y-=(mh-pb.h)/2; pb.h=mh; } }
   const cr=card.getBoundingClientRect();
   if(cr.width>wr.width*.6){ /* téléphone : le carton barre toute la largeur ; le lieu est cadré dans la bande libre entre l'horloge et le carton */
    const top=Math.max(wr.top,$("#yearbig").getBoundingClientRect().bottom+6), bot=Math.min(wr.bottom,cr.top-10), fh=bot-top;
    if(fh>70){ pb.y-=pb.h*(wh/fh-1)/2; pb.h*=wh/fh; flyTo(pb,800,(top+bot)/2-(wr.top+wh/2)); } else flyTo(pb,800); }
   else { /* ordinateur : marge en bas pour le carton, et en haut pour l'horloge (l'étiquette du lieu passait sous l'année) */
    const f=Math.min(.5,Math.max(0,(card.offsetHeight+24)/wh)), ft=Math.min(.22,Math.max(0,($("#yearbig").getBoundingClientRect().bottom-wr.top+14)/wh)), h0=pb.h; pb.h=h0/(1-f-ft); pb.y-=pb.h*ft; flyTo(pb,800); } }
  else if(b&&innerWidth<=820){ /* téléphone, grand territoire : pas de zoom, mais la carte glisse pour amener le territoire dans la bande libre au-dessus du carton (il restait caché dessous) */
   const wr=$("#mapwrap").getBoundingClientRect(), wh=wr.height||1, cr=card.getBoundingClientRect(), top=Math.max(wr.top,$("#yearbig").getBoundingClientRect().bottom+6), bot=Math.min(wr.bottom,cr.top-10);
   if(bot-top>70){ if(!camBack) camBack={k,tx,ty}; const W2=Math.max(b.w,GEO.W*.92), H2=Math.max(b.h,GEO.H*.92); flyTo({x:b.x+b.w/2-W2/2,y:b.y+b.h/2-H2/2,w:W2,h:H2},800,(top+bot)/2-(wr.top+wh/2),true); } else if(camBack) camHome(); }
  else if(camBack) camHome(); }
}
function camHome(){ if(!camBack) return; const c=camBack; camBack=null; const k0=k,x0=tx,y0=ty,t0=performance.now(); cancelAnimationFrame(camRaf);
 const st=t=>{ const u=Math.min(1,(t-t0)/700), e=1-(1-u)**3; k=k0+(c.k-k0)*e; tx=x0+(c.tx-x0)*e; ty=y0+(c.ty-y0)*e; applyT(); if(u<1) camRaf=requestAnimationFrame(st); else drawOverlays(); }; camRaf=requestAnimationFrame(st); }
function placeCard(el,v){
 if(el.hidden) return; const wrap=$("#mapwrap").getBoundingClientRect(); let x=null;
 const list=film?film.items:EV, i=v?list.indexOf(v):-1, b=i>=0?(q=>q&&q.offsetParent?q:null)($(`#ticks button[data-i="${i}"]`)):null; /* repère masqué (mode Essentiel, thèmes, Deux mondes) : position calculée sur la frise */
 if(b){ const r=b.getBoundingClientRect(); x=r.left+r.width/2; } else { const tr=$("#range").getBoundingClientRect(); x=tr.left+tr.width*pct(v?v.y:year)/100; }
 document.querySelectorAll("#ticks button.cur").forEach(q=>q.classList.remove("cur")); if(b&&el===card) b.classList.add("cur");
 const w=el.offsetWidth, mw=wrap.width; let left=x-wrap.left-w/2; left=Math.max(8,Math.min(mw-w-8,left));
 el.style.left=left+"px"; el.style.setProperty("--cx",Math.max(14,Math.min(w-14,x-wrap.left-left))+"px");
 if(el===card){ const cx=Math.max(14,Math.min(w-14,x-wrap.left-left)); $("#mapwrap").classList.add("evon"); $("#ybub").classList.add("ev");
  requestAnimationFrame(()=>{ const cr=card.getBoundingClientRect(), tb=b?b.getBoundingClientRect():$("#ybub").getBoundingClientRect(), L=$("#evlink");
   const top=cr.bottom, bot=b?tb.top+tb.height/2:tb.top; L.style.left=(wrap.left+left+cx-1+scrollX)+"px"; L.style.top=(top+scrollY)+"px"; L.style.height=Math.max(0,bot-top)+"px"; L.hidden=false; });
  card.classList.remove("pop"); void card.offsetWidth; card.classList.add("pop"); }
 const fc=$("#flagcard"); if(el===card&&!fc.hidden){ fc.style.bottom=(card.offsetHeight+26)+"px"; } else if(el===fc){ fc.style.bottom=(!card.hidden?card.offsetHeight+26:14)+"px"; }
}
addEventListener("resize",()=>{ if(!card.hidden&&curEvent) placeCard(card,curEvent); const fc=$("#flagcard"); if(!fc.hidden) placeCard(fc,{y:year}); });
function hideEvent(){ card.hidden=true; $("#evlink").hidden=true; $("#mapwrap").classList.remove("evon"); $("#ybub").classList.remove("ev"); document.querySelectorAll("#ticks button.cur").forEach(q=>q.classList.remove("cur")); const fc=$("#flagcard"); if(fc&&!fc.hidden) fc.style.bottom="14px"; curEvent=null; clearFocus(); drawPins(); drawZones(); if(!film) camHome(); }
function stepEvent(dir){
 stop(); const list=navList(); const i=curEvent?list.indexOf(curEvent):-1;
 let v; if(i>=0) v=list[i+dir]; else if(curEvent) v=dir>0?list.find(x=>x.y>curEvent.y):[...list].reverse().find(x=>x.y<curEvent.y); else v=dir>0?list.find(x=>x.y>year):[...list].reverse().find(x=>x.y<year);
 if(!v) return; setYear(v.y); showEvent(v,false);
}
/* influences extérieures : bandeau sans pause */
const toastG=$("#toasts");
function showToast(g){
 if([...toastG.children].some(c=>c.dataset.k===g.y+g.t)) return;
 const d=document.createElement("div"); d.className="toast"; d.dataset.k=g.y+g.t;
 d.innerHTML=`<button class="tx" aria-label="Fermer">×</button><div class="ey">🌍 AILLEURS DANS LE MONDE · ${g.y}${g.y2?"–"+g.y2:""}</div><b>${g.t}</b>${g.x?`<p>${g.x}</p>`:""}`;
 d.querySelector(".tx").onclick=()=>{ d.classList.add("out"); setTimeout(()=>d.remove(),400); };
 toastG.prepend(d); while(toastG.children.length>3) toastG.lastChild.remove();
}

/* ---------- lecture ----------
   fy : position de lecture (année décimale), ne recule jamais pendant une lecture.
   run.shown : événements déjà présentés depuis le dernier départ ; run.pos : dernière année posée par la lecture
   (si l'année affichée n'est plus celle-là, l'utilisateur a déplacé la frise : nouveau départ).
   Corrige : réaffichage du même événement après « Continuer » (dt négatif : l'horodatage de la trame suivante peut précéder
   celui du clic) ; événements de même année dont seul le premier était présenté ; événement sauté quand une fiche de suivi
   s'ouvrait la même année ; « Continuer » sans effet après une pause ; double boucle si start() était appelé deux fois. */
const PAUSE=4500; let fy=Y0, run={shown:new Set(),pos:null,film:null};
/* Pauses de lecture : événements dont l'entité est dessinée sur la carte (v.rep) ET tous les événements majeurs (MAJOR), même
   quand leur entité n'a pas de tracé à cette date (peuple sans tracé, puissance extérieure) : sans cela, le mode Essentiel
   sautait une partie des événements majeurs (86 sur 265 au 30/11). */
let lastEv=null;
const YMIN=()=>film?film.y0:Y0;
function pauseList(){ return (film?film.items.filter(x=>x.kind!=="global"):EV.filter(v=>v.rep||(modeReady&&MAJSET.has(v.y+"|"+v.t)))).filter(v=>!uxHidden(v)&&isMajor(v)); }
function navList(){ return (film?film.items.filter(x=>x.kind!=="global"):EV).filter(v=>!uxHidden(v)&&isMajor(v)); }
function toastList(){ if(MODE==="essentiel"&&!film) return []; return film?film.items.filter(x=>x.kind==="global"):GL.filter(g=>g.scope==="all"); }
const evKey=v=>v.y+"|"+v.t;
/* XVERS (données, facultatif) : événement → carte d'un autre continent où le suivre */
const XNOM={afrique:"d'Afrique",asie:"d'Asie",europe:"d'Europe",amnord:"d'Amérique du Nord",amsud:"d'Amérique du Sud",oceanie:"d'Océanie"};
function loop(t){
 if(!playing) return;
 const dt=Math.max(0,Math.min(.1,(t-(loop.t||t))/1000)); loop.t=t;
 if(waiting){ if(!$("#manual").checked){ waiting.el=(waiting.el||0)+dt*1000; const b=$("#evbar"); if(b) b.style.width=Math.min(100,waiting.el/PAUSE*100)+"%"; if(waiting.el>=PAUSE){ waiting=null; hideEvent(); } } return loop.raf=requestAnimationFrame(loop); }
 const list=pauseList(), quiet=!list.some(v=>v.y>fy&&v.y<fy+15), sp=(+$("#speed").value)*(film?.5:1)*(quiet?3:1), ny=Math.min(Y1+1,fy+dt*sp), yc=Math.floor(fy);
 for(const g of toastList()) if(g.y>fy&&g.y<=ny) showToast(g);
 const ym=YMIN(), ev=list.filter(v=>Math.max(v.y,ym)>=yc&&v.y<=ny&&!run.shown.has(v)).reduce((m,v)=>!m||v.y<m.y?v:m,null);
 if(ev){ const ey=Math.max(ev.y,ym); fy=Math.max(fy,ey); if(year!==ey) setYear(ey); run.pos=year; if(!playing) return; run.shown.add(ev); showEvent(ev,true); waiting={el:0}; return loop.raf=requestAnimationFrame(loop); }
 fy=ny; if(Math.floor(fy)!==year) setYear(Math.floor(fy)); run.pos=year;
 if(!playing) return;
 if(fy>=Y1){ stop(); document.dispatchEvent(new CustomEvent("atlas:fin")); return; }
 loop.raf=requestAnimationFrame(loop);
}
/* from : événement affiché au moment du départ (ceux de la même année placés avant lui, et lui-même, ne sont pas rejoués) */
function start(from){
 if(intro) introEnd();
 const list=pauseList(), resume=run.pos===year&&run.film===film;
 if(year>=Y1&&!(resume&&list.some(v=>v.y===year&&!run.shown.has(v)))){ year=film?film.y0:Y0; prevYear=year; run.pos=null; setYear(year); }
 if(run.pos!==year||run.film!==film){ /* départ après un déplacement : les événements de l'année courante sont présentés, sauf ceux déjà vus (l'événement affiché
     ou le dernier affiché cette année-là, et ceux qui le précèdent) */
  const base=film?film.items:EV, f=from||(lastEv&&lastEv.y===year?lastEv:null), fi=f?base.indexOf(f):-1, debut=year<=YMIN(); /* au tout début, les événements datés d'avant la frise sont présentés aussi */
  run={shown:new Set(list.filter(v=>(fi>=0&&base.indexOf(v)<=fi)||(v.y<year&&!debut))),pos:year,film}; }
 fy=Math.max(year,run.pos===year&&Math.floor(fy)===year?fy:year); playing=true; waiting=null; loop.t=null; hideFlag(); $("#playicon").innerHTML='<path d="M4 3h4v14H4zM12 3h4v14h-4z"/>'; $("#play").setAttribute("aria-label","Pause"); document.body.classList.add("playing");
 cancelAnimationFrame(loop.raf); loop.raf=requestAnimationFrame(loop); }
function stop(){ playing=false; waiting=null; cancelAnimationFrame(loop.raf); $("#playicon").innerHTML='<path d="M5 3l12 7-12 7z"/>'; $("#play").setAttribute("aria-label","Lecture"); document.body.classList.remove("playing"); }
$("#play").onclick=()=>{ if(playing) stop(); else { const ce=curEvent; hideEvent(); start(ce); } };
$("#prevev").onclick=()=>stepEvent(-1); $("#nextev").onclick=()=>stepEvent(1);
document.addEventListener("keydown",e=>{ if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&e.target.type!=="range") return;
 if(e.code==="Space"&&e.target===document.body){ e.preventDefault(); $("#play").click(); }
 if(e.key==="ArrowRight"&&e.target.type!=="range"){ e.preventDefault(); stepEvent(1); } if(e.key==="ArrowLeft"&&e.target.type!=="range"){ e.preventDefault(); stepEvent(-1); }
 if(e.key==="Escape"){ if(!$("#sres").hidden) closeSearch(); else if(film) endFilm(); else hideEvent(); } });

/* ---------- mode « histoire d'un pays » ---------- */
/* pays actuels couverts par une entité, sur toute son extension historique (échantillonnage de points) */
const COVER={};
// fédérations coloniales : composition historique (le polygone du jeu de données est imprécis)
const COVERFIX=CFG.coverFix||{};
function coverOf(s){
 if(!s||!s.ref) return [];
 if(s.ref.startsWith("M:")) return [{k:s.ref.slice(2),p:1}];
 const id=s.ref+"|"+s.lk; if(COVER[id]) return COVER[id];
 if(COVERFIX[s.lk]) return COVER[id]=COVERFIX[s.lk].map(k2=>({k:k2,p:null}));
 const tmp=document.createElementNS(NS,"g"); tmp.setAttribute("visibility","hidden"); world.appendChild(tmp); const paths=[];
 for(const key of ORDER){ const y0=key==="modern"?(CFG.modernFrom||1945):+key; for(const f of GEO.snaps[key]){ const lk=lkOf(f,key); const r=resolve(f,key,y0); if(lk===s.lk||(!POWERS[s.ref]&&r.ref===s.ref)){ const p=document.createElementNS(NS,"path"); p.setAttribute("d",f.d); tmp.appendChild(p); paths.push(p); } } }
 const cnt={}; let tot=0;
 if(paths.length){ let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(const p of paths){ const b=p.getBBox(); x0=Math.min(x0,b.x);y0=Math.min(y0,b.y);x1=Math.max(x1,b.x+b.width);y1=Math.max(y1,b.y+b.height); }
  const N=34, pt=svg.createSVGPoint(), mb={}; for(const k2 in MP) mb[k2]=MP[k2].getBBox();
  for(let a=0;a<N;a++) for(let c=0;c<N;c++){ pt.x=x0+(a+.5)*(x1-x0)/N; pt.y=y0+(c+.5)*(y1-y0)/N;
   if(!paths.some(p=>p.isPointInFill(pt))) continue;
   for(const k2 in MP){ const b=mb[k2]; if(pt.x<b.x||pt.x>b.x+b.width||pt.y<b.y||pt.y>b.y+b.height) continue; if(MP[k2].isPointInFill(pt)){ cnt[k2]=(cnt[k2]||0)+1; tot++; break; } } } }
 tmp.remove();
 let out=Object.entries(cnt).map(([k2,n])=>({k:k2,p:n/tot})).filter(o=>o.p>=.04&&MOD[o.k]).sort((a,b)=>b.p-a.p);
 if(!out.length){ const k2=countryOf(s); if(k2) out=[{k:k2,p:1}]; }
 return COVER[id]=out;
}
function startFilm(arg,label){
 stop(); hideEvent(); hideFlag();
 const keys=Array.isArray(arg)?arg:[arg], key=keys[0];
 const lks=new Set(); keys.forEach(k2=>{ lks.add(LKM[k2]); (DETAIL[k2]?DETAIL[k2].lks:[]).forEach(l=>lks.add(l)); }); if(sel&&sel.lk) lks.add(sel.lk);
 const items=[];
 for(const k2 of keys){ const D=DETAIL[k2];
  if(D) for(const e of D.ev) items.push({y:e[0],y2:e[1]||0,type:TCODE[e[2]]||"politique",t:e[3],x:e[4],at:project(e[5],e[6]),r:e[7]||0,src:e[8]?(e[8].startsWith("w:")?"https://fr.wikipedia.org/w/index.php?search="+encodeURIComponent(e[8].slice(2)):e[8].startsWith("e:")?"https://en.wikipedia.org/w/index.php?search="+encodeURIComponent(e[8].slice(2)):e[8]):null,kind:"local",k:k2});
  const m=MOD[k2]; if(m[1]&&m[1]>=Y0&&!(D&&D.ev.some(e=>e[2]==="i"))){ const b=MP[k2].getBBox(); items.push({y:Math.floor(m[1]),y2:0,type:"independance",t:(CFG.indep&&CFG.indep[k2])?CFG.indep[k2][0]:`Indépendance : ${m[0]}`,x:(CFG.indep&&CFG.indep[k2])?CFG.indep[k2][1]:fmtInd(m[1]),at:[b.x+b.width/2,b.y+b.height/2],r:0,kind:"local",k:k2}); } }
 for(const v of EV){ const p=evPred(v); const hit=(v.fx&&v.fx.some(l=>lks.has(l)))||lks.has(v.ref)||keys.some(k2=>v.ref==="M:"+k2)||GEO.snaps[snapFor(v.y)].some(f=>lks.has(lkOf(f,snapFor(v.y)))&&p({f,lk:lkOf(f,snapFor(v.y)),r:resolve(f,snapFor(v.y),v.y)}));
  if(hit&&!items.some(i=>i.y===v.y&&i.kind==="local")) items.push(v); }
 for(const g of GL) if(keys.some(k2=>inScope(g,k2))) items.push(g);
 items.sort((a,b)=>a.y-b.y||(a.kind==="global")-(b.kind==="global"));
 let pres=Y1; for(const k2 of ORDER){ const y0=k2==="modern"?(CFG.modernFrom||1945):+k2; if(GEO.snaps[k2].some(f=>lks.has(lkOf(f,k2)))){ pres=y0; break; } }
 const firstLocal=items.find(i=>i.kind!=="global"); const y0=Math.max(Y0,Math.min(pres,firstLocal?firstLocal.y:Y1)-3);
 const name=keys.length>1?(label||"Région"):MOD[key][0];
 film={key,keys,lks,items,y0,name};
 const ref=document.createElementNS(NS,"path"); ref.setAttribute("d",keys.map(k2=>GEO.snaps.modern.find(f=>f.n===k2).d).join("")); ref.setAttribute("class","filmref"); ref.setAttribute("vector-effect","non-scaling-stroke"); ref.id="filmref"; $("#hydro").after(ref);
 if(!sel||!lks.has(sel.lk)) sel={lk:LKM[key],ref:"M:"+key,label:MOD[key][0],sig:null,pt:null,log:[]};
 $("#filmbar").hidden=false; $("#fbname").textContent=name; document.body.classList.add("filming");
 drawTicks(); setYear(y0); if(sel){ const o=mainOfLk(sel.lk); sel.sig=o?sigOf(o):null; sel.log=[]; }
 flyTo(pad(bboxOf(keys.map(k2=>MP[k2])),keys.length>1?1.25:1.7),1200,0,true);
 setTimeout(()=>start(),1300);
}
function endFilm(){ stop(); hideEvent(); film=null; const fr=$("#filmref"); if(fr) fr.remove(); $("#filmbar").hidden=true; document.body.classList.remove("filming"); drawTicks(); camBack=null; flyTo(null,900); paint(); }
$("#fbx").onclick=endFilm;
function filmHTML(){
 const f=film; return `<div class="chrono"><div class="chhead"><b>Chronologie détaillée${f.keys.length>1?" · "+f.name:""}</b><button class="btn" id="filmx">Quitter le mode pays</button></div><ol>${f.items.map((it,i)=>{ const T=it.kind==="global"?["Monde","#5a6b8c"]:(PTYPE[it.type]||PTYPE.politique); const now=curEvent===it||(it.kind==="global"&&it.y===year);
  return `<li class="${it.y<=year?"past":""}${now?" now":""}"><button data-fi="${i}"><i style="background:${T[1]}"></i><span class="cy">${it.y}${it.y2&&it.y2!==it.y?"–"+String(it.y2).slice(-2):""}</span><span>${it.kind==="global"?"🌍 ":""}${f.keys.length>1&&it.k?`<em class="ck">${MOD[it.k][0]}</em> `:""}${it.t}</span></button></li>`; }).join("")}</ol><p class="note">${f.keys.length>1?`${f.keys.length} pays actuels · `:""}${f.items.filter(i=>i.kind==="local").length} repères locaux, événements majeurs liés et influences extérieures (🌍). Densité inégale selon les pays, à l'image des sources.</p></div>`;
}

/* ---------- recherche ---------- */
const norm=s=>{ let o="",map=[]; for(let i=0;i<s.length;i++){ const c=s[i].normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase(); for(const ch of c){ o+=ch; map.push(i); } } return {o,map}; };
const IDX=[];
function addIdx(kind,label,sub,raw,act){ const n=norm(label+" — "+raw); IDX.push({kind,label,sub,raw:label+" — "+raw,n:n.o,map:n.map,act}); }
for(const id in ENT){ const e=ENT[id]; if(!e.d&&!e.cap) continue; addIdx("Royaume / entité",e.n,e.d||"",[e.d,e.cap,e.agr,e.eco,e.ric,e.rel,e.lng,e.soc,e.ori,e.chu,e.col,SYM[id]].filter(Boolean).join(" · "),()=>gotoRef(id)); }
for(const id in POWERS){ const e=POWERS[id]; addIdx("Puissance extérieure",e.n,e.d,[e.cap,e.agr,e.eco,e.ric,e.rel,e.lng,e.soc,e.ori,e.chu,e.col].join(" · "),()=>gotoRef(id)); }
for(const key in MOD){ const m=MOD[key]; addIdx("Pays actuel",m[0],m[1]?"Indépendance "+Math.floor(m[1]):"",[m[3],m[4],m[5],m[6],m[7]].join(" · "),()=>gotoRef("M:"+key)); }
EV.forEach(v=>addIdx("Événement majeur",v.t,String(v.y),v.x,()=>{ stop(); setYear(v.y); showEvent(v,false); }));
for(const key in DETAIL) DETAIL[key].ev.forEach(e=>addIdx("Chronologie · "+MOD[key][0],e[3],String(e[0]),e[4],()=>{ gotoRef("M:"+key,true); startFilmAt(key,e[0]); }));
GL.forEach(g=>addIdx("Ailleurs dans le monde",g.t,String(g.y),g.x,()=>{ stop(); setYear(g.y); showToast(g); }));
function gotoRef(ref,quiet){
 /* « présent » = un tracé réellement attribué à cette entité à cette date (un tracé encore sans État portait le même nom interne : la recherche zoomait dessus sans ouvrir de fiche) */
 stop(); hideEvent(); const ici=o=>o.r&&o.r.ref&&(o.r.ref===ref||o.lk===ref), here=cur.feats.some(ici);
 if(!here){ let y=ref.startsWith("M:")?Math.max((CFG.modernFrom||1945),year):(FIRST[ref]??year); if(ref.startsWith("M:")&&year<(CFG.modernFrom||1945)) y=Math.max(1960,Math.ceil(CFG.modernFrom||1945)); setYear(y); }
 if(!quiet) selectRef(ref,nameOf(ref)); else selectRef(ref,nameOf(ref));
 const o=cur.feats.find(ici); if(o&&!film){ const b=o.p.getBBox(); if(b.width<GEO.W*.45){ if(!camBack) camBack={k,tx,ty}; /* la vue d'avant revient à la fermeture de la fiche */ flyTo(pad(b,2.4),800); } }
}
function startFilmAt(key,y){ startFilm(key); setTimeout(()=>{ stop(); setYear(y); const it=film&&film.items.find(i=>i.y===y&&i.kind==="local"); if(it) showEvent(it,false); },1400); }
const sin=$("#q"), sres=$("#sres"); let hits=[], hi=0;
function closeSearch(){ sres.hidden=true; }
function runSearch(){
 const q=norm(sin.value.trim()).o; if(q.length<2){ sres.hidden=true; return; }
 const toks=q.split(/\s+/).filter(Boolean);
 hits=IDX.filter(it=>toks.every(t=>it.n.includes(t))).map(it=>{ const nl=norm(it.label).o; return {it,score:(nl.includes(q)?0:1)+(nl.startsWith(q)?-1:0)}; }).sort((a,b)=>a.score-b.score).slice(0,30).map(x=>x.it);
 hi=0; if(!hits.length){ sres.innerHTML=`<div class="none">Aucun résultat pour « ${sin.value.replace(/</g,"")} »</div>`; sres.hidden=false; return; }
 sres.innerHTML=hits.map((it,i)=>{ const p=it.n.indexOf(toks[0]); let snip=""; if(p>=0){ const a=it.map[p], b=it.map[Math.min(it.map.length-1,p+toks[0].length-1)]+1; const s0=Math.max(0,a-50), s1=Math.min(it.raw.length,b+70); const esc=s=>s.replace(/</g,"&lt;"); snip=(s0>0?"…":"")+esc(it.raw.slice(s0,a))+"<mark>"+esc(it.raw.slice(a,b))+"</mark>"+esc(it.raw.slice(b,s1))+(s1<it.raw.length?"…":""); }
  return `<button class="hit${i===0?" on":""}" data-h="${i}"><span class="hk">${it.kind}${it.sub?" · "+it.sub:""}</span><b>${it.label.replace(/</g,"&lt;")}</b><span class="hs">${snip}</span></button>`; }).join("");
 sres.hidden=false; sres.querySelectorAll(".hit").forEach(b=>b.onclick=()=>{ const it=hits[+b.dataset.h]; closeSearch(); sin.blur(); it.act(); });
}
sin.addEventListener("input",runSearch);
sin.addEventListener("keydown",e=>{ const bs=sres.querySelectorAll(".hit"); if(e.key==="ArrowDown"||e.key==="ArrowUp"){ e.preventDefault(); if(!bs.length) return; bs[hi].classList.remove("on"); hi=(hi+(e.key==="ArrowDown"?1:-1)+bs.length)%bs.length; bs[hi].classList.add("on"); bs[hi].scrollIntoView({block:"nearest"}); }
 if(e.key==="Enter"&&hits[hi]){ closeSearch(); sin.blur(); hits[hi].act(); } });
document.addEventListener("pointerdown",e=>{ if(!e.target.closest(".search")) closeSearch(); });

["optFlags","optPins","optLabels","optRivers"].forEach(id=>$("#"+id).onchange=()=>{ if(!trans) drawOverlays(); });
$("#optFollow").onchange=()=>{ if(sel) renderNow(); };
$("#langbtn").onclick=()=>{ const target=isLang()?"pol":"lang"; document.querySelector(`input[name="fillmode"][value="${target}"]`).checked=true; document.querySelector('input[name="fillmode"]:checked').onchange(); };

/*UX*/
if(innerWidth>820) panel.classList.remove("shut");
drawTicks();
setYear(Y0); uxRestore();
let seen=false; try{ seen=localStorage.getItem(CFG.key+"-intro-vue")==="1"; }catch(e){}
if(!seen&&!HASHED) setTimeout(introStart,400);
window.__atlas={modKeys:()=>Object.keys(MOD).filter(k=>DETAIL[k]),get mode(){return MODE},setMode,pauseKeys:()=>pauseList().map(evKey),evKeys:()=>EV.map(evKey),evSlug,playState:()=>({playing,waiting:!!waiting,fy,year}),start,stop,get curEvent(){return curEvent?evKey(curEvent):null},majorOrphelins:MAJ_ORPHELINS,images:Object.keys(IMGS),tours:TOURS.map(t=>t.id||null),tourGo:uxTourGo,get tour(){return uxTour},hash:uxHash,links:ATLAS_LINKS,gotoRef,coverOf,annotate,gContent,introStart,introGo:i=>introGo(i),get intro(){return intro},project,get year(){return year},setYear,showEv:k=>{const v=EV.find(v=>evKey(v)===k);if(v){setYear(v.y);showEvent(v);}return !!v},get cur(){return cur},get sel(){return sel},startFilm,get film(){return film},countryOf};
/* ---------- encarts : zones agrandies (ex. Antilles) ----------
   Un cadre cliquable sur la carte entière ; le clic zoome en douceur sur la zone (géométrie réelle, non déformée) ;
   le bouton « Carte entière » ou le dézoom ramènent à la vue d'ensemble. */
(function(){ if(!CFG.insets||!CFG.insets.length) return;
 const g=document.createElementNS(NS,"g"); g.id="insetsG"; world.appendChild(g);
 const boxOf=([w,s,e,n])=>{ const P=[]; for(let i=0;i<=10;i++){ const t=i/10; P.push(project(w+(e-w)*t,s),project(w+(e-w)*t,n),project(w,s+(n-s)*t),project(e,s+(n-s)*t)); }
  const xs=P.map(p=>p[0]), ys=P.map(p=>p[1]), x=Math.min(...xs), y=Math.min(...ys); return {x,y,w:Math.max(...xs)-x,h:Math.max(...ys)-y}; };
 CFG.insets.forEach(I=>{ I.box=boxOf(I.b); I.k=Math.min((CFG.maxK||6),Math.min(GEO.W/(I.box.w*1.15),GEO.H/(I.box.h*1.15))); });
 const st=document.createElement("style"); st.textContent=`#insetsG .ins{cursor:pointer}#insetsG .ins rect.fr{fill:rgba(255,255,255,.04);stroke:var(--ink);stroke-opacity:.55;stroke-dasharray:6 4}#insetsG .ins:hover rect.fr{fill:rgba(255,255,255,.14);stroke-opacity:.9}#insetsG .ins rect.pl{fill:var(--panel);stroke:var(--rule)}#insetsG .ins text{font:600 12px var(--f-sans,system-ui);fill:var(--ink)}.insback{position:absolute;left:12px;bottom:14px;z-index:7;display:none;align-items:center;gap:6px;background:var(--ink);color:var(--panel);border:0;border-radius:999px;padding:7px 14px;font:600 13px var(--f-sans,system-ui);cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25)}.insback.on{display:inline-flex}`;
 document.head.appendChild(st);
 const back=document.createElement("button"); back.type="button"; back.className="insback"; back.textContent="← Carte entière"; svg.parentNode.appendChild(back);
 let active=null;
 function draw(){ const inIntro=typeof intro!=="undefined"&&intro; let h="";
  const PL=[]; if(!inIntro) CFG.insets.forEach((I,i)=>{ if(k>=I.k*.8||k<(I.minK||1)) return; const u=UPX()/k, b=I.box, tw=(I.n.length+10)*6.6+16, W=tw*u, Hh=19*u, TB=window.TXTB||[];
   const C=[[b.x+b.w-W,b.y-Hh-3*u],[b.x+b.w+3*u,b.y],[b.x,b.y-Hh-3*u],[b.x+b.w-W-4*u,b.y+4*u],[b.x+b.w-W-4*u,b.y+b.h-Hh-4*u]];
   for(let t=0;t<=1.0001;t+=.25){ C.push([b.x+(b.w-W)*t,b.y-Hh-3*u],[b.x+(b.w-W)*t,b.y+b.h+3*u]); }
   /* écran : l'étiquette ne doit pas passer sous la recherche, les boutons du haut ou le panneau (relecture de décembre 2026, Hawaï) */
   const M=g.getScreenCTM(), UI=[...document.querySelectorAll("header.top .search, .modesw, #m2theme, .ak-brand, #panel:not(.shut), .uxchg:not([hidden])")].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect());
   const ecran=([x,y])=>{ if(!M) return true; const a=M.a*x+M.c*y+M.e, b=M.b*x+M.d*y+M.f, w=W*M.a, h=Hh*M.d; return !UI.some(q=>a<q.right&&a+w>q.left&&b<q.bottom&&b+h>q.top); };
   const free=([x,y])=>!TB.some(q=>x<q.x1&&x+W>q.x0&&y<q.y1&&y+Hh>q.y0)&&!PL.some(q=>x<q[0]+W&&x+W>q[0]&&y<q[1]+Hh&&y+Hh>q[1])&&ecran([x,y]); const P=C.find(free); if(P) PL.push(P); const [px,py]=P||[NaN,NaN];
   h+=`<g class="ins" data-i="${i}" role="button" tabindex="0" aria-label="Agrandir : ${I.n}"><rect class="fr" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="${6*u}" style="stroke-width:${1.4*u}px;stroke-dasharray:${6*u} ${4*u}"/>`+
      (isNaN(px)?`<title>${I.n} — agrandir</title>`:`<g transform="translate(${px},${py}) scale(${u})"><rect class="pl" width="${tw}" height="19" rx="9.5"/><text x="11" y="13.5">${I.n} ⤢ agrandir</text></g>`)+`</g>`; });
  g.innerHTML=h;
  /* boîtes des étiquettes « … agrandir » : les étiquettes de flèches et d'événements (arrows.js) les évitent (relecture de décembre 2026) */
  window.INSB=[...g.querySelectorAll(".ins > g")].map(e=>{ const r=e.getBBox(), m=e.getAttribute("transform").match(/translate\(([-\d.e]+),([-\d.e]+)\) scale\(([-\d.e]+)\)/); if(!m) return null; const x=+m[1],y=+m[2],s=+m[3]; return {x0:x,y0:y,x1:x+r.width*s,y1:y+r.height*s}; }).filter(Boolean);
  if(active&&k<active.k*.6){ active=null; } back.classList.toggle("on",!!active&&!inIntro); }
 function enter(I){ active=I; userCam(); flyTo(I.box,1000,0,true); back.classList.add("on"); }
 g.addEventListener("click",e=>{ const t=e.target.closest(".ins"); if(!t) return; e.stopPropagation(); enter(CFG.insets[+t.dataset.i]); });
 g.addEventListener("keydown",e=>{ if(e.key!=="Enter"&&e.key!==" ") return; const t=e.target.closest(".ins"); if(t){ e.preventDefault(); enter(CFG.insets[+t.dataset.i]); } });
 back.onclick=()=>{ active=null; back.classList.remove("on"); userCam(); flyTo(null,1000); };
 const _d=drawOverlays; drawOverlays=function(){ const r=_d.apply(this,arguments); draw(); return r; };
 draw();
})();
/*TW*/
})();
