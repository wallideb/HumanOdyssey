// Lignées (continuité d'un même « pays » entre instantanés) : nom du jeu de données -> clé de lignée
const LKN={"Delagoa Bay":"mozambique","Portuguese East Africa":"mozambique","Mozambique":"mozambique","Mozambique (Portugal)":"mozambique",
"Portuguese Guinea":"gw","Guinea-Bissau":"gw","Angola":"angola","Angola (Portugal)":"angola","Sierra Leone":"sl","Natal":"natal","Griqualand West":"griqualand",
"Lagos":"ng","Nigeria":"ng","Cotonou":"cotonou","Gold Coast (GB)":"gh","Gold Coast":"gh","Ghana":"gh","Ivory Coast":"ci","Gambia":"gm","Gambia, The":"gm",
"Senegal (FR)":"sn","Spanish Guinea":"gq","Equatorial Guinea":"gq","Gabon":"ga","Algeria (FR)":"algiers","Algeria":"algiers","Algeria (France)":"algiers",
"Libya":"tripoli","Libya (IT)":"tripoli","Tripolitania":"tripoli","Cyrenaica":"tripoli","Tunisia":"tunis","Morocco (France)":"morocco","Abyssinia":"ethiopia","Ethiopia (Italy)":"ethiopia",
"Belgian Congo":"cd","Zaire (Belgium)":"cd","Rwanda (Belgium)":"rwanda","Madagascar (France)":"mg","Imerina":"mg","Merina Kingdom":"mg",
"French West Africa":"aof","French Equatorial Africa":"aef","Congo (France)":"cg","French Cameroons":"cm","Kamerun":"cm","Togoland":"tg","Togo":"tg",
"Djibouti":"dj","French Somaliland":"dj","Malawi":"mw","Botswana":"bw","Swaziland":"swazi","Lesotho":"sotho","Basutoland":"sotho","Anglo-Egyptian Sudan":"sd","Sudan":"sd",
"British East Africa":"ke","Kenya":"ke","Uganda":"ug","British Somaliland":"so-gb","Rhodesia":"rhodesia","Zambia":"zm","Northern Rhodesia":"zm","Zimbabwe":"zw","Southern Rhodesia":"zw",
"Tanzania, United Republic of":"tz","German E. Africa (Tanganyika)":"tz","Walbis Bay":"na-wb","German South-West Africa":"na","Eritrea":"er","Eritrea (Italy)":"er",
"Italian Somaliland":"so","Spanish Morocco":"ma-es","Spanish Sahara":"eh","Rio De Oro":"eh-ro","South Africa":"union_sa","Union of South Africa":"union_sa"};
const LKS={"1700":{"Ottoman Empire":"ottoman"},"1783":{"Ottoman Empire":"egypt"},"1880":{"Ottoman Empire":"tripoli"}};
const LKM={"Algeria":"algiers","Angola":"angola","Benin":"bj","Botswana":"bw","Burkina Faso":"bf","Burundi":"burundi","Cabo Verde":"cv","Cameroon":"cm","Central African Rep.":"cf","Chad":"td","Comoros":"km","Congo":"cg","Dem. Rep. Congo":"cd","Côte d'Ivoire":"ci","Djibouti":"dj","Egypt":"egypt","Eq. Guinea":"gq","Eritrea":"er","eSwatini":"swazi","Ethiopia":"ethiopia","Gabon":"ga","Gambia":"gm","Ghana":"gh","Guinea":"gn","Guinea-Bissau":"gw","Kenya":"ke","Lesotho":"sotho","Liberia":"liberia","Libya":"tripoli","Madagascar":"mg","Malawi":"mw","Mali":"ml","Mauritania":"mr","Mauritius":"mu","Morocco":"morocco","Mozambique":"mozambique","Namibia":"na","Niger":"ne","Nigeria":"ng","Rwanda":"rwanda","São Tomé and Principe":"st","Senegal":"sn","Seychelles":"sc","Sierra Leone":"sl","Somalia":"so","South Africa":"union_sa","S. Sudan":"ss","Sudan":"sd","Tanzania":"tz","Togo":"tg","Tunisia":"tunis","Uganda":"ug","W. Sahara":"eh","Zambia":"zm","Zimbabwe":"zw"};
// Indicateurs d'événements, alignés sur EVENTS (ordre d'origine) : [type, lon, lat, fin éventuelle]
// types : fondation, conquete, conflit, independance, politique, economie
const EVX=[["fondation",-1.62,6.69],["fondation",-6.27,13.43],["conquete",2.08,6.36],["fondation",-11.84,10.68],["politique",37.47,12.6,1855],["politique",-14.0,16.3],
["fondation",-13.23,8.48],["conquete",31.24,30.04,1801],["conflit",5.24,13.06,1810],["conquete",18.42,-33.92],["politique",-13.23,8.48],["fondation",31.4,-28.5],
["conquete",3.06,36.75,1847],["conflit",4.2,8.95],["conflit",30.53,-28.1],["politique",39.19,-6.16],["independance",-10.8,6.3],["conflit",-10.71,11.3,1864],
["economie",32.55,30.6],["conflit",30.65,-28.36],["conquete",10.18,36.8],["conquete",31.9,30.55],["politique",13.05,-5.85],["conflit",38.89,14.16],["conflit",5.62,6.34],
["conflit",-7.6,7.7],["conflit",-1.62,6.69],["conflit",17.25,-20.5,1908],["politique",13.05,-5.85],["politique",28.19,-25.75],["conquete",-5.0,34.03],["politique",39.28,-6.8],
["conflit",38.75,9.03,1941],["politique",15.28,-4.27],["conflit",5.41,36.19],["politique",28.19,-25.75,1994],["conflit",36.95,-0.42,1960],["conflit",6.17,35.56,1962],
["independance",-6.84,34.02],["independance",-0.19,5.6],["independance",-17.45,14.69],["conflit",27.48,-11.66],["independance",3.06,36.75],["politique",38.75,9.03],
["conflit",7.5,6.45,1970],["independance",13.23,-8.84],["independance",31.05,-17.83],["independance",17.08,-22.56],["independance",38.93,15.32],["conflit",30.06,-1.95],
["politique",31.03,-29.86],["independance",31.58,4.85],["conflit",2.11,13.51]];
// Symboles et emblèmes connus (texte), drapeaux historiques simplifiés
const SYM={asante:"Trône d'or (Sika Dwa Kofi), siège de l'âme de la nation ashanti",benin:"Léopard, animal emblématique de l'oba",ethiopia:"Lion de Juda (emblème impérial) ; drapeau tricolore vert-jaune-rouge à partir de la fin du XIXe s.",
morocco:"Drapeau rouge uni des Alaouites, étoile verte ajoutée en 1915",dahomey:"Emblèmes propres à chaque roi (par ex. requin de Béhanzin, buffle de Guézo)",kongo:"Croix chrétienne ; armoiries royales adoptées sous Afonso Ier (début XVIe s.)",
zanzibar:"Drapeau rouge uni de la dynastie omanaise",transvaal:"Vierkleur (drapeau à quatre couleurs)",orange:"Drapeau à bandes orange et blanches avec canton néerlandais",ottoman:"Croissant et étoile blancs sur fond rouge",
buganda:"Drapeau bleu et blanc frappé d'un bouclier et de lances (époque coloniale et actuelle)",zulu:"Pas de drapeau ; le bouclier (isihlangu) et le bétail royal marquaient le pouvoir"};
function histFlag(id,y){
 const F={france:"_france",britain:"_britain",belgium:"_belgium",germany:"_germany",italy:"_italy",spain:"_spain",ottoman:"_ottoman",netherlands:"_netherlands",cape:y<1806?"_netherlands":"_britain"};
 if(id==="portugal") return y<1910?["_portugal_mon",1]:["_portugal",0];
 if(F[id]) return [F[id],["germany","spain","italy"].includes(id)?1:0];
 if(id==="morocco") return y<1915?["_redplain",0]:["Morocco",0];
 if(id==="zanzibar") return ["_redplain",0];
 if(id==="ethiopia"&&y>=1897) return ["_ethiopia_emp",1];
 if(id==="transvaal"&&y>=1858) return ["_transvaal",0];
 if(id==="orange"&&y>=1857) return ["_orange",0];
 if(id==="egypt"&&y>=1867&&y<1914) return ["_egypt_khed",1];
 if(id==="liberia") return ["Liberia",0];
 return null;
}
