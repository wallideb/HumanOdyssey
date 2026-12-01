// ---------- correspondances jeu de données (historical-basemaps) → entités ----------
const NAMEMAP={
"Tiahuanaco Empire":[[1150,"tiwanaku"],[9999,"aymara_k"]],"Huari Empire":[[1100,"wari"],[9999,"andean_ch"]],"Chimú Empire":"chimu","Aymara kingdoms":[[1478,"aymara_k"],[9999,"inca"]],"Andean states and chiefdoms":"andean_ch","Inca Empire":[[1533,"inca"],[9999,"peru_v"]],"Vilcabamba":[[1572,"vilcabamba"],[9999,"peru_v"]],
"Amazon hunter-gatherers":"amazon","Savanna hunter-gatherers":"savanna","Pampas cultures":"pampa_pat","Pampa and Patagonia peoples":"pampa_pat","Patagonian shellfish and marine mammal hunters":"fuegians",
"Andean hunter-gatherers":"andean_hg","Caribbean hunter-gatherers":"caribbean","Shuar":"shuar","Chaco peoples":"chaco","Muisca":"muisca","Tupi-Guarani":"tupi","Wallmapu (Mapuche)":"mapuche",
"Viceroyalty of New Spain":"terra_firme","Viceroyalty of Peru":[[1825,"peru_v"],[9999,"M:Peru"]],"Río de la Plata":"peru_v","Portuguese Brazil":"brazil_pt","Dutch Brazil":[[1630,"brazil_pt"],[1654,"dutch_brazil"],[9999,"brazil_pt"]],
"Essequibo":[[1616,"caribbean"],[9999,"guyane_nl"]],"Surinam":[[1650,"caribbean"],[9999,"guyane_nl"]],"Guyana (Netherlands)":"guyane_nl","Guiana":"guyane_nl","Dutch Guiana":"guyane_nl","Suriname":"guyane_nl",
"British Guiana":[[1814,"guyane_nl"],[9999,"guyane_gb"]],"Guyana":"guyane_gb","Cayenne":[[1643,"caribbean"],[9999,"guyane_fr"]],"French Guiana":"guyane_fr",
"Viceroyalty of Brazil":[[1822,"brazil_pt"],[9999,"brazil_emp"]],"Kingdom of Brazil":[[1822,"brazil_pt"],[1889,"brazil_emp"],[9999,"M:Brazil"]],"Brazil":"M:Brazil",
"Viceroyalty of New Granada":[[1819,"ngranada_v"],[9999,"gran_colombia"]],"Viceroyalty of the Río de la Plata":"plata_v","United Provinces of the Río de la Plata":"upr",
"Paraguay":[[1870,"paraguay_c"],[9999,"M:Paraguay"]],"Argentina":[[1861,"upr"],[9999,"M:Argentina"]],
"Colombia":[[1831,"gran_colombia"],[9999,"M:Colombia"]],"Venezuela":[[1830,"gran_colombia"],[9999,"M:Venezuela"]],"Ecuador":[[1830,"gran_colombia"],[9999,"M:Ecuador"]],
"Peru":[[1836,"M:Peru"],[1839,"peru_bolivia"],[9999,"M:Peru"]],"Bolivia":[[1836,"M:Bolivia"],[1839,"peru_bolivia"],[9999,"M:Bolivia"]],
"Chile":"M:Chile","Uruguay":[[1828,"brazil_emp"],[9999,"M:Uruguay"]],"Panama":"M:Panama"};
const LBL={"Inca Empire":[[1533,null],[1542,"Nouvelle-Castille (conquête espagnole du Pérou)"],[9999,"Vice-royauté du Pérou"]],"Vilcabamba":[[1572,null],[9999,"Vice-royauté du Pérou"]],"Huari Empire":[[1001,null],[1100,"Empire wari (déclin)"],[9999,"Chefferies andines (après Wari)"]],"Tiahuanaco Empire":[[1001,null],[1150,"Tiwanaku (déclin)"],[9999,"Royaumes aymaras (après Tiwanaku)"]],"Aymara kingdoms":[[1478,null],[9999,"Tawantinsuyu (empire inca)"]],"Viceroyalty of New Spain":[[1600,"Terre Ferme (gouvernorats espagnols)"],[1739,"Province de Venezuela"],[9999,null]],"Río de la Plata":"Gouvernorat du Río de la Plata (Asunción)",
 "Kingdom of Brazil":[[1822,"Royaume-Uni de Portugal et du Brésil"],[1889,"Empire du Brésil"],[9999,null]],"British Guiana":[[1814,"Guyane néerlandaise (Essequibo, Demerara, Berbice)"],[9999,"Guyane britannique"]],
 "Guyana":"Guyane britannique","Suriname":"Guyane néerlandaise (Suriname)","Dutch Guiana":"Guyane néerlandaise (Suriname)","Surinam":[[1650,null],[1667,"Suriname (colonie anglaise, 1650–1667)"],[9999,"Suriname néerlandais"]],"Essequibo":"Essequibo néerlandais","Cayenne":"Cayenne (France)","French Guiana":"Guyane française",
 "Argentina":[[1831,"Provinces-Unies du Río de la Plata"],[1861,"Confédération argentine"],[9999,null]],"Colombia":[[1831,"Grande-Colombie"],[9999,null]],"Venezuela":[[1830,"Grande-Colombie"],[9999,null]],"Ecuador":[[1830,"Grande-Colombie"],[9999,null]]};
const LKN={"Inca Empire":"peru","Viceroyalty of Peru":"peru","Peru":"peru","Tiahuanaco Empire":"bolivia","Aymara kingdoms":"bolivia","Bolivia":"bolivia",
 "Portuguese Brazil":"brazil","Viceroyalty of Brazil":"brazil","Kingdom of Brazil":"brazil","Brazil":"brazil","Viceroyalty of New Granada":"colombia","Colombia":"colombia",
 "Viceroyalty of New Spain":"venezuela","Venezuela":"venezuela","Viceroyalty of the Río de la Plata":"argentina","United Provinces of the Río de la Plata":"argentina","Argentina":"argentina",
 "Paraguay":"paraguay","Essequibo":"guyana","British Guiana":"guyana","Guyana":"guyana","Surinam":"suriname","Guyana (Netherlands)":"suriname","Guiana":"suriname","Dutch Guiana":"suriname","Suriname":"suriname",
 "Cayenne":"guyane_fr","French Guiana":"guyane_fr","Chile":"chile","Ecuador":"ecuador","Uruguay":"uruguay","Panama":"panama","Wallmapu (Mapuche)":"mapuche","Pampa and Patagonia peoples":"pampa_pat","Pampas cultures":"pampa_pat"};
const LKS={"1825":{"Colombia":"gran_colombia","Venezuela":"gran_colombia","Ecuador":"gran_colombia","Uruguay":"brazil"}};
const LKM={"Brazil":"brazil","Peru":"peru","Colombia":"colombia","Venezuela":"venezuela","Argentina":"argentina","Paraguay":"paraguay","Guyana":"guyana","Suriname":"suriname","French Guiana":"guyane_fr",
 "Chile":"chile","Bolivia":"bolivia","Ecuador":"ecuador","Uruguay":"uruguay","Panama":"panama","Trinidad and Tobago":"trinidad","Falkland Is.":"falklands"};
const LABELFIX={};
const LANGWORDS=[["Espagnol","es"],["espagnol","es"],["Portugais","pt"],["portugais","pt"],["Quechua","qu"],["quechua","qu"],["Aymara","ay"],["aymara","ay"],["Guarani","gn"],["guarani","gn"],["Anglais","en"],["anglais","en"],["Néerlandais","nl"],["néerlandais","nl"],["Français","fr"],["français","fr"]];
function histFlag(id,y){
 const F={britain:"_britain",netherlands:"_netherlands",usa:"_usa"};
 if(F[id]) return [F[id],0];
 if(id==="france"||id==="guyane_fr") return y<1794?["_white",1]:["_france",0];
 if(id==="portugal"||id==="brazil_pt") return y<1910?["_portugal_mon",1]:["_portugal",0];
 if(id==="spain"||id==="peru_v"||id==="ngranada_v"||id==="plata_v"||id==="terra_firme") return ["_spain",1];
 if(id==="guyane_nl"||id==="dutch_brazil") return ["_netherlands",0];
 if(id==="guyane_gb") return ["_britain",0];
 if(id==="paraguay_c"&&y>=1842) return ["Paraguay",1];
 if(id==="upr"&&y>=1818) return ["Argentina",1];
 return null; }
function modSpecial(key,y,ref){
 const occ=(by,note)=>({ref,by,note});
 switch(key){
  case "French Guiana": return occ("france",y<1946?"Colonie française (bagne de 1852 à 1946)":"Département français d'outre-mer depuis 1946");
  case "Falkland Is.": return y>=1982.25&&y<1982.5?{ref,by:"M:Argentina",note:"Occupation argentine (avril–juin 1982)"}:occ("britain","Territoire britannique (1833) revendiqué par l'Argentine");
  case "Panama": return y<1999?{ref,note:"Zone du canal sous contrôle des États-Unis jusqu'au 31 décembre 1999"}:null;
 }
 return null; }
