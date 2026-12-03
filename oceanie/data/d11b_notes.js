/* Encadrés « Sur la carte » du résumé : un commentaire par élément visible (lieu, flèche).
   [libellé, texte, nom du polygone source facultatif (pastille de couleur)] */
const INOTES=[
/* 0 Sahul */ [
 ["Madjedbebe","Abri sous roche de la Terre d'Arnhem (12°30′ S, 132°53′ E) : occupation estimée à environ 65 000 ans (2017), datation contestée ; au moins 48 000 ans, minimum largement admis."],
 ["Flèches vertes en pointillés","Deux routes supposées vers le Sahul, l'une par Timor, l'autre par Sulawesi et la Nouvelle-Guinée ; tracées de manière schématique, la route réelle est débattue."]],
/* 1 Tasmanie, Torres */ [
 ["Tasmanie (repère : Hobart)","Occupée il y a environ 40 000 ans ; isolée par la montée des mers il y a environ 14 000 à 12 000 ans. Le repère moderne est la ville de Hobart."],
 ["Détroit de Torres (repère : île Thursday)","Isthme inondé il y a environ 8 000 ans ; des milliers d'îles se forment entre 8 000 et 6 000 ans. Le repère est l'île Thursday."],
 ["Flèche verte","Passage schématique du continent vers la Tasmanie à l'époque du pont terrestre."]],
/* 2 Nouvelle-Guinée */ [
 ["Kuk (marais)","Site des hautes terres (5°46′57″ S, 144°19′48″ E) : fossés de drainage d'environ 9 000 ans, banane et canne à sucre estimées à 6 900–6 400 ans, UNESCO 2008."]],
/* 3 Austronésiens */ [
 ["Mariannes (repère : Hagåtña)","Colonisées vers 1500 av. J.-C. ou avant, premières îles de l'Océanie lointaine. Le repère est Hagåtña (Guam)."],
 ["Palaos (repère : Koror)","Peuplées vers 1000 av. J.-C. par un voyage distinct selon la synthèse sur les Austronésiens."],
 ["Yap","Peuplée vers 1000 av. J.-C. comme Palaos ; coordonnées de l'île."],
 ["Flèches en pointillés","Routes supposées depuis les Philippines ; origine des colons débattue (Philippines directement ou autres voies)."]],
/* 4 Lapita */ [
 ["Bismarck (repère : Rabaul)","Archipel où la poterie lapita classique est la plus ancienne connue (vers 1600–1200 av. J.-C.). Le repère est Rabaul."],
 ["Salomon (repère : Honiara)","Atteintes vers 1200 av. J.-C. ; le site de Nenumbo (îles Reef) marque l'expansion vers les Salomon. Le repère est Honiara."],
 ["Vanuatu (repère : Port-Vila)","Cimetière lapita de Teouma, vers 1000 av. J.-C. : 25 tombes, 36 squelettes sans tête. Le repère est Port-Vila."],
 ["Fidji (repère : Levuka)","Poterie de style lapita dès 1000 av. J.-C. environ ; squelette de Mana vers 800 av. J.-C. Le repère est Levuka."],
 ["Flèches vertes","Progression d'ouest en est de la culture lapita, tracée de manière schématique."]],
/* 5 Fidji Tonga Samoa */ [
 ["Fidji (repère : Levuka)","Première installation à 1500–1000 av. J.-C. selon une synthèse ; Moturiki vers 600 av. J.-C., peut-être 900 av. J.-C."],
 ["Tonga (repère : Nukuʻalofa)","Lapita vers 900 av. J.-C. (dates débattues) ; fondation des Tuʻi Tonga vers 950 apr. J.-C. selon la tradition orale."],
 ["Samoa (repère : Apia)","Mulifanua (Samoa) daté d'environ 1000–900 av. J.-C. ; le mound de Pulemelei (Savaiʻi) est bâti vers 1100–1400 apr. J.-C."],
 ["Flèches en pointillés","Liaisons supposées entre archipels ; sens schématique."]],
/* 6 Micronésie */ [
 ["Carolines (repère : Chuuk)","Origine, au Ier millénaire apr. J.-C., de migrants qui apportent aux Mariannes poterie, langues et arbre à pain. Le repère est le lagon de Chuuk."],
 ["Mariannes (repère : Hagåtña)","Période latte vers 900–1700 apr. J.-C. : piliers de pierre et riziculture."],
 ["Nan Madol","Îlots artificiels de Temwen (Pohnpei) : palais, temples et tombes construits entre 1200 et 1500 apr. J.-C., centre cérémonial de la dynastie saudeleur, jusque vers 1628 selon la tradition."],
 ["Flèche en pointillés","Migration supposée des Carolines vers les Mariannes."]],
/* 7 Polynésie orientale */ [
 ["Taputapuātea (Raiatea)","Marae de Raiatea, établi peut-être dès l'an 1000 environ ; inscrit à l'UNESCO en 2017."],
 ["Hawaï (repère : Kealakekua)","Atteinte vers 900 selon la chronologie traditionnelle, en 1190–1290 selon l'étude de 2011. Le repère est la baie de Kealakekua."],
 ["Rapa Nui (repère : Hanga Roa)","Atteinte vers 1000 selon la chronologie traditionnelle, en 1190–1290 selon l'étude de 2011 ; coordonnées de l'île."],
 ["Nouvelle-Zélande (repère : Auckland)","Atteinte vers 1200 selon la chronologie traditionnelle, en 1190–1290 selon l'étude de 2011. Le repère est Auckland."],
 ["Flèches en pointillés","Routes supposées d'après les reconstitutions publiées, tracées de manière schématique."]]
];
