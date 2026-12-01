/* Encadrés « Sur la carte » du résumé : un commentaire par élément visible (territoire surligné, lieu, flèche).
   [libellé, texte, nom du polygone source facultatif (pastille de couleur)] */
const INOTES=[
/* 0 Peuplement initial */ [
 ["Monte Verde","Camp de plein air du sud du Chili, daté d'environ 12 500 av. J.-C. (couche MV-II) : tentes en bois sous la tourbe, restes de Notiomastodon et de paléolamas ; une étude de 2026 le rajeunit à environ 6 250–2 250 av. J.-C., thèse contestée par les fouilleurs."],
 ["Pedra Furada","Abri du Piauí (Brésil) où des charbons d'environ 46 000 à 30 000 av. J.-C. ont été avancés ; la nature humaine des pierres éclatées est contestée et ces âges ne font pas consensus."],
 ["Huaca Prieta","Monticule de la côte péruvienne : les niveaux les plus profonds, vers 12 500 av. J.-C., n'attestent qu'une présence humaine intermittente."],
 ["Grotte Fell","Abri de Patagonie fouillé par Junius Bird à partir de 1936 (seconde fouille en 1969) : pointes « queue de poisson » et restes de cheval, paresseux et camélidés, vers 11 000–10 000 ans avant le présent (datations radiocarbone non calibrées)."],
 ["Flèches vertes","Hypothèse d'une progression côtière du nord vers le sud, tracée de manière schématique ; la route réelle des premiers peuples reste débattue."]],
/* 1 Domestications */ [
 ["Ñanchoc","Vallée du nord du Pérou où courge (environ 7 250 av. J.-C.), arachide (5 650 av. J.-C.) et coton (3 550 av. J.-C.) ont été identifiés."],
 ["Llanos de Moxos","Savane bolivienne dont des îles forestières ont livré des phytolithes de manioc, de courge et de maïs, datés d'environ 8 400, 8 300 et 4 900 av. J.-C."],
 ["Andes centrales","Hautes terres où lamas, alpagas et cobayes sont domestiqués vers 4 000 av. J.-C. selon une source."],
 ["Huaca Prieta","Pêche, coquillages, courge, piment, haricot et coton y coexistent ; l'usage du site s'estompe quand l'agriculture prend de l'importance, et un tsunami vers 850 av. J.-C. endommage les buttes."],
 ["Chinchorro (Arica)","Pêcheurs sédentaires du désert côtier (vers 7000–1500 av. J.-C.), connus pour une momification artificielle très ancienne."],
 ["Norte Chico et Valdivia (fond de carte)","Les deux zones tracées sont celles de villages et de centres monumentaux parmi les plus anciens connus, traités à la scène suivante.","Norte Chico"]],
/* 2 Valdivia et Norte Chico */ [
 ["Caral","Cité de la vallée de Supe, occupée d'environ 2627 à 2020 av. J.-C. selon Ruth Shady ; Pyramide majeure d'environ 160 × 150 m et 18 m de haut.","Norte Chico"],
 ["Aspero","Site côtier à l'embouchure du Supe, où Michael Moseley fonde en 1973 l'hypothèse d'une économie tournée vers la mer ; une étude de 2022 trouve pourtant 55 à 68 % de plantes dans l'alimentation."],
 ["Real Alto","Site de la côte équatorienne (avec San Pablo et Salango) ; les recherches reclassent la culture Valdivia dans son ensemble comme une culture de villages riverains de forêt tropicale plutôt qu'un simple peuple de la mer."],
 ["Valdivia","Culture de la presqu'île de Santa Elena (vers 3500–1500 av. J.-C.), célèbre pour sa céramique ancienne et ses figurines féminines.","Valdivia"],
 ["Norte Chico","Société précéramique de plates-formes monumentales et de places circulaires ; dates et antériorité discutées.","Norte Chico"]],
/* 3 Chavín */ [
 ["El Paraíso","Grand site précéramique du Chillón (plus de 58 ha) à édifices en U autour d'une place de 7 ha.","El Paraiso"],
 ["Chavín de Huántar","Centre cérémoniel d'altitude (3 180 m), avec galeries, places et Lanzón ; inscrit à l'UNESCO en 1985.","Chavin"],
 ["Chorrera (Guayas)","Culture équatorienne de vases siffleurs et d'échanges de Spondylus.","Chorrera"],
 ["Bassin de Quito","Source d'obsidienne échangée contre coquillages marins avec les gens de la côte."],
 ["Flèche jaune","Échange de Spondylus contre obsidienne entre la côte et le bassin de Quito."],
 ["Flèches rouges","Diffusion du style chavín, de Piura jusqu'à Paracas, selon l'aire d'influence décrite par les sources."],
 ["Chinchorro","Pêcheurs-momificateurs de la côte désertique du sud, dont la tradition court jusque vers 1500 av. J.-C.","Chinchoros"]],
/* 4 Paracas et Nazca */ [
 ["Paracas","Péninsule où la culture paracas (vers 800–100 av. J.-C.) laisse les Cavernas et la nécropole de Wari Kayan."],
 ["Cahuachi","Centre cérémoniel non urbain de la vallée de Nazca, lieu de rituels et de festins."],
 ["Lignes de Nazca","Géoglyphes tracés en retirant les cailloux rouges ; leur fonction n'est pas établie."],
 ["Nazca","Culture de la côte sud (vers 100 av. J.-C.–800 apr. J.-C.), à poterie polychrome et puquios.","Nazca"]],
/* 5 Moche */ [
 ["Huacas de Moche","Temples d'adobe du Soleil et de la Lune de Cerro Blanco, capitale du Moche méridional."],
 ["Sipán","Tombe du Seigneur de Sipán, première tombe intacte d'un gouverneur précolombien découverte au Pérou (1987)."],
 ["Pampa Grande","Site de plus de 400 ha de la vallée de Lambayeque, important vers 600–700, avec la Huaca Fortaleza."],
 ["Flèche verte","Pampa Grande, au nord, devient un centre important de la fin de la période moche (vers 600–700), après les crises climatiques possibles de la fin du VIe siècle."],
 ["Moche","Culture de la côte nord (vers 100–800 selon une synthèse), à pouvoirs sans doute distincts.","Moche"],
 ["Nazca","Culture contemporaine de la côte sud, qui s'effondre vers 750.","Nazca"]],
/* 6 Amazonie */ [
 ["Géoglyphes de l'Acre","Plus de 410 géoglyphes répartis sur environ 300 sites archéologiques, de formes géométriques variées, attribués à des peuples autochtones dès environ 1000 av. J.-C. ; un échantillon de charbon du site de Fazenda Colorada est daté de 1244–1378 apr. J.-C."],
 ["Casarabe (Moxos)","Culture des Llanos de Moxos (vers 500–1400) : au moins 189 tertres reliés par chaussées et canaux."],
 ["Île de Marajó","Île de l'embouchure de l'Amazone où la culture marajoara élève des tesos et décore une céramique élaborée."],
 ["Peuples d'Amazonie","Ensemble de sociétés dont l'horticulture, l'agroforesterie et les terres noires ont marqué la forêt.","Amazon hunter-gatherers"]],
/* 7 Chasseurs hors des États */ [
 ["Cueva de las Manos","Peintures pariétales d'environ 11 000 à 7 000 av. J.-C., poursuivies jusque vers 700 apr. J.-C., attribuées aux ancêtres probables des Tehuelche."],
 ["Sambaqui do Algodão","Amas coquillier de l'État de Rio, daté en 2004 d'environ 5 900 av. J.-C., repoussant d'environ 2 000 ans le peuplement connu de la côte."],
 ["Banwari Trace","Site de Trinité, représentatif des Ortoiroïdes, chasseurs-cueilleurs de coquillages sans poterie."],
 ["Cultures de la Pampa","Chasseurs de guanacos et de nandous, rattachés par certains chercheurs au « complexe tehuelche ».","Pampas cultures"],
 ["Chasseurs marins de Patagonie","Peuples de la côte et des canaux ; les Yagans se déplacent en canoë, chassant otaries et ramassant des coquillages.","Patagonian shellfish and marine mammal hunters"],
 ["Ramasseurs de coquillages","Sociétés du littoral, dont celles qui élèvent les sambaquis brésiliens.","Shellfish gatherers"],
 ["Chasseurs-cueilleurs des Caraïbes","Ortoiroïdes : présents à Trinité dès au moins vers 5000 av. J.-C. ; les Saladoïdes leur succèdent.","Caribbean hunter-gatherers"]],
/* 8 Tiwanaku et Wari */ [
 ["Tiwanaku","Centre d'un État actif d'environ 600 à 1000 : Akapana, Porte du Soleil, champs surélevés.","Tiahuanaco Empire"],
 ["Huari","Capitale de l'empire wari, né vers 600 dans le bassin d'Ayacucho.","Huari Empire"],
 ["Pikillacta","Vaste établissement wari près de Cusco, dont la fonction exacte reste hypothétique."],
 ["Cerro Baúl","Centre administratif et cérémoniel wari de la vallée de Moquegua, où des populations wari et tiwanaku ont coexisté sans conflit."],
 ["Flèches violettes","Installations wari vers Cusco (Pikillacta) et Moquegua (Cerro Baúl), où des populations wari et tiwanaku ont coexisté ; schématiques."],
 ["Moche","Culture du nord du Pérou, florissante d'environ 100 à 800 apr. J.-C., suivie par les Wari, les Sicán (héritiers des Moche du nord) et les Chimú (héritiers des Moche du sud).","Moche"]],
/* 9 Tupi et Arawak */ [
 ["Bas Tocantins–Xingu","Foyer proposé du proto-tupi-guarani par une hypothèse linguistique de 2019 ; l'origine reste débattue."],
 ["Saladero (Orinoco)","Site éponyme de la culture saladoïde, au bas Orinoco, point de départ des migrants vers les îles."],
 ["Porto Rico","Atteinte par les Saladoïdes entre 500 et 280 av. J.-C., selon les sources."],
 ["Flèches vertes (Brésil)","Trois rameaux proposés : sud vers le Paraná, littoral atlantique (Tupinambá) et haute Amazone (Omagua-Kokama) ; schématiques."],
 ["Flèche verte (Caraïbe)","Migration des Saladoïdes, probablement arawakophones, du bas Orinoco vers les Petites Antilles et Porto Rico."],
 ["Tupis","Locuteurs tupi-guarani : branche issue du bassin Tapajós-Xingu vers 500 av. J.-C., expansion vers le sud dès le début de l'ère commune ; la plupart des dates du littoral du sud-est du Brésil se situent vers 900–1200 apr. J.-C. ; chronologie débattue.","Tupis"]],
/* 10 An 1000 */ [
 ["Chan Chan","Capitale de Chimor, entre Trujillo et la mer ; Chimor naît vers 900."],
 ["Tiwanaku","Ville abandonnée en quelques décennies vers 1010 (entre 970 et 1050) ; la Porte du Soleil est trouvée renversée.","Tiahuanaco Empire"],
 ["Huari","Capitale d'un État qui prend fin vers 1100 après un déclin dès le Xe siècle.","Huari Empire"],
 ["Chimor (Chimú)","Royaume de la côte nord, héritier des Moche ; il absorbera les Sicán et sera soumis par les Incas dans les années 1470.","Chimú Empire"]]
];
