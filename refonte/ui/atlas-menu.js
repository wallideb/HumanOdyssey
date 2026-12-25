/* Atlas des histoires humaines — menu de l'atlas, liens internes, progression locale, petits comportements.
   Sans dépendance. À inclure AVANT les scripts de la page (il nettoie l'adresse au chargement). */

/* Seule occurrence des adresses des pages (SPEC §3) : la construction finale les remplace par des chemins relatifs. */
/* Signalement d'une erreur (drapeau des cartons et des fiches). `url` : adresse ouverte par « Envoyer », avec des jetons remplacés
   par le contenu du signalement, encodé : {carte} {objet} {lien} {message} {contact} {texte} (texte = le signalement entier).
   Exemples : "mailto:adresse@exemple.org?subject=Atlas%20:%20{objet}&body={texte}" ;
              "https://github.com/UTILISATEUR/DEPOT/issues/new?title={objet}&body={texte}" ;
              un formulaire prérempli (un champ par jeton). Vide : seul « Copier le signalement » est proposé.
   `contact` : false retire le champ « Votre contact » (cas des tickets GitHub, publics). `note` : texte affiché sous les boutons.
   Choix de l'utilisateur (1er décembre 2026) : tickets GitHub du dépôt, pour l'instant. */
const ATLAS_SIGNAL={url:"https://github.com/wallideb/HumanOdyssey/issues/new?title={objet}&body={texte}",contact:false,
 note:"« Envoyer » ouvre un ticket GitHub prérempli dans un nouvel onglet. Il faut un compte GitHub (gratuit) pour le valider, et le ticket sera public : n'y mettez pas de coordonnées personnelles. Rien n'est transmis tant que vous ne l'avez pas validé là-bas."};
const ATLAS_LINKS={
 accueil:"https://claude.ai/artifact/Ng7WKDWzFdJPaTYdemjCSt",
 antiquite:"https://claude.ai/artifact/S4w32NiiWdf2yRN1QdRtZ5",
 afrique:"https://claude.ai/artifact/95mhVs2vJTYZYaRHWXZ1FB",
 asie:"https://claude.ai/artifact/VJSF7ai2eHr2LXfSnK1739",
 europe:"https://claude.ai/artifact/CCHqnLD3sKnrQtTZcsPNE3",
 amnord:"https://claude.ai/artifact/DoiAGtp3H3u6Hof9GX22oj",
 amsud:"https://claude.ai/artifact/Mu3Lo1ydZZ2ZeGQKLF84AK",
 oceanie:"https://claude.ai/artifact/DpAzkgXb9Zzs41vGkLNpNR",
 /* pages annexes du site : « @site/ » est remplacé par un chemin relatif par tools/build_site.py */
 /* vue monde (essai, docs/PLAN-VUE-MONDE.md) : pas d'artefact, page du site seulement */
 monde:"@site/monde/index.html",
 credits:"@site/credits.html",
 mentions:"@site/mentions-legales.html"
};
/* Pages publiées (interrupteur unique) : null = toutes. tools/build_site.py remplace null par la liste de publication.json
   pour la version visée (main : accueil et film antique pour l'instant). Une page absente de la liste reste dans le dépôt et
   dans les menus, grisée, avec « À venir prochainement » ; ses liens ne mènent nulle part. Crédits et mentions : toujours publiés. */
const ATLAS_PUBLIEES=null;
/* Lecture d'un film : l'écran ne se met pas en veille (API Screen Wake Lock, là où le navigateur la propose ; demande de
   l'utilisateur, 7 décembre 2026). Le verrou tombe quand la page est cachée : il est repris au retour si la lecture continue. */
let atlasVeille=null, atlasVeilleOn=false, atlasVeilleP=false;   // P : demande en cours (pas de second verrou jamais libéré)
function atlasEveil(on){ atlasVeilleOn=!!on; if(!navigator.wakeLock) return;
 if(on&&!atlasVeille&&!atlasVeilleP){ atlasVeilleP=true; navigator.wakeLock.request("screen").then(v=>{ atlasVeilleP=false; atlasVeille=v; v.addEventListener("release",()=>{ if(atlasVeille===v) atlasVeille=null; }); if(!atlasVeilleOn) v.release(); }).catch(()=>{ atlasVeilleP=false; }); }
 else if(!on&&atlasVeille){ atlasVeille.release(); atlasVeille=null; } }
document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="visible"&&atlasVeilleOn&&!atlasVeille) atlasEveil(true); });
/* Plein écran (bouton et touche F) : une seule version pour toutes les pages. Renvoie la bascule. */
function atlasPleinEcran(btn,cible){
 const d=document, el=()=>d.fullscreenElement||d.webkitFullscreenElement, ok=!!(d.fullscreenEnabled||d.webkitFullscreenEnabled)&&!!(cible.requestFullscreen||cible.webkitRequestFullscreen);
 const maj=()=>{ const on=!!el(), t=on?"Quitter le plein écran":"Plein écran"; btn.innerHTML=akIcon(on?"reduire":"plein-ecran"); btn.setAttribute("aria-label",t); btn.setAttribute("data-ak-tip",t+" (F)"); };
 const basculer=()=>{ if(!ok) return; try{ if(el()) (d.exitFullscreen||d.webkitExitFullscreen).call(d); else { const p=(cible.requestFullscreen||cible.webkitRequestFullscreen).call(cible); if(p&&p.catch) p.catch(()=>{}); } }catch(e){} };
 btn.hidden=!ok; maj(); btn.onclick=basculer; d.addEventListener("fullscreenchange",maj); d.addEventListener("webkitfullscreenchange",maj);
 return basculer; }
/* élan du globe (accueil et moteur des films) : lâché en plein geste, il continue et ralentit. suit(lon,lat,heure) pendant le geste, lache(heure,zoom)
   à la fin, pas(secondes,zoom) → [degrés, degrés] à ajouter à chaque image, ou null. */
function atlasElan(){ let v=null,e=null; const b=(x,m)=>Math.max(-m,Math.min(m,x)); return{
 stop(){v=e=null}, suit(l,p,t){ if(!v){ v={l:0,p:0,x:l,y:p,t}; return; } const d=t-v.t; if(!(d>0)) return; const u=Math.min(1,d/60),k=1e3/d; v.l+=((l-v.x)*k-v.l)*u; v.p+=((p-v.y)*k-v.p)*u; v.x=l; v.y=p; v.t=t; },
 lache(t,z){ if(v&&t-v.t<90&&Math.hypot(v.l,v.p)*z>12) e={l:b(v.l,260),p:b(v.p,160)}; v=null; },
 pas(dt,z){ if(!e) return null; const o=[e.l*dt,e.p*dt],k=Math.exp(-dt*3.6); e.l*=k; e.p*=k; if((Math.abs(e.l)+Math.abs(e.p))*z<.4) e=null; return o; }}; }
/* reprise d'un continent : la page du globe la note sous « reprise.monde.<continent> », les anciennes cartes sous « reprise.<continent> » */
function atlasReprise(k){ const r=atlasProgress.get((ATLAS_GLOBE.indexOf(k)>=0&&atlasPubliee("monde")?"reprise.monde.":"reprise.")+k); return typeof r==="string"?r:""; }
const ATLAS_VITESSES=[1,1.5,2,.75];   // vitesses de lecture des films (bouton qui les fait défiler)
/* Une seule règle « téléphone » pour toutes les pages (debout : largeur < 900 px ; couché : hauteur ≤ 560 px sur écran tactile) */
const ATLAS_TEL="(max-width:899px), (max-height:560px) and (pointer:coarse)";
function atlasTel(){ return matchMedia(ATLAS_TEL).matches; }
function atlasPubliee(cle){cle=String(cle);const c=/^carte:/.test(cle);cle=cle.replace(/^carte:/,"");return !ATLAS_PUBLIEES||ATLAS_PUBLIEES.indexOf(cle)>=0||(!c&&ATLAS_GLOBE.indexOf(cle)>=0&&ATLAS_PUBLIEES.indexOf("monde")>=0)||cle==="credits"||cle==="mentions"}   // un continent s'ouvre sur le globe : publié avec la vue monde ; « carte:<k> » (ancienne carte) seulement si la carte l'est
const ATLAS_AVENIR="À venir prochainement";
/* Vrai = navigation dans le même onglet, avec fondu de sortie (site final). Faux = nouvel onglet (artefacts). */
var ATLAS_SAME_TAB=window.ATLAS_SAME_TAB===true;

/* clé, nom, phrase (films) — les six cartes sont rangées par ordre alphabétique */
const ATLAS_PAGES=[
 ["accueil","Le peuplement de la Terre","Accueil de l'atlas : le film d'ouverture."],
 ["antiquite","Le monde antique","Film : de l'écriture à 476."],
 ["afrique","Afrique"],["amnord","Amérique du Nord"],["amsud","Amérique du Sud"],
 ["asie","Asie"],["europe","Europe"],["oceanie","Océanie"]
];
/* Silhouettes très simplifiées (Natural Earth 1:110 m, projection azimutale équivalente, grille 96). */
const ATLAS_SHAPES={
 afrique:"M75 55l1 13-7 6 0 5-9 10-9 2-9-20 2-8-6-12 1-6-6-3-16 1-8-9 1-12 15-16 17-1-1 4 9 4 3-3 14 2 0 4-2-1 13 20 3 1 7-2-2 9zM86 65l1 4-7 12-2-4 1-6z",
 asie:"M61 37l2-4 6 3 2-1-1 9 3 3-2 2-5-5-2 3 4 0-2 3 3 5-3 6-8 4 4 7-4 3-4-4-1 4 5 7-6-6-1-7-2 0-3-6-9 6-3 7-3-13-14-9-2-4 0 6 4 0 2 4-5 3-10 1-1-17 5-7-4-3 1-3 7 4 2-2 4 10 2-4-1-3 3-2-3-1 2-3 7 3 1-3 4 0 9 7 6-1 0-2 6 2zM91 77l0 6-9-4zM68 77l3-1-2 9-5 0-2-4zM58 84l2 3-10-9zM71 41l0-6-2 1-5-3-3 5-3 1-8-2 0 2-6 1-5-5-8-2 6-13 2 2 2-3-2 5 3-5 2 1 5-5 2 3 7 0 13-11 8 19-7-10 0 5-4 4 0 5 3-1 2 4z",
 europe:"M50 27l-5 6 1 5-4 7-3 1-1-8-5 1 1-7 18-14 2 1-1 4 3 9-2 5-6-1zM36 46l4 3 9-1-1-6 3 1-1-4 4-1 0 4 6 7-1 2 11 3-2 5-3 3-6-1-2 9-7 3 0 7-5-9-8-8-1 3 8 7-2 0-2 4-8-13-8 1-10 9-9-4 3-10 10 3 2-5-2-6 3 2 0-2 13-4 1-5 3-2zM22 45l-1-4 3-6 2 3-2 3 2 9-8 0zM24 19l-3 3-5-2 2-4zM88 37l1 4 2 1-11 4-3 4 0 4 5 2-2 4 3 6-15-3 2-9-11-3 1-2-6-7 2-10-3-11 2-1 7 3-1 3-4-1 4 5-1-3 2 1 2-4-1-4 3 3 3-6 4-1-1-3z",
 amnord:"M36 18l10 8 5 1 1-5 3 5 0-3 2 1-6 11 8 4 2 4-1-12 6 3 1-3 9 6-8 9 4-4 1 3 3-1-6 5-3 9-1-2 1 3-4 6 1 6-4-5-9 1-3 2-1 6 3 4 8-3-2 6 6 0 1 5 6 0 0 3-6-1-5-5-18-6-8-16 3 10-5-6-4-14 5-9-1-14-3-7-3 0 2-1-7 0-4-2 7 1-1-5 4 0 1-4 2 2 2-3 4 2zM57 21l8 4 0 2-2-1 3 5-7-2 1-4-7-2 1-3zM59 9l4-4 11 7 2 15-5-1-9-10-4 0z",
 amsud:"M47 63l2 4-8 6 1 2-3 3 2 2-2 7-3 2-4-8 1-6-1 1 1-32-7-4-8-12 2-8 3-4 0-6 7-5 0 4 3-4 10 2 6 6 5 0-1 4 4-2 1 6 19 8 0 5-5 4-4 12-8 3-8 11z",
 oceanie:"M38 17l10 4 4 6-8-4-5 3zM70 76l6-3-6 6-3 0zM23 60l-8 6-4 0-6-17 8-5 5-9 6 0 3-6 5 1-1 4 7 4 3-10 5 11 9 10-4 16-5 2-6-1-3-5-1 1 0-3-1 3-6-4z"
};
function atlasShape(cle,taille){
 const s=taille||52,o='<svg width="'+s+'" height="'+s+'" viewBox="0 0 96 96" aria-hidden="true" focusable="false">';
 if(cle==="accueil")return o+'<circle cx="48" cy="48" r="27" fill="currentColor"/><path d="M48 21a27 27 0 0 1 0 54 38 38 0 0 0 0-54z" fill="#0c2f52" opacity=".5"/></svg>';
 if(cle==="antiquite")return o+'<rect x="25" y="22" width="46" height="52" rx="8" fill="currentColor"/><path d="M35 36l5 3-5 3M46 39h15M35 53h9M49 50l5 3-5 3M59 53h2M35 64l5 0M45 61l5 3-5 3M55 64h6" fill="none" stroke="#0c2f52" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/></svg>';
 return o+'<path d="'+(ATLAS_SHAPES[cle]||"")+'" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>';
}

/* ---- Progression locale (localStorage sous try/catch ; repli en mémoire) ---- */
const atlasProgress=(function(){
 const K="atlas-progress";let mem={};
 function lire(){try{const s=localStorage.getItem(K);if(s)mem=JSON.parse(s)}catch(e){}
  if(!mem||typeof mem!=="object")mem={};if(!mem.vu||typeof mem.vu!=="object")mem.vu={};return mem}
 function ecrire(){try{localStorage.setItem(K,JSON.stringify(mem))}catch(e){}}
 return{
  get(cle){const d=lire();return cle===undefined?JSON.parse(JSON.stringify(d)):d[cle]},
  set(cle,valeur){lire();if(valeur===undefined||valeur===null)delete mem[cle];else mem[cle]=valeur;ecrire();return valeur},
  visit(page){lire();if(!mem.vu[page]){mem.vu[page]=1;ecrire()}},
  seen(page){return !!lire().vu[page]}
 };
})();
/* Entre artefacts (origines différentes), les pages vues voyagent dans l'adresse (« vu=asie.europe »), lu puis retiré ici. */
(function(){try{
 const h=location.hash.slice(1);if(!/(^|&)vu=/.test(h))return;const reste=[];
 h.split("&").forEach(p=>{if(p.indexOf("vu=")===0)p.slice(3).split(".").forEach(k=>{if(ATLAS_LINKS[k])atlasProgress.visit(k)});else if(p)reste.push(p)});
 history.replaceState(null,"",location.pathname+location.search+(reste.length?"#"+reste.join("&"):""));
}catch(e){}})();

/* ---- Liens internes ---- */
/* Les six continents s'ouvrent sur le globe de la vue monde quand elle est publiée (décision du 6 décembre 2026) : résumé avant l'an
   1000, ou exploration libre à l'année demandée ; « carte:<continent> » ouvre l'ancienne carte, gardée en réserve. */
const ATLAS_GLOBE=["afrique","amnord","amsud","asie","europe","oceanie"];
function atlasHref(cle,hash){
 let h=hash==null?"":typeof hash==="object"?Object.keys(hash).map(k=>hash[k]===true?k:k+"="+encodeURIComponent(hash[k])).join("&"):String(hash).replace(/^#/,"");
 if(/^carte:/.test(cle))cle=cle.slice(6);
 else if(ATLAS_GLOBE.indexOf(cle)>=0&&atlasPubliee("monde")){const a=(/(?:^|&)annee=(\d+)/.exec(h)||[])[1],n=(/(?:^|&)plan=(\d+)/.exec(h)||[])[1];h="continent="+cle+(a&&+a>=1000?"&libre&annee="+a:n?"&plan="+n+"&lecture":"");cle="monde"}
 if(!window.ATLAS_SAME_TAB){const v=Object.keys(atlasProgress.get("vu")).filter(k=>ATLAS_LINKS[k]);if(v.length)h+=(h?"&":"")+"vu="+v.join(".")}
 return(ATLAS_LINKS[cle]||"")+(h?"#"+h:"");
}
/* préchargement (5 décembre 2026) : chaque page est un fichier entier ; la télécharger d'avance (cache HTTP, 10 min sur GitHub Pages)
   évite l'écran noir au changement de page. Une fois par page, seulement les pages publiées, jamais en mode économie de données. */
const atlasMemePage=u=>{const f=x=>new URL(x,location.href).href.split("#")[0].replace(/index\.html$/,"");return f(u)===f(location.href)};   // « / » et « /index.html » sont la même page
const atlasPrecharges=new Set();
function atlasPrefetch(cle){
 try{ if(!window.ATLAS_SAME_TAB||!ATLAS_LINKS[String(cle).replace(/^carte:/,"")]||!atlasPubliee(cle)||atlasPrecharges.has(cle))return;
  const c=navigator.connection; if(c&&(c.saveData||/(^|-)2g$/.test(c.effectiveType||"")))return;
  const u=new URL(atlasHref(cle),location.href); if(u.protocol==="file:"||atlasMemePage(u))return;
  atlasPrecharges.add(cle); fetch(u.href.split("#")[0],{credentials:"same-origin",priority:"low"}).catch(()=>{});
 }catch(e){} }
/* Passage d'une page à globe à l'autre sans fondu au noir : la page qui part fournit window.atlasPhoto() → {src: image JPEG
   en URI de données, cam: {ll:[lon,lat], R, cx, cy} en pixels CSS} ; la suivante l'affiche dès son chargement (script de tête
   posé par tools/build_site.py, classe ak-photo du kit), part de cette caméra, puis efface la photo (atlasPhotoFin). Site seulement. */
function atlasCliche(L){ const W=innerWidth,H=innerHeight,k=Math.min(1,1280/W),c=document.createElement("canvas"); c.width=Math.round(W*k); c.height=Math.round(H*k);
 const x=c.getContext("2d"); x.fillStyle="#05070d"; x.fillRect(0,0,c.width,c.height);   // canvas plein écran à leur place (globe WebGL ou son repli 2D, calques ; pas les vignettes)
 for(const e of new Set(L)){ if(!e||!e.width) continue; const r=e.getBoundingClientRect(); if(r.width>=W*.5&&getComputedStyle(e).visibility!=="hidden") x.drawImage(e,r.left*k,r.top*k,r.width*k,r.height*k); }
 return c.toDataURL("image/jpeg",.82); }
function atlasPhotoPartir(u){ try{ if(/\/cartes\/|credits|mentions/.test(new URL(u,location.href).pathname)) return false;   /* page sans globe : elle garderait la photo à l'écran */ const f=window.ATLAS_SAME_TAB&&window.atlasPhoto&&window.atlasPhoto(); if(!f||!f.src) return false;
  sessionStorage.setItem("atlas-photo",JSON.stringify({src:f.src,cam:f.cam||null,t:Date.now(),to:new URL(u,location.href).pathname})); return true; }catch(e){ return false; } }
function atlasGo(cle,hash){
 if(!atlasPubliee(cle)){if(typeof akToast==="function")akToast(((ATLAS_PAGES.find(p=>p[0]===cle)||[])[1]||"Cette page")+" : "+ATLAS_AVENIR.toLowerCase()+".");return}
 const u=atlasHref(cle,hash);
 if(!window.ATLAS_SAME_TAB){window.open(u,"_blank","noopener");return}
 let memePage=false;try{memePage=atlasMemePage(u)}catch(e){}
 if(memePage){location.hash=u.split("#")[1]||"";return}
 if(atlasPhotoPartir(u)){location.href=u;return}   /* page avec un globe : pas de voile noir, la page suivante part de sa photo */
 /* une page peut mettre en scène le départ (accueil : plongée vers le continent) ; elle appelle partir() à la fin */
 let v=document.querySelector(".ak-veil");
 if(!v){v=document.createElement("div");v.className="ak-veil";document.body.appendChild(v);v.offsetWidth}
 v.classList.add("is-on");
 setTimeout(()=>{location.href=u},matchMedia("(prefers-reduced-motion:reduce)").matches?140:300);
}
function atlasLink(a){
 const k=a.getAttribute("data-atlas");if(!ATLAS_LINKS[k.replace(/^carte:/,"")])return;
 if(!atlasPubliee(k)){a.removeAttribute("href");a.removeAttribute("target");a.classList.add("is-avenir");a.setAttribute("aria-disabled","true");
  const st=a.querySelector(".ak-link__state");if(st)st.textContent=ATLAS_AVENIR;
  else if(!a.querySelector(".ak-avenir")&&a.classList.contains("ak-link")){const b=document.createElement("span");b.className="ak-link__state ak-avenir";b.textContent=ATLAS_AVENIR;a.appendChild(b)}
  return}
 a.href=atlasHref(k,a.getAttribute("data-atlas-hash")||"");
 if(window.ATLAS_SAME_TAB){a.removeAttribute("target")}else{a.target="_blank";a.rel="noopener"}
}
function atlasLinks(racine){(racine||document).querySelectorAll("a[data-atlas]").forEach(atlasLink)}
(function(){
 const lien=e=>e.target&&e.target.closest?e.target.closest("a[data-atlas]"):null;
 ["pointerover","focusin","touchstart","auxclick"].forEach(t=>document.addEventListener(t,e=>{const a=lien(e);if(!a)return;atlasLink(a);if(t==="pointerover"||t==="touchstart")atlasPrefetch(a.getAttribute("data-atlas"))},{capture:true,passive:true}));   // survol ou toucher : page préchargée
 document.addEventListener("click",e=>{const a=lien(e);if(!a)return;atlasLink(a);
  if(!atlasPubliee(a.getAttribute("data-atlas"))){e.preventDefault();e.stopPropagation();atlasGo(a.getAttribute("data-atlas"));return}
  if(window.ATLAS_SAME_TAB&&e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&!e.defaultPrevented){e.preventDefault();atlasGo(a.getAttribute("data-atlas"),a.getAttribute("data-atlas-hash")||"")}},true);
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>atlasLinks());else atlasLinks();
 window.addEventListener("pageshow",e=>{if(e.persisted){const v=document.querySelector(".ak-veil");if(v)v.classList.remove("is-on")}});
})();

/* ---- Menu de l'atlas ----
   atlasMenu({page:"asie", mount:element, label:"Asie", mapHash:()=>"annee=1453"})
   mapHash (facultatif) : paramètres ajoutés aux liens vers les AUTRES cartes (même année). Renvoie {el,open,close,toggle,refresh}. */
function atlasMenu(opt){
 opt=opt||{};const page=opt.page||"",nom=k=>(ATLAS_PAGES.find(p=>p[0]===k)||[])[1]||"";
 const estCarte=k=>ATLAS_PAGES.findIndex(p=>p[0]===k)>1;
 const el=document.createElement("div");el.className="ak-menu";
 const etiquette=opt.label!==undefined?opt.label:estCarte(page)?nom(page):"";
 const trait=(t,d)=>'<svg class="ak-ic" width="'+t+'" height="'+t+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>',COCHE=trait(14,"M5 12.5l4.5 4.5L19 7.5");
 el.innerHTML='<button type="button" class="ak-brand ak-glass" aria-haspopup="dialog" aria-expanded="false" aria-label="Menu de l\'atlas'+(etiquette?" — "+etiquette:"")+'">'
  +'<svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true"><circle cx="13" cy="13.5" r="8.2" stroke="currentColor" stroke-width="1.75"/><path d="M13 5.3c-3.6 2.7-3.6 13.7 0 16.4M4.8 13.5h16.4" stroke="currentColor" stroke-width="1.3" opacity=".5"/><circle cx="21" cy="5" r="2.3" fill="var(--ak-gold)"/></svg>'
  +'<span>Human Odyssey</span>'+(etiquette?"<small>"+etiquette+"</small>":"")
  +''+trait(16,"M6 9l6 6 6-6")+'</button>'
  +'<div class="ak-menu__scrim"></div><div class="ak-menu__panel ak-glass ak-glass--strong ak-scroll" role="dialog" aria-modal="true" aria-label="Menu de l\'atlas" tabindex="-1"></div>';
 const btn=el.firstChild,panel=el.lastChild;let ouvert=false;
 function item(p,tuile){
  const k=p[0],ici=k===page,vu=atlasProgress.seen(k),reprise=!ici&&atlasReprise(k);
  let h="";if(!ici){if(estCarte(k)&&estCarte(page)&&opt.mapHash){try{h=opt.mapHash(k)||""}catch(e){}}else if(typeof reprise==="string")h=reprise}
  const etat=!atlasPubliee(k)?ATLAS_AVENIR:ici?(tuile?"ici":"Vous êtes ici"):reprise&&!tuile?"Reprendre":vu?COCHE+(tuile?'<span class="ak-sr">déjà visitée</span>':"Vu"):"";
  return'<a class="ak-link'+(tuile?" ak-link--tile":"")+(vu&&!ici?" is-seen":"")+'" data-atlas="'+k+'"'+(h?' data-atlas-hash="'+String(h).replace(/"/g,"&quot;")+'"':"")+(ici?' aria-current="page"':"")+'>'
   +'<span class="ak-link__pic">'+atlasShape(k,tuile?64:52)+'</span><span class="ak-link__name">'+p[1]+'</span>'
   +(p[2]&&!tuile?'<span class="ak-link__text">'+p[2]+'</span>':"")+(etat?'<span class="ak-link__state">'+etat+'</span>':"")+'</a>';
 }
 function refresh(){
  // accueil : retour à l'écran de choix (film d'ouverture, film antique, continents) ; demande de l'utilisateur, 7 décembre 2026
  panel.innerHTML='<a class="ak-link ak-link--accueil" data-atlas="accueil" data-atlas-hash="explorer"><span class="ak-link__pic">'+(typeof akIcon==="function"?akIcon("accueil",26):"")+'</span><span class="ak-link__name">Accueil</span><span class="ak-link__text">Revenir au début : choisir un film ou un continent.</span></a>'
   +'<p class="ak-label">Films</p>'+ATLAS_PAGES.slice(0,2).map(p=>item(p,false)).join("")
   +'<p class="ak-label">'+(atlasPubliee("monde")?'Continents <span>sur le globe':'Cartes <span>'+(ATLAS_PAGES.slice(2).some(p=>atlasPubliee(p[0]))?'de l\'an 1000 à aujourd\'hui':'de l\'an 1000 à aujourd\'hui · '+ATLAS_AVENIR.toLowerCase()))+'</span></p><div class="ak-menu__grid">'+ATLAS_PAGES.slice(2).map(p=>item(p,true)).join("")+'</div>'
   +'<div class="ak-menu__pied"><a data-atlas="credits"'+(page==="credits"?' aria-current="page"':'')+'>Crédits et licences</a><a data-atlas="mentions"'+(page==="mentions"?' aria-current="page"':'')+'>Mentions légales</a>'
   +'<a href="https://github.com/wallideb/HumanOdyssey" target="_blank" rel="noopener">Code source</a>'
   +(atlasGuide.cle&&ATLAS_GUIDES[atlasGuide.cle]?'<a href="#" data-guide>Revoir le guide</a>':'')
   +(opt.ancienne&&ATLAS_LINKS[opt.ancienne]&&atlasPubliee("carte:"+opt.ancienne)?'<a data-atlas="carte:'+opt.ancienne+'" data-atlas-hash="annee=1000">Ancienne carte '+(nom(opt.ancienne)?"("+nom(opt.ancienne)+")":"")+'</a>':"")+'</div>';   // opt.ancienne : clé d'une carte gardée en réserve (vue monde)
  atlasLinks(panel);
 }
 const cibles=()=>[btn].concat([].slice.call(panel.querySelectorAll("a")));
 function open(){if(ouvert)return;ouvert=true;refresh();el.classList.add("is-open");btn.setAttribute("aria-expanded","true");
  const c=panel.querySelector("[aria-current]")||panel.querySelector("a");setTimeout(()=>{if(ouvert&&c)c.focus({preventScroll:true})},60)}
 function close(rendreFocus){if(!ouvert)return;ouvert=false;el.classList.remove("is-open");btn.setAttribute("aria-expanded","false");if(rendreFocus)btn.focus()}
 const toggle=()=>ouvert?close(true):open();
 btn.addEventListener("click",toggle);
 el.querySelector(".ak-menu__scrim").addEventListener("click",()=>close(false));
 document.addEventListener("pointerdown",e=>{if(ouvert&&!el.contains(e.target))close(false)});
 panel.addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;if(a.hasAttribute("aria-current")||a.hasAttribute("data-guide"))e.preventDefault();close(!a.hasAttribute("data-guide"));if(a.hasAttribute("data-guide"))atlasGuide(atlasGuide.cle,true)});
 el.addEventListener("keydown",e=>{
  if(!ouvert)return;const f=cibles(),i=f.indexOf(document.activeElement);let n=-1;
  if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close(true);return}
  if(e.key==="Tab")n=e.shiftKey?(i<=0?f.length-1:i-1):(i>=f.length-1?0:i+1);
  else if(e.key==="ArrowDown"||e.key==="ArrowRight")n=i>=f.length-1?1:i+1;
  else if(e.key==="ArrowUp"||e.key==="ArrowLeft")n=i<=1?f.length-1:i-1;
  else if(e.key==="Home")n=1;else if(e.key==="End")n=f.length-1;
  if(n>=0){e.preventDefault();f[n].focus()}
 });
 if(page)atlasProgress.visit(page);
 refresh();if(opt.mount)opt.mount.appendChild(el);
 return{el,open,close,toggle,refresh};
}

/* ---- Guide de la page : lancé une fois au premier passage (atlasGuide("accueil")), rejoué depuis le menu (atlasGuide(clé,true)).
   Une étape = {id, cible (sélecteur mis en lumière, facultatif), texte (sous-titre et texte dit), selon (variantes : [motif du libellé de la cible,
   id, texte])}. Voix : atlasGuide.sons = {id:[durée, fichier]}, posé par la construction de la page (guide() de voix/voix.py) ; elle mène la lecture
   par atlasVoix, sinon temps de lecture. Textes : ATLAS_GUIDES (une seule liste) ; après un changement, relancer voix/voix.py puis enregistrer.py guides. */
const ATLAS_GUIDES={
 accueil:[
  {id:"accueil-1",texte:"Bienvenue dans Human Odyssey, un atlas gratuit des histoires humaines, des premiers outils de pierre au monde actuel."},
  {id:"accueil-2",cible:"#bUn",texte:"Le film d'ouverture raconte, en une vingtaine d'étapes, comment notre espèce a peuplé la Terre. Le bouton « Commencer » le lance.",selon:[
   ["^Reprendre","accueil-2-reprise","Le film d'ouverture raconte, en une vingtaine d'étapes, comment notre espèce a peuplé la Terre. Le bouton « Reprendre » le continue là où vous l'aviez laissé."],
   ["exploration","accueil-2-choix","Le bouton « Choisir une exploration » mène au film du monde antique et aux six continents sur le globe."]]},
  {id:"accueil-3",cible:"#bDeux",texte:"Le bouton « Passer le film » mène directement au choix des explorations : le film du monde antique et les six continents sur le globe.",selon:[
   ["^Revoir","accueil-3-revoir","Le bouton « Revoir le film » relance le film d'ouverture : en une vingtaine d'étapes, comment notre espèce a peuplé la Terre."],
   ["^Depuis","accueil-3-debut","Le bouton « Depuis le début » relance le film au début. Juste en dessous, un autre bouton mène au choix des explorations : le film du monde antique et les six continents sur le globe."]]},
  {id:"accueil-4",cible:".ak-brand",texte:"Le menu, en haut à gauche, mène partout : les films, les continents, les crédits et les mentions légales."},
  {id:"accueil-5",texte:"La planète se manipule à tout moment : faites-la glisser, zoomez à la molette ou en pinçant, le film continue. Un point sur le globe s'ouvre en image. Bonne exploration !"}],
 monde:[
  {id:"monde-1",cible:".f-ask",texte:"Chaque continent se découvre en deux temps : un résumé commenté avant l'an 1000, puis l'exploration libre, de l'an 1000 à nos jours."},
  {id:"monde-2",cible:".f-tools",texte:"La barre d'outils : réglages, une période sur plusieurs continents, plein écran, aide, crédits et signalement d'une erreur. Pendant le résumé s'y ajoute la liste des scènes ; en exploration libre, la recherche."},
  {id:"monde-3",texte:"Sur le globe, cliquez un État pour ouvrir sa fiche. Faites glisser pour tourner, zoomez à la molette ou en pinçant : le film continue."},
  {id:"monde-choix",texte:"Dans les sous-titres, les mots dorés mènent au lieu cité. En fin de scène, à vous de choisir : laisser le récit continuer, ou voir ce qui se passe au même moment sur un autre continent."},
  {id:"monde-4",texte:"En bas, la frise déplace dans le temps. En exploration libre, chaque événement s'ouvre en carton, et la voix le raconte ; le bouton « Enchaîner » les fait défiler sans s'arrêter."},
  {id:"monde-5",texte:"Les visites guidées suivent un thème, étape par étape. Ce guide se rejoue depuis le menu, en haut à gauche."}],
 antiquite:[
  {id:"antiquite-1",texte:"Ce film parcourt le monde antique, de l'écriture à 476 : une vue d'ensemble, moins détaillée que les continents."},
  {id:"antiquite-2",cible:".f-tools",texte:"La barre d'outils : plein écran, aide, crédits et signalement d'une erreur. Pendant le film s'y ajoute la liste des chapitres."},
  {id:"antiquite-3",texte:"Pendant la lecture, la barre du bas met en pause, change de plan ou de vitesse, et active ou coupe la voix, les sous-titres et le son."},
  {id:"antiquite-choix",texte:"Dans les sous-titres, les mots dorés mènent au lieu cité. En fin de scène, vous pouvez suivre un fil, la Chine par exemple, puis reprendre le film là où vous l'aviez laissé."},
  {id:"antiquite-4",texte:"Faites glisser ou zoomez sur le globe sans arrêter le film ; le bouton « Revenir au film » recadre la vue. Ce guide se rejoue depuis le menu."}]};
/* Voix des films (textes et sons : voix/) : un seul lecteur, pour l'accueil et le moteur des films. La page demande à chaque image le pas à
   faire (atlasVoix.pas) : quand le son joue, c'est lui qui mène l'horloge, sinon le film avance seul (son absent, coupé ou refusé).
   Un seul élément audio, débloqué par le premier geste (iOS). Publiée selon publication.json (clé « voix »). */
/* Sons sur téléphone : un navigateur mobile ne laisse jouer un élément audio que si play() a été appelé une première fois pendant un vrai geste,
   élément par élément (le doigt qui se lève, pas celui qui se pose). atlasAudio(adresse) crée un élément et le débloque au premier geste avec un
   silence ; tant que ce n'est pas fait, chaque geste réessaie. a._b : déblocage en cours (quelques millisecondes), ne pas y toucher. */
const atlasAudio=(()=>{ const L=new Set(); let sil=""; const silence=()=>{ if(sil) return sil; const n=800,b=new Uint8Array(44+n),t=(i,s)=>{ for(let k=0;k<s.length;k++) b[i+k]=s.charCodeAt(k); },d=new DataView(b.buffer);
  t(0,"RIFF"); d.setUint32(4,36+n,true); t(8,"WAVEfmt "); d.setUint32(16,16,true); d.setUint16(20,1,true); d.setUint16(22,1,true); d.setUint32(24,8000,true); d.setUint32(28,8000,true); d.setUint16(32,1,true); d.setUint16(34,8,true); t(36,"data"); d.setUint32(40,n,true); b.fill(128,44);
  return sil=URL.createObjectURL(new Blob([b],{type:"audio/wav"})); };
 const geste=()=>{ for(const a of L) if(!a._ok&&!a._b&&a.paused){ a._b=1; a.src=silence(); const fin=ok=>{ a._ok=ok; a.pause(); if(a._u) a.src=a._u; else a.removeAttribute("src"); a._b=0; }; let p; try{ p=a.play(); }catch(e){} p&&p.then?p.then(()=>fin(true),()=>fin(false)):fin(true); } };
 for(const e of ["pointerdown","pointerup","touchend","click","keydown"]) document.addEventListener(e,geste,true);
 return u=>{ const a=new Audio(); a._u=u||""; if(u) a.src=u; L.add(a); return a; }; })();
/* iPhone et iPad : le volume d'un son ne se règle pas par programme ; on y joue une musique déjà baissée (fichier « -bas ») */
const atlasVolumeFixe=(()=>{ try{ const a=new Audio(); a.volume=.5; return a.volume!==.5; }catch(e){ return false; } })();
const atlasMusique=u=>atlasVolumeFixe?u.replace(/\.mp3$/,"-bas.mp3"):u;
const atlasVoix=(()=>{ let a=null,src="",att=0,refus=false,mort="",g=1,fin=-1,averti=false;
 const dispo=()=>atlasPubliee("voix"), on=()=>dispo()&&atlasProgress.get("voix")!==false;
 const init=()=>{ if(!a){ a=atlasAudio(); a.preload="auto"; a.addEventListener("error",()=>{ if(src&&a.getAttribute("src")===src) mort=src; }); } return a; };
 const stop=()=>{ if(a&&!a.paused&&!a._b) a.pause(); }, joue=()=>!!a&&!a.paused&&!a.ended&&!a._b;
 if(dispo()) init();   // créé d'emblée : le premier geste, quel qu'il soit, le débloque
 for(const e of ["pointerup","touchend","click","keydown"]) document.addEventListener(e,()=>{ refus=false; },true);
 document.addEventListener("visibilitychange",()=>{ if(document.hidden) stop(); });
 /* url : son de la scène ; r : instant voulu dans ce son (s) ; d : sa durée ; dt : pas prévu (s, vitesse v comprise) → pas à faire */
 function pas(url,r,d,dt,v){ const p=pas0(url,r,d,dt,v); fin=r+p; return p; }
 function pas0(url,r,d,dt,v){ if(r<0||r>=d||refus||mort===url){ if(r<0||r>=d) stop(); return dt; }
  if(init()._b) return 0; if(src!==url||a.getAttribute("src")!==url){ src=url; att=0; a.src=url; } if(a.playbackRate!==v) a.playbackRate=v;
  if(a.paused&&(!a.ended||r<d-.5)){ if(Math.abs(a.currentTime-r)>.2) a.currentTime=r; const p=a.play(); if(p&&p.catch) p.catch(e=>{ if(e&&e.name==="NotAllowedError"&&!a._b){ refus=true; if(!averti&&!atlasGuide.actif()){ averti=true; akToast("Touchez l'écran pour entendre la voix.",5000,"son"); } } }); }
  if(a.readyState<3){ att+=dt/v; return att<4?0:dt; }   // son en chargement : le film attend, quatre secondes au plus
  const e=a.currentTime-r; if(a.ended) return dt; if(Math.abs(r-fin)>.05&&Math.abs(e)>.2){ a.currentTime=r; return 0; }   // le visiteur a sauté : le son le suit
  return Math.max(0,Math.abs(e)>.6?e:dt+(e-dt)*.25); }   // sinon le film suit le son, même si l'appareil affiche peu d'images
 /* pendant le guide de la page, le lecteur est à lui : le film attend (pas nul), et les pages, qui appellent stop() à chaque image en pause, ne le coupent pas */
 return {dispo,on,joue,pas:(...x)=>atlasGuide.actif()?0:pas(...x),stop:()=>{ if(!atlasGuide.actif()) stop(); },guide:{pas,stop,refus:()=>refus},basculer:()=>{ const v=!on(); atlasProgress.set("voix",v?null:false); if(!v) stop(); return v; },
  prevoir:u=>{ if(u&&u!==src&&/^http/.test(location.protocol)) fetch(u).catch(()=>{}); },
musique:dt=>g+=((joue()?.25:1)-g)*Math.min(1,dt*3)}; })();   // volume de la musique : baissé pendant la voix (dt en secondes)
const atlasGuide=(()=>{ let G=null,L=null,i=0,cle="",t=0,t0=0,dur=0,arret=false,son=null,muet=false,change=false,attend=false,raf=0,avant=null;   // t, dur : secondes ; son : [durée, fichier] de l'étape ; attend : le navigateur exige un geste avant tout son
 const $g=s=>G.querySelector(s), ic=(n,t)=>typeof akIcon==="function"?akIcon(n,t||18):"";
 function monte(){ G=document.createElement("div"); G.className="ak-guide ak-scene";   /* ak-scene : thème sombre du kit, comme les films */ G.hidden=true;
  G.innerHTML='<div class="ak-guide__spot is-plein"></div><div class="ak-guide__bar ak-glass ak-glass--strong" role="dialog" aria-label="Guide de la page"><div class="ak-guide__tete"><p class="ak-guide__n"></p><button type="button" data-g="voix"></button></div><p class="ak-guide__t" aria-live="polite"></p><div class="ak-guide__prog"><i></i></div><div class="ak-guide__nav"><button type="button" class="ak-btn ak-btn--ghost" data-g="passer">Passer le guide</button><span></span><button type="button" class="ak-btn ak-btn--icon" data-g="prec" aria-label="Étape précédente">'+ic("precedent")+'</button><button type="button" class="ak-btn ak-btn--icon" data-g="pause" aria-label="Pause">'+ic("pause")+'</button><button type="button" class="ak-btn ak-btn--pri" data-g="suiv">Suivant</button></div></div>';
  document.body.appendChild(G);
  G.addEventListener("click",e=>{ const b=e.target.closest("[data-g]"); if(!b) return; const g=b.dataset.g; if(g==="passer") fin(); else if(g==="prec") va(i-1); else if(g==="suiv") va(i+1); else if(g==="voix") voixG(); else pauseG(!arret); });
  G.addEventListener("keydown",e=>{ e.stopPropagation(); if(e.key==="Escape") fin(); else if(e.key==="ArrowRight") va(i+1); else if(e.key==="ArrowLeft") va(i-1); });
  addEventListener("resize",()=>{ if(L) vise(); });
  document.addEventListener("pointerdown",e=>{ if(L&&!G.contains(e.target)&&!(attend&&!e.target.closest("button,a,input"))) fin(); },true);   /* premier toucher sur le fond quand la voix attend un geste : il la lance */
  document.addEventListener("pointerup",e=>{ if(L&&attend&&!G.contains(e.target)){ attend=false; t=0; } }); }   /* le visiteur agit ailleurs (panneau, lecture) : le guide se retire */
 function vise(){ const sp=$g(".ak-guide__spot"), c=L[i].cible&&document.querySelector(L[i].cible), r=c&&c.getClientRects().length?c.getBoundingClientRect():null;
  sp.classList.toggle("is-plein",!r||!r.width); if(r&&r.width){ const m=6, x=Math.max(2,r.left-m), y=Math.max(2,r.top-m); Object.assign(sp.style,{left:x+"px",top:y+"px",width:Math.min(innerWidth-2,r.right+m)-x+"px",height:Math.min(innerHeight-2,r.bottom+m)-y+"px"}); /* anneau gardé dans l'écran */ } }
 function pauseG(on){ arret=on; const b=$g('[data-g="pause"]'); b.innerHTML=ic(on?"lecture":"pause"); b.setAttribute("aria-label",on?"Reprendre":"Pause"); if(on) atlasVoix.guide.stop(); }
 const parle=()=>son&&!muet;
 function voixG(){ if(attend) attend=false; else { muet=!muet; if(atlasVoix.on()===muet){ atlasVoix.basculer(); change=!change; } if(muet) atlasVoix.guide.stop(); } if(!muet){ t=0; pauseG(false); } majVoix(); }
 function majVoix(){ const b=$g('[data-g="voix"]'), n=attend?"Écouter le guide":muet?"Activer la voix":"Couper la voix"; b.hidden=!son; if(b.dataset.n===n) return; b.dataset.n=n;
  b.className="ak-btn "+(attend?"is-attente":"ak-btn--icon ak-btn--ghost"); b.innerHTML=ic(muet?"son-coupe":"son")+(attend?"<span>Écouter</span>":""); b.setAttribute("aria-label",n); }
 function va(n){ if(n<0) return; if(n>=L.length) return fin(); i=n; const E=L[i], c=E.cible&&document.querySelector(E.cible), S=lance.sons||{}, V=c&&(E.selon||[]).find(v=>new RegExp(v[0]).test(c.textContent.trim())), T=V?V[2]:E.texte;   /* variante : le texte suit le libellé affiché par la cible (boutons de l'accueil selon que le film a été vu) */
  $g(".ak-guide__n").textContent="Guide · "+(i+1)+" / "+L.length; $g(".ak-guide__t").textContent=T.replace(/« /g,"«\u00a0").replace(/ (?=[»:;!?])/g,"\u00a0");
  $g('[data-g="suiv"]').textContent=i===L.length-1?"Terminer":"Suivant"; $g('[data-g="prec"]').disabled=i===0; vise();
  atlasVoix.guide.stop(); son=atlasVoix.dispo()&&S[V?V[1]:E.id]||null; attend=!!son&&!muet&&atlasVoix.guide.refus(); t=0; dur=Math.min(14,Math.max(4.5,2+T.split(/\s+/).length/2.8)); majVoix();   // temps de lecture ; la voix le remplace
  if(parle()&&L[i+1]&&S[L[i+1].id]) atlasVoix.prevoir("voix/"+S[L[i+1].id][1]); }
 function tic(n){ raf=requestAnimationFrame(tic); if(!L) return; const dt=Math.min(.1,Math.max(0,(n-t0)/1000)), d=parle()?son[0]+.9:dur; t0=n;
  if(!arret){ t+=parle()&&!attend?atlasVoix.guide.pas("voix/"+son[1],t-.3,son[0],dt,1):dt; if(parle()&&!attend&&atlasVoix.guide.refus()) attend=true; if(t>=d) return va(i+1); }
  majVoix(); $g(".ak-guide__prog i").style.width=Math.min(100,t/d*100)+"%"; }
 function fin(){ if(!L) return; atlasProgress.set("guide."+cle,1); L=null; atlasVoix.guide.stop(); cancelAnimationFrame(raf); if(G.contains(document.activeElement)&&avant&&avant.isConnected) avant.focus({preventScroll:true}); avant=null; G.hidden=true; if(change){ change=false; document.dispatchEvent(new Event("atlas-voix")); } }   /* voix activée ou coupée pendant le guide : la page se met d'accord */
 function lance(k,force){ const E=ATLAS_GUIDES[k]; lance.cle=k; if(!E||L||(!force&&atlasProgress.get("guide."+k))) return false; if(!G) monte(); avant=document.activeElement; cle=k; L=E; muet=!atlasVoix.on()||!!(lance.muet&&lance.muet()); G.hidden=false; pauseG(false); va(0); t0=performance.now(); raf=requestAnimationFrame(tic);
  setTimeout(()=>{ const b=$g('[data-g="suiv"]'); if(b&&L) b.focus({preventScroll:true}); },60); return true; }
 lance.actif=()=>!!L; lance.stop=()=>fin();
 return lance; })();

/* ---- Petits comportements partagés ---- */
/* Message bref en bas de l'écran : akToast("Lien copié"[, durée, icône]) */
function akToast(texte,duree,icone){
 let t=akToast.el;
 if(!t){t=akToast.el=document.createElement("div");t.className="ak-toast";t.setAttribute("role","status");document.body.appendChild(t);t.offsetWidth}
 t.innerHTML=(typeof akIcon==="function"?akIcon(icone||"coche",18):"")+"<span></span>";t.lastChild.textContent=texte;
 t.classList.add("is-on");clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove("is-on"),duree||2400);return t;
}
/* Bascule segmentée : <div class="ak-seg" role="radiogroup"><button role="radio" aria-checked="true" data-value="essentiel">…
   akSeg(el,valeur=>{…}) gère clic, flèches et aria-checked ; renvoie {set(valeur)}. */
function akSeg(el,surChangement){
 const b=[].slice.call(el.querySelectorAll('[role="radio"]'));
 function set(v,prevenir){b.forEach(x=>{const on=x.dataset.value===v;x.setAttribute("aria-checked",on?"true":"false");x.tabIndex=on?0:-1});if(prevenir&&surChangement)surChangement(v)}
 b.forEach((x,i)=>{x.type="button";x.tabIndex=x.getAttribute("aria-checked")==="true"?0:-1;
  x.addEventListener("click",()=>{if(x.getAttribute("aria-checked")!=="true")set(x.dataset.value,true)});
  x.addEventListener("keydown",e=>{const d=e.key==="ArrowRight"||e.key==="ArrowDown"?1:e.key==="ArrowLeft"||e.key==="ArrowUp"?-1:0;
   if(d){e.preventDefault();const n=b[(i+d+b.length)%b.length];n.focus();set(n.dataset.value,true)}})});
 return{set:v=>set(v,false)};
}
/* Interface qui s'efface : après `delai` ms sans geste, pose .ak-idle sur `el` (les .ak-autohide se replient).
   Renvoie {on(),off()} : n'activer que pendant une lecture. Menu ouvert, ou pointeur sur un élément [data-ak-garde] : rien ne s'efface. */
function akIdle(el,delai){
 let t=0,actif=false;const ms=delai||3000;
 function reveil(){el.classList.remove("ak-idle");clearTimeout(t);if(actif)t=setTimeout(()=>{if(!el.querySelector(":focus-visible,.ak-menu.is-open,[data-ak-garde]:hover"))el.classList.add("ak-idle")},ms)}
 /* commandes masquées : le toucher qui les fait revenir ne doit pas aussi actionner le bouton qui apparaît sous le doigt */
 let reveilT=-1e9;el.addEventListener("pointerdown",e=>{reveilT=e.pointerType==="touch"&&el.classList.contains("ak-idle")?performance.now():-1e9},true);
 el.addEventListener("click",e=>{if(performance.now()-reveilT<900&&e.target.closest(".ak-autohide")){e.preventDefault();e.stopPropagation()}reveilT=-1e9},true);
 ["pointermove","pointerdown","keydown","wheel","touchstart"].forEach(x=>el.addEventListener(x,reveil,{passive:true}));
 return{on(){actif=true;reveil()},off(){actif=false;reveil()}};
}

/* Signaler une erreur — fenêtre commune aux huit pages (décisions du 1er décembre 2026).
   Tout élément [data-sig] ouvre la fenêtre ; la page décrit l'objet visé en définissant
   window.atlasSignalCtx = quoi => ({page, objet, lien?}) (renvoyer null pour ne rien ouvrir ; la page y met aussi sa pause).
   « Envoyer » ouvre ATLAS_SIGNAL.url (jetons {carte} {objet} {lien} {message} {contact} {texte}) ; « Copier » reste toujours proposé.
   ATLAS_SIGNAL.contact === false retire le champ de contact (tickets publics) ; ATLAS_SIGNAL.note remplace la note par défaut. */
const atlasSignaler=(()=>{ let M=null,q,ctx=null,retour=null,CT=true;
 const SIG=()=>(typeof ATLAS_SIGNAL!=="undefined"&&ATLAS_SIGNAL)||{};
 const texte=()=>["Signalement — Human Odyssey","Page : "+ctx.page,"Objet : "+ctx.objet,"Lien : "+ctx.lien,"","Message : "+q("sigmsg").value.trim()]
  .concat(CT?["Contact : "+(q("sigct").value.trim()||"non indiqué")]:[]).join("\n");
 const maj=()=>{ const S=SIG(); if(!ctx||!S.url) return; const v={carte:ctx.page,objet:ctx.objet,lien:ctx.lien,message:q("sigmsg").value.trim(),contact:CT?q("sigct").value.trim():"",texte:texte()};
  q("sigok").href=S.url.replace(/\{(\w+)\}/g,(m,k)=>encodeURIComponent(v[k]==null?"":v[k])); };
 const ferme=()=>{ M.hidden=true; if(retour&&document.contains(retour)) retour.focus(); retour=null; };
 function monte(){ CT=SIG().contact!==false; M=document.createElement("div"); M.className="ak-sig"; M.id="sigmodal"; M.hidden=true;
  M.innerHTML='<div class="ak-sig__box sigbox" role="dialog" aria-modal="true" aria-labelledby="sigt"><div class="ak-sig__head"><h2 id="sigt">Signaler une erreur</h2><button type="button" class="ak-btn" id="sigx">Fermer</button></div>'
   +'<p class="sigobj" id="sigobj"></p><label for="sigmsg">Ce qui vous semble faux ou manquant, avec votre source si possible</label><textarea id="sigmsg" rows="5"></textarea>'
   +(CT?'<label for="sigct">Votre contact, si vous souhaitez une réponse (facultatif)</label><input id="sigct" type="text" autocomplete="email">':'')
   +'<div class="sigacts"><a class="ak-btn ak-btn--pri" id="sigok" target="_blank" rel="noopener">Envoyer</a><button type="button" class="ak-btn" id="sigcp">Copier le signalement</button><span id="sigst" role="status"></span></div>'
   +'<p class="signote" id="signote"></p></div>';
  document.body.appendChild(M); q=i=>M.querySelector("#"+i);
  q("sigx").onclick=ferme; M.addEventListener("click",e=>{ if(e.target===M) ferme(); });
  M.addEventListener("keydown",e=>{ e.stopPropagation(); if(e.key==="Escape") ferme();
   else if(e.key==="Tab"){ const f=[...M.querySelectorAll("button,textarea,input,a[href]")].filter(x=>!x.disabled&&x.offsetParent), i=f.indexOf(document.activeElement), n=e.shiftKey?(i<=0?f.length-1:i-1):(i>=f.length-1?0:i+1); if(f.length){ e.preventDefault(); f[n].focus(); } } });   // le focus reste dans la fenêtre (aria-modal)
  M.addEventListener("keyup",e=>e.stopPropagation());
  q("sigmsg").addEventListener("input",maj); if(CT) q("sigct").addEventListener("input",maj);
  q("sigcp").onclick=()=>{ const t=texte(), st=q("sigst"), ok=()=>{ st.textContent="Signalement copié."; }, repli=()=>{ const ta=document.createElement("textarea"); ta.value=t; ta.style.cssText="position:fixed;opacity:0"; M.appendChild(ta); ta.select(); let r=false; try{ r=document.execCommand("copy"); }catch(e){} ta.remove(); st.textContent=r?"Signalement copié.":"Copie impossible ici : sélectionnez le texte à la main."; };
   try{ navigator.clipboard.writeText(t).then(ok,repli); }catch(e){ repli(); } }; }
 /* la fenêtre prend les couleurs de l'endroit d'où elle est ouverte (scène sombre de l'accueil et du film, thème choisi sur les cartes) */
 const TOK=["--ak-panel","--ak-ink","--ak-muted","--ak-line","--ak-pri","--ak-pri-2","--ak-on-pri","--ak-chip","--ak-hover","--ak-glass","--ak-glass-2","--ak-shadow","--ak-gold","--ak-gold-ink"];
 const teinte=el=>{ const cs=getComputedStyle(el&&el.isConnected?el:document.body); TOK.forEach(t=>{ const v=cs.getPropertyValue(t); if(v) M.style.setProperty(t,v.trim()); else M.style.removeProperty(t); });
  M.style.colorScheme=cs.colorScheme||""; };
 function ouvre(c,btn){ if(!M) monte(); teinte(btn); const S=SIG(); ctx={page:c.page||document.title,objet:c.objet||"",lien:c.lien||location.href};
  q("sigobj").textContent=ctx.page+" · "+ctx.objet; q("sigmsg").value=""; q("sigst").textContent=""; q("sigok").hidden=!S.url;
  q("signote").textContent=S.url&&S.note?S.note:S.url?"« Envoyer » ouvre le message prêt à partir dans un nouvel onglet ; rien n'est transmis tant que vous ne l'avez pas validé là-bas.":"L'adresse de réception des signalements n'est pas encore réglée : copiez le signalement et transmettez-le à l'auteur de l'atlas.";
  retour=btn; M.hidden=false; maj(); q("sigmsg").focus(); }
 document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-sig]"); if(!b) return; e.preventDefault(); e.stopPropagation();
  const c=typeof window.atlasSignalCtx==="function"?window.atlasSignalCtx(b.dataset.sig,b):null; if(c) ouvre(c,b); },true);
 return ouvre; })();

/* Nombres : pas de retour à la ligne entre les groupes de chiffres (« 315 000 ans » ne doit pas devenir « 315 / 000 ans »).
   atlasInsecables(["#panel", …]) remplace, dans ces zones de texte et à chaque changement de leur contenu, l'espace entre
   groupes de trois chiffres, et autour de « av. »/« apr. » devant « J.-C. », par une espace insécable. Zones de texte seulement : la carte (SVG) n'est pas surveillée. */
function atlasInsecables(selecteurs){
 const T=/\d \d{3}(?!\d)| (av|apr)\. J\.-C\./, G=/(\d) (?=\d{3}(?!\d))/g, J=/ (av\.|apr\.) J\.-C\./g;
 const fix=n=>{ if(n.nodeType===3){ if(T.test(n.data)) n.data=n.data.replace(G,"$1\u00a0").replace(J,"\u00a0$1\u00a0J.-C."); return; }
  if(n.nodeType===1&&!/^(SCRIPT|STYLE|TEXTAREA|INPUT|svg)$/i.test(n.tagName)) n.childNodes.forEach(fix); };
 const obs=new MutationObserver(ms=>{ for(const m of ms){ if(m.type==="characterData") fix(m.target); else m.addedNodes.forEach(fix); } });
 const monte=()=>[].concat(selecteurs).forEach(s=>document.querySelectorAll(s).forEach(z=>{ fix(z); obs.observe(z,{childList:true,subtree:true,characterData:true}); }));
 if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",monte); else monte();
 return obs; }
