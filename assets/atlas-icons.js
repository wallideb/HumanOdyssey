/* Atlas des histoires humaines — icônes (grille 24, trait 1,75, extrémités rondes).
   akIcon("nom"[, taille]) renvoie une chaîne SVG ; la couleur suit `currentColor`. */
const AK_ICONS={
"menu":'<path d="M4 7h16M4 12h16M4 17h10"/>',
"accueil":'<path d="M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5.5h4V20"/>',
"film":'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7.5 5v14M16.5 5v14M3 9.7h4.5M3 14.3h4.5M16.5 9.7H21M16.5 14.3H21"/>',
"globe":'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a13 13 0 0 1 0 18 13 13 0 0 1 0-18"/>',
"carte":'<path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5zM9 4v13.5M15 6.5V20"/>',
"lecture":'<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
"pause":'<path d="M8.5 6v12M15.5 6v12" stroke-width="3"/>',
"precedent":'<path d="M6.5 6v12M18 6.5v11L9.5 12z"/>',
"suivant":'<path d="M17.5 6v12M6 6.5v11l8.5-5.5z"/>',
"fin":'<path d="M19.5 6v12M3.5 7v10l7-5zM11 7v10l7-5z"/>',
"vitesse":'<path d="M5 17a8.5 8.5 0 1 1 14 0M12 13.5l4-5"/><circle cx="12" cy="13.5" r="1.2"/>',
"recherche":'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
"calques":'<path d="M12 4l9 4.5-9 4.5-9-4.5zM3.5 12.5l8.5 4.2 8.5-4.2M3.5 16.3l8.5 4.2 8.5-4.2"/>',
"langues":'<path d="M4 5.5h16V16h-8.5L7 20v-4H4zM8 9.3h8M8 12.5h5"/>',
"deux-mondes":'<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/>',
"visite":'<circle cx="12" cy="12" r="9"/><path d="M15.7 8.3l-2.2 5.2-5.2 2.2 2.2-5.2z"/>',
"essentiel":'<path d="M5 9h14M5 15h8"/>',
"complet":'<path d="M5 6h14M5 10h14M5 14h14M5 18h8"/>',
"image":'<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17.5l5-4.5 3.5 3 3-2.5 5 4"/>',
"source":'<path d="M12 6.5c-2-1.3-4.7-1.7-8-1.5v13c3.3-.2 6 .2 8 1.5 2-1.3 4.7-1.7 8-1.5V5c-3.3-.2-6 .2-8 1.5zM12 6.5v13"/>',
"lien":'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
"partager":'<path d="M12 15V4M8 7.5l4-4 4 4M7 11H5v9h14v-9h-2"/>',
"copier":'<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6A1.5 1.5 0 0 0 14 4.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
"externe":'<path d="M13.5 4.5h6v6M19.5 4.5L11 13M17 14.5v5H4.5V7h5"/>',
"fermer":'<path d="M6 6l12 12M18 6L6 18"/>',
"coche":'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
"plein-ecran":'<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
"reduire":'<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>',
"son":'<path d="M4 10v4h3.5l4.5 4V6l-4.5 4zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
"son-coupe":'<path d="M4 10v4h3.5l4.5 4V6l-4.5 4zM16 9.5l5 5M21 9.5l-5 5"/>',
"plus":'<path d="M12 5v14M5 12h14"/>',
"moins":'<path d="M5 12h14"/>',
"recadrer":'<circle cx="12" cy="12" r="3.5"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/>',
"info":'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
"aide":'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.7 2.2c-.8.5-1.2 1-1.2 1.8M12 17v.01"/>',
"chevron-haut":'<path d="M6 15l6-6 6 6"/>',
"chevron-bas":'<path d="M6 9l6 6 6-6"/>',
"chevron-gauche":'<path d="M15 6l-6 6 6 6"/>',
"chevron-droite":'<path d="M9 6l6 6-6 6"/>',
"fleche-suite":'<path d="M4 12h15M13 6l6 6-6 6"/>',
"lieu":'<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
"drapeau":'<path d="M6 21V4M6 5h11.5l-2.5 4 2.5 4H6"/>',
"reprise":'<path d="M4.5 12a7.5 7.5 0 1 0 2.3-5.4M4.5 4v4h4M10.5 9.5v5l4-2.5z"/>',
"mouvements":'<path d="M4 18c1.5-7 6.5-10.5 14-10M14.5 4l4 4-4.5 3.5"/>',
"pays":'<path d="M5 6.5l7-2.5 7 3v9l-6 4-8-3z" stroke-dasharray="2.6 2.8"/>',
"avant":'<path d="M7 4h10M7 20h10M8.5 4v3c0 2.5 3.5 3.2 3.5 5s-3.5 2.5-3.5 5v3M15.5 4v3c0 2.5-3.5 3.2-3.5 5s3.5 2.5 3.5 5v3"/>',
"etiquette":'<path d="M4.5 4.5H12l8 8-7.5 7.5-8-8z"/><circle cx="8.7" cy="8.7" r="1.2"/>',
"riviere":'<path d="M3 9c3-3 6 3 9 0s6 3 9 0M3 15c3-3 6 3 9 0s6 3 9 0"/>',
"ressource":'<path d="M7 4.5h10l4 5.5-9 10L3 10zM3 10h18M9.5 10l2.5 10 2.5-10"/>',
"reglages":'<path d="M4 7h9.5M18.5 7H20M4 17h1.5M10.5 17H20"/><circle cx="16" cy="7" r="2.3"/><circle cx="8" cy="17" r="2.3"/>',
"theme":'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor"/>',
"temps":'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>'
};
function akIcon(nom,taille){
 const k=String(nom).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[\s_]+/g,"-");
 const s=taille||20;
 return '<svg class="ak-ic" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(AK_ICONS[k]||AK_ICONS.info)+'</svg>';
}
/* Remplit tout élément portant data-ak-icon="nom" (pratique dans du balisage statique). */
function akIcons(racine){
 (racine||document).querySelectorAll("[data-ak-icon]").forEach(e=>{if(!e.firstChild)e.innerHTML=akIcon(e.dataset.akIcon,+e.dataset.akSize||0)});
}
