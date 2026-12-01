/* Encadrés « Sur la carte » du résumé : un commentaire par élément visible (lieu, flèche).
   [libellé, texte, nom du polygone source facultatif (pastille de couleur)] */
const INOTES=[
/* 0 Bacho Kiro */ [
 ["Grotte de Bacho Kiro (Bulgarie)","Coordonnées de la grotte, 42°56′48″ N, 25°25′49″ E. Les restes humains sont datés d'environ 46 000 ans, les couches IUP d'environ 44 000 à 40 000 ans."]],
/* 1 Néolithique */ [
 ["Çatalhöyük (plateau de Konya)","Site néolithique au sud-est de Konya, coordonnées 37°40′ N, 32°49′41″ E ; occupé d'environ 7500 à 5600 av. J.-C."],
 ["Thessalie (repère : Larissa)","Repère sur la carte : Larissa, 39°38,5′ N, 22°25′ E. Des sites néolithiques de Thessalie sont datés vers 6500 av. J.-C."],
 ["Flèche pleine (Anatolie vers l'Égée)","Diffusion néolithique par l'Anatolie occidentale ; tracé schématique, sans date propre."],
 ["Flèche pleine (Égée vers l'Atlantique)","Progression de l'agriculture vers la Grande-Bretagne, environ 2 500 ans ; tracé schématique, via les Balkans et l'Europe centrale."]],
/* 2 Âge du bronze */ [
 ["Mycènes","Site mycénien du Péloponnèse, coordonnées 37°43′49″ N, 22°45′27″ E ; les Mycéniens entrent dans l'histoire vers 1600 av. J.-C."],
 ["Cnossos (Crète)","Site minoen, coordonnées 35°17′53″ N, 25°9′47″ E ; conquête mycénienne vers 1450 av. J.-C."],
 ["Troie (repère : Hisarlik)","Site de Troie, coordonnées 39°57′27″ N, 26°14′20″ E ; attaques datées vers 1250 av. J.-C."],
 ["Flèche en pointillés (Mycènes vers Cnossos)","Conquête mycénienne de Cnossos, vers 1450 av. J.-C. ; tracé schématique."],
 ["Flèche en pointillés (Mycènes vers Troie)","Attaques contre Troie, vers 1250 av. J.-C. ; tracé schématique."]],
/* 3 Grecs et Phéniciens */ [
 ["Corinthe (repère : Corinthe antique)","Corinthe antique, coordonnées 37°54′19″ N, 22°52′49″ E ; source de la fondation de Syracuse selon Thucydide."],
 ["Syracuse","Colonie corinthienne, fondée en 733 selon Thucydide ; coordonnées 37°04′09″ N, 15°17′15″ E."],
 ["Marseille (Massalia)","Fondée par des Phocéens ; coordonnées 43°17′47″ N, 5°22′12″ E."],
 ["Carthage","Comptoir phénicien, puis cité-État ; coordonnées 36°51′10″ N, 10°19′24″ E."],
 ["Flèche pleine (Corinthe vers Syracuse)","Fondation de colonies grecques ; tracé schématique."],
 ["Flèche en pointillés (Carthage vers Cadix)","Comptoirs phéniciens puis carthaginois ; tracé schématique."]],
/* 4 Guerres puniques */ [
 ["Rome","Coordonnées 41°53′36″ N, 12°28′58″ E."],
 ["Carthage","Adversaire de Rome ; la troisième guerre aboutit à la prise de la ville en 146 av. J.-C."],
 ["Cadix (Gadès)","Dernière ville carthaginoise d'Ibérie, qui fait défection aux Romains ; coordonnées 36°32′06″ N, 6°17′51″ O."],
 ["Flèche en pointillés (Rome vers Carthage)","Guerres puniques, 264–146 av. J.-C. ; tracé schématique."],
 ["Flèche en pointillés (Rome vers Cadix)","Emprise romaine en Ibérie après la deuxième guerre punique ; tracé schématique."]],
/* 5 Empire romain */ [
 ["Rome","Capitale de l'Empire romain ; coordonnées 41°53′36″ N, 12°28′58″ E."]],
/* 6 Migrations */ [
 ["Danube inférieur (repère : Silistra)","Ville de la rive sud du Danube inférieur ; coordonnées 44°07′02″ N, 27°15′38″ E."],
 ["Andrinople (Edirne), 378","Bataille du 9 août 378, victoire des Goths et mort de l'empereur Valens ; coordonnées 41°40′37″ N, 26°33′20″ E."],
 ["Rome, 410","Prise de Rome par les Wisigoths en 410."],
 ["Flèche pleine (Danube vers Andrinople)","Déplacements des Goths après 376 ; tracé schématique."],
 ["Flèche pleine (Andrinople vers Rome)","Route schématique vers Rome, 410 ; tracé non exact."]],
/* 7 Byzance */ [
 ["Constantinople (Istanbul)","Capitale de l'Empire byzantin, prise par les Ottomans le 29 mai 1453 ; coordonnées 41°00′49″ N, 28°57′18″ E."],
 ["Flèche en pointillés (Constantinople vers Carthage)","Reconquête de Justinien : royaume vandale soumis fin 533 ; tracé schématique."],
 ["Flèche en pointillés (Constantinople vers Rome)","Reconquête de l'Italie, achevée pour l'essentiel en 554 ; tracé schématique."]],
/* 8 Expansion arabe */ [
 ["Rocher de Gibraltar","Franchissement du détroit en 711 ; coordonnées du point culminant, 36°07′28″ N, 5°20′35″ O."],
 ["Cordoue (émirat, 756)","Capitale de l'émirat ; coordonnées 37°53′24″ N, 4°46′48″ O."],
 ["Narbonne","Prise en 719 ou 720 ; coordonnées 43°11′01″ N, 3°00′15″ E."],
 ["Flèche pleine (Tanger vers Gibraltar)","Passage de Tariq ibn Ziyad, 711 ; tracé schématique. Tanger : 35°46′36″ N, 5°48′14″ O."],
 ["Flèche pleine (Gibraltar vers Narbonne)","Avancée vers le nord, jusqu'à Narbonne ; tracé schématique."]],
/* 9 Francs et Carolingiens */ [
 ["Aix-la-Chapelle (Aachen)","Capitale de l'empire de Charlemagne à la fin du VIIIe siècle ; coordonnées 50°46′32″ N, 6°05′01″ E."],
 ["Verdun","Traité de Verdun, 843 ; coordonnées 49°09′43″ N, 5°23′15″ E."]],
/* 10 Vikings */ [
 ["Rouen (Normandie)","Ville attaquée par les Normands à partir de 841 ; capitale du duché à partir de 912 ; coordonnées 49°26′34″ N, 1°05′19″ E."],
 ["Novgorod","Selon la chronique, Rurik devient souverain de Novgorod en 859 (conquête ou invitation) ; coordonnées 58°33′ N, 31°16′ E."],
 ["Kiev","Repère de la Rus' de Kiev ; coordonnées 50°27′ N, 30°31′24″ E."],
 ["Flèche pleine (Bergen vers l'Islande)","Colonisation de l'Islande à partir de vers 870 (874, arrivée d'Ingólfr Arnarson selon le Landnámabók) ; tracé schématique. Bergen : 60°23′22″ N, 5°19′48″ E."],
 ["Flèche pleine (Novgorod vers Kiev)","Route varègue vers Kiev, prise de Kiev en 882 selon la chronique ; tracé schématique."]],
/* 11 Magyars */ [
 ["Budapest (bassin des Carpates)","Repère dans le bassin des Carpates ; coordonnées 47°29′33″ N, 19°03′05″ E."],
 ["Flèche pleine (steppe vers les Carpates)","Arrivée des Hongrois dans le bassin des Carpates en 895–896 ; tracé schématique."]],
/* 12 Rus' et christianisation */ [
 ["Kiev","Fondation traditionnellement datée de 482 ; baptême de la population en août 988 selon la Chronique primitive ; coordonnées 50°27′ N, 30°31′24″ E."]]
];
