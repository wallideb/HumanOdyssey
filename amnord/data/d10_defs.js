// Définitions communes : rôles des lieux, produits, religions et notes « aujourd'hui » (Amérique du Nord)
// PROD : [libellé, émoji, expression de détection dans les fiches, [[lon,lat,"lieu"],…]]
//   Les lieux ne sont retenus que lorsque la page consultée les associe au produit (coordonnées tirées de d10_places.js
//   ou de l'infobox de la page). Liste vide = aucun lieu vérifié pour ce produit.
// RELC : [clé, libellé, couleur, expression de détection]
const ROLE={P:["Pouvoir","★"],H:["Port","⚓"],T:["Comptoir ou poste étranger","⚑"],C:["Commerce, foires","◆"],R:["Centre religieux ou savant","✦"],M:["Mines, industrie","⛏"]};
const PROD=[
 ["fourrures (castor, loutre de mer)","🦫",/fourrure|castor|loutre|pelleterie|traite des fourrures|fur trade|beaver|sea otter/i,[[-74.0138,40.7036,"Nieuw Amsterdam (Fort Amsterdam)"],[-97.13532,49.887883,"Upper Fort Garry (Winnipeg)"],[-135.33472,57.05333,"Sitka (Novo-Arkhangelsk)"]]],
 ["tabac","🍂",/tabac|tobacco/i,[[-76.7775,37.20917,"Jamestown"]]],
 ["canne à sucre","🍬",/sucre|canne|sugar/i,[[-76.79306,17.97139,"Kingston"]]],
 ["coton","🧶",/coton|cotton/i,[]],
 ["argent","🪙",/silver|mines? d'argent|argent-/i,[[-102.57361,22.77361,"Zacatecas"]]],
 ["or","💰",/ruée vers l'or|klondike|gold rush|mines? d'or/i,[[-139.43194,64.06,"Dawson City"]]],
 ["maïs, haricots, courges (« trois sœurs »)","🌽",/maïs|maize|corn\b|trois sœurs|three sisters|haricot|courge|milpa/i,[[-90.06444,38.65389,"Cahokia"]]],
 ["bison","🦬",/bison|buffalo|bisons/i,[]],
 ["morue (cabillaud)","🐟",/morue|cabillaud|\bcod\b|grands? bancs|grand banks/i,[]],
 ["cacao","🍫",/cacao|cocoa|chocolat/i,[]],
 ["café","☕",/café|coffee/i,[]],
 ["bananes","🍌",/banane|banana/i,[[-88.589889,15.71325,"Puerto Barrios"]]],
 ["pétrole","🛢",/pétrole|oil\b|hydrocarbure|petroleum/i,[[-94.07528,30.02,"Spindletop (Beaumont, Texas)"]]],
 ["travail forcé (esclavage, plantations)","⛓",/esclav|enslav|slave|traite atlantique|asiento|plantation|travail contraint/i,[[-72.273,19.723,"Bois Caïman (Saint-Domingue)"]]],
 ["élevage bovin","🐄",/bétail|cattle|bovin|élevage|ranch|hacienda/i,[[-98.48611,29.42583,"Mission de l'Alamo (San Antonio)"]]],
 ["phoque","🦭",/phoque|seal\b|sealing|chasse aux phoques/i,[]]
];
const RELC=[
 ["trad","Religions autochtones d'Amérique du Nord, de Mésoamérique, des Caraïbes et de l'Arctique (pratiques propres à chaque peuple : terre, ancêtres, cérémonies)","#8a7a5a",/religions? autochtones?|religions? traditionnelles?|cérémonie|danse des esprits|ghost dance|sun dance|mana\b|ancêtres|chamanisme|shaman|longue maison|longhouse/i],
 ["vodou","Vodou haïtien (religion afro-diasporique)","#7a4f8c",/vodou|vaudou|vodun/i],
 ["santeria","Santería, Regla de Ocha (religion afro-cubaine, traditions yoruba et catholicisme)","#c46a3a",/santer[ií]a|regla de ocha|lucum[ií]/i],
 ["rasta","Rastafari (Jamaïque, années 1930)","#3f8f4f",/rastafari|rasta\b/i],
 ["mormon","Église de Jésus-Christ des Saints des Derniers Jours (mormons, fondée en 1830)","#6f8a3a",/mormon|derniers jours|latter-day/i],
 ["cath","Christianisme catholique","#3a62a8",/catholi|jésuite|récollet|franciscain|missionnaire catholique|missions? catholique/i],
 ["prot","Christianisme protestant (anglicans, méthodistes, presbytériens, baptistes, quakers)","#4f6fae",/protestan|anglican|méthodis|presbytér|baptist|quaker|puritain/i],
 ["juda","Judaïsme","#5f7f9f",/judaïsme|juif|juive|jewish/i]
];
// NOWN : notes sur l'état actuel (réservé ; aucune entrée vérifiée à ce stade)
const NOWN={};
