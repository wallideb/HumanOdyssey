# Royaumes et empires d'Amérique du Sud — spécification des données (lecture obligatoire pour tout agent)

Carte : Amérique du Sud + Panama + Trinité-et-Tobago + Guyane française + Malouines. Résumé avant l'an 1000, carte détaillée de 1000 à 2026.
Tout le texte est en FRANÇAIS, ton neutre, factuel, sans superlatif ni jugement. Les fichiers sont du JavaScript (navigateur, pas de module) : `const X=...;` ou `Object.assign(ENT,{...});`.
Modèle de format à imiter : le projet Asie dans /home/claude/asie (fichiers d1_powers.js, d2_east.js, d7_mod.js, d8_detail.js, d10_places.js, d11_intro.js, d11b_notes.js, d11c_desc.js, d12_gloss.js, d9_lang.js). LIS les 60 premières lignes du fichier modèle correspondant avant d'écrire.

## Règle de sources (absolue)
Chaque fait daté doit être vérifié sur une page réellement ouverte (WebSearch puis WebFetch). Priorité : Wikipédia FR/EN, Britannica, World History Encyclopedia, UNESCO, sites universitaires ou muséaux. Si une date est débattue, l'écrire (« vers », fourchette, « selon les sources »). Ne rien écrire qu'on n'a pas vérifié ; écarter plutôt que deviner. Champ src : liste de références `"w:Titre exact de l'article Wikipédia FR"`, `"e:Title of English Wikipedia article"`, ou `["Libellé","https://url-ouverte"]`.

## Identifiants d'entités (à utiliser tels quels, ne pas en inventer d'autres sans le signaler)
POWERS (puissances extérieures, fichier data/d1_powers.js) : spain, portugal, netherlands, france, britain, usa
ENT précolombiennes et autochtones (data/d2_native.js) :
 tiwanaku (Tiwanaku), wari (Empire wari), chimu (Chimor), andean_ch (États et chefferies andins : Chanka, Cuzco avant l'empire, Huanca, Chincha…), aymara_k (royaumes aymaras : Colla, Lupaca, Pacaje…),
 inca (Tawantinsuyu, empire inca), vilcabamba (État néo-inca de Vilcabamba, 1537–1572), muisca (confédération muisca), mapuche (Wallmapu, Mapuche indépendants jusqu'en 1881–1883),
 chaco (peuples du Gran Chaco), pampa_pat (peuples de la Pampa et de Patagonie : Tehuelche/Aónikenk, Ranquel, Puelche…), amazon (peuples d'Amazonie), savanna (peuples des savanes et du Cerrado, Gê/Jê…),
 caribbean (peuples de la côte caraïbe : Kalinago/Caraïbes, Arawaks/Lokono, Wayuu…), andean_hg (peuples des hautes terres andines non étatisés), fuegians (peuples de la mer et de Terre de Feu : Kawésqar, Yagán, Selk'nam), shuar (Shuar), tupi (Tupi-Guarani du littoral et du Paraguay)
ENT coloniales et de l'indépendance (data/d3_colonial.js) :
 terra_firme (gouvernorats espagnols de la côte caraïbe : Castille d'Or/Panama, Santa Marta, Carthagène, Venezuela ; dépendants de l'Audience de Saint-Domingue/Nouvelle-Espagne puis de la Nouvelle-Grenade),
 peru_v (vice-royauté du Pérou, 1542–1824), ngranada_v (Nouvelle-Grenade : Nouveau Royaume 1538, vice-royauté 1717/1739–1819), plata_v (vice-royauté du Río de la Plata, 1776–1810/1814),
 brazil_pt (Brésil portugais : capitaineries 1534, gouvernement général 1549, État du Maranhão, vice-royauté 1763, Royaume-Uni de Portugal, du Brésil et des Algarves 1815–1822),
 dutch_brazil (Brésil hollandais, 1630–1654), guyane_nl (colonies néerlandaises : Essequibo, Berbice, Suriname), guyane_gb (Guyane britannique 1814/1831–1966), guyane_fr (Guyane française / Cayenne),
 paraguay_c (province coloniale puis Paraguay indépendant jusqu'en 1870 ; le Paraguay moderne prend le relais), upr (Provinces-Unies du Río de la Plata 1810/1816 – Confédération argentine), 
 gran_colombia (Grande-Colombie, 1819–1831), peru_bolivia (Confédération péruvio-bolivienne, 1836–1839), brazil_emp (Empire du Brésil, 1822–1889), jesuit (réductions jésuites du Paraguay, 1609–1767, entité sans territoire propre sur la carte : fiche seulement)
Pays actuels (data/d7_mod.js, clé = nom anglais Natural Earth) : Argentina, Bolivia, Brazil, Chile, Colombia, Ecuador, Guyana, Paraguay, Peru, Suriname, Uruguay, Venezuela, Panama, "Trinidad and Tobago", "French Guiana", "Falkland Is."

## Formats
- ENT/POWERS : `id:{n:"Nom",c:"#hex",d:"dates",cap:"capitales",agr:"…",eco:"…",ric:"…",rel:"…",lng:"…",soc:"…",ori:"origine",chu:"chute/fin",col:"impact et héritage",src:[…],ctrl:[[début,fin,"idPuissance"],…]}` (ctrl seulement si domination extérieure ; ex. vilcabamba aucune). Phrases courtes, 1 à 3 phrases par champ. Pour POWERS, décrire le rôle de la puissance EN AMÉRIQUE DU SUD.
  Couleurs : terre/ocre pour autochtones (#b78a5b, #a86e55, #8f9e5b…), spain "#c9a227", portugal "#2e7d4f", netherlands "#e07b39", france "#3a62a8", britain "#c2413a", usa "#5a6bb0", inca "#b5452f".
- Aussi exporter dans le même fichier : `Object.assign(SHORT,{id:"Nom court",…})` (SHORT est déclaré ailleurs) et `Object.assign(SYM,{id:"emblème/drapeau historique décrit en une phrase"})` quand on le sait de source sûre.
- MOD (d7_mod.js) : voir /home/claude/asie/d7_mod.js en tête : `"Key":[nomFR, indépendance AAAA.MM (0 si jamais colonie), "idPuissance coloniale", capitale, langues officielles, religions, économie, trajectoire depuis l'indépendance (2-3 phrases), libelléStatut|null, noteTutelle|null]`.
- DETAIL (d8_detail.js) : `"Key":{lks:[ids d'entités liées],w:"Histoire de …",ev:[[année,fin|0,"type",titre,texte,lon,lat,rayonKm?],…]}` types : c conflit, q conquête, f fondation, p politique, e économie, i indépendance. 10 à 18 événements par pays, de 1500 (ou avant si pertinent) à 2026, chacun vérifié ; ajouter une liste `src:[…]` par pays.
- EVENTS (d7b_events.js) : `[année,"titre","texte 1–2 phrases","idEntité ou M:Key","w:Article FR"|"e:Article EN"|"https://…","type",lon,lat,fin|0,[ids à cadrer]]` types : conflit, conquete, fondation, independance, politique, economie.
- PLACES (d10_places.js) : `[nom FR, lon, lat, "rôles", début, fin|0, "Key pays actuel"]` rôles : P pouvoir, H port, T comptoir/poste étranger, C commerce, R religieux/savant, M mines/industrie. + `const PNOW={nom:"ce que c'est aujourd'hui"}` pour les sites disparus.
- GLP/GLX (d12_gloss.js) : `[[noms reconnus],"dates","rôle et influence en une phrase"]` ; GLX : `[[noms],lon,lat,"description en une phrase"]` (voir modèle).

## Étape D (frise principale)
- data/d7b_events_X.js : `EVENTS.push(…lignes…);` (EVENTS est déclaré ailleurs). Ligne : `[année,"titre court","texte 1–2 phrases","idEntité ou M:Key","source","type",lon,lat,fin|0,[ids à cadrer]]` — source "w:Titre FR", "e:Title EN" ou URL ouverte ; type parmi conflit, conquete, fondation, independance, politique, economie ; le dernier tableau liste les ids d'entités (ou "M:Key") à mettre en évidence sur la carte.
- Ères (titres EXACTS) : "Royaumes andins et peuples autonomes" (1000–1438), "Tawantinsuyu, l'empire inca" (1438–1533), "Conquête et colonies ibériques" (1533–1700), "Réformes et révoltes coloniales" (1700–1808), "Indépendances" (1808–1830), "Nations, caudillos et frontières" (1830–1914), "Populismes, dictatures et guerre froide" (1914–1990), "Démocraties contemporaines" (1990–2026).
  Fichier data/eras_X.json : `{"Titre exact":{"t":"2 à 3 phrases de synthèse factuelle","refs":[["Libellé","https://url ouverte"],…3 à 6]}}`.
- GLOBAL (contexte mondial affiché en notification « Ailleurs dans le monde ») : data/d8_global.js : `const GLOBAL=[[année,fin|0,"titre","texte 1 phrase","all"],…]; const GSRC=["Titre article FR",…]; const REGION={andes:["Peru","Bolivia","Ecuador"],north:["Colombia","Venezuela","Panama","Trinidad and Tobago"],guianas:["Guyana","Suriname","French Guiana"],brazil:["Brazil"],south:["Argentina","Chile","Uruguay","Paraguay","Falkland Is."]};` (portée "all" ; ou "col:spain"/"col:portugal" pour un événement européen ne concernant que leurs colonies).

## Étape E (lieux et glossaire)
- data/d10_places.js : `const PLACES=[[nom FR, lon, lat, "rôles", début, fin|0, "Key pays actuel"],…]; const PNOW={"nom":"ce que c'est aujourd'hui (ville, ruines, site UNESCO…)",…};` rôles : P pouvoir, H port, T poste étranger, C commerce, R religieux ou savant, M mines/industrie (plusieurs lettres possibles, la première est la principale). « début » = année de fondation ou première mention fiable (peut être < 1000 pour un site ancien encore actif) ; « fin » = abandon ou destruction (0 si toujours actif). Key = clé MOD (Peru, Brazil, "Trinidad and Tobago"…).
- data/d12_gloss.js : `const GLP=[[["Nom usuel","variante",…],"dates (naissance–mort)","rôle et influence en une phrase"],…]; const GLX=[[["Nom du site, traité ou objet",…],lon,lat,"description en une phrase"],…];` (GLX = lieux non urbains, traités, batailles, sites archéologiques ; lon/lat 0,0 si pas de lieu).

## Étape F (résumé avant l'an 1000 et langues)
Polygones disponibles par instantané du résumé (clé snap → noms exacts) :
- "bc3000" : Norte Chico, Valdivia
- "bc1000" : El Paraiso, Chorrera, Chinchoros, Shellfish gatherers, Amazon hunter-gatherers, Savanna hunter-gatherers, Pampas cultures, Andean hunter-gatherers, Patagonian shellfish and marine mammal hunters, Maize farmers, Manioc farmers, Caribbean hunter-gatherers, Chavin
- "1" et "400" : Moche, Nazca, Andean hunter-gatherers, Pampas cultures, Caribbean hunter-gatherers, Patagonian shellfish and marine mammal hunters, Shellfish gatherers, Savanna hunter-gatherers, Amazon hunter-gatherers
- "600" : Tiahuanaco Empire, Huari Empire, Moche, + les mêmes ensembles de peuples
- "800" : Huari Empire, Tiahuanaco Empire, Tupis, + ensembles de peuples
- "1000" : Chimú Empire, Huari Empire, Tiahuanaco Empire, + ensembles de peuples
Une scène peut avoir `blank:true` (pas de polygones : peuplement initial).
