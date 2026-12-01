/* ===== M2 : habillage « L'observatoire » =====
   Dock, centre d'exploration, horloge, frise (aperçu, ères), interface qui s'efface en lecture, fin de frise « La suite »,
   progression (atlasProgress), thème clair / sombre, raccourcis. Ne crée aucune fonctionnalité de carte : chaque commande
   déclenche un point d'entrée existant du moteur (#twb, #langbtn, #lay, #resume, uxTourGo, startFilm, setMode…). */
var m2Ready=false;
const m2I=(n,s)=>akIcon(n,s||20), m2App=$(".app"), m2Dock=$(".ctrls"), m2Tb=$("footer.timebar");
const m2Mob=()=>innerWidth<=820;
const m2TW=typeof TWCFG!=="undefined"&&TWCFG?TWCFG:{};

/* ---------- thème clair / sombre ---------- */
const m2Dark=()=>{ const t=document.documentElement.getAttribute("data-theme"); return t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches; };
{ const t=lsGet("atlas-theme"); if(t==="dark"||t==="light") document.documentElement.setAttribute("data-theme",t); }
const m2Th=document.createElement("button"); m2Th.type="button"; m2Th.id="m2theme"; m2Th.innerHTML=m2I("theme"); $("header.top").appendChild(m2Th);
function m2ThemeLbl(){ const l=m2Dark()?"Passer au thème clair":"Passer au thème sombre"; m2Th.setAttribute("aria-label",l); m2Th.setAttribute("data-ak-tip",l); m2Th.setAttribute("data-ak-tip-pos","bottom"); }
m2Th.onclick=()=>{ const d=!m2Dark(); document.documentElement.setAttribute("data-theme",d?"dark":"light"); lsSet("atlas-theme",d?"dark":"light"); m2ThemeLbl(); };
m2ThemeLbl();

/* ---------- barre haute : recherche, bascule de mode ---------- */
{ const s=$("header.top .search"), i=document.createElement("span"); i.className="m2qi"; i.innerHTML=m2I("recherche",20); s.prepend(i); $("#q").placeholder="Rechercher un pays, un lieu, un mot…"; }
MSW.querySelectorAll("button").forEach(b=>{ b.innerHTML=m2I(b.dataset.mode,16)+"<span>"+b.textContent+"</span>"; });

/* ---------- dock ---------- */
function m2Btn(id,icon,label,fn){ const b=document.createElement("button"); b.type="button"; b.id=id; b.innerHTML=m2I(icon); m2Tip(b,label); b.onclick=fn; return b; }
function m2Tip(b,label){ b.setAttribute("aria-label",label); b.setAttribute("data-ak-tip",label); b.setAttribute("data-ak-tip-pos","right"); b.removeAttribute("title"); b.removeAttribute("style"); }
const m2HubB=m2Btn("m2hubb","globe","Explorer : tout ce que la carte sait faire",()=>m2Hub("accueil"));
const m2TourB=m2Btn("m2tourb","visite","Visites guidées",()=>m2Hub("visites")); m2TourB.hidden=!TOURS.length;
const m2TwB=m2Btn("m2twb","deux-mondes",m2TW.bouton||"Deux mondes",()=>{ const b=$("#twb"); if(b) b.click(); }); m2TwB.hidden=!$("#twb"); m2TwB.setAttribute("aria-pressed","false");
const m2LegB=m2Btn("m2legb","info","Légende",()=>$("#uxlegb").click());
const m2QB=m2Btn("m2qb","recherche","Rechercher",()=>m2Search());
[["#zin","plus","Zoomer"],["#zout","moins","Dézoomer"],["#zreset","recadrer","Recadrer la carte"],["#langbtn","langues","Calque des langues"],["#lay","calques","Calques d'affichage"],["#info","menu","Liste des États et fiche"]].forEach(([q,i,l])=>{ const b=$(q); b.innerHTML=m2I(i); m2Tip(b,l); });
{ const hr=()=>document.createElement("hr"); m2Dock.append(m2HubB,m2TourB,m2TwB,$("#langbtn"),$("#lay"),m2LegB,m2QB,hr(),$("#zin"),$("#zout"),$("#zreset"),$("#info")); m2Dock.setAttribute("role","toolbar"); m2Dock.setAttribute("aria-label","Outils de la carte"); }
if(!lsGet("m2-hub")) m2HubB.classList.add("m2new");
function m2Search(){ if(m2Mob()){ const on=document.body.classList.toggle("m2-q"); if(on) $("#q").focus(); } else $("#q").focus(); }
$("#q").addEventListener("blur",()=>setTimeout(()=>{ if(document.activeElement!==$("#q")&&$("#sres").hidden) document.body.classList.remove("m2-q"); },250));

/* ---------- frise : ère en cours, aperçu de l'année au survol ---------- */
const m2Eras=[...document.querySelectorAll("#eras button")];
let m2EraI=-1;
function m2Year(){ if(!m2Ready) return; const i=ERAS.findIndex(e=>year>=e[0]&&year<e[1]), j=i<0?ERAS.length-1:i; if(j!==m2EraI){ m2EraI=j; m2Eras.forEach((b,n)=>b.classList.toggle("on",n===j)); }
 if(year>Y0) m2Reprise(); }
let m2RepT=0; function m2Reprise(){ clearTimeout(m2RepT); m2RepT=setTimeout(()=>{ try{ atlasProgress.set("reprise."+CARTE.cle,"annee="+year+"&mode="+MODE); }catch(e){} },1500); }
const m2Peek=document.createElement("div"); m2Peek.className="m2peek"; m2Peek.setAttribute("aria-hidden","true"); $(".track").appendChild(m2Peek);
$(".track").addEventListener("pointermove",e=>{ if(e.pointerType==="touch") return; const r=$("#ticks").getBoundingClientRect(); if(!r.width) return; const u=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)), y=Math.round(Y0+u*(Y1-Y0)), b=e.target.closest&&e.target.closest("#ticks button,#eras button");
 m2Peek.textContent=b&&b.dataset.i!==undefined?(b.getAttribute("aria-label")||"").replace(" : "," · "):b?b.title:String(y); m2Peek.style.setProperty("--h",(u*100)+"%"); m2Peek.classList.add("is-on"); });
$(".track").addEventListener("pointerleave",()=>m2Peek.classList.remove("is-on"));
document.querySelectorAll("#ticks button,#eras button").forEach(b=>b.removeAttribute("title"));
new MutationObserver(()=>document.querySelectorAll("#ticks button[title]").forEach(b=>b.removeAttribute("title"))).observe($("#ticks"),{childList:true});

/* ---------- mise en page : hauteur de la frise → zone utile de la carte ---------- */
function m2Layout(){ const fl=m2Tb.classList.contains("float"), h=fl?0:m2Tb.offsetHeight, base=26, mob=m2Mob(), fb=fl?12:h+base+8;
 m2App.style.setProperty("--m2-fb",fb+"px"); m2App.style.setProperty("--m2-ib",(fb+(mob?58:4))+"px"); }
new ResizeObserver(()=>{ m2Layout(); uxRelayout(); }).observe(m2Tb); addEventListener("resize",m2Layout); m2Layout();

/* ---------- l'interface s'efface pendant la lecture (3 s sans geste) ---------- */
[$("header.top"),m2Dock,m2Tb,panel].forEach(e=>e.classList.add("ak-autohide"));
const m2Idle=akIdle(m2App,3000);
let m2Act=false;
function m2Sync(){ const c=document.body.classList, act=c.contains("playing")||(!card.hidden&&!!$("#evgo")); /* lecture en cours, y compris l'attente de « Continuer » */
 if(act!==m2Act){ m2Act=act; if(act) m2Idle.on(); else m2Idle.off(); }
 m2TwB.setAttribute("aria-pressed",String(c.contains("twon"))); $("#langbtn").setAttribute("aria-pressed",String(c.contains("langmode")));
 m2LegB.setAttribute("aria-pressed",String(!$("#uxleg").hidden&&$("#uxleg").offsetParent!==null)); if(!m2HubEl.hidden&&m2View==="accueil") m2HubDraw(); }
new MutationObserver(m2Sync).observe(document.body,{attributes:true,attributeFilter:["class"]});
new MutationObserver(m2Sync).observe($("#uxleg"),{attributes:true,attributeFilter:["hidden","style","class"]});
new MutationObserver(m2Sync).observe(card,{attributes:true,attributeFilter:["hidden"],childList:true});

/* ---------- centre d'exploration ---------- */
const m2HubEl=document.createElement("div"); m2HubEl.id="m2hub"; m2HubEl.hidden=true;
m2HubEl.innerHTML=`<div class="m2scrim"></div><section class="m2hubp ak-glass ak-glass--strong" role="dialog" aria-modal="true" aria-labelledby="m2hubt" tabindex="-1"><header class="m2hubh"><button type="button" class="ak-btn ak-btn--icon ak-btn--ghost m2back" aria-label="Retour au centre d'exploration" hidden>${m2I("chevron-gauche")}</button><h2 id="m2hubt"></h2><button type="button" class="ak-btn ak-btn--icon ak-btn--ghost m2x" aria-label="Fermer">${m2I("fermer")}</button></header><div class="m2hubb ak-scroll"></div></section>`;
m2App.appendChild(m2HubEl);
let m2View="accueil", m2From=null;
const m2Done=()=>{ const v=atlasProgress.get("visites"); return Array.isArray(v)?v:[]; };
const m2TourId=(t,i)=>CARTE.cle+":"+(t.id!==undefined?t.id:i);
function m2TourDone(ti){ const t=TOURS[ti]; if(!t) return; const id=m2TourId(t,ti), d=m2Done(); if(!d.includes(id)){ d.push(id); atlasProgress.set("visites",d); akToast("Visite terminée : "+t.title); } }
const m2Feat=(f,icon,name,text,state,pressed,adv)=>`<button type="button" class="ak-feature" data-f="${f}"${pressed===null?"":` aria-pressed="${pressed}"`}><span class="ak-feature__ic">${m2I(icon,22)}</span><span class="ak-feature__name">${name}${adv&&MODE==="essentiel"?`<span class="m2tag">Complet</span>`:""}</span><span class="ak-feature__text">${text}</span>${state?`<span class="ak-feature__state">${state}</span>`:""}</button>`;
const m2Tool=(f,icon,name,adv)=>`<button type="button" class="ak-btn" data-f="${f}">${m2I(icon,18)}${name}${adv&&MODE==="essentiel"?`<span class="m2tag">Complet</span>`:""}</button>`;
function m2HubDraw(){
 const B=m2HubEl.querySelector(".m2hubb"), T=m2HubEl.querySelector("h2"), c=document.body.classList; m2HubEl.querySelector(".m2back").hidden=m2View==="accueil";
 if(m2View==="visites"){ const d=m2Done(), n=TOURS.filter((t,i)=>d.includes(m2TourId(t,i))).length; T.textContent="Visites guidées";
  B.innerHTML=`<div class="m2prog"><span>${n} sur ${TOURS.length} terminée${n>1?"s":""}</span><div><i style="width:${TOURS.length?n/TOURS.length*100:0}%"></i></div></div><div class="m2list">${TOURS.map((t,i)=>{ const ok=d.includes(m2TourId(t,i)), cur=uxTour&&uxTour.ti===i; return `<button type="button" class="m2tour${ok?" done":""}" data-tour="${i}"><span class="n">${i+1}</span><b>${t.title}</b><small>${t.steps.length} étapes, de ${t.steps[0].y} à ${t.steps[t.steps.length-1].y}</small><span class="st">${cur?`En cours : étape ${Math.min(uxTour.i+1,t.steps.length)}/${t.steps.length}`:ok?m2I("coche",16)+"Terminée":"Commencer"}</span></button>`; }).join("")}</div><p class="m2hubd">Chaque étape règle la date, cadre le lieu et cite sa source. Les flèches montrent le déplacement décrit par l'étape et s'accumulent au fil de la visite.</p>`; return; }
 if(m2View==="pays"){ T.textContent="Pays d'aujourd'hui"; const ks=Object.keys(MOD).sort((a,b)=>MOD[a][0].localeCompare(MOD[b][0],"fr"));
  B.innerHTML=`<p class="m2hubd" style="margin:0 0 14px;font-size:14.5px">Choisissez un pays actuel : la carte déroule son histoire, de l'an ${Y0} à aujourd'hui, avec sa chronologie détaillée.</p><div class="m2pays">${ks.map(k=>`<button type="button" data-pays="${escA(k)}">${MOD[k][0]}</button>`).join("")}</div>`; return; }
 if(m2View==="aide"){ T.textContent="Aide et raccourcis";
  B.innerHTML=`<dl class="m2keys"><dt><kbd>Espace</kbd></dt><dd>Lancer ou mettre en pause la lecture</dd><dt><kbd>←</kbd> <kbd>→</kbd></dt><dd>Événement précédent, événement suivant</dd><dt><kbd>+</kbd> <kbd>−</kbd></dt><dd>Zoomer, dézoomer (molette ou pincement sur la carte)</dd><dt><kbd>Échap</kbd></dt><dd>Fermer le carton, le panneau ou l'histoire d'un pays en cours</dd><dt><kbd>?</kbd></dt><dd>Afficher cette aide</dd><dt><kbd>E</kbd></dt><dd>Ouvrir le centre d'exploration</dd></dl><h3>La carte</h3><p style="margin:0;font-size:14.5px">Cliquez un territoire pour ouvrir sa fiche. Sur la frise, les ères et les repères d'événement sont cliquables ; glissez pour changer d'année. En lecture, l'interface s'efface après trois secondes et revient au moindre geste.</p><div class="m2tools" style="margin-top:16px"><button type="button" class="ak-btn" data-f="tour">${m2I("lecture",18)}Revoir la présentation</button></div>`; return; }
 T.textContent="Explorer : "+CARTE.nom;
 const d=m2Done(), nd=TOURS.filter((t,i)=>d.includes(m2TourId(t,i))).length, has=q=>!!$(q), chk=q=>has(q)&&$(q).checked;
 let h=`<div class="m2mode"><p><b>Niveau de détail.</b> Essentiel : l'histoire rapide, les événements majeurs, des fiches courtes. Complet : tous les événements, toutes les rubriques, tous les calques, les sources.</p><div class="modesw" role="group" aria-label="Niveau de détail">${["essentiel","complet"].map(m=>`<button type="button" data-mode="${m}" aria-pressed="${MODE===m}">${m2I(m,16)}<span>${m==="essentiel"?"Essentiel":"Complet"}</span></button>`).join("")}</div></div><div class="ak-features">`;
 if(TOURS.length) h+=m2Feat("visites","visite","Visites guidées",`${TOURS.length} parcours thématiques : la carte se place, cadre le lieu et raconte, étape par étape.`,uxTour?"Visite en cours":nd?`${nd}/${TOURS.length} terminées`:`${TOURS.length} visites`,null);
 if(has("#twb")) h+=m2Feat("tw","deux-mondes",m2TW.bouton||"Deux mondes",`Deux regards sur la même carte : ${(m2TW.a||"nations autochtones").toLowerCase()} d'un côté, ${(m2TW.b||"empires et États").toLowerCase()} de l'autre. La frise se dédouble et un compteur suit le territoire.`,c.contains("twon")?"Actif":"Afficher",c.contains("twon"));
 h+=m2Feat("lang","langues","Langues","Les grandes familles de langues remplacent les couleurs politiques sur la carte.",c.contains("langmode")?"Actif":"Afficher",c.contains("langmode"),true);
 h+=m2Feat("avant","avant","Avant l'an 1000","Le résumé animé des siècles qui précèdent la carte, peuple après peuple.","Regarder",null);
 if(Object.keys(MOD).length) h+=m2Feat("pays","pays","Pays d'aujourd'hui","Suivre l'histoire d'un pays actuel, de l'an "+Y0+" à nos jours.",film?"En cours":`${Object.keys(MOD).length} pays`,null);
 if(has("#optArr")) h+=m2Feat("arr","mouvements","Mouvements et flèches","Migrations, conquêtes et arrivées par la mer, dessinées au moment où elles ont lieu.",chk("#optArr")?"Actif":"Masqué",chk("#optArr"));
 h+=m2Feat("suivi","lieu","Suivre un territoire","La vue accompagne le territoire sélectionné quand il s'étend, recule ou change de mains.",chk("#optFollow")?"Actif":"Désactivé",chk("#optFollow"),true);
 h+=`<a class="ak-feature" data-atlas="antiquite"><span class="ak-feature__ic">${m2I("film",22)}</span><span class="ak-feature__name">Film : Le monde antique</span><span class="ak-feature__text">Des premières cités à l'an 1000, en un quart d'heure.</span><span class="ak-feature__state">Ouvrir</span></a>`;
 h+=`</div><h3>Outils</h3><div class="m2tools">${m2Tool("calques","calques","Calques d'affichage")}${m2Tool("legende","info","Légende")}${m2Tool("recherche","recherche","Recherche")}${m2Tool("lien","lien","Copier le lien de cette vue")}${m2Tool("comparer","temps","Comparer deux dates",true)}${m2Tool("themes","etiquette","Filtrer les événements par thème",true)}${m2Tool("monde","globe","Ailleurs dans le monde",true)}${m2Tool("glossaire","source","Glossaire")}${m2Tool("sources","source","Sources")}${m2Tool("aide","aide","Aide et raccourcis")}</div><p class="m2hubd">${$(".disc")?$(".disc").textContent:""}</p>`;
 B.innerHTML=h; atlasLinks(B);
}
function m2Hub(v){ if(document.body.classList.contains("intro")) introEnd(); stop(); m2View=v||"accueil"; if(m2HubEl.hidden){ m2From=document.activeElement; m2HubEl.hidden=false; } m2HubDraw(); lsSet("m2-hub","1"); m2HubB.classList.remove("m2new"); m2HubB.setAttribute("aria-expanded","true"); m2HubEl.querySelector(".m2hubp").focus({preventScroll:true}); m2HubEl.querySelector(".m2hubb").scrollTop=0; }
function m2HubClose(back){ if(m2HubEl.hidden) return; m2HubEl.hidden=true; m2HubB.setAttribute("aria-expanded","false"); if(back&&m2From&&m2From.focus) try{ m2From.focus(); }catch(e){} }
m2HubB.setAttribute("aria-expanded","false");
const m2Complet=()=>{ if(MODE!=="complet"){ setMode("complet"); akToast("Mode Complet activé"); } };
const m2Acts={
 visites:()=>m2Hub("visites"), pays:()=>m2Hub("pays"), aide:()=>m2Hub("aide"),
 tw:()=>{ $("#twb").click(); m2HubClose(); }, lang:()=>{ m2Complet(); $("#langbtn").click(); m2HubClose(); },
 avant:()=>{ m2HubClose(); $("#resume").click(); }, arr:()=>{ $("#optArr").click(); m2HubDraw(); }, suivi:()=>{ m2Complet(); $("#optFollow").click(); m2HubDraw(); },
 calques:()=>{ m2HubClose(); if($("#layerpop").hidden) $("#lay").click(); }, legende:()=>{ m2HubClose(); if($("#uxleg").hidden||$("#uxleg").offsetParent===null) $("#uxlegb").click(); },
 recherche:()=>{ m2HubClose(); m2Search(); if(m2Mob()) document.body.classList.add("m2-q"); setTimeout(()=>$("#q").focus(),60); },
 lien:()=>{ $("#uxlink").click(); akToast("Lien copié"); }, comparer:()=>{ m2Complet(); m2HubClose(); CMB.click(); }, themes:()=>{ m2Complet(); m2HubClose(); setTimeout(()=>THB.click(),80); },
 monde:()=>{ m2Complet(); EYB.click(); akToast(EYB.getAttribute("aria-pressed")==="true"?"« Ailleurs dans le monde » masqué":"« Ailleurs dans le monde » affiché"); },
 glossaire:()=>{ m2HubClose(); GLB.click(); }, sources:()=>{ m2HubClose(); $("#srcbtn").click(); }, tour:()=>{ m2HubClose(); uxHelp(0); } };
m2HubEl.addEventListener("click",e=>{ const t=e.target;
 if(t.closest(".m2scrim,.m2x")){ m2HubClose(true); return; } if(t.closest(".m2back")){ m2Hub("accueil"); return; }
 const md=t.closest("[data-mode]"); if(md){ setMode(md.dataset.mode); m2HubDraw(); return; }
 const tr=t.closest("[data-tour]"); if(tr){ m2HubClose(); uxTourGo(+tr.dataset.tour,0); return; }
 const py=t.closest("[data-pays]"); if(py){ m2HubClose(); startFilm(py.dataset.pays); return; }
 const f=t.closest("[data-f]"); if(f&&m2Acts[f.dataset.f]) m2Acts[f.dataset.f](); });
m2HubEl.addEventListener("keydown",e=>{ if(e.key!=="Tab") return; const fs=[...m2HubEl.querySelectorAll("button:not([hidden]),a[href]")].filter(x=>x.offsetParent); if(!fs.length) return; const a=fs[0], z=fs[fs.length-1];
 if(e.shiftKey&&(document.activeElement===a||document.activeElement===m2HubEl.querySelector(".m2hubp"))){ e.preventDefault(); z.focus(); } else if(!e.shiftKey&&document.activeElement===z){ e.preventDefault(); a.focus(); } });

/* visite en cours : barre de progression dans le carton de visite */
new MutationObserver(()=>{ if(TRC.hidden||!uxTour||TRC.querySelector(".m2trp")) return; const t=TOURS[uxTour.ti]; if(!t) return; const p=document.createElement("div"); p.className="m2trp"; p.innerHTML=`<i style="width:${(uxTour.all?1:(uxTour.i+1)/t.steps.length)*100}%"></i>`; TRC.appendChild(p); }).observe(TRC,{childList:true});

/* Deux mondes : légende des deux couleurs sous le compteur */
{ const twc=document.querySelector(".twc"); if(twc){ const add=()=>{ if(twc.querySelector(".m2twl")) return; const l=document.createElement("div"); l.className="m2twl"; l.innerHTML=`<span><i style="--c:var(--ak-tw-a)"></i>${m2TW.a||"Nations autochtones"}</span><span><i style="--c:var(--ak-tw-b)"></i>${m2TW.b||"Empires et États"}</span><span><i style="--c:var(--ak-tw-x);border-radius:1px;transform:rotate(45deg) scale(.8)"></i>${m2TW.rencontre||"Rencontre"}</span>`; twc.appendChild(l); }; add(); new MutationObserver(add).observe(twc,{childList:true}); } }

/* ---------- fin de frise : « La suite » ---------- */
const m2FinEl=document.createElement("div"); m2FinEl.id="m2fin"; m2FinEl.hidden=true; m2App.appendChild(m2FinEl);
function m2Fin(){ if(film||uxTour) return; try{ atlasProgress.set("fin."+CARTE.cle,1); atlasProgress.set("reprise."+CARTE.cle,null); }catch(e){}
 const maps=ATLAS_PAGES.slice(2).filter(p=>p[0]!==CARTE.cle), d=m2Done(), next=TOURS.findIndex((t,i)=>!d.includes(m2TourId(t,i)));
 const lk=(k,name,text,hash,state)=>`<a class="ak-link" data-atlas="${k}"${hash?` data-atlas-hash="${hash}"`:""}><span class="ak-link__pic">${atlasShape(k,52)}</span><span class="ak-link__name">${name}</span><span class="ak-link__text">${text}</span>${state?`<span class="ak-link__state">${state}</span>`:""}</a>`;
 m2FinEl.innerHTML=`<div class="m2scrim"></div><section class="m2hubp m2finp ak-glass ak-glass--strong" role="dialog" aria-modal="true" aria-labelledby="m2fint" tabindex="-1"><header class="m2hubh"><h2 id="m2fint">La suite</h2><button type="button" class="ak-btn ak-btn--icon ak-btn--ghost m2x" aria-label="Fermer">${m2I("fermer")}</button></header><div class="m2hubb ak-scroll"><p class="lead">La frise est arrivée en ${Y1}. Les mêmes siècles se racontent autrement ailleurs.</p><div class="ak-next">${maps.map(p=>lk(p[0],p[1],"De l'an "+Y0+" à aujourd'hui","annee="+Y0+"&mode="+MODE,atlasProgress.seen(p[0])?m2I("coche",14)+"Déjà visitée":"")).join("")}${lk("antiquite","Le monde antique","Le film des siècles d'avant l'an 1000","","")}${lk("accueil","Accueil de l'atlas","Le peuplement de la Terre et toutes les explorations","explorer","")}</div><div class="row"><button type="button" class="ak-btn ak-btn--pri" data-fin="debut">${m2I("reprise",18)}Revoir depuis l'an ${Y0}</button>${next>=0?`<button type="button" class="ak-btn" data-fin="visite">${m2I("visite",18)}Visite guidée : ${TOURS[next].title}</button>`:""}<button type="button" class="ak-btn" data-fin="hub">${m2I("globe",18)}Explorer la carte</button></div></div></section>`;
 atlasLinks(m2FinEl); m2FinEl.hidden=false; m2FinEl.querySelector(".m2hubp").focus({preventScroll:true});
 m2FinEl.onclick=e=>{ const t=e.target; if(t.closest(".m2scrim,.m2x")){ m2FinEl.hidden=true; return; } const b=t.closest("[data-fin]"); if(!b) return; m2FinEl.hidden=true;
  if(b.dataset.fin==="debut"){ hideEvent(); setYear(Y0); } else if(b.dataset.fin==="visite") uxTourGo(next,0); else m2Hub("accueil"); }; }
document.addEventListener("atlas:fin",()=>setTimeout(m2Fin,900));

/* ---------- fond en relief (facultatif : RELIEF fourni par la construction, moteur/relief/<carte>.json) ----------
   Estompage en transparence (ombres noires, lumières blanches) posé dans le SVG, au-dessus des territoires et sous les fleuves,
   les noms et les repères : il module les couleurs politiques sans les remplacer. Composition ordinaire, sans mode de fusion. */
if(typeof RELIEF!=="undefined"&&RELIEF&&RELIEF.src){ const im=document.createElementNS(NS,"image"); im.id="m2relief"; im.setAttribute("href",RELIEF.src); im.setAttribute("x",RELIEF.x); im.setAttribute("y",RELIEF.y); im.setAttribute("width",RELIEF.w); im.setAttribute("height",RELIEF.h); im.setAttribute("preserveAspectRatio","none"); im.setAttribute("pointer-events","none"); im.setAttribute("aria-hidden","true");
 const h=$("#hydro"); h.parentNode.insertBefore(im,h); }

/* ---------- clavier ---------- */
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"){ if(!m2FinEl.hidden){ m2FinEl.hidden=true; e.stopPropagation(); return; } if(!m2HubEl.hidden){ m2HubClose(true); e.stopPropagation(); return; } if(document.body.classList.contains("m2-q")){ document.body.classList.remove("m2-q"); } if(!$("#layerpop").hidden){ $("#lay").click(); e.stopPropagation(); return; } if(!$("#uxleg").hidden){ uxLegToggle(false); e.stopPropagation(); return; } return; }
 if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey) return;
 if(e.key==="?"){ e.preventDefault(); m2Hub("aide"); } else if(e.key==="e"||e.key==="E"){ if(m2HubEl.hidden) m2Hub("accueil"); }
 else if(e.key==="+"||e.key==="="){ $("#zin").click(); } else if(e.key==="-"||e.key==="−"){ $("#zout").click(); } },true);

/* avertissement : aussi dans la page Sources */
{ const sb=$("#srcbody"), d=$(".disc"); if(sb&&d){ const p=document.createElement("p"); p.className="m2discm"; p.textContent=d.textContent; sb.before(p); } }

m2Ready=true; drawTicks(); m2Year(); m2Sync();

/* ===== Correctifs d'ergonomie (audit du 30/11) ===== */
/* un seul panneau d'outil à la fois à gauche : calques OU légende ; tous deux se ferment quand la lecture démarre ou qu'un carton s'ouvre */
{ const lp=$("#layerpop"), lg=$("#uxleg");
  new MutationObserver(()=>{ if(!lp.hidden&&!lg.hidden) uxLegToggle(false); }).observe(lp,{attributes:true,attributeFilter:["hidden"]});
  new MutationObserver(()=>{ if(!lg.hidden&&!lp.hidden) $("#lay").click(); }).observe(lg,{attributes:true,attributeFilter:["hidden"]});
  const fermeOutils=()=>{ if(!lg.hidden) uxLegToggle(false); if(!lp.hidden) $("#lay").click(); };
  new MutationObserver(()=>{ const c=document.body.classList; if(c.contains("playing")||c.contains("uxcard")) fermeOutils(); }).observe(document.body,{attributes:true,attributeFilter:["class"]});
  /* couleurs par langue ou par religion : la légende s'ouvre, sinon les couleurs sont indéchiffrables */
  let lm=document.body.classList.contains("langmode"), fm=(document.querySelector('input[name="fillmode"]:checked')||{}).value;
  setInterval(()=>{ const l=document.body.classList.contains("langmode"), f=(document.querySelector('input[name="fillmode"]:checked')||{}).value;
   if((l&&!lm)||(f!==fm&&(f==="rel"||f==="lang"))){ const c=document.body.classList; if(lg.hidden&&!c.contains("playing")&&!c.contains("uxcard")&&innerWidth>820) uxLegToggle(true); } lm=l; fm=f; },400); }
/* bandeau « nouvelle ère » : réduit à trois lignes, un clic le déplie */
toastG.addEventListener("click",e=>{ const t=e.target.closest('.toast[data-k^="era"]'); if(t&&!e.target.closest(".tx,a")) t.classList.toggle("open"); });
/* écran tactile : quand l'interface s'est effacée, le premier toucher sur la carte ne fait que la rappeler (il n'ouvre pas de fiche) */
{ let dorm=false; m2App.addEventListener("pointerdown",e=>{ dorm=e.pointerType==="touch"&&m2App.classList.contains("ak-idle"); },{capture:true,passive:true});
  m2App.addEventListener("click",e=>{ if(dorm&&e.target.closest&&e.target.closest("#mapwrap")&&!e.target.closest("button,a,.evcard,.panel,.toast")){ e.stopPropagation(); e.preventDefault(); } dorm=false; },true); }
/* Deux mondes : le bandeau des changements se cale sous le compteur (hauteur variable selon la carte) */
{ const c=document.querySelector(".twc"), t=document.querySelector(".twt"); if(c&&t){ const cale=()=>{ if(c.offsetParent) t.style.top=(c.offsetTop+c.offsetHeight+8)+"px"; }; new ResizeObserver(cale).observe(c); new MutationObserver(cale).observe(t,{attributes:true,attributeFilter:["class"]}); } }
/* téléphone : à l'ouverture d'une fiche, le territoire choisi est cadré dans la bande de carte visible entre l'horloge et la fiche */
{ let vu="";
  const cadre=()=>{ if(innerWidth>820||!sel||panel.classList.contains("shut")||!card.hidden||film||uxTour){ if(!sel||panel.classList.contains("shut")) vu=""; return; }
   if(vu===sel.lk) return; vu=sel.lk;
   const ps=cur.feats.filter(o=>o.lk===sel.lk&&o.p).map(o=>o.p); if(!ps.length) return; const b=bboxOf(ps); if(!b) return;
   const wr=$("#mapwrap").getBoundingClientRect(), wh=wr.height||1, top=Math.max(wr.top,$("#yearbig").getBoundingClientRect().bottom+6), bot=Math.min(wr.bottom,panel.getBoundingClientRect().top-10), fh=bot-top; if(fh<70) return;
   const pb=pad(b,1.5); if(pb.w<GEO.W*.3){ pb.x-=(GEO.W*.3-pb.w)/2; pb.w=GEO.W*.3; } /* la bande est basse : c'est la largeur qui donne le contexte */
   pb.y-=pb.h*(wh/fh-1)/2; pb.h*=wh/fh; if(!camBack) camBack={k,tx,ty}; flyTo(pb,700,(top+bot)/2-(wr.top+wh/2),true); };
  new MutationObserver(()=>setTimeout(cadre,260)).observe(panel,{attributes:true,attributeFilter:["class"],childList:true}); }
/* téléphone : « Lire la suite » sous un texte de carton coupé à quatre lignes */
{ const pose=()=>{ if(innerWidth>820||card.hidden) return; const t=card.querySelector(".evin>p:not(.note)"); if(!t||card.querySelector(".m2suite")) return;
   if(t.classList.contains("open")||t.scrollHeight<=t.clientHeight+3) return;
   const b=document.createElement("button"); b.type="button"; b.className="m2suite"; b.textContent="Lire la suite"; b.setAttribute("aria-expanded","false");
   b.onclick=e=>{ e.stopPropagation(); const o=t.classList.toggle("open"); b.textContent=o?"Réduire":"Lire la suite"; b.setAttribute("aria-expanded",o); };
   t.after(b); };
  /* carton illustré : sur téléphone l'image est une vignette à côté du titre (classe evth) ; sur écran large c'est un bandeau, qui cède
     de la hauteur si le carton dépasse la place disponible, puis devient vignette à son tour ; si le texte dépasse encore
     (classe evlong), il défile et les boutons restent collés au bas du carton */
  const loge=()=>{ if(card.hidden) return; card.classList.remove("evlong"); const fg=card.querySelector(".aimg.evimg"), tel=innerWidth<=820;
   /* le carton ne monte jamais sur l'horloge quand il se trouve dessous */
   card.style.maxHeight=""; if(!tel&&!card.classList.contains("introcard")){ const yb=$("#yearbig"); if(yb){ const a=yb.getBoundingClientRect(), c=card.getBoundingClientRect(), mh=c.bottom-a.bottom-8;
     if(c.left<a.right-10&&c.right>a.left+10&&c.top<a.bottom+8&&mh>240) card.style.maxHeight=mh+"px"; } }
   if(fg){ const f=fg.querySelector(".aimgl"); f.style.height=""; card.classList.toggle("evth",tel);
    if(!tel){ const over=card.scrollHeight-card.clientHeight; if(over>1){ if(f.offsetHeight-over-2>=88) f.style.height=(f.offsetHeight-over-2)+"px"; else card.classList.add("evth"); } } }
   else card.classList.remove("evth");
   if(!tel&&card.scrollHeight-card.clientHeight>1) card.classList.add("evlong");
   /* téléphone : si le carton dépasse encore (titre sur trois lignes, plusieurs liens), le texte passe à trois puis deux lignes */
   card.classList.remove("evs1","evs2");
   if(tel&&!card.querySelector(".evin>p.open")) for(const c of ["evs1","evs2"]){ if(card.scrollHeight-card.clientHeight<=1) break; card.classList.add(c); pose(); } };
  new MutationObserver(()=>requestAnimationFrame(()=>{ pose(); loge(); })).observe(card,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
  addEventListener("resize",()=>requestAnimationFrame(loge)); }
/* ---------- fondu au bord du cadre géographique (décision du 30/11/2026) ----------
   Sur écran large, la carte s'arrêtait net au bord du cadre : quatre bandes en dégradé, de la couleur de la mer vers la transparence,
   posées sous les noms, fondent les terres dans le fond de la page. */
{ const g=document.createElementNS(NS,"g"); g.id="m2fade"; g.setAttribute("pointer-events","none"); g.setAttribute("aria-hidden","true");
  const W=GEO.W, H=GEO.H, b=Math.round(Math.min(W,H)*.07), st=(o)=>`<stop offset="${o[0]}" style="stop-color:var(--sea);stop-opacity:${o[1]}"/>`;
  const gr=(id,x1,y1,x2,y2)=>`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${st([0,1])}${st([.35,.75])}${st([1,0])}</linearGradient>`;
  g.innerHTML=`<defs>${gr("m2fl",0,0,1,0)}${gr("m2fr",1,0,0,0)}${gr("m2ft",0,0,0,1)}${gr("m2fb",0,1,0,0)}</defs>`+
   `<rect x="-2" y="-2" width="${b+2}" height="${H+4}" fill="url(#m2fl)"/><rect x="${W-b}" y="-2" width="${b+2}" height="${H+4}" fill="url(#m2fr)"/>`+
   `<rect x="-2" y="-2" width="${W+4}" height="${b+2}" fill="url(#m2ft)"/><rect x="-2" y="${H-b}" width="${W+4}" height="${b+2}" fill="url(#m2fb)"/>`+
   /* au-delà du cadre : fond uni (le fond de carte y dépassait, coupé en biais) */
   `<g style="fill:var(--sea)"><rect x="${-4*W}" y="${-4*H}" width="${4*W}" height="${9*H}"/><rect x="${W}" y="${-4*H}" width="${4*W}" height="${9*H}"/><rect x="-2" y="${-4*H}" width="${W+4}" height="${4*H}"/><rect x="-2" y="${H}" width="${W+4}" height="${4*H}"/></g>`;
  const lab=$("#labels"); if(lab&&lab.parentNode) lab.parentNode.insertBefore(g,lab); }

/* ---------- signaler une erreur (décision du 01/12/2026) ----------
   Un drapeau dans chaque carton d'événement et dans l'en-tête de chaque fiche ouvre une fenêtre qui rappelle l'objet visé
   (carte, événement ou fiche, année, lien direct), reçoit le message et un contact facultatif. « Envoyer » ouvre l'adresse
   réglée dans ATLAS_SIGNAL (atlas-menu.js) ; « Copier » met le signalement complet dans le presse-papiers.
   ATLAS_SIGNAL.contact === false retire le champ de contact (tickets publics) ; ATLAS_SIGNAL.note remplace la note par défaut. */
{ const SIG=(typeof ATLAS_SIGNAL!=="undefined"&&ATLAS_SIGNAL)||{}, M=document.createElement("div"); M.className="modal"; M.id="sigmodal"; M.hidden=true;
  M.innerHTML=`<div class="mbox sigbox" role="dialog" aria-modal="true" aria-labelledby="sigt"><div class="mhead"><h2 id="sigt">Signaler une erreur</h2><button type="button" class="btn" id="sigx">Fermer</button></div>
   <p class="sigobj" id="sigobj"></p>
   <label for="sigmsg">Ce qui vous semble faux ou manquant, avec votre source si possible</label><textarea id="sigmsg" rows="5"></textarea>
   <label for="sigct" id="sigctl">Votre contact, si vous souhaitez une réponse (facultatif)</label><input id="sigct" type="text" autocomplete="email">
   <div class="sigacts"><a class="btn pri" id="sigok" target="_blank" rel="noopener">Envoyer</a><button type="button" class="btn" id="sigcp">Copier le signalement</button><span id="sigst" role="status"></span></div>
   <p class="signote" id="signote"></p></div>`;
  document.body.appendChild(M);
  const q=i=>M.querySelector("#"+i), CT=SIG.contact!==false; let ctx=null, retour=null;
  if(!CT){ q("sigctl").remove(); q("sigct").remove(); }
  const texte=()=>["Signalement — Atlas des histoires humaines","Carte : "+ctx.carte,"Objet : "+ctx.objet,"Lien : "+ctx.lien,"","Message : "+q("sigmsg").value.trim()].concat(CT?["Contact : "+(q("sigct").value.trim()||"non indiqué")]:[]).join("\n");
  const maj=()=>{ if(!ctx||!SIG.url) return; const v={carte:ctx.carte,objet:ctx.objet,lien:ctx.lien,message:q("sigmsg").value.trim(),contact:CT?q("sigct").value.trim():"",texte:texte()};
   q("sigok").href=SIG.url.replace(/\{(\w+)\}/g,(m,k)=>encodeURIComponent(v[k]==null?"":v[k])); };
  const ferme=()=>{ M.hidden=true; if(retour&&document.contains(retour)) retour.focus(); retour=null; };
  const ouvre=(quoi,btn)=>{ const carte=(typeof CARTE!=="undefined"&&CARTE.nom)||document.title; let objet="";
   if(quoi==="ev"){ const k=(card.dataset.key||"").split("|"); objet="événement « "+k.slice(1).join("|")+" » ("+k[0]+")"; }
   else { const h=panel.querySelector(".fhead h2"), d=panel.querySelector(".fhead .dates"); objet="fiche « "+(h?h.textContent.trim():"")+" »"+(d&&d.textContent.trim()?" ("+d.textContent.trim().replace(/\s+/g," ")+")":"")+", année affichée : "+year; }
   ctx={carte,objet,lien:location.href.split("#")[0]+(typeof uxHash==="function"?"#"+uxHash():"")};
   if(typeof playing!=="undefined"&&playing&&typeof stop==="function") stop();
   q("sigobj").textContent=carte+" · "+objet; q("sigmsg").value=""; q("sigst").textContent=""; q("sigok").hidden=!SIG.url;
   q("signote").textContent=SIG.url&&SIG.note?SIG.note:SIG.url?"« Envoyer » ouvre le message prêt à partir dans un nouvel onglet ; rien n'est transmis tant que vous ne l'avez pas validé là-bas.":"L'adresse de réception des signalements n'est pas encore réglée : copiez le signalement et transmettez-le à l'auteur de l'atlas.";
   retour=btn; M.hidden=false; maj(); q("sigmsg").focus(); };
  document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-sig]"); if(b){ e.preventDefault(); e.stopPropagation(); ouvre(b.dataset.sig,b); } },true);
  q("sigx").onclick=ferme; M.addEventListener("click",e=>{ if(e.target===M) ferme(); });
  M.addEventListener("keydown",e=>{ e.stopPropagation(); if(e.key==="Escape") ferme(); });
  q("sigmsg").addEventListener("input",maj); if(CT) q("sigct").addEventListener("input",maj);
  q("sigcp").onclick=()=>{ const t=texte(), st=q("sigst"), ok=()=>{ st.textContent="Signalement copié."; }, repli=()=>{ const ta=document.createElement("textarea"); ta.value=t; ta.style.cssText="position:fixed;opacity:0"; M.appendChild(ta); ta.select(); let r=false; try{ r=document.execCommand("copy"); }catch(e){} ta.remove(); st.textContent=r?"Signalement copié.":"Copie impossible ici : sélectionnez le texte à la main."; };
   try{ navigator.clipboard.writeText(t).then(ok,repli); }catch(e){ repli(); } }; }
