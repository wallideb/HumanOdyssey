/* Lieux cités dans le film « Avant l'an 1000 » et ajoutés comme repères (tools/lieux_intros.py ;
   coordonnées : Wikipédia anglaise). */
var INTRO_PLUS={"6": [["Qadisiyya", 44.5, 31.583], ["Nahavand", 48.373, 34.193]], "10": [["Chang'an", 108.858, 34.308]]};
/* Ajouts de décembre 2026 (relecture) : [lieu, longitude, latitude], coordonnées des articles cités. */
(function(){ const A={
 3:[["Nalanda",85.44,25.14],                 // reprise de l'épingle de la scène 8 (https://en.wikipedia.org/wiki/Nalanda_mahavihara)
    ["Ayodhya",82.2044,26.7992]],            // https://en.wikipedia.org/wiki/Ayodhya
 4:[["Hōryū-ji",135.7342,34.6144],           // https://en.wikipedia.org/wiki/H%C5%8Dry%C5%AB-ji
    ["Sabi (Baekje)",126.9125,36.2819]],     // capitale du Baekje 538–660, actuel Buyeo : https://en.wikipedia.org/wiki/Baekje , https://en.wikipedia.org/wiki/Buyeo_County
 5:[["Inscriptions de l'Orkhon",102.8411,47.5606]], // https://en.wikipedia.org/wiki/Orkhon_inscriptions
 6:[["Samarcande",66.9758,39.6547],          // https://en.wikipedia.org/wiki/Samarkand
    ["Ctésiphon",44.58,33.09]],              // reprise de l'épingle des scènes 2 et 4
 7:[["Nara",135.83,34.68],["Heian-kyō",135.77,35.01], // reprises de la scène 11
    ["Ordu-Baliq",102.6594,47.4311]],        // https://en.wikipedia.org/wiki/Ordu-Baliq
 9:[["Kannauj",79.919,27.0564],              // https://en.wikipedia.org/wiki/Kannauj
    ["Prambanan",110.4917,-7.7522]],         // https://en.wikipedia.org/wiki/Prambanan
 12:[["Shangjing (Liao)",119.391,43.9624],   // capitale des Liao fondée en 918 : https://en.wikipedia.org/wiki/Shangjing_Linhuangfu
     ["Gaochang (Tourfan)",89.5292,42.8528]],// https://en.wikipedia.org/wiki/Gaochang
 13:[["Somnath",70.4014,20.888]]             // https://en.wikipedia.org/wiki/Somnath_Temple
}; for(const k in A) INTRO_PLUS[k]=(INTRO_PLUS[k]||[]).concat(A[k]); })();
