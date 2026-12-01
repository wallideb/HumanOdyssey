// Corrections géométriques des instantanés (anneaux lon/lat grossiers, découpés sur les terres) :
// chaque polygone est retiré des entités existantes puis ajouté sous le nom indiqué.
// Sources des tracés : cartes des articles Wikipédia correspondants (limites les plus admises, approximatives).
export const KOREA_S=[[124.0,39.8],[125.6,39.7],[127.3,39.4],[128.6,39.7],[130,40],[131,38],[130,33.4],[124,33.4]]; // Goryeo vassal (nord-est sous administration Yuan)
export const KOREA=[[124.1,40.0],[125.5,40.6],[127.0,41.3],[128.3,41.7],[129.9,42.0],[130.8,42.6],[131.5,41],[131,33],[124,33.2]];
export const MONG_N=[[86.5,49.2],[90,50.5],[95,51],[100,51.5],[106,52],[112,51],[118,50],[121,48.5],[122,46],[121,44],[118.5,42.3],[115,41.6],[112,41.2],[109,40.8],[106,40.6],[102,40.6],[98,41],[95,42],[91,44],[88,46.5]];
const NEPAL=[[80.1,28.8],[81,30.2],[82.5,30.3],[84,29.3],[86,28.2],[88.1,27.9],[88.2,26.4],[85,26.6],[83,27.3],[81,28.2]];
const ASSAM=[[89.8,26.2],[91,26.8],[93,27.1],[95.5,27.8],[96,27.3],[94,26.5],[92.5,25.7],[90.5,25.9]];
const LAOS=[[100.5,21.5],[101.8,22.4],[103,21.7],[104.5,20.5],[104,19],[105,18],[106,16.5],[105.7,14.3],[104,14.4],[102.6,17.9],[101.2,17.6],[100.5,19.5]];
const LANNA=[[97.5,18.2],[98,20.2],[99.5,20.5],[100.5,20.3],[101,19.2],[100.5,17.7],[99.5,17.3],[98.3,17.5]];
const KASHMIR=[[73.5,33.2],[73.6,34.6],[74.5,35.2],[76,35.4],[77,34.6],[76.5,33.4],[75.2,32.7]];
const PUNJAB_G=[[70.6,29.8],[71.3,33.6],[73.4,34.0],[75.4,32.5],[75.6,30.6],[73,29.4]];
const DECCAN_N=[[73,21],[78,21.5],[81,20],[82,17.2],[79.5,16.3],[76.5,16.0],[74.2,15.8],[73.3,17]];
const BAHMANI=[[72.8,21],[77,21.3],[80,20.5],[81.5,18],[80.5,16.5],[78,16],[76,15.8],[74,15.6],[73.4,16.5]];
const VIJAYA=[[73.5,15.7],[76,15.8],[78,16],[80.5,16.5],[80.6,13],[80,10],[79,8],[77.4,7.8],[76.2,9.5],[74.8,12.8]];
const BENGAL=[[86,27],[89,26.5],[92,25.5],[92.4,22],[89,21.5],[87,21.4],[86,23]];
const JAUNPUR=[[80,27.5],[84.5,27.3],[84.5,25],[81.5,24.5],[80,25.5]];
const GUJARAT=[[68.5,23.8],[70,24.5],[72.5,24.5],[74,23.5],[74,21],[73,20.5],[70.5,20.7],[69,22]];
const SAFAVID1530=[[44,39.8],[45.5,41],[47,41.6],[49,41.5],[50,40],[49,38.6],[51,37.2],[54,37.5],[56,38],[60,37],[61.4,35],[61,31.3],[62,29.5],[58.5,25.5],[56,26.8],[52,27.6],[50.4,29.4],[48.6,29.9],[47.5,30.5],[46.5,31],[44.5,32.3],[42.8,33.4],[42.3,34.6],[43.4,36],[44,37.2],[44.4,38.3]];
const GEORGIA_RU=[[40,43.6],[42,43.6],[44,43.2],[46.7,41.8],[46.5,41],[45,41.1],[43.5,41.1],[42,41.5],[41.5,41.5]];
const YEMEN_N=[[42.6,17.4],[43.4,17.6],[44.5,17.4],[45.8,17.3],[46,16],[45.6,15],[45,13.9],[44.4,13.2],[43.6,12.8],[43.3,13.5],[42.8,15]];
const TRANSJ=[[34.9,29.4],[35.5,31.3],[35.6,32.7],[36.8,32.3],[38.8,33.4],[39.3,32.2],[37,31.5],[38,30.5],[37.5,29.2]];
const TAIWAN=[[119.9,21.8],[119.9,25.5],[122.3,25.5],[122.3,21.8]];
const MUSCOVY1400=[[32.5,55.5],[34,57.5],[37,58.5],[41,58.8],[44.5,57.5],[45,56],[42.5,55],[39,54],[35.5,54.2]];
const SIB1600=[[58,56],[66,55.5],[75,55],[85,55.5],[89,56.5],[89,85],[58,85]];
const SIB1650=[[58,56],[66,55.5],[75,55],[88,54],[100,54],[104,52],[110,51.5],[117,50],[120,52],[127,53.5],[135,55],[140,58],[150,59],[165,60],[192,64],[192,85],[58,85]];
const SIB1700=[[58,56],[66,55],[75,54.5],[88,53.5],[98,51.8],[104,51.5],[108,50.5],[116,50],[119.5,50.3],[120.5,53.3],[123,53.5],[127,55],[135,55.5],[138,56],[150,59],[165,60],[192,64],[192,85],[58,85]];
const ARMENIA_P=[[43.5,40.0],[44.8,39.7],[46.5,38.9],[46.6,39.6],[45.6,40.9],[44.5,41.1],[43.5,41.1]];
const KARTLI=[[41.5,41.5],[42,43.4],[44,43],[46.7,41.8],[46.5,41],[45,41.1],[43.5,41.1]];
const CAUC_RU=[[37,45],[48,45],[50,41.5],[49,39],[48,38.4],[46.5,38.9],[44.8,39.7],[43.5,40.0],[43,41.0],[42.8,41.6],[41.5,41.5],[37,44.5]];

// --- revue des frontières anciennes (17/11/2026) : tracés approximatifs d'après les cartes des articles Wikipédia cités dans les fiches ---
const LIAO=[[107,41],[106,45],[108,48.5],[113,49.5],[117,50.5],[121,53],[126,53],[131,49],[135,47.5],[131,43],[127,41.5],[124.5,40],[121,39],[118,39.2],[116,38.8],[114,39.3],[112,40]]; // Liao
const SELJ_KH=[[55,37.5],[56.5,38.5],[59,38.5],[61.5,38.4],[63.5,38.8],[63.5,36],[62.8,34],[61,34.3],[60.5,32.5],[58,32.5],[55,34]]; // Khorasan seldjoukide (Merv, Nichapour, Hérat)
const SELJ_AZ=[[44.5,39.5],[46.5,39.3],[48,38.6],[48.5,37.5],[47,36.6],[45.3,37],[44.3,38]]; // Azerbaïdjan (Tabriz)
const RUM1100=[[30.5,38.0],[31.5,39.5],[33,39.8],[34.5,39.4],[35,38.3],[34.3,37.3],[33.5,36.8],[32,37.0],[31,37.4]]; // Roum après 1097 (Konya)
const RUM1200=[[29.5,38.2],[30.5,39.6],[31.5,40.2],[33,40.8],[35,41.3],[36.5,41.0],[38,40.5],[40,40.4],[41,39.5],[40.5,38.2],[38.8,37.9],[37,37.7],[35.6,37.9],[34.9,37.3],[34.3,36.4],[32.5,36.1],[31.5,36.7],[30.6,36.8],[29.8,37.3]];
const CILICIA=[[34.3,36.4],[34.9,37.3],[35.6,37.9],[36.5,38.1],[37.0,37.6],[36.6,37.0],[36.2,36.5],[35.8,36.6],[35.3,36.6],[34.6,36.3]]; // Arménie de Cilicie (Sis)
const TREBIZ=[[36.5,41.0],[37.5,41.2],[39,41.1],[40.5,41.0],[41.6,41.4],[42,41.7],[41.5,40.8],[40,40.4],[38,40.5]];
const IRAQ_AB=[[38.8,33.4],[41.2,34.6],[42.5,36.2],[44,36.8],[45.5,35.8],[46,34.2],[47.5,32],[48.5,30.5],[47.7,29.8],[46.5,29.2],[44.5,29.3],[42,31],[40,32]]; // Irak abbasside (1194–1258)
const KHWAREZM=[[58,43.5],[61.5,43.5],[62,41],[60,40.5],[58,41]]; // oasis du Khwarezm (Ourguentch)
const MAMLUK_N=[[35.7,36.9],[36.6,37.0],[37.5,36.7],[38.2,36.9],[38.8,36.5],[38.6,35.5],[38,34.5],[36.5,34.5],[35.8,35.2],[35.7,36.0]]; // Syrie du Nord mamelouke (Antioche 1268, Alep)
const KAZAN=[[45.5,54],[44.5,56],[46,57.5],[49,58.3],[52,58],[54,57],[53.5,55],[51,53.8],[48,53.6]];
const ODISHA=[[83.3,22.2],[85.5,22.6],[87.4,21.6],[87,20.6],[86.3,19.9],[85.2,19.4],[84.3,18.6],[83.4,18.1],[82.2,17.5],[81.6,18.6],[82.4,19.8],[82.8,21.2]];
const ARAKAN=[[92.2,20.9],[92.6,22.0],[93.2,22.3],[93.6,21.2],[94.3,19.6],[94.6,18.0],[94.2,16.0],[93.6,17.5],[93.6,19.0],[92.9,20.0]];
const PEGU=[[94.2,16.0],[94.6,18.0],[95.5,18.8],[96.5,18.7],[97.2,17.5],[97.8,16.4],[98.2,14.8],[97.6,15.0],[97.1,16.5],[96.2,16.6],[95.2,15.8]]; // Hanthawaddy (Basse-Birmanie)
const GOA=[[73.68,15.75],[74.3,15.75],[74.3,14.9],[73.9,14.9]];
export const OVR={
 "1000":[["Liao (fix)",LIAO],["Kashmir and Ladakh",KASHMIR],["Nepal",NEPAL]],
 "1100":[["Liao (fix)",LIAO],["Seljuk KH (fix)",SELJ_KH],["Seljuk (fix)",SELJ_AZ],["Rum (fix)",RUM1100],["Odisha (fix)",ODISHA],["Kashmir and Ladakh",KASHMIR],["Nepal",NEPAL],["Ghaznavid Emirate",PUNJAB_G]],
 "1200":[["Rum (fix)",RUM1200],["Trebizond (fix)",TREBIZ],["Cilicia (fix)",CILICIA],["Abbasid (fix)",IRAQ_AB],["Khwarazm (fix)",KHWAREZM],["Odisha (fix)",ODISHA],["Kashmir and Ladakh",KASHMIR],["Nepal",NEPAL],["Deccan kingdoms",DECCAN_N]],
 "1279":[["Yuan Mongolia (fix)",MONG_N],["Mamluk (fix)",MAMLUK_N],["Cilicia (fix)",CILICIA],["Odisha (fix)",ODISHA],["Korea",KOREA_S],["Nepal",NEPAL],["Assam",ASSAM],["Lan Na",LANNA],["Laos",LAOS],["Deccan kingdoms",DECCAN_N]],
 "1400":[["Mamluk (fix)",MAMLUK_N],["Kazan (fix)",KAZAN],["Odisha (fix)",ODISHA],["Arakan (fix)",ARAKAN],["Pegu (fix)",PEGU],["Korea",KOREA],["Mongolia (Northern Yuan)",MONG_N],["Nepal",NEPAL],["Assam",ASSAM],["Lan Na",LANNA],["Laos",LAOS],["Bahmani Sultanate",BAHMANI],["Vijayanagara",VIJAYA],["Bengal",BENGAL],["Jaunpur",JAUNPUR],["Gujarat",GUJARAT],["Other Rus Principalities",MUSCOVY1400]],
 "1492":[["Kazan (fix)",KAZAN],["Kashmir and Ladakh",KASHMIR],["Odisha (fix)",ODISHA],["Arakan (fix)",ARAKAN],["Portuguese Goa",GOA],["Korea",KOREA],["Mongolia (Northern Yuan)",MONG_N],["Nepal",NEPAL],["Assam",ASSAM],["Lan Na",LANNA]],
 "1530":[["Kazan (fix)",KAZAN],["Odisha (fix)",ODISHA],["Arakan (fix)",ARAKAN],["Portuguese Goa",GOA],["Korea",KOREA],["Nepal",NEPAL],["Assam",ASSAM],["Lan Na",LANNA],["Laos",LAOS],["Safavid Empire",SAFAVID1530]],
 "1600":[["Arakan (fix)",ARAKAN],["Portuguese Goa",GOA],["Tsardom of Muscovy",SIB1600],["Korea",KOREA],["Nepal",NEPAL],["Assam",ASSAM]],
 "1650":[["Arakan (fix)",ARAKAN],["Portuguese Goa",GOA],["Tsardom of Muscovy",SIB1650],["Korea",KOREA],["Nepal",NEPAL],["Assam",ASSAM]],
 "1700":[["Portuguese Goa",GOA],["Tsardom of Muscovy",SIB1700],["Korea",KOREA],["Nepal",NEPAL],["Assam",ASSAM],["Taiwan",TAIWAN]],
 "1715":[["Portuguese Goa",GOA],["Tsardom of Muscovy",SIB1700],["Korea",KOREA],["Nepal",NEPAL],["Assam",ASSAM],["Taiwan",TAIWAN]],
 "1783":[["Portuguese Goa",GOA],["Taiwan",TAIWAN],["Kartli-Kakheti",KARTLI]],
 "1815":[["Portuguese Goa",GOA],["Taiwan",TAIWAN],["Georgia",GEORGIA_RU],["Armenia",ARMENIA_P]],
 "1880":[["Portuguese Goa",GOA],["Taiwan",TAIWAN],["Russian Empire",CAUC_RU]],"1900":[["Portuguese Goa",GOA],["Taiwan",TAIWAN],["Russian Empire",CAUC_RU]],"1914":[["Portuguese Goa",GOA],["Taiwan",TAIWAN],["Russian Empire",CAUC_RU]],
 "1920":[["Portuguese Goa",GOA],["Yemen (North)",YEMEN_N],["Transjordan",TRANSJ]],"1938":[["Portuguese Goa",GOA],["Yemen (North)",YEMEN_N],["Transjordan",TRANSJ]]
};
