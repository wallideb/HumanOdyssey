/* =====================================================================
   CALQUES — organisation des données
   Chaque calque = (données par entité) × (tranches temporelles), indexées une fois au chargement.
   Rendu : chaque calque calcule une signature de son état visible ; il n'est redessiné que si elle change.
   ===================================================================== */
const placesG=$("#places"), prodsG=$("#prods");
function isLang(){ return modeOf()==="lang"; }
function modeOf(){ const r=document.querySelector('input[name="fillmode"]:checked'); return r?r.value:"pol"; }

/* --- index temporel : tranches de 10 ans --- */
function timeIndex(list,y0f,y1f){
 const B=new Map(); for(const it of list){ const a=Math.floor(y0f(it)/10), b=Math.floor(Math.min(Y1,y1f(it))/10); for(let d=a;d<=b;d++){ if(!B.has(d)) B.set(d,[]); B.get(d).push(it); } }
 return y=>(B.get(Math.floor(y/10))||[]).filter(it=>y>=y0f(it)&&y<=y1f(it));
}
/* Lieux */
const PL=PLACES.map((p,i)=>({id:i,n:p[0],at:project(p[1],p[2]),roles:p[3],y0:p[4],y1:p[5]||Y1,k:p[6]}));
const placesAt=timeIndex(PL,p=>p.y0,p=>p.y1);
/* Conflits localisés (chronologies par pays) */
const CF=[]; for(const key in DETAIL) DETAIL[key].ev.forEach(e=>{ if(e[2]==="c"&&e[7]) CF.push({y:e[0],y2:e[1]||e[0],t:e[3],x:e[4],at:project(e[5],e[6]),r:e[7],k:key,type:"conflit",kind:"local"}); });
const conflictsAt=timeIndex(CF,c=>c.y,c=>c.y2);
/* Événements par entité/pays (pour les fiches) */
const EVBYK={}; for(const key in DETAIL) EVBYK[key]=DETAIL[key].ev.map(e=>({y:e[0],y2:e[1],type:TCODE2(e[2]),t:e[3],x:e[4]}));
function TCODE2(c){ return {c:"conflit",q:"conquete",f:"fondation",p:"politique",e:"economie",i:"independance"}[c]||"politique"; }
/* Religion et productions : dérivées des fiches (pas de donnée inventée) */
function textOf(ref,which){
 if(!ref) return ""; if(ref.startsWith("M:")){ const m=MOD[ref.slice(2)]; if(!m) return ""; return which==="rel"?m[5]:m[6]; }
 const e=ENT[ref]; if(!e||POWERS[ref]) return ""; return which==="rel"?(e.rel||""):[e.agr,e.eco,e.ric].join(" ");
}
const relCache={}, prodCache={};
function relOf(ref){ if(ref in relCache) return relCache[ref]; const t=textOf(ref,"rel"); const hits=RELC.map(c=>{ const m=t.search(c[3]); return [m,c]; }).filter(x=>x[0]>=0).sort((a,b)=>a[0]-b[0]).map(x=>x[1]); return relCache[ref]=hits.length?{p:hits[0],s:hits[1]||null}:null; }
function prodOf(ref){ if(ref in prodCache) return prodCache[ref]; const t=textOf(ref,"prod"); const out=[]; for(const p of PROD) if(p[2].test(t)&&!out.some(o=>o[1]===p[1])) out.push(p); return prodCache[ref]=out; }
const rpat={};
function relPattern(a,b){ const id="r"+a.slice(1)+b.slice(1); if(!rpat[id]){ rpat[id]=1; const p=document.createElementNS(NS,"pattern"); p.setAttribute("id",id); p.setAttribute("patternUnits","userSpaceOnUse"); p.setAttribute("width","8"); p.setAttribute("height","8"); p.setAttribute("patternTransform","rotate(-35)"); p.innerHTML=`<rect width="8" height="8" fill="${a}"/><rect width="2.6" height="8" fill="${b}"/>`; defs.appendChild(p); } return `url(#${id})`; }
/* remplissage selon le mode */
function fillOf(r){
 const m=modeOf();
 if(m==="rel"){ if(!r.ref||r.disp) return {cls:"unk"}; const id=r.by&&!r.ref.startsWith("M:")&&POWERS[r.ref]?null:r.ref; const rc=id?relOf(id):null; if(!rc) return {fill:"var(--hatchbg)"}; return {fill:rc.s?relPattern(rc.p[2],rc.s[2]):rc.p[2]}; }
 if(m==="aut"){ if(r.ref&&!r.disp&&((ENT[r.ref]&&ENT[r.ref].aut)||(typeof TWCFG!=="undefined"&&TWCFG&&TWCFG.M&&r.ref.startsWith("M:")))) return fillFor(r); /* empires et États : ardoise (décision du 30/11/2026) ; territoire sans attribution : fond neutre */ return {fill:r.ref&&!r.disp?"var(--tw-b,#a3b3c0)":"var(--hatchbg)"}; }
 return fillFor(r);
}

/* rôles de lieu limités dans le temps (CFG.roleUntil, ex. {T:1870} : « port de traite » jusqu'en 1870) */
function roleAt(r){ const RU=CFG.roleUntil; if(RU) for(const c in RU) if(year>=RU[c]) r=r.replace(c,""); return r; }
/* --- rendu conditionné --- */
const SIG={};
function dirty(name,sig){ if(SIG[name]===sig) return false; SIG[name]=sig; return true; }
function drawOverlays(force){
 if(force) for(const k2 in SIG) delete SIG[k2];
 const kb=k.toFixed(2)+"/"+UPX().toFixed(2), st=cur.feats.map(o=>o.r?(o.r.ref||"")+(o.r.by||""):"").join("|");
 const flags=["optLabels","optFlags","optPlaces","optProd","optPins","optConf","optRivers"].map(id=>+opt(id)).join("")+modeOf();
 const pa=placesAt(year).map(p=>p.id).join()+"/"+conflictsAt(year).map(c=>c.t).join();
 if(dirty("text",[cur.key,kb,st,flags,pa,(CFG.sigYears||[]).map(t=>+(year>=t)).join(""),sel?sel.lk:"",film?film.keys.join():"",/* lieux cités par l'événement : sans eux, un simple recentrage ne les faisait pas apparaître */typeof uxForced==="function"?[...uxForced()].join("|"):""].join(";"))) drawText();
 drawPinsSig(); drawZonesSig(); drawHydroSig(kb); drawLangSig();
}
/* placement des textes sans chevauchement : symboles de lieux, puis noms de territoires (+ drapeau, + langue),
   puis productions, noms de lieux et de fleuves, chacun seulement s'il trouve de la place */
const esc=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;");
function drawText(){
 labels.innerHTML=""; flagsG.innerHTML=""; placesG.innerHTML=""; prodsG.innerHTML="";
 defs.querySelectorAll("pattern").forEach(p=>p.setAttribute("patternTransform",`rotate(${p.id.startsWith("r")?-35:45}) scale(${(1/Math.pow(k,.75)).toFixed(3)})`));
 const sk=SKF(), fs=11/sk, H=fs*1.25, boxes=[];
 const hit=b=>{ for(const q of boxes) if(b.x0<q.x1&&b.x1>q.x0&&b.y0<q.y1&&b.y1>q.y0) return true; return false; };
 const tw=(t,f)=>t.length*f*0.57;
 // 1. symboles de lieux, regroupés quand ils se touchent (priorité au pouvoir, puis commerce, savoir, ports…)
 const ORD="PCRHTM", rr=5.4/sk, sym=[];
 const FS=uxForced(), TN=uxTourNames();
 if(opt("optPlaces")){
  /* densité selon le zoom : capitales seules en vue d'ensemble, puis ports et centres religieux, puis tout */
  const zt=k<1.5?0:k<2.6?1:2, keep=r=>zt===2||r.includes("P")||(zt===1&&/[HR]/.test(r));
  const pl=placesAt(year).map(p=>({p,roles:roleAt(p.roles)})).filter(x=>x.roles&&(keep(x.roles)||FS.has(x.p.n))).sort((a,b)=>(uxFtit.has(b.p.n)-uxFtit.has(a.p.n))||(FS.has(b.p.n)-FS.has(a.p.n))||ORD.indexOf(a.roles[0])-ORD.indexOf(b.roles[0]));
  for(const x of pl){ const [px,py]=x.p.at; if(sym.some(s=>Math.hypot(s.x-px,s.y-py)<rr*2.2)) continue; sym.push({x:px,y:py,p:x.p,roles:x.roles}); boxes.push({x0:px-rr,x1:px+rr,y0:py-rr,y1:py+rr}); }
 }
 // 2. territoires
 const cand=cur.feats.filter(o=>o.r&&o.r.ref&&o.r.label&&o.f.a>=labelMin()).sort((a,b)=>(isSel(b)-isSel(a))||b.f.a-a.f.a);
 let lh="",fh="",ph=""; const placedT=[]; const once=new Set();
 for(const o of cand){
  if(CFG.labelOnce){ const kk=o.r.ref+"|"+o.r.label+"|"+(o.r.by||""); if(once.has(kk)&&!isSel(o)) continue; once.add(kk); }
  const [cx,cy]=o.f.c, lab=opt("optLabels")?o.r.label:"", fi=opt("optFlags")?flagInfo(o.r,year):null, lc=lab&&isLang()?offCodes(o.r):"";
  if(!lab&&!(fi&&fi.main)) continue;
  const w=Math.max(lab?tw(lab,fs):0,fi&&fi.main?18/sk:0,lc?tw(lc,9/sk):0), top=fi&&fi.main?(lab?24:15)/sk:H*.85, bot=(lab?H*.3:0)+(lc?11/sk:0);
  let pos=null;
  for(const [dx,dy] of [[0,0],[0,H*1.15],[0,-H*1.15],[w*.6,0],[-w*.6,0],[0,H*2.3],[0,-H*2.3]]){ const x=cx+dx,y=cy+dy,b={x0:x-w/2-1.5/sk,x1:x+w/2+1.5/sk,y0:y-top,y1:y+bot}; if(!hit(b)){ pos=[x,y,b]; break; } }
  if(!pos){ if(isSel(o)) pos=[cx,cy,{x0:cx-w/2,x1:cx+w/2,y0:cy-top,y1:cy+bot}]; else continue; }
  const [x,y,b]=pos; boxes.push(b); placedT.push({o,x,y,b});
  if(lab) lh+=`<text x="${x}" y="${y}" class="lbl${o.r.by&&POWERS[o.r.by]?" col":""}${isSel(o)?" on":""}" style="font-size:${fs}px;stroke-width:${3/sk}px">${esc(lab)}</text>`;
  if(lc) lh+=`<text x="${x}" y="${y+11/sk}" class="lbl lc" style="font-size:${9/sk}px;stroke-width:${2.5/sk}px">${lc}</text>`;
  if(fi&&fi.main){ const fy=lab?y-9.5/sk:y+0.5/sk;
   fh+=`<g class="flg" transform="translate(${x},${fy}) scale(${1/sk})"><image href="${fi.main.src}" x="-9" y="-13.5" width="18" height="13.5" preserveAspectRatio="none"${fi.gray?' filter="url(#gray)"':""}/><rect class="bd" x="-9" y="-13.5" width="18" height="13.5"/>${fi.gray&&fi.over?`<rect class="ov" x="2" y="-7" width="10" height="7.5" fill="none"/><image href="${fi.over.src}" x="2" y="-7" width="10" height="7.5" preserveAspectRatio="none"/>`:""}</g>`; }
 }
 // 3. productions
 if(opt("optProd")) for(const t of placedT){ const id=POWERS[t.o.r.ref]?null:t.o.r.ref; if(!id) continue; const ps=prodOf(id).slice(0,4); if(!ps.length) continue;
  const w=(ps.length*13+6)/sk, y=t.b.y1+9/sk, b={x0:t.x-w/2,x1:t.x+w/2,y0:y-9/sk,y1:y+7/sk}; if(hit(b)) continue; boxes.push(b);
  ph+=`<g class="prod" transform="translate(${t.x},${y}) scale(${1/sk})"><rect x="${-(ps.length*13+6)/2}" y="-9" width="${ps.length*13+6}" height="16" rx="8" style="fill:var(--panel);opacity:.88"/>${ps.map((p,i)=>`<text x="${-(ps.length*13)/2+6.5+i*13}" y="3.5">${p[1]}</text>`).join("")}<title>${ps.map(p=>p[0]).join(", ")}</title></g>`; }
 // 4. lieux : symbole + nom si la place le permet
 let sh="";
 for(const s of sym){ const R=ROLE[s.roles[0]]; let name="";
  if(opt("optLabels")&&!TN.has(s.p.n)&&(k>=2.2||(k>=1.4&&s.roles[0]==="P")||film||FS.has(s.p.n))){ const fn=9.5/sk, w=tw(s.p.n,fn);
   for(const side of [1,-1]){ const x0=side>0?s.x+7/sk:s.x-7/sk-w, b={x0,x1:x0+w,y0:s.y-6/sk,y1:s.y+4/sk}; if(!hit(b)){ boxes.push(b); name=`<text class="n" x="${side>0?7:-7}" y="3.5" style="text-anchor:${side>0?"start":"end"}">${esc(s.p.n)}</text>`; break; } }
   if(!name&&FS.has(s.p.n)&&!TN.has(s.p.n)) name=`<text class="n" x="7" y="3.5" style="text-anchor:start">${esc(s.p.n)}</text>`; }
  sh+=`<g class="place${FS.has(s.p.n)?" fz":""}" transform="translate(${s.x},${s.y}) scale(${1/sk})"><circle r="5.2"/><text class="g">${R[1]}</text>${name}<title>${esc(s.p.n)} — ${s.roles.split("").map(c=>ROLE[c][0]).join(", ")}${s.p.y0>Y0?" (depuis "+s.p.y0+")":""}${s.p.y1<Y1?" (jusqu'en "+s.p.y1+")":""}</title></g>`; }
 // 5. conflits actifs : étiquette au-dessus du cercle si la place le permet
 if(opt("optConf")){ const act=film?CF.filter(c=>film.keys.includes(c.k)&&year>=c.y&&year<=c.y2):conflictsAt(year);
  for(const v of act){ const rp=v.r/6371*PROJ.s, fz=10/sk, w=tw(v.t,fz), y=v.at[1]-rp-3/sk, b={x0:v.at[0]-w/2,x1:v.at[0]+w/2,y0:y-fz,y1:y+fz*.3}; if(hit(b)) continue; boxes.push(b);
   lh+=`<text class="ztxt" x="${v.at[0]}" y="${y}" style="font-size:${fz}px;stroke-width:${2.5/sk}px">${esc(v.t)}</text>`; } }
 // 6. fleuves
 if(opt("optRivers")&&opt("optLabels")) for(const r of G2.rlab){ const fr=10/sk, w=tw(r.n,fr), ra=Math.abs(r.a||0)*Math.PI/180, W2=(w*Math.cos(ra)+fr*1.3*Math.sin(ra))/2, H2=(w*Math.sin(ra)+fr*1.3*Math.cos(ra))/2, b={x0:r.x-W2,x1:r.x+W2,y0:r.y-H2,y1:r.y+H2}; if(hit(b)) continue; boxes.push(b);
  lh+=`<text class="rlbl" transform="translate(${r.x},${r.y}) rotate(${r.a})" style="font-size:${fr}px;stroke-width:${2.5/sk}px">${r.n}</text>`; }
 // 6. noms de mers : masqués s'ils chevauchent un nom ou un symbole déjà placé
 { const ofs=14/sk; world.querySelectorAll(".olbl").forEach(t=>{ const m=/translate\(([-\d.]+),([-\d.]+)\)\s*rotate\(([-\d.]+)\)/.exec(t.getAttribute("transform")||""); if(!m) return;
   const x=+m[1], y=+m[2], a=Math.abs(+m[3])*Math.PI/180, w=tw(t.textContent,ofs), h=ofs*1.2, W2=(w*Math.cos(a)+h*Math.sin(a))/2, H2=(w*Math.sin(a)+h*Math.cos(a))/2;
   const b={x0:x-W2,x1:x+W2,y0:y-H2,y1:y+H2}; const bad=hit(b); t.style.display=bad?"none":""; if(!bad) boxes.push(b); }); }
 labels.innerHTML=lh; flagsG.innerHTML=fh; prodsG.innerHTML=ph; placesG.innerHTML=sh; window.TXTB=boxes;
}
function drawPinsSig(){ const list=(film?film.items:EV).filter(v=>v.at&&year>=v.y&&year<=(v.y2||v.y+(film?8:12))); if(dirty("pins",list.length+":"+list.map(v=>v.y+v.t+Math.floor((year-v.y)/4)).join()+(curEvent?curEvent.t:"")+k.toFixed(2)+opt("optPins")+MODE)) drawPins(); }
function drawZones(){
 zonesG.innerHTML=""; if(!opt("optConf")) return; const sk=SKF();
 const list=(film?CF.filter(c=>film.keys.includes(c.k)):[]).concat(film?[]:[]); const act=film?list.filter(c=>year>=c.y&&year<=c.y2):conflictsAt(year);
 for(const v of act){ const rp=v.r/6371*PROJ.s; const g=document.createElementNS(NS,"g"); const isCur=curEvent&&curEvent.t===v.t&&curEvent.y===v.y; g.setAttribute("class","zone"+(isCur?" cur":""));
  g.innerHTML=`<circle cx="${v.at[0]}" cy="${v.at[1]}" r="${rp}" vector-effect="non-scaling-stroke"/><title>${v.y}${v.y2!==v.y?"–"+v.y2:""} · ${v.t} (${MOD[v.k][0]})</title>`;
  zonesG.appendChild(g); }
}
function drawZonesSig(){ const act=conflictsAt(year).map(c=>c.t).join(); if(dirty("zones",act+k.toFixed(2)+opt("optConf")+(film?film.keys.join():"")+(curEvent?curEvent.t:""))) drawZones(); }
function drawHydroSig(kb){ if(dirty("hydro",[kb,opt("optRivers"),opt("optLabels"),year>=1869,year>=1959,year>=1965,year>=1968].join())) drawHydroYear(); }
function drawLangSig(){ const on=isLang(); const act=on?G2.lang.filter(f=>year>=f.y&&year<f.e).map(f=>f.i+"-"+f.y).join()+G2.spread.map(s=>s.v.filter(v=>year>=v.y&&year<v.e).map(v=>v.y).join()).join():""; if(dirty("lang",on+act)) { if(on) drawLang(); else langG.innerHTML=""; } }

/* --- fiche organisée par calques --- */
const LAYH={front:"Frontières et statut",cult:"Culture et religion",lang:"Langues",prod:"Production et richesse",place:"Lieux importants",dates:"Dates et événements",conf:"Conflits",src:"Sources"};
function sect(id,body){ return body?`<h3 class="lay">${LAYH[id]}</h3>${body}`:""; }
function short(t,n=70){ if(!t) return ""; let s=t.split(/ ; |\. /)[0].replace(/\.$/,""); if(s.length>n) s=s.slice(0,n).replace(/\s\S*$/,"")+"…"; return s; }
function renderFiche(){
 panel.classList.remove("shut");
 const o=mainOfLk(sel.lk); const rr=o&&o.r.ref===sel.ref?o.r:{ref:sel.ref,absent:true};
 const r=sel, fk=countryOf(sel), isM=r.ref.startsWith("M:");
 const fi=flagInfo(rr,year); let fiTxt="";
 if(fi&&fi.main) fiTxt=fi.gray?"Drapeau grisé : entité non souveraine à cette date ; en médaillon, la puissance dominante.":(fi.main.simp?"Drapeau historique simplifié.":(isM?"Drapeau actuel de l'État.":""));
 const e=isM?null:(POWERS[r.ref]||ENT[r.ref]||{n:r.label}); const m=isM?MOD[r.ref.slice(2)]:null;
 const title=isM?m[0]:e.n, dates=isM?(m[8]||(CFG.modDates&&CFG.modDates[r.ref.slice(2)])||(m[1]===0?"Jamais colonisé durablement":"Indépendance : "+fmtInd(m[1]))):(e.d||"");
 const secs=[]; const add=(id,body,open=true)=>{ if(body) secs.push([id,body,open]); };
 // contenu des sections (calques)
 if(isM){ const prev=m[9]||(m[2]?`Ancienne possession ${(CFG.prevText&&CFG.prevText[m[2]])||(POWERS[m[2]]?dePower(m[2],Math.floor(m[1])-1):"de "+nameOf(m[2]))}.`:"—"); add("front",`<dl>${dd("Puissance coloniale ou tutelle",prev)}${dd(m[1]?"Trajectoire depuis l'indépendance":"Trajectoire contemporaine",m[7])}</dl>`); }
 else { const f=[["ori","Origine"],["chu","Chute ou fin"],["col",CFG.colLabel||"Période coloniale, impact et influences"],["her","Héritage et postérité"]].filter(([k2])=>e[k2]).map(([k2,l])=>dd(l,e[k2])).join(""); add("front",f?`<dl>${f}</dl>`:""); }
 const rel=isM?m[5]:e.rel, soc=isM?"":e.soc, sym=SYM[r.ref];
 add("cult",(rel||soc||sym)?`<dl>${rel?dd("Religion",rel):""}${soc?dd("Société, pouvoir et hiérarchie",soc):""}${sym?dd("Symboles et emblèmes",sym):""}</dl>`:"");
 const lng=isM?m[4]:e.lng; add("lang",lng?`<dl>${dd(isM?"Langue(s) officielle(s)":"Langues",lng)}</dl>`:"");
 const prodTxt=isM?dd("Économie",m[6]):[["agr","Agriculture"],["eco","Économie"],["ric","Richesse"]].filter(([k2])=>e[k2]).map(([k2,l])=>dd(l,e[k2])).join("");
 add("prod",prodTxt?`<dl>${prodTxt}</dl>`:"");
 const pls=fk?PL.filter(p=>p.k===fk&&p.y0<=year&&p.y1>=year):[];
 add("place",pls.length?`<ul class="plist">${pls.map(p=>`<li><span class="pg">${ROLE[p.roles[0]][1]}</span><span><b>${p.n}</b><small>${roleAt(p.roles).split("").filter(c=>c).map(c=>ROLE[c][0].toLowerCase()).join(", ")}${p.y0>Y0?` · depuis ${p.y0}`:""}</small></span></li>`).join("")}</ul>`:"",pls.length<=8);
 const evs=[...EV.filter(v=>v.ref===r.ref||(fk&&v.ref==="M:"+fk)).map(v=>({y:v.y,y2:v.y2,t:v.t,type:v.type})),...(fk&&EVBYK[fk]?EVBYK[fk]:[])].sort((a,b)=>a.y-b.y);
 const seen=new Set(), uniq=evs.filter(v=>{ const k2=v.y+v.t; if(seen.has(k2)) return false; seen.add(k2); return true; });
 const dts=uniq.filter(v=>v.type!=="conflit"), cfs=uniq.filter(v=>v.type==="conflit");
 const li=v=>`<li class="${v.y<=year?"past":""}"><span class="y"><i style="background:${(PTYPE[v.type]||PTYPE.politique)[1]}"></i>${v.y}${v.y2&&v.y2!==v.y?"–"+String(v.y2).slice(-2):""}</span><span>${v.t}</span></li>`;
 add("dates",dts.length?`<ul class="tl">${dts.map(li).join("")}</ul>`:"");
 add("conf",cfs.length?`<ul class="tl">${cfs.map(li).join("")}</ul>`:"");
 const srcs=isM?["w:"+m[0],"w:"+(DETAIL[r.ref.slice(2)]?DETAIL[r.ref.slice(2)].w:"Histoire de "+m[0]),...(CFG.modSrcExtra||[])]:(e.src||[]);
 add("src",`<ul class="src">${srcLinks(srcs)}${fk&&!isM&&DETAIL[fk]?srcLinks(["w:"+DETAIL[fk].w]):""}</ul><p class="note">Synthèse indicative ; quand les sources divergent, la date la mieux établie dans les ouvrages de référence est retenue. Toutes les sources par pays : bouton « Sources ».</p>`,false);
 // en-tête fixe : identité, statut, navigation
 let h=`<div class="fhead"><div class="fhrow">${flagHTML(rr)}<div class="fht">${r.terr?`<div class="terr">Territoire : ${r.label}</div>`:""}<h2>${title}</h2><div class="dates">${dates}</div></div><button class="xbtn sigbtn" data-sig="fiche" aria-label="Signaler une erreur sur cette fiche" title="Signaler une erreur">${typeof akIcon==="function"?akIcon("drapeau",16):"⚑"}</button><button class="xbtn" id="pclose" aria-label="Fermer la fiche">×</button></div>
 <div class="chipst">${swatch(rr)}${statusText(rr,year)}</div>
 <div class="snav">${secs.map(([id])=>`<button data-sec="${id}">${LAYH[id]}</button>`).join("")}</div></div>`;
 // l'essentiel
 const facts=[];
 const cap=isM?m[3]:e.cap; if(cap) facts.push(["Capitale / centres",short(cap,60)]);
 facts.push([isM?"Statut":"Période",isM?dates:(e.d||"—")]);
 const rc=relOf(r.ref); if(rc||rel) facts.push(["Religion",rc?`<span class="rdot" style="background:${rc.p[2]}"></span>${rc.p[1]}${rc.s?` · <span class="rdot" style="background:${rc.s[2]}"></span>${rc.s[1]}`:""}`:short(rel)]);
 if(lng) facts.push(["Langues",short(lng,60)]);
 const ps=POWERS[r.ref]?[]:prodOf(r.ref); if(ps.length) facts.push(["Productions",ps.slice(0,6).map(p=>`<span class="pc">${p[1]} ${p[0]}</span>`).join(""),1]);
 h+=imgHTML("fiche:"+r.ref,"fimg")+`<div class="facts">${facts.map(f=>`<div class="fact${f[2]?" wide":""}"><div class="k">${f[0]}</div><div class="v">${f[1]}</div></div>`).join("")}</div>${fiTxt?`<p class="note">${fiTxt}</p>`:""}`+essHTML(isM,m,e);
 const cov=!film?coverOf(sel):[];
 if(cov.length>1) h+=`<div class="filmpick"><div class="fph">▶ Raconter l'histoire — ce territoire recouvre plusieurs pays actuels :</div><div class="fpl">${cov.slice(0,8).map(c=>`<button class="btn" data-film="${c.k}">${MOD[c.k][0]} ${c.p!=null?`<small>${Math.round(c.p*100)} %</small>`:""}</button>`).join("")}<button class="btn pri" data-film="*">Toute la région (${Math.min(cov.length,8)} pays)</button></div><p class="note">${cov[0].p!=null?"Part de la superficie historique de l'entité située dans chaque pays actuel.":"Composition historique de la fédération coloniale."}</p></div>`;
 else if(cov.length===1&&!film) h+=`<button class="btn pri filmbtn" data-film="${cov[0].k}">▶ Raconter l'histoire : ${MOD[cov[0].k][0]}</button>`;
 if(film) h+=filmHTML();
 h+=logHTML();
 sel.so=sel.so||{}; for(const [id,body,open] of secs) h+=`<details class="lay" id="s-${id}"${(sel.so[id]??open)?" open":""}><summary>${LAYH[id]}</summary><div class="lb">${body}</div></details>`;
 panel.innerHTML=h; imgWire(panel); uxFiche();
 $("#pclose").onclick=()=>{ sel=null; hideFlag(); paint(); if(innerWidth<=820) panel.classList.add("shut"); panel.scrollTop=0; if(typeof camHome==="function"&&card.hidden) camHome(); /* fiche fermée : la carte revient à la vue d'avant le zoom sur ce territoire */ };
 panel.querySelectorAll("details.lay").forEach(d=>d.addEventListener("toggle",()=>{ if(sel&&sel.so) sel.so[d.id.slice(2)]=d.open; }));
 panel.querySelectorAll("[data-sec]").forEach(b=>b.onclick=()=>{ const d=$("#s-"+b.dataset.sec); d.open=true; const top=d.offsetTop-panel.querySelector(".fhead").offsetHeight-4; panel.scrollTo({top,behavior:reduced?"auto":"smooth"}); });
 panel.querySelectorAll("[data-film]").forEach(b=>b.onclick=()=>{ const v=b.dataset.film; if(v==="*") startFilm(cov.slice(0,8).map(c=>c.k),"Région : "+(sel.label||nameOf(sel.ref))); else startFilm(v); });
 if($("#filmx")) $("#filmx").onclick=endFilm;
 panel.querySelectorAll("[data-fi]").forEach(b=>b.onclick=()=>{ stop(); const it=film.items[+b.dataset.fi]; setYear(it.y); if(it.kind==="global") showToast(it); else showEvent(it,false); });
 const curLi=panel.querySelector(".chrono li.now"); if(curLi) curLi.scrollIntoView({block:"nearest"});
}
/* panneau : rendu seulement si son contenu dépend d'un changement */
function panelSig(){ return [sel?year:"",cur.key,sel?sel.lk+sel.ref+(sel.log||[]).length:"-",modeOf(),film?film.key+(curEvent?curEvent.t:""):"",cur.feats.map(o=>o.r?(o.r.ref||"")+(o.r.by||"")+(sel?"":o.r.label):"").join("|")].join(";"); }

/* --- page Sources par pays --- */
function buildSources(){
 const GEN=CFG.sourcesGen||GENSRC;
 const wl=t=>`<li><a href="https://fr.wikipedia.org/w/index.php?search=${encodeURIComponent(t)}" target="_blank" rel="noopener">Wikipédia : ${t}</a></li>`;
 let h=`<p class="note">Sources regroupées par pays actuel (y compris les royaumes et empires qui l'ont précédé). Les liens Wikipédia ouvrent la recherche de l'article cité.</p><h3>Données et ouvrages généraux</h3><ul>${GEN.map(([u,l])=>`<li><a href="${u}" target="_blank" rel="noopener">${l}</a></li>`).join("")}</ul>`;
 const keys=Object.keys(MOD).sort((a,b)=>MOD[a][0].localeCompare(MOD[b][0],"fr")); const used=new Set();
 /* sources qui ne sont pas des titres Wikipédia en français ([libellé, URL], « e: », URL…) : listées telles quelles, sans doublon */
 const isW=s=>typeof s==="string"&&s.startsWith("w:"), oth=L=>{ const seen=new Set(); return srcLinks((L||[]).filter(s=>!isW(s)&&!seen.has(String(s))&&seen.add(String(s)))); };
 for(const key of keys){ const m=MOD[key]; const lks=new Set([LKM[key],...(DETAIL[key]?DETAIL[key].lks:[])]); const set=new Set([m[0],DETAIL[key]?DETAIL[key].w:"Histoire de "+m[0]]);
  const ox=[]; for(const id of lks){ const e=ENT[id]; if(!e||!e.src) continue; used.add(id); e.src.forEach(s=>{ if(isW(s)) set.add(s.slice(2)); else ox.push(s); }); }
  const pls=PL.filter(p=>p.k===key).map(p=>p.n.replace(/\s*\(.*\)$/,""));
  h+=`<h3>${m[0]}</h3><ul>${[...set].map(wl).join("")}${oth(ox)}${pls.length?`<li>Lieux (Wikipédia) : ${pls.map(n=>`<a href="https://fr.wikipedia.org/w/index.php?search=${encodeURIComponent(n)}" target="_blank" rel="noopener">${n}</a>`).join(", ")}</li>`:""}</ul>`; }
 h+=`<h3>Puissances extérieures</h3><ul>${Object.values(POWERS).flatMap(p=>p.src||[]).filter(isW).map(s=>wl(s.slice(2))).join("")}${oth(Object.values(POWERS).flatMap(p=>p.src||[]))}</ul>`;
 const restE=Object.keys(ENT).filter(id=>!used.has(id)&&ENT[id].src&&ENT[id].src.length).flatMap(id=>ENT[id].src), rest=restE.filter(isW).map(s=>s.slice(2)), restO=oth(restE);
 if(rest.length||restO) h+=`<h3>Autres entités</h3><ul>${[...new Set(rest)].map(wl).join("")}${restO}</ul>`;
 h+=`<h3>Influences extérieures</h3><ul>${GSRC.map(wl).join("")}</ul>`;
 return h;
}
$("#srcbtn").onclick=()=>{ $("#srcbody").innerHTML=buildSources(); $("#srcmodal").hidden=false; $("#srcx").focus(); };
$("#srcx").onclick=()=>{ $("#srcmodal").hidden=true; };
$("#srcmodal").addEventListener("click",e=>{ if(e.target.id==="srcmodal") $("#srcmodal").hidden=true; });
document.querySelectorAll('input[name="fillmode"]').forEach(r=>r.onchange=()=>{ document.body.classList.toggle("langmode",isLang()); $("#langbtn").setAttribute("aria-pressed",String(isLang())); for(const o of cur.feats) if(o.r) applyFill(o,o.r,false); drawOverlays(true); renderNow(); });
["optPlaces","optProd","optConf"].forEach(id=>$("#"+id).onchange=()=>drawOverlays());
function renderNow(){ SIG.panel=null; const st=panel.scrollTop; if(!sel) renderHome(); else renderFiche(); panel.scrollTop=st; }
