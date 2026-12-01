// Définitions communes : rôles des lieux, produits et religions détectés dans les fiches (Océanie)
const ROLE={P:["Pouvoir","★"],H:["Port","⚓"],T:["Comptoir ou poste étranger","⚑"],C:["Commerce, foires","◆"],R:["Centre religieux ou savant","✦"],M:["Mines, industrie","⛏"]};
const PROD=[["taro, igname, patate douce","🍠",/taro|igname|patate douce|kumara|tubercule|manioc|fruit à pain|uru\b/i],["noix de coco, coprah","🥥",/coprah|noix de coco|cocotier/i],["santal","🪵",/santal/i],["bêche-de-mer (trépang)","🪱",/bêche-de-mer|beche-de-mer|trépang|holothur/i],
 ["baleine, phoque","🐋",/baleine|baleinier|cachalot|phoque|chasse aux phoques/i],["nickel","🪨",/nickel/i],["phosphate, guano","🪨",/phosphate|guano/i],["or","💰",/\bl'or\b|mines? d'or|\bor\b et|orpaillage|ruée vers l'or|goldfield/i],
 ["cuivre, minerais","⛏",/cuivre|minerai|charbon|bauxite|zinc|argent-plomb|plomb|fer\b|manganèse|uranium|houille/i],["laine, mouton","🐑",/laine|mouton|mérinos|merinos/i],["élevage, viande, produits laitiers","🐄",/élevage|bétail|bovin|viande|beurre|produits laitiers|stations d'élevage/i],
 ["canne à sucre","🍬",/sucre|canne/i],["perles, nacre","🦪",/perle|perlier|nacre|huître perlière/i],["café, cacao, vanille","☕",/café|cacao|vanille|kava/i],["bois, forêt","🌲",/bois|forestier|kauri|acajou/i],["cochons, élevage porcin","🐖",/cochon|porcin|porc\b/i],
 ["pêche, thon","🐟",/pêche|poisson|thon\b|pêcheries/i],["pétrole, gaz","🛢",/pétrole|hydrocarbure|\bgaz\b/i],["travail contraint (« blackbirding »)","⛓",/blackbird|travail contraint|engagés|recrutement forcé|esclav|travailleurs engagés|coolies/i],["tabac","🍂",/tabac/i],
 ["céréales, blé","🌾",/\bblé\b|céréal|orge|avoine/i],["commerce maritime","⚓",/commerce maritime|cabotage|escale|relâche|ravitaillement|port franc/i],["industrie","🏭",/industri|usine|manufactur/i],["tourisme","🏝",/touris/i]];
const RELC=[["trad","Religions océaniennes traditionnelles (mana, tapu, ancêtres, atua, kastom)","#8a7a5a",/tapu|tabu|mana\b|atua|kastom|animis|ancêtres|esprits|religions? (autochtones|traditionnelles|locales|polynésienne|mélanésienne)|marae|heiau|ʻaumākua|culte (des|de) (ancêtres|Oro|Tangaroa|Kū)/i],
 ["aborig","Spiritualités aborigènes et insulaires du détroit de Torres (Temps du rêve, Pays)","#b0733f",/temps du rêve|dreaming|spiritualit[ée]s? (aborigène|aborigènes|autochtone)|insulaires du détroit de Torres/i],
 ["cargo","Mouvements du culte du cargo","#a85c8f",/culte du cargo|cargo cult|mouvement cargo|\bjohn frum\b/i],
 ["prot","Christianisme protestant (LMS, méthodiste, presbytérien, luthérien, adventiste)","#4f6fae",/protestan|méthodis|presbytér|luthér|londonienne|london missionary|\bLMS\b|évangéli|adventis|congrégation|baptist/i],
 ["angl","Christianisme anglican","#7a8fc8",/anglican|church missionary society|\bCMS\b|mission mélanésienne/i],
 ["cath","Christianisme catholique","#3a62a8",/catholi|maristes?|picpus|jésuite|pompallier|missionnaires catholiques/i],
 ["christ","Christianisme (confession non précisée)","#5a7fbf",/christ|église|missionnaire|mission\b/i],
 ["mormon","Église de Jésus-Christ des Saints des Derniers Jours (mormons)","#6f8a3a",/mormon|derniers jours/i],
 ["hindou","Hindouisme (communautés indo-fidjiennes)","#d9822b",/hindou/i],["islam","Islam (Nouvelle-Guinée occidentale, Fidji, communautés musulmanes)","#3f8f6b",/islam|musulman/i],["juda","Judaïsme","#5f7f9f",/judaïsme|juif/i]];
const NOWN={};
