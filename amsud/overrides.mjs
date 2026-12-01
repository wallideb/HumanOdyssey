// Corrections de géométrie par instantané (lon/lat, approximatives) appliquées dans l'ordre : chaque entrée efface ce qui est sous elle puis s'ajoute.
// [nom, anneau] ou [nom, {from:'s1530', name:'Inca Empire', clip:[ouest,sud,est,nord]}]
export const BASE={1200:'s1279',1470:'s1400',1550:'s1530',1600:'s1650',1825:'s1880',1830:'s1880'};
const NORTH_FIX=[[-60,-4.2],[-45.2,-4.2],[-45.2,2.4],[-60,2.4]];
const PANAMA_COL=["Colombia",{from:'sa_countries',name:'Panama',prop:'name'}];
const MUISCA=["Muisca",[[-74.5,4.2],[-72.8,4.2],[-72.6,6.4],[-73.6,6.8],[-74.5,5.6]]];
const TUPI=["Tupi-Guarani",[[-30,-1],[-44,-1.5],[-44.5,-3.2],[-40.5,-3.6],[-37.3,-4.9],[-39.8,-8],[-41.2,-12],[-41.6,-16],[-42.6,-20],[-45.6,-22.5],[-48.7,-24.6],[-48.6,-26],[-30,-26]]];
const GUARANI=["Tupi-Guarani",[[-58.6,-20.5],[-53.2,-21],[-52.4,-26.5],[-54.6,-30],[-57.6,-30.2],[-58.9,-27.3]]];
const MAPU=(n)=>["Wallmapu (Mapuche)",[[-75,-n],[-71.1,-n],[-71.1,-42.2],[-75,-42.2]]];
const PRE=[MUISCA,TUPI,GUARANI,MAPU(36.2)];
export const OVR={
 '1000':[...PRE],'1200':[...PRE],'1400':[...PRE],
 '1470':[...PRE,["Inca Empire",{from:'s1530',name:'Inca Empire',clip:[-82,-18.5,-62,-2.8]}]],
 '1530':[...PRE],
 '1550':[GUARANI,MAPU(37.6),
  ["Viceroyalty of Peru",{from:'s1530',name:'Inca Empire',clip:[-90,-38.5,-60,3]}],
  ["Viceroyalty of Peru",[[-77.8,0.8],[-72.8,0.8],[-72.2,4.5],[-73.4,7.6],[-75.6,8.6],[-77.4,6.4]]],
  ["Vilcabamba",[[-74.1,-12.4],[-72.7,-12.4],[-72.7,-13.35],[-74.1,-13.35]]],
  ["Portuguese Brazil",[[-34,-4.6],[-37.3,-4.9],[-39.8,-8],[-41.2,-12],[-41.6,-16],[-42.6,-20],[-45.6,-22.5],[-48.7,-24.6],[-48.6,-26],[-30,-26],[-30,-4.6]]],
  ["Río de la Plata",[[-58.6,-24.3],[-56.6,-24.3],[-56.6,-26.6],[-58.6,-26.6]]]],
 '1600':[["Amazon hunter-gatherers",NORTH_FIX],GUARANI,MAPU(37.6)],
 '1650':[["Amazon hunter-gatherers",NORTH_FIX],MAPU(37.6),
  ["Portuguese Brazil",[[-52.5,-0.3],[-48.6,-0.3],[-47.6,-1.6],[-48.4,-3.6],[-52.5,-2.6]]],
  ["Dutch Brazil",[[-41.5,-2.6],[-30,-2.6],[-30,-10.8],[-37.3,-10.8],[-38.7,-8.3],[-40.5,-5]]]],
 '1715':[MAPU(37.6)],'1783':[MAPU(37.6)],'1800':[MAPU(37.6)],'1815':[MAPU(37.6)],
 '1880':[PANAMA_COL], '1900':[PANAMA_COL],
 '1830':[PANAMA_COL,
  ["Chaco peoples",[[-64.2,-19.4],[-59,-19.4],[-58,-24],[-58.8,-27.4],[-61.6,-28.6],[-64.2,-25]]],
  ["Paraguay",{from:'s1815',name:'Paraguay'}],
  ["Wallmapu (Mapuche)",[[-74.5,-37.6],[-71.2,-37.6],[-71.2,-39.7],[-74.5,-39.7]]],
  ["Pampa and Patagonia peoples",[[-71.2,-34.6],[-65,-33.8],[-61,-35.3],[-57.4,-36.3],[-52,-40],[-52,-58],[-78,-58],[-78,-43.6],[-72,-43.6],[-71.2,-39.7]]]]
};
OVR['1825']=OVR['1830'];
