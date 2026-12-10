/* ===== UX : lien partageable, légende, survol liste<->carte, frise d'État, État précédent/suivant ===== */
const UXH=(()=>{ try{ return new URLSearchParams(location.hash.slice(1)); }catch(e){ return new URLSearchParams(); } })();
/* liens profonds (SPEC §3) : #annee=1453&fiche=<id>&evenement=<clé>&mode=essentiel|complet&visite=<id>[&etape=n] ; z, x, y (zoom) et h (thèmes masqués) en complément.
   Les anciens liens (#a=…&s=…) restent lus. Un lien qui fixe un état (HASHED) ne lance ni l'introduction ni l'aide. */
const HASHED=["annee","a","fiche","s","evenement","visite"].some(k=>UXH.has(k));
const lsGet=n=>{ try{ return localStorage.getItem(n); }catch(e){ return null; } }, lsSet=(n,v)=>{ try{ localStorage.setItem(n,v); }catch(e){} };
const escA=s=>String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");
/* --- (2) état <-> adresse --- */
const evSlug=v=>v.y+"-"+norm(v.t).o.replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
function uxRestore(){
 if(!HASHED) return;
 const g=n=>UXH.get(n); let y=Math.round(+(g("annee")??g("a")));
 const ek=g("evenement"), ev=ek?(EV.find(v=>evSlug(v)===ek)||EV.find(v=>evKey(v)===ek)):null; if(ev&&!(y>=Y0&&y<=Y1)) y=ev.y;
 if(y>=Y0&&y<=Y1) setYear(y);
 const s=g("fiche")??g("s"); const own=Object.hasOwn; if(s&&(own(POWERS,s)||own(ENT,s)||(s.startsWith("M:")&&own(MOD,s.slice(2))))){ try{ selectRef(s,nameOf(s)); }catch(e){} }
 const hh=g("h"); if(hh){ hh.split(",").forEach(t=>{ if(Object.hasOwn(PTYPE,t)) UXOFF.add(t); }); uxThemeApply(); }
 eraShown=uxEra(year)[2];
 const z=+g("z"); if(z>1){ k=Math.min(CFG.maxK||8,z); tx=+g("x")||0; ty=+g("y")||0; applyT(); commitT(); if(!trans) drawOverlays(); }
 if(ev){ if(year!==ev.y) setYear(ev.y); const zc=$("#optZoom").checked; if(z>1) $("#optZoom").checked=false; showEvent(ev,false); $("#optZoom").checked=zc; }
 const vt=g("visite"); if(vt){ const ti=TOURS.findIndex(t=>t.id===vt); if(ti>=0) setTimeout(()=>uxTourGo(ti,Math.max(0,Math.min(TOURS[ti].steps.length-1,(Math.round(+g("etape"))||1)-1))),350); }
}
function uxHash(){ const f=n=>Math.round(n*10)/10; const p=new URLSearchParams(); p.set("annee",year); if(sel&&sel.ref) p.set("fiche",sel.ref); if(curEvent&&curEvent.kind==="main") p.set("evenement",evSlug(curEvent));
 if(uxTour){ p.set("visite",TOURS[uxTour.ti].id||String(uxTour.ti)); p.set("etape",uxTour.i+1); } p.set("mode",MODE);
 if(k>1.02){ p.set("z",f(k)); p.set("x",Math.round(tx)); p.set("y",Math.round(ty)); } if(UXOFF&&UXOFF.size) p.set("h",[...UXOFF].join(",")); return p.toString(); }
let uxLast=null;
/* adresse tenue à jour (au plus 2,5 fois par seconde) ; rien pendant l'introduction ; état par défaut : seul le mode est indiqué */
setInterval(()=>{ if(document.hidden||document.body.classList.contains("intro")) return; const def=(year===Y0&&k<=1.02&&!sel&&!curEvent&&!uxTour&&!(UXOFF&&UXOFF.size)); const h=def?"mode="+MODE:uxHash(); if(h===uxLast) return; uxLast=h; try{ history.replaceState(null,"",location.pathname+location.search+"#"+h); }catch(e){} },400);
function uxCopy(btn){
 const url=location.href.split("#")[0]+"#"+uxHash(); let ok=false;
 const done=()=>{ const t=btn.innerHTML; btn.innerHTML=`<span class="ico">✓</span><span class="lbl"> Lien copié</span>`; setTimeout(()=>btn.innerHTML=t,1600); };
 const fb=()=>{ const ta=document.createElement("textarea"); ta.value=url; ta.style.cssText="position:fixed;opacity:0"; document.body.appendChild(ta); ta.select(); try{ ok=document.execCommand("copy"); }catch(e){} ta.remove(); if(ok) done(); else { const t=btn.innerHTML; btn.innerHTML=`<span class="ico">⚠</span><span class="lbl"> Copie impossible ici</span>`; setTimeout(()=>btn.innerHTML=t,2000); } };
 if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done,fb); else fb();
}
/* --- (5) légende repliable --- */
const uxBar=document.createElement("div"); uxBar.className="uxbar"; uxBar.innerHTML=`<div class="uxleg" id="uxleg" hidden></div><div class="uxbtns"><button class="btn" id="uxlegb" aria-expanded="false">ℹ Légende</button><button class="btn" id="uxlink" title="Copier le lien vers cette vue (année, fiche, événement, mode, zoom)">🔗 Copier le lien</button></div>`;
$("#mapwrap").appendChild(uxBar);
function uxLegend(){
 const sw=(bg,x="")=>`<span class="sw" style="background:${bg};${x}"></span>`;
 let h=`<b>Remplissage</b><div class="legend">
 <div>${sw(PAL[0])}Entité souveraine</div><div>${sw(colorOf(typeof HOMEPW!=="undefined"?HOMEPW[0]:"france"),swHatch)}Hachures : dominée par une autre puissance (couleur de celle-ci)</div><div>${sw("var(--land)","border-style:dashed")}Sans État cartographié</div><div>${sw("#9aa0a0")}Zone disputée ou occupée</div></div>`;
 { const PW=typeof HOMEPW!=="undefined"?HOMEPW:["france","britain","portugal","belgium","germany","italy","spain","ottoman"]; h+=`<b>Puissances dominantes (hachures)</b><div class="legend">${PW.filter(p=>POWERS[p]||ENT[p]).map(p=>`<div>${sw(colorOf(p),swHatch)}${nameOf(p).replace(/ \(.*/,"")}</div>`).join("")}</div>`; }
 if(modeOf()==="rel") h+=`<b>Culture et religion</b><div class="legend">${RELC.map(c=>`<div>${sw(c[2])}${c[1]}</div>`).join("")}</div>`;
 if(isLang()) h+=langLegend();
 h+=`<b>Lieux</b><div class="pinleg">${Object.values(ROLE).map(r=>`<span>${r[1]} ${r[0]}</span>`).join("")}</div><b>Indicateurs</b><div class="pinleg">${Object.values(PTYPE).map(t=>`<span><i style="background:${t[1]}"></i>${t[0]}</span>`).join("")}</div>`;
 if(typeof UXFLAG!=="undefined") h+=`<b>Drapeaux</b>`+UXFLAG.replace(/^<p class="note">Drapeaux : /,"<p class=\"note\">"); $("#uxleg").innerHTML=h;
}
function uxLegToggle(open){ const p=$("#uxleg"); p.hidden=!open; $("#uxlegb").setAttribute("aria-expanded",String(open)); if(open) uxLegend(); lsSet("ux-leg",open?"1":"0"); }
$("#uxlegb").onclick=()=>uxLegToggle($("#uxleg").hidden);
$("#uxlink").onclick=e=>uxCopy(e.currentTarget);
document.addEventListener("change",e=>{ if(e.target.name==="fillmode"&&!$("#uxleg").hidden) setTimeout(uxLegend,50); });
/* légende fermée au chargement */
/* --- (8) survol liste <-> carte --- */
const hlG=document.createElementNS(NS,"g"); hlG.setAttribute("pointer-events","none"); focusG.parentNode.appendChild(hlG);
let hlLk=null;
function uxHl(lk){
 if(lk===hlLk) return; hlLk=lk; hlG.innerHTML="";
 panel.querySelectorAll("[data-lk].hl").forEach(b=>b.classList.remove("hl"));
 if(!lk) return;
 for(const o of cur.feats) if(o.lk===lk&&o.p&&o.r&&o.r.ref){ const p=document.createElementNS(NS,"path"); p.setAttribute("d",o.p.getAttribute("d")); p.setAttribute("class","hlp"); hlG.appendChild(p); }
}
function uxListBtn(lk){ return [...panel.querySelectorAll("[data-lk]")].find(b=>b.dataset.lk===lk); }
panel.addEventListener("mouseover",e=>{ const b=e.target.closest&&e.target.closest("[data-lk]"); if(b) uxHl(b.dataset.lk); });
panel.addEventListener("mouseout",e=>{ if(e.target.closest&&e.target.closest("[data-lk]")) uxHl(null); });
panel.addEventListener("focusin",e=>{ const b=e.target.closest&&e.target.closest("[data-lk]"); if(b) uxHl(b.dataset.lk); });
panel.addEventListener("focusout",()=>uxHl(null));
if(matchMedia("(hover:hover)").matches){
 let lastLk=null;
 svg.addEventListener("mouseover",e=>{ if(sel) return; const o=cur.feats.find(o=>o.p===e.target); const lk=o&&o.r&&o.r.ref?o.lk:null; if(lk===lastLk) return; lastLk=lk;
  panel.querySelectorAll("[data-lk].hl").forEach(b=>b.classList.remove("hl")); if(!lk) return;
  const b=uxListBtn(lk); if(b) b.classList.add("hl"); /* pas de défilement : le panneau ne doit pas bouger quand la souris survole la carte */ });
 svg.addEventListener("mouseleave",()=>{ lastLk=null; panel.querySelectorAll("[data-lk].hl").forEach(b=>b.classList.remove("hl")); });
}
function uxHome(){ hlLk=null; hlG.innerHTML=""; const h2=panel.querySelector("h2"); if(h2&&typeof uxEraHTML==="function") h2.insertAdjacentHTML("afterend",uxEraHTML(uxEra(year))); }
/* --- (3) frise de présence + (4) État précédent / suivant --- */
let PRES=null;
function presence(){
 if(PRES) return PRES; PRES={};
 for(const key of ORDER){ const y0=key==="modern"?(CFG.modernFrom||1945):+key; for(const f of GEO.snaps[key]){ let r; try{ r=resolve(f,key,y0); }catch(e){ continue; } const lk=lkOf(f,key); if(!lk||lk[0]==="?"||!r||!r.ref) continue; const m=PRES[lk]||(PRES[lk]={}); if(!m[key]||f.a>m[key].a) m[key]={y:y0,by:r.by||null,ref:r.ref,label:r.label,a:f.a}; } }
 return PRES;
}
/* présence d'une entité quel que soit le nom de son tracé (fiche ouverte depuis un événement) */
function presByRef(ref){ const P=presence(); let best=null,n=0; for(const lk in P){ const m={}; let c=0; for(const kk in P[lk]) if(P[lk][kk].ref===ref){ m[kk]=P[lk][kk]; c++; } if(c>n){ n=c; best=m; } } return best; }
function uxTimeline(){
 const P=presence()[sel.lk]||presByRef(sel.ref); if(!P) return `<p class="note">Cette entité n'a pas de tracé propre sur la carte.</p>`;
 const span=Y1-Y0, pc=y=>((y-Y0)/span*100).toFixed(2); let segs="", first=null, lastY=null;
 ORDER.forEach((key,i)=>{ const q=P[key]; if(!q) return; const y0=q.y, y1=i<ORDER.length-1?(ORDER[i+1]==="modern"?(CFG.modernFrom||1945):+ORDER[i+1]):Y1;
  const bg=q.by?colorOf(q.by):colorOf(q.ref); const st=q.by?`dominée par ${nameOf(q.by).replace(/ \(.*/,"")}`:"souveraine";
  segs+=`<i class="mseg${q.by?" dom":""}" style="left:${pc(y0)}%;width:${(pc(y1)-pc(y0)).toFixed(2)}%;background:${bg}" title="${escA(`${y0}–${y1} : ${q.label||nameOf(q.ref)} (${st})`)}"></i>`;
  if(first==null) first=y0; lastY=y1; });
 const ticks=[1000,1250,1500,1750,2000].map(y=>`<span style="left:${pc(y)}%">${y}</span>`).join("");
 return `<div class="mtl"><div class="mtlh"><b>Présence sur la carte</b><small>${first}–${lastY>=Y1?"aujourd'hui":lastY} · par instantanés</small></div><div class="mbar" id="mbar">${segs}<u class="mk" id="mmk" style="left:${pc(year)}%"></u></div><div class="mtk">${ticks}</div><p class="note">Plein : souveraine · rayé : dominée. Le territoire peut changer de nom ou de régime au fil des siècles (détail au survol). Cliquez la frise pour aller à une date.</p></div>`;
}
function uxOrder(){ const seen=new Map(); for(const o of cur.feats) if(o.r&&o.r.ref&&o.lk&&o.lk[0]!=="?"){ const q=seen.get(o.lk); if(!q||o.f.a>q.f.a) seen.set(o.lk,o); } return [...seen.values()].sort((a,b)=>a.f.c[0]-b.f.c[0]); }
function uxStep(d){ const L=uxOrder(); if(!L.length) return; let i=L.findIndex(o=>o.lk===sel.lk); i=i<0?(d>0?0:L.length-1):(i+d+L.length)%L.length; const o=L[i]; select(o); const b=o.p.getBBox(); if(!film&&b.width<GEO.W*.45){ if(!camBack) camBack={k,tx,ty}; flyTo(pad(b,2.4),700); } }
function uxFiche(){
 const fh=panel.querySelector(".fhead"); if(!fh||!sel) return;
 const n=film?0:uxOrder().length; let h="";
 if(n>1) h+=`<div class="uxnav"><button class="btn" id="uxprev" title="État voisin vers l'ouest (touche [)">◀ État précédent</button><button class="btn" id="uxnext" title="État voisin vers l'est (touche ])">État suivant ▶</button></div><p class="note nvn">Ordre géographique, d'ouest en est, parmi les ${n} entités visibles à cette date.</p>`;
 h+=uxTimeline();
 fh.insertAdjacentHTML("afterend",h);
 const pv=$("#uxprev"), nx=$("#uxnext"); if(pv) pv.onclick=()=>uxStep(-1); if(nx) nx.onclick=()=>uxStep(1);
 const mb=$("#mbar"); if(mb) mb.onclick=e=>{ const r=mb.getBoundingClientRect(); const y=Math.round(Y0+(e.clientX-r.left)/r.width*(Y1-Y0)); stop(); hideEvent(); setYear(Math.max(Y0,Math.min(Y1,y))); };
}
document.addEventListener("keydown",e=>{ if(!sel||e.target.closest&&e.target.closest("input,textarea,select")) return; if(e.key==="["){ uxStep(-1); } else if(e.key==="]"){ uxStep(1); } });
/* ===== (9) frise filtrable par thème ===== */
var UXOFF=new Set();
function uxHidden(v){ return !!UXOFF&&v.kind!=="global"&&UXOFF.has(v.type||"politique"); }
function uxTicks(list){ const bs=$("#ticks").children; for(let i=0;i<bs.length;i++) bs[i].style.display=(uxHidden(list[i])||!isMajor(list[i])||(MODE==="essentiel"&&!film&&list[i].kind==="global"))?"none":""; }
const THB=document.createElement("button"); THB.className="btn"; THB.id="uxthb"; THB.setAttribute("aria-expanded","false"); THB.textContent="Thèmes ▾";
$("#manual").parentNode.after(THB);
const THP=document.createElement("div"); THP.className="uxthp"; THP.hidden=true; document.body.appendChild(THP);
function uxThemeLabel(){ const n=Object.keys(PTYPE).length-UXOFF.size; THB.textContent=UXOFF.size?`Thèmes (${n}/${Object.keys(PTYPE).length}) ▾`:"Thèmes ▾"; THB.classList.toggle("on",UXOFF.size>0); }
function uxThemeApply(){ uxThemeLabel(); drawTicks(); }
function uxThemes(){
 const cnt={}; for(const v of EV) cnt[v.type]=(cnt[v.type]||0)+1;
 THP.innerHTML=`<b>Événements affichés sur la frise et pauses de lecture</b>`+Object.entries(PTYPE).map(([id,t])=>`<label><input type="checkbox" data-t="${id}"${UXOFF.has(id)?"":" checked"}><i style="background:${t[1]}"></i>${t[0]} <small>${cnt[id]||0}</small></label>`).join("")+`<div class="uxthr"><button class="btn" data-all="1">Tout</button><button class="btn" data-all="0">Aucun</button></div><p class="note">Les repères « ailleurs dans le monde » restent affichés. Le thème Religion n'existe pas dans les données : les événements religieux sont classés en Politique ou Fondation.</p>`;
 THP.querySelectorAll("[data-t]").forEach(c=>c.onchange=()=>{ c.checked?UXOFF.delete(c.dataset.t):UXOFF.add(c.dataset.t); uxThemeApply(); });
 THP.querySelectorAll("[data-all]").forEach(b=>b.onclick=()=>{ UXOFF.clear(); if(b.dataset.all==="0") Object.keys(PTYPE).forEach(t=>UXOFF.add(t)); uxThemes(); uxThemeApply(); });
}
THB.onclick=()=>{ if(!THP.hidden){ THP.hidden=true; THB.setAttribute("aria-expanded","false"); return; } uxThemes(); THP.hidden=false; THB.setAttribute("aria-expanded","true"); const r=THB.getBoundingClientRect(); THP.style.left=Math.max(8,Math.min(r.left,innerWidth-300))+"px"; THP.style.bottom=(innerHeight-r.top+6)+"px"; };
document.addEventListener("pointerdown",e=>{ if(!THP.hidden&&!e.target.closest(".uxthp,#uxthb")){ THP.hidden=true; THB.setAttribute("aria-expanded","false"); } });
/* ===== (10) résumé d'ère ===== */
const ERATXT={
"Navigateurs et chefferies du Pacifique":"Entre 1000 et 1520, les navigateurs polynésiens achèvent le peuplement de la Polynésie orientale : Hawaï vers 940–1130 selon une datation récente, la Nouvelle-Zélande vers 1250–1300, tandis que la date de Rapa Nui reste très discutée. En Micronésie, Nan Madol, capitale des Saudeleur de Pohnpei, est bâtie à partir d'environ 1180, et la sphère d'influence des Tuʻi Tonga s'étend vers 1200–1500. En Australie, les peuples aborigènes vivent sans contact européen.",
"Premiers navigateurs européens":"À partir de Magellan, qui aborde Guam le 6 mars 1521, des expéditions espagnoles, puis néerlandaises, croisent le Pacifique sans y fonder de colonie durable, sauf aux Mariannes à partir de 1668. Mendaña atteint les Salomon (1568), Quirós et Torres les Nouvelles-Hébrides et le détroit de Torres (1606), Janszoon le cap York (1606), Tasman la Tasmanie et la Nouvelle-Zélande (1642), Roggeveen Rapa Nui (1722). Wallis touche Tahiti en juin 1767.",
"Expéditions, baleiniers et missions":"Les voyages de Cook (1768–1779), de Bougainville et de La Pérouse font connaître le Pacifique à l'Europe ; la Première flotte fonde Sydney le 26 janvier 1788 et le Bounty se mutine le 28 avril 1789. Kamehameha Ier fonde le royaume d'Hawaï en 1795, les missionnaires arrivent à Tahiti en 1797 et à Hawaï en 1820, et en Nouvelle-Zélande les guerres des mousquets (1806–1845) bouleversent les iwi. En Tasmanie, la guerre noire (années 1820) précède le déplacement des survivants à Flinders Island.",
"Colonisation et partage du Pacifique":"Le traité de Waitangi (6 février 1840) précède les guerres de Nouvelle-Zélande (1843–1872). La France établit un protectorat à Tahiti (1842) et annexe la Nouvelle-Calédonie (1853) ; la colonie des Fidji naît le 10 octobre 1874 ; l'Allemagne proclame son protectorat sur la Nouvelle-Guinée le 3 novembre 1884 et le partage des Samoa est signé le 2 décembre 1899. Le recrutement forcé (« blackbirding ») concerne le Queensland dès 1863 et les Fidji, et les États-Unis annexent Hawaï en 1898.",
"Empires coloniaux et mandats":"La Fédération australienne naît le 1er janvier 1901 et la loi de restriction de l'immigration est votée le 23 décembre 1901. Pendant la Première Guerre mondiale, la Nouvelle-Zélande occupe les Samoa allemandes, l'Australie la Nouvelle-Guinée allemande et le Japon la Micronésie, qui devient un mandat japonais. La grippe de 1918 touche durement les Samoa, et la Société des Nations confie la Nouvelle-Guinée à l'Australie.",
"Guerre du Pacifique":"L'attaque de Pearl Harbor, le 7 décembre 1941, ouvre la guerre du Pacifique ; Guam tombe le 8 décembre. Darwin est bombardée le 19 février 1942, la bataille de la mer de Corail (4–8 mai) arrête l'invasion de Port Moresby et la campagne de Guadalcanal dure du 7 août 1942 au 9 février 1943. La bataille de Tarawa (20–23 novembre 1943) puis la reconquête de Guam (21 juillet 1944) marquent la progression alliée.",
"Tutelles, essais nucléaires et indépendances":"Les États-Unis conduisent 67 essais nucléaires aux Marshall (1946–1958), la Grande-Bretagne débute ceux de Maralinga en 1956 et la France ouvre Moruroa le 2 juillet 1966. Les indépendances se succèdent : Samoa (1962), Nauru (1968), Tonga et Fidji (1970), Papouasie-Nouvelle-Guinée (1975), Salomon et Tuvalu (1978), Kiribati (1979), Vanuatu (1980). En Australie, le référendum du 27 mai 1967 précède la loi de 1976 sur les droits fonciers du Territoire du Nord.",
"Océanie contemporaine":"Le dernier essai français a lieu le 27 janvier 1996 ; Mabo (3 juin 1992) fait reconnaître le titre autochtone en Australie, qui présente des excuses nationales le 13 février 2008 avant le référendum rejeté sur la Voix (14 octobre 2023). En Nouvelle-Calédonie, les accords de Matignon (1988) et de Nouméa (1998) précèdent trois référendums (2018, 2020, 2021) et les émeutes de mai 2024 ; à Bougainville, la guerre de 1988–1998 est suivie d'un référendum en 2019. Tuvalu signe l'union Falepili avec l'Australie en novembre 2023.",
"Royaumes andins et peuples autonomes":"Vers l'an 1000, Tiwanaku et Wari déclinent ; le dépeuplement de Wari est daté d'environ 1000 et les causes, dont la sécheresse, sont débattues. Sur la côte nord, Chimor, dernier royaume chimú, a pour capitale Chan Chan. À Cuzco se forme, au début du XIIIe siècle selon les sources, le petit royaume qui deviendra l'empire inca.",
"Tawantinsuyu, l'empire inca":"À partir de 1438 selon la chronologie classique, Pachacutec transforme Cuzco en capitale du Tawantinsuyu ; les dates restent approximatives, les Incas ne comptant pas les années. L'empire absorbe Chimor vers 1470 et s'étend de l'Équateur actuel au Chili central, relié par le Qhapaq Ñan. Après la mort de Huayna Cápac vers 1527, une guerre civile (1529-1532) précède l'arrivée de Pizarro à Cajamarca le 16 novembre 1532.",
"Conquête et colonies ibériques":"Après Cajamarca, les Espagnols fondent Lima (1535) et Bogotá (1538), créent la vice-royauté du Pérou (1542) et exploitent l'argent de Potosí grâce à la mita. Les Portugais s'installent au Brésil (Salvador, 1549), tandis que les Mapuche résistent, comme à Tucapel (1553) et à Curalaba (1598). Au XVIIe siècle, les Néerlandais tiennent une partie du Nord-Est brésilien de 1630 à 1654, et les réductions jésuites comptent environ 141 000 Guaraní en 1732.",
"Réformes et révoltes coloniales":"Les Bourbons rétablissent la Nouvelle-Grenade en 1739 et créent la vice-royauté du Río de la Plata en 1776 ; la ruée vers l'or du Minas Gerais s'étend au Brésil depuis les années 1690. Le traité de Madrid (1750) déclenche la guerre guaranie, puis les jésuites sont expulsés en 1767. Les révoltes de Túpac Amaru II, de Túpac Katari et des comuneros (1780-1781), puis les invasions britanniques de Buenos Aires (1806-1807), précèdent la crise de 1808.",
"Indépendances":"L'invasion napoléonienne de la péninsule Ibérique (1807–1808) rompt le lien avec les métropoles : la cour portugaise s'installe à Rio en 1808 et des juntes se forment dans l'empire espagnol dès 1809–1810. Les campagnes de San Martín et de Bolívar aboutissent à la bataille d'Ayacucho (9 décembre 1824), tandis que le Brésil proclame son indépendance en 1822 en conservant la monarchie. Le projet de la Grande-Colombie, né en 1819, se disloque en 1830.",
"Nations, caudillos et frontières":"Après la dissolution de la Grande-Colombie et de la Confédération péruvio-bolivienne (1839), les frontières se fixent par la guerre : guerre de la Triple-Alliance (1864–1870), guerre du Pacifique (1879–1884), occupation de l'Araucanie et conquête du désert argentin aux dépens des peuples autochtones. L'économie d'exportation (nitrate, caoutchouc amazonien de 1879 à 1912 environ) s'appuie sur ces conquêtes ; le Brésil abolit l'esclavage en 1888, devient une république en 1889, et le Panama se sépare de la Colombie en 1903, avant l'ouverture du canal en 1914.",
"Populismes, dictatures et guerre froide":"Les conflits frontaliers (Chaco 1932–1935, Leticia 1932–1933, Pérou–Équateur 1941) coexistent avec l'essor de mouvements populistes (Perón en Argentine, révolution bolivienne de 1952). Entre 1964 (Brésil) et 1976 (Argentine), des régimes militaires s'installent dans plusieurs pays ; le plan Condor (1975) coordonne leurs répressions. La guerre des Malouines (1982) et la crise de la dette précèdent les transitions démocratiques de 1983 à 1990.",
"Démocraties contemporaines":"Le Mercosur (1991), la Communauté andine (1996), puis l'UNASUR (2008) structurent l'intégration régionale, tandis que le canal de Panama passe sous contrôle panaméen le 31 décembre 1999 et que le différend Pérou–Équateur est clos en 1998. Gouvernements de gauche (« marée rose » dès 1998), accord de paix colombien de 2016 et exode vénézuélien de plus de 7,9 millions de personnes selon le HCR marquent la période. Le 3 janvier 2026, une opération militaire américaine à Caracas aboutit à la capture de Nicolás Maduro.",
"Royaumes, califats et Song":"La Chine est partagée entre les Song, les Liao puis les Jin (1115) ; les Song du Sud s'installent après 1127. À l'ouest, les Seldjoukides s'imposent au XIe siècle ; en Inde, les Chola dominent le sud jusqu'au XIIIe siècle et le sultanat de Delhi naît en 1206. Angkor atteint son apogée au XIIe siècle ; au Japon, le shogunat de Kamakura s'installe vers 1185-1192.",
"Empire mongol":"Gengis Khan unifie les Mongols en 1206 et ses successeurs conquièrent la Chine du nord, l'Asie centrale, la Perse, puis Bagdad (1258). L'empire se divise en quatre ensembles : les Yuan (Khubilai), l'Ilkhanat, la Horde d'Or et le khanat de Djaghataï. Famines, crues du fleuve Jaune, rivalités de cour et révoltes (Turbans rouges) précèdent la chute des Yuan en 1368.",
"Ming, Timourides, empires de la poudre":"Les Ming remplacent les Yuan en 1368. Tamerlan bâtit un vaste empire en Asie centrale et au Moyen-Orient (mort en 1405) ; les Ottomans prennent Constantinople en 1453. Les Safavides (1501) et les Moghols (1526) fondent de grands États à armes à feu. Les Portugais arrivent dans l'océan Indien après 1498.",
"Qing, Moghols, compagnies européennes":"Les Qing prennent Pékin en 1644 et étendent la Chine vers le Tibet et le Xinjiang. L'empire moghol atteint son extension maximale sous Aurangzeb, puis se fragmente. Les compagnies des Indes néerlandaise (1602) et britannique (1600) s'enracinent ; le Japon des Tokugawa limite ses échanges ; les Russes atteignent la mer d'Okhotsk vers 1639-1640.",
"Impérialismes":"Guerres de l'opium (1839-1842), contrôle britannique de l'Inde (1858), conquêtes russes en Asie centrale, Indochine française et Indes néerlandaises : les puissances européennes étendent leur emprise. Le Japon de l'ère Meiji (1868) se modernise et devient une puissance régionale ; la dynastie Qing tombe en 1911-1912.",
"Guerres et révolutions":"La Première Guerre mondiale entraîne la disparition de l'Empire ottoman (aboli en 1922), dont les territoires arabes passent sous mandat. La Chine républicaine connaît la guerre civile puis l'invasion japonaise (1937) ; le Japon étend son empire jusqu'en 1945. La Seconde Guerre mondiale se termine en Asie par la capitulation japonaise.",
"Décolonisation et guerre froide":"Indépendance de l'Inde et du Pakistan (1947), de l'Indonésie (1949) puis d'une grande partie de l'Asie du Sud et du Sud-Est. La République populaire de Chine est proclamée en 1949 ; la guerre de Corée (1950-1953) et la guerre du Vietnam illustrent l'affrontement entre blocs. La dissolution de l'URSS en 1991 clôt la période.",
"Asie contemporaine":"L'effondrement de l'URSS donne naissance à de nouveaux États en Asie centrale et dans le Caucase. La Chine, l'Inde et plusieurs pays d'Asie du Sud-Est connaissent une forte croissance économique ; les frontières héritées de la décolonisation restent, pour certaines, contestées.",
"Ghana, Almoravides, Fatimides":"Le royaume de Ghana domine le commerce de l'or sahélien, puis décline à partir du XIe siècle ; sa conquête par les Almoravides (1076-1077), longtemps admise, est aujourd'hui contestée. Les Almoravides puis les Almohades (1147) unifient le Maghreb et al-Andalus ; les Fatimides gouvernent l'Égypte jusqu'en 1171. Sur la côte est, les cités swahilies prospèrent ; l'Éthiopie est alors aux mains de la dynastie Zagwé.",
"Mali, Mamelouks, Zimbabwe":"Soundiata Keïta fonde l'empire du Mali vers 1235 ; le pèlerinage de Mansa Moussa (1324) en fait connaître la richesse. Les Mamelouks règnent sur l'Égypte à partir de 1250 ; la dynastie salomonide s'installe en Éthiopie vers 1270. Le Grand Zimbabwe (v. 1100 – v. 1550) et Kilwa (apogée au XIVe siècle) prospèrent ; les Portugais commencent à longer les côtes (Ceuta 1415, cap de Bonne-Espérance 1488).",
"Songhaï, Kongo, Ottomans, traite":"L'empire songhaï domine le Sahel au XVIe siècle et tombe devant le Maroc en 1591. Les Ottomans conquièrent l'Égypte (1517) puis une grande partie du Maghreb. Le Kongo et l'Angola entrent en contact étroit avec le Portugal ; la traite atlantique, déjà commencée, prend de l'ampleur.",
"Traites et royaumes":"La traite atlantique atteint son maximum au XVIIIe siècle et nourrit des États comme l'Asante, le Dahomey ou l'Oyo. La colonie du Cap, fondée par les Néerlandais en 1652, s'étend lentement. L'expédition de Bonaparte en Égypte (1798) marque l'entrée des rivalités européennes en Afrique du Nord-Est.",
"Abolitions, jihads, Mfecane":"Le Royaume-Uni abolit la traite en 1807. Le jihad d'Ousmane dan Fodio (1804-1808) fonde le califat de Sokoto ; en Afrique australe, le Mfecane bouleverse les peuples à partir des années 1810. La France conquiert l'Algérie (1830), le sultanat de Zanzibar prospère et le canal de Suez ouvre en 1869.",
"Partage":"Les puissances européennes se partagent presque tout le continent, la conférence de Berlin (1884-1885) en fixant les règles. L'Éthiopie bat l'Italie à Adoua (1896) ; la guerre des Boers (1899-1902) oppose Britanniques et républiques afrikaners. En 1914, seuls l'Éthiopie et le Liberia restent indépendants.",
"Ordre colonial":"La Première Guerre mondiale transfère les colonies allemandes à la France, au Royaume-Uni et à d'autres sous mandat. L'Italie envahit l'Éthiopie en 1935. Pendant la Seconde Guerre mondiale, l'Afrique du Nord est un théâtre de guerre et des soldats africains combattent dans les armées coloniales.",
"Décolonisation":"La Libye devient indépendante en 1951, le Ghana en 1957 ; en 1960, « année de l'Afrique », 17 colonies deviennent indépendantes. L'Algérie l'obtient en 1962 après une guerre de huit ans. La chute de l'empire colonial portugais (1974-1975) aboutit aux indépendances de l'Angola et du Mozambique.",
"Après les indépendances":"L'apartheid prend fin en Afrique du Sud (élections de 1994) ; le génocide des Tutsi au Rwanda (1994) et plusieurs guerres civiles marquent la période. L'Union africaine remplace l'OUA en 2002 ; le Soudan du Sud devient indépendant en 2011."
};
const W=q=>"https://fr.wikipedia.org/w/index.php?search="+encodeURIComponent(q);
const ERAREF={
"Navigateurs et chefferies du Pacifique":[["History of Hawaii (Wikipédia EN)", "https://en.wikipedia.org/wiki/History_of_Hawaii"], ["Te Ara : premiers peuplements de la Nouvelle-Zélande", "https://teara.govt.nz/en/when-was-new-zealand-first-settled"], ["History of Easter Island (Wikipédia EN)", "https://en.wikipedia.org/wiki/History_of_Easter_Island"], ["Nan Madol (Wikipédia EN)", "https://en.wikipedia.org/wiki/Nan_Madol"], ["Tuʻi Tonga Empire (Wikipédia EN)", "https://en.wikipedia.org/wiki/Tu%CA%BBi_Tonga_Empire"], ["Polynesian navigation (Wikipédia EN)", "https://en.wikipedia.org/wiki/Polynesian_navigation"]],
"Premiers navigateurs européens":[["Ferdinand Magellan (Wikipédia EN)", "https://en.wikipedia.org/wiki/Ferdinand_Magellan"], ["Álvaro de Mendaña de Neira (Wikipédia EN)", "https://en.wikipedia.org/wiki/%C3%81lvaro_de_Menda%C3%B1a_de_Neira"], ["Pedro Fernandes de Queirós (Wikipédia EN)", "https://en.wikipedia.org/wiki/Pedro_Fernandes_de_Queir%C3%B3s"], ["Willem Janszoon (Wikipédia EN)", "https://en.wikipedia.org/wiki/Willem_Janszoon"], ["Abel Tasman (Wikipédia EN)", "https://en.wikipedia.org/wiki/Abel_Tasman"], ["Jacob Roggeveen (Wikipédia EN)", "https://en.wikipedia.org/wiki/Jacob_Roggeveen"]],
"Expéditions, baleiniers et missions":[["James Cook (Wikipédia EN)", "https://en.wikipedia.org/wiki/James_Cook"], ["First Fleet (Wikipédia EN)", "https://en.wikipedia.org/wiki/First_Fleet"], ["Mutiny on the Bounty (Wikipédia EN)", "https://en.wikipedia.org/wiki/Mutiny_on_the_Bounty"], ["Kamehameha I (Wikipédia EN)", "https://en.wikipedia.org/wiki/Kamehameha_I"], ["Musket Wars (Wikipédia EN)", "https://en.wikipedia.org/wiki/Musket_Wars"], ["Black War (Wikipédia EN)", "https://en.wikipedia.org/wiki/Black_War"]],
"Colonisation et partage du Pacifique":[["Treaty of Waitangi (Wikipédia EN)", "https://en.wikipedia.org/wiki/Treaty_of_Waitangi"], ["New Zealand Wars (Wikipédia EN)", "https://en.wikipedia.org/wiki/New_Zealand_Wars"], ["Blackbirding (Wikipédia EN)", "https://en.wikipedia.org/wiki/Blackbirding"], ["Kingdom of Tahiti (Wikipédia EN)", "https://en.wikipedia.org/wiki/Kingdom_of_Tahiti"], ["German New Guinea (Wikipédia EN)", "https://en.wikipedia.org/wiki/German_New_Guinea"], ["Kingdom of Hawaii (Wikipédia EN)", "https://en.wikipedia.org/wiki/Kingdom_of_Hawaii"]],
"Empires coloniaux et mandats":[["Federation of Australia (Wikipédia EN)", "https://en.wikipedia.org/wiki/Federation_of_Australia"], ["Immigration Restriction Act 1901 (Wikipédia EN)", "https://en.wikipedia.org/wiki/Immigration_Restriction_Act_1901"], ["History of Samoa (Wikipédia EN)", "https://en.wikipedia.org/wiki/History_of_Samoa"], ["South Seas Mandate (Wikipédia EN)", "https://en.wikipedia.org/wiki/South_Seas_Mandate"], ["Stolen Generations (Wikipédia EN)", "https://en.wikipedia.org/wiki/Stolen_Generations"]],
"Guerre du Pacifique":[["Attack on Pearl Harbor (Wikipédia EN)", "https://en.wikipedia.org/wiki/Attack_on_Pearl_Harbor"], ["Battle of the Coral Sea (Wikipédia EN)", "https://en.wikipedia.org/wiki/Battle_of_the_Coral_Sea"], ["Guadalcanal campaign (Wikipédia EN)", "https://en.wikipedia.org/wiki/Guadalcanal_campaign"], ["Kokoda Track campaign (Wikipédia EN)", "https://en.wikipedia.org/wiki/Kokoda_Track_campaign"], ["Battle of Tarawa (Wikipédia EN)", "https://en.wikipedia.org/wiki/Battle_of_Tarawa"]],
"Tutelles, essais nucléaires et indépendances":[["Operation Crossroads (Wikipédia EN)", "https://en.wikipedia.org/wiki/Operation_Crossroads"], ["Castle Bravo (Wikipédia EN)", "https://en.wikipedia.org/wiki/Castle_Bravo"], ["Moruroa (Wikipédia EN)", "https://en.wikipedia.org/wiki/Moruroa"], ["Maralinga (Wikipédia EN)", "https://en.wikipedia.org/wiki/Maralinga"], ["Papua New Guinea (Wikipédia EN)", "https://en.wikipedia.org/wiki/Papua_New_Guinea"], ["1967 Australian referendum (Wikipédia EN)", "https://en.wikipedia.org/wiki/1967_Australian_referendum_(Aboriginals)"]],
"Océanie contemporaine":[["Mabo v Queensland (No 2) (Wikipédia EN)", "https://en.wikipedia.org/wiki/Mabo_v_Queensland_(No_2)"], ["2023 Australian Indigenous Voice referendum (Wikipédia EN)", "https://en.wikipedia.org/wiki/2023_Australian_Indigenous_Voice_referendum"], ["History of New Caledonia (Wikipédia EN)", "https://en.wikipedia.org/wiki/History_of_New_Caledonia"], ["2024 New Caledonia unrest (Wikipédia EN)", "https://en.wikipedia.org/wiki/2024_New_Caledonia_unrest"], ["Bougainville Civil War (Wikipédia EN)", "https://en.wikipedia.org/wiki/Bougainville_Civil_War"], ["Tuvalu (Wikipédia EN)", "https://en.wikipedia.org/wiki/Tuvalu"]],
"Royaumes andins et peuples autonomes":[["Tiwanaku (Wikipédia EN)", "https://en.wikipedia.org/wiki/Tiwanaku"], ["Wari culture (Wikipédia EN)", "https://en.wikipedia.org/wiki/Wari_culture"], ["Chimor (Wikipédia EN)", "https://en.wikipedia.org/wiki/Chimor"], ["Chan Chan (Wikipédia EN)", "https://en.wikipedia.org/wiki/Chan_Chan"], ["Inca Empire (Wikipédia EN)", "https://en.wikipedia.org/wiki/Inca_Empire"]],
"Tawantinsuyu, l'empire inca":[["Pachacuti (Wikipédia EN)", "https://en.wikipedia.org/wiki/Pachacuti"], ["Inca Empire (Wikipédia EN)", "https://en.wikipedia.org/wiki/Inca_Empire"], ["Inca road system (Wikipédia EN)", "https://en.wikipedia.org/wiki/Inca_road_system"], ["Huayna Capac (Wikipédia EN)", "https://en.wikipedia.org/wiki/Huayna_Capac"], ["Inca Civil War (Wikipédia EN)", "https://en.wikipedia.org/wiki/Inca_Civil_War"], ["Battle of Cajamarca (Wikipédia EN)", "https://en.wikipedia.org/wiki/Battle_of_Cajamarca"]],
"Conquête et colonies ibériques":[["Spanish conquest of the Inca Empire (Wikipédia EN)", "https://en.wikipedia.org/wiki/Spanish_conquest_of_the_Inca_Empire"], ["Viceroyalty of Peru (Wikipédia EN)", "https://en.wikipedia.org/wiki/Viceroyalty_of_Peru"], ["Potosí (Wikipédia EN)", "https://en.wikipedia.org/wiki/Potosí"], ["Salvador, Bahia (Wikipédia EN)", "https://en.wikipedia.org/wiki/Salvador,_Bahia"], ["Dutch Brazil (Wikipédia EN)", "https://en.wikipedia.org/wiki/Dutch_Brazil"], ["Jesuit Reductions (Wikipédia EN)", "https://en.wikipedia.org/wiki/Jesuit_Reductions"]],
"Réformes et révoltes coloniales":[["Viceroyalty of New Granada (Wikipédia EN)", "https://en.wikipedia.org/wiki/Viceroyalty_of_New_Granada"], ["Viceroyalty of the Río de la Plata (Wikipédia EN)", "https://en.wikipedia.org/wiki/Viceroyalty_of_the_Río_de_la_Plata"], ["Brazilian Gold Rush (Wikipédia EN)", "https://en.wikipedia.org/wiki/Brazilian_Gold_Rush"], ["Guaraní War (Wikipédia EN)", "https://en.wikipedia.org/wiki/Guaraní_War"], ["Túpac Amaru II (Wikipédia EN)", "https://en.wikipedia.org/wiki/Túpac_Amaru_II"], ["British invasions of the River Plate (Wikipédia EN)", "https://en.wikipedia.org/wiki/British_invasions_of_the_River_Plate"]],
"Indépendances":[["Spanish American wars of independence (Wikipédia EN)", "https://en.wikipedia.org/wiki/Spanish_American_wars_of_independence"], ["Transfert de la cour portugaise au Brésil (Wikipédia FR)", "https://fr.wikipedia.org/wiki/Transfert_de_la_cour_portugaise_au_Brésil"], ["Independence of Brazil (Wikipédia EN)", "https://en.wikipedia.org/wiki/Independence_of_Brazil"], ["Battle of Ayacucho (Wikipédia EN)", "https://en.wikipedia.org/wiki/Battle_of_Ayacucho"], ["Gran Colombia (Wikipédia EN)", "https://en.wikipedia.org/wiki/Gran_Colombia"]],
"Nations, caudillos et frontières":[["Paraguayan War (Wikipédia EN)", "https://en.wikipedia.org/wiki/Paraguayan_War"], ["War of the Pacific (Wikipédia EN)", "https://en.wikipedia.org/wiki/War_of_the_Pacific"], ["Conquest of the Desert (Wikipédia EN)", "https://en.wikipedia.org/wiki/Conquest_of_the_Desert"], ["Amazon rubber boom (Wikipédia EN)", "https://en.wikipedia.org/wiki/Amazon_rubber_boom"], ["Lei Áurea (Wikipédia EN)", "https://en.wikipedia.org/wiki/Lei_%C3%81urea"], ["Panama Canal (Wikipédia EN)", "https://en.wikipedia.org/wiki/Panama_Canal"]],
"Populismes, dictatures et guerre froide":[["Chaco War (Wikipédia EN)", "https://en.wikipedia.org/wiki/Chaco_War"], ["Juan Perón (Wikipédia EN)", "https://en.wikipedia.org/wiki/Juan_Per%C3%B3n"], ["Operation Condor (Wikipédia EN)", "https://en.wikipedia.org/wiki/Operation_Condor"], ["Brazilian military government (Wikipédia EN)", "https://en.wikipedia.org/wiki/Brazilian_military_government"], ["Falklands War (Wikipédia EN)", "https://en.wikipedia.org/wiki/Falklands_War"], ["Latin American debt crisis (Wikipédia EN)", "https://en.wikipedia.org/wiki/Latin_American_debt_crisis"]],
"Démocraties contemporaines":[["Mercosur (Wikipédia EN)", "https://en.wikipedia.org/wiki/Mercosur"], ["Andean Community (Wikipédia EN)", "https://en.wikipedia.org/wiki/Andean_Community"], ["Union of South American Nations (Wikipédia EN)", "https://en.wikipedia.org/wiki/Union_of_South_American_Nations"], ["Pink tide (Wikipédia EN)", "https://en.wikipedia.org/wiki/Pink_tide"], ["Venezuelan refugee crisis (Wikipédia EN)", "https://en.wikipedia.org/wiki/Venezuelan_refugee_crisis"], ["US strikes Venezuela and says its leader Maduro has been captured (PBS NewsHour)", "https://www.pbs.org/newshour/world/us-strikes-venezuela-and-says-its-leader-maduro-has-been-captured-and-flown-out-of-the-country"]],
"Royaumes, califats et Song":[["Dynastie Song",W("Dynastie Song")],["Dynastie Jin (1115-1234)",W("Dynastie Jin (1115-1234)")],["Empire seldjoukide",W("Empire seldjoukide")],["Dynastie Chola",W("Dynastie Chola")],["Sultanat de Delhi",W("Sultanat de Delhi")],["Empire khmer",W("Empire khmer")],["Shogunat de Kamakura",W("Shogunat de Kamakura")]],
"Empire mongol":[["Empire mongol",W("Empire mongol")],["Siège de Bagdad (1258)",W("Siège de Bagdad (1258)")],["Dynastie Yuan",W("Dynastie Yuan")],["Fall of the Yuan (EN)","https://en.wikipedia.org/wiki/Red_Turban_Rebellions"]],
"Ming, Timourides, empires de la poudre":[["Dynastie Ming",W("Dynastie Ming")],["Tamerlan",W("Tamerlan")],["Chute de Constantinople",W("Chute de Constantinople")],["Empire safavide",W("Empire safavide")],["Empire moghol",W("Empire moghol")],["Vasco de Gama",W("Vasco de Gama")]],
"Qing, Moghols, compagnies européennes":[["Dynastie Qing",W("Dynastie Qing")],["Aurangzeb",W("Aurangzeb")],["Compagnie néerlandaise des Indes orientales",W("Compagnie néerlandaise des Indes orientales")],["Compagnie anglaise des Indes orientales",W("Compagnie anglaise des Indes orientales")],["Sakoku",W("Sakoku")],["Ivan Moskvitin (EN)","https://en.wikipedia.org/wiki/Ivan_Moskvitin"]],
"Impérialismes":[["Guerres de l'opium",W("Guerres de l'opium")],["Raj britannique",W("Raj britannique")],["Ère Meiji",W("Ère Meiji")],["Indochine française",W("Indochine française")],["Révolution chinoise de 1911",W("Révolution chinoise de 1911")]],
"Guerres et révolutions":[["Partition de l'Empire ottoman",W("Partition de l'Empire ottoman")],["Mandat de la Société des Nations",W("Mandat de la Société des Nations")],["Guerre sino-japonaise (1937-1945)",W("Guerre sino-japonaise (1937-1945)")],["Capitulation du Japon",W("Capitulation du Japon")]],
"Décolonisation et guerre froide":[["Partition des Indes",W("Partition des Indes")],["Révolution nationale indonésienne",W("Révolution nationale indonésienne")],["Proclamation de la République populaire de Chine",W("Proclamation de la République populaire de Chine")],["Guerre de Corée",W("Guerre de Corée")],["Dislocation de l'URSS",W("Dislocation de l'URSS")]],
"Asie contemporaine":[["Dislocation de l'URSS",W("Dislocation de l'URSS")],["Asie centrale",W("Asie centrale")]],
"Ghana, Almoravides, Fatimides":[["Ghana Empire (EN)","https://en.wikipedia.org/wiki/Ghana_Empire"],["Almohades",W("Almohades")],["Califat fatimide",W("Califat fatimide")],["Dynastie Zagwé",W("Dynastie Zagwé")],["Côte swahilie",W("Côte swahilie")]],
"Mali, Mamelouks, Zimbabwe":[["Empire du Mali",W("Empire du Mali")],["Mansa Moussa",W("Mansa Moussa")],["Sultanat mamelouk",W("Sultanat mamelouk d'Égypte")],["Dynastie salomonide",W("Dynastie salomonide")],["Kilwa (World History Encyclopedia)","https://www.worldhistory.org/trans/fr/1-18052/kilwa"],["Grand Zimbabwe",W("Grand Zimbabwe")],["Bartolomeu Dias",W("Bartolomeu Dias")]],
"Songhaï, Kongo, Ottomans, traite":[["Empire songhaï",W("Empire songhaï")],["Bataille de Tondibi",W("Bataille de Tondibi")],["Guerre ottomano-mamelouke (1516-1517)",W("Guerre ottomano-mamelouke (1516-1517)")],["Royaume du Kongo",W("Royaume du Kongo")],["Traite atlantique",W("Traite atlantique")]],
"Traites et royaumes":[["Traite atlantique",W("Traite atlantique")],["Empire ashanti",W("Empire ashanti")],["Royaume du Dahomey",W("Royaume du Dahomey")],["Colonie du Cap",W("Colonie du Cap")],["Campagne d'Égypte",W("Campagne d'Égypte")]],
"Abolitions, jihads, Mfecane":[["Slave Trade Act 1807",W("Slave Trade Act 1807")],["Sokoto Caliphate (EN)","https://en.wikipedia.org/wiki/Sokoto_Caliphate"],["Mfecane",W("Mfecane")],["Conquête de l'Algérie par la France",W("Conquête de l'Algérie par la France")],["Canal de Suez",W("Canal de Suez")]],
"Partage":[["Conférence de Berlin",W("Conférence de Berlin")],["Bataille d'Adoua",W("Bataille d'Adoua")],["Seconde guerre des Boers",W("Seconde guerre des Boers")],["Partage de l'Afrique",W("Partage de l'Afrique")]],
"Ordre colonial":[["Mandat de la Société des Nations",W("Mandat de la Société des Nations")],["Seconde guerre italo-éthiopienne",W("Seconde guerre italo-éthiopienne")],["Campagne d'Afrique du Nord",W("Campagne d'Afrique du Nord")]],
"Décolonisation":[["Year of Africa (EN)","https://en.wikipedia.org/wiki/Year_of_Africa"],["Guerre d'Algérie",W("Guerre d'Algérie")],["Révolution des Œillets",W("Révolution des Œillets")]],
"Après les indépendances":[["Fin de l'apartheid",W("Fin de l'apartheid")],["Génocide des Tutsi au Rwanda",W("Génocide des Tutsi au Rwanda")],["Union africaine",W("Union africaine")],["Indépendance du Soudan du Sud",W("Soudan du Sud")]]
};
function uxEraRefs(e){ const r=ERAREF[e[2]]; return r?`<p class="eref">Pour vérifier : ${r.map(([l,u])=>`<a href="${u}" target="_blank" rel="noopener">${l}</a>`).join(" · ")}</p>`:""; }
function uxEra(y){ return ERAS.find(e=>y>=e[0]&&y<e[1])||ERAS[ERAS.length-1]; }
function uxEraHTML(e){ const t=ERATXT[e[2]]; return t?`<div class="eraP"><b>${e[2]}</b> <small>${e[0]}–${Math.min(e[1],Y1)>=Y1?"aujourd'hui":e[1]}</small><p>${t}</p>${uxEraRefs(e)}</div>`:""; }
let eraShown=null, eraCand=null, eraN=0;
setInterval(()=>{
 const e=uxEra(year), hp=panel.querySelector(".eraP"); 
 if(eraCand!==e[2]){ eraCand=e[2]; eraN=0; toastG.querySelectorAll('[data-k^="era"]').forEach(x=>{ if(x.dataset.k!=="era"+e[2]) x.remove(); }); } else eraN++;
 if(eraN===1&&eraShown!==e[2]){ const first=eraShown===null; eraShown=e[2]; if(!first&&ERATXT[e[2]]&&!uxTour&&!cmp&&!film){ const d=document.createElement("div"); d.className="toast"; d.dataset.k="era"+e[2];
   d.innerHTML=`<button class="tx" aria-label="Fermer">×</button><div class="ey">🕰 NOUVELLE ÈRE · ${e[0]}–${e[1]>=Y1?"aujourd'hui":e[1]}</div><b>${e[2]}</b><p>${ERATXT[e[2]]}</p>${uxEraRefs(e)}`;
   const cl=()=>{ d.classList.add("out"); setTimeout(()=>d.remove(),400); }; d.querySelector(".tx").onclick=cl; setTimeout(cl,16000);
   toastG.querySelectorAll('[data-k^="era"]').forEach(x=>x.remove()); toastG.prepend(d); while(toastG.children.length>3) toastG.lastChild.remove(); }
  if(hp&&!sel) hp.outerHTML=uxEraHTML(e); }
},500);
/* ===== (11) glossaire consultable ===== */
const GLB=document.createElement("button"); GLB.className="btn"; GLB.textContent="Glossaire"; $("#srcbtn").before(GLB);
const GLM=document.createElement("div"); GLM.className="uxgl"; GLM.hidden=true; GLM.setAttribute("role","dialog"); GLM.setAttribute("aria-label","Glossaire");
GLM.innerHTML=`<div class="uxglb"><div class="uxglh"><b>Glossaire</b><input id="uxglq" type="search" placeholder="Filtrer (nom, rôle, lieu…)" autocomplete="off"><div class="uxglt"><button class="btn on" data-k="p">Personnes</button><button class="btn" data-k="pl">Lieux et villes</button><button class="btn" data-k="x">Sites et traités</button></div><button class="btn" id="uxglx" aria-label="Fermer">×</button></div><div class="uxgll" id="uxgll"></div></div>`;
document.body.appendChild(GLM);
let glKind="p";
const glKeys=k=>k==="p"?GLP.map((_,i)=>"p"+i):k==="x"?GLX.map((_,i)=>"x"+i):PL.map((_,i)=>"pl"+i);
function glRender(){
 const q=norm($("#uxglq").value.trim()).o, toks=q.split(/\s+/).filter(Boolean); const out=[];
 for(const key of glKeys(glKind)){ let html; try{ html=gContent(key); }catch(e){ continue; } const txt=norm(html.replace(/<[^>]+>/g," ")).o; if(toks.every(t=>txt.includes(t))) out.push({key,html}); }
 const nm=h=>(h.match(/<b>([^<]*)<\/b>/)||["",""])[1]; out.sort((a,b)=>nm(a.html).localeCompare(nm(b.html),"fr"));
 $("#uxgll").innerHTML=out.length?out.map(o=>`<div class="glc">${o.html}</div>`).join(""):`<p class="note">Aucun résultat.</p>`;
 $("#uxgll").dataset.n=out.length; GLM.querySelector(".uxglh b").textContent=`Glossaire (${out.length})`;
 $("#uxgll").querySelectorAll("[data-fly],[data-flyp]").forEach(fb=>fb.onclick=()=>{ const at=fb.dataset.flyp!=null?PL[+fb.dataset.flyp].at:project(...fb.dataset.fly.split(",").map(Number)); GLM.hidden=true; flyTo({x:at[0]-45,y:at[1]-45,w:90,h:90},900); gMark(at); });
}
GLB.onclick=()=>{ GLM.hidden=false; glRender(); $("#uxglq").focus(); };
$("#uxglx").onclick=()=>{ GLM.hidden=true; };
GLM.addEventListener("pointerdown",e=>{ if(e.target===GLM) GLM.hidden=true; });
document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&!GLM.hidden) GLM.hidden=true; });
$("#uxglq").addEventListener("input",glRender);
GLM.querySelectorAll(".uxglt button").forEach(b=>b.onclick=()=>{ glKind=b.dataset.k; GLM.querySelectorAll(".uxglt button").forEach(x=>x.classList.toggle("on",x===b)); glRender(); });
/* ===== (13) aide au premier lancement ===== */
const HELP=[["footer.timebar","La frise du temps","Appuyez sur lecture : la carte avance d'année en année et s'arrête à chaque événement. Les ères et les repères de la frise sont cliquables ; glissez pour changer d'année."],
[".ctrls","Explorer la carte","Le premier bouton ouvre le centre d'exploration : visites guidées, regards croisés, langues, histoire d'un pays. Cliquez un territoire sur la carte pour ouvrir sa fiche."],
["#modesw","Essentiel ou Complet","Essentiel raconte l'histoire rapide, avec les événements majeurs et des fiches courtes. Complet affiche toutes les données, tous les calques et les sources."]];
const HLP=document.createElement("div"); HLP.className="uxhelp"; HLP.hidden=true; HLP.innerHTML=`<div class="uxring"></div><div class="uxhc" role="dialog" aria-label="Aide"><b></b><p></p><div class="uxhb"><button class="btn" data-h="x">Passer</button><span></span><button class="btn on" data-h="n">Suivant</button></div></div>`; document.body.appendChild(HLP);
let hlpI=0;
function uxHelp(i){ hlpI=i; if(i>=HELP.length){ HLP.hidden=true; lsSet("ux-aide","1"); return; } HLP.hidden=false; const [selq,t,x]=HELP[i], el=document.querySelector(selq), r=(el||document.body).getBoundingClientRect(), g=HLP.firstChild.style;
 g.left=(r.left-6)+"px"; g.top=(r.top-6)+"px"; g.width=(r.width+12)+"px"; g.height=(r.height+12)+"px";
 HLP.querySelector("b").textContent=t; HLP.querySelector("p").textContent=x; HLP.querySelector("span").textContent=`${i+1}/${HELP.length}`; HLP.querySelector('[data-h="n"]').textContent=i===HELP.length-1?"Terminer":"Suivant"; }
HLP.querySelector('[data-h="n"]').onclick=()=>uxHelp(hlpI+1); HLP.querySelector('[data-h="x"]').onclick=()=>uxHelp(HELP.length);
addEventListener("resize",()=>{ if(!HLP.hidden) uxHelp(hlpI); });
const HLB=document.createElement("button"); HLB.className="btn"; HLB.textContent="? Aide"; HLB.onclick=()=>uxHelp(0); uxBar.querySelector(".uxbtns").appendChild(HLB);
if(!lsGet("ux-aide")&&!HASHED){ const w=setInterval(()=>{ if(document.body.classList.contains("intro")||document.hidden||playing||!card.hidden) return; /* jamais par-dessus une lecture ou un carton d'événement */ clearInterval(w); uxHelp(0); },1200); }
/* ===== (7) comparaison de deux dates ===== */
const cmpG=document.createElementNS(NS,"g"); cmpG.setAttribute("pointer-events","none"); focusG.parentNode.appendChild(cmpG);
const CMB=document.createElement("button"); CMB.className="btn"; CMB.textContent="⇄ Comparer"; CMB.title="Comparer deux dates (touche C pour basculer)"; uxBar.querySelector(".uxbtns").insertBefore(CMB,HLB);
const CMP=document.createElement("div"); CMP.className="uxleg uxcmp"; CMP.hidden=true; uxBar.insertBefore(CMP,uxBar.firstChild);
let cmp=null;
function uxState(y){ const key=snapFor(y), m=new Map(); for(const f of GEO.snaps[key]){ let r; try{ r=resolve(f,key,y); }catch(e){ continue; } const lk=lkOf(f,key); if(!lk||lk[0]==="?"||!r||!r.ref) continue; const q=m.get(lk); if(!q||f.a>q.a) m.set(lk,{a:f.a,ref:r.ref,by:r.by||null,label:r.label||nameOf(r.ref)}); } return m; }
function uxCmpDraw(){ cmpG.innerHTML=""; if(!cmp||(year!==cmp.a&&year!==cmp.b)) return; const side=year===cmp.b?"b":"a";
 for(const o of cur.feats){ const c=cmp.cls[side][o.lk]; if(!c||!o.p) continue; const p=document.createElementNS(NS,"path"); p.setAttribute("d",o.p.getAttribute("d")); p.setAttribute("class","cmpp "+c); cmpG.appendChild(p); }
 CMP.querySelectorAll("[data-side]").forEach(b=>b.classList.toggle("on",b.dataset.side===side)); }
function uxCmpGo(side){ if(!cmp) return; stop(); hideEvent(); setYear(cmp[side]); setTimeout(uxCmpDraw,80); }
function uxCmpRun(a,b){
 a=Math.max(Y0,Math.min(Y1,Math.round(a))); b=Math.max(Y0,Math.min(Y1,Math.round(b))); if(a===b) b=Math.min(Y1,a+100); if(a>b) [a,b]=[b,a];
 const A=uxState(a), B=uxState(b), ap=[], di=[], ch=[], cls={a:{},b:{}}; const st=q=>q.by?`dominée par ${nameOf(q.by).replace(/ \(.*/,"")}`:"souveraine";
 for(const [lk,q] of B){ const p=A.get(lk); if(!p){ ap.push([lk,q.label,"b"]); cls.b[lk]="new"; } else if((p.by||"")!==(q.by||"")||p.ref!==q.ref){ ch.push([lk,p.ref!==q.ref&&p.label!==q.label?`${p.label} → ${q.label}`:`${q.label} : ${st(p)} → ${st(q)}`,"b"]); cls.b[lk]="chg"; cls.a[lk]="chg"; } }
 for(const [lk,p] of A) if(!B.has(lk)){ di.push([lk,p.label,"a"]); cls.a[lk]="gone"; }
 cmp={a,b,cls}; const li=L=>L.length?L.sort((x,y)=>x[1].localeCompare(y[1],"fr")).map(([lk,t,s])=>`<button data-go="${s}" data-lk="${escA(lk)}">${t}</button>`).join(""):`<span class="note">Aucune</span>`;
 CMP.innerHTML=`<div class="cmph"><input type="number" id="cmpa" value="${a}" min="${Y0}" max="${Y1}" aria-label="Première date"> ⇄ <input type="number" id="cmpb" value="${b}" min="${Y0}" max="${Y1}" aria-label="Seconde date"><button class="btn" id="cmpok">OK</button><button class="btn" id="cmpx" aria-label="Fermer">×</button></div>
 <div class="cmpt"><button class="btn" data-side="a">Voir ${a}</button><button class="btn" data-side="b">Voir ${b}</button></div>
 <b><i class="cdot new"></i>Apparues en ${b} (${ap.length})</b><div class="cmpl">${li(ap)}</div><b><i class="cdot gone"></i>Disparues depuis ${a} (${di.length})</b><div class="cmpl">${li(di)}</div><b><i class="cdot chg"></i>Statut ou nom changé (${ch.length})</b><div class="cmpl">${li(ch)}</div>
 <p class="note">Comparaison des territoires cartographiés, d'après les instantanés des deux dates. Touche C : basculer.</p>`;
 $("#cmpok").onclick=()=>uxCmpRun(+$("#cmpa").value,+$("#cmpb").value); $("#cmpx").onclick=uxCmpClose;
 CMP.querySelectorAll("[data-side]").forEach(x=>x.onclick=()=>uxCmpGo(x.dataset.side));
 CMP.querySelectorAll("[data-go]").forEach(x=>x.onclick=()=>{ uxCmpGo(x.dataset.go); setTimeout(()=>{ const o=mainOfLk(x.dataset.lk); if(o){ select(o); const bb=o.p.getBBox(); if(bb.width<GEO.W*.45) flyTo(pad(bb,2.4),700); } },120); });
 uxCmpGo("b");
}
function uxCmpClose(){ cmp=null; CMP.hidden=true; cmpG.innerHTML=""; }
CMB.onclick=()=>{ if(!CMP.hidden){ uxCmpClose(); return; } uxLegToggle(false); CMP.hidden=false; uxCmpRun(year, year+100>Y1?year-100:year+100); };
document.addEventListener("keydown",e=>{ if(!cmp||e.target.closest&&e.target.closest("input,textarea,select")) return; if(e.key==="c"||e.key==="C") uxCmpGo(year===cmp.b?"a":"b"); });
setInterval(()=>{ if(cmp&&cmpG.childNodes.length&&year!==cmp.a&&year!==cmp.b) cmpG.innerHTML=""; },500);
/* ===== (12) visites guidées ===== */
const TOURS=typeof UXTOURS!=="undefined"?UXTOURS:[];
var uxTour=null;
const TRB=document.createElement("button"); TRB.className="btn"; TRB.textContent="Visites ▾"; TRB.setAttribute("aria-expanded","false"); if(TOURS.length) GLB.before(TRB);
const TRM=document.createElement("div"); TRM.className="uxthp uxtrm"; TRM.hidden=true; document.body.appendChild(TRM);
const TRC=document.createElement("div"); TRC.className="uxtour"; TRC.hidden=true; $("#mapwrap").appendChild(TRC);
TRB.onclick=()=>{ if(!TRM.hidden){ TRM.hidden=true; return; } TRM.innerHTML=`<b>Visites guidées</b>`+TOURS.map((t,i)=>`<button class="trb" data-i="${i}"><strong>${t.title}</strong><small>${t.steps.length} étapes · ${t.steps[0].y}–${t.steps[t.steps.length-1].y}</small></button>`).join("")+`<p class="note">Chaque étape règle la date, zoome sur le lieu et cite sa source. Les flèches montrent le déplacement décrit par l’étape (voyage, campagne, flux) et s’accumulent au fil de la visite.</p>`; TRM.hidden=false; const r=TRB.getBoundingClientRect(); TRM.style.left=Math.max(8,Math.min(r.left,innerWidth-300))+"px"; TRM.style.top=(r.bottom+6)+"px"; TRM.style.bottom="auto";
 TRM.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{ TRM.hidden=true; uxTourGo(+b.dataset.i,0); }); };
document.addEventListener("pointerdown",e=>{ if(!TRM.hidden&&!e.target.closest(".uxtrm")&&e.target!==TRB) TRM.hidden=true; });
function uxTourGo(ti,i){ const t=TOURS[ti]; if(!t||i<0) return; if(i>t.steps.length){ uxTourEnd(); return; } if(i===t.steps.length){ uxTourAll(ti); return; } const s=t.steps[i]; uxTour={ti,i};
 if(document.body.classList.contains("intro")) introEnd(); stop(); hideEvent(); if(film) endFilm(); if(sel){ sel=null; SIG.panel=null; } uxCmpClose();
 setYear(s.y); const at=project(s.lon,s.lat), m=GEO.W*.05, fp=[at]; (s.mv||[]).forEach(a=>{ fp.push(project(a[1],a[2])); if(a.length>3) fp.push(project(a[4],a[5])); });
 const X=fp.map(q=>q[0]), Y=fp.map(q=>q[1]), x0=Math.min(...X), x1=Math.max(...X), y0=Math.min(...Y), y1=Math.max(...Y);
 const bw=Math.max(x1-x0+2*m,GEO.W*.13), bh=Math.max(y1-y0+2*m,GEO.W*.075), cx=(x0+x1)/2, cy=(y0+y1)/2;
 camBack=null; if(innerWidth>820) flyTo({x:cx-bw/2,y:cy-bh/2,w:bw,h:bh*1.75},900,0,true); else requestAnimationFrame(()=>{ if(!uxTour) return; const wr=$("#mapwrap").getBoundingClientRect(), wh=wr.height||1, top=Math.max(wr.top,$("#yearbig").getBoundingClientRect().bottom+6), bot=Math.min(wr.bottom,TRC.getBoundingClientRect().top-10), fh=bot-top, pb={x:cx-bw/2,y:cy-bh/2,w:bw,h:bh}; if(fh>70){ pb.y-=pb.h*(wh/fh-1)/2; pb.h*=wh/fh; flyTo(pb,900,(top+bot)/2-(wr.top+wh/2),true); } else flyTo({x:cx-bw/2,y:cy-bh/2,w:bw,h:bh*1.75},900,0,true); }); toastG.querySelectorAll('[data-k^="era"]').forEach(x=>x.remove()); uxTourDraw(); setTimeout(()=>{ if(uxTour){ uxTourDraw(); if(!trans) drawOverlays(); } },980);
 TRC.hidden=false; TRC.innerHTML=`<div class="trh"><span>Visite · ${t.title}</span><button class="tx" aria-label="Quitter la visite">×</button></div>${i===0?`<p class="tri">${t.intro}</p>`:""}<b>${s.y} · ${s.t}</b><small>${s.place||""}</small><p>${s.x}</p><p class="eref">Source : <a href="${s.src[1]}" target="_blank" rel="noopener">${s.src[0]}</a></p><div class="trn"><button class="btn" data-d="-1"${i?"":" disabled"}>◀ Précédent</button><span>${i+1}/${t.steps.length}</span><button class="btn on" data-d="1">${i===t.steps.length-1?"Vue d’ensemble ▶":"Suivant ▶"}</button></div>`;
 TRC.querySelector(".tx").onclick=uxTourEnd; TRC.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>uxTourGo(ti,i+ +b.dataset.d)); }
function uxTourAll(ti){ const t=TOURS[ti]; if(typeof m2TourDone==="function") m2TourDone(ti); uxTour={ti,i:t.steps.length-1,all:true}; const fp=[]; t.steps.forEach(q=>{ fp.push(project(q.lon,q.lat)); (q.mv||[]).forEach(a=>{ fp.push(project(a[1],a[2])); if(a.length>3) fp.push(project(a[4],a[5])); }); });
 const X=fp.map(q=>q[0]), Y=fp.map(q=>q[1]), m=GEO.W*.04, x0=Math.min(...X)-m, x1=Math.max(...X)+m, y0=Math.min(...Y)-m, y1=Math.max(...Y)+m;
 camBack=null; flyTo({x:x0,y:y0,w:x1-x0,h:(y1-y0)*1.9},900,0,true); uxTourDraw(); setTimeout(()=>{ if(uxTour){ uxTourDraw(); if(!trans) drawOverlays(); } },980);
 TRC.innerHTML=`<div class="trh"><span>Visite · ${t.title}</span><button class="tx" aria-label="Quitter la visite">×</button></div><b>Vue d’ensemble</b><p>Toutes les flèches de la visite ; les numéros renvoient aux étapes.</p><div class="tro">${t.steps.map((q,j)=>`<button data-j="${j}">${j+1}. ${q.y} · ${q.t}</button>`).join("")}</div><div class="trn"><button class="btn" data-d="-1">◀ Précédent</button><span></span><button class="btn on" data-d="1">Terminer</button></div>`;
 TRC.querySelector(".tx").onclick=uxTourEnd; TRC.querySelectorAll("[data-j]").forEach(b=>b.onclick=()=>uxTourGo(ti,+b.dataset.j)); TRC.querySelector('[data-d="-1"]').onclick=()=>uxTourGo(ti,t.steps.length-1); TRC.querySelector('[data-d="1"]').onclick=uxTourEnd; }
function uxTourEnd(){ if(uxTour&&typeof flyTo==="function"){ try{ camBack=null; flyTo(null,700); }catch(e){} } uxTour=null; TRC.hidden=true; trG.innerHTML=""; trL.innerHTML=""; if(!trans) drawOverlays(); }
const trL=document.createElementNS(NS,"g"); trL.setAttribute("pointer-events","none"); labels.parentNode.insertBefore(trL,labels);
const trG=document.createElementNS(NS,"g"); trG.setAttribute("pointer-events","none"); focusTop.parentNode.insertBefore(trG,focusTop); /* au-dessus des noms de la carte */
let trK=0;
function uxTourDraw(){ if(!uxTour) return; const t=TOURS[uxTour.ti], i=uxTour.i, all=!!uxTour.all, u=(typeof UPX==="function"?UPX():1)/k, R=11*u, r2=4.5*u, f=n=>n.toFixed(1); trK=k;
 let lh="", mh=""; const G=new Map(), E=new Map(), kk=p=>Math.round(p[0]/R)+"_"+Math.round(p[1]/R);
 t.steps.slice(0,i+1).forEach((q,j)=>{ const p=project(q.lon,q.lat), g=G.get(kk(p))||{p,n:[],name:q.place.split(/[,(]/)[0].trim()}; g.n.push(j+1); G.set(kk(p),g); });
 const ext=(p,name,cu)=>{ const key=kk(p); if(G.has(key)) return R; const e=E.get(key)||{p,name,cu:false}; e.cu=e.cu||cu; E.set(key,e); return r2; };
 t.steps.slice(0,i+1).forEach((q,j)=>{ const cu=j===i||all, cl=cu?"cur":"old"; for(const m of (q.mv||[])){
   const a=project(m[1],m[2]), b=m.length>3?project(m[4],m[5]):project(q.lon,q.lat), ra=ext(a,m[0],cu), rb=ext(b,m.length>3?m[3]:"",cu);
   const dx=b[0]-a[0], dy=b[1]-a[1], L=Math.hypot(dx,dy); if(L<(ra+rb)*1.6) continue;
   const ex=dx/L, ey=dy/L, bow=L*.12, c=[(a[0]+b[0])/2-ey*bow,(a[1]+b[1])/2+ex*bow], sd=Math.hypot(c[0]-a[0],c[1]-a[1]), ed=Math.hypot(b[0]-c[0],b[1]-c[1]), hx=(b[0]-c[0])/ed, hy=(b[1]-c[1])/ed;
   const S=[a[0]+(c[0]-a[0])/sd*(ra+2*u),a[1]+(c[1]-a[1])/sd*(ra+2*u)], T=[b[0]-hx*(rb+2*u),b[1]-hy*(rb+2*u)], hl=(cu?14:10)*u, B=[T[0]-hx*hl,T[1]-hy*hl], hw=hl*.5;
   lh+=`<path class="trl ${cl}" d="M${f(S[0])},${f(S[1])}Q${f(c[0])},${f(c[1])} ${f(B[0])},${f(B[1])}"/><path class="trh2 ${cl}" d="M${f(T[0])},${f(T[1])}L${f(B[0]-hy*hw)},${f(B[1]+hx*hw)}L${f(B[0]+hy*hw)},${f(B[1]-hx*hw)}Z"/>`; } });
 const bx=[], hitB=q=>bx.some(o=>q.x0<o.x1&&q.x1>o.x0&&q.y0<o.y1&&q.y1>o.y0);
 const GV=[...G.values()].map(g=>({...g,cu:!all&&g.n.includes(i+1),step:true,rad:R})).concat([...E.values()].map(e=>({...e,cu:!all&&e.cu,n:[],step:false,rad:r2}))).sort((a,b)=>(b.cu-a.cu)||(b.step-a.step));
 for(const g of GV) bx.push({x0:g.p[0]-g.rad,x1:g.p[0]+g.rad,y0:g.p[1]-g.rad,y1:g.p[1]+g.rad});
 for(const g of GV){ const lab=g.n.join("·"), fs=(g.step?(g.cu?16:13):(g.cu?13:11))*u, w=g.name.length*fs*.6, r=g.rad; let tl="";
  if(g.name) for(const [ox,oy] of [[0,-r-6*u],[0,r+fs+3*u],[r+5*u+w/2,fs*.35],[-r-5*u-w/2,fs*.35]]){ const q={x0:g.p[0]+ox-w/2,x1:g.p[0]+ox+w/2,y0:g.p[1]+oy-fs,y1:g.p[1]+oy+3*u}; if(g.cu||!hitB(q)){ bx.push(q); tl=`<text class="trt${g.cu?" cur":""}${g.step?"":" ext"}" x="${f(g.p[0]+ox)}" y="${f(g.p[1]+oy)}" style="font-size:${fs.toFixed(2)}px;stroke-width:${(4*u).toFixed(2)}px">${g.name}</text>`; /* étape en cours : plaque sous le nom, pour qu'il ne se mêle pas aux noms de la carte */ if(g.cu&&g.step) tl=`<rect class="arrpl" x="${f(q.x0-4*u)}" y="${f(q.y0-2*u)}" width="${f(w+8*u)}" height="${f(fs+7*u)}" rx="${f(3*u)}"/>`+tl; break; } }
  mh+=g.step?`<circle class="trm${g.cu?" cur":""}" cx="${f(g.p[0])}" cy="${f(g.p[1])}" r="${(R*(lab.length>1?1.3:1)).toFixed(2)}"/><text class="trn2${g.cu?" cur":""}" x="${f(g.p[0])}" y="${f(g.p[1]+4.2*u)}" style="font-size:${(12*u).toFixed(2)}px">${lab}</text>`+tl:`<circle class="tre${g.cu?" cur":""}" cx="${f(g.p[0])}" cy="${f(g.p[1])}" r="${r2.toFixed(2)}"/>`+tl; }
 trL.innerHTML=lh; trG.innerHTML=mh; }
/* lieux cités dans l'événement ou l'étape en cours : toujours affichés, quel que soit le zoom */
var uxFtxt="", uxFset=new Set(), uxFdrawn="", uxTNk="", uxTNs=new Set();
function uxTourNames(){ try{ if(!uxTour) return new Set(); const key=uxTour.ti+"_"+uxTour.i+(uxTour.all?"a":""); if(key===uxTNk) return uxTNs; uxTNk=key; uxTNs=new Set(); const nn=x=>norm(x.split(/\s*[\/(,]/)[0]).o.trim(); const N=new Set(); TOURS[uxTour.ti].steps.slice(0,uxTour.i+1).forEach(q=>{ N.add(nn(q.place)); (q.mv||[]).forEach(m=>{ N.add(nn(m[0])); if(m[3]) N.add(nn(m[3])); }); }); for(const p of PL) if(N.has(nn(p.n))) uxTNs.add(p.n); return uxTNs; }catch(e){ return new Set(); } }
var uxFtit=new Set();
function uxForced(){ try{ let t=""; if(curEvent) t+=curEvent.t+" "+curEvent.x; if(uxTour){ const q=TOURS[uxTour.ti].steps[uxTour.i]; t+=" "+q.t+" "+q.x; }
  if(t===uxFtxt) return uxFset; uxFtxt=t; uxFset=new Set(); if(!t) return uxFset; const T=" "+norm(t).o.replace(/[^a-z0-9]+/g," ")+" ";
  /* uxFtit : lieux nommés dans le titre de l'événement, prioritaires quand deux lieux cités se chevauchent */
  const TT=" "+norm(curEvent?curEvent.t:"").o.replace(/[^a-z0-9]+/g," ")+" "; uxFtit=new Set();
  for(const p of PL){ const n=norm(p.n.split(/\s*[\/(]/)[0]).o.replace(/[^a-z0-9]+/g," ").trim(); if(n.length>2&&T.includes(" "+n+" ")){ uxFset.add(p.n); if(TT.includes(" "+n+" ")) uxFtit.add(p.n); } }
  return uxFset; }catch(e){ return new Set(); } }
setInterval(()=>{ if(uxTour&&Math.abs(k-trK)>.01*k) uxTourDraw(); const sig=[...uxForced()].join("|")+"#"+(uxTour?uxTour.ti+"_"+uxTour.i+(uxTour.all?"a":""):""); if(sig!==uxFdrawn){ uxFdrawn=sig; if(!trans) drawOverlays(); } },400);
/* ===== suivi : la vue s'adapte au territoire suivi ===== */
let fcSig="";
function uxFollowCam(force){
 if(uxTour||cmp||trans||document.body.classList.contains("fast")||document.body.classList.contains("intro")) return;
 if(film){ /* mode pays : cadrer le pays actuel et l'entité qui le contient à cette date */
  const cb=bboxOf(film.keys.map(k2=>MP[k2])); if(!cb) return; const pt=svg.createSVGPoint(); pt.x=cb.x+cb.w/2; pt.y=cb.y+cb.h/2;
  const host=cur.feats.find(o=>{ try{ return o.r&&o.r.ref&&o.p.isPointInFill(pt); }catch(e){ return false; } }); let x0=cb.x,y0=cb.y,x1=cb.x+cb.w,y1=cb.y+cb.h;
  if(host){ const hb=bboxOf(cur.feats.filter(o=>o.lk===host.lk).map(o=>o.p)), lim=pad(cb,3.2); x0=Math.max(lim.x,Math.min(x0,hb.x)); y0=Math.max(lim.y,Math.min(y0,hb.y)); x1=Math.min(lim.x+lim.w,Math.max(x1,hb.x+hb.w)); y1=Math.min(lim.y+lim.h,Math.max(y1,hb.y+hb.h)); }
  const sig="F"+film.key+"|"+[x0,y0,x1,y1].map(n=>Math.round(n/12)).join(","); if(sig===fcSig&&!force) return; const first=!fcSig.startsWith("F"+film.key+"|"); fcSig=sig; if(first) return;
  camBack=null; flyTo(pad({x:x0,y:y0,w:x1-x0,h:y1-y0},1.3),900,0,true); return; }
 if(!sel||!opt("optFollow")||!card.hidden) return;
 const ps=cur.feats.filter(o=>o.lk===sel.lk&&o.p).map(o=>o.p); if(!ps.length) return; const b=bboxOf(ps); if(!b) return;
 const sig=sel.lk+"|"+[b.x,b.y,b.w,b.h].map(n=>Math.round(n/10)).join(","); if(sig===fcSig&&!force) return; fcSig=sig;
 const r=svg.parentNode.getBoundingClientRect(), a=svgPt(r.left,r.top), c=svgPt(r.right,r.bottom), vx0=(a[0]-tx)/k, vy0=(a[1]-ty)/k, vx1=(c[0]-tx)/k, vy1=(c[1]-ty)/k;
 const inside=b.x>=vx0&&b.y>=vy0&&b.x+b.w<=vx1&&b.y+b.h<=vy1, frac=Math.max(b.w/(vx1-vx0),b.h/(vy1-vy0));
 if(inside&&frac>.14&&frac<.9) return;
 if(!camBack) camBack={k,tx,ty}; /* la vue d'avant revient à la fermeture de la fiche */ if(b.w>GEO.W*.72||b.h>GEO.H*.72) flyTo(null,700); else flyTo(pad(b,1.9),700);
}
setInterval(()=>uxFollowCam(false),350);
$("#optFollow").addEventListener("change",()=>{ fcSig=""; });
/* ===== LOT 8 : mise en page modulable (en-tête compact, séparateur, volet mobile, lecteur détachable, avertissement repliable) ===== */
const uxRelayout=()=>{ clearTimeout(uxRelayout.t); uxRelayout.t=setTimeout(()=>dispatchEvent(new Event("resize")),60); };
const isMob=()=>innerWidth<=820;
/* en-tête : boutons regroupés dans une rangée défilante */
(()=>{ const hd=$("header.top"); const row=document.createElement("div"); row.className="hbtns"; [...hd.querySelectorAll(":scope > .btn")].forEach(b=>row.appendChild(b)); hd.appendChild(row); })();
/* barre d'outils de la carte : icône + libellé (libellé masqué sur petit écran) */
[["#uxlegb","ℹ","Légende"],["#uxlink","🔗","Copier le lien"]].forEach(([q,i,l])=>{ const b=$(q); b.innerHTML=`<span class="ico">${i}</span><span class="lbl"> ${l}</span>`; b.setAttribute("aria-label",l); });
CMB.innerHTML=`<span class="ico">⇄</span><span class="lbl"> Comparer</span>`; CMB.setAttribute("aria-label","Comparer deux dates");
HLB.innerHTML=`<span class="ico">?</span><span class="lbl"> Aide</span>`; HLB.setAttribute("aria-label","Aide");
/* avertissement : une ligne, déplié au toucher */
(()=>{ const d=$(".disc"); if(!d) return; d.tabIndex=0; d.setAttribute("role","button"); d.setAttribute("aria-expanded","false"); d.title="Afficher tout l'avertissement";
 const tg=()=>{ const o=d.classList.toggle("open"); d.setAttribute("aria-expanded",String(o)); uxRelayout(); }; d.onclick=tg; d.onkeydown=e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); tg(); } }; })();
/* séparateur carte / fiche (grand écran) */
const stage=$(".stage"), tb=$("footer.timebar");
const SPL=document.createElement("div"); SPL.className="uxsplit"; SPL.setAttribute("role","separator"); SPL.setAttribute("aria-label","Redimensionner la fiche"); SPL.title="Glisser pour redimensionner · double-clic : taille par défaut"; stage.appendChild(SPL);
function uxPW(w){ const max=Math.max(300,stage.clientWidth-320); w=Math.max(260,Math.min(max,w)); stage.style.setProperty("--pw",w+"px"); return w; }
const pw0=+lsGet("ux-pw"); if(pw0) uxPW(pw0);
function uxDrag(el,onMove,onEnd){ el.addEventListener("pointerdown",e=>{ if(e.button>0||e.target.closest("button,a,input,select")) return; e.preventDefault(); e.stopPropagation(); try{ el.setPointerCapture(e.pointerId); }catch(_){}
 el.classList.add("drag"); document.body.classList.add("uxdragging"); let raf=0, last=null;
 const mv=ev=>{ last=ev; if(!raf) raf=requestAnimationFrame(()=>{ raf=0; if(last) onMove(last); }); };
 const up=ev=>{ try{ el.releasePointerCapture(ev.pointerId); }catch(_){} el.classList.remove("drag"); document.body.classList.remove("uxdragging"); removeEventListener("pointermove",mv); removeEventListener("pointerup",up); removeEventListener("pointercancel",up); if(last) onMove(last); if(onEnd) onEnd(); uxRelayout(); };
 addEventListener("pointermove",mv); addEventListener("pointerup",up); addEventListener("pointercancel",up); }); }
uxDrag(SPL,e=>{ const r=stage.getBoundingClientRect(); lsSet("ux-pw",uxPW(r.right-e.clientX)); uxRelayout(); });
SPL.ondblclick=()=>{ stage.style.removeProperty("--pw"); lsSet("ux-pw",""); uxRelayout(); };
/* volet de fiche (petit écran) : poignée de hauteur */
const GRB=document.createElement("div"); GRB.className="uxgrab"; GRB.setAttribute("role","separator"); GRB.setAttribute("aria-label","Redimensionner la fiche"); GRB.innerHTML="<i></i>"; stage.appendChild(GRB);
function uxPH(h){ const H=stage.clientHeight; h=Math.max(H*.2,Math.min(H*.92,h)); stage.style.setProperty("--ph",Math.round(h)+"px"); return h; }
function uxGrabPos(){ const show=isMob()&&!panel.classList.contains("shut")&&panel.offsetHeight>0; GRB.hidden=!show; document.body.classList.toggle("uxsheet",show); SPL.hidden=isMob()||panel.classList.contains("shut"); if(show) GRB.style.top=(panel.offsetTop-14)+"px"; }
uxDrag(GRB,e=>{ const r=stage.getBoundingClientRect(); uxPH(r.bottom-e.clientY); uxGrabPos(); });
new ResizeObserver(uxGrabPos).observe(panel); new MutationObserver(()=>{ uxGrabPos(); uxRelayout(); }).observe(panel,{attributes:true,attributeFilter:["class"]}); addEventListener("resize",uxGrabPos); uxGrabPos();
/* lecteur : compact / détaché et déplaçable */
const TBT=document.createElement("div"); TBT.className="uxtbt"; TBT.innerHTML=`<button class="btn" id="uxcompact" aria-pressed="false" title="Frise compacte (masque ères et repères)" aria-label="Frise compacte">▾</button><button class="btn" id="uxfloat" aria-pressed="false" title="Détacher le lecteur au-dessus de la carte" aria-label="Détacher le lecteur">⧉</button>`;
$(".tctrl").appendChild(TBT);
const TBR=document.createElement("div"); TBR.className="uxtbr"; TBR.title="Glisser pour changer la largeur du lecteur"; tb.appendChild(TBR);
const GRP=document.createElement("div"); GRP.className="uxgrip"; GRP.innerHTML=`<span>⠿ Lecteur</span><button class="btn" id="uxdock" title="Rattacher en bas de la page">Rattacher</button>`; tb.prepend(GRP);
function uxCompact(on){ tb.classList.toggle("compact",on); $("#uxcompact").setAttribute("aria-pressed",String(on)); $("#uxcompact").textContent=on?"▴":"▾"; lsSet("ux-compact",on?"1":"0"); uxRelayout(); }
function uxFloatPos(x,y){ const w=tb.offsetWidth, h=tb.offsetHeight; x=Math.max(4,Math.min(innerWidth-w-4,x)); y=Math.max(4,Math.min(innerHeight-h-4,y)); tb.style.left=x+"px"; tb.style.top=y+"px"; return [x,y]; }
function uxFloat(on){ tb.classList.toggle("float",on); $("#uxfloat").setAttribute("aria-pressed",String(on)); lsSet("ux-float",on?"1":"0");
 if(on){ const p=(lsGet("ux-fpos")||"").split(",").map(Number), m=$("#mapwrap").getBoundingClientRect(); requestAnimationFrame(()=>uxFloatPos(p.length===2&&p[0]>=0?p[0]:m.left+(m.width-tb.offsetWidth)/2,p.length===2&&p[1]>=0?p[1]:m.top+8)); }
 else { tb.style.left=""; tb.style.top=""; } uxRelayout(); }
$("#uxcompact").onclick=()=>uxCompact(!tb.classList.contains("compact"));
$("#uxfloat").onclick=()=>uxFloat(!tb.classList.contains("float")); $("#uxdock").onclick=()=>uxFloat(false);
let fOff=null; GRP.addEventListener("pointerdown",e=>{ if(e.target.closest("button")) return; const r=tb.getBoundingClientRect(); fOff=[e.clientX-r.left,e.clientY-r.top]; });
uxDrag(GRP,e=>{ if(!fOff) return; const p=uxFloatPos(e.clientX-fOff[0],e.clientY-fOff[1]); lsSet("ux-fpos",p.join(",")); },()=>{ fOff=null; });
addEventListener("resize",()=>{ if(tb.classList.contains("float")) uxFloatPos(parseFloat(tb.style.left)||0,parseFloat(tb.style.top)||0); });
if(lsGet("ux-compact")==="1"||(lsGet("ux-compact")==null&&innerHeight<560)) uxCompact(true);
if(lsGet("ux-float")==="1") setTimeout(()=>uxFloat(true),0);
/* carte d'événement visible : la barre d'outils de la carte cède la place */
new MutationObserver(()=>{ document.body.classList.toggle("uxcard",!card.hidden); }).observe(card,{attributes:true,attributeFilter:["hidden"]}); document.body.classList.toggle("uxcard",!card.hidden);
/* ===== LOT 9 : suivre les changements simultanés ===== */
/* bandeau « Ce qui change » : à chaque nouvel instantané de frontières, liste ce qui apparaît, disparaît ou change de statut, et l'entoure brièvement sur la carte */
const CHG=document.createElement("div"); CHG.className="uxchg"; CHG.hidden=true; CHG.setAttribute("aria-live","polite"); $("#mapwrap").appendChild(CHG);
const chgG=document.createElementNS(NS,"g"); chgG.setAttribute("pointer-events","none"); focusG.parentNode.appendChild(chgG);
let chgKey=snapFor(year), chgY=year, chgStable=0, chgT=null, chgLastY=year;
function uxDiff(a,b){ const byRef=m=>{ const r=new Map(); for(const [lk,q] of m){ const o=r.get(q.ref); if(!o||q.a>o.a) r.set(q.ref,{...q,lk}); } return r; };
 const A=byRef(uxState(a)), B=byRef(uxState(b)), ap=[], di=[], ch=[], sh=x=>String(x).replace(/ \(.*/,""), seen=new Set(), add=(L,lk,t)=>{ if(seen.has(t)) return; seen.add(t); L.push([lk,t]); };
 for(const [ref,q] of B){ const p=A.get(ref); if(!p) add(ap,q.lk,sh(nameOf(ref))); else if((p.by||"")!==(q.by||"")) add(ch,q.lk,q.by?`${sh(nameOf(ref))} : dominée par ${sh(nameOf(q.by))}`:`${sh(nameOf(ref))} : redevient souveraine`); }
 for(const [ref,p] of A) if(!B.has(ref)) add(di,p.lk,sh(nameOf(ref)));
 return {ap,di,ch}; }
let uxChgReady=false; setTimeout(()=>uxChgReady=true,3000);
function uxChgShow(a,b,ka,kb){ if(!uxChgReady) return; if(b<a){ CHG.hidden=true; return; } /* pas de « ce qui change » quand on remonte le temps */ const ky=x=>x==="modern"?"actuelle":x;
 const d=uxDiff(a,b), n=d.ap.length+d.di.length+d.ch.length; if(!n){ CHG.hidden=true; return; }
 const li=(L,cl,sym)=>L.length?`<div class="cgr ${cl}"><i>${sym}</i>${L.slice(0,4).map(([lk,t])=>`<button data-lk="${escA(lk)}">${t}</button>`).join("")}${L.length>4?`<span>+${L.length-4}</span>`:""}</div>`:"";
 CHG.innerHTML=`<div class="cgh"><b>Ce qui change · carte ${ka?ky(ka):a} → ${kb?ky(kb):b}</b><button class="tx" aria-label="Fermer">×</button></div>${li(d.ap,"new","＋")}${li(d.ch,"chg","↻")}${li(d.di,"gone","−")}`;
 CHG.hidden=false; CHG.querySelector(".tx").onclick=()=>{ CHG.hidden=true; chgG.innerHTML=""; }; CHG.classList.remove("open"); CHG.querySelector(".cgh").onclick=e=>{ if(e.target.closest(".tx")) return; CHG.classList.toggle("open"); };
 CHG.querySelectorAll("[data-lk]").forEach(x=>x.onclick=()=>{ const o=mainOfLk(x.dataset.lk); if(o){ stop(); select(o); } });
 const cls={}; d.ap.forEach(([lk])=>cls[lk]="new"); d.ch.forEach(([lk])=>cls[lk]="chg");
 chgG.innerHTML=""; const many=Object.keys(cls).length>8; const drawO=only=>{ chgG.innerHTML=""; for(const o of cur.feats){ const c=cls[o.lk]; if(!c||!o.p||(only?o.lk!==only:many)) continue; const p=document.createElementNS(NS,"path"); p.setAttribute("d",o.p.getAttribute("d")); p.setAttribute("class","chgp "+c); chgG.appendChild(p); } }; setTimeout(()=>drawO(),trans?900:0);
 CHG.querySelectorAll("[data-lk]").forEach(x=>{ x.onmouseenter=()=>drawO(x.dataset.lk); x.onmouseleave=()=>drawO(); });
 /* disparition automatique ; si le pointeur est sur le panneau à ce moment, on réessaie toutes les 1,5 s (avant : le panneau restait
    affiché jusqu'à sa fermeture, défaut connu corrigé en décembre 2026) */
 clearTimeout(chgT); chgT=setTimeout(function fin(){ chgG.innerHTML=""; if(CHG.matches(":hover")&&!matchMedia("(hover:none)").matches){ chgT=setTimeout(fin,1500); return; } CHG.hidden=true; },playing?9000:14000);
}
setInterval(()=>{
 const key=snapFor(year); if(key===chgKey){ chgLastY=year; return; }
 /* en lecture : dès le changement d'instantané ; au curseur : une fois l'année stabilisée */
 if(!playing){ if(year!==chgLastY){ chgLastY=year; return; } }
 if(!playing&&(document.body.classList.contains("fast")||trans)) return;
 const a=chgY, ka=chgKey; chgKey=key; chgY=year;
 if(cmp||uxTour||MODE==="essentiel"||document.body.classList.contains("intro")||lsGet("ux-chg")==="0") return;
 try{ uxChgShow(a,year,ka,key); }catch(e){}
},300);
/* option dans le menu des calques pour couper le bandeau */
(()=>{ const lp=document.querySelector(".layerpop"); if(!lp) return; const l=document.createElement("label"); l.innerHTML=`<input type="checkbox" id="uxchgopt"${lsGet("ux-chg")==="0"?"":" checked"}> Signaler ce qui change`; lp.appendChild(l); $("#uxchgopt").onchange=e=>{ lsSet("ux-chg",e.target.checked?"1":"0"); if(!e.target.checked){ CHG.hidden=true; chgG.innerHTML=""; } }; })();
/* grande année : masquée si le lecteur flottant la recouvre (l'année reste dans la bulle du curseur) */
setInterval(()=>{ const yb=document.querySelector(".yearbig"); if(!yb) return; let hide=false; if(tb.classList.contains("float")){ const a=yb.getBoundingClientRect(), b=tb.getBoundingClientRect(); hide=!(a.right<b.left||b.right<a.left||a.bottom<b.top||b.bottom<a.top); } yb.classList.toggle("uxhid",hide); CHG.classList.toggle("low",hide); },500);
uxDrag(TBR,e=>{ const r=tb.getBoundingClientRect(), w=Math.max(320,Math.min(innerWidth-r.left-4,e.clientX-r.left)); tb.style.width=w+"px"; lsSet("ux-fw",w); });
{ const fw=+lsGet("ux-fw"); if(fw) tb.style.width=Math.min(fw,innerWidth-8)+"px"; }
/* légende unique : le lien du panneau ouvre la légende de la carte */
panel.addEventListener("click",e=>{ if(e.target.id!=="hleg") return; if(isMob()) panel.classList.add("shut"); uxLegToggle(true); $("#uxlegb").focus(); });
/* ===== notifications « ailleurs dans le monde » : retirées si on revient avant leur date (elles réapparaissent à la relecture) + bouton œil ===== */
setInterval(()=>{ for(const t of [...toastG.children]){ const k=t.dataset.k||""; if(k.startsWith("era")) continue; const y=parseInt(k,10); if(y>year) t.remove(); } },300);
const EYE_ON=`<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const EYE_OFF=`<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M1 12s4-7 11-7c2.2 0 4.1.7 5.7 1.7M23 12s-4 7-11 7c-2.2 0-4.1-.7-5.7-1.7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 3l18 18" stroke="currentColor" stroke-width="2"/></svg>`;
const EYB=document.createElement("button"); EYB.className="btn uxeye"; uxBar.querySelector(".uxbtns").insertBefore(EYB,uxBar.querySelector(".uxbtns").firstChild);
function uxWorld(on){ document.body.classList.toggle("uxnoworld",!on); EYB.innerHTML=(on?EYE_ON:EYE_OFF)+`<span class="lbl"> Monde</span>`; EYB.setAttribute("aria-pressed",String(!on)); EYB.title=on?"Masquer les notifications « Ailleurs dans le monde »":"Afficher les notifications « Ailleurs dans le monde »"; EYB.setAttribute("aria-label",EYB.title); lsSet("ux-world",on?"1":"0"); }
EYB.onclick=()=>uxWorld(document.body.classList.contains("uxnoworld"));
uxWorld(lsGet("ux-world")!=="0");
/* petit écran : « Thèmes » rejoint la barre d'outils de la carte pour que tout le lecteur tienne sur une ligne */
const THB0=THB.parentNode, THBn=THB.nextSibling;
function uxThemesPlace(){ const m=isMob(), bt=uxBar.querySelector(".uxbtns"); if(m&&THB.parentNode!==bt){ bt.insertBefore(THB,EYB.nextSibling); } else if(!m&&THB.parentNode===bt){ THB0.insertBefore(THB,EYB.parentNode===THB0?EYB:(THBn&&THBn.parentNode===THB0?THBn:null)); } THB.classList.toggle("ico",m); }
addEventListener("resize",uxThemesPlace); uxThemesPlace();
{ const ml=$("#manual").closest("label"); if(ml) ml.title="Attendre à chaque événement (pause automatique)"; }

/* mode de remplissage ou langues pendant le résumé avant l'an 1000 : on quitte proprement le résumé (sinon la carte restait figée sur l'an 1000) */
document.addEventListener("change",e=>{ if(e.target.name==="fillmode"&&document.body.classList.contains("intro")&&typeof introEnd==="function") introEnd(); },true);
document.addEventListener("click",e=>{ if(e.target.closest&&e.target.closest("#langbtn")&&document.body.classList.contains("intro")&&typeof introEnd==="function") introEnd(); },true);
