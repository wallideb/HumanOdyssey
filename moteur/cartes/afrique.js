/* Adaptateur de la carte « Afrique » (chargé après les données, avant le moteur).
   L'Afrique est la première carte du projet : ses données n'ont pas de d0_config.js et son modèle de noms diffère
   (COLMAP pour les instantanés coloniaux, PLBL/TR pour les libellés, EVENTS + EVX en parallèle, sources UNESCO « u1 »…« u8 »).
   Tout ce qui lui est propre est ici ; le moteur lui-même est celui des cinq autres cartes. */
const UNESCO={u1:"vol. I, Méthodologie et préhistoire africaine",u2:"vol. II, Afrique ancienne",u3:"vol. III, L'Afrique du VIIe au XIe siècle",u4:"vol. IV, L'Afrique du XIIe au XVIe siècle",u5:"vol. V, L'Afrique du XVIe au XVIIIe siècle",u6:"vol. VI, L'Afrique au XIXe siècle jusque vers les années 1880",u7:"vol. VII, L'Afrique sous domination coloniale, 1880-1935",u8:"vol. VIII, L'Afrique depuis 1935"};
const UNESCO_URL="https://en.unesco.org/general-history-africa";
/* sources « u1 »…« u8 » : [libellé, URL, suffixe] (format REFS du moteur) */
const REFS={}; for(const k in UNESCO) REFS[k]=["UNESCO, Histoire générale de l'Afrique, "+UNESCO[k],UNESCO_URL," (libre accès)"];
const SHORT={morocco:"Maroc",algiers:"Alger",tunis:"Tunis",tripoli:"Tripoli",egypt:"Égypte",funj:"Sennar",darfur:"Darfour",wadai:"Ouaddaï",baguirmi:"Baguirmi",bornu:"Kanem-Bornou",hausa:"Cités haoussa",sokoto:"Sokoto",air:"Aïr",damagaram:"Damagaram",songhai_dendi:"Dendi",arma:"Arma (Tombouctou)",mali:"Mandingues",segou:"Ségou",kaarta:"Kaarta",mossi:"Mossi",kong:"Kong",wolof:"Wolof",futatoro:"Fouta-Toro",futajallon:"Fouta-Djalon",toucouleur:"Toucouleur",samori:"Wassoulou",akan:"Akan",asante:"Ashanti",fante:"Fanti",dahomey:"Dahomey",oyo:"Oyo",yoruba_c:"États yoruba",benin:"Bénin (Edo)",borgu:"Borgou",niger_delta:"Delta du Niger",kongo:"Kongo",kasanje:"Kasanje",ovimbundu:"Ovimbundu",teke:"Téké",yaka:"Yaka",kuba:"Kuba",luba:"Luba",lunda:"Lunda",kazembe:"Kazembe",yeke:"Yeke (Msiri)",tippu:"Tippu Tip",rozvi:"Rozvi",shona:"Shona",lozi:"Lozi",ndebele:"Ndébélé",ngwato:"Bamangwato",ngoni:"Ngoni",zulu:"Zoulous",xhosa:"Xhosa",sotho:"Sotho",swazi:"Swazi",cape:"Colonie du Cap",transvaal:"Transvaal",orange:"Orange",union_sa:"Union sud-africaine",nyamwezi:"Mirambo",buganda:"Buganda",bunyoro:"Bunyoro",nkore:"Ankole",rwanda:"Rwanda",burundi:"Burundi",zanzibar:"Zanzibar",somali:"Sultanats somalis",ethiopia:"Éthiopie",oromo:"Oromo",awsa:"Awsa",harar:"Harar",merina:"Merina",malagasy:"Royaumes malgaches",liberia:"Liberia",rabih:"Rabah",mahdiyya:"État mahdiste"};
Object.assign(SHORT,SHORTX);
const TR={"Delagoa Bay":"Baie de Delagoa","Portuguese Guinea":"Guinée portugaise","Portuguese East Africa":"Afrique orientale portugaise","Natal":"Natal","Griqualand West":"Griqualand occidental","Angola (Portugal)":"Angola","Algeria (FR)":"Algérie","Gold Coast (GB)":"Gold Coast","Ivory Coast":"Côte d'Ivoire (comptoirs)","Gambia":"Gambie","Senegal (FR)":"Sénégal","Spanish Guinea":"Guinée espagnole","Ottoman Empire":"Empire ottoman"};
const LANGWORDS=[["Arabe","ar"],["Français","fr"],["français","fr"],["Anglais","en"],["anglais","en"],["Portugais","pt"],["Espagnol","es"],["Swahili","sw"],["swahili","sw"],["Amharique","am"],["Somali","so"],["Kinyarwanda","rw"],["Kirundi","rn"],["Malgache","mg"],["Haoussa","ha"],["tamazight","ber"],["Sesotho","st"],["setswana","tn"],["Swati","ss"],["chichewa","ny"],["Sango","sg"],["sango","sg"],["Comorien","km"],["Créole","créole"]];
/* événements : fusion de EVENTS (texte) et EVX (type, lieu, fin) au format commun [année, titre, texte, entité, source, type, lon, lat, fin, cadrage] ;
   source de repli : recherche Wikipédia sur l'entité ; cadrage explicite par année (EVF) quand l'événement concerne plusieurs territoires ([] = non représentable) */
const EVF={1960:["cm","sn","tg","ml","mg","cd","so","bj","ne","bf","ci","td","cf","cg","ga","ng","mr"],1956:["morocco","tunis","sd"],1975:["mozambique","cv","st","angola"],
 2011:["ss","tunis","tripoli","egypt"],1994:["rwanda","union_sa"],1952:["ke","egypt"],1945:["algiers"],1944:["cg"],1838:["cape"],1701:["akan"],1804:["hausa"],1910:["cape","natal","transvaal","orange"],2002:[],1807:[]};
function evFbSrc(e){ const r=[].concat(e[3]||[]).find(x=>typeof x==="string"); const o=r&&(ENT[r]||POWERS[r]); const q=(o&&o.n?o.n:e[1]).replace(/\s*\(.*\)$/,""); return "https://fr.wikipedia.org/w/index.php?search="+encodeURIComponent(q)+"|Wikipédia — "+q; }
EVENTS.forEach((e,i)=>{ const x=EVX[i]||[]; e[4]=e[4]||evFbSrc(e); e[5]=x[0]||"politique"; e[6]=x[1]; e[7]=x[2]; e[8]=x[3]||0; e[9]=EVF[e[0]]||null; });
/* statuts particuliers des pays actuels */
function modSpecial(key,y,ref){
 if(key==="Eritrea"){ if(y<1952) return {ref,by:"britain",note:"Administration britannique (1941–1952)"}; if(y<1993) return {ref,by:"M:Ethiopia",note:"Fédérée (1952) puis annexée (1962) par l'Éthiopie"}; return {ref}; }
 if(key==="S. Sudan"){ if(y<1956) return {ref,by:"britain",note:"Partie du Soudan anglo-égyptien"}; if(y<2011) return {ref,by:"M:Sudan",note:"Partie du Soudan"}; return {ref}; }
 if(key==="Namibia"&&y<1990) return {ref,by:"union_sa",note:"Sous administration sud-africaine"};
 if(key==="W. Sahara"){ if(y<1976) return {ref,by:"spain"}; return {ref,disp:true,dlabel:"Sahara occidental",note:"Territoire non autonome (ONU), contrôlé en majeure partie par le Maroc, revendiqué par la RASD"}; }
 if(key==="Zimbabwe"&&y>=1965&&y<1980) return {ref,by:"britain",note:"Rhodésie : indépendance unilatérale (1965) d'un régime minoritaire blanc, non reconnue"};
 if(key==="South Africa") return {ref,note:y>=1948&&y<1994?"Régime d'apartheid (1948–1994)":null};
 const m=MOD[key], ind=Math.floor(m[1]); if(ind&&y<ind) return {ref,by:m[2]==="southafrica"?"union_sa":m[2]};
 return null;
}
/* NAMEMAP / LBL : chaîne, ou [[annéeLimite, valeur], …] (valeur valable jusqu'à l'année limite exclue ; la dernière valeur vaut au-delà) */
function afByYear(v,y){ if(!Array.isArray(v)) return v; for(const [u,x] of v) if(y<u) return x; return v[v.length-1][1]; }
const CFG={title:"Afrique",h1:"Royaumes et empires d'Afrique, de l'an 1000 à aujourd'hui",key:"afrique",ROT:[-17,-3],
 SNAPS:[1000,1100,1200,1279,1400,1492,1530,1600,1650,1700,1715,1783,1815,1880,1914,1920,1938],
 ERAS:[[1000,1235,"Ghana, Almoravides, Fatimides","#e3d3ad"],[1235,1492,"Mali, Mamelouks, Zimbabwe","#d9c79a"],[1492,1700,"Songhaï, Kongo, Ottomans, traite","#d6c9b4"],[1700,1807,"Traites et royaumes","#d9c9a3"],[1807,1880,"Abolitions, jihads, Mfecane","#c9cfa7"],[1880,1914,"Partage","#e2b6a0"],[1914,1945,"Ordre colonial","#c7b3ad"],[1945,1975,"Décolonisation","#b9cfc9"],[1975,2027,"Après les indépendances","#c4cbd9"]],
 home:"Couleur pleine : entité africaine ou État souverain. Hachures : domination extérieure. Cliquez un territoire pour sa fiche ; pendant la lecture, la carte s'arrête à chaque changement profond de l'entité sélectionnée.",
 method:"Frontières par instantanés (1000, 1100, 1200, 1279, 1400, 1492, 1530, 1600, 1650, 1700, 1715, 1783, 1815, 1880, 1914, 1920, 1938, puis actuelles à partir de 1945). Entre deux instantanés, seule la domination change d'année en année. Au passage d'un instantané, une entité qui se prolonge (même lignée, même statut) se déforme progressivement ; une rupture (conquête, nouvel État, partage) apparaît brutalement. Les frontières précoloniales sont des approximations, beaucoup d'États contrôlant des réseaux de villes et de tributaires plutôt que des territoires bornés. Le jeu de données comporte des anachronismes signalés dans les fiches. Territoires contestés selon l'usage de l'ONU. Page à visée indicative, non un atlas exact.",
 flagNote:"Drapeaux : actuels pour les États (grisés avant l'indépendance, avec en médaillon la puissance dominante) ; historiques et simplifiés quand ils sont connus ; beaucoup de royaumes n'avaient pas de drapeau, leurs emblèmes sont décrits dans les fiches.",
 langNote:"Sources : Glottolog ; Wikipédia, « Langues en Afrique » ; UNESCO, Histoire générale de l'Afrique.",
 lcode:{france:"fr",belgium:"fr",britain:"en",union_sa:"en · af",portugal:"pt",spain:"es",italy:"it",germany:"de",ottoman:"ottoman · ar"},
 coverFix:{aof:["Senegal","Mauritania","Mali","Guinea","Côte d'Ivoire","Burkina Faso","Niger","Benin"],aef:["Gabon","Congo","Central African Rep.","Chad"],rhodesia:["Zambia","Zimbabwe"]},
 roleUntil:{T:1870}, sigYears:[1870,1897,1910,1915], roleNote:{T:" (port de traite jusqu'aux années 1860)"},
 modDates:{"W. Sahara":"Retrait espagnol : 1976"}, indep:{"W. Sahara":["Retrait espagnol",""]}, prevText:{southafrica:"sous administration sud-africaine",sudan:"du Soudan"}, modSrcExtra:["u8"],
 introRawNames:true, introBlankEmpty:true,
 sourcesGen:[["https://github.com/aourednik/historical-basemaps","Ourednik A., historical-basemaps (GeoJSON, GPL-3.0) — frontières historiques"],["https://www.naturalearthdata.com/","Natural Earth (domaine public) — côtes, frontières actuelles, fleuves et lacs"],["https://github.com/lipis/flag-icons","flag-icons (MIT) — drapeaux actuels"],["https://glottolog.org/","Glottolog — classification des familles de langues"],["https://fr.wikipedia.org/wiki/Langues_en_Afrique","Wikipédia — Langues en Afrique"],[UNESCO_URL,"UNESCO, Histoire générale de l'Afrique, vol. V à VIII (libre accès)"],["https://www.herodote.net/La_parenthese_coloniale_1880_1960_-synthese-471.php","Hérodote.net — La parenthèse coloniale (1880-1960)"],["https://www.herodote.net/La_Conference_de_Berlin_1885-synthese-2009.php","Hérodote.net — La conférence de Berlin"],["https://africarenewal.un.org/en/magazine/unescos-work-general-history-africa-helps-restore-forgotten-history","Africa Renewal (ONU) — sur l'Histoire générale de l'Afrique"],["https://fr.allafrica.com/stories/202504080079.html","AllAfrica (2025) — statut des langues au Niger"]],
 hooks:{
  dePower:(id,y,A)=>({france:"française",britain:"britannique",portugal:"portugaise",belgium:"belge",germany:"allemande",italy:"italienne",spain:"espagnole",ottoman:"ottomane"})[id]||A.nameOf(id),
  idOf:(n,y)=>afByYear(NAMEMAP[n],y)||null,
  lblOf:(n,y)=>typeof LBL!=="undefined"&&LBL[n]!=null?afByYear(LBL[n],y):null,
  resolve(f,key,y,A){
   if(key==="modern"){ const s=A.modStatus(f.n,y); s.label=s.disp?"Sahara occidental":(s.ref?A.nameOf(s.ref):f.n); return s; }
   if(+key>=1914){ const c=COLMAP[f.n];
    if(c){ if(c[2]&&y>=c[2]) return {ref:"M:"+c[3],label:A.nameOf("M:"+c[3])};
     if(POWERS[c[0]]) return {ref:c[0],by:c[0],terr:c[1],label:c[1]};
     return {ref:c[0],by:A.ctrlAt(c[0],y),label:c[1]}; } }
   const id=A.idOf(f.n,y), lb=A.lblOf(f.n,y);
   if(!id) return {ref:null,label:lb||PLBL[f.n]||f.n||""};
   if(POWERS[id]) return {ref:id,by:id,terr:f.n,label:lb||TR[f.n]||f.n};
   return {ref:id,by:A.ctrlAt(id,y),label:lb||A.shortName(id)};
  },
  lkOf(f,key,A){ if(!f.n) return "?"+f.a; if(key==="modern") return LKM[f.n]||f.n; return (LKS[key]&&LKS[key][f.n])||LKN[f.n]||A.idOf(f.n,+key)||("?"+f.n); }
 }};
/* sources générales de la page d'accueil : [URL, libellé, suffixe] */
const GENSRC=[["https://github.com/aourednik/historical-basemaps","Ourednik A., historical-basemaps (GeoJSON, GPL-3.0)"," — frontières historiques"],["https://www.naturalearthdata.com/","Natural Earth"," (domaine public) — côtes et frontières actuelles"],["https://github.com/lipis/flag-icons","flag-icons (MIT)"," — drapeaux actuels"],[UNESCO_URL,"UNESCO, Histoire générale de l'Afrique, vol. V–VIII"," (libre accès)"],["https://www.herodote.net/La_parenthese_coloniale_1880_1960_-synthese-471.php","Hérodote.net, La parenthèse coloniale (1880-1960)"],["https://africarenewal.un.org/en/magazine/unescos-work-general-history-africa-helps-restore-forgotten-history","Africa Renewal (ONU), sur l'Histoire générale de l'Afrique"]];
