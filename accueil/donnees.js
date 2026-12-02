/* Données du film « Le peuplement de la Terre » : textes, dates, repères et sources repris tels quels de la page d'avant refonte
   (vérifiés par l'utilisateur ; neuf étapes ajoutées le 3 décembre 2026 à sa demande — outils, feu, signes et parures,
   rencontres avec d'autres humains, chien, agriculture, bétail, chat, cheval — d'après les articles Wikipédia cités). Seules retouches : adresses des pages retirées (ATLAS_LINKS du kit) et, dans la dernière étape,
   « dans la colonne d'exploration » devenu « dans la liste » (la colonne n'existe plus). */
const E="https://en.wikipedia.org/wiki/";
const INSP="Cet atlas vise à mettre en perspective les grandes Histoires qui ont mené l'espèce humaine jusqu'au monde moderne. Le but de cet outil ludique et informatif est de permettre à l'ensemble des utilisateurs de mettre en perspective ces avancées et phases asynchrones des différentes civilisations sur l'ensemble de la planète. La richesse de ces civilisations, constituées de différents peuples, États et cultures, ainsi que leurs interactions, qu'elles soient brutales ou harmonieuses, ont conduit à l'état actuel de notre monde, et nous nous devons de tirer les leçons positives et négatives de cette grande Histoire. L'information mise à disposition ici est forcément incomplète et repose sur la disponibilité des traces, sources et documents fiables. Elle ne reflète que très peu la complémentarité des êtres humains, leurs savoirs et savoir-faire, leurs relations au monde animal et végétal, et ne traite pas les aspects sociaux et sociétaux qui sont partie intégrante de l'évolution humaine. Cet atlas n'est qu'une photo dynamique, qu'il faut compléter par une étude plus approfondie des Humains et de leurs merveilleuses facultés individuelles et collectives. Ce voyage commencera par une courte introduction en Afrique, avant de vous laisser le choix de votre exploration… Bon voyage !";

/* Continents : lien, centre de vue, test d'appartenance (approximatif, par grandes zones lon/lat) */
const CONT={
 afrique:{n:"Afrique",c:[20,2]},
 asie:{n:"Asie",c:[90,35]},
 amsud:{n:"Amérique du Sud",c:[-60,-15]},
 amnord:{n:"Amérique du Nord",c:[-100,40]},
 europe:{n:"Europe",c:[15,50]},
 oceanie:{n:"Océanie",c:[160,-15]},
 antarctique:{n:"Antarctique",c:[0,-80]}
};
function contOf(lo,la){
 if(la<-60) return "antarctique";
 if(lo>-92&&lo<-30&&la<13.5&&!(lo<-77&&la>7)) return "amsud";
 if(lo<-25||lo>170&&la>50) return "amnord";
 if(lo>=110&&la<-10||lo>=150&&la<0) return "oceanie";
 if(lo>=-20&&lo<=52&&la<=37.5&&!(lo>=34.5&&la>=12.5)&&!(lo>32.6&&la>29.5)) return "afrique";
 if(la>35.5&&lo>=-25&&lo<=60&&!(lo>26&&la<42)&&!(lo>40&&la<44.5)) return "europe";
 return "asie";
}

/* Voyage : apparition de l'humain puis peuplement des continents (dates profondes en « il y a … ans ») */
const STEPS=[
 {t:"Les premiers outils de pierre",d:"il y a ≈ 3,3 millions d'années",view:[36,5],k:"early",m:[{at:[35.751,3.874],l:"Lomekwi · ≈ 3,3 millions d'années"}],
  x:"Sur la rive ouest du lac Turkana (Kenya), le site de Lomekwi a livré des outils de pierre taillée vieux de 3,3 millions d'années : 700 000 ans de plus que ceux de Gona (2,6 millions d'années), et davantage que le plus ancien fossile connu du genre Homo, présenté à l'étape suivante.",s:[["Lomekwi",E+"Lomekwi"]]},
 {t:"Les premiers humains",d:"il y a ≈ 2,8 millions d'années",view:[38,8],k:"early",m:[{at:[40.9,11.3],l:"Ledi-Geraru"}],
  x:"Le plus ancien fossile connu du genre Homo, la mâchoire LD 350-1, a été trouvé dans l'Afar (Éthiopie). Il est daté de 2,75 à 2,8 millions d'années.",s:[["LD 350-1",E+"LD_350-1"]]},
 {t:"Avant nous, d'autres humains quittent l'Afrique",d:"1,85 – 1,77 million d'années",view:[40,25],k:"early",r:[{p:[[40.9,11.3],[38,22],[44.3,41.3]],k:"early",d:"≈ 1,8 Ma"}],m:[{at:[44.3,41.3],l:"Dmanisi"}],
  x:"Bien avant Homo sapiens, des humains anciens atteignent le Caucase : les fossiles et outils de Dmanisi (Géorgie) ont entre 1,85 et 1,77 million d'années.",s:[["Hominidés de Dmanisi",E+"Dmanisi_hominins"]]},
 {t:"La maîtrise du feu",d:"il y a 1,8 – 1 million d'années",view:[24,-20],k:"early",m:[{at:[23.554,-27.845],l:"Wonderwerk"}],
  x:"Dans la grotte de Wonderwerk (Afrique du Sud), des traces de feu entretenu par des humains sont datées d'entre 1 et 1,8 million d'années selon les études. Les indices deviennent nombreux et convaincants il y a 400 000 à 300 000 ans. Le feu sert notamment à cuire les aliments : au pont des Filles-de-Jacob (Golan), des dents de poisson chauffées sont datées d'environ 780 000 ans.",s:[["Maîtrise du feu",E+"Control_of_fire_by_early_humans"],["Grotte de Wonderwerk",E+"Wonderwerk_Cave"]]},
 {t:"Homo sapiens, une espèce née en Afrique",d:"il y a ≈ 315 000 ans",view:[12,15],k:"main",m:[{at:[-8.87,31.85],l:"Jebel Irhoud · ≈ 315 000 ans"},{at:[35.95,5.4],l:"Omo Kibish · ≥ 233 000 ans"}],
  x:"Les plus anciens fossiles d'Homo sapiens connus viennent de Jebel Irhoud (Maroc), datés d'environ 315 000 ans, et d'Omo Kibish (Éthiopie), au moins 233 000 ans. Notre espèce émerge à l'échelle du continent africain.",s:[["Jebel Irhoud",E+"Jebel_Irhoud"],["Restes d'Omo",E+"Omo_remains"]]},
 {t:"Premières sorties vers le Levant",d:"il y a ≈ 100 000 – 90 000 ans",view:[36,20],k:"early",r:[{p:[[35.95,5.4],[33,16],[32.5,26],[35.3,32.7]],k:"early",d:"≈ 100 000 ans"}],m:[{at:[35.3,32.7],l:"Qafzeh · ≈ 120 000 – 90 000 ans"}],
  x:"Des Homo sapiens atteignent le Levant tôt : les fossiles de Qafzeh et Skhul (Israël) ont environ 80 000 à 120 000 ans, et la mâchoire de Misliya 177 000 à 194 000 ans. Ils ont ensuite été remplacés dans la région par les Néandertaliens.",s:[["Hominidés de Skhul et Qafzeh",E+"Skhul_and_Qafzeh_hominins"],["Origine africaine récente",E+"Recent_African_origin_of_modern_humans"]]},
 {t:"Des signes et des parures",d:"il y a ≈ 100 000 – 70 000 ans",view:[22,-30],k:"main",m:[{at:[21.223,-34.414],l:"Blombos · ≈ 73 000 ans"}],
  x:"Le langage ne laisse pas de traces directes, mais certains objets montrent une pensée symbolique. Dans la grotte de Blombos (Afrique du Sud), occupée il y a 100 000 à 70 000 ans, des lignes ont été tracées au crayon d'ocre il y a environ 73 000 ans, et plus de 70 perles de coquillage ont été trouvées dans les mêmes niveaux. De telles parures y apparaissent au moins 30 000 ans avant leur premier usage en Europe.",s:[["Grotte de Blombos",E+"Blombos_Cave"]]},
 {t:"La grande dispersion hors d'Afrique",d:"il y a ≈ 70 000 – 50 000 ans",view:[55,18],k:"main",r:[{p:[[35.95,5.4],[43.4,12.6],[52,18],[60,24],[75,21]],k:"main",d:"70 000 – 50 000 ans"}],m:[{at:[43.4,12.6],l:"Bab-el-Mandeb"}],
  x:"L'essentiel de l'ascendance des humains actuels hors d'Afrique provient d'une expansion survenue il y a environ 70 000 à 50 000 ans, le long des côtes de l'Arabie puis vers l'Asie du Sud.",s:[["Origine africaine récente",E+"Recent_African_origin_of_modern_humans"]]},
 {t:"Rencontres avec d'autres humains",d:"il y a ≈ 65 000 – 47 000 ans",view:[60,42],k:"early",m:[{at:[84.676,51.398],l:"Grotte de Denisova"}],
  x:"Hors d'Afrique, Homo sapiens rencontre d'autres humains et a des enfants avec eux : les Néandertaliens, il y a environ 65 000 à 47 000 ans, et les Dénisoviens, du nom de la grotte de Denisova (Altaï). Les populations non africaines actuelles portent environ 1 à 4 % d'ADN néandertalien ; en Océanie, 4 à 6 % du génome vient des Dénisoviens.",s:[["Croisements entre humains archaïques et modernes",E+"Interbreeding_between_archaic_and_modern_humans"],["Grotte de Denisova",E+"Denisova_Cave"]]},
 {t:"Traverser la mer jusqu'en Australie",d:"au moins 50 000 ans",view:[115,0],k:"main",r:[{p:[[75,21],[96,14],[106,2],[118,-6],[132.9,-12.5]],k:"main",d:"≥ 50 000 ans"}],m:[{at:[132.9,-12.5],l:"Madjedbebe"}],
  x:"Par l'Asie du Sud-Est, les humains franchissent des bras de mer jusqu'au continent de Sahul. L'abri de Madjedbebe (Australie) est occupé depuis au moins 50 000 ans, peut-être 65 000 selon une étude de 2017 discutée.",s:[["Madjedbebe",E+"Madjedbebe"]]},
 {t:"Homo sapiens en Europe",d:"il y a ≈ 46 000 – 45 000 ans",view:[32,40],k:"main",r:[{p:[[35.3,32.7],[34,38.5],[29,41],[25.4,42.9]],k:"main",d:"≈ 45 000 ans"}],m:[{at:[25.4,42.9],l:"Bacho Kiro · ≈ 45 000 ans"}],
  x:"La grotte de Bacho Kiro (Bulgarie) livre des restes d'Homo sapiens d'environ 45 000 ans, à une époque où vivent encore les Néandertaliens en Europe.",s:[["Grotte de Bacho Kiro",E+"Bacho_Kiro_Cave"]]},
 {t:"Jusqu'en Asie orientale",d:"il y a 42 000 – 39 000 ans",view:[100,32],k:"main",r:[{p:[[75,21],[88,26],[103,28],[115.9,39.6]],k:"main",d:"42 000 – 39 000 ans"}],m:[{at:[115.9,39.6],l:"Tianyuan"}],
  x:"L'homme de Tianyuan, découvert près de Pékin, est daté par le radiocarbone de 42 000 à 39 000 ans.",s:[["Homme de Tianyuan",E+"Tianyuan_man"]]},
 {t:"Au-delà du cercle arctique",d:"il y a ≈ 32 000 ans",view:[125,58],k:"main",r:[{p:[[115.9,39.6],[122,52],[135.4,70.7]],k:"main",d:"≈ 32 000 ans"}],m:[{at:[135.4,70.7],l:"Yana · ≈ 32 000 ans"}],
  x:"Le site de Yana, en Sibérie arctique, montre que des chasseurs vivent dans le Grand Nord il y a environ 32 000 ans (27 000 ans radiocarbone).",s:[["Site de Yana",E+"Yana_Rhinoceros_Horn_Site"]]},
 {t:"Le chien, compagnon avant l'agriculture",d:"il y a ≈ 30 000 – 15 000 ans",view:[95,55],k:"main",
  x:"Le chien descend du loup. Sa domestication commence il y a environ 30 000 à 15 000 ans, bien avant celle des plantes et des autres animaux. Le lieu reste débattu (Asie centrale, Asie de l'Est, Europe de l'Ouest) ; une revue de 2021 la situe en Sibérie, il y a 26 000 à 19 700 ans.",s:[["Domestication du chien",E+"Domestication_of_the_dog"]]},
 {t:"Par la Béringie, vers les Amériques",d:"il y a 23 000 – 21 000 ans",view:[-150,52],k:"main",r:[{p:[[135.4,70.7],[170,66],[-168,65.5],[-150,61],[-130,52],[-112,40],[-106.3,32.8]],k:"main",d:"23 000 – 21 000 ans"}],m:[{at:[-106.3,32.8],l:"White Sands"}],
  x:"Par la Béringie, qui reliait alors l'Asie et l'Amérique, des humains gagnent le continent américain. Les empreintes de pas de White Sands (Nouveau-Mexique) sont datées de 21 000 à 23 000 ans.",s:[["Empreintes de White Sands",E+"White_Sands_footprints"],["Peuplement des Amériques",E+"Settlement_of_the_Americas"]]},
 {t:"Jusqu'au sud de l'Amérique",d:"il y a ≈ 14 500 ans",view:[-85,-5],k:"main",r:[{p:[[-106.3,32.8],[-95,17],[-80,5],[-78,-12],[-72,-28],[-73.2,-41.5]],k:"main",d:"≈ 14 500 ans"}],m:[{at:[-73.2,-41.5],l:"Monte Verde · ≈ 14 500 ans"}],
  x:"Le site de Monte Verde (Chili), longtemps daté d'environ 14 500 ans, a fait admettre une présence humaine avant Clovis ; sa datation est contestée depuis 2026, mais d'autres sites, comme White Sands, soutiennent un peuplement pré-Clovis.",s:[["Monte Verde",E+"Monte_Verde"]]},
 {t:"L'agriculture",d:"à partir du IXe millénaire av. J.-C.",view:[42,32],k:"main",m:[{at:[40,35],l:"Croissant fertile (région)"}],
  x:"Au Proche-Orient, dans le Croissant fertile, des humains commencent à cultiver des plantes et à vivre en villages permanents, à partir du IXe millénaire av. J.-C. ; la transition s'étale sur près de 4 000 ans. L'agriculture naît aussi, séparément, dans au moins sept ou huit autres régions du monde et à des époques différentes : peut-être dès 10 000 av. J.-C. en Mélanésie, vers 2 500 av. J.-C. en Afrique subsaharienne. Avec elle viennent les villages, puis les premières villes, où commence le film « Le monde antique ».",s:[["Révolution néolithique","https://fr.wikipedia.org/wiki/R%C3%A9volution_n%C3%A9olithique"]]},
 {t:"Le bétail",d:"il y a ≈ 10 500 ans",view:[45,33],k:"main",m:[{at:[33,39],l:"Anatolie centrale (région)"},{at:[67.617,29.383],l:"Mehrgarh"}],
  x:"Il y a environ 10 500 ans, des aurochs sauvages sont domestiqués en Anatolie centrale, au Levant et dans l'ouest de l'Iran : ce sont les ancêtres des bovins taurins. Une autre domestication, à Mehrgarh (nord-ouest du Pakistan), il y a 7 000 à 6 000 ans, donne le zébu.",s:[["Bovins",E+"Cattle"],["Zébu",E+"Zebu"],["Mehrgarh",E+"Mehrgarh"]]},
 {t:"Le chat, gardien des greniers",d:"il y a ≈ 9 500 ans",view:[34,34],k:"main",m:[{at:[33.11,34.675],l:"Shillourokambos (Chypre)"}],
  x:"Le chat domestique descend du chat sauvage d'Afrique, au Proche-Orient. Le stockage du grain attire les souris et les rats, qui attirent les chats. À Shillourokambos, près de Limassol (Chypre), une tombe néolithique vieille d'environ 9 500 ans réunit un humain et un chat, sans doute apprivoisé plutôt que domestiqué.",s:[["Histoire du chat","https://fr.wikipedia.org/wiki/Histoire_du_chat"],["Shillourokambos",E+"Shillourokambos"]]},
 {t:"Le cheval",d:"IVe millénaire – vers 2200 av. J.-C.",view:[60,48],k:"main",m:[{at:[67.645,53.303],l:"Botai"}],
  x:"Au IVe millénaire av. J.-C., à Botai (Kazakhstan), des chevaux sont exploités, mais leur domestication y est débattue. Les chevaux domestiques actuels descendent d'une lignée domestiquée dans la steppe pontique, dans la région Volga–Don, vers 2200 av. J.-C., puis répandue en Eurasie. Le cheval sert au transport, aux travaux agricoles et à la guerre.",s:[["Domestication du cheval",E+"Domestication_of_the_horse"],["Cheval",E+"Horse"],["Culture de Botai",E+"Botai_culture"]]},
 {t:"Les navigateurs du Pacifique",d:"1600 – 500 av. J.-C.",view:[162,-10],k:"main",r:[{p:[[150,-4],[160,-9],[167,-15.5],[178,-18]],k:"main",d:"1600 – 500 av. J.-C."}],m:[{at:[178,-18],l:"Fidji"}],
  x:"Les Austronésiens de la culture Lapita colonisent par la mer la Mélanésie insulaire entre 1600 et 500 av. J.-C., ouvrant la voie au peuplement de la Polynésie.",s:[["Culture Lapita",E+"Lapita_culture"]]},
 {t:"Madagascar, peuplée tardivement",d:"490 apr. J.-C.",view:[75,-10],k:"main",r:[{p:[[110,-3],[90,-8],[65,-14],[47,-18.5]],k:"main",d:"apports austronésiens"},{p:[[39.3,-6.2],[44,-12],[47,-18.5]],k:"main",d:"apports africains"}],m:[{at:[47,-18.5],l:"Madagascar · milieu du Ier millénaire apr. J.-C."}],
  x:"Madagascar est peuplée par des apports austronésiens et africains. Le peuplement durable est attesté au milieu du Ier millénaire apr. J.-C. ; des indices plus anciens, jusqu'à 2000 ans voire plus, sont débattus.",s:[["Histoire de Madagascar",E+"History_of_Madagascar"]]},
 {t:"La dernière grande terre habitable",d:"1320 – 1350 apr. J.-C.",view:[-175,-30],k:"main",r:[{p:[[-159.8,-21.2],[-170,-28],[179,-35],[174.8,-41.3]],k:"main",d:"1320 – 1350 apr. J.-C."}],m:[{at:[174.8,-41.3],l:"Nouvelle-Zélande · vers 1250 – 1300 apr. J.-C."}],
  x:"Des Polynésiens atteignent la Nouvelle-Zélande à la fin du XIIIe siècle (datations radiocarbone récentes : vers 1250-1300 apr. J.-C.) ; la société maorie dite classique se met en place vers 1600.",s:[["Histoire de la Nouvelle-Zélande",E+"History_of_New_Zealand"]]},
 {t:"À vous de choisir",d:"de l'an 1000 à aujourd'hui",view:[20,10],k:"main",end:true,
  x:"Tous les continents habitables sont peuplés. Les cartes de cet atlas reprennent l'histoire à partir de l'an 1000 : royaumes, empires, échanges et conflits, jusqu'au monde actuel. Cliquez sur un continent du globe ou choisissez votre exploration dans la liste.<span class=\"avert\"><b>Avertissement :</b> cet atlas ne couvre pas l'Antiquité au sens occidental du terme, de l'apparition de l'écriture (vers 3300 av. J.-C. en Mésopotamie) à la chute de l'Empire romain d'Occident (476). Les résumés « avant l'an 1000 » de chaque carte n'en donnent qu'un aperçu. Elle fait l'objet d'un film à part, plus général et moins détaillé, car les traces écrites et archéologiques sont très inégales d'une région du monde à l'autre : <a data-atlas='antiquite'>Le monde antique, de l'écriture à 476</a>.</span>",s:[]}
];
