// Définitions communes : rôles des lieux, produits et religions détectés dans les fiches
const ROLE={P:["Pouvoir","★"],H:["Port","⚓"],T:["Comptoir ou poste étranger","⚑"],C:["Commerce, foires","◆"],R:["Centre religieux ou savant","✦"],M:["Mines, industrie","⛏"]};
const PROD=[["maïs","🌽",/maïs/i],["pomme de terre, tubercules","🥔",/pomme de terre|tubercule|manioc|patate/i],["coca","🌿",/\bcoca\b/i],["lamas, alpagas","🦙",/lama|alpaga|camélidé|vigogne/i],
 ["argent, monnaie","🪙",/\bargent\b|monnaie/i],["or","💰",/\bl'or\b|mines? d'or|\bor\b et|orpaillage/i],["mines","⛏",/cuivre|étain|minerai|charbon|lithium|nitrate|salpêtre|guano|fer\b/i],
 ["sucre","🍬",/sucre|canne/i],["café","☕",/café/i],["caoutchouc","🌳",/caoutchouc|hévéa/i],["cacao","🍫",/cacao/i],["tabac","🍂",/tabac/i],["bois, forêt","🪵",/bois|brésil \(arbre\)|pau-brasil|forestier/i],
 ["élevage, cuir","🐄",/élevage|bétail|cuir|bovin|estancia|viande|laine|mouton/i],["céréales, soja","🌾",/blé|céréal|soja/i],["pétrole, gaz","🛢",/pétrole|hydrocarbure|\bgaz\b/i],
 ["pêche","🐟",/pêche|poisson|anchois|baleine|phoque/i],["traite des esclaves","⛓",/esclav|traite/i],["textiles","🧶",/textile|tissage|coton|obraje/i],["industrie","🏭",/industri|usine|manufactur/i],["commerce maritime","⚓",/commerce maritime|port[s ]|cabotage|galion/i]];
const RELC=[["christ","Christianisme (catholique)","#4f6fae",/catholi|christ|église|jésuite|évangéli|protestan/i],["andine","Religions andines (Inti, huacas, Pachamama)","#c08a3a",/inti|huaca|pachamama|viracocha|soleil|andin/i],
 ["trad","Religions autochtones, chamanisme","#8a7a5a",/chamanis|animis|esprits|religions? (autochtones|traditionnelles|locales)|ancêtres/i],["afro","Religions afro-américaines (candomblé…)","#9a5aa0",/candombl|umbanda|santer|afro-brésil|winti|vodou|vaudou/i],
 ["hindou","Hindouisme","#d9822b",/hindou/i],["islam","Islam","#3f8f6b",/islam|musulman/i],["juda","Judaïsme","#5f7f9f",/judaïsme|juif/i]];
const NOWN={};
