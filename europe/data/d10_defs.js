// Définitions communes (Europe) : rôles des lieux, produits, religions et notes « aujourd'hui »
//   Les lieux ne sont retenus que lorsque la page consultée les associe au produit (coordonnées tirées de d10_places.js).
//   Liste vide = aucun lieu vérifié pour ce produit.
// PROD : [libellé, émoji, expression de détection dans les fiches, [[lon,lat,"lieu"],…]]
// RELC : [clé, libellé, couleur, expression de détection]
// NOWN : notes sur l'état actuel (réservé ; aucune entrée vérifiée à ce stade)
const ROLE={P:["Pouvoir","★"],H:["Port","⚓"],T:["Comptoir ou poste étranger","⚑"],C:["Commerce, foires","◆"],R:["Centre religieux ou savant","✦"],M:["Mines, industrie","⛏"]};
const PROD=[
 ["draps et laine","🐑",/laine|drap|wool|cloth|lainage/i,[[3.2247,51.2093,"Bruges"],[11.2558,43.7696,"Florence"]]],
 ["vin","🍷",/vin\b|vins\b|vigne|wine|vignoble/i,[[-0.5792,44.8378,"Bordeaux"],[-8.6109,41.1579,"Porto"]]],
 ["sel","🧂",/\bsel\b|salt|saline/i,[[19.9445,50.0647,"Cracovie"]]],
 ["harengs et morue","🐟",/hareng|morue|cabillaud|herring|cod\b|stockfish|hanse/i,[[5.3221,60.3913,"Bergen"],[18.2948,57.6388,"Visby"]]],
 ["fourrures","🦫",/fourrure|fur\b|pelleterie|castor|hermine/i,[[31.2757,58.5218,"Novgorod"],[24.1052,56.9496,"Riga"]]],
 ["ambre","🟠",/ambre|amber/i,[[20.5,54.7104,"Kaliningrad (Königsberg)"],[18.6466,54.352,"Gdańsk (Dantzig)"]]],
 ["soie","🧵",/soie|silk|soierie/i,[[29.061,40.1826,"Bursa"]]],
 ["épices","🌶",/épice|spice|poivre|pepper/i,[[12.3155,45.4408,"Venise"],[28.9784,41.0082,"Constantinople (Istanbul)"]]],
 ["argent et cuivre","🪙",/argent\b|silver|cuivre|copper|mines? d'argent/i,[[13.343,50.9186,"Freiberg"]]],
 ["charbon et acier","⛏",/charbon|coal|houille|acier|steel/i,[[7.0116,51.4556,"Essen"],[-1.6131,54.9783,"Newcastle"]]],
 ["pétrole","🛢",/pétrole|oil\b|petroleum|hydrocarbure/i,[[49.8671,40.4093,"Bakou"]]],
 ["blé et céréales","🌾",/blé|céréale|grain|wheat|grenier/i,[[30.7326,46.4825,"Odessa"]]],
 ["traite et travail forcé","⛓",/esclav|enslav|slave|traite|travail forcé|captif/i,[[35.3883,45.0352,"Kaffa (Feodosia)"],[-9.1393,38.7223,"Lisbonne"]]]
];
const RELC=[
 ["orth","Christianisme orthodoxe (Byzance, Rus', Balkans, Caucase)","#7a4f8c",/orthodox|byzan|grec-orthodoxe|rus' de kiev|église orientale/i],
 ["cath","Christianisme catholique (Europe occidentale, centrale et méridionale)","#3a62a8",/catholi|papauté|papal|jésuite|franciscain|dominicain|benedictin|bénédictin/i],
 ["prot","Christianisme protestant (luthériens, réformés, anglicans)","#3f8f7a",/protestan|luthér|calvin|anglican|réforme|puritain/i],
 ["isl","Islam (Al-Andalus, Empire ottoman, khanats tatars, Caucase)","#c46a3a",/islam|musulman|ottoman|mosquée|khanat|almohad|almoravid|califat/i],
 ["juda","Judaïsme (communautés juives d'Europe et de l'Empire ottoman)","#5f7f9f",/judaïsme|juif|juive|jewish|ghetto|kahal/i],
 ["paien","Religions païennes avant la christianisation (Baltes, Slaves, Scandinaves, Finno-Ougriens)","#8a7a5a",/païen|paganisme|pagan|dieux de la foudre|chênes sacrés/i]
];
// NOWN : notes sur l'état actuel (réservé ; aucune entrée vérifiée à ce stade)
const NOWN={};
