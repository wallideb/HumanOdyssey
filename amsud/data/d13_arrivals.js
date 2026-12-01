// Arrivées européennes : flèche (et flotte pour les arrivées par mer) affichées quelques années à partir de la date.
// [année, puissance, "sea"|"land", [lonDépart,latDépart,"libellé départ"], [lonArrivée,latArrivée], "titre", "source"]  (faits déjà sourcés dans les événements et chronologies du projet)
const ARRIVALS=[
[1498,"spain","sea",[-48,14,"depuis l'Espagne"],[-61.6,10.4],"Colomb (3e voyage) au golfe de Paria","e:History of Venezuela"],
[1499,"spain","sea",[-70,16.5,"depuis l'Espagne","up"],[-72.18,12.2],"Arrivée de l'expédition d'Ojeda sur la côte colombienne","e:History of Colombia"],
[1500,"portugal","sea",[-29,-9,"depuis le Portugal"],[-39.06,-16.45],"Cabral aborde le Brésil","e:Pedro Álvares Cabral"],
[1513,"spain","land",[-77.4,8.1,"Darién"],[-78.6,8.7],"Balboa atteint la « mer du Sud »","e:Vasco Núñez de Balboa"],
[1516,"spain","sea",[-44,-30,"depuis l'Espagne"],[-56,-34.8],"Solís au Río de la Plata","e:History of Uruguay"],
[1520,"spain","sea",[-63,-51.5,"Atlantique"],[-74.5,-53],"Magellan franchit le détroit","e:Strait of Magellan"],
[1531,"spain","sea",[-79.5,9,"Panama"],[-80.45,-3.57],"Pizarro part de Panama vers le Pérou","e:Spanish conquest of the Inca Empire"],
[1532,"spain","land",[-80.45,-3.57,"Tumbes"],[-78.52,-7.16],"Pizarro marche sur Cajamarca","e:Battle of Cajamarca"],
[1536,"spain","sea",[-47,-33,"depuis l'Espagne"],[-58.38,-34.6],"Mendoza fonde Buenos Aires","e:Buenos Aires"],
[1540,"spain","land",[-69.8,-17.5,"depuis Cuzco"],[-70.65,-33.44],"Valdivia vers le Chili (Santiago, 1541)","e:Pedro de Valdivia"],
[1549,"portugal","sea",[-29,-11,"depuis le Portugal"],[-38.48,-12.97],"Tomé de Sousa fonde Salvador","e:Salvador, Bahia"],
[1555,"france","sea",[-32,-25,"depuis la France"],[-43.17,-22.91],"Villegagnon fonde la France antarctique","w:France antarctique"],
[1616,"netherlands","sea",[-50,12,"depuis les Provinces-Unies"],[-58.5,6.6],"Comptoir néerlandais de l'Essequibo","e:Essequibo (colony)"],
[1630,"netherlands","sea",[-28,-4,"depuis les Provinces-Unies"],[-34.88,-8.05],"Les Néerlandais prennent Recife","e:Dutch Brazil"],
[1643,"france","sea",[-45,10,"depuis la France"],[-52.33,4.94],"Établissement français à Cayenne","e:Cayenne"],
[1650,"britain","sea",[-48,11.5,"depuis l'Angleterre"],[-55.2,5.82],"Colonie anglaise de Willoughby au Suriname","e:History of Suriname"],
[1667,"netherlands","sea",[-47,12,"depuis les Provinces-Unies"],[-55.17,5.82],"Conquête néerlandaise du Suriname","e:History of Suriname"],
[1764,"france","sea",[-50,-48,"depuis la France"],[-58.13,-51.55],"Port-Louis aux Malouines","e:Falkland Islands"],
[1806,"britain","sea",[-49,-37,"flotte britannique"],[-58.38,-34.6],"Invasions britanniques de Buenos Aires","e:British invasions of the River Plate"],
[1808,"portugal","sea",[-29,-15,"depuis Lisbonne"],[-43.17,-22.91],"La cour portugaise s'installe à Rio","e:Transfer of the Portuguese Court to Brazil"],
[1833,"britain","sea",[-50,-47.5,"escadre britannique"],[-57.85,-51.69],"Les Britanniques réaffirment leur contrôle sur les Malouines","e:History of the Falkland Islands"]];
