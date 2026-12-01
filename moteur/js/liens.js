/* ===== Liens entre les pages de l'atlas (SPEC §3) =====
   Tout vient du kit commun (refonte/ui/atlas-menu.js, recopié avant le moteur) : ATLAS_LINKS (seule occurrence des huit URL),
   atlasHref(), atlasGo(), atlasMenu(), atlasProgress. Liens internes : <a data-atlas="cle" data-atlas-hash="…"> (href, target, rel posés par le kit). */
function atlasA(k,txt,hash,cls){ return `<a data-atlas="${k}"${hash?` data-atlas-hash="${hash}"`:""}${cls?` class="${cls}"`:""} href="${atlasHref(k,hash)}" target="_blank" rel="noopener">${txt}</a>`; }
const ATM=atlasMenu({page:CARTE.cle,mapHash:()=>"annee="+year+"&mode="+MODE});
$("header.top").prepend(ATM.el);
{ const b=ATM.el.querySelector(".ak-brand"), p=ATM.el.querySelector(".ak-menu__panel"); b.id="atlasb"; p.id="atlasmenu"; b.setAttribute("aria-controls","atlasmenu"); }
