/* ===== Images des événements et des fiches (SPEC §5) =====
   IMG (fichier x_images.js des données) : { "1206|Titre exact": {src, page, credit, lic, alt}, "fiche:<id>": {…} }.
   Bloc image : chargement paresseux, crédit et licence affichés avec lien vers la page du fichier ; si l'image ne charge pas, le bloc disparaît. */
const IMGS=typeof IMG!=="undefined"&&IMG&&typeof IMG==="object"?IMG:{};
/* libellés venus de Commons en anglais : seuls « domaine public » et « auteur inconnu » sont traduits, le reste du crédit est laissé tel quel */
function imgFR(t,cr){ t=String(t||"").trim(); if(cr) return /^(unknown( author)?( or not provided)?|anonymous)\.?$/i.test(t)?"Auteur inconnu":t; return /^public domain$/i.test(t)?"Domaine public":t; }
function imgHTML(key,cls){ const m=IMGS[key]; if(!m||!m.src) return ""; const a=escA, pg=m.page||m.src;
 return `<figure class="aimg ${cls||""}" data-img="${a(key)}"><a class="aimgl" href="${a(pg)}" target="_blank" rel="noopener" title="Ouvrir la page de l'image (auteur, licence)"><img src="${a(m.src)}" alt="${a(m.alt||"")}" loading="lazy" decoding="async"></a><figcaption>${[imgFR(m.credit,1),imgFR(m.lic)].filter(Boolean).map(esc).join(" · ")}${m.page?` · <a href="${a(m.page)}" target="_blank" rel="noopener">Wikimedia Commons</a>`:""}</figcaption></figure>`; }
/* crédit en une ligne au bas du carton : sur téléphone l'image est une vignette, trop étroite pour porter sa légende */
function imgCredit(key){ const m=IMGS[key]; if(!m||!m.src) return ""; const t=[imgFR(m.credit,1),imgFR(m.lic)].filter(Boolean).map(esc).join(" · ");
 return `<p class="imgcr">Image : ${t}${m.page?` · <a href="${escA(m.page)}" target="_blank" rel="noopener">Wikimedia Commons</a>`:""}</p>`; }
function imgWire(root,after){ root.querySelectorAll("figure.aimg img").forEach(im=>{ const fg=im.closest("figure");
 const ko=()=>{ fg.remove(); if(after) after(); }, ok=()=>{ fg.classList.add("ok"); if(after) after(); };
 if(im.complete){ if(im.naturalWidth) ok(); else if(im.currentSrc||im.src) { im.addEventListener("error",ko,{once:true}); im.addEventListener("load",ok,{once:true}); } }
 else { im.addEventListener("error",ko,{once:true}); im.addEventListener("load",ok,{once:true}); } }); }
