# Amérique du Nord — préparation du chantier (17/11/2026)

## Périmètre (décidé)
Canada, États-Unis (sans Hawaï, traité en Océanie avec renvoi), Groenland, Mexique, Amérique centrale (Guatemala → Costa Rica ; Panama reste avec l'Amérique du Sud), Caraïbes (Grandes et Petites Antilles, Bahamas, Bermudes, Saint-Pierre-et-Miquelon). Carte de l'an 1000 à 2026 + résumé avant l'an 1000.
Thématique propre : **histoire des peuples autochtones**, y compris la conquête de l'Ouest (traités, cessions de terres, déportations, guerres, réserves), présentée comme un fil à part entière (thème filtrable + visite guidée), pas comme une simple toile de fond de l'expansion coloniale.

## Déjà prêt (dossier amnord/)
- Moteur copié de l'Océanie (dernière version : tailles de texte indépendantes de l'écran, anti-chevauchement des noms, flèches, sources en tableau, liste regroupée par entité en option `CFG.listByRef`).
- `geo_mask.mjs` : masque de 36 pays et territoires (Natural Earth 50 m), Hawaï retiré, Guadeloupe et Martinique ajoutées → `out/mask.json`.
- `tools/clip.mjs` : fonds historiques (historical-basemaps) découpés pour 1000, 1200, 1400, 1492, 1530, 1600, 1650, 1700, 1715, 1783, 1800, 1815, 1880, 1900, 1914, 1920, 1938 → `out/sAAAA.json`.
- `out/names.txt` : inventaire des noms de polygones par année (base de la table de correspondance).

## Constats sur les fonds (à corriger par surcharges, comme pour l'Amérique du Sud)
- 1000–1400 : grandes aires culturelles génériques (« Plain bison hunters », « Eastern North American hunter-gatherers »…) ; pas de Cahokia ni des Puebloans ancestraux ; « Toltec Empire » en 1000 et 1200 (à vérifier : Tula décline vers 1150).
- 1492 : découpage très fin hérité de native-land.ca (≈ 440 noms, territoires actuels revendiqués, non historiques) ; « Mexihcah (Triple Alliance) » présent mais petit ; à regrouper par grandes nations et aires culturelles.
- 1530–1700 : nombreuses nations nommées (Comanche, Iroquois, Cherokee, Cree…) — exploitables.
- 1783 et 1800 : anachronismes — « Luisiana<France » (espagnole de 1762/1763 à 1800/1803), « Quebec<France » (britannique depuis 1763) ; à corriger.
- Trou 1815 → 1880 : Mexique indépendant (1821), Texas (1836), Oregon (1846), cession mexicaine (1848), Gadsden (1853), Confédération canadienne (1867), Alaska (1867) → instantanés virtuels (BASE + surcharges) 1821, 1836, 1848, 1867.
- Les terres autochtones encore non cédées au XIXe s. ne figurent pas : prévoir des polygones « territoires autochtones non cédés » par instantané, d'après les cartes publiées des cessions (Royce, Bibliothèque du Congrès) ; à défaut, dire clairement que le tracé est indicatif.
- Petites Antilles minuscules : reprendre l'agrandissement des petites îles de l'Océanie (agrandies autour de leur centre, avertissement visible).

## Géographie retenue
Projection azimutale équivalente centrée vers (-95° ; 40°), cadre Groenland → Costa Rica ; ≈ 1000 × 1000. Instantanés : 1000, 1200, 1400, 1492, 1530, 1600, 1650, 1700, 1715, 1763 (virtuel), 1783, 1803 (virtuel), 1821, 1836, 1848, 1867, 1880, 1900, 1914, 1938 + actuel.

## Identifiants proposés (à figer dans SCHEMA.md avant de lancer les rédacteurs)
- Puissances : spain, france, britain, netherlands, sweden, russia, denmark, usa, mexico, portugal (navigation), cuba, haiti.
- Mésoamérique : toltec, aztec (Triple Alliance), tarascan, mixtec, zapotec, maya_n (Yucatán : Mayapán, puis cités), maya_s (Hautes-Terres : K'iche', Kaqchikel), tlaxcala, totonac.
- Amérique du Nord autochtone : mississippian (Cahokia et chefferies), ancestral_pueblo, pueblo (Pueblos historiques), hohokam, iroquois (Haudenosaunee), huron (Wendat), algonquian_ne (Wabanaki, Mi'kmaq…), powhatan, cherokee, creek (Muscogee), choctaw, chickasaw, seminole, shawnee, lakota (Oceti Sakowin), cheyenne, comanche, apache, navajo (Diné), ute, shoshone, nez_perce, blackfoot, cree, ojibwe (Anishinaabe), dene, inuit, thule, dorset, aleut, tlingit, haida, coast_salish, california (peuples de Californie), metis, beothuk, taino, kalinago, norse_gl (Groenland norrois).
- Coloniales : new_spain, new_france, louisiana_fr, louisiana_es, florida_es, new_netherland, new_sweden, thirteen (Treize colonies), rupert (Terre de Rupert / Compagnie de la baie d'Hudson), quebec_br, russian_america, saint_domingue, cuba_es, jamaica_br, bwi (Antilles britanniques), fwi (Antilles françaises), dwi (Antilles néerlandaises), danish_wi, mosquito (côte des Mosquitos), belize_br, greenland_dk.
- États du XIXe s. : mexico_emp (1821–1823), central_america (Provinces-Unies d'Amérique centrale), texas_rep, csa (Confédération), canada_prov, canada_dom, maximilian (Second Empire mexicain), indian_territory.
- Clés actuelles (MOD/DETAIL, noms Natural Earth) : Canada, United States of America, Greenland, Mexico, Guatemala, Belize, Honduras, El Salvador, Nicaragua, Costa Rica, Cuba, Haiti, Dominican Rep., Jamaica, Bahamas, Puerto Rico, + Petites Antilles et territoires (regroupables).

## Ères (proposition, à valider)
1000–1350 « Chefferies du Mississippi et cités mésoaméricaines » · 1350–1492 « Triple Alliance et nations autochtones » · 1492–1607 « Conquête espagnole et premiers contacts » · 1607–1763 « Empires coloniaux rivaux » · 1763–1821 « Révolutions et indépendances » · 1821–1890 « Expansion vers l'Ouest et guerres autochtones » · 1890–1945 « Puissance américaine, révolution mexicaine » · 1945–2026 « Guerre froide, droits civiques et autonomie autochtone ».

## Programme des étapes (avec point de contrôle à chaque étape)
1. Figer SCHEMA.md (ids, ères, formats identiques aux autres continents).
2. Rédaction en parallèle (6 rédacteurs, sources ouvertes obligatoires, fichiers écrits au fur et à mesure pour résister aux coupures de quota) : puissances + coloniales ; Mésoamérique et Caraïbes ; nations autochtones d'Amérique du Nord ; fiches pays (2 lots) ; frise + ères + voyages/flèches (Colomb, Cortés, Champlain, déportations : Piste des larmes, Longue Marche des Navajos…) ; lieux + glossaire + résumé avant l'an 1000 + langues.
3. Géographie : surcharges (corrections 1783/1800, instantanés virtuels, territoires autochtones non cédés, Mésoamérique 1000–1519), agrandissement des Petites Antilles.
4. Table de correspondance par année (NAMEMAP), drapeaux, thème « Peuples autochtones », visite « La conquête de l'Ouest ».
5. Tests (fiches, dates, capitales dans leur entité, chevauchements), vérificateur indépendant des dates, corrections, publication, branchement sur l'accueil.

## Points de vigilance
- Vocabulaire : noms des nations tels qu'ils se désignent quand c'est l'usage des sources (Haudenosaunee, Diné, Anishinaabe…), avec le nom courant entre parenthèses.
- Chiffres sensibles (population avant contact, morts des épidémies, déportations) : fourchettes publiées, sources citées, jamais un chiffre unique non sourcé.
- Les frontières autochtones sont des aires d'usage et d'influence, pas des frontières d'État : le dire dans la méthode et dans la légende.
