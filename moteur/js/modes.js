/* ===== Mode « Essentiel » / « Complet » (SPEC §4) =====
   Essentiel (par défaut à la première visite) : frise, lecture, repères de la carte et « événement suivant » limités aux
   événements majeurs (MAJOR, fichier x_major.js des données : [[année, "titre exact"], …]) ; fiches réduites à l'essentiel ;
   calques avancés (classe .adv) masqués. Complet : tout. Si MAJOR est absent ou vide, tous les événements sont majeurs.
   Choix mémorisé (localStorage « atlas-mode ») et reflété dans l'adresse (mode=). Classes sur body : mode-essentiel / mode-complet. */
const MAJSET=new Set((typeof MAJOR!=="undefined"&&Array.isArray(MAJOR)?MAJOR:[]).map(m=>m[0]+"|"+m[1]));
const MAJ_ORPHELINS=[...MAJSET].filter(k=>!EV.some(v=>evKey(v)===k)); // entrées de MAJOR sans événement correspondant (année ou titre inexacts)
var MODE=null, modeReady=false;
function isMajor(v){ return MODE!=="essentiel"||!MAJSET.size||v.kind!=="main"||MAJSET.has(v.y+"|"+v.t); }
const MSW=document.createElement("div"); MSW.className="modesw"; MSW.id="modesw"; MSW.setAttribute("role","group"); MSW.setAttribute("aria-label","Niveau de détail");
MSW.innerHTML=`<button type="button" data-mode="essentiel" title="L'histoire rapide : événements majeurs, fiches courtes, carte épurée">Essentiel</button><button type="button" data-mode="complet" title="Toutes les données : tous les événements, toutes les rubriques, tous les calques, les sources">Complet</button>`;
$("header.top h1").after(MSW);
/* éléments « avancés », masqués en mode Essentiel */
[document.querySelector('input[name="fillmode"][value="rel"]'),document.querySelector('input[name="fillmode"][value="lang"]'),$("#optProd"),$("#optFollow"),$("#optZoom"),$("#optMorph"),$("#uxchgopt")].forEach(i=>{ const l=i&&i.closest("label"); if(l) l.classList.add("adv"); });
{ const bh=[...document.querySelectorAll("#layerpop > b")].find(b=>b.textContent==="Comportement"); if(bh) bh.classList.add("adv"); }
[$("#langbtn"),CMB,THB].forEach(el=>el&&el.classList.add("adv"));
function setMode(m){
 MODE=m==="complet"?"complet":"essentiel"; document.body.classList.toggle("mode-essentiel",MODE==="essentiel"); document.body.classList.toggle("mode-complet",MODE==="complet"); lsSet("atlas-mode",MODE);
 MSW.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mode===MODE)));
 if(MODE==="essentiel"){ /* retour à l'affichage de base */
  const fm=document.querySelector('input[name="fillmode"]:checked'); if(modeReady&&fm&&(fm.value==="rel"||fm.value==="lang")){ const p=document.querySelector('input[name="fillmode"][value="pol"]'); p.checked=true; if(p.onchange) p.onchange(); }
  $("#optProd").checked=false; if(cmp) uxCmpClose(); CHG.hidden=true; chgG.innerHTML=""; THP.hidden=true;
  toastG.querySelectorAll(".toast").forEach(t=>{ if(!(t.dataset.k||"").startsWith("era")) t.remove(); }); }
 /* pendant l'introduction « Avant l'an 1000 », le panneau et la carte restent ceux du film : la carte principale est redessinée à sa fin */
 if(modeReady&&document.body.classList.contains("intro")){ drawTicks(); if(typeof intro!=="undefined"&&intro&&typeof introCard==="function") introCard(); return; }
 if(modeReady){ drawTicks(); drawOverlays(true); renderNow(); if(!card.hidden&&curEvent) placeCard(card,curEvent); }
}
MSW.addEventListener("click",e=>{ const b=e.target.closest("button[data-mode]"); if(b&&b.dataset.mode!==MODE) setMode(b.dataset.mode); });
/* priorité : adresse (mode=), puis choix mémorisé, puis Essentiel */
setMode((UXH.get("mode")==="complet"||UXH.get("mode")==="essentiel")?UXH.get("mode"):(lsGet("atlas-mode")||"essentiel"));
modeReady=true;
/* résumé d'une fiche pour le mode Essentiel : deux ou trois phrases tirées des rubriques existantes (aucun texte nouveau) */
function essSentences(t){ return String(t||"").replace(/<[^>]+>/g,"").split(/(?<=[.!?…]|[.!?…][\s\u00a0]?»)\s+(?=[A-ZÀ-ÖØ-Þ«(])/).map(s=>s.trim()).filter(Boolean); }
function essHTML(isM,m,e){
 const src=isM?[m[7]]:[e.ori,e.chu,e.col,e.soc], out=[]; let len=0;
 for(const pass of [0,1]) for(const t of src){ const S=essSentences(t); const s=pass===0?S[0]:S[1]; if(!s||out.includes(s)) continue; if(out.length>=3||(out.length&&len+s.length>520)) break; out.push(s); len+=s.length; }
 return `<div class="ess">${out.length?`<p>${out.join(" ")}</p>`:""}<button type="button" class="btn essmore" data-mode="complet">Tout voir (mode Complet)</button></div>`;
}
panel.addEventListener("click",e=>{ const b=e.target.closest(".essmore"); if(b) setMode("complet"); });
