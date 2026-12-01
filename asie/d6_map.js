// ---------- correspondances jeu de données → entités ----------
Object.assign(ENT,{
russia:{n:"Russie (principauté de Moscou, tsarat, Empire russe, URSS)",c:"#6b4f8f",adj:"russe",adj2:[1922,"soviétique"],d:"Grande-principauté de Moscou (XIIIe s.), tsarat (1547), Empire (1721), URSS (1922–1991), Fédération de Russie (1991)",
 cap:"Moscou ; Saint-Pétersbourg (1712–1918) ; en Asie : Tobolsk, Irkoutsk, Tachkent (gouvernement général du Turkestan, 1867)",
 agr:"Fourrures prélevées en tribut (iassak) en Sibérie ; coton en Asie centrale ; défrichement des « terres vierges » du Kazakhstan (1954).",
 eco:"Transsibérien (1891–1916), industrialisation soviétique, travail forcé (goulag).",
 ric:"Fourrures, coton, puis hydrocarbures et minerais.",
 rel:"Orthodoxie ; politique antireligieuse soviétique.",
 lng:"Russe ; cyrillisation généralisée des langues non russes de l'URSS (1936–1940).",
 soc:"Gouvernements généraux ; puis républiques socialistes soviétiques dont les frontières sont tracées entre 1924 et 1936.",
 ori:"La principauté de Moscou, tributaire de la Horde d'Or, rassemble les terres russes (Ivan III s'affranchit du tribut en 1480) ; Ivan IV prend Kazan (1552) et Astrakhan (1556) ; Iermak attaque le khanat de Sibir (1582) ; les Cosaques atteignent le Pacifique (Okhotsk, 1647).",
 chu:"Dissolution de l'URSS (décembre 1991) : indépendance des républiques d'Asie centrale et du Caucase.",
 col:"Impact : famine kazakhe (1930–1933, plus d'un million de morts), déportations de peuples (Coréens 1937, Tchétchènes 1944), assèchement de la mer d'Aral, essais nucléaires de Semipalatinsk (1949–1989).",
 src:["w:Conquête de la Sibérie","w:Conquête russe de l'Asie centrale","w:Famine kazakhe de 1932-1933"]},
kievan_rus:{n:"Rus' de Kiev",c:"#7f8fb0",d:"vers 882 – 1240",cap:"Kiev ; Novgorod",agr:"Seigle, orge, élevage ; forêts.",eco:"Route « des Varègues aux Grecs » (Baltique–Constantinople) : fourrures, cire, miel, esclaves contre soieries et argent.",
 ric:"Tributs (poliudie) et commerce.",rel:"Christianisme orthodoxe après le baptême du prince Vladimir Ier (988) ; paganisme slave.",lng:"Vieux russe ; slavon d'Église pour la liturgie.",soc:"Grand-prince de la dynastie des Riourikides, princes apanagés, assemblées urbaines (vétché), boyards.",
 ori:"Princes varègues (scandinaves) installés à Novgorod puis à Kiev (IXe s.).",chu:"Morcellement en principautés (officialisé dès 1097 au congrès de Lioubetch, déclin au XIIe s.) ; invasion mongole (1237–1240), prise de Kiev le 6 décembre 1240.",src:["w:Rus' de Kiev","w:Baptême de la Rus'"]},
rus_princ:{n:"Principautés russes",c:"#7f8fb0",d:"1132 – XVIe s.",ctrl:[[1240,1480,"golden_horde"]],cap:"Vladimir, Riazan, Tver, Smolensk…",rel:"Christianisme orthodoxe.",lng:"Vieux russe ; slavon d'Église (liturgie).",
 soc:"Princes riourikides rivaux ; tributaires de la Horde d'Or après 1240 (« joug tatar »), le khan délivrant les investitures (iarlyk).",ori:"Fragmentation de la Rus' de Kiev.",chu:"Absorbées par Moscou (Tver 1485, Riazan 1521).",src:["w:Principautés russes","w:Joug tatar"]},
novgorod:{n:"République de Novgorod",c:"#6f8fa0",d:"1136 – 1478",ctrl:[[1259,1478,"golden_horde"]],cap:"Novgorod",eco:"Commerce des fourrures avec la Hanse ; tributs des peuples du Nord jusqu'à l'Oural.",rel:"Christianisme orthodoxe.",lng:"Vieux russe (lettres sur écorce de bouleau).",
 soc:"Assemblée (vétché), archevêque et maires élus ; le prince est un chef militaire engagé par contrat.",ori:"Ville de la Rus' de Kiev devenue autonome (1136).",chu:"Annexée par Ivan III de Moscou (1478).",col:"Victoire d'Alexandre Nevski sur l'Ordre de Livonie, rattaché à l'ordre Teutonique (1242).",src:["w:République de Novgorod"]},
vladimir:{n:"Principauté de Vladimir-Souzdal",c:"#7f8fb0",d:"1157 – 1331",ctrl:[[1238,1331,"golden_horde"]],cap:"Vladimir",rel:"Christianisme orthodoxe.",lng:"Vieux russe.",soc:"Grand-prince, boyards.",ori:"Principauté du Nord-Est de la Rus'.",chu:"Prise par les Mongols (1238) ; Moscou obtient le trône de Vladimir (1318) et le siège du métropolite (1325).",src:["w:Principauté de Vladimir-Souzdal"]},
volga_bulgar:{n:"Bulgarie de la Volga",d:"IXe s. – 1236",cap:"Bolghar",eco:"Carrefour du commerce des fourrures entre la Baltique, les Khazars et le monde musulman.",rel:"Islam (adopté en 922, ambassade d'Ibn Fadlan).",lng:"Bulgare (turc oghour).",
 soc:"Gouvernement de type monarchique ; villes marchandes.",ori:"Groupes bulgares installés sur la moyenne Volga.",chu:"Conquête mongole à partir de 1236 ; ancêtres revendiqués par les Tchouvaches et les Tatars.",src:["w:Bulgarie de la Volga"]},
khazar:{n:"Khazars",d:"VIIe s. – vers 969",cap:"Itil (delta de la Volga)",eco:"Péages sur la Volga et les routes caspiennes.",rel:"Judaïsme adopté par l'élite, islam, christianisme, tengrisme.",lng:"Turc oghour.",
 soc:"Khaganat à double royauté (khagan sacré, bek militaire).",ori:"Probables successeurs du khaganat türk occidental (clan Ashina), hypothèse débattue.",chu:"Défaits par Sviatoslav de Kiev (965–969) ; restes absorbés par les Petchénègues et les Kiptchaks.",src:["w:Khazars"]},
pecheneg:{n:"Petchénègues",d:"IXe – XIIe s.",cap:"Campements des steppes",agr:"Pastoralisme nomade.",rel:"Tengrisme.",lng:"Langue turque, probablement oghouze.",soc:"Confédération tribale.",ori:"Nomades turcs venus de l'Est.",chu:"Chassés par les Coumans ; défaits par Byzance (1091).",src:["w:Petchénègues"]},
finno:{n:"Peuples finno-ougriens du Nord",d:"—",cap:"Villages et campements",agr:"Chasse, pêche, élevage du renne.",eco:"Fourrures recherchées par les marchands de Novgorod dès le XIIe s., puis soumises à Moscou.",rel:"Animisme, chamanisme ; christianisation orthodoxe progressive.",
 lng:"Same, carélien, vepse, komi, mari, mordve (langues ouraliennes).",soc:"Communautés de villages et de clans.",ori:"Peuplement ancien de la forêt et de la toundra.",chu:"Contrôle limité de Novgorod (XIIe s.–1471), puis soumission à Moscou (1472–1505).",src:["w:Peuples finno-ougriens"]},
lithuania:{n:"Lituanie, puis Pologne-Lituanie",d:"XIIIe s. – 1795",cap:"Vilnius, Cracovie",rel:"Catholicisme, orthodoxie.",lng:"Ruthène, polonais, latin ; usage administratif du lituanien discuté.",soc:"Grand-duché puis République des Deux Nations (1569).",
 ori:"Grand-duché de Lituanie, qui s'étend vers le sud et l'est sur les terres ruthènes (XIVe s.).",chu:"Perd Smolensk (1514, puis 1654) ; partages de la Pologne (1772–1795).",src:["w:Grand-duché de Lituanie","w:République des Deux Nations"]},
crimea:{n:"Khanat de Crimée",d:"1441 – 1783",ctrl:[[1475,1774,"ottoman"]],cap:"Bakhtchyssaraï (fondée en 1532, après Salaçıq)",eco:"Raids et traite des esclaves pris en Russie et en Pologne.",rel:"Islam.",lng:"Tatar de Crimée.",
 soc:"Khans gengiskhanides Giray, sous protectorat ottoman.",ori:"Sécession de la Horde d'Or.",chu:"Annexé par la Russie (1783).",src:["w:Khanat de Crimée"]},
manchukuo:{n:"Mandchoukouo",d:"1932 – 1945",ctrl:[[1932,1945,"japan"]],cap:"Hsinking (Changchun)",eco:"Industrie lourde, chemin de fer sud-mandchourien, colonisation agricole japonaise.",
 rel:"Idéologie officielle wangdao d'inspiration confucéenne ; loi de 1938 sur les religions et culte impérial d'inspiration japonaise.",lng:"Chinois, japonais (langues officielles) ; mandchou peu utilisé.",soc:"État fantoche dirigé nominalement par Puyi, contrôlé par l'armée japonaise du Guandong.",
 ori:"Incident de Moukden (septembre 1931) et invasion de la Mandchourie.",chu:"Invasion soviétique (août 1945) ; rendu à la Chine.",col:"Unité 731 : expérimentations humaines et armes biologiques.",src:["w:Mandchoukouo","w:Incident de Mukden"]},
formosa:{n:"Taïwan sous domination japonaise",d:"1895 – 1945",ctrl:[[1895,1945,"japan"]],cap:"Taihoku (Taipei)",agr:"Sucre, riz et camphre exportés vers le Japon.",eco:"Chemins de fer, ports, électrification.",
 rel:"Religions chinoises, shintō imposé.",lng:"Japonais à l'école ; minnan, hakka, langues austronésiennes.",soc:"Gouverneur général japonais.",
 ori:"Cession par la Chine au traité de Shimonoseki (1895).",chu:"Reddition japonaise acceptée par les troupes de la République de Chine (octobre 1945).",col:"Révolte de Wushe (1930) écrasée.",src:["w:Taïwan sous domination japonaise"]},
india_states:{n:"Sultanats et royaumes indiens",d:"XVIe – XVIIe s.",rel:"Islam, hindouisme.",lng:"Persan, langues régionales.",soc:"Sultanats et royaumes non encore soumis aux Moghols (Malwa, Gondwana, Khandesh, Rajputs...)",src:["w:Histoire de l'Inde"]}
});
const SHORT={russia:"Russie",kievan_rus:"Rus' de Kiev",rus_princ:"Principautés russes",novgorod:"Novgorod",vladimir:"Vladimir-Souzdal",volga_bulgar:"Bulgarie de la Volga",khazar:"Khazars",pecheneg:"Petchénègues",finno:"Finno-ougriens",lithuania:"Pologne-Lituanie",crimea:"Khanat de Crimée",song:"Song",liao:"Liao",jin:"Jin",xixia:"Xia occidentaux",dali:"Dali",mongols_t:"Peuples mongols",mongol:"Empire mongol",yuan:"Yuan",ming:"Ming",ming_s:"Ming du Sud",sanfan:"Trois Feudataires",
 tungning:"Tungning",taiwan_ab:"Autochtones de Taïwan",qing:"Qing",roc:"Rép. de Chine",tibet:"Tibet",mongolia:"Mongolie",goryeo:"Goryeo",joseon:"Joseon",korean_emp:"Empire coréen",chosen:"Corée",
 heian:"Japon (Heian)",kamakura:"Japon (Kamakura)",muromachi:"Japon (Muromachi)",azuchi:"Japon (unification)",tokugawa:"Japon (Edo)",japan:"Empire du Japon",ainu:"Aïnous",siberia_p:"Peuples de Sibérie",
 qara_khitai:"Qara Khitaï",kipchak:"Kiptchaks",oghuz:"Oghouz",karakhanid:"Karakhanides",golden_horde:"Horde d'Or",chagatai:"Djaghataï",moghul:"Moghulistan",ilkhanate:"Ilkhanat",jalayirid:"Djalayirides",
 oirat:"Oïrats / Dzoungars",mongolia_n:"Mongols du Nord",byzantine:"Byzance",trebizond:"Trébizonde",abbasid:"Califat abbasside",kazan:"Khanat de Kazan",odisha:"Odisha",armenia:"Arménie",georgia:"Géorgie",cyprus:"Chypre",fatimid:"Fatimides",ayyubid:"Ayyoubides",
 mamluk:"Mamelouks",buyid:"Bouyides",seljuk:"Seldjoukides",rum:"Roum",beyliks:"Beylicats",khwarazm:"Khwarezm",ghaznavid:"Ghaznévides",ghurid:"Ghurides",timurid:"Timourides",aq_qoyunlu:"Aq Qoyunlu",
 ottoman:"Empire ottoman",safavid:"Safavides",afsharid:"Afcharides",zand:"Zand",qajar:"Perse",pahlavi:"Iran",durrani:"Durrani",afghanistan:"Afghanistan",shaybanid:"Boukhara",bukhara:"Boukhara",
 khiva:"Khiva",khanates_ca:"Khanats d'Asie centrale",kazakh:"Khanat kazakh",nogai:"Nogaï",kalmyk:"Kalmouks",sibir:"Sibir",oman:"Oman",yemen:"Yémen",hadramaut:"Hadramaout",mahra:"Mahra",
 arab_t:"Peuples d'Arabie",saud1:"Dariya (Saoud)",saud2:"Nejd (Saoud)",rashidi:"Chammar (Rachidi)",saudi:"Nejd (Ibn Saoud)",hejaz:"Hedjaz",kuwait:"Koweït",qatar:"Qatar",egypt:"Égypte",
 chola:"Chola",chalukya:"Chalukya",deccan_h:"Yadava, Kakatiya, Hoysala",pala:"Pala",sena:"Sena",pratihara:"Pratihara",rajputs:"Rajputs",soomra:"Soomra",orissa:"Odisha",kashmir:"Cachemire",
 pandya:"Pandya",lanka:"Royaumes cinghalais",kandy:"Kandy",kamarupa:"Kamarupa",ahom:"Ahom",hindu_k:"Royaumes hindous",india_states:"Sultanats et royaumes",delhi:"Sultanat de Delhi",
 vijayanagara:"Vijayanagar",nayaks:"Nayaks",deccan_s:"Sultanats du Deccan",bengal_s:"Bengale",gujarat_s:"Gujarat",sindh:"Sind",gond:"Gond",mughal:"Empire moghol",sur:"Empire sur",maratha:"Marathes",
 sikh:"Sikhs",awadh:"Awadh",mysore:"Mysore",carnatic:"Carnatic",hyderabad:"Hyderabad",travancore:"Travancore",nepal:"Népal",bhutan:"Bhoutan",sikkim:"Sikkim",khmer:"Empire khmer",cambodia:"Cambodge",
 champa:"Champa",dai_viet:"Đại Việt",nguyen:"Viêt Nam (Nguyễn)",srivijaya:"Srivijaya",malayu:"Malayu",kahuripan:"Kahuripan",kediri:"Kediri",singhasari:"Singhasari",majapahit:"Majapahit",
 islam_states:"Sultanats de l'archipel",nusantara:"Sultanats et VOC",pasai:"Pasai",aceh:"Aceh",malacca:"Malacca",johor:"Johor",malay_sult:"Sultanats malais",malay_s:"Royaumes malais",brunei:"Brunei",
 barangay:"Barangays et sultanats",pagan:"Pagan",ava:"Haute-Birmanie",hanthawaddy:"Hanthawaddy (Pégou)",toungoo:"Birmanie (Taungû)",konbaung:"Birmanie (Konbaung)",mrauk_u:"Arakan",shan:"États shan",
 mon:"Pays môn",sukhothai:"Sukhothaï",ayutthaya:"Ayutthaya",siam:"Siam",lanna:"Lanna",hariphunchai:"Haripunchai",dvaravati:"Dvaravati",lavo:"Lavo",thai_m:"Muang thaïs",lan_xang:"Lan Xang",
 laos_k:"Royaumes lao",papua:"Nouvelle-Guinée",manchukuo:"Mandchoukouo",formosa:"Taïwan",venice:"Venise"};
// nom du jeu de données → identifiant (chaîne) ou liste [année de fin exclue, identifiant]
const NAMEMAP={
"Kartli-Kakheti":"georgia","Mongolia (Northern Yuan)":"mongolia_n","Deccan kingdoms":[[1318,"deccan_h"],[1347,"delhi"],[9999,"deccan_s"]],"Bahmani Sultanate":[[1347,"delhi"],[1527,"deccan_s"],[9999,"deccan_s"]],"Jaunpur":[[1394,"delhi"],[1479,"jaunpur"],[9999,"delhi"]],
"Yemen (North)":"yemen","Transjordan":[[1946,"britain"],[9999,"M:Jordan"]],
"Kyivan Rus":[[1132,"kievan_rus"],[1240,"rus_princ"],[9999,"golden_horde"]],"Kievan Rus":[[1132,"kievan_rus"],[1240,"rus_princ"],[9999,"golden_horde"]],"Other Rus Principalities":"rus_princ",
"Principality of Novgorod":"novgorod","Novgorod":[[1478,"novgorod"],[9999,"russia"]],"Principality of Vladimir-Suzdal":[[1331,"vladimir"],[9999,"rus_princ"]],"Ryazan":[[1521,"rus_princ"],[9999,"russia"]],
"Volga Bulgars":[[1236,"volga_bulgar"],[9999,"golden_horde"]],"Peshemegs":"pecheneg","Saami":"finno","Sámi":"finno","Sami":"finno","Samis":"finno","Karelians":"finno","Komi":[[1472,"finno"],[9999,"russia"]],
"Arctic marine mammal hunters":"siberia_p","Nenets":[[1601,"siberia_p"],[9999,"russia"]],"Enets":[[1610,"siberia_p"],[9999,"russia"]],"Nganasan":[[1610,"siberia_p"],[9999,"russia"]],"Yukagir":[[1640,"siberia_p"],[9999,"russia"]],
"Poland-Lithuania":[[1514,"lithuania"],[1611,"russia"],[1654,"lithuania"],[9999,"russia"]],"Polish–Lithuanian Commonwealth":[[1654,"lithuania"],[9999,"russia"]],"Crimean Khanate":[[1783,"crimea"],[9999,"russia"]],
"Sweden":[[1721,"sweden"],[9999,"russia"]],"Astrakhan Khanate":[[1556,null],[9999,"russia"]],
"Song Empire":"song","Liao":[[1125,"liao"],[1234,"jin"],[9999,"mongol"]],"Tungusic Tribes":[[1234,"jin"],[9999,"mongol"]],"Xixia":[[1227,"xixia"],[9999,"mongol"]],
"Nan Chao":[[1253,"dali"],[9999,"mongol"]],"Mongols":"mongols_t","Mongol Empire":[[1206,"mongols_t"],[1271,"mongol"],[9999,"yuan"]],"Kara Khitai Khaganate":[[1218,"qara_khitai"],[9999,"mongol"]],
"Great Khanate":[[1271,"mongol"],[1368,"yuan"],[9999,"ming"]],"Tibet":"tibet","Ming Empire":[[1644,"ming"],[9999,"qing"]],"Ming Chinese Empire":[[1644,"ming"],[9999,"qing"]],
"Manchu Empire":[[1912,"qing"],[9999,"roc"]],"Qing Empire":[[1912,"qing"],[9999,"roc"]],"Post-Ming Warlords":[[1662,"ming_s"],[1681,"sanfan"],[9999,"qing"]],
"Chinese Warlords":"roc","Chinese warlords":"roc","Manchuria":[[1932,"roc"],[9999,"manchukuo"]],"Xinjiang":"roc","Mongolia":"mongolia","Far Eastern SSR":"russia",
"Korea":[[1392,"goryeo"],[1897,"joseon"],[1910,"korean_emp"],[9999,"chosen"]],"Goryeo":[[1392,"goryeo"],[9999,"joseon"]],
"Imperial Japan (Fujiwara)":[[1185,"heian"],[1333,"kamakura"],[9999,"muromachi"]],"Shogun Japan (Kamakura)":[[1333,"kamakura"],[1573,"muromachi"],[9999,"azuchi"]],
"Japan":[[1573,"muromachi"],[1603,"azuchi"],[1868,"tokugawa"],[9999,"japan"]],"Japan (Warring States)":[[1573,"muromachi"],[1603,"azuchi"],[9999,"tokugawa"]],
"Tokugawa shogunate":[[1868,"tokugawa"],[9999,"japan"]],"Imperial Japan":"japan","Empire of Japan":"japan","Ainu":"ainu","Ainus":"ainu",
"Taiwan":[[1624,"taiwan_ab"],[1662,"netherlands"],[1683,"tungning"],[1895,"qing"],[9999,"formosa"]],"Dutch Formosa":[[1662,"netherlands"],[1683,"tungning"],[9999,"qing"]],
"Taiwanese Tribes":"taiwan_ab","Middag Kingdom":"taiwan_ab","Hainan":[[1279,"song"],[1368,"yuan"],[1644,"ming"],[9999,"qing"]],"Hong Kong":[[1644,"ming"],[1842,"qing"],[9999,"britain"]],
"Siberians":"siberia_p","Paleo-Siberian hunter-gatherers":"siberia_p","Finno-Ugric taiga hunter-gatherers":"siberia_p","Khanty":[[1600,"siberia_p"],[9999,"russia"]],"Itelmen":[[1711,"siberia_p"],[9999,"russia"]],
"Koryaks":[[1711,"siberia_p"],[9999,"russia"]],"Chukchi":"siberia_p","Sakhalin (RU)":"russia",
"Kimek-Kipchak khaganate":"kipchak","Cuman-Kipchak confederation":"kipchak","Cuman Khanates":[[1240,"kipchak"],[9999,"golden_horde"]],"Oghuz":"oghuz","Karkhanids":"karakhanid",
"Chagatai Khanate":[[1347,"chagatai"],[9999,"moghul"]],"Khanate of the Golden Horde":"golden_horde","Golden Horde":"golden_horde","White Horde":"golden_horde","Blue Horde":"golden_horde",
"Ilkhanate":[[1335,"ilkhanate"],[9999,"jalayirid"]],"Oirat Confederation":"oirat","Timurid Empire":[[1507,"timurid"],[9999,"shaybanid"]],"Timurid Emirates":[[1507,"timurid"],[9999,"shaybanid"]],
"Byzantine Empire":[[1337,"byzantine"],[9999,"ottoman"]],"Liao (fix)":[[1125,"liao"],[9999,"jin"]],"Seljuk (fix)":"seljuk","Seljuk KH (fix)":[[1157,"seljuk"],[9999,"khwarazm"]],"Rum (fix)":"rum","Cilicia (fix)":[[1375,"armenia"],[9999,"mamluk"]],"Trebizond (fix)":[[1204,"byzantine"],[9999,"trebizond"]],"Abbasid (fix)":"abbasid","Mamluk (fix)":"mamluk","Khwarazm (fix)":"khwarazm","Kazan (fix)":[[1438,"golden_horde"],[1552,"kazan"],[9999,"russia"]],"Odisha (fix)":[[1077,"pala"],[1568,"odisha"],[9999,"bengal_s"]],"Arakan (fix)":"mrauk_u","Pegu (fix)":"hanthawaddy","Yuan Mongolia (fix)":[[1368,"yuan"],[9999,"mongolia_n"]],"Portuguese Goa":[[1510,"deccan_s"],[9999,"portugal"]],"Trebizond":[[1461,"trebizond"],[9999,"ottoman"]],
"Armenia":[[1375,"armenia"],[1828,"qajar"],[1918,"russia"],[1921,"M:Armenia"],[9999,"M:Turkey"]],"Kingdom of Georgia":"georgia","Georgia":[[1801,"georgia"],[9999,"M:Georgia"]],"Azerbaijan":"M:Azerbaijan",
"Cyprus":[[1192,"byzantine"],[1571,"cyprus"],[1878,"ottoman"],[1960,"britain"],[9999,"M:Cyprus"]],"United Kingdom of Great Britain and Ireland":"britain","United Kingdom":"britain",
"Fatimid Caliphate":[[1171,"fatimid"],[1250,"ayyubid"],[9999,"mamluk"]],"Mamluke Sultanate":[[1517,"mamluk"],[9999,"ottoman"]],
"Buyid Emirate":[[1055,"buyid"],[1194,"seljuk"],[1221,"khwarazm"],[9999,"mongol"]],"Buwayhid Emirates":[[1055,"buyid"],[1194,"seljuk"],[1221,"khwarazm"],[9999,"mongol"]],"Buyid dynasty":[[1055,"buyid"],[1194,"seljuk"],[1221,"khwarazm"],[9999,"mongol"]],
"Seljuk Empire":[[1194,"seljuk"],[1221,"khwarazm"],[9999,"mongol"]],"Seljuk Caliphate":[[1308,"rum"],[9999,"beyliks"]],"Beylik of Aydin":[[1425,"beyliks"],[9999,"ottoman"]],
"Khwarazmian dynasty":[[1221,"khwarazm"],[9999,"mongol"]],"Ghaznavid Emirate":[[1186,"ghaznavid"],[1215,"ghurid"],[1221,"khwarazm"],[9999,"mongol"]],
"Ottoman Empire":"ottoman","Ottoman Sultanate":[[1923,"ottoman"],[9999,"M:Turkey"]],"Turkey":"M:Turkey","Emirate of the White Sheep Turks":[[1501,"aq_qoyunlu"],[9999,"safavid"]],
"Safavid Empire":[[1736,"safavid"],[1747,"afsharid"],[9999,"zand"]],"Persia":[[1794,"zand"],[1925,"qajar"],[9999,"pahlavi"]],"Iran":[[1925,"qajar"],[9999,"pahlavi"]],
"Afghanistan":[[1826,"durrani"],[9999,"afghanistan"]],"Khiva Khanate":"khiva","Bukara Khanate":[[1599,"shaybanid"],[9999,"bukhara"]],"Bokhara Khanate":"bukhara",
"central Asian khanates":"khanates_ca","Turan":"khanates_ca","Quazaq Khanate":"kazakh","Nogai Horde":[[1634,"nogai"],[1771,"kalmyk"],[9999,"russia"]],"Khanate of Sibir":[[1598,"sibir"],[9999,"russia"]],
"Grand Duchy of Moscow":"russia","Kazan Khanate":[[1552,null],[9999,"russia"]],"Tsardom of Muscovy":"russia","Russian Empire":"russia","USSR":"russia",
"Muscat":"oman","Maskat":"oman","Oman":"oman","Muscat and Oman":"oman","Oman (British Raj)":"oman","Gharra":"oman","Yemen":"yemen","Yemen (UK)":"britain","Hadramaut":"hadramaut","Mahra":"mahra",
"British Protectorate":"britain","Arabs":"arab_t","Nejd":[[1818,"saud1"],[1824,"arab_t"],[1891,"saud2"],[9999,"rashidi"]],"Arabia":[[1891,"saud2"],[1902,"rashidi"],[9999,"saudi"]],
"Arabia (Nejd)":"saudi","Saudi Arabia":"saudi","Hail":[[1921,"rashidi"],[9999,"saudi"]],"Emirate of Bin Shal'an":"saudi","Hejaz":[[1925,"hejaz"],[9999,"saudi"]],"Kuwait":"kuwait","Qatar":"qatar",
"Trucial Oman":"britain","Egypt":[[1841,"egypt"],[9999,"ottoman"]],"Syria (France)":[[1946,"france"],[9999,"M:Syria"]],"Mesopotamia (GB)":[[1932,"britain"],[9999,"M:Iraq"]],
"Mandatory Palestine (GB)":"britain","Israel":"britain","Greece":[[1922,"greece"],[9999,"M:Turkey"]],"Italy":[[1921,"italy"],[9999,"M:Turkey"]],
"Chola Empire":[[1279,"chola"],[1336,"pandya"],[9999,"vijayanagara"]],"Cholas":[[1279,"chola"],[1336,"pandya"],[9999,"vijayanagara"]],"Chalukya Empire":[[1189,"chalukya"],[9999,"deccan_h"]],
"Western Chalukyas":[[1189,"chalukya"],[9999,"deccan_h"]],"Palas":[[1161,"pala"],[9999,"sena"]],"Senas":[[1204,"sena"],[9999,"delhi"]],"Pratiharas":[[1036,"pratihara"],[9999,"rajputs"]],
"Rajput kingdoms":"rajputs","Chauhans":"rajputs","Paramas":"rajputs","Chandellas":"rajputs","Solankis":"rajputs","Klachuris":"rajputs","Rajastan":"rajputs","Rajputana":"rajputs",
"Soomra Emirate":"soomra","Kalinga":"orissa","Orissa":[[1568,"orissa"],[1592,"bengal_s"],[1751,"mughal"],[1803,"maratha"],[9999,"britain"]],
"Sultanate of Delhi":[[1206,"ghurid"],[1526,"delhi"],[1540,"mughal"],[1555,"sur"],[9999,"mughal"]],"Kashmir and Ladakh":"kashmir","Pandya state":[[1336,"pandya"],[9999,"vijayanagara"]],
"Sinhalese kingdom":"lanka","Sinhalese kingdoms":"lanka","Saylan":[[1597,"lanka"],[9999,"portugal"]],"Ceylon":[[1658,"portugal"],[1796,"netherlands"],[1948,"britain"],[9999,"M:Sri Lanka"]],
"Ceylon (Dutch)":[[1796,"netherlands"],[9999,"britain"]],"Kandy":[[1815,"kandy"],[9999,"britain"]],"Kamarupa":[[1228,"kamarupa"],[9999,"ahom"]],"Assam":[[1826,"ahom"],[9999,"britain"]],
"minor Hindu and Buddhist states":"hindu_k","minor Hindu kingdoms":"hindu_k","minor Hindu and Buddhist kingdoms":"hindu_k","Hindu kingdoms":"hindu_k","Islamic and Hindu states":"india_states",
"Vijayanagara":[[1646,"vijayanagara"],[9999,"nayaks"]],"Ahmadnagar":[[1636,"deccan_s"],[1674,"mughal"],[1689,"maratha"],[9999,"mughal"]],"Bijapur":[[1686,"deccan_s"],[9999,"mughal"]],"Golkonda":[[1687,"deccan_s"],[9999,"mughal"]],
"Bidar":[[1686,"deccan_s"],[9999,"mughal"]],"Berar":[[1596,"deccan_s"],[9999,"mughal"]],"Golconda":"hyderabad","Bengal":[[1352,"delhi"],[1576,"bengal_s"],[1757,"mughal"],[9999,"britain"]],
"Gujarat":[[1573,"gujarat_s"],[9999,"mughal"]],"Sind":[[1591,"sindh"],[1701,"mughal"],[1843,"sindh"],[9999,"britain"]],"Punjab":[[1526,"delhi"],[9999,"mughal"]],"Gondwana":"gond",
"Mughal Empire":[[1540,"mughal"],[1555,"sur"],[1858,"mughal"],[9999,"britain"]],"Maratha":[[1818,"maratha"],[9999,"britain"]],"Maratha Confederacy":[[1818,"maratha"],[9999,"britain"]],
"Mahratta states":[[1818,"maratha"],[9999,"britain"]],"Lahore":[[1849,"sikh"],[9999,"britain"]],"Multan":[[1818,"durrani"],[1849,"sikh"],[9999,"britain"]],"Oudh":[[1856,"awadh"],[9999,"britain"]],
"Mysore":"mysore","Mysore (Indian princely state)":"mysore","Carnatic":[[1801,"carnatic"],[9999,"britain"]],"Travancore":"travancore","Cochin":[[1795,"netherlands"],[9999,"britain"]],
"Malabar":[[1792,"mysore"],[9999,"britain"]],"Goa":"portugal","Madras":"britain","India":"britain","British East India Company":"britain","British Raj":[[1947,"britain"],[9999,"M:India"]],
"Nepal":"nepal","Bhutan":"bhutan","Sikkim (Indian princely state)":"sikkim","Arakan":[[1785,"mrauk_u"],[1826,"konbaung"],[9999,"britain"]],"Arakan (Indian princely state)":"mrauk_u",
"Khmer Empire":[[1431,"khmer"],[9999,"cambodia"]],"Cambodia":"cambodia","Champa":[[1832,"champa"],[9999,"nguyen"]],"Champa City States":[[1832,"champa"],[9999,"nguyen"]],
"Annam":[[1802,"dai_viet"],[9999,"nguyen"]],"Đại Việt":[[1802,"dai_viet"],[9999,"nguyen"]],"Cochin China":[[1802,"dai_viet"],[1862,"nguyen"],[9999,"france"]],
"French Indochina":"france","French Indo-China":"france","Srivijaya Empire":[[1290,"srivijaya"],[9999,"malayu"]],"East Java":[[1045,"kahuripan"],[1222,"kediri"],[1293,"singhasari"],[9999,"majapahit"]],
"Kediri":[[1222,"kediri"],[1293,"singhasari"],[9999,"majapahit"]],"Malays":"malay_s","Malaysian Islamic states":[[1600,"islam_states"],[9999,"nusantara"]],
"Dutch East Indies":[[1830,"nusantara"],[1949,"netherlands"],[9999,"M:Indonesia"]],"Netherlands Indies":[[1830,"nusantara"],[1949,"netherlands"],[9999,"M:Indonesia"]],
"Papuans":"papua","Papua New Guinea":"papua","Aceh":[[1496,"pasai"],[9999,"aceh"]],"Malacca":[[1511,"malacca"],[9999,"johor"]],
"Malaya":[[1874,"malay_sult"],[1957,"britain"],[9999,"M:Malaysia"]],"Malaysia":[[1874,"malay_sult"],[1957,"britain"],[9999,"M:Malaysia"]],"Brunei":"brunei",
"Philippines":[[1565,"barangay"],[1898,"spain"],[1946,"usa"],[9999,"M:Philippines"]],"Kingdom of Pagan":[[1297,"pagan"],[9999,"ava"]],"Bagan":[[1297,"pagan"],[9999,"ava"]],"Pagan":[[1297,"pagan"],[9999,"ava"]],
"Pyu state":[[1297,"pagan"],[9999,"ava"]],"Mon state":[[1057,"mon"],[1287,"pagan"],[9999,"hanthawaddy"]],"Burmese kingdoms":[[1555,"ava"],[9999,"toungoo"]],"Ava":[[1752,"toungoo"],[9999,"konbaung"]],
"Pegu":[[1539,"hanthawaddy"],[9999,"toungoo"]],"Burma":[[1886,"konbaung"],[1948,"britain"],[9999,"M:Myanmar"]],"Shan states":"shan","Kingdom of Sukhotai":[[1238,"thai_m"],[9999,"sukhothai"]],
"Sukhothai":[[1438,"sukhothai"],[9999,"ayutthaya"]],"Ayutthaya":[[1767,"ayutthaya"],[9999,"siam"]],"Rattanakosin Kingdom":"siam","Siam":"siam","Lan Na":[[1292,"hariphunchai"],[9999,"lanna"]],
"Haripunjaya":[[1292,"hariphunchai"],[9999,"lanna"]],"Harapunchai":[[1292,"hariphunchai"],[9999,"lanna"]],"Dvaravati":"dvaravati","Lopburi Kingdom":"lavo",
"Laos":[[1353,"thai_m"],[1707,"lan_xang"],[1893,"laos_k"],[1953,"france"],[9999,"M:Laos"]],"Laotian states":[[1893,"laos_k"],[9999,"france"]]
};
// libellés : chaîne ou liste [année de fin exclue, libellé]
const LBL={"Kartli-Kakheti":"Kartli-Kakhétie","Transjordan":[[1946,"Transjordanie (mandat)"],[9999,null]],"Bahmani Sultanate":[[1347,null],[9999,"Sultanat bahmanide"]],"Jaunpur":"Jaunpur","Deccan kingdoms":[[1318,null],[1347,null],[9999,"Sultanat bahmanide"]],"Alans":"Alains","Saami":"Sames","Sámi":"Sames","Sami":"Sames","Samis":"Sames","Karelians":"Caréliens","Komi":"Komis","Arctic marine mammal hunters":"Chasseurs arctiques","Nenets":"Nénètses","Enets":"Énetses",
 "Nganasan":"Nganassanes","Yukagir":"Ioukaguirs","Ryazan":"Riazan","Poland-Lithuania":"Pologne-Lituanie","Polish–Lithuanian Commonwealth":"Pologne-Lituanie","Sweden":[[1721,"Ingrie suédoise"],[9999,null]],
 "Astrakhan Khanate":"Khanat d'Astrakhan","Khazars":"Steppes du Caucase du Nord","Maratha":[[1818,null],[9999,"Inde britannique (ex-marathe)"]],"Maratha Confederacy":[[1818,null],[9999,"Inde britannique (ex-marathe)"]],"Mahratta states":[[1818,null],[9999,"Inde britannique (ex-marathe)"]],
 "Mughal Empire":[[1858,null],[9999,"Inde britannique"]],"Orissa":[[1803,null],[9999,"Odisha"]],"Cyprus":[[1878,null],[9999,"Chypre"]],"Burma":"Birmanie","Oudh":[[1856,null],[9999,"Awadh"]],
 "Tungusic Tribes":[[1234,"Jin (Mandchourie)"],[9999,null]],"Kazan Khanate":"Khanat de Kazan","Kandy":[[1815,null],[9999,"Kandy"]],"Xinjiang":"Xinjiang","Far Eastern SSR":"Extrême-Orient russe","Taiwan":"Taïwan","Dutch Formosa":"Taïwan","Middag Kingdom":"Royaume de Middag",
 "Hainan":"Hainan","Hong Kong":"Hong Kong","Siberians":"Peuples de Sibérie","Paleo-Siberian hunter-gatherers":"Peuples paléo-sibériens","Finno-Ugric taiga hunter-gatherers":"Peuples ouraliens de la taïga",
 "Khanty":[[1600,"Khanty et Mansi"],[9999,"Sibérie russe"]],"Itelmen":[[1711,"Itelmènes"],[9999,"Kamtchatka russe"]],"Koryaks":[[1711,"Koriaks"],[9999,"Sibérie russe"]],"Chukchi":"Tchouktches","Sakhalin (RU)":"Sakhaline",
 "White Horde":"Horde Blanche","Blue Horde":"Horde Bleue","Beylik of Aydin":[[1425,"Aydın"],[9999,"Aydın"]],"Armenia":[[1375,null],[1918,"Arménie russe"],[1921,null],[9999,null]],
 "United Kingdom of Great Britain and Ireland":"Chypre","United Kingdom":"Chypre","Peshemegs":"Petchénègues","Shirvan":"Chirvan","Gharra":"Oman intérieur","Yemen (UK)":"Aden et protectorat",
 "British Protectorate":"Protectorats d'Arabie du Sud","Trucial Oman":"États de la Trêve","Syria (France)":"Syrie et Liban (mandat)","Mesopotamia (GB)":"Irak (mandat)",
 "Mandatory Palestine (GB)":"Palestine (mandat)","Israel":"Palestine (mandat)","Greece":[[1922,"Zone grecque (Smyrne)"],[9999,null]],"Italy":[[1921,"Zone italienne (Antalya)"],[9999,null]],"Bulgaria":"Bulgarie",
 "Chauhans":"Chauhan","Paramas":"Paramara","Chandellas":"Chandela","Solankis":"Solanki","Klachuris":"Kalachuri","Saylan":"Ceylan","Ceylon":"Ceylan","Ceylon (Dutch)":"Ceylan (côtes)",
 "Ahmadnagar":[[1674,"Ahmadnagar"],[1689,"Marathes (Shivaji)"],[9999,"Ahmadnagar"]],"Bijapur":"Bijapur","Golkonda":"Golconde","Bidar":"Bidar","Berar":"Bérar","Golconda":"Hyderabad (Nizam)","Bengal":[[1576,null],[1757,"Bengale"],[9999,"Bengale"]],
 "Punjab":"Pendjab","Multan":"Multan","Lahore":[[1799,"Misls sikhs"],[9999,null]],"Cochin":"Cochin","Malabar":"Malabar","Goa":"Goa","Madras":"Madras",
 "India":"Circars du Nord / Baloutchistan","British East India Company":"Compagnie des Indes","British Raj":[[1947,"Raj britannique"],[9999,null]],"Cochin China":"Cochinchine",
 "French Indochina":"Indochine française","French Indo-China":"Indochine française","Dutch East Indies":[[1830,null],[9999,"Indes néerlandaises"]],"Netherlands Indies":[[1830,null],[9999,"Indes néerlandaises"]],
 "Malacca":[[1511,null],[9999,"Johor (Malacca portugaise)"]],"Malaya":[[1874,null],[9999,"Malaisie britannique"]],"Malaysia":[[1874,null],[9999,"Malaisie britannique"]],"Philippines":"Philippines",
 "Laos":[[1893,null],[9999,"Laos (protectorat)"]],"Laotian states":[[1893,null],[9999,"Laos (protectorat)"]],"Mon state":"Pays môn","Pyu state":[[1297,"Pagan (ancien pays pyu)"],[9999,null]],
 "Papuans":"Nouvelle-Guinée","Papua New Guinea":"Nouvelle-Guinée","Grand Duchy of Moscow":"Moscovie","Tsardom of Muscovy":"Russie (tsarat)","Russian Empire":"Empire russe","USSR":"URSS",
 "Nogai Horde":[[1634,null],[1771,null],[9999,"Steppe russe"]],"Khanate of Sibir":[[1598,null],[9999,"Sibérie russe"]],"Egypt":[[1841,null],[9999,"Hedjaz"]],"Hejaz":"Hedjaz"};
// corrections par instantané : [identifiant, libellé] ou liste [aire minimale (km²), identifiant, libellé]
const LABELFIX={
 "1400":{"Great Khanate":["ming","Chine des Ming"]},
 "1492":{"Chagatai Khanate":["moghul","Moghulistan et steppes mongoles"],"Ming Empire":["ming","Chine des Ming"]},
 "1530":{"Bukara Khanate":["moghul","Khanat de Yarkand"],"Khiva Khanate":["shaybanid","Khanats ouzbeks (Boukhara, Khiva)"]},
 "1600":{"central Asian khanates":["mongolia_n","Mongols (Khalkha, Oïrats)"],"Khiva Khanate":["bukhara","Boukhara et Khiva"]},
 "1650":{"central Asian khanates":["mongolia_n","Mongols (Khalkha, Oïrats)"],"Khiva Khanate":["bukhara","Boukhara et Khiva"]},
 "1700":{"Khiva Khanate":["bukhara","Boukhara et Khiva"],"central Asian khanates":["oirat","Dzoungars et Mongols"],"Post-Ming Warlords":["qing",null]},
 "1715":{"central Asian khanates":["oirat","Khanat dzoungar"],"Khiva Khanate":["bukhara","Boukhara et Khiva"]},
 "1783":{"central Asian khanates":[[1e6,"khanates_ca","Kazakhs et khanats ouzbeks"],[0,null,"Daghestan"]]},
 "1815":{"central Asian khanates":["kazakh","Steppe kazakhe"],"Turan":["khanates_ca","Khiva, Boukhara, Kokand"]},
 "1880":{"central Asian khanates":["khanates_ca","Badakhchan et Pamir"]},
 "1900":{"central Asian khanates":["bukhara","Boukhara (protectorat russe)"]},
 "1920":{"Armenia":[[1e5,"M:Turkey",null],[0,"M:Armenia",null]],"Yemen":["britain","Protectorat d'Aden"]},"1938":{"Armenia":["M:Turkey",null],"Yemen":["britain","Protectorat d'Aden"],"Yemen (UK)":["britain","Protectorat d'Aden"]}
};
// lignées (continuité des formes au passage d'un instantané)
const LKN={"Kyivan Rus":"rus","Kievan Rus":"rus","Other Rus Principalities":"rus","Principality of Vladimir-Suzdal":"rus","Ryazan":"rus","Principality of Novgorod":"novgorod","Novgorod":"novgorod","Mongol Empire":"mongol","Great Khanate":"mongol","Korea":"korea","Goryeo":"korea","Imperial Japan (Fujiwara)":"japan","Shogun Japan (Kamakura)":"japan","Japan":"japan","Japan (Warring States)":"japan",
 "Tokugawa shogunate":"japan","Imperial Japan":"japan","Empire of Japan":"japan","Taiwan":"taiwan","Dutch Formosa":"taiwan","Hong Kong":"hongkong","Manchu Empire":"qing","Qing Empire":"qing",
 "Ming Empire":"ming","Ming Chinese Empire":"ming","Chinese Warlords":"roc","Chinese warlords":"roc","Manchuria":"manchuria","Xinjiang":"xinjiang","Liao":"liao","Tungusic Tribes":"liao",
 "British Raj":"raj","British East India Company":"raj","Dutch East Indies":"insulinde","Netherlands Indies":"insulinde","Malaysian Islamic states":"insulinde","French Indochina":"indochine","French Indo-China":"indochine",
 "Philippines":"philippines","Malaya":"malaya","Malaysia":"malaya","Ceylon":"ceylon","Ceylon (Dutch)":"ceylon","Saylan":"ceylon","Sinhalese kingdom":"ceylon","Sinhalese kingdoms":"ceylon",
 "Kingdom of Pagan":"burma","Bagan":"burma","Pagan":"burma","Burmese kingdoms":"burma","Ava":"burma","Burma":"burma","Ayutthaya":"siam","Rattanakosin Kingdom":"siam","Siam":"siam","Sukhothai":"siam",
 "Annam":"vietnam","Đại Việt":"vietnam","Cochin China":"cochinchine","Khmer Empire":"cambodia","Cambodia":"cambodia","Laos":"laos","Laotian states":"laos",
 "Safavid Empire":"iran","Persia":"iran","Iran":"iran","Emirate of the White Sheep Turks":"iran","Ottoman Empire":"ottoman","Ottoman Sultanate":"ottoman","Turkey":"ottoman",
 "Afghanistan":"afghan","Nejd":"saudi","Arabia":"saudi","Arabia (Nejd)":"saudi","Saudi Arabia":"saudi","Emirate of Bin Shal'an":"saudi","Hejaz":"hejaz",
 "Muscat":"oman","Maskat":"oman","Oman":"oman","Muscat and Oman":"oman","Oman (British Raj)":"oman","Syria (France)":"syria","Mesopotamia (GB)":"iraq","Mandatory Palestine (GB)":"palestine_m","Israel":"palestine_m",
 "Trucial Oman":"trucial","Kingdom of Georgia":"georgia","Georgia":"georgia","Azerbaijan":"azerbaijan","Armenia":"armenia","Cyprus":"cyprus","United Kingdom of Great Britain and Ireland":"cyprus","United Kingdom":"cyprus",
 "Grand Duchy of Moscow":"russia","Kazan Khanate":[[1552,null],[9999,"russia"]],"Tsardom of Muscovy":"russia","Russian Empire":"russia","USSR":"russia","Mughal Empire":"mughal","Maratha":"maratha","Maratha Confederacy":"maratha","Mahratta states":"maratha",
 "Mongolia":"mongolia","Tibet":"tibet","Quazaq Khanate":"kazakh","Yemen":"yemen","Kuwait":"kuwait","Qatar":"qatar","Brunei":"brunei","Nepal":"nepal","Bhutan":"bhutan","Hainan":"hainan"};
const LKS={"1400":{"Great Khanate":"ming"},"1492":{"Ming Empire":"ming"}};
const LKM={"China":"roc","Taiwan":"taiwan","Japan":"japan","South Korea":"korea","North Korea":"korea_n","Mongolia":"mongolia","Hong Kong":"hongkong","India":"raj","Pakistan":"pakistan",
 "Bangladesh":"bangladesh","Sri Lanka":"ceylon","Nepal":"nepal","Bhutan":"bhutan","Myanmar":"burma","Thailand":"siam","Laos":"laos","Cambodia":"cambodia","Vietnam":"vietnam","Malaysia":"malaya",
 "Singapore":"singapore","Brunei":"brunei","Indonesia":"insulinde","Philippines":"philippines","Timor-Leste":"timor","Turkey":"ottoman","Iran":"iran","Iraq":"iraq","Syria":"syria","Lebanon":"lebanon",
 "Israel":"palestine_m","Palestine":"palestine_t","Jordan":"jordan","Saudi Arabia":"saudi","Yemen":"yemen","Oman":"oman","United Arab Emirates":"trucial","Qatar":"qatar","Bahrain":"bahrain",
 "Kuwait":"kuwait","Georgia":"georgia","Armenia":"armenia","Azerbaijan":"azerbaijan","Kazakhstan":"kazakh","Uzbekistan":"uzbek","Turkmenistan":"turkmen","Kyrgyzstan":"kyrgyz","Tajikistan":"tajik",
 "Afghanistan":"afghan","Russia":"russia","Cyprus":"cyprus","N. Cyprus":"ncyprus","Siachen Glacier":"siachen"};
const SYM={tokugawa:"Blason (mon) aux trois feuilles de mauve (aoi) du clan Tokugawa",japan:"Disque solaire (Hinomaru), pavillon national à partir de 1870 ; chrysanthème impérial",
 qing:"Drapeau au dragon bleu sur fond jaune (1862, rectangulaire en 1889)",ottoman:"Croissant et étoile blancs sur fond rouge (forme fixée en 1844)",
 qajar:"Lion et soleil, sur le drapeau tricolore vert-blanc-rouge à partir de 1907",pahlavi:"Lion et soleil sur tricolore vert-blanc-rouge",safavid:"Emblème du lion et du soleil",
 joseon:"Taegukgi (drapeau au taeguk et aux quatre trigrammes) adopté en 1883",korean_emp:"Taegukgi ; prunier (emblème impérial)",mongol:"Étendard (tug) à neuf queues de cheval blanches",
 sikh:"Nishan Sahib (étendard triangulaire safran)",maratha:"Bhagwa Dhwaj (étendard safran)",tibet:"Drapeau aux lions des neiges (années 1910 – 1950)",
 roc:"Drapeau aux cinq couleurs (1912–1928), puis « ciel bleu, soleil blanc, terre rouge » (1928)",siam:"Éléphant blanc sur fond rouge (XIXe s.) ; drapeau tricolore (1917)",
 manchukuo:"Drapeau jaune à bandes rouge, bleue, blanche et noire",hejaz:"Drapeau de la révolte arabe (noir, vert, blanc, triangle rouge)",oman:"Drapeau rouge uni de Mascate"};
function histFlag(id,y){
 const F={britain:"_britain",netherlands:"_netherlands",usa:"_usa",italy:"_italy",greece:"_greece"};
 if(F[id]) return [F[id],0];
 if(id==="france") return y<1794?["_white",1]:["_france",0];
 if(id==="portugal") return y<1910?["_portugal_mon",1]:["_portugal",0];
 if(id==="spain") return ["_spain",1];
 if(id==="russia") return y<1700?null:y<1917?["_russia",0]:y<1923?["_redplain",1]:["_ussr",1];
 if(id==="ottoman"&&y>=1793) return ["_ottoman",1];
 if(id==="qing"&&y>=1862) return ["_qing",1];
 if(id==="roc") return y<1928?["_roc5",0]:["Taiwan",0];
 if(id==="japan"&&y>=1870) return ["Japan",0];
 if((id==="joseon"&&y>=1883)||id==="korean_emp") return ["South Korea",1];
 if(id==="siam"&&y>=1917) return ["Thailand",0];
 if((id==="qajar"&&y>=1907)||id==="pahlavi") return ["_iran_ls",1];
 if(id==="hejaz"&&y>=1917) return ["_hejaz",0];
 if(id==="saudi"&&y>=1926) return ["Saudi Arabia",1];
 if(id==="manchukuo") return ["_manchukuo",0];
 if(id==="oman"&&y>=1820) return ["_redplain",0];
 if(id==="nepal") return ["Nepal",1];
 return null;
}
// statuts particuliers des pays actuels (à partir de 1945, et pour les noms « M: » des instantanés antérieurs)
function modSpecial(key,y,ref){
 const occ=(by,note)=>({ref,by,note});
 switch(key){
  case "China": return y<1949?{ref,note:"République de Chine ; guerre civile contre les communistes (1946–1949)"}:null;
  case "Taiwan": return y<1946?occ("japan","Colonie japonaise jusqu'en octobre 1945"):{ref,note:"Gouvernement de la République de Chine replié en 1949 ; statut contesté"};
  case "North Korea": return y<1948?occ("russia","Occupation soviétique au nord du 38e parallèle (1945–1948)"):null;
  case "South Korea": return y<1948?occ("usa","Occupation américaine au sud du 38e parallèle (1945–1948)"):null;
  case "Japan": return y<1952?occ("usa","Occupation américaine (1945–1952)"):null;
  case "Mongolia": return y<1990?{ref,note:"République populaire alignée sur l'URSS"}:null;
  case "Bangladesh": return y<1947?occ("britain"):y<1972?occ("M:Pakistan","Pakistan oriental (1947–1971)"):null;
  case "Indonesia": return y<1950?occ("netherlands","Indépendance proclamée le 17 août 1945 ; guerre contre les Pays-Bas jusqu'en 1949"):null;
  case "Timor-Leste": return y<1975?occ("portugal"):y<2002?occ("M:Indonesia","Envahi par l'Indonésie (1975) ; administration de l'ONU (1999–2002)"):null;
  case "Vietnam": return y<1954?occ("france","Indépendance proclamée le 2 septembre 1945 ; guerre d'Indochine"):y<1976?{ref,note:"Divisé entre le Nord (République démocratique) et le Sud (République du Viêt Nam)"}:null;
  case "Singapore": return y<1963?occ("britain"):y<1966?occ("M:Malaysia","Membre de la Malaisie (1963–1965)"):null;
  case "Hong Kong": return y<1997?occ("britain","Colonie britannique"):{ref:"M:China",lab:"Hong Kong (Chine)",note:"Région administrative spéciale de la Chine depuis 1997"};
  case "Afghanistan": return y>=1979&&y<1989?occ("russia","Intervention soviétique (1979–1989)"):null;
  case "Yemen": return y<1967?{ref,note:"Nord indépendant (royaume puis république) ; Aden et le Sud britanniques jusqu'en 1967"}:y<1990?{ref,note:"Deux États : Yémen du Nord et Yémen du Sud (unifiés en 1990)"}:null;
  case "Palestine": return y<1948?occ("britain","Mandat britannique"):y<1967?occ("M:Jordan","Cisjordanie annexée par la Jordanie ; Gaza administrée par l'Égypte"):{ref,disp:true,dlabel:"Palestine",note:"Territoires occupés par Israël depuis 1967 ; État de Palestine proclamé en 1988"};
  case "N. Cyprus": return y<1960?occ("britain"):y<1974?{ref:"M:Cyprus",lab:"Chypre"}:{ref,disp:true,dlabel:"Chypre du Nord",note:"Sous contrôle turc depuis 1974 ; entité reconnue par la seule Turquie"};
  case "Siachen Glacier": return {ref,disp:true,dlabel:"Siachen",note:"Glacier contrôlé par l'Inde depuis 1984, revendiqué par le Pakistan"};
  case "Armenia": case "Georgia": case "Azerbaijan": { const end={Armenia:1921,Georgia:1921,Azerbaijan:1920}[key]; if(y>=1918&&y<end) return {ref,note:"Première république indépendante"}; return null; }
 }
 return null;
}
const LANGWORDS=[["Chinois","zh"],["Japonais","ja"],["Coréen","ko"],["Vietnamien","vi"],["Thaï","th"],["Lao","lo"],["Khmer","km"],["Birman","my"],["Malais","ms"],["Indonésien","id"],["Filipino","fil"],
 ["Anglais","en"],["anglais","en"],["Hindi","hi"],["Ourdou","ur"],["Bengali","bn"],["Népali","ne"],["Cinghalais","si"],["tamoul","ta"],["Dzongkha","dz"],["Persan","fa"],["dari","prs"],["Pachto","ps"],
 ["Arabe","ar"],["Hébreu","he"],["Turc","tr"],["kurde","ku"],["Arménien","hy"],["Géorgien","ka"],["Azéri","az"],["Kazakh","kk"],["Ouzbek","uz"],["Turkmène","tk"],["Kirghiz","ky"],["Tadjik","tg"],
 ["Russe","ru"],["russe","ru"],["Mongol","mn"],["Tétoum","tet"],["portugais","pt"],["Grec","el"],["Dhivehi","dv"]];
