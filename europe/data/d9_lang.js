// langues d'Europe : aires SCHÉMATIQUES de grandes familles, vers l'an 1000 (état de la répartition médiévale) ; [année de début, anneau lon/lat] ; découpé sur le continent à la construction (LANGPOLY). Les aires sont des formes simplifiées, non des limites linguistiques exactes : aucune n'est vérifiée polygone par polygone. Aucune aire n'est datée autrement que 1000 faute de source sur d'autres dates. Les familles sont décrites d'après les pages Langues d'Europe, Langues romanes, germaniques, slaves, baltes, celtiques, ouraliennes, turques, grecque, albanaise, arménienne, kartvéliennes, basque et caucasiennes (Wikipédia EN, consultées).
const LANGS={
 rom:["Langues romanes (espagnol, portugais, catalan, français, italien, roumain…), issues du latin","#d08c3c"],
 ger:["Langues germaniques (anglais, allemand, néerlandais, scandinaves…)","#3a62a8"],
 slv:["Langues slaves (russe, ukrainien, polonais, tchèque, serbo-croate, bulgare…)","#4f9d69"],
 bal:["Langues baltes (lituanien, letton, vieux-prussien éteint)","#2a9d8f"],
 cel:["Langues celtiques (irlandais, gaélique écossais, gallois, breton)","#7d4e9c"],
 fin:["Langues finno-ougriennes (finnois, estonien, sámi, hongrois, mordve, mari, komi…)","#b5475a"],
 tur:["Langues turciques (tatar, tchouvache, gagaouze, petchenègue et coumane anciennes…)","#9e2a2b"],
 grk:["Grec (langue hellénique, Grèce et Chypre)","#6c8ead"],
 alb:["Albanais (branche albanaise, seule survivante)","#7d8f3a"],
 arm:["Arménien (branche indo-européenne propre)","#b08968"],
 kar:["Langues kartvéliennes (géorgien, mingrélien, laze, svane)","#3c6e71"],
 eus:["Basque (langue isolée, Pays basque)","#c2413a"],
 cau_nw:["Langues caucasiennes du Nord-Ouest (abkhaze, adyguéen, kabarde)","#2f6690"],
 cau_ne:["Langues caucasiennes du Nord-Est (tchétchène, avar, ingouche)","#1f4e79"],
 sem:["Maltais (langue sémitique)","#a77b12"],
 ira:["Ossète (langue iranienne du Caucase)","#8a4b2c"]
};
const OFF=[[-30,-60],[-29,-60],[-29,-59]];
const LANGPOLY=[
// langues slaves : Europe de l'Est et du Centre-Est, Balkans du Nord et du Centre (couche de fond, les aires suivantes la recouvrent)
["slv",[[1000,[[14.2,54.0],[18.5,54.8],[21.0,54.4],[25.0,55.4],[28.0,56.0],[31.5,59.5],[36.0,60.0],[40.0,56.5],[41.5,51.5],[40.0,48.5],[38.0,47.0],[34.0,46.0],[29.0,44.5],[28.0,43.8],[24.0,43.7],[22.4,43.9],[19.0,43.0],[16.0,43.5],[13.7,45.7],[14.0,46.5],[16.5,48.0],[13.0,47.5],[10.0,47.5],[12.0,51.0]]]]],
// langues germaniques : Europe centrale et du Nord-Ouest, Scandinavie, îles Britanniques (sud et est)
["ger",[[1000,[[3.3,51.3],[6.0,50.8],[6.1,49.5],[7.6,47.6],[10.0,47.5],[13.0,47.5],[16.5,48.0],[14.2,50.9],[15.0,53.5],[18.5,54.8],[14.2,54.0],[12.0,54.5],[8.0,54.9],[8.6,53.5],[6.5,53.3],[4.0,52.3]]]]],
["ger",[[1000,[[-5.7,50.1],[1.8,51.0],[1.7,52.9],[0.2,53.6],[-1.6,55.5],[-2.6,55.8],[-3.0,57.2],[-2.5,57.7],[-5.0,58.6],[-5.0,55.5],[-3.6,54.5],[-3.0,53.3],[-4.5,52.1],[-5.3,51.6]]]]],
["ger",[[1000,[[5.0,58.5],[5.5,62.0],[10.0,64.0],[14.0,67.5],[20.0,69.0],[24.0,68.5],[21.0,65.8],[19.0,63.5],[17.0,61.0],[18.8,59.3],[16.5,56.0],[12.8,55.6],[11.0,58.5],[8.0,58.0]]]]],
["ger",[[1000,[[-24.0,65.5],[-22.5,66.4],[-16.0,66.5],[-13.5,65.0],[-18.5,63.4],[-22.5,63.8]]]]],
// langues romanes : Ibérie, France, Italie, Roumanie
["rom",[[1000,[[-9.5,43.8],[-6.5,43.6],[-1.8,43.4],[-1.0,43.1],[1.5,42.6],[3.2,42.4],[3.2,41.2],[0.5,40.5],[-0.3,39.4],[-0.7,38.0],[-2.2,36.7],[-5.6,36.0],[-7.4,37.2],[-9.0,38.9],[-9.5,41.0]]]]],
["rom",[[1000,[[-1.6,43.3],[1.5,42.6],[3.2,42.5],[7.5,43.8],[7.4,45.9],[6.1,46.3],[7.6,47.6],[6.2,49.5],[3.5,50.2],[2.5,51.0],[-1.5,48.7],[-4.5,48.2],[-1.6,46.0],[-1.2,44.5]]]]],
["rom",[[1000,[[6.8,45.9],[7.5,43.8],[9.5,44.2],[11.0,42.8],[12.4,41.6],[15.5,40.0],[18.5,40.1],[16.5,38.2],[15.6,37.9],[12.4,38.0],[11.5,41.0],[12.9,44.5],[13.8,45.7],[12.0,46.6],[10.5,46.8],[7.5,46.0]]]]],
["rom",[[1000,[[21.2,44.3],[22.6,47.9],[26.6,48.3],[28.2,46.5],[29.0,45.2],[28.0,43.8],[24.0,43.7],[22.4,43.9]]]]],
// langues celtiques : Irlande, Pays de Galles, Hautes-Terres écossaises, Bretagne
["cel",[[1000,[[-10.0,51.8],[-6.0,52.2],[-6.0,54.0],[-7.8,55.3],[-9.5,54.3],[-10.3,52.5]]]]],
["cel",[[1000,[[-5.2,51.6],[-4.0,51.9],[-3.0,53.4],[-4.3,53.2],[-4.8,52.2]]]]],
["cel",[[1000,[[-6.5,57.5],[-3.0,57.6],[-2.0,57.0],[-3.5,56.6],[-5.5,56.0],[-6.3,56.5]]]]],
["cel",[[1000,[[-5.1,48.8],[-1.8,48.6],[-1.6,47.3],[-2.8,47.2],[-4.5,47.8]]]]],
// langues baltes : Lituanie, Lettonie, côte est de la Baltique
["bal",[[1000,[[21.0,54.4],[21.6,55.9],[22.5,56.6],[24.5,57.4],[27.5,57.6],[28.0,56.0],[27.0,54.5],[25.0,54.1],[23.0,53.9]]]]],
// langues finno-ougriennes : Finlande, Estonie, bassin des Carpates (hongrois), Volga et Oural (mordve, mari, oudmourte, komi)
["fin",[[1000,[[21.5,60.6],[24.0,59.9],[28.5,60.5],[30.0,61.0],[31.5,62.5],[30.0,67.5],[28.0,69.0],[24.0,68.8],[20.5,69.0],[21.0,65.8],[21.5,63.8]]]]],
["fin",[[1000,[[23.5,57.6],[24.0,59.5],[27.5,59.5],[28.2,58.0],[26.5,57.5],[24.0,57.8]]]]],
["fin",[[1000,[[16.0,46.2],[17.0,47.8],[18.7,48.6],[21.5,48.5],[22.8,47.9],[22.5,46.0],[21.0,44.8],[19.0,45.5],[17.0,45.5]]]]],
["fin",[[1000,[[44.0,56.0],[48.0,55.0],[52.0,55.0],[58.0,58.0],[60.0,62.0],[52.0,64.0],[48.0,62.0],[42.0,58.0]]]]],
["fin",[[1000,[[52.0,62.0],[60.0,63.0],[62.0,66.0],[55.0,68.0],[50.0,65.0]]]]],
// langues turciques : steppes du nord de la mer Noire et de la Volga (Petchenègues, Coumans, Bulgares de la Volga) ; aire anatolienne non tracée, faute de date sourcée
["tur",[[1000,[[30.0,46.5],[40.0,45.5],[49.0,46.0],[52.0,50.0],[55.0,54.0],[48.0,55.0],[38.0,52.0],[32.0,49.0]]]]],
// grec : Grèce continentale et insulaire, Chypre
["grk",[[1000,[[20.0,40.0],[22.0,40.6],[24.0,41.2],[26.6,41.3],[26.8,40.3],[26.3,38.5],[24.0,37.0],[23.0,36.4],[21.6,37.0],[20.6,38.8],[19.6,40.0]]]]],
["grk",[[1000,[[32.3,35.1],[34.6,35.6],[33.9,34.6],[32.3,34.9]]]]],
// albanais
["alb",[[1000,[[19.3,42.6],[20.0,42.7],[21.0,42.8],[21.2,41.8],[20.8,40.8],[20.5,40.0],[19.4,40.1],[19.3,41.5]]]]],
// arménien et kartvélien (Caucase)
["arm",[[1000,[[43.5,40.5],[46.5,41.0],[46.5,39.5],[44.5,39.2]]]]],
["kar",[[1000,[[40.5,42.5],[42.0,41.0],[46.5,41.0],[46.5,43.0],[41.5,43.6]]]]],
// basque
["eus",[[1000,[[-2.6,43.4],[-1.5,43.4],[-1.0,43.0],[-1.8,42.6],[-2.9,42.9]]]]],
// caucasiennes du Nord-Ouest et du Nord-Est
["cau_nw",[[1000,[[37.0,44.6],[40.0,44.6],[40.0,42.6],[38.5,42.7]]]]],
["cau_ne",[[1000,[[44.0,44.0],[48.5,43.2],[48.5,41.0],[46.0,41.0],[44.0,42.5]]]]],
// maltais
["sem",[[1000,[[14.18,36.08],[14.58,36.08],[14.58,35.78],[14.18,35.78]]]]],
// ossète
["ira",[[1000,[[43.4,43.0],[44.8,43.6],[44.5,42.4],[43.6,42.4]]]]]
];
// pas d'aire de diffusion coloniale ou administrative à tracer pour l'Europe : tableau vide, conservé pour le moteur
const LANGSPREAD=[];
