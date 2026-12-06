(()=>{
const $=s=>document.querySelector(s), NS="http://www.w3.org/2000/svg";
// drapeaux : une adresse blob par drapeau, décodée une fois ; les étiquettes ne réécrivent plus jusqu'à 500 Ko de texte SVG à chaque zoom
{ const vu=new Map(); for(const k in FLAGS){ const v=FLAGS[k]; if(typeof v!=="string"||!v.startsWith("data:image/svg+xml,")) continue; if(!vu.has(v)){ let t=v.slice(19); try{ t=decodeURIComponent(t); }catch(e){} try{ vu.set(v,URL.createObjectURL(new Blob([t],{type:"image/svg+xml"}))); }catch(e){ vu.set(v,v); } } FLAGS[k]=vu.get(v); } }
const Y0=CFG.Y0||1000,Y1=CFG.Y1||2026, SNAPS=CFG.SNAPS, ORDER=[...SNAPS.map(String),"modern"];
const PAL=["#b78a5b","#8f9e5b","#6c8f88","#a86e55","#c3a067","#9a8768","#5f8064","#ad7d4c","#86705a","#a59a58","#6b889a","#ab8778","#7e9472","#b36a6a","#8a7aa0","#c08d3c","#5d7d8c","#9d6b45"];
const ERAS=CFG.ERAS;
const PTYPE={conflit:["Conflit","#b8322a","M3 3l10 10M13 3L3 13M2 11l3 3M11 14l3-3"],conquete:["Conquête","#6b4aa8","M3 13L12 4M7 4h5v5"],fondation:["Fondation","#a77b12","M3 12h10M3 12l1-7 3 4 1-5 1 5 3-4 1 7"],
 independance:["Indépendance","#2c7a4b","M4 14V2M4 3h8l-2 3 2 3H4"],politique:["Politique","#3d5f8f","M4 13h8M5 13V7M8 13V7M11 13V7M3 6l5-3 5 3z"],economie:["Économie","#8a6a2a","M8 3v10M5 5h4.5a2 2 0 0 1 0 4H6.5a2 2 0 0 0 0 4H11"]};
const reduced=matchMedia("(prefers-reduced-motion:reduce)").matches;
const hash=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return Math.abs(h)};
const opt=id=>$("#"+id).checked;

/* projection (azimutale équivalente de Lambert, identique au calcul des frontières) */
const R=Math.PI/180, dL=CFG.ROT[0]*R, dP=CFG.ROT[1]*R;
function project(lon,lat){
 if(PROJ.m){ // Mercator centré sur PROJ.lon0 (carte marine)
  let l=(lon-PROJ.lon0)*R; l=Math.atan2(Math.sin(l),Math.cos(l)); const p=Math.max(-85,Math.min(85,lat))*R;
  return [PROJ.t[0]+PROJ.s*l, PROJ.t[1]-PROJ.s*Math.log(Math.tan(Math.PI/4+p/2))]; }
 let l=lon*R+dL, p=lat*R; const x0=Math.cos(l)*Math.cos(p), y0=Math.sin(l)*Math.cos(p), z0=Math.sin(p);
 const kk=z0*Math.cos(dP)+x0*Math.sin(dP); l=Math.atan2(y0,x0*Math.cos(dP)-z0*Math.sin(dP)); p=Math.asin(kk);
 const s=Math.sqrt(2/(1+Math.cos(l)*Math.cos(p)));
 return [PROJ.t[0]+PROJ.s*s*Math.cos(p)*Math.sin(l), PROJ.t[1]-PROJ.s*s*Math.sin(p)];
}
// EVENTS : [année, titre, texte, entité, source, type, lon, lat, fin, cadrage]
/* Épisodes relevant surtout de l'histoire européenne : lien vers la carte d'Europe (jamais sur la carte d'Europe elle-même).
   CFG.euKeys : pays actuels (clés de MOD) dont la chronologie locale renvoie aussi à l'Europe. */
const EUROPE_ON=CFG.key!=="europe", EUROPE_URL=EUROPE_ON?ATLAS_LINKS.europe:"", EUK=new Set(CFG.euKeys||[]), EUT=/conférence de Berlin|congrès de Vienne|traité de Versailles|Révolution russe|révolution d'Octobre|chute du mur|guerre de Crimée/i;
function isEuro(lon,lat){ return EUROPE_ON&&lon!=null&&lon>-25&&((lat>=44.5&&lon<=60)||(lon<29.5&&lat>=38)); } /* lon>-25 : sans cette borne, tout le nord de l'Amérique passait pour européen */
const EV=EVENTS.map(e=>({eu:EUROPE_ON&&(isEuro(e[6],e[7])||EUT.test(e[1])),y:e[0],t:e[1],x:e[2],ref:e[3],src:e[4]?(Array.isArray(e[4])?e[4][1]+"|"+e[4][0]:e[4].startsWith("w:")?"https://fr.wikipedia.org/w/index.php?search="+encodeURIComponent(e[4].slice(2))+"|Wikipédia":e[4].startsWith("e:")?"https://en.wikipedia.org/w/index.php?search="+encodeURIComponent(e[4].slice(2))+"|Wikipedia (en)":e[4]):"",type:e[5]||"politique",at:e[6]!=null?project(e[6],e[7]):null,y2:e[8]||0,fx:e[9]||null})).sort((a,b)=>a.y-b.y);
EV.forEach(v=>{ if(v.at&&(v.at[0]<-40||v.at[0]>GEO.W+40||v.at[1]<-40||v.at[1]>GEO.H+40)) v.at=null; }); // lieu hors cadre (ex. Paris, Gallipoli) : fiche sans épingle


let year=Y0, prevYear=Y0, playing=false, sel=null, k=1, tx=0, ty=0, waiting=null, curEvent=null, film=null, camBack=null;
const zonesG=$("#zones"), hydroG=$("#hydro"), langG=$("#langL"), oceanG=$("#ocean");
const svg=$("#map"), world=$("#world"), layers=$("#layers"), labels=$("#labels"), defs=$("#defs"), focusG=$("#focus"), flagsG=$("#flags"), pinsG=$("#pins");
/* taille des textes à l'écran : constante quel que soit l'appareil (unités de carte par pixel), légère croissance au zoom */
function UPX(){ const m=svg.getScreenCTM&&svg.getScreenCTM(); const a=m&&m.a?m.a:1; return Math.max(.5,Math.min(3,1/a)); }
function SKF(){ return Math.pow(k,.8)/UPX(); }
svg.setAttribute("viewBox",`0 0 ${GEO.W} ${GEO.H}`);
/* fond statique (mer, halo côtier, terres) sur un calque séparé : il n'est pas redessiné quand l'année change */
const bgsvg=document.createElementNS("http://www.w3.org/2000/svg","svg"), bgw=document.createElementNS("http://www.w3.org/2000/svg","g");
bgsvg.id="bgmap"; bgsvg.setAttribute("viewBox",`0 0 ${GEO.W} ${GEO.H}`); bgsvg.setAttribute("aria-hidden","true"); bgsvg.appendChild(bgw);
["#sea","#ocean","#basemask"].forEach(s=>bgw.appendChild($(s))); svg.parentNode.insertBefore(bgsvg,svg);
$("#basemask").setAttribute("d",GEO.mask);
defs.innerHTML='<radialGradient id="seagrad" cx="48%" cy="48%" r="65%"><stop offset="0" style="stop-color:var(--sea)"/><stop offset="1" style="stop-color:var(--sea2)"/></radialGradient><filter id="gray"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".7"/></feComponentTransfer></filter>';

/* ---------- couleurs, noms ---------- */
function colorOf(id){ if(id&&id.startsWith("M:")&&typeof MCOL!=="undefined"){ const e=ENT[MCOL[id.slice(2)]]; if(e&&e.c) return e.c; } if(POWERS[id]) return POWERS[id].c; if(ENT[id]&&ENT[id].c) return ENT[id].c; return PAL[hash(id||"x")%PAL.length]; }
const pat={};
function hatch(c){
 if(pat[c]) return `url(#${pat[c]})`;
 const id="h"+c.slice(1); pat[c]=id; const p=document.createElementNS(NS,"pattern");
 p.setAttribute("id",id);p.setAttribute("patternUnits","userSpaceOnUse");p.setAttribute("width","7");p.setAttribute("height","7");p.setAttribute("patternTransform","rotate(45)");
 p.innerHTML=`<rect width="7" height="7" fill="${c}" opacity=".38"/><rect width="7" height="7" style="fill:var(--hatchbg)" opacity=".35"/><rect width="3.4" height="7" fill="${c}"/>`;
 defs.appendChild(p); return `url(#${id})`;
}
function nameOf(id){ if(!id) return ""; if(id.startsWith("M:")) return MOD[id.slice(2)]?.[0]||id.slice(2); return (POWERS[id]||ENT[id]||{}).n||id; }
const shortName=id=>SHORT[id]||nameOf(id).replace(/\s*\(.*\)$/,"");
const HK=CFG.hooks||{};
function dePower(id,y=year){ if(HK.dePower) return HK.dePower(id,y,API); const p=POWERS[id]; if(!p) return nameOf(id); return (p.adj2&&y>=p.adj2[0])?p.adj2[1]:p.adj; }

/* ---------- statut d'un territoire pour une année ---------- */
function ctrlAt(id,y){ const e=ENT[id]; if(!e||!e.ctrl) return null; const p=e.ctrl.find(p=>y>=p[0]&&y<p[1]); return p?p[2]:null; }
function modStatus(key,y){
 const ref="M:"+key, m=MOD[key]; if(!m&&!CFG.modSpecialFirst) return {ref:null};
 const sp=typeof modSpecial==="function"?modSpecial(key,y,ref):null; if(sp) return sp;
 if(!m) return {ref:null};
 const ind=Math.floor(m[1]);
 if(ind&&y<ind&&m[2]) return {ref,by:m[2]};
 return {ref};
}
function idOf(n,y){ if(HK.idOf) return HK.idOf(n,y); const v=NAMEMAP[n]; if(v==null) return null; if(typeof v==="string") return v; for(const [u,id] of v) if(y<u) return id; return null; }
function lblOf(n,y){ if(HK.lblOf) return HK.lblOf(n,y); const v=LBL[n]; if(v==null) return null; if(typeof v==="string") return v; for(const [u,l] of v) if(y<u) return l; return null; }
function fixOf(key,f){ let fx=(LABELFIX[key]||{})[f.n]; if(fx&&Array.isArray(fx[0])){ const h=fx.find(x=>f.a>=x[0]); fx=h?[h[1],h[2]]:null; } return fx; }
function resolve(f,key,y){
 if(HK.resolve) return HK.resolve(f,key,y,API);
 if(key==="modern"){ const s=modStatus(f.n,y); s.label=s.lab||(s.disp?(s.dlabel||MOD[f.n][0]):(s.ref?nameOf(s.ref):f.n)); return s; }
 const fx=fixOf(key,f); let id=fx?fx[0]:idOf(f.n,y);
 const lab=(fx&&fx[1])||lblOf(f.n,y);
 if(!id) return {ref:null,label:lab||f.n||""};
 if(id.startsWith("M:")){ const s=modStatus(id.slice(2),y); s.label=s.lab||nameOf(s.ref||id); return s; }
 if(POWERS[id]) return {ref:id,by:id,terr:f.n,label:lab||f.n};
 return {ref:id,by:ctrlAt(id,y),label:lab||shortName(id)};
}
const API={modStatus,nameOf,shortName,ctrlAt,idOf,lblOf};
function lkOf(f,key){ if(HK.lkOf) return HK.lkOf(f,key,API); if(!f.n) return "?"+f.a; if(key==="modern") return LKM[f.n]||f.n; const v=NAMEMAP[f.n]; return (LKS[key]&&LKS[key][f.n])||LKN[f.n]||(typeof v==="string"?v:v?(v.find(x=>x[1])||[])[1]:null)||("?"+f.n); }
function fillFor(r){ if(r.disp) return {fill:"#9aa0a0",cls:"disp"}; if(!r.ref) return {cls:"unk"}; if(r.by) return {fill:hatch(colorOf(r.by))}; return {fill:colorOf(r.ref)}; }
function statusText(r,y){
 if(r.absent){ let ys=[]; try{ const P=presByRef(r.ref||(typeof sel!=="undefined"&&sel?sel.ref:null)); if(P) ys=Object.values(P).map(q=>q.y).sort((a,b)=>a-b); }catch(e){}
  if(ys.length&&y<ys[0]) return `Pas encore tracé sur la carte en ${y} : apparaît sur la carte de ${ys[0]}`; if(ys.length&&y>ys[ys.length-1]) return `N'est plus tracé sur la carte en ${y} (dernier tracé : carte de ${ys[ys.length-1]})`;
  return `Sans tracé propre sur la carte en ${y}`; }
 if(r.disp) return r.note; if(!r.ref) return "Entité du jeu de données non documentée ici";
 if(r.by&&POWERS[r.by]&&r.by===r.ref) return `En ${y} : possession ${dePower(r.by)}`;
 if(r.by) return `En ${y} : ${POWERS[r.by]?"sous domination "+dePower(r.by):"sous l'autorité de : "+nameOf(r.by)}${r.note?" — "+r.note:""}`;
 return `En ${y} : souverain${r.note?" — "+r.note:""}`;
}

/* ---------- drapeaux ---------- */
function flagOfId(id,y){ if(!id) return null; if(id.startsWith("M:")) return FLAGS[id.slice(2)]?{src:FLAGS[id.slice(2)]}:null; const h=histFlag(id,y); return h&&FLAGS[h[0]]?{src:FLAGS[h[0]],simp:h[1]}:null; }
function flagInfo(r,y){
 if(!r||!r.ref||r.disp) return null;
 if(POWERS[r.ref]) return {main:flagOfId(r.ref,y)};
 const own=flagOfId(r.ref,y), over=r.by?flagOfId(r.by,y):null;
 if(own) return {main:own,gray:!!r.by,over};
 if(over) return {main:over};
 return null;
}

/* ---------- géométrie : anneaux pour le morphing ---------- */
function rings(d){ return d.split("M").filter(Boolean).map(s=>s.replace(/Z/g,"").split("L").map(p=>p.split(",").map(Number))); }
const areaR=r=>{let a=0;for(let i=0,j=r.length-1;i<r.length;j=i++)a+=(r[j][0]+r[i][0])*(r[j][1]-r[i][1]);return a/2;};
const N=96;
function mainRing(f){
 if(f._ring) return f._ring;
 let best=null,ba=0; for(const r of rings(f.d)){ const a=Math.abs(areaR(r)); if(a>ba){ba=a;best=r;} }
 if(!best||best.length<3){ f._ring=null; return null; }
 if(areaR(best)<0) best=best.slice().reverse();
 const L=[0]; for(let i=1;i<=best.length;i++){ const a=best[i-1],b=best[i%best.length]; L.push(L[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1])); }
 const tot=L[L.length-1], out=[]; let j=0;
 for(let i=0;i<N;i++){ const t=tot*i/N; while(L[j+1]<t) j++; const a=best[j],b=best[(j+1)%best.length], u=(t-L[j])/((L[j+1]-L[j])||1); out.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]); }
 return f._ring=out;
}
function aligned(a,b){ let bo=0,bd=Infinity; for(let o=0;o<N;o+=2){ let d=0; for(let i=0;i<N;i+=3){ const p=a[i],q=b[(i+o)%N]; d+=(p[0]-q[0])**2+(p[1]-q[1])**2; } if(d<bd){bd=d;bo=o;} } return a.map((_,i)=>b[(i+bo)%N]); }
const ringD=r=>"M"+r.map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join("L")+"Z";

/* ---------- moteur d'instantanés ---------- */
let cur={key:null,layer:null,feats:[]}, trans=null;
function snapFor(y){ if(y>=(CFG.modernFrom||1945)) return "modern"; let s=Y0; for(const x of SNAPS) if(x<=y) s=x; return String(s); }
function mkLayer(key){
 const g=document.createElementNS(NS,"g"); g.setAttribute("class","layer"); const feats=[];
 for(const f of GEO.snaps[key].filter(f=>f.n||f.a<5e6).sort((a,b)=>b.a-a.a)){
  const p=document.createElementNS(NS,"path"); p.setAttribute("d",f.d); p.setAttribute("class","feat"); p.setAttribute("tabindex","0"); g.appendChild(p);
  const o={f,p,lk:lkOf(f,key),r:null}; feats.push(o);
  p.addEventListener("click",()=>{ if(!moved) select(o); });
  p.addEventListener("keydown",e=>{ if(e.key==="Enter"||e.key===" "){e.preventDefault();select(o);} });
  p.addEventListener("pointermove",e=>showTip(e,o)); p.addEventListener("pointerleave",hideTip);
 }
 layers.appendChild(g); return {key,layer:g,feats};
}
function applyFill(o,r,flash){
 const prevBy=o.r?(o.r.by||null):undefined; o.r=r; const ff=fillOf(r);
 let c="feat"+(ff.cls?" "+ff.cls:""); if(isSel(o)) c+=" sel";
 if(flash&&prevBy!==undefined&&prevBy!==(r.by||null)&&!reduced) c+=" shock";
 if(o.p.getAttribute("class")!==c) o.p.setAttribute("class",c); const fl=ff.fill||""; if(o.p._fl!==fl){ o.p._fl=fl; o.p.style.fill=fl; } const al=r.label||""; if(o.p._al!==al){ o.p._al=al; o.p.setAttribute("aria-label",al); }
}
function finishTrans(){ if(trans){ trans.end(); } }
function switchSnap(key){
 finishTrans();
 const prev=cur, nx=mkLayer(key); cur=nx;
 for(const o of nx.feats) applyFill(o,resolve(o.f,key,year),false);
 const adj=prev.layer&&Math.abs(ORDER.indexOf(prev.key)-ORDER.indexOf(key))===1;
 if(!prev.layer||!adj||reduced||!opt("optMorph")){ if(prev.layer) prev.layer.remove(); return; }
 // appariement par lignée : évolution (morphing) si même lignée et même statut, sinon rupture
 const oldBy=new Map(); for(const o of prev.feats){ if(o.lk[0]==="?") continue; const q=oldBy.get(o.lk); if(!q||o.f.a>q.f.a) oldBy.set(o.lk,o); }
 const used=new Set(), morphs=[], fresh=[];
 for(const o of nx.feats){
  const q=o.lk[0]!=="?"?oldBy.get(o.lk):null;
  if(q&&!used.has(q)&&(q.r.by||null)===(o.r.by||null)&&mainRing(q.f)&&mainRing(o.f)){ used.add(q); morphs.push([q,o]); } else fresh.push(o);
  o.p.style.opacity=0;
 }
 const T=document.createElementNS(NS,"g"); layers.appendChild(T);
 const M=morphs.map(([q,o])=>{ const a=mainRing(q.f), b=aligned(a,mainRing(o.f)); const p=document.createElementNS(NS,"path"); p.setAttribute("class","morph"); p.style.fill=q.p.style.fill||"var(--land)"; T.appendChild(p); q.p.style.opacity=0; return {a,b,p,to:o.p.style.fill}; });
 for(const q of prev.feats) if(!used.has(q)) q.p.style.opacity=0; // rupture : disparition franche
 labels.style.opacity=0; flagsG.style.opacity=0;
 const D=1100, t0=performance.now(); let raf, tm;
 tm=setTimeout(()=>{ for(const o of fresh){ o.p.style.opacity=1; o.p.classList.add("arrive"); } },250);
 const step=t=>{ const u=Math.min(1,(t-t0)/D), e=u<.5?2*u*u:1-((-2*u+2)**2)/2;
  for(const m of M){ m.p.setAttribute("d",ringD(m.a.map((p,i)=>[p[0]+(m.b[i][0]-p[0])*e,p[1]+(m.b[i][1]-p[1])*e]))); if(u>.5) m.p.style.fill=m.to||"var(--land)"; }
  if(u<1) raf=requestAnimationFrame(step); else trans.end(); };
 trans={end(){ cancelAnimationFrame(raf); clearTimeout(tm); for(const o of nx.feats) o.p.style.opacity=1; T.remove(); prev.layer.remove(); labels.style.opacity=1; flagsG.style.opacity=1; trans=null; drawOverlays(); if(curEvent) focusEvent(curEvent); }};
 raf=requestAnimationFrame(step);
}

/* ---------- rendu annuel ---------- */
function paint(){
 const y=year, key=snapFor(y), dir=Math.sign(y-prevYear);
 if(key!==cur.key) switchSnap(key); else for(const o of cur.feats) applyFill(o,resolve(o.f,key,y),true);
 if(sel) follow(dir);
 for(const o of cur.feats) o.p.classList.toggle("sel",isSel(o));
 if(!trans) drawOverlays();
 $("#yearbig").firstChild.nodeValue=y; { const eb=$("#erab"), et=(ERAS.find(e=>y>=e[0]&&y<e[1])||ERAS[ERAS.length-1])[2], ft="frontières "+(key==="modern"?"actuelles":"de "+key); if(eb.dataset.t!==et+ft){ eb.dataset.t=et+ft; eb.innerHTML=`<span>${et}</span><i> · ${ft}</i>`; } }
 $("#range").value=y;
 document.querySelectorAll(".ticks button").forEach(b=>b.classList.toggle("done",+b.dataset.y<=y));
 schedulePanel();
 prevYear=y;
}
const labelMin=()=>(cur.key==="modern"?38000:52000)/Math.max(1,k*k*0.9)/(CFG.zoomLabels&&k>=2.5?CFG.zoomLabels:1);
function drawPins(){
 pinsG.innerHTML=""; if(!opt("optPins")) return; const sk=SKF();
 (film?film.items:EV).forEach((v,i)=>{ if(!v.at||!isMajor(v)) return; const end=v.y2||v.y+(film?8:12); if(year<v.y||year>end) return;
  const age=v.y2&&year<=v.y2?0:(year-(v.y2||v.y))/12, op=Math.max(.35,1-age*.65), T=PTYPE[v.type]||PTYPE.politique;
  const g=document.createElementNS(NS,"g"); g.setAttribute("class","pin"+(curEvent===v?" cur":"")); g.setAttribute("transform",`translate(${v.at[0]},${v.at[1]}) scale(${1/sk})`); g.style.opacity=op;
  g.innerHTML=`<circle r="9" fill="${T[1]}"/><path transform="translate(-6.4,-6.4) scale(.8)" d="${T[2]}"/><title>${v.y}${v.y2?"–"+v.y2:""} · ${v.t}</title>`;
  g.addEventListener("click",e=>{ e.stopPropagation(); stop(); showEvent(v,false); });
  g.addEventListener("pointerdown",e=>e.stopPropagation());
  pinsG.appendChild(g); });
}

/* ---------- info-bulle ---------- */
const tip=$("#tip");
function showTip(e,o){ if(matchMedia("(hover:none)").matches) return; const wr=$("#mapwrap").getBoundingClientRect(); const r=o.r||{};
 tip.innerHTML=`<b>${r.label||"Non documenté"}</b><span>${statusText(r,year)}</span>`; tip.hidden=false;
 let x=e.clientX-wr.left+14, yy=e.clientY-wr.top+14; if(x>wr.width-250) x-=270; tip.style.left=x+"px"; tip.style.top=yy+"px"; }
function hideTip(){ tip.hidden=true; }

/* ---------- sélection et suivi ---------- */
const isSel=o=>!!(sel&&o.r&&o.lk===sel.lk);
function select(o){
 if(!o||!o.r||!o.r.ref) return;
 sel={lk:o.lk,ref:o.r.ref,label:o.r.label,terr:o.r.terr,sig:sigOf(o),pt:o.f.c,log:[]};
 hideFlag(); panel.scrollTop=0; paint();
}
function selectRef(ref,label){
 const o=cur.feats.find(o=>o.r&&o.r.ref===ref)||cur.feats.find(o=>o.lk===ref||(ref.startsWith("M:")&&o.lk===LKM[ref.slice(2)]));
 if(o&&o.r&&o.r.ref) return select(o);
 sel={lk:ref,ref,label:label||nameOf(ref),sig:null,pt:null,log:[]}; panel.scrollTop=0; paint();
}
const sigOf=o=>({ref:o.r.ref,by:o.r.by||null,a:o.f.a,key:cur.key,label:o.r.label});
function mainOfLk(lk){ let b=null; for(const o of cur.feats) if(o.lk===lk&&(!b||o.f.a>b.f.a)) b=o; return b; }
function follow(dir){
 const o=mainOfLk(sel.lk);
 if(dir<0){ sel.sig=o?sigOf(o):null; if(o){ sel.ref=o.r.ref; sel.label=o.r.label; sel.pt=o.f.c; } sel.absent=!o; return; }
 if(o){
  const s=sigOf(o), p=sel.sig, ch=[];
  if(p&&dir>0&&opt("optFollow")){
   if(s.ref!==p.ref) ch.push(`Nouvelle entité : ${s.label||nameOf(s.ref)} (succède à ${p.label||nameOf(p.ref)})`);
   if(s.by!==p.by) ch.push(s.by?(POWERS[s.by]?`Colonisation ou annexion : domination ${dePower(s.by)}`:`Annexion : passe sous l'autorité de ${nameOf(s.by)}`):`Fin de la domination ${POWERS[p.by]?dePower(p.by):"de "+nameOf(p.by)} : souveraineté (re)gagnée`);
   if(s.key!==p.key){ const q=s.a/p.a; if(Math.abs(q-1)>.15) ch.push(`Changement de frontières : superficie ${q>1?"+":""}${Math.round((q-1)*100)} % (de ${Math.round(p.a/1000)} à ${Math.round(s.a/1000)} milliers de km²)`); }
  }
  sel.sig=s; sel.ref=s.ref; sel.label=o.r.label; sel.terr=o.r.terr; sel.pt=o.f.c; sel.absent=false;
  if(ch.length) raiseFlag(ch);
 } else if(dir>0&&sel.sig&&opt("optFollow")){
  const was=sel.sig.label||nameOf(sel.sig.ref); let host=null;
  if(sel.pt){ const pt=svg.createSVGPoint(); pt.x=sel.pt[0]; pt.y=sel.pt[1]; host=cur.feats.filter(o=>o.r&&o.r.ref&&o.lk[0]!=="?").find(o=>{ try{return o.p.isPointInFill(pt);}catch(e){return false;} }); }
  if(host){ raiseFlag([`${was} disparaît : territoire absorbé dans ${host.r.label}${host.r.by&&POWERS[host.r.by]?" (domination "+dePower(host.r.by)+")":""}`,`Suivi poursuivi avec : ${host.r.label}`]);
   sel.lk=host.lk; sel.sig=sigOf(host); sel.ref=host.r.ref; sel.label=host.r.label; sel.terr=host.r.terr; sel.pt=host.f.c; }
  else { raiseFlag([`${was} disparaît de la carte (frontières non cartographiées ou entité dissoute)`]); sel.sig=null; sel.absent=true; }
 } else if(!o) sel.absent=true;
}
const flagcard=$("#flagcard");
function raiseFlag(lines){
 sel.log.push({y:year,t:lines});
 const wasPlaying=playing; if(playing) stop();
 flagcard.innerHTML=`<div class="ey">${year} · SUIVI</div><h3>${sel.label||nameOf(sel.ref)}</h3><ul>${lines.map(l=>`<li>${l}</li>`).join("")}</ul><div class="row">${wasPlaying?'<button class="btn pri" id="flgo">Continuer</button>':""}<button class="btn" id="flx">Fermer</button><button class="btn" id="flstop">Arrêter le suivi</button></div>`;
 flagcard.hidden=false; placeCard(flagcard,{y:year});
 if($("#flgo")) $("#flgo").onclick=()=>{ hideFlag(); start(); };
 $("#flx").onclick=hideFlag; $("#flstop").onclick=()=>{ $("#optFollow").checked=false; hideFlag(); };
 focusPred(o=>o.lk===sel.lk, sel.label);
}
function hideFlag(){ flagcard.hidden=true; if(!curEvent) clearFocus(); }

/* ---------- cadrage (événement ou suivi) ---------- */
/* l'étiquette dorée du focus est dessinée au-dessus des noms de la carte (elle était recouverte par eux) */
const focusTop=document.createElementNS(NS,"g"); focusTop.setAttribute("id","focustop"); pinsG.parentNode.insertBefore(focusTop,pinsG);
/* ramène l'étiquette du focus dans la zone visible (elle sortait de l'écran à droite sur téléphone) ; rappelée après le déplacement de la caméra */
function focusClamp(){ const g=focusTop.querySelector("g"); if(!g) return; const rc=g.querySelector("rect"), tx=g.querySelector("text"); rc.setAttribute("x",0); tx.setAttribute("x",7); rc.setAttribute("y",-20); tx.setAttribute("y",-7);
 const r=rc.getBoundingClientRect(), wr=$("#mapwrap").getBoundingClientRect(), w=+rc.getAttribute("width"); if(!r.width||!w) return; const u=r.width/w; let d=0;
 if(r.right>wr.right-6) d=r.right-(wr.right-6); if(r.left-d<wr.left+6) d=r.left-(wr.left+6);
 /* jamais sous le carton d'événement : l'étiquette glisse à droite du carton, ou à gauche si la place manque */
 try{ const c=card.hidden?null:card.getBoundingClientRect(); if(c&&c.width&&c.width<wr.width*.6&&r.bottom>c.top&&r.top<c.bottom&&r.left-d<c.right+6&&r.right-d>c.left-6){ if(c.right+6+r.width<=wr.right-6) d=r.left-(c.right+6); else if(c.left-6-r.width>=wr.left+6) d=r.right-(c.left-6); } }catch(e){}
 if(Math.abs(d)>1){ rc.setAttribute("x",-d/u); tx.setAttribute("x",7-d/u); }
 /* jamais sous l'horloge : l'étiquette descend juste en dessous */
 try{ const y=$("#yearbig").getBoundingClientRect(), l=r.left-d, rt=r.right-d; if(y.width&&r.top<y.bottom+4&&r.bottom>y.top-4&&rt>y.left-12&&l<y.right+12){ const dy=y.bottom+8-r.top; rc.setAttribute("y",-20+dy/u); tx.setAttribute("y",-7+dy/u); } }catch(e){} }
function clearFocus(){ focusG.innerHTML=""; focusTop.innerHTML=""; layers.classList.remove("dim"); }
function focusPred(pred,label,showBox=false){ /* cadre pointillé et onglet retirés (demande du 3 décembre 2026) : contour et mise en surbrillance suffisent */
 clearFocus(); const hit=cur.feats.filter(o=>o.r&&o.r.ref&&pred(o)); if(!hit.length) return 0;
 layers.classList.add("dim");
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 for(const o of hit){ const c=document.createElementNS(NS,"path"); c.setAttribute("d",o.f.d); c.setAttribute("class","fcopy"); c.setAttribute("vector-effect","non-scaling-stroke"); c.style.fill=o.p.style.fill||"var(--land)"; focusG.appendChild(c);
  const b=o.p.getBBox(); x0=Math.min(x0,b.x);y0=Math.min(y0,b.y);x1=Math.max(x1,b.x+b.width);y1=Math.max(y1,b.y+b.height); }
 if(showBox&&(x1-x0)<GEO.W*.75){ const pd=10/SKF(), sk=SKF();
  const r=document.createElementNS(NS,"rect"); r.setAttribute("class","fbox"); r.setAttribute("vector-effect","non-scaling-stroke"); r.setAttribute("x",x0-pd); r.setAttribute("y",y0-pd); r.setAttribute("width",x1-x0+2*pd); r.setAttribute("height",y1-y0+2*pd); r.setAttribute("rx",4/sk); focusG.appendChild(r);
  const g=document.createElementNS(NS,"g"); g.setAttribute("transform",`translate(${x0-pd},${y0-pd}) scale(${1/sk})`);
  const w=Math.min(330,label.length*6.6+14); g.innerHTML=`<rect class="ftab" x="0" y="-20" width="${w}" height="18" rx="3"/><text class="ftxt" x="7" y="-7">${label.replace(/</g,"&lt;")}</text>`; focusTop.appendChild(g); focusClamp(); setTimeout(focusClamp,880); setTimeout(focusClamp,1300); }
 return hit.length;
}
function evPred(v){ if(v.fx) return o=>v.fx.includes(o.lk); const lk=v.ref.startsWith("M:")?LKM[v.ref.slice(2)]:v.ref; return o=>o.r.ref===v.ref||o.lk===lk; }
function focusEvent(v){ if(!v.rep){ clearFocus(); /* sinon la mise en avant de l'événement précédent restait affichée */ return 0; } return focusPred(evPred(v),v.fx&&v.fx.length>1?v.t:nameOf(v.ref).replace(/\s*\(.*\)$/,""),!POWERS[v.ref]); }

/* ---------- panneau ---------- */
const panel=$("#panel");
function srcLinks(arr){ return (arr||[]).map(s=>{
  if(typeof s==="string"&&typeof REFS!=="undefined"&&REFS[s]) return `<li><a href="${REFS[s][1]}" target="_blank" rel="noopener">${REFS[s][0]}</a>${REFS[s][2]||""}</li>`;
  if(Array.isArray(s)) return `<li><a href="${s[1]}" target="_blank" rel="noopener">${s[0]}</a></li>`;
  if(/^https?:/.test(s)) return `<li><a href="${s}" target="_blank" rel="noopener">${s.replace(/^https?:\/\/(www\.)?/,"").split("/")[0]}</a></li>`;
  if(s.startsWith("w:")) return `<li><a href="https://fr.wikipedia.org/w/index.php?search=${encodeURIComponent(s.slice(2))}" target="_blank" rel="noopener">Wikipédia : ${s.slice(2)}</a></li>`;
  if(s.startsWith("e:")) return `<li><a href="https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(s.slice(2))}" target="_blank" rel="noopener">Wikipedia (en) : ${s.slice(2)}</a></li>`;
  if(s.startsWith("h:")){ const [u,l]=s.slice(2).split("|"); return `<li><a href="${u}" target="_blank" rel="noopener">${l}</a></li>`; } return ""; }).join(""); }
const swHatch="background-image:repeating-linear-gradient(45deg,transparent 0 3px,rgba(255,255,255,.55) 3px 6px)";
function swatch(r){ const ff=fillFor(r); return `<span class="sw" style="background:${r.by?colorOf(r.by):(ff.fill||"var(--land)")};${r.by?swHatch:""}"></span>`; }
const dd=(l,v)=>`<div><dt>${l}</dt><dd>${v}</dd></div>`;
function fmtInd(v){ const y=Math.floor(v), mo=Math.round((v-y)*100); const M=["","janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"]; return (mo?M[mo]+" ":"")+y; }
function flagHTML(r){ const fi=flagInfo(r,year); if(!fi||!fi.main) return "";
 return `<div class="fl"><img src="${fi.main.src}" alt="Drapeau" class="${fi.gray?"gray":""}">${fi.gray&&fi.over?`<img class="ov" src="${fi.over.src}" alt="Drapeau de la puissance dominante">`:""}</div>`; }
function logHTML(){ if(!sel||!sel.log.length) return opt("optFollow")?`<h4>Suivi</h4><p class="note">Lancez la lecture : elle s'arrêtera à chaque changement profond de cette entité (frontières, annexion, colonisation, indépendance, succession).</p>`:"";
 return `<h4>Suivi</h4><ul class="log">${sel.log.map(l=>`<li><b>${l.y}</b> — ${l.t.join(" · ")}</li>`).join("")}</ul>`; }
let panT=0, panTm=null;
function schedulePanel(){ const hy=!sel&&panel.querySelector("h2 .hy"); if(hy) hy.textContent=year; const sg=panelSig(); if(SIG.panel===sg) return; const now=performance.now(), wait=(playing?450:160)-(now-panT);
 clearTimeout(panTm); if(wait>0){ panTm=setTimeout(schedulePanel,wait); return; } SIG.panel=sg; panT=now; const st=panel.scrollTop; if(!sel) renderHome(); else renderFiche(); panel.scrollTop=st; }
const UXFLAG=`<p class="note">${CFG.flagNote}</p>`;
function renderHome(){
 const seen=new Map(); for(const o of cur.feats) if(o.r&&o.r.ref){ const id=CFG.listByRef?o.r.ref+"|"+(o.r.label||""):o.lk; if(!seen.has(id)||o.f.a>seen.get(id).f.a) seen.set(id,o); }
 const items=[...seen.values()].sort((a,b)=>a.r.label.localeCompare(b.r.label,"fr"));
 panel.innerHTML=`<h2>${CFG.title} en <span class="hy">${year}</span></h2>
 <p class="note">${CFG.home}</p>
 <p class="note">Couleurs, puissances, lieux, indicateurs et drapeaux : <button class="lnk" id="hleg">ouvrir la légende</button>.</p>
 <h4>Sur la carte (${items.length})</h4><div class="list">${items.map((o,i)=>`<button data-i="${i}" data-lk="${escA(o.lk)}">${swatch(o.r)}${o.r.label}</button>`).join("")}</div>
 <details class="hdet"><summary>Méthode, limites et sources</summary><h4>Méthode et limites</h4>
 <p class="note">${CFG.method}</p>
 <h4>Sources générales</h4><ul class="src">${GENSRC.map(([u,l,x])=>`<li><a href="${u}" target="_blank" rel="noopener">${l}</a>${x||""}</li>`).join("")}<li>Wikipédia (FR/EN) : articles cités dans chaque fiche</li></ul></details>`;
 panel.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>select(items[+b.dataset.i])); uxHome();
}

/* ---------- zoom / déplacement ---------- */
let bgSync=null, cT=null, cTt=0, cTm=null;
/* Zoom et déplacement : la carte n'est redessinée (transformation réelle) qu'environ 8 fois par seconde et à la fin du geste ;
   entre-temps, l'image déjà dessinée est simplement déplacée et mise à l'échelle par le navigateur (transformation CSS). */
function commitT(){ clearTimeout(cTm); cTm=null; const t=`translate(${tx},${ty}) scale(${k})`; world.setAttribute("transform",t); bgw.setAttribute("transform",t);
 svg.style.transform=""; bgsvg.style.transform=""; cT={k,tx,ty}; cTt=performance.now(); }
function applyT(){ if(bgSync) bgSync(); const now=performance.now(); if(!cT||now-cTt>130||k<cT.k*.98){ commitT(); return; } /* dézoom : la transformation CSS rétrécirait le cadre du svg et laisserait des bords non dessinés */
 const w=svg.parentNode, W=w.clientWidth, H=w.clientHeight, s=Math.min(W/GEO.W,H/GEO.H), ox=(W-GEO.W*s)/2, oy=(H-GEO.H*s)/2, a=k/cT.k;
 svg.style.transform=bgsvg.style.transform=`translate(${ox+s*tx-a*(ox+s*cT.tx)}px,${oy+s*ty-a*(oy+s*cT.ty)}px) scale(${a})`;
 clearTimeout(cTm); cTm=setTimeout(commitT,90); }
function svgPt(cx,cy){ const r=svg.parentNode.getBoundingClientRect(); const vb=svg.viewBox.baseVal; const s=Math.min(r.width/vb.width,r.height/vb.height); const ox=(r.width-vb.width*s)/2, oy=(r.height-vb.height*s)/2; return [(cx-r.left-ox)/s,(cy-r.top-oy)/s,s]; }
function clampT(){ if(k<=1){ tx=0; ty=0; return; } tx=Math.max(GEO.W/2-GEO.W*k,Math.min(GEO.W/2,tx)); ty=Math.max(GEO.H/2-GEO.H*k,Math.min(GEO.H/2,ty)); }
function userCam(){ try{ cancelAnimationFrame(camRaf); }catch(e){} camBack=null; }
let zt; function zoomAt(f,px,py){ const nk=Math.max(1,Math.min((CFG.maxK||8),k*f)); tx=px-(px-tx)*nk/k; ty=py-(py-ty)*nk/k; k=nk; clampT(); applyT(); clearTimeout(zt); zt=setTimeout(()=>{ if(typeof introRescale==="function") introRescale(); if(!trans) drawOverlays(); if(curEvent) focusEvent(curEvent); else if(!flagcard.hidden&&sel) focusPred(o=>o.lk===sel.lk,sel.label); },120); }
svg.addEventListener("wheel",e=>{e.preventDefault(); userCam(); const [x,y]=svgPt(e.clientX,e.clientY); zoomAt(e.deltaY<0?1.2:1/1.2,x,y);},{passive:false});
let ptrs=new Map(), moved=false, last=null, pinch=null;
svg.addEventListener("pointerdown",e=>{ ptrs.set(e.pointerId,[e.clientX,e.clientY]); moved=false; last=[e.clientX,e.clientY]; if(ptrs.size===2){ const [a,b]=[...ptrs.values()]; pinch=Math.hypot(a[0]-b[0],a[1]-b[1]); } });
svg.addEventListener("pointermove",e=>{ if(!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId,[e.clientX,e.clientY]);
 if(ptrs.size===2&&pinch){ const [a,b]=[...ptrs.values()]; const d=Math.hypot(a[0]-b[0],a[1]-b[1]); const [x,y]=svgPt((a[0]+b[0])/2,(a[1]+b[1])/2); userCam(); zoomAt(d/pinch,x,y); pinch=d; moved=true; return; }
 const dx=e.clientX-last[0], dy=e.clientY-last[1]; if(Math.abs(dx)+Math.abs(dy)>3){ if(!moved) svg.setPointerCapture(e.pointerId); moved=true; svg.classList.add("drag"); }
 if(moved&&k>1){ const s=svgPt(0,0)[2]; userCam(); tx+=dx/s; ty+=dy/s; clampT(); applyT(); } last=[e.clientX,e.clientY]; });
const up=e=>{ ptrs.delete(e.pointerId); if(ptrs.size<2) pinch=null; if(ptrs.size===1) last=[...ptrs.values()][0]; svg.classList.remove("drag"); setTimeout(()=>moved=false,0); };
svg.addEventListener("pointerup",up); svg.addEventListener("pointercancel",up);
$("#zin").onclick=()=>{ userCam(); zoomAt(1.5,GEO.W/2,GEO.H/2); }; $("#zout").onclick=()=>{ userCam(); zoomAt(1/1.5,GEO.W/2,GEO.H/2); }; $("#zreset").onclick=()=>{ userCam(); k=1;tx=0;ty=0;applyT();zoomAt(1,0,0); };
$("#info").onclick=()=>{ if(panel.classList.contains("shut")){ panel.classList.remove("shut"); if(!sel) renderHome(); } else panel.classList.add("shut"); };
$("#lay").onclick=()=>{ const p=$("#layerpop"); p.hidden=!p.hidden; $("#lay").setAttribute("aria-expanded",String(!p.hidden)); };
["optFlags","optPins","optLabels"].forEach(id=>$("#"+id).onchange=()=>{ if(!trans) drawOverlays(); });
$("#optFollow").onchange=()=>{ if(sel) renderFiche(); };

