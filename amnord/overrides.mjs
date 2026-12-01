// Corrections de géométrie par instantané (lon/lat, tracés indicatifs) appliquées dans l'ordre : chaque entrée efface ce qui est sous elle puis s'ajoute.
// [nom, anneau] ou [nom, {from:'s1492', name:'…', clip:[ouest,sud,est,nord]}] ou [nom, {from:'s1492', all:true, clip:[…]}] (copie toutes les entités de la zone avec leur nom)
export const BASE={};
// Culture mississippienne (vallée du Mississippi et Sud-Est), d'après les cartes publiées de son extension (indicatif)
const MISS=["Mississippian",[[-91.6,40.2],[-88.5,40.6],[-86.2,38.4],[-84.2,36.9],[-81.3,35.6],[-80.6,33.4],[-82.2,31.2],[-85.2,30.2],[-89.5,30.3],[-91.6,31.2],[-92.6,33.5],[-92.3,36.6]]];
// Puebloans ancestraux (Four Corners : Chaco, Mesa Verde, Kayenta)
const ANAS=["Ancestral Puebloans",[[-112.3,37.6],[-108.9,38.2],[-106.4,37.4],[-106.2,35.3],[-107.6,34.4],[-110.6,34.6],[-112.2,35.6]]];
// Pueblos après les migrations vers le Rio Grande, Zuni et Hopi (fin XIIIe–XIVe s.)
const PUEB=["Pueblos",[[-110.9,36.3],[-108.6,35.6],[-105.3,36.9],[-105.2,33.9],[-107.1,33.6],[-108.9,34.7],[-110.9,35.4]]];
// Hohokams (bassins de la Gila et de la Salt)
const HOHO=["Hohokam",[[-113.1,33.9],[-111.0,34.0],[-110.2,32.9],[-110.4,31.6],[-112.4,31.9]]];
// Établissements norrois du Groenland (Eystribyggð et Vestribyggð)
const NORSE_E=["Norse Greenland",[[-49.4,62.0],[-46.9,61.9],[-44.3,60.6],[-44.6,59.95],[-46.4,60.4],[-48.6,61.0]]];
const NORSE_W=["Norse Greenland W",[[-51.9,64.9],[-49.6,65.0],[-49.6,63.8],[-51.4,63.8]]];
const EARLY=[MISS,ANAS,HOHO,NORSE_E,NORSE_W];
export const OVR={
 '1000':[...EARLY],
 '1200':[...EARLY],
 '1400':[["",{from:'s1492',all:true,clip:[-106,7,-82,23.6]}],MISS,PUEB,HOHO,NORSE_E,NORSE_W],
};
