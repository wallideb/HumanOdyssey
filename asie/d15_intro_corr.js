/* Corrections propres à certaines scènes du film « Avant l'an 1000 » (index de scène à partir de 0).
   fix : nom brut → nom affiché (null = zone masquée) ; desc : nom brut → légende propre à la scène. */
const INTRO_CORR={
 /* scène 4 (220–589) */
 3:{desc:{
  // la légende générale est celle des Satavahana : https://en.wikipedia.org/wiki/Vakataka_dynasty
  "Satavahanihara":"Dynastie du Deccan (vers 250–510), qui succède aux Satavahana.",
  // annexé par Himyar vers 290 : https://en.wikipedia.org/wiki/Kingdom_of_Hadhramaut
  "Hadramaut":"Royaume d'Arabie du Sud, producteur d'encens, annexé par Himyar vers 290."}},
 /* scène 5 (IVe–VIe s., fond de 600) */
 4:{fix:{
  // Mataram fondé vers 716–732 : https://en.wikipedia.org/wiki/Mataram_Kingdom
  "Mataram":null,
  // les groupes taï arrivent entre le VIIIe et le Xe s. : https://en.wikipedia.org/wiki/Tai_peoples
  "Thai Kingdoms":"Peuples du nord de l'Asie du Sud-Est"},
  desc:{"Thai Kingdoms":"Peuples du nord de l'Asie du Sud-Est ; les groupes taï n'y arrivent qu'entre le VIIIe et le Xe s."}},
 /* scène 6 (552–618, fond de 600) : mêmes raisons */
 5:{fix:{"Mataram":null,"Thai Kingdoms":"Peuples du nord de l'Asie du Sud-Est"},
  desc:{"Thai Kingdoms":"Peuples du nord de l'Asie du Sud-Est ; les groupes taï n'y arrivent qu'entre le VIIIe et le Xe s."}},
 /* scène 12 (750–1000, fond de 900) */
 11:{fix:{
  // Maitraka éteints vers 776 : https://en.wikipedia.org/wiki/Maitraka_dynasty
  "Vallabhi":null},
  // Nanzhao remplacé par Dali en 937 : https://en.wikipedia.org/wiki/Dali_Kingdom
  desc:{"Nan Chao":"Royaume du Yunnan (738–902), auquel succède le royaume de Dali (937)."}},
 /* scène 13 (840–960, fond de 900) : mêmes raisons */
 12:{fix:{"Vallabhi":null},desc:{"Nan Chao":"Royaume du Yunnan (738–902), auquel succède le royaume de Dali (937)."}},
 /* scène 14 (vers l'an 1000) */
 13:{fix:{
  // https://en.wikipedia.org/wiki/Dali_Kingdom
  "Nan Chao":"Dali",
  // Sena : 1070–1230 : https://en.wikipedia.org/wiki/Sena_dynasty
  "Senas":null,
  // Atil pris en 969 : https://en.wikipedia.org/wiki/Khazars
  "Khazars":null,
  // royaume annexé vers 290 : https://en.wikipedia.org/wiki/Kingdom_of_Hadhramaut
  "Hadramaut":"Hadramaout (région)",
  // Kahuripan fondé en 1019 ; Mataram (Medang) jusqu'en 1017 : https://en.wikipedia.org/wiki/Kahuripan , https://en.wikipedia.org/wiki/Mataram_Kingdom
  "East Java":"Mataram (Medang)",
  // Đại Cồ Việt (968), Đại Việt seulement en 1054 : https://en.wikipedia.org/wiki/%C4%90%E1%BA%A1i_Vi%E1%BB%87t
  "Annam":"Đại Cồ Việt",
  // Xia proclamé en 1038 : https://en.wikipedia.org/wiki/Western_Xia
  "Xixia":"Tangoutes (Xia)",
  // doublon de « Bouyides » (commenté dans « Sur la carte » sous Buwayhid Emirates)
  "Buyid Emirate":null},
  desc:{
  "Hadramaut":"Région d'Arabie du Sud ; l'ancien royaume a été annexé par Himyar vers 290.",
  "Nan Chao":"Royaume du Yunnan (937–1253), successeur du Nanzhao.",
  "East Java":"Royaume javanais (Medang), dont le centre est passé à l'est de Java au Xe s. ; il s'effondre en 1017."}}
};
