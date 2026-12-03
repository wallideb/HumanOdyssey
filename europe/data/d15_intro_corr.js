/* Corrections par scène du film « Avant l'an 1000 » (index à partir de 0), lues par moteur/js/intro_engine.js.
   fix : renommer (texte) ou masquer (null) une zone ; desc : légende propre à la scène. */
const INTRO_CORR={
 6:{fix:{"Persia":"Empire sassanide"}},
 7:{fix:{"Lombard principalities":null,"Khazars":null}},
 8:{fix:{"Carolingian Empire":"Royaume franc","Rus' Khaganate":null},desc:{"Carolingian Empire":"Royaume des Francs, gouverné par les Carolingiens à partir de 751."}},
 10:{fix:{"Avars":null}},
 11:{fix:{"Avars":null,"Croatian kingdom":"Duché de Croatie"}},
 12:{fix:{"Khazars":null,"Kingdom of Georgia":"Royaumes géorgiens","Magyars":"Royaume de Hongrie"},
     desc:{"Kingdom of Georgia":"Royaumes géorgiens, unifiés sous Bagrat III vers 1008.","Magyars":"Royaume de Hongrie : Étienne Ier est couronné à Noël 1000 ou le 1er janvier 1001.","Alans":"Alains : peuple iranien du Caucase du Nord."}}
};
