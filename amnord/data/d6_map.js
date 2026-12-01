// Correspondance polygones → entités, par année. [[annéeFin, id], …] : l'id vaut jusqu'à l'année indiquée (exclue). null = inhabité.
// 1000–1715 : noms du jeu historical-basemaps ; les petites nations sans fiche sont rattachées à leur aire culturelle (AUTO, calculé à la construction).
// 1763 → : unités fixes (u:…) ; on montre qui exerce le contrôle effectif sur la plus grande partie de l'unité (les nations autochtones tant que leurs terres ne sont ni cédées ni conquises) ; les revendications coloniales sur ces terres sont indiquées dans le nom affiché.
const US="M:United States of America", CA="M:Canada", MX="M:Mexico";
const T13=[[1776.5,"thirteen"],[9999,US]];
const CAM=(k,y)=>[[1821.7,"guatemala_cap"],[1823.5,"mexico_emp"],[y,"central_america"],[9999,"M:"+k]];
const MXU=[[1821.7,"new_spain"],[1823.3,"mexico_emp"],[1864.4,MX],[1867.5,"maximilian"],[9999,MX]];
const NAMEMAP={
// ---- Arctique et Groenland ----
"Arctic marine mammal hunters":"thule","Dorset":"dorset","Thule":"thule","Inuit":"inuit",
"Denmark-Norway":[[1250,"dorset"],[9999,"thule"]],"Kalmar Union":"thule",
"Norse Greenland":[[1450,"norse_gl"],[9999,"thule"]],"Norse Greenland W":[[1350,"norse_gl"],[9999,"thule"]],
// ---- grandes aires (1000–1400) ----
"Subarctic forest hunter-gatherers":"na_sub","Eastern North American hunter-gatherers":"na_east","Plain bison hunters":"na_plains",
"Plateau fichers and hunter gatherers":"na_plateau","Desert hunter-gatherers":"na_sw","North American Pacific foraging, hunting and fishing peoples":"coast_salish",
"Athabaskan":"dene","Athabascan":"dene","Innu":"algonquian_ne","Boethuk":"beothuk","Beothuk":"beothuk","Caloosahatchee culture":"na_east",
"Mississippian":[[1450,"mississippian"],[9999,"na_east"]],"Ancestral Puebloans":[[1300,"ancestral_pueblo"],[9999,"pueblo"]],"Pueblos":"pueblo",
"Hohokam":[[1450,"hohokam"],[9999,"na_sw"]],
// ---- Mésoamérique ----
"Toltec Empire":[[1175,"toltec"],[9999,"meso_g"]],"Mesoamerican city-states and chiefdoms":"meso_g","Maya city-states":"maya_n","Mayas":"maya_n",
"Mexihcah (Triple Alliance)":[[1428,"meso_g"],[1521.6,"aztec"],[9999,"new_spain"]],"P’urhépecha":[[1530,"tarascan"],[9999,"new_spain"]],
"Mixtec Empire":"mixtec","Zapotec Empire":"zapotec",
// ---- nations (1492–1715) ----
"Michif Piyii (Métis)":"cree","Cree":"cree","Obiwa":"ojibwe","Shoshoni":"shoshone","Ute":"ute","Comanche":"comanche","Apache":"apache","Mescalero":"apache","Chiricahua":"apache","Lipan":"apache","Jicarilla":"apache",
"Navaho":"navajo","Iroquois":"iroquois","Cherokee":"cherokee","Muskogee":"creek","Choctaw":"choctaw","Chickasaw":"chickasaw","Seminole":"seminole","Natchez":"natchez","Shawnee":"shawnee",
"Teton":"lakota","Santee":"lakota","Yankton":"lakota","Yankontai":"lakota","Yanktonai":"lakota","Cheyenne":"cheyenne","Arapaho":"cheyenne","Pawnee":"pawnee","Osage":"osage","Blackfoot":"blackfoot",
"Nez Perce":"nez_perce","Inupiaq":"inuit","Yup'ik & Cup'ik":"aleut","Mi'kma'ki":"algonquian_ne","Naskapi Innu":"algonquian_ne","Montagnais Innu":"algonquian_ne","Abnaki":"algonquian_ne","Eyaq":"tlingit",
// ---- colonies (1530–1715) ----
"Viceroyalty of New Spain":"new_spain","Viceroyalty of New Spain<Spanish Habsburg":"new_spain","Viceroyalty of New Spain<Spain":"new_spain",
"Florida<Spanish Habsburg":"florida_es","Florida (Spain)<Spain":"florida_es","Florida":"florida_es","Florida (Spain)":"florida_es",
"New France<France":"new_france","New France":"new_france","Louisiana":"louisiana_fr",
"Virginia<England":"thirteen","Massachusetts Bay<England":"thirteen","New Amsterdam<Netherlands":[[1664.7,"new_netherland"],[9999,"thirteen"]],
"British American colonies<United Kingdom":"thirteen","British American colonies":"thirteen","Rupert's Land<United Kingdom":"rupert","Rupert's Land":"rupert",
"Belize<United Kingdom":"belize_br","Belize":[[1716,"maya_s"],[9999,"belize_br"]],"Mosquito Coast":"miskito",
// ---- unités 1763 → aujourd'hui : États-Unis ----
"u:Massachusetts":T13,"u:Connecticut":T13,"u:Rhode Island":T13,"u:New Hampshire":T13,"u:New Jersey":T13,"u:Pennsylvania":T13,"u:Delaware":T13,"u:Maryland":T13,
"u:Virginia":[[1776.5,"thirteen"],[1861.29,US],[1865.34,"csa"],[9999,US]],"u:North Carolina":[[1776.5,"thirteen"],[1861.38,US],[1865.34,"csa"],[9999,US]],"u:South Carolina":[[1776.5,"thirteen"],[1860.97,US],[1865.34,"csa"],[9999,US]],"u:Maine":T13,"u:Vermont":T13,"u:West Virginia":T13,
"u:New York":[[1784,"iroquois"],[9999,US]],"u:Georgia":[[1790,"creek"],[1861.05,US],[1865.34,"csa"],[9999,US]],
"u:Kentucky":[[1775,"shawnee"],[1776.5,"thirteen"],[9999,US]],"u:Tennessee":[[1790,"cherokee"],[1861.35,US],[1865.34,"csa"],[9999,US]],
"u:Ohio":[[1795.6,"shawnee"],[9999,US]],"u:Indiana":[[1809.75,"shawnee"],[9999,US]],"u:Illinois":[[1818.9,"na_east"],[9999,US]],
"u:Michigan":[[1819.7,"ojibwe"],[9999,US]],"u:Wisconsin":[[1836.5,"ojibwe"],[9999,US]],"u:Minnesota":[[1851.6,"lakota"],[9999,US]],
"u:Alabama":[[1814.6,"creek"],[1861.03,US],[1865.34,"csa"],[9999,US]],"u:Mississippi":[[1830.7,"choctaw"],[1861.02,US],[1865.34,"csa"],[9999,US]],
"u:Florida":[[1783.7,"britain"],[1821.5,"florida_es"],[1861.03,US],[1865.34,"csa"],[9999,US]],
"u:Louisiana":[[1769.6,"louisiana_fr"],[1803.9,"louisiana_es"],[1861.07,US],[1865.34,"csa"],[9999,US]],
"u:Arkansas":[[1819.2,"osage"],[1861.35,US],[1865.34,"csa"],[9999,US]],"u:Missouri":[[1808.9,"osage"],[9999,US]],"u:Iowa":[[1833,"na_east"],[9999,US]],
"u:Kansas":[[1854.4,"na_plains"],[9999,US]],"u:Nebraska":[[1854.4,"pawnee"],[9999,US]],
"u:Oklahoma":[[1834.5,"osage"],[1907.9,"indian_territory"],[9999,US]],
"u:Texas":[[1821.7,"texas_es"],[1836.2,MX],[1846,"texas_rep"],[1861.09,US],[1865.34,"csa"],[9999,US]],
"u:New Mexico":[[1821.7,"new_spain"],[1848.1,MX],[9999,US]],"u:California":[[1769.5,"california"],[1821.7,"california_es"],[1848.1,MX],[9999,US]],
"u:Arizona":[[1886.7,"apache"],[9999,US]],"u:Nevada":[[1861.2,"shoshone"],[9999,US]],"u:Utah":[[1850.7,"ute"],[9999,US]],
"u:Colorado":[[1861.2,"cheyenne"],[9999,US]],"u:Wyoming":[[1868.56,"lakota"],[9999,US]],"u:Montana":[[1864.4,"blackfoot"],[9999,US]],
"u:North Dakota":[[1861.2,"na_plains"],[9999,US]],"u:South Dakota":[[1877.2,"lakota"],[9999,US]],"u:Idaho":[[1863.2,"nez_perce"],[9999,US]],
"u:Oregon":[[1848.6,"coast_salish"],[9999,US]],"u:Washington":[[1853.2,"coast_salish"],[9999,US]],
"u:Alaska":[[1784,"aleut"],[1867.8,"russian_america"],[9999,US]],
// ---- Canada ----
"u:Québec S":[[1791.9,"quebec_br"],[1867.5,"canadas"],[9999,CA]],"u:Ontario S":[[1784,"ojibwe"],[1791.9,"quebec_br"],[1867.5,"canadas"],[9999,CA]],
"u:Québec N":[[1975.86,"cree"],[9999,CA]],"u:Ontario N":[[1905.85,"cree"],[9999,CA]],"u:Saskatchewan":[[1876.65,"cree"],[9999,CA]],"u:Alberta":[[1877.7,"blackfoot"],[9999,CA]],
"u:Manitoba":[[1869.93,"cree"],[1870.54,"metis"],[9999,CA]],
"u:Northwest Territories":[[1921.5,"dene"],[9999,CA]],"u:Yukon":[[1898.45,"dene"],[9999,CA]],"u:Nunavut":[[1993.5,"inuit"],[9999,CA]],
"u:British Columbia":[[1858.6,"coast_salish"],[1871.55,"bc_col"],[9999,CA]],
"u:New Brunswick":[[1867.5,"nova_scotia"],[9999,CA]],"u:Nova Scotia":[[1867.5,"nova_scotia"],[9999,CA]],"u:Prince Edward Island":[[1873.5,"britain"],[9999,CA]],
"u:Terre-Neuve":[[1949.25,"newfoundland"],[9999,CA]],"u:Labrador":[[1949.25,"newfoundland"],[9999,CA]],
// ---- Mexique et Amérique centrale ----
"u:Mexique":MXU,"u:Chiapas":[[1821.7,"guatemala_cap"],[1823.5,"mexico_emp"],[1824.7,"central_america"],[1864.4,MX],[1867.5,"maximilian"],[9999,MX]],
"u:Yucatán":[[1821.7,"new_spain"],[1823.3,"mexico_emp"],[1841.2,MX],[1848.6,"yucatan_rep"],[1864.4,MX],[1867.5,"maximilian"],[9999,MX]],
"u:Quintana Roo":[[1821.7,"new_spain"],[1823.3,"mexico_emp"],[1841.2,MX],[1847.5,"yucatan_rep"],[1901.3,"maya_n"],[9999,MX]],
"u:Guatemala":CAM("Guatemala",1839.3),"u:El Salvador":CAM("El Salvador",1841.1),"u:Honduras":CAM("Honduras",1838.9),"u:Nicaragua":CAM("Nicaragua",1838.3),"u:Costa Rica":CAM("Costa Rica",1838.9),
"u:Belize":[[1981.75,"belize_br"],[9999,"M:Belize"]],"u:Mosquitos":[[1894.88,"miskito"],[9999,"M:Nicaragua"]],
"u:Greenland":[[1979.33,"greenland_dk"],[9999,"M:Greenland"]],
// ---- Caraïbes (toutes dates) ----
"u:Cuba":[[1511,"taino"],[1762.6,"cuba_es"],[1763.5,"britain"],[1898.6,"cuba_es"],[1902.4,"usa"],[9999,"M:Cuba"]],
"u:Haiti":[[1493.9,"taino"],[1697.7,"santo_domingo_es"],[1804,"saint_domingue"],[9999,"M:Haiti"]],
"u:Dominican Rep.":[[1493.9,"taino"],[1822.1,"santo_domingo_es"],[1844.15,"M:Haiti"],[1861.2,"M:Dominican Rep."],[1865.5,"santo_domingo_es"],[9999,"M:Dominican Rep."]],
"u:Jamaica":[[1509,"taino"],[1655.4,"spain"],[1962.6,"jamaica_br"],[9999,"M:Jamaica"]],
"u:Puerto Rico":[[1508,"taino"],[1898.6,"puerto_rico_es"],[9999,"M:Puerto Rico"]],
"u:Bahamas":[[1520,"taino"],[1648,null],[1973.5,"bwi"],[9999,"M:Bahamas"]],
"u:Turks and Caicos Is.":[[1520,"taino"],[1681,null],[9999,"M:Turks and Caicos Is."]],
"u:Cayman Is.":[[1734,null],[9999,"M:Cayman Is."]],"u:Bermuda":[[1612,null],[9999,"M:Bermuda"]],
"u:Antigua and Barb.":[[1632,"kalinago"],[1981.85,"bwi"],[9999,"M:Antigua and Barb."]],
"u:St. Kitts and Nevis":[[1623,"kalinago"],[1983.7,"bwi"],[9999,"M:St. Kitts and Nevis"]],
"u:Dominica":[[1763.1,"kalinago"],[1978.85,"bwi"],[9999,"M:Dominica"]],
"u:Saint Lucia":[[1651,"kalinago"],[1803.45,"fwi"],[1979.15,"bwi"],[9999,"M:Saint Lucia"]],
"u:St. Vin. and Gren.":[[1797,"kalinago"],[1979.8,"bwi"],[9999,"M:St. Vin. and Gren."]],
"u:Grenada":[[1650,"kalinago"],[1763.1,"fwi"],[1974.1,"bwi"],[9999,"M:Grenada"]],
"u:Barbados":[[1500,"kalinago"],[1627,null],[1966.9,"bwi"],[9999,"M:Barbados"]],
"u:Montserrat":[[1632,"kalinago"],[9999,"M:Montserrat"]],"u:Anguilla":[[1650,"kalinago"],[9999,"M:Anguilla"]],
"u:British Virgin Is.":[[1520,"taino"],[1648,null],[1672,"netherlands"],[9999,"M:British Virgin Is."]],
"u:U.S. Virgin Is.":[[1520,"taino"],[1672,null],[1917.25,"danish_wi"],[9999,"M:U.S. Virgin Is."]],
"u:Aruba":[[1515,"taino"],[1636,"spain"],[1986,"dwi"],[9999,"M:Aruba"]],"u:Curaçao":[[1515,"taino"],[1634.6,"spain"],[2010.8,"dwi"],[9999,"M:Curaçao"]],
"u:Sint Maarten":[[1631,"kalinago"],[2010.8,"dwi"],[9999,"M:Sint Maarten"]],"u:St-Martin":[[1648,"kalinago"],[9999,"M:St-Martin"]],
"u:St-Barthélemy":[[1648,"kalinago"],[1784.3,"fwi"],[1878.3,"sweden"],[9999,"M:St-Barthélemy"]],
"u:Guadeloupe":[[1635.5,"kalinago"],[1946.2,"fwi"],[9999,"M:Guadeloupe"]],"u:Martinique":[[1635.45,"kalinago"],[1946.2,"fwi"],[9999,"M:Martinique"]],
"u:St. Pierre and Miquelon":[[1763,null],[9999,"M:St. Pierre and Miquelon"]],
};
const LBL={
"u:Québec N":[[1870.54,"Cris, Innus, Inuits (Terre de Rupert)"],[1975.86,"Cris, Innus, Inuits"],[9999,null]],"u:Ontario N":[[1870.54,"Cris et Anishinaabe (Terre de Rupert)"],[1905.85,"Cris et Anishinaabe"],[9999,null]],
"u:Saskatchewan":[[1870.54,"Cris (Terre de Rupert)"],[1876.65,"Cris"],[9999,null]],"u:Alberta":[[1870.54,"Pieds-Noirs (Terre de Rupert)"],[1877.7,"Pieds-Noirs"],[9999,null]],
"u:North Dakota":[[1861.2,"Mandans, Hidatsas, Arikaras, Lakotas"],[9999,null]],"u:Nunavut":[[1993.5,null],[1999.25,"Canada (Arctique)"],[9999,"Nunavut"]],
"Denmark-Norway":[[1250,"Groenland : Dorset"],[9999,"Groenland : Thulé"]],"Kalmar Union":"Groenland : Thulé",
"Mexihcah (Triple Alliance)":[[1428,"Cités du bassin de Mexico"],[1521.6,"Triple Alliance (Mexicas)"],[9999,"Nouvelle-Espagne"]],
"Toltec Empire":[[1175,null],[9999,"Cités du centre du Mexique"]],"Michif Piyii (Métis)":"Cris et Assiniboines",
"Caloosahatchee culture":"Calusas (culture de Caloosahatchee)","Belize":[[1716,"Mayas (Belize)"],[9999,null]],
"u:Florida":[[1783.7,"Floride britannique"],[9999,null]],"u:Cuba":[[1762.6,null],[1763.5,"La Havane occupée par les Britanniques"],[1898.6,null],[1902.4,"Cuba sous occupation américaine"],[9999,null]],
"u:Jamaica":[[1509,null],[1655.4,"Jamaïque espagnole"],[9999,null]],"u:Aruba":[[1515,"Caquetíos (Arawaks)"],[1636,"Aruba espagnole"],[9999,null]],"u:Curaçao":[[1515,"Caquetíos (Arawaks)"],[1634.6,"Curaçao espagnole"],[9999,null]],
"u:British Virgin Is.":[[1520,null],[1648,"Inhabitées"],[1672,"Îles Vierges néerlandaises"],[9999,null]],"u:St-Barthélemy":[[1784.3,null],[1878.3,"Saint-Barthélemy suédoise"],[9999,null]],
"u:Bahamas":[[1520,"Lucayens (Taïnos)"],[1648,"Inhabitée (Lucayens déportés)"],[9999,null]],"u:Turks and Caicos Is.":[[1520,"Lucayens (Taïnos)"],[1681,"Inhabitée"],[9999,null]],
"u:Cayman Is.":[[1734,"Inhabitée"],[9999,null]],"u:Bermuda":[[1612,"Inhabitée"],[9999,null]],"u:Barbados":[[1500,null],[1627,"Inhabitée"],[9999,null]],"u:U.S. Virgin Is.":[[1520,null],[1672,"Îles Vierges"],[9999,null]],
"u:St. Pierre and Miquelon":[[1763,"Pêcheries saisonnières"],[9999,null]],
"u:New York":[[1784,"Haudenosaunee"],[9999,null]],"u:Georgia":[[1790,"Muscogees"],[9999,null]],
"u:Arizona":[[1848.1,"Apacheria (revendiquée par le Mexique)"],[1886.7,"Apacheria (cédée 1848–1854)"],[9999,null]],
"u:Nevada":[[1848.1,"Shoshones et Paiutes"],[1861.2,"Shoshones et Paiutes (cédé 1848)"],[9999,null]],
"u:Utah":[[1850.7,"Utes"],[9999,null]],
"u:Oregon":[[1846.5,"Pays de l'Oregon (disputé)"],[1848.6,"Pays de l'Oregon (américain)"],[9999,null]],
"u:Washington":[[1846.5,"Pays de l'Oregon (disputé)"],[1853.2,"Peuples salish (américain)"],[9999,null]],
"u:Mosquitos":[[1860.07,null],[1894.88,"Réserve mosquito"],[9999,null]],
"u:Quintana Roo":[[1847.5,null],[1901.3,"Chan Santa Cruz (Mayas insurgés)"],[9999,null]],
"u:Manitoba":[[1869.93,"Cris et Anishinaabe (Terre de Rupert)"],[1870.54,"Rivière-Rouge (Métis)"],[9999,null]],
"u:Prince Edward Island":[[1873.5,"Île-du-Prince-Édouard"],[9999,null]],
};
// petites nations sans fiche : règles par nom, sinon aire culturelle
(function(){ const R=[[/osage|o-ga-xpa/i,"osage"],[/comanche|nʉmʉnʉʉ/i,"comanche"],[/\bute\b|núu-agha/i,"ute"],[/apache|ndé|mescalero|chiricahua|jicarilla|lipan/i,"apache"],[/navaj|diné/i,"navajo"],
 [/cherokee|tsalag/i,"cherokee"],[/muscogee|mvskoke|creek/i,"creek"],[/choctaw|chahta/i,"choctaw"],[/chickasaw|chikashsha/i,"chickasaw"],[/seminole/i,"seminole"],[/shawnee|shawandasse/i,"shawnee"],
 [/haudenosaunee|iroquois|mohawk|seneca|oneida|onondaga|cayuga|tuscarora/i,"iroquois"],[/wendat|huron|wendake/i,"huron"],[/blackfoot|niitsi|piikani|kainai|siksika/i,"blackfoot"],
 [/\bcree\b|nehiyaw|eeyou/i,"cree"],[/ojibw|anishin|chippewa|odawa|potawatomi|bodéwadmi|mississauga|saulteaux/i,"ojibwe"],[/lakota|dakota|sioux|teton|santee|yankton|šakówiŋ|mdewakanton|wahpeton|sisseton/i,"lakota"],
 [/cheyenne|arapaho/i,"cheyenne"],[/pawnee|pâri/i,"pawnee"],[/shoshon|paiute|bannock|goshute|newe|numu|nuwuvi/i,"shoshone"],[/nez perce|nimiipuu/i,"nez_perce"],[/tlingit|lingít/i,"tlingit"],[/haida/i,"haida"],
 [/salish|siletz|grand ronde|sumas|squamish|musqueam|lummi/i,"coast_salish"],[/dene|dënë|athabas|gwich|gwitch|t'atsaot|sahtu|tłı̨chǫ|akaitcho|kaska|koyukon|tanana|ahtna|dena'ina|tahltan|tāłtān|tsuu|beaver|dehcho|got’ine|hwëch|nyak dun/i,"dene"],
 [/inuit|inupia|inuvialuit|nunavik|nunatsiavut|nunatukavut|kalaallit/i,"inuit"],[/yup|aleut|unangan|suspiaq|alutiiq/i,"aleut"],[/métis|metis/i,"na_sub"],
 [/innu|naskapi|montagnais|mi'kma|mi’kma|wabanaki|abenaki|abnaki|algonquin|omàmìwininì|maliseet|wolastoq|passamaquoddy|atikamekw|nitaskinan|penobscot/i,"algonquian_ne"],
 [/pueblo|hopi|zuni|zuñi/i,"pueblo"],[/powhatan/i,"powhatan"],[/natchez/i,"natchez"],[/beothuk|boethuk/i,"beothuk"],[/miskito/i,"miskito"],[/gar[íi]funa/i,"garifuna"],[/ta[íi]no/i,"taino"],
 [/p’urhépecha|purépecha|tarasc/i,"tarascan"],[/mixtec|ñuu savi/i,"mixtec"],[/zapotec|binnizá/i,"zapotec"],[/totonac/i,"totonac"],[/tlaxcal/i,"tlaxcala"]];
 const MAYA=/maya|yucatec|k'iche|kaqchikel|q'eqchi|winaq|tzotzil|tzeltal|ch'ol|mopan|tz'utujil|q'anjob|popti|tojol|lacand|hach winik|chontal/i;
 for(const n in (typeof AUTO!=="undefined"?AUTO:{})){ if(n in NAMEMAP) continue; if(n[0]==="~"){ NAMEMAP[n]=n.slice(1); continue; } const [area,lab,lat]=AUTO[n]; let id=null;
  if(MAYA.test(n)) id=lat>18.3?"maya_n":"maya_s"; else for(const [re,v] of R) if(re.test(n)){ id=v; break; }
  NAMEMAP[n]=id||area; if(!(n in LBL)) LBL[n]=lab; }
})();
const LKN={}, LKS={}, LABELFIX={};
const LKM={};
const LANGWORDS={};
function histFlag(id,y){
 const SP=["spain","new_spain","florida_es","louisiana_es","texas_es","california_es","guatemala_cap","cuba_es","puerto_rico_es","santo_domingo_es"];
 const FR=["france","new_france","louisiana_fr","saint_domingue","fwi"];
 const GB=["britain","thirteen","rupert","quebec_br","canadas","nova_scotia","newfoundland","bc_col","jamaica_br","bwi","belize_br"];
 if(SP.includes(id)) return ["_spain",1];
 if(FR.includes(id)) return y<1790?["_white",1]:["_france",0];
 if(GB.includes(id)) return ["_britain",y<1801?1:0];
 if(["netherlands","new_netherland","dwi"].includes(id)) return ["_netherlands",0];
 if(["sweden","new_sweden"].includes(id)) return ["_sweden",0];
 if(["denmark","greenland_dk","danish_wi"].includes(id)) return ["_denmark",0];
 if(["russia","russian_america"].includes(id)) return ["_russia",1];
 if(id==="usa") return ["_usa",1];
 if(["mexico","mexico_emp","maximilian"].includes(id)) return ["_mexico",1];
 if(id==="canada_dom") return ["_britain",1];
 return null; }
function modSpecial(key,y,ref){
 const occ=(by,note)=>({ref,by,note});
 switch(key){
  case "Haiti": if(y>=1915.55&&y<1934.6) return occ("usa","Occupation américaine (1915–1934)"); break;
  case "Dominican Rep.": if(y>=1916.35&&y<1924.55) return occ("usa","Occupation américaine (1916–1924)"); break;
  case "Nicaragua": if(y>=1912.6&&y<1933.0) return occ("usa","Présence militaire américaine (1912–1933)"); break;
  case "Cuba": if(y>=1906.75&&y<1909.1) return occ("usa","Seconde occupation américaine (1906–1909)"); break;
  case "Puerto Rico": return occ("usa",y<1952.55?"Territoire non incorporé des États-Unis":"État libre associé aux États-Unis (depuis 1952)");
  case "U.S. Virgin Is.": return occ("usa","Territoire non incorporé des États-Unis");
 }
 return null; }
