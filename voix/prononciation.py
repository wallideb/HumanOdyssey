"""Graphies « à la française » des noms que Piper (espeak-ng) lit mal ; seulement pour la voix, jamais à l'écran.
Contrôle : python3 voix/enregistrer.py --noms (transcription phonétique de chaque nom propre des films)."""
NOMS = {  # mot exact (majuscules comprises) → graphie lue
 'Abydos': 'Abydosse', 'Adena': 'Adéna', 'al-Andalus': 'al-andalousse', 'An Lushan': 'Anne Louchane', 'Anyang': 'Anne-Yangue', 'Ayacucho': 'Ayacoutcho', 'Baekje': 'Bèkdjé',
 'Bacho Kiro': 'Batcho Kiro', 'Balhae': 'Balhaé', 'Batanes': 'Batanesse', 'Blombos': 'Blombosse', 'Borobudur': 'Boroboudour', 'Botai': 'Botaï', 'Calakmul': 'Calakmoul',
 'Cape Dorset': 'Quéïpe Dorsette', 'Casarabe': 'Cassarabé', 'Chan Chan': 'Tchane Tchane', 'Chandragupta': 'Tchandragoupta', "Chang'an": 'Tchangane', 'Chavín': 'Tchavine', 'Chenla': 'Tchènela',
 'Chimor': 'Tchimor', 'Chinchorro': 'Tchine-tchorro', 'Chola': 'Tchola', 'Chorrera': 'Tchoréra', 'Clovis': 'Clovisse', 'Cnossos': 'Cnossosse', 'Crystal River': 'Cristal Riveur', 'Cueva': 'Couéva',
 'Damas': 'Damasse', 'Dhar Tichitt': 'Dhar Tichitte', 'Dorset': 'Dorsette', 'Ennedi': 'Ennédi', 'Fès': 'Fèsse', 'Fostat': 'Fostate', 'Funan': 'Founane', 'Gadès': 'Gadèsse', 'Gizeh': 'Guizé', 'Goryeo': 'Goryo',
 'Goths': 'Gauts', 'Ostrogoths': 'Ostrogauts', 'Wisigoths': 'Vizigauts', 'wisigoth': 'vizigaut', 'Guadalete': 'Gouadalété', 'Gupta': 'Goupta', 'gupta': 'goupta', 'Hammurabi': 'Hammourabi', 'Han': 'Hane', 'Heian-kyō': 'Hé-Yanekyo', 'Heian': 'Hé-Yane',
 'Huaca Prieta': 'Ouaca Priéta', 'huacas': 'ouacasse', 'Huari': 'Ouari', 'Huántar': 'Ouantar', 'Hyksôs': 'Hyksosse', 'Igbo-Ukwu': 'Igbo-Oukouou', 'Indus': 'Induce', 'Inuits': 'Inouites', 'Irhoud': 'Iroude',
 'Jayavarman': 'Djayavarmane', 'Jebel': 'Djébel', 'Khitans': 'Kitanes', 'Khmers': 'Kmères', 'khmer': 'kmère', 'Al-Khwarizmi': 'Al Kouarizmi', 'Kibish': 'Kibiche', 'Koguryo': 'Kogourio', 'Koush': 'Kouch', 'Kuk': 'Kouk',
 'latte': 'laté', 'Leptis Magna': 'Leptisse Maguena', 'Limpopo': 'Limepopo', 'Llanos de Moxos': 'Lianosse dé Moxosse', 'Lomekwi': 'Lomékoui', 'Madjedbebe': 'Madjèdebèbé', 'Maghreb': 'Magrèbe', 'Mahmud': 'Mahmoude',
 'manos': 'manosse', 'Mapungubwe': 'Mapounegoubwé', 'marae': 'maraé', 'Mayas': 'Maïa', 'mayas': 'maïa', 'maya': 'maïa', 'Mehrgarh': 'Mèregar', 'Moche': 'Motché', 'moche': 'motché', 'Mohenjo-daro': 'Mohènedjo-daro', 'Monte Verde': 'Monté Verdé',
 'las Manos': 'lasse Manosse', 'Mungo': 'Mounego', 'Mursili': 'Moursili', 'Orkhon': 'Orkone', 'Ougarit': 'Ougarite', 'Paisley': 'Péïzlé', 'Paléo-Inuits': 'Paléo-Inouites', 'Paracas': 'Paracasse', 'Pedra Furada': 'Pédra Fourada', 'Pohnpei': 'Ponepeï',
 'Poverty Point': 'Poverté Pointe', 'Pucará': 'Poucara', 'Qin': 'Tchine', 'Raiatea': 'Raïatéa', 'Rapa Nui': 'Rapa Noui', "Rus'": 'Rousse', 'Rurik': 'Rourik', 'Sahul': 'Sahoule', 'San Lorenzo': 'Sane Lorènezo', 'Shu Han': 'Chou Hane', 'Sijilmassa': 'Sidjilmassa',
 'Silla': 'Sila', 'Sipán': 'Sipane', 'Songtsen Gampo': 'Songtsène Gampo', 'Soninké': 'Sonineké', 'Srivijaya': 'Srividjaya', 'Sui': 'Soueï', 'Sulawesi': 'Soulawézi', 'Supe': 'Soupé', 'Talas': 'Talasse', 'Taputapuātea': 'Tapoutapouatéa',
 'Teotihuacan': 'Téotiouacane', 'Teouma': 'Téouma', 'Thanjavur': 'Tandjavour', 'Thessalie': 'Tessalie', 'Thulé': 'Tulé', 'Tianyuan': 'Tiane-Youane', 'Timgad': 'Timmegade', 'Tiwanaku': 'Tiwanakou', 'Torres': 'Torrèsse', 'Tui Tonga': 'Toui Tonga', 'Tupi': 'Toupi',
 'Türk': 'Turc', 'Uruk': 'Ourouk', 'Valens': 'Valince', 'Vikings': 'Vikinegue', 'Viêt Nam': 'Viètename', 'Volubilis': 'Volubilisse', 'Wari': 'Ouari', 'Wonderwerk': 'Vonederverque', 'Wei': 'Ouèï', 'Wu': 'Wou', 'Xia': 'Sia', 'Xiongnu': 'Siongnou', 'xiongnu': 'siongnou',
 'Xuanzang': 'Suanedzangue', 'Yamna': 'Yamena', 'Yangzi': 'Yangtsé', 'Zhou': 'Djo', 'dhamma': 'dama',
}
