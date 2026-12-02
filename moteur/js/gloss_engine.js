/* --- index de reconnaissance --- */
const GIDX=new Map();
GLP.forEach((p,i)=>p[0].forEach(a=>{ if(!GIDX.has(a)) GIDX.set(a,{kind:"p",i}); }));
GLX.forEach((p,i)=>p[0].forEach(a=>{ if(!GIDX.has(a)) GIDX.set(a,{kind:"x",i}); }));
const CAPOF={}; PL.forEach((p,i)=>{ const base=p.n.replace(/\s*\(.*\)$/,""); const L=[];
 for(const id in ENT){ const e=ENT[id]; if(e.cap&&new RegExp("(^|[^\\p{L}])"+base.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![\\p{L}])","u").test(e.cap)&&e.n&&!L.includes(e.n)) L.push(e.n); }
 /* la précision de statut de la capitale (ex. « Jérusalem (statut contesté) », « Sanaa (contrôlée par les Houthis) ») est gardée : neutralité */
 const C=[]; for(const k2 in MOD){ const c=MOD[k2][3]; if(c&&c.split(/[,;(]/)[0].trim()===base){ const q=((c.split(/[,;]/)[0].match(/\(([^)]+)\)/)||[])[1]||"").match(/statut|contest|revendiqu|contrôl/)?(c.split(/[,;]/)[0].match(/\(([^)]+)\)/)||[])[1]:null; C.push(MOD[k2][0]+(q?" ("+q+")":"")); } }
 CAPOF[i]={L,C}; });
PL.forEach((p,i)=>{ const base=p.n.replace(/\s*\(.*\)$/,""), alt=(p.n.match(/\(([^)]+)\)/)||[])[1]; [base,alt].forEach(a=>{ if(a&&a.length>3&&!GIDX.has(a)) GIDX.set(a,{kind:"pl",i}); }); });
const GRX=new RegExp("(^|[^\\p{L}])("+[...GIDX.keys()].sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")+")(?![\\p{L}])","gu");
function annotate(root){
 if(!root||!GIDX.size) return; const seen=new Set(); const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{ const p=n.parentElement; if(!p||p.closest("a,button,.gl,summary,title,script,style,.ey,.hk")) return NodeFilter.FILTER_REJECT; return n.nodeValue.length>3?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT; }});
 const nodes=[]; while(w.nextNode()) nodes.push(w.currentNode);
 for(const n of nodes){ const s=n.nodeValue; GRX.lastIndex=0; let m, last=0, frag=null;
  while((m=GRX.exec(s))){ const name=m[2], g=GIDX.get(name); if(!g) continue; const key=g.kind+g.i; if(seen.has(key)) continue; seen.add(key);
   const st=m.index+m[1].length; frag=frag||document.createDocumentFragment(); frag.append(s.slice(last,st));
   const sp=document.createElement("span"); sp.className="gl gl-"+g.kind; sp.tabIndex=0; sp.dataset.g=key; sp.textContent=name; frag.append(sp); last=st+name.length; }
  if(frag){ frag.append(s.slice(last)); n.replaceWith(frag); } }
}
/* --- bulle --- */
const gtip=document.createElement("div"); gtip.className="gtip"; gtip.hidden=true; gtip.setAttribute("role","tooltip"); document.body.appendChild(gtip);
let gPinned=false, gHide;
function gContent(key){
 const kind=key.startsWith("pl")?"pl":key[0]==="p"?"p":"x", i=+key.replace(/^\D+/,"");
 if(kind==="p"){ const p=GLP[i]; return `<b>${p[0][0]}</b>${p[1]?`<span class="gd">${p[1]}</span>`:""}<p>${p[2]}</p><a href="https://fr.wikipedia.org/w/index.php?search=${encodeURIComponent(p[0][0])}" target="_blank" rel="noopener">Wikipédia</a>`; }
 if(kind==="x"){ const p=GLX[i]; return `<b>${p[0][0]}</b>${p[4]?`<span class="gd">Aujourd'hui : ${p[4]}</span>`:""}<p>${p[3]}</p>${(p[1]||p[2])?`<button class="btn" data-fly="${p[1]},${p[2]}">Situer sur la carte</button>`:""}`; }
 const p=PL[i], roles=p.roles.split("").map(c=>ROLE[c][0].toLowerCase()).join(", "), base=p.n.replace(/\s*\(.*\)$/,""), alt=(p.n.match(/\(([^)]+)\)/)||[])[1];
 const qk=MOD[p.k]&&MOD[p.k][3]&&MOD[p.k][3].split(/[,;(]/)[0].trim()===base?(((MOD[p.k][3].split(/[,;]/)[0].match(/\(([^)]+)\)/)||[])[1]||"").match(/statut|contest|revendiqu|contrôl/)||[])[0]&&(MOD[p.k][3].split(/[,;]/)[0].match(/\(([^)]+)\)/)||[])[1]:null;
 const now=NOWN[p.n]||(alt?`${alt}, ${MOD[p.k][0]}`:(PNOW[base]||`${base}, ${MOD[p.k][0]}${qk?" ("+qk+")":""}`)); const cof=CAPOF[i]||{L:[],C:[]};
 const lon=null; return `<b>${base}</b><span class="gd">Aujourd'hui : ${now}</span><p>Rôle : ${roles}${p.y0>Y0?` ; depuis ${p.y0}`:""}${p.y1<Y1?` ; jusqu'en ${p.y1}`:""}${CFG.roleNote?p.roles.split("").map(c=>CFG.roleNote[c]||"").join(""):""}.</p>${cof.L.length?`<p class="gc">Centre de pouvoir de : ${cof.L.join(" ; ")}</p>`:""}${cof.C.length?`<p class="gc">Capitale actuelle : ${cof.C.join(", ")}</p>`:""}<button class="btn" data-flyp="${i}">Situer sur la carte</button>`;
}
function gShow(sp,pin){
 clearTimeout(gHide); gtip.innerHTML=gContent(sp.dataset.g)+(pin?`<button class="gx" aria-label="Fermer">×</button>`:""); gtip.hidden=false; gPinned=!!pin;
 const r=sp.getBoundingClientRect(), tw=Math.min(300,innerWidth-24); gtip.style.width=tw+"px";
 let x=Math.min(Math.max(12,r.left),innerWidth-tw-12), y=r.bottom+6; gtip.style.left=x+"px"; gtip.style.top=y+"px";
 const h=gtip.offsetHeight; if(y+h>innerHeight-10) gtip.style.top=Math.max(10,r.top-h-6)+"px";
 const fb=gtip.querySelector("[data-fly],[data-flyp]"); if(fb) fb.onclick=()=>{ const at=fb.dataset.flyp!=null?PL[+fb.dataset.flyp].at:project(...fb.dataset.fly.split(",").map(Number)); flyTo({x:at[0]-45,y:at[1]-45,w:90,h:90},900); gMark(at); gtip.hidden=true; gPinned=false; };
 const gx=gtip.querySelector(".gx"); if(gx) gx.onclick=()=>{ gtip.hidden=true; gPinned=false; };
}
function gMark(at){ const c=document.createElementNS(NS,"circle"); c.setAttribute("cx",at[0]); c.setAttribute("cy",at[1]); c.setAttribute("r",9/Math.pow(Math.max(k,1),.8)); c.setAttribute("class","gmark"); c.setAttribute("vector-effect","non-scaling-stroke"); pinsG.after(c); setTimeout(()=>c.remove(),4500); }
document.addEventListener("mouseover",e=>{ const sp=e.target.closest&&e.target.closest(".gl"); if(sp&&!gPinned) gShow(sp,false); });
document.addEventListener("mouseout",e=>{ const sp=e.target.closest&&e.target.closest(".gl"); if(sp&&!gPinned){ gHide=setTimeout(()=>{ if(!gtip.matches(":hover")) gtip.hidden=true; },250); } });
gtip.addEventListener("mouseleave",()=>{ if(!gPinned) gtip.hidden=true; });
document.addEventListener("click",e=>{ const sp=e.target.closest&&e.target.closest(".gl"); if(sp){ e.preventDefault(); gShow(sp,true); return; } if(!e.target.closest(".gtip")&&gPinned){ gtip.hidden=true; gPinned=false; } });
document.addEventListener("focusin",e=>{ if(e.target.classList&&e.target.classList.contains("gl")) gShow(e.target,false); });
document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&!gtip.hidden){ gtip.hidden=true; gPinned=false; } if(e.key==="Enter"&&e.target.classList&&e.target.classList.contains("gl")) gShow(e.target,true); });
/* annotation automatique de tout texte affiché */
const gObs=new MutationObserver(ms=>{ const roots=new Set(); for(const m of ms){ if(m.addedNodes.length) roots.add(m.target); } gObs.disconnect(); roots.forEach(annotate); obsAll(); });
function obsAll(){ ["#panel","#evcard","#flagcard","#toasts"].forEach(s=>{ const el=$(s); if(el) gObs.observe(el,{childList:true,subtree:true}); }); }
obsAll();
