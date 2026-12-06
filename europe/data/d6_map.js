/* =====================================================================
   CORRESPONDANCE noms historical-basemaps → entités, par année ([[jusqu'à,id],…]).
   Erreurs connues des fonds corrigées ici (voir PLAN.md) : Bulgarie 1100 (byzantine 1018–1185), Perse 1815–1900 (russe après 1813),
   « Syria (France) » 1920–1938 (Anatolie), « Buwayhid » (Caucase), Pays-Bas autrichiens 1800 (annexés à la France en 1795).
   À partir de 1945, les États actuels renvoient à leur fiche « pays actuel » (M:Clé).
   ===================================================================== */
const M45=(id,k)=>[[1945.3,id],[9999,"M:"+k]];
const GS=[[1871.05,"german_states"],[9999,"germany"]], IS=[[1860.2,"italian_states"],[9999,"italy"]];
const NAMEMAP={
// ---- Ouest ----
"England":"england","English territory":"england","England and Ireland":"england","Angevin Empire":"angevin",
"Scotland":[[1707.3,"scotland"],[9999,"gb"]],"Celtic kingdoms":"ireland_g","Kingdom of Ireland":[[1801,"lordship_ireland"],[9999,"uk"]],
"United Kingdom":[[1801,"gb"],[1945.3,"uk"],[9999,"M:United Kingdom"]],"United Kingdom of Great Britain and Ireland":"uk",
"Ireland":[[1922.95,"uk"],[1945.3,"ireland"],[9999,"M:Ireland"]],
"Kingdom of France":"france","France":[[1848.15,"france"],[9999,"M:France"]],"Britany":[[1532.6,"brittany"],[9999,"france"]],
"Comté de Toulouse":"toulouse","Franche-Comté":[[1678.7,"spain"],[9999,"france"]],"Burgandy":[[1032.2,null],[9999,"hre"]],
"Navarre":[[1512.6,"navarre"],[9999,"spain"]],"León":[[1230.7,"leon"],[9999,"castile"]],
"Castilla":[[1516.1,"castile"],[9999,"spain"]],"Castile":[[1516.1,"castile"],[9999,"spain"]],"Castille":[[1516.1,"castile"],[9999,"spain"]],
"Aragón":[[1516.1,"aragon"],[9999,"spain"]],"Spain":[[1931.3,"spain"],[9999,"M:Spain"]],"Portugal":[[1910.76,"portugal"],[9999,"M:Portugal"]],
"Caliphate of Córdoba":"cordoba","Almoravid dynasty":"almoravid","Almohad Caliphate":"almohad","Granada":[[1492.01,"granada"],[9999,"castile"]],
// ---- Italie et Méditerranée ----
"Papal States":"papal","Venice":"venice","Venetia":[[1797.8,"venice"],[1866.8,"austria"],[9999,"italy"]],"Genoa":"genoa",
"Milan":[[1535.85,"milan"],[1706.7,"spain"],[9999,"austria"]],"Milano (Austria)":"austria","Lombardy":[[1796.4,"austria"],[1814.3,"france"],[1859.6,"austria"],[9999,"italy"]],
"Florence":"florence","Tuscany":[[1860.2,"florence"],[9999,"italy"]],"Lucca":IS,"Parma":IS,"Modena":IS,"Pontremoli":IS,
"Savoy":"savoy","Sardinia-Piedmont":"savoy","Kingdom of Sardinia":[[1861.2,"savoy"],[9999,"italy"]],
"Sardinia":[[1324,"sardinia_isl"],[1479,"aragon"],[1708.6,"spain"],[1717.6,"austria"],[1720.1,"spain"],[9999,"savoy"]],"Corsica":"corsica",
"Naples":[[1504,"naples"],[1707.5,"spain"],[1734.4,"austria"],[9999,"naples"]],
"Sicily":[[1409,"sicily"],[1713.3,"spain"],[1720.1,"savoy"],[1734.4,"austria"],[9999,"naples"]],
"Kingdom of the Two Sicilies":[[1861.2,"two_sicilies"],[9999,"italy"]],"Emirate of Sicily":"sicily_emirate",
"Duchy of Benevento":[[1077,"lombard_s"],[9999,"papal"]],
"Kingdom of Italy":"italy","Italy":M45("italy","Italy"),
"Cyprus":[[1191.4,"byzantium"],[1489.2,"cyprus_k"],[1571.6,"venice"],[1878.5,"ottoman"],[1960.6,"uk"],[9999,"M:Cyprus"]],
"Turkish Cypriot-administered area":"M:N. Cyprus","Dodecanese Islands":[[1912.4,"ottoman"],[1947.2,"italy"],[9999,"M:Greece"]],
// ---- Centre ----
"Holy Roman Empire":"hre","Duchy of Swabia":"hre","Swabia":GS,"Austrian Empire":"austria","Austrian Netherlands":[[1794.9,"austria"],[9999,"france"]],
"Austria Hungary":"austria_hungary","Austro-Hungarian Empire":"austria_hungary","Austria":[[1938.2,"austria_rep"],[1945.3,"germany"],[9999,"M:Austria"]],
"Prussia":[[1871.05,"prussia"],[9999,"germany"]],"Brandenburg":"prussia","East Prussia":"germany",
"Bavaria":[[1871.05,"bavaria"],[9999,"germany"]],"Saxony":[[1871.05,"saxony"],[9999,"germany"]],"Hanover":[[1866.7,"hanover"],[9999,"prussia"]],
"Anhalt":GS,"Baden":GS,"Württemberg":GS,"Mecklenburg-Schwerin":GS,"Mecklenburg-Strelitz":GS,"Oldenburg":GS,"Nassau":[[1866.7,"german_states"],[9999,"prussia"]],
"Electoral Hesse":[[1866.7,"german_states"],[9999,"prussia"]],"Grand Duchy of Hesse":GS,"Palatinate":GS,"Thuringia":GS,"Lippe-Detmold":GS,"Waldeck":GS,"Lübeck":GS,
"Holstein":[[1864.8,"denmark"],[9999,"prussia"]],"Schleswig":[[1864.8,"denmark"],[9999,"prussia"]],
"German Empire":"germany","Germany":M45("germany","Germany"),"Germany (France)":"germany","Germany (UK)":"germany","Germany (USA)":"germany","Germany (Soviet)":"germany",
"Saar Protectorate":"germany","West Germany":"frg","East Germany":"gdr","Danzig":null,
"Swiss Confederation":"switzerland","Republic of the Seven Zenden":"switzerland","Helvetic Republic":"switzerland","Switzerland":M45("switzerland","Switzerland"),
"Habsburg Netherlands":"habsburg_nl","Dutch Republic":"dutch_rep","Batavian Republic":"dutch_rep",
"Netherlands":[[1795.05,"dutch_rep"],[1945.3,"netherlands"],[9999,"M:Netherlands"]],"Belgium":M45("belgium","Belgium"),
"Luxembourg":[[1714.2,"habsburg_nl"],[1795.5,"austria"],[1815.4,"france"],[1945.3,"luxembourg"],[9999,"M:Luxembourg"]],
"Czechoslovakia":"czechoslovakia","Czech Republic":"M:Czechia","Slovakia":"M:Slovakia",
"Magyars":"hungary","Kingdom of Hungary":"hungary","Imperial Hungary":"hungary","Hungary":[[1918.85,"hungary"],[9999,"M:Hungary"]],
"Teutonic Knights":"teutonic",
// ---- Nord et Baltique ----
"Denmark-Norway":[[1100,"denmark"],[1523.5,"kalmar"],[9999,"denmark"]],"Denmark":M45("denmark","Denmark"),"Kalmar Union":"kalmar",
"Norway":M45("norway","Norway"),"Finnmark":"denmark","Sweden":M45("sweden","Sweden"),"Sweden–Norway":"sweden",
"Icelandic Commonwealth":"iceland","~Islande danoise":"denmark","Iceland":[[1918.95,"denmark"],[1945.3,"iceland"],[9999,"M:Iceland"]],
"Grand Duchy of Finland":"russia","Finland":M45("finland","Finland"),
"Samis":"sami","Sámi":"sami","Baltic tribes":"balts","Prussians":"balts","Kurs":"balts",
"Chuds":"finno_ugric","Karelians":"finno_ugric","Suomi":"finno_ugric","Finno-Ugric taiga hunter-gatherers":"finno_ugric","Siberians":"finno_ugric",
"Poland":[[1569.5,"poland"],[1795.9,"poland_lit"],[9999,"M:Poland"]],"Pomerania":"poland",
"Poland-Lithuania":[[1569.5,"poland"],[9999,"poland_lit"]],"Polish–Lithuanian Commonwealth":"poland_lit","Republic of Kraków":"poland",
"Lithuania":[[1569.5,"lithuania"],[9999,"M:Lithuania"]],"Estonia":"M:Estonia","Latvia":"M:Latvia",
// ---- Est et steppes ----
"Kyivan Rus":"kyiv_rus","Kievan Rus":"kyiv_rus","Principality of Kyiv":"rus_princ","Principality of Polotsk":"rus_princ",
"Principality of Vladimir-Suzdal":"rus_princ","Other Rus Principalities":"rus_princ","Pskov":"rus_princ","Ryazan":[[1521,"rus_princ"],[9999,"moscow"]],
"Principality of Novgorod":"novgorod","Novgorod":[[1478.1,"novgorod"],[9999,"moscow"]],"Novgorod-Seversky":"moscow",
"Principality of Galicia-Volhynia":"galicia_volhynia","Grand Duchy of Moscow":"moscow","Tsardom of Muscovy":"muscovy","Russian Empire":"russia",
"USSR":"ussr","White Russia":"ussr","South Russia":null,"Russia":"M:Russia","Byelarus":"M:Belarus","Ukraine":"M:Ukraine",
"Moldova":[[1600,"moldavia"],[9999,"M:Moldova"]],
"Golden Horde":"golden_horde","Khanate of the Golden Horde":"golden_horde","Blue Horde":"golden_horde","White Horde":"golden_horde",
"Crimean Khanate":"crimea","Kazan Khanate":"kazan","Astrakhan Khanate":"astrakhan","Nogai Horde":"nogai",
"Cuman Khanates":"cumans","Cuman-Kipchak confederation":"cumans","Kimek-Kipchak khaganate":"cumans","Peshemegs":"pechenegs","Khazars":"khazars",
"Volga Bulgars":"volga_bulgaria","Karakalpaks":"steppe_g","Quazaq Khanate":"steppe_g","central Asian khanates":"steppe_g",
// ---- Balkans, Byzance, Ottomans ----
"Byzantine Empire":"byzantium","Trebizond":"trebizond",
"Bulgar Khanate":[[1018.5,"bulgaria"],[1185.8,"byzantium"],[1396.8,"bulgaria"],[9999,"ottoman"]],"Bulgaria":M45("bulgaria","Bulgaria"),
"Raška":"serbia","Serbia":[[1918.9,"serbia"],[9999,"M:Serbia"]],"Montenegro":[[1918.9,"montenegro"],[9999,"M:Montenegro"]],
"Bosnia":"bosnia","Bosnia-Herzegovina":"austria_hungary","Bosnia and Herzegovina":"M:Bosnia and Herz.",
"Croatia":[[1102,"croatia"],[1526,"hungary"],[9999,"M:Croatia"]],"Slovenia":"M:Slovenia","Macedonia":"M:Macedonia",
"Albania":M45("albania","Albania"),"Greece":M45("greece","Greece"),"Romania":M45("romania","Romania"),"Principality of Wallachia":"wallachia",
"Yugoslavia":"yugoslavia",
"Ottoman Empire":"ottoman","Ottoman Sultanate":[[1922.87,"ottoman"],[9999,"turkey"]],"~Zone italienne d'Anatolie":[[1921.5,"italy"],[9999,"turkey"]],"~Anatolie orientale":[[1920.92,"armenia"],[9999,"turkey"]],"Republic of Turkey":"turkey","Turkey":M45("turkey","Turkey"),
"Syria (France)":[[1923.8,"ottoman"],[9999,"turkey"]],
"Seljuk Empire":"rum","Seljuk Caliphate":[[1308,"rum"],[9999,"beyliks"]],"Beylik of Aydin":"beyliks","Emirate of the White Sheep Turks":"beyliks",
// ---- Caucase ----
"Kingdom of Georgia":"georgia","Georgia":[[1800,"georgia"],[1918.4,"russia"],[1921.15,"georgia"],[1991.7,"ussr"],[9999,"M:Georgia"]],
"Armenia":[[1300,"armenia"],[1918.4,"russia"],[1920.92,"armenia"],[1991.7,"ussr"],[9999,"M:Armenia"]],
"Azerbaijan":[[1918.4,"russia"],[1920.3,"azerbaijan"],[1991.7,"ussr"],[9999,"M:Azerbaijan"]],
"Shirvan":"shirvan","Alans":[[1050,"caucasus_g"],[9999,"cumans"]],"Arran":"caucasus_g","Artsakh":"caucasus_g","Goghtn":"caucasus_g","Syunik":"caucasus_g","Tashir":"caucasus_g",
"Khundzi":"caucasus_g","Durdzuks":"caucasus_g","Leks":"caucasus_g","Maskat":"caucasus_g","Kakheti-Hereti":"caucasus_g","Emirate of Tiflis":"caucasus_g","Derbent":"caucasus_g",
"~Caucase du Nord":"caucasus_g","Buwayhid Emirates":"caucasus_g",
// ---- Puissances extérieures (territoires en Europe : hachurés) ----
"Ilkhanate":"ilkhanate","Timurid Empire":"timurid","Safavid Empire":"safavid","Persia":[[1813.8,"persia"],[9999,"russia"]],"Mamluke Sultanate":"mamluk"
};
const LBL={
"Ilkhanate":"Ilkhanat","Timurid Empire":"Timourides","Mamluke Sultanate":"Mamelouks","Safavid Empire":"Safavides",
"Bosnia":"Royaume de Bosnie",
"Alans":[[1050,null],[9999,"Coumans"]],"~Zone italienne d'Anatolie":[[1921.5,"Zone d'occupation italienne (Antalya)"],[9999,null]],"~Anatolie orientale":[[1920.92,"République d'Arménie (territoires revendiqués)"],[9999,null]],"Ottoman Sultanate":[[1922.87,null],[9999,null]],"Ukraine":[[1991.65,"RSS d'Ukraine"],[9999,null]],
"Habsburg Netherlands":[[1556,"Pays-Bas des Habsbourg"],[9999,"Pays-Bas espagnols"]],"Prussia":[[1701,"Duché de Prusse"],[9999,null]],"Luxembourg":[[1556,"Pays-Bas des Habsbourg"],[1714.2,"Pays-Bas espagnols"],[1795.5,"Pays-Bas autrichiens"],[1815.4,null],[9999,null]],"Austrian Netherlands":[[1794.9,"Pays-Bas autrichiens"],[9999,null]],
"Grand Duchy of Finland":"Grand-duché de Finlande (Empire russe)","Ireland":[[1922.95,null],[1945.3,"Irlande"],[9999,null]],
"Kingdom of Ireland":[[1801,"Royaume d'Irlande (couronne britannique)"],[9999,null]],
"Burgandy":[[1032.2,"Royaume de Bourgogne (Arles)"],[9999,"Royaume d'Arles (Empire)"]],
"Celtic kingdoms":"Royaumes gaéliques d'Irlande","English territory":"Angleterre","England and Ireland":"Angleterre et Irlande",
"Denmark-Norway":[[1100,"Danemark"],[1523.5,"Union de Kalmar"],[9999,"Danemark-Norvège"]],"Sweden–Norway":"Suède-Norvège","Finnmark":"Finnmark (Danemark-Norvège)",
"~Islande danoise":"Islande (couronne danoise)","Iceland":[[1918.95,"Islande (Danemark)"],[1945.3,"Islande"],[9999,null]],
"Poland-Lithuania":[[1569.5,"Pologne-Lituanie (union personnelle)"],[9999,"République des Deux Nations"]],"Pomerania":"Poméranie (suzeraineté polonaise)",
"Republic of Kraków":"Ville libre de Cracovie","Danzig":"Ville libre de Dantzig","South Russia":"Russie du Sud (Armées blanches)",
"Pskov":"République de Pskov","Principality of Polotsk":"Principauté de Polotsk","Principality of Vladimir-Suzdal":"Vladimir-Souzdal","Principality of Kyiv":"Principauté de Kiev",
"Ryazan":[[1400,"Principautés russes (vassales de la Horde d'Or)"],[1521,"Principauté de Riazan"],[9999,null]],"Novgorod-Seversky":"Novgorod-Severski (Moscou)",
"Bosnia-Herzegovina":"Bosnie-Herzégovine (administrée par l'Autriche-Hongrie)","Bulgar Khanate":[[1185.8,null],[1396.8,"Second Empire bulgare"],[9999,null]],
"Batavian Republic":"République batave","Helvetic Republic":"République helvétique","Republic of the Seven Zenden":"Valais (allié des Suisses)",
"Austrian Netherlands":[[1794.9,"Pays-Bas autrichiens"],[9999,null]],"Franche-Comté":[[1678.7,"Franche-Comté (Espagne)"],[9999,null]],
"Milano (Austria)":"Milanais (Autriche)","Lombardy":[[1796.4,"Milanais (Autriche)"],[1814.3,"République italienne (France)"],[1859.6,"Lombardie-Vénétie"],[9999,null]],
"Venetia":[[1797.8,null],[1866.8,"Vénétie (Autriche)"],[9999,null]],
"Germany (France)":"Zone d'occupation française","Germany (UK)":"Zone d'occupation britannique","Germany (USA)":"Zone d'occupation américaine","Germany (Soviet)":"Zone d'occupation soviétique",
"Saar Protectorate":"Sarre (protectorat français)","East Prussia":"Prusse-Orientale","Austria":[[1938.2,null],[1945.3,"Autriche (annexée)"],[9999,null]],
"Holstein":[[1864.8,"Holstein (duc : roi de Danemark)"],[9999,null]],"Schleswig":[[1864.8,"Schleswig (Danemark)"],[9999,null]],
"Syria (France)":[[1923.8,"Anatolie (gouvernement d'Ankara)"],[9999,null]],"Seljuk Empire":"Seldjoukides","Emirate of the White Sheep Turks":"Aq Qoyunlu (Moutons blancs)",
"Buwayhid Emirates":"Principautés et émirats du Caucase","~Caucase du Nord":"Peuples du Caucase du Nord","Teutonic Knights":"État de l'ordre Teutonique",
"Siberians":"Peuples ouraliens du Nord-Est","Persia":[[1813.8,"Khanats du Caucase (Perse)"],[9999,null]],
"Kingdom of the Two Sicilies":[[1816.95,"Royaumes de Naples et de Sicile"],[9999,null]],"Duchy of Swabia":"Duché de Souabe (Empire)",
"Sardinia":[[1324,"Judicats de Sardaigne"],[9999,null]],"Sicily":[[1409,null],[1713.3,"Sicile (Espagne)"],[1720.1,"Sicile (Savoie)"],[9999,null]],
"Naples":[[1504,null],[1707.5,"Naples (Espagne)"],[1734.4,"Naples (Autriche)"],[9999,null]],"Milan":[[1535.85,null],[1706.7,"Milanais (Espagne)"],[9999,"Milanais (Autriche)"]],
"Imperial Hungary":"Royaume de Hongrie","Magyars":"Hongrie"
};
const LKN={}, LKS={}, LABELFIX={};
const LKM={"Crimea":"Ukraine","N. Cyprus":"Cyprus"};
const LANGWORDS={};
function histFlag(id,y){ return null; }
// Territoires dont le statut actuel est contesté : présentation des faits, sans trancher (voir les fiches pays).
// Occupations et dominations des États rattachés à leur fiche « pays actuel » (M:Clé) avant 1945.
const OCC={
 "France":[[1940.47,1944.7,"nazi","Occupation allemande (zone nord dès juin 1940, ensemble du territoire à partir de novembre 1942) ; régime de Vichy"]],
 "Poland":[[1939.7,1945.1,"nazi","Occupation allemande ; l'est du pays est occupé par l'URSS de septembre 1939 à juin 1941 (pacte germano-soviétique)"]],
 "Lithuania":[[1940.45,1941.48,"ussr_power","Occupation puis annexion par l'URSS (juin–août 1940)"],[1941.48,1944.6,"nazi","Occupation allemande"]],
 "Latvia":[[1940.45,1941.5,"ussr_power","Occupation puis annexion par l'URSS (juin–août 1940)"],[1941.5,1944.8,"nazi","Occupation allemande"]],
 "Estonia":[[1940.45,1941.6,"ussr_power","Occupation puis annexion par l'URSS (juin–août 1940)"],[1941.6,1944.75,"nazi","Occupation allemande"]],
 "Hungary":[[1944.2,1945.3,"nazi","Occupation allemande (mars 1944), puis conquête soviétique (fin des combats en avril 1945)"]],
 "Ukraine":[[1922.98,1991.65,"ussr","République socialiste soviétique d'Ukraine, membre de l'URSS"]]
};
function modSpecial(key,y,ref){
 const occ=(r,by,note,lab)=>({ref:r,by,note,lab});
 for(const [a,z,by,note] of (OCC[key]||[])) if(y>=a&&y<z) return occ(ref,by,note);
 switch(key){
  case "Crimea": if(y>=2014.2) return occ("M:Ukraine","russia_fed","Crimée : territoire ukrainien sous contrôle russe depuis 2014 ; son annexion par la Russie (mars 2014) n'est pas reconnue par l'Assemblée générale de l'ONU (résolution 68/262) ni par la plupart des États.","Crimée");
   return {ref:"M:Ukraine",lab:"Crimée"};
  case "N. Cyprus": return occ("M:Cyprus","turkey","Nord de Chypre : administré depuis 1974 par les autorités chypriotes turques ; la « République turque de Chypre du Nord » (proclamée en 1983) n'est reconnue que par la Turquie, et le Conseil de sécurité de l'ONU a jugé sa proclamation juridiquement invalide (résolution 541).","Chypre du Nord");
 }
 return null; }

// Couleur des pays actuels = couleur de l'État historique correspondant (continuité visuelle d'une époque à l'autre)
const MCOL={"France":"france","Spain":"spain","Portugal":"portugal","United Kingdom":"uk","Ireland":"ireland","Germany":"germany","Italy":"italy","Austria":"austria_rep","Hungary":"hungary","Poland":"poland","Czechia":"czechoslovakia","Russia":"russia_fed","Ukraine":"ukraine","Belarus":"belarus","Moldova":"moldova","Lithuania":"lithuania","Latvia":"latvia","Estonia":"estonia","Finland":"finland","Sweden":"sweden","Norway":"norway","Denmark":"denmark","Iceland":"iceland","Netherlands":"netherlands","Belgium":"belgium","Luxembourg":"luxembourg","Switzerland":"switzerland","Greece":"greece","Bulgaria":"bulgaria","Romania":"romania","Serbia":"serbia","Montenegro":"montenegro","Albania":"albania","Croatia":"croatia","Slovenia":"slovenia","Bosnia and Herz.":"bosnia","Macedonia":"north_macedonia","Kosovo":"kosovo","Turkey":"turkey","Georgia":"georgia","Armenia":"armenia","Azerbaijan":"azerbaijan","Malta":"malta"};
