// Correspondance unités géographiques → entités, par année (provisoire : dates alignées sur les fiches sourcées)
// [[annéeFin, id], …] : l'id vaut jusqu'à l'année indiquée (exclue). null = île non encore peuplée ou sans entité cartographiée.
const AUSC=(id)=>[[1901,id],[9999,"aus_c"]];
const NAMEMAP={
 "Australie":"aboriginal",
 "Australie (ouest du 135e méridien)":"aboriginal",
 "Australie (est du 135e méridien)":"nsw",
 "Australie (est du 129e méridien)":"nsw",
 "Australie-Occidentale":[[1829,"aboriginal"],[1901,"wa_c"],[9999,"aus_c"]],
 "Australie-Méridionale":[[1836,"nsw"],[1901,"sa_c"],[9999,"aus_c"]],
 "Victoria":[[1851,"nsw"],[1901,"vic_c"],[9999,"aus_c"]],
 "Queensland":[[1859,"nsw"],[1901,"qld_c"],[9999,"aus_c"]],
 "Nouvelle-Galles du Sud":AUSC("nsw"),
 "Territoire du Nord":[[1863,"nsw"],[1901,"sa_c"],[9999,"aus_c"]],
 "Tasmanie":[[1803,"palawa"],[1901,"vdl"],[9999,"aus_c"]],
 "Détroit de Torres":[[1879,"torres"],[1901,"qld_c"],[9999,"aus_c"]],
 "Norfolk":[[1788,null],[1914,"britain"],[9999,"australia"]],
 "Nouvelle-Guinée":"papuan",
 "Nouvelle-Guinée occidentale":[[1885,"papuan"],[1962,"dutch_ng"],[9999,"indonesia"]],
 "Nouvelle-Guinée du Nord-Est":[[1884,"papuan"],[1914,"german_ng"],[9999,"australia"]],
 "Nouvelle-Guinée du Sud-Est":[[1884,"papuan"],[9999,"british_ng"]],
 "Archipel Bismarck":[[1885,"melanesians"],[1914,"german_ng"],[9999,"australia"]],
 "Bougainville":[[1886,"melanesians"],[1914,"german_ng"],[9999,"australia"]],
 "Îles Salomon":[[1893,"melanesians"],[9999,"bsip"]],
 "Vanuatu":[[1906,"melanesians"],[9999,"new_hebrides"]],
 "Nouvelle-Calédonie":[[1853,"kanak"],[9999,"nc_fr"]],
 "Fidji":[[1871,"fiji_ch"],[1874,"fiji_k"],[9999,"fiji_col"]],
 "Tonga":[[1845,"tuitonga"],[9999,"tonga_k"]],
 "Samoa occidentales":[[1900,"samoa_ch"],[1914,"samoa_de"],[9999,"samoa_nz"]],
 "Samoa orientales":[[1900,"samoa_ch"],[9999,"am_samoa"]],
 "Wallis-et-Futuna":"uvea",
 "Tuvalu":[[1892,"tuvalu_i"],[9999,"gilbert_ellice"]],
 "Gilbert":[[1892,"kiribati_i"],[9999,"gilbert_ellice"]],
 "Phoenix et Line":[[1916,null],[9999,"gilbert_ellice"]],
 "Nauru":[[1888,"nauru_i"],[1914,"german_ng"],[1942.65,"australia"],[1945.7,"japan"],[9999,"australia"]],
 "Îles Marshall":[[1885,"marshall_i"],[1914,"german_ng"],[9999,"nanyo"]],
 "Palaos":[[1885,"palau_ch"],[1899,"spain_mic"],[1914,"german_ng"],[9999,"nanyo"]],
 "Yap":[[1885,"yap"],[1899,"spain_mic"],[1914,"german_ng"],[9999,"nanyo"]],
 "Chuuk":[[1886,"chuuk_i"],[1899,"spain_mic"],[1914,"german_ng"],[9999,"nanyo"]],
 "Pohnpei":[[1100,null],[1628,"saudeleur"],[1886,"pohnpei_ch"],[1899,"spain_mic"],[1914,"german_ng"],[9999,"nanyo"]],
 "Kosrae":[[1886,"kosrae"],[1899,"spain_mic"],[1914,"german_ng"],[9999,"nanyo"]],
 "Guam":[[1668,"chamorro"],[1898,"spain_mic"],[1941.94,"usa"],[1944.6,"japan"],[9999,"usa"]],
 "Mariannes du Nord":[[1668,"chamorro"],[1899,"spain_mic"],[1914,"german_ng"],[9999,"nanyo"]],
 "Hawaï":[[1795,"hawaii_ch"],[1893,"hawaii_k"],[1898,"hawaii_rep"],[9999,"usa"]],
 "Société (Tahiti)":[[1025,null],[1788,"tahiti_ch"],[1880,"pomare"],[9999,"efo"]],
 "Marquises":[[1200,null],[1842,"marquesas"],[9999,"efo"]],
 "Tuamotu-Gambier":[[1050,null],[1880,"tuamotu_i"],[9999,"efo"]],
 "Australes":[[1100,null],[1889,"austral_i"],[9999,"efo"]],
 "Îles Cook":[[1888,"cook_i"],[1901,"britain"],[9999,"nz"]],
 "Niue":[[1900,"niue_i"],[1901,"britain"],[9999,"nz"]],
 "Pitcairn":[[1790,null],[9999,"pitcairn"]],
 "Rapa Nui":[[1888,"rapanui"],[9999,"chile"]],
 "Nouvelle-Zélande (île du Nord)":[[1250,null],[1840,"maori"],[9999,"nz_c"]],
 "Nouvelle-Zélande (île du Sud)":[[1250,null],[1840,"maori"],[9999,"nz_c"]],
 "Chatham":[[1450,null],[1835,"moriori"],[1842,"maori"],[9999,"nz_c"]],
 "Kermadec":[[1887,null],[9999,"nz_c"]]
};
// Dates : peuplement polynésien d'après les fiches (chronologie « courte » des datations de 2010–2011, discutée) ; Torres annexé par le Queensland en 1879 ; Phoenix et Line rattachées à la colonie entre 1916 et 1937.
// libellés particuliers par année (sinon : nom court de l'entité)
const LBL={
 "Nouvelle-Zélande (île du Nord)":[[1907,null],[9999,"Nouvelle-Zélande (dominion)"]],
 "Nouvelle-Zélande (île du Sud)":[[1907,null],[9999,"Nouvelle-Zélande (dominion)"]],
 "Territoire du Nord":[[1863,null],[1901,"Territoire du Nord (rattaché à l'Australie-Méridionale)"],[1911,"Territoire du Nord (administré par l'Australie-Méridionale)"],[9999,"Territoire du Nord"]],
 "Pohnpei":[[1100,"Pohnpei (avant les Saudeleur)"],[9999,null]],
 "Hawaï":[[1270,"Hawaï (peuplement daté entre 940 et 1266 selon les études)"],[9999,null]],
 "Rapa Nui":[[1200,"Rapa Nui (date de peuplement très discutée)"],[9999,null]],
 "Australie (est du 135e méridien)":"Nouvelle-Galles du Sud (revendication britannique)",
 "Australie (est du 129e méridien)":"Nouvelle-Galles du Sud (revendication)",
 "Australie-Occidentale":[[1829,null],[1901,"Australie-Occidentale (colonie)"],[9999,null]],
 "Nouvelle-Guinée du Nord-Est":[[1884,null],[1914,null],[1921,"Nouvelle-Guinée (occupation australienne)"],[9999,"Territoire de Nouvelle-Guinée (mandat australien)"]],
 "Archipel Bismarck":[[1914,null],[9999,"Archipel Bismarck (mandat australien)"]],
 "Bougainville":[[1914,null],[9999,"Bougainville (mandat australien)"]],
 "Nauru":[[1914,null],[1943,"Nauru (mandat, administration australienne)"],[1945,"Nauru (occupation japonaise, août 1942 – sept. 1945)"],[9999,"Nauru (mandat, administration australienne)"]],
 "Norfolk":[[1788,null],[1914,"Norfolk (bagne puis colonie britannique)"],[9999,"Norfolk (territoire australien)"]],
 "Îles Cook":[[1888,null],[1901,"Îles Cook (protectorat britannique)"],[9999,"Îles Cook (Nouvelle-Zélande)"]],
 "Niue":[[1900,null],[1901,"Niue (protectorat britannique)"],[9999,"Niue (Nouvelle-Zélande)"]],
 "Guam":[[1898,null],[1942,"Guam (États-Unis)"],[1944,"Guam (occupation japonaise, déc. 1941 – août 1944)"],[9999,"Guam (États-Unis)"]],
 "Nouvelle-Guinée occidentale":[[1885,null],[1962,null],[9999,"Nouvelle-Guinée occidentale (Indonésie)"]]
};
const LKN={}, LKS={}, LABELFIX={};
const LKM={};
const LANGWORDS={};
function histFlag(id,y){
 const B=["nsw","vdl","wa_c","sa_c","vic_c","qld_c","british_ng","bsip","fiji_col","gilbert_ellice","britain"];
 if(id==="aus_c"||id==="australia") return y>=1901?["_australia",0]:["_britain",1];
 if(id==="nz_c"||id==="nz"||id==="samoa_nz") return y>=1902?["_nz",0]:["_britain",1];
 if(B.includes(id)) return ["_britain",0];
 if(id==="new_hebrides") return ["_britain",1];
 if(id==="france"||id==="nc_fr"||id==="efo") return y<1794?["_white",1]:["_france",0];
 if(id==="spain"||id==="spain_mic") return ["_spain",1];
 if(id==="netherlands"||id==="dutch_ng") return ["_netherlands",0];
 if(id==="germany"||id==="german_ng"||id==="samoa_de") return y<1919?["_germany_emp",0]:["_germany",0];
 if(id==="japan"||id==="nanyo") return ["_japan",0];
 if(id==="usa"||id==="ttpi"||id==="am_samoa") return ["_usa",0];
 if(id==="chile") return ["_chile",0];
 if(id==="indonesia") return ["_indonesia",0];
 if(id==="hawaii_k"&&y>=1816) return ["_hawaii",1];
 if(id==="tonga_k"&&y>=1875) return ["Tonga",0];
 return null; }
function modSpecial(key,y,ref){
 const occ=(by,note)=>({ref,by,note});
 switch(key){
  case "Western New Guinea": return y<1962.6?occ("netherlands","Nouvelle-Guinée néerlandaise"):y<1963.35?occ("netherlands","Autorité exécutive temporaire des Nations unies (UNTEA), oct. 1962 – mai 1963"):occ("indonesia","Provinces indonésiennes (Acte de libre choix de 1969, contesté)");
  case "Hawaii": return occ("usa",y<1959?"Territoire des États-Unis":"État des États-Unis depuis 1959");
  case "Rapa Nui": return occ("chile","Territoire spécial chilien (île de Pâques)");
 }
 return null; }
