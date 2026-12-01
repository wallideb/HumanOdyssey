// repères mondiaux (« Ailleurs dans le monde ») : [année, fin|0, titre, texte 1 phrase, portée]
const GLOBAL=[
[1000,0,"Les Nordiques à Terre-Neuve","Les Scandinaves occupent L'Anse aux Meadows vers l'an 1000 (les cernes d'arbres attestent une activité en 1021).","all"],
[1453,0,"Chute de Constantinople","Le 29 mai 1453, les Ottomans de Mehmed II prennent la ville au terme d'un siège de 53 jours, ce qui met fin à l'Empire byzantin.","all"],
[1492,0,"Christophe Colomb","Parti de Palos le 3 août 1492, il aborde les Bahamas le 12 octobre.","all"],
[1494,0,"Traité de Tordesillas","Signé le 7 juin 1494, il partage les terres à découvrir entre la Castille et le Portugal.","all"],
[1497,1499,"Vasco de Gama aux Indes","Parti de Lisbonne le 8 juillet 1497, il atteint Calicut entre le 18 et le 20 mai 1498 par la route du cap de Bonne-Espérance.","all"],
[1519,1522,"Expédition de Magellan","Partie de Séville le 10 août 1519 (appareillage de Sanlúcar le 20 septembre), la flotte entre dans le Pacifique fin novembre 1520 ; Magellan meurt le 27 avril 1521 et le Victoria, sous Elcano, rentre le 6 septembre 1522.","all"],
[1756,1763,"Guerre de Sept Ans","Le traité de Paris du 10 février 1763 y met fin et redistribue de nombreuses possessions coloniales.","all"],
[1776,0,"Indépendance des États-Unis","Le Congrès continental adopte la déclaration d'indépendance le 4 juillet 1776.","all"],
[1789,1799,"Révolution française","Prise de la Bastille le 14 juillet 1789 ; le coup d'État du 18 brumaire (9 novembre 1799) instaure le Consulat de Bonaparte.","all"],
[1791,1804,"Révolution haïtienne","L'insurrection d'esclaves de Saint-Domingue, lancée dans la nuit du 21 au 22 août 1791 (ou du 22 au 23), aboutit à l'indépendance d'Haïti le 1er janvier 1804.","all"],
[1807,1814,"Invasion napoléonienne de l'Espagne et du Portugal","Junot occupe Lisbonne le 30 novembre 1807 et les Bourbons d'Espagne renoncent à la couronne à Bayonne le 5 mai 1808.","all"],
[1815,0,"Congrès de Vienne","L'acte final est signé le 9 juin 1815, neuf jours avant Waterloo, pour régler la paix européenne après les guerres napoléoniennes.","all"],
[1869,0,"Ouverture du canal de Suez","Inauguré le 17 novembre 1869, il raccourcit d'environ 8 900 km le trajet entre la mer d'Arabie et Londres.","all"],
[1898,0,"Guerre hispano-américaine","Entre le 21 et le 25 avril 1898 (déclaration de guerre) et le 12 août 1898 (protocole de paix), les États-Unis battent l'Espagne ; le traité de Paris (10 décembre) lui fait abandonner Cuba et céder Porto Rico, Guam et les Philippines.","all"],
[1914,1918,"Première Guerre mondiale","Du 28 juillet 1914 à l'armistice du 11 novembre 1918.","all"],
[1917,0,"Révolution russe","Les bolcheviks prennent le pouvoir à Petrograd le 25 octobre 1917 (calendrier julien), soit le 7 novembre, après la chute du tsar en février.","all"],
[1919,0,"Traité de Versailles","Signé le 28 juin 1919, il reconnaît le contrôle japonais sur les possessions allemandes du Pacifique Nord et place les anciennes colonies allemandes sous mandat de la Société des Nations.","all"],
[1929,0,"Krach de Wall Street","Les 24 et 29 octobre 1929, la crise boursière ouvre la Grande Dépression.","all"],
[1939,1945,"Seconde Guerre mondiale","Du 1er septembre 1939 à la reddition du Japon le 2 septembre 1945 ; l'Allemagne capitule le 8 mai 1945.","all"],
[1945,0,"Création de l'ONU","La Charte est signée à San Francisco le 26 juin 1945 et entre en vigueur le 24 octobre.","all"],
[1962,0,"Crise des missiles de Cuba","Du 16 au 28 octobre 1962, treize jours de crise nucléaire entre les États-Unis et l'Union soviétique.","all"],
[1973,0,"Premier choc pétrolier","Les pays exportateurs de pétrole décident de hausses de prix qui bouleversent l'économie mondiale.","all"],
[1989,1991,"Fin de la guerre froide","Le mur de Berlin s'ouvre le 9 novembre 1989 ; l'Union soviétique est formellement dissoute le 26 décembre 1991.","all"],
[2001,0,"Attentats du 11 septembre","Les attentats d'Al-Qaïda aux États-Unis font près de 3 000 morts et déclenchent la « guerre contre le terrorisme ».","all"],
[2008,0,"Crise financière mondiale","La faillite de Lehman Brothers, le 15 septembre 2008, déclenche une panique interbancaire.","all"],
[2020,0,"Pandémie de COVID-19","L'OMS déclare la pandémie en mars 2020 ; les frontières de nombreux États du Pacifique restent fermées pendant des mois.","all"],
[2022,0,"Invasion russe de l'Ukraine","L'invasion, lancée en 2022, perturbe l'agriculture et le transport maritime ukrainiens et aggrave la crise alimentaire mondiale.","all"]
];
const GSRC=["L'Anse aux Meadows","Chute de Constantinople","Christophe Colomb","Traité de Tordesillas","Vasco de Gama","Fernand de Magellan","Guerre de Sept Ans","Déclaration d'indépendance des États-Unis","Révolution française","Révolution haïtienne","Guerre d'indépendance espagnole","Congrès de Vienne","Canal de Suez","Guerre hispano-américaine","Première Guerre mondiale","Révolution russe","Traité de Versailles (1919)","Krach de 1929","Seconde Guerre mondiale","Organisation des Nations unies","Crise des missiles de Cuba","Premier choc pétrolier","Dissolution de l'Union soviétique","Attentats du 11 septembre 2001","Crise financière de 2007-2008","Pandémie de Covid-19","Invasion de l'Ukraine par la Russie"];
const REGION={australia:["Australia"],melanesia:["Papua New Guinea","Western New Guinea","Solomon Is.","Vanuatu","New Caledonia","Fiji"],micronesia:["Palau","Micronesia","Marshall Is.","Kiribati","Nauru","Guam","N. Mariana Is."],polynesia:["Tonga","Samoa","American Samoa","Tuvalu","Wallis and Futuna Is.","Cook Is.","Niue","Fr. Polynesia","Pitcairn Is.","Hawaii","Rapa Nui","Norfolk Island"],nz:["New Zealand"]};
