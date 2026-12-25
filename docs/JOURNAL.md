# CHECKPOINT UX (session quota proche)
Plan: ux.js partagé (asie/ + src/), inclus avant main_tail.js dans build.py. Lots: L1 recherche(1)+URL(2)+préc/suiv(4); L2 légende(5)+survol(8)+mini-frise(3); puis 9,10,11.
Après chaque lot: build, zip, publier (Asie VJSF7ai2eHr2LXfSnK1739, Afrique 95mhVs2vJTYZYaRHWXZ1FB), noter ici.
Backups: /home/claude/bak_pre_ux/ (sources avant UX)
## Statut
- [x] L1+L2 PUBLIÉS (Asie v10, Afrique v19, 2026-11-12)  - [ ] 9  - [ ] 10  - [ ] 11
- 2026-11-12 L1+L2 CODE ÉCRIT: /home/claude/ux.js + ux.css (partagés, injectés par build.py via marqueur /*UX*/ dans main_tail.js; hooks uxFiche/uxHome/uxRestore). Build OK syntaxe. Reste: tests Playwright, captures, zip, publication. (Point 1 recherche existait déjà.)
- 2026-11-12 L1+L2 TESTÉS OK (Playwright asie+afrique, 0 erreur script). Zips refaits (Royaumes-et-empires-d-*.html). Reste: PUBLIER (Artifact, mêmes url, file_path= .../Royaumes-et-empires-d-Asie.html / -Afrique.html), puis lots 9,10,11.
- Reprise: lots 9 (frise filtrable par thème), 10 (résumé de période à l'entrée d'une ère: ERAS dans main_head.js ligne 5), 11 (glossaire: GL/PEOPLE gloss.js / d12_gloss.js). Même méthode: code dans ux.js (partagé) + build des 2 projets + test /scratchpad/ux_t.js + publier.
- L3 (9,10,11) code écrit dans ux.js/ux.css; reste tests+revue+publication
- L3 (9,10,11) TESTÉ + corrigé (Ceuta PNOWX Afrique). Publication en cours (Asie v11, Afrique v20).
- 2026-11-12 ÉTAPE A: ERATXT corrigés (Yuan, Okhotsk 1639-40, Ottoman 1922, Ghana/Almoravides contesté, Zimbabwe/Kilwa, Sokoto, 1960=17) + ERAREF liens. Vérifié: en.wiki Ghana_Empire, Year_of_Africa, Ivan_Moskvitin, Sokoto_Caliphate; worldhistory Kilwa.
- ÉTAPE B: ESLint (no-undef etc.) 0 vraie erreur; corrigé doublons ctrl darfur/wadai/baguirmi (data.js Afrique; Darfour garde la période mahdiste 1884-98). Code mort repéré non supprimé: renderFicheOld, drawLabelsFlags, relBadge, prodChips, itemPred, FIELDS.
- ÉTAPE C: intégrité données OK (refs événements, NAMEMAP, ctrl, lieux). Afrique: 174/244 événements (anciens, 1700+) sans source propre -> lien de repli Wikipédia vers l'entité (evFbSrc dans src/main_head.js). Non vérifiés un par un.
- ÉTAPE D: tests OK (ux_t, ux3, integ, lint). Publication Asie v12 / Afrique v21. Backup bak_post_review/.
## LOT 4 (2026-11-12): 13 aide, 7 comparer, 12 visites guidées
- Agents sonnet lancés: contenus -> /home/claude/tours_asie.json, tours_af.json (format: [{id,title,intro,steps:[{y,lon,lat,place,t,x,src:[label,url]}]}])
- Code dans ux.js (suite). Étapes: E1 aide / E2 comparer / E3 visites / publier.
- E1+E2+E3(moteur) code écrit (ux.js: HELP, uxCmp*, uxTour*; build.py injecte UXTOURS depuis tours_*.json). Reste: tests, contenu agents, publier.
- E1 (aide) + E2 (comparer) TESTÉS OK sur les 2 cartes. Attente contenus visites (agents) puis test E3 + publication.
- Contenu visites Asie reçu (4 visites x 7 étapes, sourcées) et intégré.
- E3 moteur testé sur Asie (carte de visite + tracé). Attente tours_af.json (agent Afrique).
- LOT 4 TERMINÉ: contenus Afrique intégrés (Malindi 1414 re-sourcé sur en.wiki Malindi; 1807 reformulé). Tests u4.js OK. Publié Asie v13 / Afrique v22. Backup bak_post_L4/. Limites: coordonnées de quelques lieux approximatives (Awdaghust, Koumbi Saleh, Tondibi, Sofala, Kanem); sources surtout Wikipédia EN.
- LOT 5 en cours: tracés visites refaits (flèches courbes, n° d'étape, noms) + lieux cités forcés (uxForced, layers.js). Reste tests/publier.
- LOT 5 TERMINÉ: tracés visites (flèches courbes, numéros, noms anti-chevauchement, cadrage étape précédente+courante), lieux cités forcés (uxForced/uxTourNames dans layers.js). Publié Asie v14 / Afrique v23. Backup bak_post_L5/.
- LOT 6: flèches par étape (champ mv dans tours_*.json = déplacement décrit), plus de liaison entre étapes. Tests en cours.
- LOT 6 TERMINÉ: flèches = déplacement décrit par l'étape (mv), cumul + vue d'ensemble finale (uxTourAll). Origines vérifiées: en.wiki First_Crusade, Battle_of_Ain_Jalut, Siege_of_Acre_(1291), Battle_of_Hattin, Ming_treasure_voyages, Capture_of_Malacca_(1511), Dutch_conquest_of_the_Banda_Islands. Publié Asie v15 / Afrique v24.
- LOT 7 en cours: zoom/suivi. main_head.js (2 cartes): clampT (bornes de déplacement), userCam (geste utilisateur annule animations + camBack), correctif pinch->1 doigt. ux.js: uxFollowCam (vue adaptée au territoire suivi). Reste tests.
- LOT 7 TERMINÉ: zoom/suivi corrigés + revue (lint, intégrité, tous tests OK). Publié Asie v16 / Afrique v25. Backup bak_post_L7/.
## LOT 8 (2026-11-16): lisibilité petits écrans, cadres redimensionnables, lecteur détachable. Début: captures d'état.
- LOT 8 code écrit (fin de ux.js + ux.css): .hbtns, .uxsplit (--pw), .uxgrab (--ph mobile), lecteur .compact/.float + .uxgrip, .disc repliable, uxbar icônes sur mobile. Reste tests/captures.
- LOT 8 TERMINÉ: tests OK (lay.js, lay2.js, u4/u5/u8, integ, ux3, ux_t, lint). Publié Asie v17 / Afrique v26. Backup bak_post_L8/.
- LOT 8b: Rattacher corrigé (uxDrag ignore les boutons), barre d'outils carte en bas à droite sous les cartes d'événement, lecteur flottant par défaut en haut. Publié Asie v18 / Afrique v27.
## LOT 9 (2026-11-16): bandeau « Ce qui change » (uxChgShow/uxDiff) + contours pulsés + option calques + grande année masquée sous lecteur flottant. Tests en cours.
- LOT 9 TERMINÉ: bandeau changements (diff par entité), poignées visibles/élargies au tactile, glisser via écouteurs fenêtre, largeur du lecteur flottant réglable. Publié Asie v19 / Afrique v28.
- LOT 10: légende unique (retirée du panneau d'accueil, complétée dans la légende carte: puissances + drapeaux UXFLAG), Méthode/sources repliées. Publié Asie v20 / Afrique v29.
- LOT 10b: bandeau « Ce qui change » corrigé en lecture (ne demandait pas la stabilité/ignorait fast), titre = cartes comparées. Publié Asie v21 / Afrique v30.
- LOT 11: notifications monde retirées si année < leur date (réapparaissent à la relecture) + bouton œil (.uxeye, ls ux-world). Publié Asie v22 / Afrique v31.
- LOT 12 (final): œil déplacé dans la barre d'outils de la carte (visible à toutes tailles), Thèmes dans cette barre sur petit écran, lecteur sur une ligne. Revue finale: lint 0 erreur, 12 scripts de test OK. Publié Asie v23 / Afrique v32. Backup bak_final_1116/.
## AMÉRIQUE DU SUD (2026-11-16) — dossier /home/claude/amsud (copie du moteur Asie)
Plan: A géo (masque, instantanés hb, intro) / B entités+NAMEMAP / C pays modernes+chronologies / D événements sourcés / E lieux+glossaire / F intro avant 1000 / G ères+visites / H tests+publication.
- AmSud A (géo) FAIT: geo_mask.mjs, geo_sa.mjs, overrides.mjs (BASE: 1200←1279, 1470←1400, 1550←1530, 1600←1650, 1830←1880 ; corrections Inca 1470/1550, Vilcabamba, côte portugaise, Brésil hollandais NE, Panama colombien, Pampa/Patagonie/Chaco 1830). SNAPS=[1000,1200,1400,1470,1530,1550,1600,1650,1715,1783,1800,1815,1830,1880,1900,1914,1938]+modern. Projection rotate [62,16], 860x1060. SCHEMA.md écrit (ids).
- AmSud B (entités) : 2 agents sonnet → data/d1_powers.js+d3_colonial.js / data/d2_native.js
- AmSud: moteur démarre (d0_config CFG, d6_map NAMEMAP/LBL/LKN/LKM/histFlag, flags SA, build.py avec stubs, tools/boot.js). Attente agents B.
- B1 d2_native.js reçu (18 entités, sources) et intégré.
- B2 d1_powers.js + d3_colonial.js reçus (6+15), corrigés (ctrl guyane_nl 1975), intégrés. ÉTAPE B FINIE. Étape C (MOD+DETAIL) : 2 agents.
- Étape C lancée: agents → data/d7_mod_a.js+d8_detail_a.js (nord/Andes, 10 pays) et d7_mod_b.js+d8_detail_b.js (Brésil/cône Sud, 6). Moteur patché: DETAIL ev[8]=source par événement ; modSpecial SA (Guyane, Malouines, Panama) dans d6_map. MOD/DETAIL déclarés dans d0_config.
- ÉTAPE C FINIE: 16 MOD, 261 événements pays (sources/événement) ; lks remplis ; événement Venezuela 2026 vérifié (USNI) et reformulé.
- Étape D lancée (2 agents): d7b_events_a.js 1000–1808 + eras_a.json ; d7b_events_b.js 1808–2026 + eras_b.json + d8_global.js
- D1 d7b_events_a.js (57) + eras_a.json reçus et vérifiés (refs OK).
- ÉTAPE D FINIE: d7b_events_b.js (60), d8_global.js (31 GLOBAL), eras_a/b fusionnés dans ux.js (ERATXT/ERAREF).
- Étape E lancée (2 agents): d10_places.js (lieux) / d12_gloss.js (personnes+sites). d10_defs.js écrit (ROLE/PROD/RELC SA).
- SCHEMA: section F (noms G3) ajoutée. Prochaines: F intro+langues (après E), G visites+tests+publication.
- E1 d10_places.js (132 lieux, 35 PNOW) reçu, vérifié, intégré.
- ÉTAPE E FINIE: d12_gloss.js (150 GLP, 48 GLX) intégré ; gloss_engine: Aujourd'hui/Situer masqués si absents. Prochaine: F intro+langues.
- Étape F lancée (2 agents): d11_intro/d11b_notes/d11c_desc ; d9_lang.js (+ node geo2.mjs).
- F2 d9_lang.js reçu (20 codes, 28 polygones, 3 diffusions), tupi complété à partir de 1000. Aires schématiques.
- ÉTAPE F FINIE: intro 11 scènes (Monte Verde 2026 vérifié : étude contestée réelle), langues. Correctifs moteur: srcLinks accepte [libellé,url] et URL brutes ; EV src e: ; libellé source URL. Étape G : visites (agent) → /home/claude/tours_amsud.json
- ÉTAPE G FINIE: visites (31 étapes). CORRECTIF MAJEUR projection (signe de rotation dans main_head). Instantané 1825 ajouté (+LKS, NAMEMAP par année 1819–1828). Contrôles: lint 0, intégrité OK, 349 fiches/39 événements sans erreur.
- AMÉRIQUE DU SUD PUBLIÉE v1: https://claude.ai/artifact/Mu3Lo1ydZZ2ZeGQKLF84AK ; zip amsud/amsud-empires.zip ; backup bak_amsud_v1/. Suite prévue: Amérique du Nord (+ Mexique, Amérique centrale, Caraïbes ; thématique amérindienne et conquête de l'Ouest).
- AmSud v2: dates homogénéisées en av./apr. J.-C. (34 conversions BP→av. J.-C. dans intro, notes, desc, d2_native), convention notée dans la méthode.
- AmSud v3 en cours: dates (NAMEMAP par année: Inca→1533, Vilcabamba→1572, Brésil hollandais 1630–1654, Wari/Tiwanaku déclin, Aymaras→Inca 1478, Guyanes avant 1616/1643/1650 ; Chimor ; Montevideo ; peru_v ctrl dès 1533) + couche arrivées (data/d13_arrivals.js, arrivals.js, option calques).
- AmSud v3: agent vérificateur indépendant lancé → out/verif_dates.json (corrections à appliquer ensuite). Couche arrivées faite (21 arrivées, tailles ×1.9, option calques).

## 2026-11-17 — dates vérifiées + flèches partagées + fluidité
- AmSud v3/v4 : 19 corrections du vérificateur (Atahualpa 26/07/1533, Charcas 1559, Quito 1717/1739, Katari 9/11/1781, Puerto Cabello 1823, Malouines 1774/1776, Curalaba 21-23/12, Bahia 22/01/1808, Cayenne 1604, Vila Rica 1698, Vilcabamba 1537, Wari 500).
- Module partagé /home/claude/arrows.js (sea=flotte, land=invasion, war=épées) ; données d13_arrows.js : Asie 34, Afrique 31, AmSud 21. CSS dans chaque head.html.
- Asie : Zanzibar 1856/1861, Dadu 1272, occupation chola 993-1070. Afrique : Nyamwezi all.→brit. 1919, delta du Niger 1885, Ahmad Baba 1594, Mombasa 1728-1729, Grand Zimbabwe.
- Bug corrigé : déplacer la frise pendant l'intro ramenait à l'an 1000 (3 moteurs).
- Fluidité : plus de réécriture class/fill/aria-label inchangés à chaque année ; flèches ne redessinent plus à vide.
- Vérifié via Chrome (Wikipédia API) : sources flèches (2 titres manquants corrigés), Ava 1364 (entité couvre Pinya/Sagaing dès 1297, gardé), Grand Trek 1835-36, Fasilidas → 1634 (exil de Mendes), Le Cap 1806/1814 (déjà juste), Banu Hilal 1052.
- Doublons supprimés le 17/11 (TnZi…, GuDQ…). Toujours publier Asie et Afrique avec leur url d’origine (VJSF7ai2eHr2LXfSnK1739, 95mhVs2vJTYZYaRHWXZ1FB).
- Frontières anciennes ASIE (17/11) : contrôle capitales (tools/capcheck.js, tools/pt.js, asie/tools/reg.mjs) → surcharges ajoutées : Liao 1000/1100 (→Jin après 1125), Khorasan seldjoukide 1100 (→Khwarezm après 1157), Azerbaïdjan seldjoukide 1100, Roum 1100/1200, Trébizonde 1204, Cilicie arménienne 1200/1279 (→Mamelouks 1375), Irak abbasside 1200, Khwarezm 1200, Syrie du Nord mamelouke 1279/1400, Mongolie Yuan→Yuan du Nord 1368, Kazan 1400–1552, Odisha 1100–1568, Arakan 1400–1700, Pégou 1400, Cachemire 1492, Goa portugaise 1510+, Marathes 1674–1689 (Ahmadnagar), Byzance→Ottomans en Bithynie après 1337. Nouvelles entités : abbasid, kazan, odisha. Restant : Tabriz 1200 (Ildegizides absents), points côtiers hors polygones (Bombay, Batavia…).
- Frontières anciennes AFRIQUE (17/11) : Mali 1530, Dahomey 1650–1880, Kuba 1650–1880 (retire Lozi à Nsheng), Bunyoro/Buganda 1600–1715, Rwanda/Burundi 1700–1715 et Burundi 1880, Fouta-Djalon 1715–1880, Macina 1818–1862, Wassoulou 1878–1898, Transvaal/Orange/Lesotho/Swazi 1815–1880 (avec étiquettes Voortrekkers, souveraineté de l'Orange), Choa éthiopien 1880, partage colonial dans l'instantané 1880 (Sud-Ouest africain all. 1884, Kamerun 1884, Togo 1884, Congo fr./Oubangui 1886, Érythrée 1890, Afrique orientale brit. 1895). Restant : points côtiers hors polygones (Tripoli, Alger, Lomé…), Mali après 1600.
- ux.js : l'encart « Nouvelle ère » de l'ère quittée disparaît dès le changement d'ère.

## 2026-11-17 — Page d'accueil (accueil/)
- accueil/src.html (+ land.js inséré à /*LAND*/) → Atlas-des-histoires-humaines.html, publiée : https://claude.ai/artifact/Ng7WKDWzFdJPaTYdemjCSt
- Globe orthographique (d3-geo 3.1.0, topojson-client 3.1.0 via jsDelivr ; world-atlas land-110m intégré), rotation + glisser.
- Texte d'ouverture mot à mot devant le globe puis glissement (FLIP) vers la colonne ; « Passer ».
- Voyage 1re visite (localStorage atlas-voyage-vu) : 15 étapes (LD 350-1, Dmanisi, Jebel Irhoud/Omo, Qafzeh, sortie 70–50 ka, Madjedbebe, Bacho Kiro, Tianyuan, Yana, White Sands, Monte Verde, Lapita, Madagascar 490 apr. J.-C., Nouvelle-Zélande 1320–1350, fin) ; dates vérifiées sur Wikipédia EN via Chrome.
- Liens vers Afrique/Asie/Amérique du Sud ; Amérique du Nord et Europe « en préparation ». À faire : lien retour depuis chaque carte vers l'accueil.
- Accueil v2 : fond spatial étoilé (canvas), globe « vue satellite » stylisée (canvas : océan en dégradé, ~70 taches de grands milieux en dégradés radiaux découpées sur les terres, atmosphère, ombrage), défilement en perspective façon générique spatial (≈ 30 s, « Passer ») puis le texte rejoint la colonne, clic sur un continent → zoom + voile → ouverture de la carte dans un nouvel onglet (lien de secours affiché), continents sans carte → message « en préparation ». Phrase corrigée « nous nous devons de tirer les leçons… ». Build : accueil/build.py.
- 17/11 : accueil v3 — défilement à plat (≈ 24 px/s, police Instrument Sans, texte blanc), préambule de la colonne en police sans empattement. ux.js : changer le mode de remplissage (politique/culture/langues) ou cliquer « Aa » pendant le résumé avant l'an 1000 quitte proprement le résumé (avant : carte figée sur l'an 1000). Outils : tools/introbug*.js.
- 17/11 : accueil v4 — globe rendu par pixel (projection orthographique inverse sur texture équirectangulaire 1024×512 : milieux flous, glaces en bandes de latitude, ombrage), plus d'artefacts aux pôles ; défilement en Outfit 300.
- 17/11 : Océanie (Australie, îles du Pacifique, Polynésie) ajoutée au programme ; carte « en préparation » sur l'accueil. Projet d'hébergement GitHub Pages évoqué.
- 17/11 : OCÉANIE v1 publiée https://claude.ai/artifact/DpAzkgXb9Zzs41vGkLNpNR (dossier oceanie/ : geo_oc.mjs Mercator 170°E, îles agrandies jusqu'à ×14, unités géographiques fixes + NAMEMAP par année ; 41 peuples, 21 entités coloniales, 27 fiches pays, 118 événements, 32 voyages, 100 lieux, 116 glossaire, 8 scènes d'intro). Accueil : Océanie branchée.
- 17/11 : Océanie v2 — corrections du vérificateur (Hawaï 17 janv. 1893, Organic Act 30 avril 1900, Brisbane mai 1825, Guam capitule le 10 déc. 1941, Nauru 26 août 1942 et bascules de carte au mois près, Bismarck 1885, Australes 1889, mousquets 1806–1845, guerre noire, Nouméa 2024, Darwin 236, Perth 1829, Cook ~1000, Hawaï 940–1130, Fidji oct. 1987, Micronésie 1945, Mariannes 1914). Restent mineurs : Première flotte 18–20 janv., Cook à Tahiti 12/13 avril, Palaos 25 mai/1er oct. 1994, Nouvelle-Guinée occidentale 1828/1848/1898.

## 17/11 — Textes des cartes + revue + préparation Amérique du Nord
- 4 moteurs : SKF()/UPX() — taille des textes constante à l'écran (unités de carte par pixel via getScreenCTM, bornée 0,5–3), redessin au redimensionnement ; noms de mers masqués s'ils chevauchent ; fleuves : boîte tournée ; flèches (arrows.js) : étiquette placée dans la première position libre (sous/dessus/droite/gauche) parmi window.TXTB, sinon infobulle.
- Bugs trouvés : listes de mers asiatiques copiées par erreur dans l'Amérique du Sud et l'Océanie (corrigé : mers propres à chaque carte) ; récursion SKF corrigée avant publication.
- Mesure (tools/overlap.js) : 0 chevauchement sur les 4 cartes (bureau 1400×900, téléphone 390×844, zoom ×3), textes 11–15 px.
- Lint (lint/*.chk.js) : aucune erreur réelle (seuls des faux positifs protégés par typeof) ; code mort signalé : relBadge, prodChips, sect, itemPred, arrSrc, chgStable.
- amnord/ : moteur copié, masque (36 pays/territoires), fonds 1000–1938 découpés, inventaire des noms (out/names.txt), PLAN.md.

## 18/11 — Amérique du Nord : construction
- Rédacteurs sonnet stoppés par la limite hebdomadaire (reprise possible le 22/11) ; suite faite avec des agents haiku (fichiers d3b, d3c, d7_mod_c, d8_detail_c, d7b_events_c, eras, d8_global, d11*, d9_lang, d10_defs, d12_gloss) + vérificateurs haiku (verif_a.md, verif_b.md, verif_map.md).
- Géographie (geo_na.mjs) : azimutale équivalente rotate [96,-44], 1000×1073 ; 1000–1715 = historical-basemaps + overrides (Mississippiens, Puebloans, Hohokams, Norrois, Mésoamérique 1400 depuis s1492) ; zones sans nom → aire culturelle (~id) ; petites nations → AUTO (aire culturelle + règles par nom dans d6_map) ; 1763→ = 105 unités fixes (États US, provinces CA avec Québec/Ontario N/S, Terre-Neuve/Labrador, Mexique/Yucatán/Quintana Roo/Chiapas, Amérique centrale + Mosquitos, Groenland, îles des Caraïbes agrandies ≤×7).
- d6_map.js : NAMEMAP des unités (dates de cession/organisation, À VÉRIFIER via verif_map.md), LBL, histFlag, modSpecial (occupations US).
- Moteur : mode « Peuples autochtones » (fillmode=aut, ENT.aut), CFG.labelOnce (une étiquette par entité).
- Tests : 0 chevauchement (13 années), aucune erreur JS.
- 18/11 : AMÉRIQUE DU NORD v1 publiée https://claude.ai/artifact/DoiAGtp3H3u6Hof9GX22oj ; accueil v8 (lien actif). CFG.modernFrom=1999.3 (frontières actuelles après Nunavut). Vérifs : verif_a.md (112 évts 1000–1820), verif_b.md (91 évts 1821–2026, 31 corrigés), verif_map.md (bascules, ≈20 corrigées). RESTE À VÉRIFIER (quota WebFetch) : d13_arrivals (40), tours_amnord (3 visites), d8_global, eras_a, fiches d2/d2b/d3*, d8_detail_*, d10_places, d12_gloss, points listés dans les rapports.
- 18/11 (suite) : AMNORD v2 — bug CFG.ROT [0,0] corrigé en [96,-44] (flèches, lieux, épingles étaient décalés) ; îles des Caraïbes à taille réelle (KMAX=1) + encarts CFG.insets « Antilles » et « Petites Antilles » (cadre cliquable → flyTo, bouton « ← Carte entière », CFG.zoomLabels) ; module en fin de main_tail (dans l'IIFE). Résumé avant 1000 (5 moteurs, tools/patch_intro.py) : tailles constantes à l'écran (iu) + cadrage mobile au-dessus du panneau (introTarget/introCam). Océanie : avertissement d'échelle discret sur mobile. 5 cartes republiées.
- 18/11 : 2e passe de vérification AMNORD (v3 publiée) : 15 points ouverts confirmés (verif_points.md) ; 37 flèches, 9 corrigées (verif_arr.md) ; 38 étapes de visites + 8 ères + 33 repères, 14 corrections (verif_tours.md). Reste non vérifié sur page : fiches ENT (d2/d2b/d3*) et DETAIL (d8_detail_*) au-delà des sources des rédacteurs, lieux (d10_places), glossaire (d12_gloss).
- 18/11 : guerre de Sécession ajoutée (3 événements 1861/1863/1865, sources en.wikipedia American Civil War, CSA, 13th Amendment) ; 11 États confédérés → csa (sécession → 9 mai 1865 = 1865.34) ; étiquette d'encart au-dessus du cadre.
- 18/11 : AUDIT des événements majeurs (audit/check.py + relecture manuelle des 5 frises). Manquants ajoutés via fichiers dédiés : asie/d7c_maj.js, src/d14_maj.js (EVM→EVENTS+EVX), amsud|oceanie|amnord/data/d7b_events_maj.js (câblés dans build.py). Attention : dumpev doit charger en UTF-8 (setContent) sinon faux négatifs.
- 18/11 : événements majeurs ajoutés (Asie 9, Afrique 14, AmSud 5, Océanie 5, AmNord 30) ; audit = 0 manquant réel ; lieux hors cadre sans épingle (amnord/oceanie/amsud main_head). 5 cartes republiées.
- 18/11 : résumé NA (fonds par époque, 'none' avant -3000, flèches Béringie/Poverty Point/Hopewell/Teotihuacan→Tikal/Thulé) ; flèches d'arrivées masquées pendant le résumé (arrows.js) ; tailles du résumé = UPX()/k (5 moteurs) ; CFG.maxK ; Océanie : îles à taille réelle (min ~2 px), 5 encarts (Micronésie, Mélanésie, Polynésie occ./or., Hawaï), étiquettes d'encart sans chevauchement. 5 cartes republiées.
- 18/11 : EUROPE lancée — europe/ (moteur copié d'amnord), masque + 39 fonds découpés, inventaire out/names.txt, SCHEMA.md, PLAN.md ; 2 agents liste de référence (sources variées), 6 agents entités, 3 agents fiches pays (haiku).

## Europe — état au 2026-11-18 (après reprise)
- Données écrites : d0_config, d1_powers, d2_west, d2b_italy, d3_central, d3b_north, d3c_east, d3d_southeast, d3e_generic, d6_map (NAMEMAP 235 noms, OCC occupations, modSpecial Crimée/N. Chypre), d7_mod_a/b/c, d7b_events_a (118) / b (147), d8_detail_a/b/c, d8_global, eras_a.json, d9_lang, d10_places, d10_defs, d11_intro (+INAME FR), d11b, d11c, d12_gloss, d13_arrivals, ../tours_europe.json.
- Géo : Crimée séparée (geo_mask), polygones sans nom nommés (geo_eu nameUnnamed), modStatus patché (modSpecial avant MOD).
- europe.html construit (build.py ignore les fichiers invalides) ; tests sample.js OK sans erreur.
- En cours : 6 agents de nettoyage des notes de travail (« page EN… ») + vérification des lieux.
- Reste : insets micro-États ?, vérification indépendante, publication, lien page d'accueil.
- PUBLIÉ : Europe v1 https://claude.ai/artifact/CCHqnLD3sKnrQtTZcsPNE3 (fichier europe/Royaumes-et-empires-d-Europe.html = copie de europe.html) ; accueil v9 avec lien Europe actif.
- Nettoyage des notes de travail fait (6 agents) ; lieux vérifiés (51 corrections). Test complet : 148 fiches, 89 événements, 0 erreur.
- À faire éventuel : champs vides (~1/3 Nord/Est) à compléter ; 1942 sans fond (frontières 1938 + hachures) ; flèches Hanse sur id hre.
- 18/11 soir : retours utilisateur traités. Mentions de sources retirées des récits (6 cartes, tools/srcclean.py + réécriture agents, sauvegarde bak_pre_srcclean/). NA : petites nations fusionnées par aire (geo_na.mjs), module « Deux mondes » (../twoworlds.js, marqueur /*TW*/ dans amnord/main_tail.js). Intro : introRescale() au zoom (6 moteurs). Europe : 225 événements rééquilibrés (d7b_events_maj.js = ajouts). CFG défini dans Asie/Afrique (bug zoom). EUROPE_URL actif dans les 5 autres cartes. Toutes cartes republiées (Asie v33, Afrique v41, AmSud v11, Océanie v7, AmNord v7, Europe v2).
- 19/11 : fiches Europe complétées (agents), couleurs voisines corrigées, MCOL (couleur pays actuel = État historique), libellés (Pays-Bas habsbourgeois, Prusse, Riazan, Teutonique, Anatolie 1920 via overrides + split Italie), intro Europe : hl + IDESC + PEOPLES, panneau « Ce qui change » repliable sur mobile (6 head.html), 225 événements Europe réécrits et vérifiés, ères/visites nettoyées. Publiés : Asie v34, Afrique v42, AmSud v12, Océanie v8, AmNord v8, Europe v3.
- Export des faits : tools/dumpall.js + tools/export_facts.py → export/Atlas-faits-et-sources.csv (15 204 lignes).

## Antiquité (19/11/2026)
- Décisions utilisateur : Cliopatria oui ; ouverture Mésopotamie + Égypte ensemble ; 12 min ; globe 3D avec zoom qui aplatit en carte ; musique très légère libre de droits ; script voix off.
- Cliopatria v0.2.1 : antiquite/dl/geo/cliopatria_polities_only_v021.geojson (1 882 tracés, 305 entités ≤476, 178 années de changement, quasi rien hors Proche-Orient/Méditerranée/Inde/Chine) → pas de 5 ans = horloge de morphing ; aires culturelles en halo pour Andes, Afrique de l'Ouest, Pacifique.
- Musique : antiquite/musique/gen.py (synthèse numpy, 90 s) → essai mp3 envoyé ; version finale prévue en Web Audio dans la page ou mp3 en boucle.
- Docs : plan https://claude.ai/artifact/8K8Br2aPteDcGr1n3476KT ; script https://claude.ai/artifact/6MPfpYaydZSrgQMD4Sn6ge
- Musique (19/11) : antiquite/musique/lib.py (synthèse : cordes, flûtes, anche, vièle, sanza, tambours, vent, vagues, eau, oiseaux, grillons, feu, réverb ; master calé RMS -27 dB) ; peuplement.py → Peuplement-musique-boucle-5min.mp3 (5 paysages, boucle à fondu interne) ; regions.py → regions/antiquite-<région>.mp3 (8 boucles de 60 s sur ré, nappe commune) + Antiquite-musique-regions-demo.mp3. Bourdon corrigé (battement 0,2 Hz supprimé). Non intégré aux pages.
- 19/11 suite : l'utilisateur fournira ses propres mp3 → abandon des musiques régionales et de la boucle 5 min. Peuplement = essai d'origine allongé (antiquite/musique/gen_long.py → Peuplement-musique-4min.mp3), pas encore intégré à la page d'accueil.
- Dates vérifiées par l'utilisateur (antiquite/sources/*.pdf, 22 réf.) reportées dans le plan (tableau, storyboard, frise) et le script : Akkad 2334–2154, Erlitou 1750–1530 (Xia distinct), Indus = fin de phase urbaine 1900 + harappéen tardif →1300, crise fin bronze 1200–1150 non uniforme, Carthage/Rome dates de tradition, Nok →début ère, Djenné-Djenno dès 250 av., Olmèques 1500–400, Teotihuacan dès 100 av., Ezana 330–350. Convention de saisie : statut A/C/T + système chronologique + source.

## FILM ANTIQUITÉ (19/11) — /home/claude/antiquite — publié v1 https://claude.ai/artifact/S4w32NiiWdf2yRN1QdRtZ5
- Chaîne : names.py (FR + familles) → prep.py (bornes OVR vérifiées : Akkad, Indus, Shang/Zhou, Han, Olmèques, Carthage, Égypte thinite, Teotihuacan, Lagides −323) → mapshaper interval=3000 → build/topo.json ; tools/anchors.js → build/anc.json ; film_data.py (halos CULT, SPARK écriture, ACTS, 35 PLANS + script en sous-titres) → build/film.json ; build.py → Le-monde-antique.html + build/test.html.
- Moteur src.html : globe ortho pixel (texture biomes découpée par les côtes vectorielles) → fondu vers équirectangulaire tourné entre z 2.25 et 2.8 ; fondu des tracés par fenêtre d'années ; plans (déplacement 2,2 s, cartons 5 s), sous-titres, frise des actes, glisser/molette en pause, fiche au clic, écran début/fin. Tests : tools/shots.js, sweep.js, fps.js, ui.js (0 erreur, ~30 i/s headless).
- Accueil v11 : avertissement Antiquité → lien vers le film + bouton « Voir l'Antiquité ». ATTENTION : accueil/src.html est en retard sur Atlas-des-histoires-humaines.html (éditer le fichier construit ; backup bak_accueil_v10.html).
- Restes : musiques (mp3 de l'utilisateur à venir) ; voix off ; médaillon du foyer précédent non fait ; autres bizarreries Cliopatria possibles à repérer au visionnage.
- Film v2 (19/11) : relief (MOUNT/PLATEAU + bruit fractal cuits dans la texture 2048×1024) + grain écran soft-light calé sur le sol ; cartons déclenchés quand l'horloge atteint l'année du tournant (turn = [titre, libellé, année, mot-clé facultatif]) ; horloge calée sur les années citées dans le texte (p.kf) ; caméra : points de passage liés à un mot du texte, ou à une année pour les plans « suivi » (Alexandre, Huns) ; retours en arrière visibles (horloge dorée « ⟲ Retour en arrière », bandeau « on remonte à … », +0,6 à 1,6 s) ; Ancien Empire égyptien 2686–2181. Durée 12:44. Outil : tools/sync.js (repères par plan).
- Film v3 : bandeau sous l'horloge (2 lignes, « On remonte à … »), grain cuit dans la texture du globe (TEX) / texture sans grain TEXc + grain fixe à l'image en carte plane ; bouton Fin min-width.
- Film v4 : cartons en haut sous l'horloge (compacts sur téléphone), le bandeau s'efface sous un carton ; tintement Web Audio (cloche synthétisée, gamme pentatonique) à chaque étoile d'écriture, bouton Son.
- Film v5 : tintement une fois par étoile, seulement si visible, volume 0,045 ; +26 aires culturelles (Europe du Nord/centrale, Afrique bantoue, Garamantes, Dʿmt, Amérique du Nord, Andes, Antilles, Amazonie, Australie, Nouvelle-Guinée, Polynésie, Jōmon, Mumun) ; plans ajoutés : nord de l'Europe (−800/−600), Amérique du Nord (Hopewell, Paléo-Inuits), Afrique + bantous ; épilogue 26 s itinérant + 10 s de tour du globe, fondu de l'écran final ; note sur les régions sans sources écrites à l'ouverture. Durée 13:40.

## GITHUB PAGES (19/11) — plan remis : github-pages/PLAN-GITHUB-PAGES.md + Atlas-plan-GitHub-Pages.pdf + atlas-sources.zip (65 Mo, sans node_modules/hb/Cliopatria/png/bak). Noms cibles : index.html, cartes/{afrique,asie,europe,amerique-du-nord,amerique-du-sud,oceanie}.html, films/antiquite.html, a-propos, credits, mentions-legales, 404, donnees/. Licences : historical-basemaps GPL-3.0 (impose GPL aux dérivés), Cliopatria CC BY 4.0, Natural Earth DP, world-atlas ISC, flag-icons MIT, d3/topojson ISC, mapshaper MPL-2.0, polices OFL. Attribution de tout, même non requise (demande utilisateur).

## VÉRIFICATION (23/11) — tools/export_verif.py (réutilise export_facts.py + accueil via tools/dumphome.js + film via build/film.json & meta.json) → export/verification/*.csv + LISEZ-MOI.md (15 730 lignes, ID stables AS/AF/EU/AMN/AMS/OC/PE/FI-xxxxx, colonnes Verdict/Correction/Source à remplir). Retour attendu : mêmes ID.

## AUDIT APPLIQUÉ (28/11) — dossier Bilan de l'utilisateur (/mnt/user-data/uploads/Bilan, 5 625 corrections)
- Écartés : « détail non confirmé » (1 135, guide : pas une erreur) ; codes de tutelle/contrôle non affichés à l'écran. Encodage : données du site saines (défaut de l'export seulement). Dates AAAA.MM : affichage juste (fmtInd ×100), défaut de l'export seulement.
- 4 438 lignes → 12 agents (corrections/CONSIGNES.md, lots/, patchs/*.jsonl) → tools/apply_patches.py (chaîne entière, recherche bornée à l'entrée de l'entité, lieux/flèches/années gérés) ; sauvegarde bak_pre_audit/. NE PAS relancer apply deux fois (un 2e passage avait corrompu des textes courts : restauré).
- Bilan : 3 039 appliquées, 932 gardées, 12 rubriques vidées, ~100 non appliquées → corrections/A_RELIRE.csv (587 lignes avec les « à relire »).
- Film : bornes OVR de prep.py remplacées (clés = noms Cliopatria ; correspondance Wikipédia→nom), halos/étoiles/cartons corrigés, plan Lapita −1350/−1000 ; accueil : textes + dates des repères.
- Notes de travail résiduelles nettoyées (selon les passages, hors de la carte, Non estimée…). Avertissement public (guide §7) dans les 6 cartes (div.disc) et le film.
- Publiés : Asie v35, Afrique v43, AmSud v13, Océanie v9, film v6, accueil v12 ; AmNord et Europe après test.
- Archive des sources régénérée après l'audit : github-pages/atlas-sources.zip (avec corrections/).

## REFONTE (29/11) — demande : plein écran haute résolution, interface moderne (jeu vidéo / cinéma), films qui donnent envie de fouiller, mise en valeur des fonctions des cartes, équilibre des points de vue, images, modes Essentiel / Complet, bug « Continuer », tests complets, HTML finaux reliés
- Cadre : refonte/SPEC.md (contrats : x_major.js, x_images.js, liens profonds, ATLAS_LINKS, qui touche à quoi), refonte/DESIGN.md (« L'observatoire »), missions dans refonte/missions/. Sauvegardes : saves/ (v0-avant-refonte.tgz), tools/save.sh <etiquette>. Moteur figé : refonte/snap/ ; tools/test_data.sh <dossier> [rapide].
- Vague 1 (lancée 29/11) : K kit d'interface (refonte/ui/), G globe WebGL + textures (refonte/globe/), M1 moteur unifié dans /home/claude/moteur/ (bug Continuer, liens profonds, modes, images, Deux mondes partout, tests refonte/tests/) ; 6 agents d'équilibre (opus) sur les données + x_major.js + refonte/equilibre/<carte>.md et -ajouts.csv.
- Vague 2 (à lancer quand K, G, M1 ont fini) : M2 habillage des cartes (moteur/), F film (antiquite/), H accueil (accueil/, musique Peuplement-musique-4min.mp3) ; puis images (x_images.js, sonnet), tests utilisateurs (sonnet), boucle de corrections ; enfin tools/build_site.py → site/ (noms GitHub Pages, liens relatifs) + republication des 8 artefacts.
- Images : Wikimedia injoignable depuis le shell → références par URL (thumburl de l'API), crédit obligatoire ; à vérifier : la CSP des artefacts bloque-t-elle les images externes ? (sinon visibles seulement sur GitHub Pages / fichier local).
- 29/11 soir : équilibre terminé sur les 6 cartes (tests complets OK ; rapports refonte/equilibre/*.md + *-ajouts.csv ; x_major.js partout ; tours_oceanie.json créé ; aut+TWCFG amsud/oceanie/afrique ; TWX amnord/data/d14_extra.js ; fiche roma Europe sans tracé). Kit livré (refonte/ui, README). Restent : M1 moteur et G globe en cours ; puis M2, F, H, images (via Chrome get_page_text sur l'API Commons ; src = Special:FilePath), tests, site. Reste de nettoyage : notes de travail amnord (~20), « tribu/joug/Reconquista » Europe, limites à arbitrer listées dans les rapports.
- 30/11 : accueil v13 et film v7 refaits et publiés (kit refonte/ui + globe refonte/globe/terre.js ; fichiers voisins terre_4096/8192.jpg, peuplement-musique.mp3 ; accueil se construit par accueil/build.py depuis page.html + donnees.js ; film par film_data.py + build.py). M1 fini de fait (moteur/ ; notes refonte/notes/moteur.md ; cause du bug Continuer : dt négatif après loop.t=performance.now()). M2 (habillage des 6 cartes, données vivantes, sortie finale `python3 moteur/build.py toutes`) lancé 30/11 03:45 UTC. Nettoyage résiduel des textes (sonnet) → refonte/equilibre/nettoyage.csv.
- Images : Chrome non connecté (utilisateur sur mobile) → en attente. Prêt : refonte/images/majeurs.json (265 événements majeurs → titre Wikipédia), refonte/images/urls1.txt (6 requêtes pageimages à lire par get_page_text dans Chrome), puis extmetadata Commons ; src = https://commons.wikimedia.org/wiki/Special:FilePath/<fichier>?width=960.
- Site final : tools/build_site.py → site/ + site.zip (à lancer après M2). Arbitrages en attente listés dans la réponse du 30/11.

## 30/11 (suite) — REFONTE TERMINÉE côté cartes, site assemblé
- M2 (habillage des six cartes) terminé : `moteur/css/m2.css` + `moteur/js/m2.js` (dernier module), relief `moteur/relief/<carte>.json`, notes `refonte/notes/cartes.md`. `python3 moteur/build.py toutes` écrit les pages finales dans asie/ src/ europe/ amnord/ amsud/ oceanie/.
- Artefacts cartes republiés (mêmes URL) : Asie v36, Afrique v44, Europe v5, Amérique du Nord v10, Amérique du Sud v14, Océanie v10. Accueil v13 et film v7 inchangés.
- Site final : `python3 tools/build_site.py` → `/home/claude/site/` + `site.zip` (15 Mo, 0 URL d'artefact restante). Test : `node tools/test_site.js` (liens des 8 pages, erreurs console, lien profond #annee, navigation même onglet) → TOUT PASSE. Dans le bac à sable les CDN (polices Google, d3-geo/d3-array/topojson de jsdelivr pour accueil et film) sont remplacés par des copies locales dans le test.
- Tests cartes : `refonte/tests/tout.sh rapide` (pointe sur refonte/vivant). `tools/test_data.sh` (moteur figé) n'est plus à utiliser.
- RESTE : images (x_images.js absents ; pipeline prêt dans refonte/images/, nécessite Chrome connecté) ; vérification sur vrai GPU par l'utilisateur ; 16 arbitrages + A_RELIRE en attente de l'utilisateur ; bord du cadre géographique visible sur écran très large ; en mode Deux mondes seuls les territoires autochtones sont colorés sur la carte (comportement d'origine, la couleur ardoise n'apparaît que dans la frise).

## 30/11 (soir) — Correctif lecture / pauses (retour utilisateur : pauses manquées en Essentiel, récit difficile à suivre)
- CAUSE : `pauseList()` (moteur/js/main_tail.js) ne gardait que les événements `v.rep` (entité tracée sur la carte à cette date) → 86 des 265 événements majeurs sans pause (amsud 31/45, oceanie 18, amnord 15, afrique 11, europe 7, asie 4). Corrigé : pause sur `rep` OU présent dans MAJOR (Essentiel = tous les majeurs ; Complet = rep ∪ majeurs).
- Aussi corrigé : étiquette d'ère figée sur « Introduction » après l'intro (intro_engine.js, dataset.t) ; tutoriel de première visite qui s'ouvrait pendant la lecture (ux.js) ; introduction non fermée si lecture lancée au clavier (setYear/start ferment l'intro) ; cadrage du lieu au-dessus du carton (showEvent) ; bandeau d'ère masqué pendant un carton sur téléphone (m2.css) ; mention « pas de pause en lecture » remplacée ; départ après déplacement (événements de l'année courante présentés, `lastEv`) ; événements datés d'avant la frise présentés au début (Océanie, 800).
- Tests : `refonte/tests/pauses.js` (oracle indépendant x_major.js ; RAPIDE=1 pour 12 lectures au lieu de 18), ajouté à `tout.sh` (batterie longue). `tools/pauses_diag.js` : diagnostic statique. Résultat : tout.sh rapide 12/12, continuer 3/3, pauses 12/12.
- Republié : Asie v37, Afrique v45, Europe v6, Amérique du Nord v11, Amérique du Sud v15, Océanie v11 ; site.zip reconstruit, test_site TOUT PASSE.
- RESTE (arbitrage) : en Complet, les événements sans tracé et non majeurs n'ont toujours pas de pause (choix d'origine) ; chevauchement possible de l'étiquette de flèche et de l'étiquette de focus (ex. Asie 1453).

## 30/11 (nuit) — AUDIT UX par parcours réel (retour utilisateur : « tu dis ok alors qu'il reste des défauts flagrants »)
- LEÇON : les anciens tests pilotaient le moteur par `__atlas` et vérifiaient l'absence d'erreur, pas ce qu'on voit. Désormais, avant de dire « ok » : `tools/ux_tout.sh` (≈ 40 min) PUIS relire les planches.
- Outils : `tools/ux_audit.js <page> <bureau|tel>` (vrais clics sur /home/claude/site, contrôles : boutons recouverts, chevauchements, hors écran, textes tronqués, erreurs ; captures dans refonte/audit/), `tools/ux_scenarios.js` (42 étapes par carte, 15 accueil, 16 film), `tools/ux_bilan.js [dossier] [filtre]` (regroupe ; filtrer `^action|^état|^erreur|^bloc`), `tools/planche.py <dossier> <préfixe> <colonnes> [largeur]` (planches-contact dans refonte/audit/planches/ : 2 colonnes×1000 px bureau, 5 colonnes téléphone), `tools/ux_tout.sh` (8 pages × 2 écrans).
- Bruit connu du bilan (non des défauts) : « recouvert … sous #ticks » (repères voisins), sous .uxhelp/#m2hub/scrim (fenêtres modales), « cible trop petite » des ères sur téléphone, ères tronquées de la frise.
- Corrigé (moteur/js + css/m2.css, bloc « Correctifs d'ergonomie ») : panneau qui défilait au survol ; fiche translucide sur téléphone ; écran de fin trop large sur téléphone ; empilement bandeau d'ère/carton/légende/« Ce qui change » ; mention fausse « pas de territoire tracé » ; « Absent de la carte » → « Pas encore tracé… apparaît sur la carte de N » (presByRef) ; voile derrière l'année, ère sur 2 lignes ; ères étroites sans lettre isolée ; clic repère → plus proche du pointeur ; repères Deux mondes cliquables ; étiquettes de flèches gardées dans la zone visible ; légende ouverte en mode Langues ; premier toucher qui réveille l'interface n'ouvre plus de fiche ; fin de visite recadre ; étiquette dorée du focus au-dessus des noms (#focustop) ; zoom automatique jamais sous 30 % de la carte (flyTo exact=false) ; lieu cadré entre horloge et carton ; fermeture de fiche → camHome ; compteur Deux mondes sous l'horloge et masqué pendant un carton (téléphone) ; accueil : #scene overflow:clip, message d'aide sous l'horloge (téléphone).
- Résultat final : audit 16 parcours sans action impossible ni état inattendu ni erreur ; tout.sh rapide 12/12 ; pauses 12/12 ; continuer OK ; accueil 71 ; film 67 ; test_site passe.
- Publié : Asie v38, Afrique v46, Europe v7, Amérique du Nord v12, Amérique du Sud v16, Océanie v12, Accueil v14 (film v7 inchangé). site.zip reconstruit.
- RESTE VU, NON CORRIGÉ : année mêlée aux noms de la carte sur téléphone quand la carte est zoomée (voile insuffisant) ; étiquettes de flèches trop grandes (Océanie, Afrique) ; fiche téléphone : la bande de carte visible ne montre pas le territoire ; film téléphone : étiquette de lieu coupée au bord ; accueil téléphone : aperçu d'étape qui reste affiché après un toucher sur la frise ; planches relues : ~35 sur 131.

## 30/11 (fin) — Les cinq défauts « vus, non corrigés » sont corrigés (l'utilisateur a demandé pourquoi ils ne l'étaient pas : ne plus livrer une liste de défauts à portée de main sans les corriger)
- Année : cœur opaque derrière les chiffres (m2.css, `.yearbig::before`, rectangle flouté sur téléphone). Flèches : texte 14/12 px au lieu de 20 px (`ut=u*.7`, arrows.js), carton d'événement = obstacle (étiquette omise si aucune place). Fiche téléphone : territoire cadré dans la bande visible (m2.js, fin de fichier). Film : étiquette de foyer d'écriture basculée à gauche si elle dépasse (antiquite/src.html). Accueil : aperçu refermé après un toucher (hover:none).
- Batteries après correction : audit 16 parcours sans action impossible/état inattendu/erreur ; tout.sh rapide 12/12 ; pauses TOUT PASSE ; continuer OK ; accueil 71 ; film 67 ; test_site passe.
- Publié : Asie v39, Afrique v47, Europe v8, Amérique du Nord v13, Amérique du Sud v17, Océanie v13, Accueil v15, Film v8. site.zip reconstruit.

## 30/11 → 01/12 — DERNIER PASSAGE INTERFACE + PAGE DES ARBITRAGES
- Page des arbitrages : https://claude.ai/artifact/FGr3D5TRETM9z9nJsmMAxE ← `arbitrages/Arbitrages-atlas.html` (capacités db + user ; 38 points : D1-D17 données, U1-U12 interface, P1-P4 à produire, G1-G5 publication). RÉPONSES : ArtifactData list, collection `reponses`, doc_id = identifiant du point, champs {choix, note, maj}. Les codes de choix sont dans le tableau RUBRIQUES du fichier. La liste d'origine des 16 arbitrages n'était plus dans l'historique : reconstituée depuis ce journal et refonte/notes/.
- Méthode qui a marché : audit complet PUIS relecture d'une carte ENTIÈRE par planches (chaque relecture a trouvé 2 à 7 défauts que les contrôles automatiques ne voient pas). Relu en entier : Océanie (bureau + tél), Europe (bureau + tél), accueil et film tél ; étapes clés seulement pour Afrique, Asie, Amériques.
- Corrigé dans ce passage (moteur) : carton téléphone coupé à 4 lignes + « Lire la suite » ; recherche d'une entité pas encore présente (gotoRef : allait zoomer sans ouvrir de fiche → va à FIRST[ref] et ouvre) ; étiquette dorée du focus ramenée dans l'écran, hors du carton et sous l'horloge (focusClamp) ; focus résiduel effacé pour un événement sans tracé (focusEvent) ; étiquettes de flèches et repères de visite au-dessus des noms (arrTop, trG avant focusTop), plaque de fond, pas d'étiquette si départ hors écran ou si carton ouvert sans place libre ; visite guidée téléphone : carton ≤ 38dvh, bas opaque, lieu cadré dans la bande libre ; grands territoires sur téléphone : la carte glisse vers la bande libre ; titre d'intro sur 2 lignes ; ligne de contexte des résultats de recherche sur 1 ligne ; dates d'en-tête de fiche sur 2 lignes ; panneau remis en haut à la fermeture d'une fiche.
- Audit : étape « recherche-depuis-1000 » ajoutée (43 étapes par carte avec Deux mondes, 39 sinon).
- Batteries finales : audit 16/16 parcours sans action impossible/état inattendu/erreur ; tout.sh rapide 12/12 ; pauses TOUT PASSE ; continuer OK (afrique, amsud) ; accueil 71 ; film 67 ; test_site passe.
- Publié : Asie v40, Afrique v48, Europe v9, Amérique du Nord v14, Amérique du Sud v18, Océanie v14 (accueil v15 et film v8 inchangés). site.zip reconstruit.
- RESTE CONNU : « Ce qui change » reste affiché en Complet jusqu'à fermeture ; infobulle de survol visible pendant un carton si la souris est sur la carte ; Afrique/Asie/Amériques non relues en entier.

## 01/12 — ARBITRAGES APPLIQUÉS (32 réponses sur 38 lues dans la page des arbitrages, collection `reponses`)
Réponses : D1 garder, D2 garder, D3 autochtone + « indiquer la tutelle des USA », D4 oui, D5 ok, D6 non, D7 lien, D8 étendre, D9 reformuler, D10 supprimer, D11 valider, D12 attente, D13 intégrer, D14 laisser + « garder en note », D15 retirer, D16 équilibrer, D17 page ; U1 non, U2 essentiel, U3 colorer, U4 coupe, U5 ligne, U6 source, U7 garder, U8 pincement, U9 masque, U10 active, U11 fondu ; P1 faire, P2 autoriser, P3 garder, P4 ok. Sans réponse : U12, G1 à G5.
- D3 : fiche `indian_territory` renommée « Territoire indien (sous tutelle des États-Unis) », rubrique Société réécrite ; `TWCFG.notes=[[début,fin,texte]]` (amnord/data/d14_extra.js) affiché sous le compteur Deux mondes (moteur/js/twoworlds.js).
- D7 : `europe/data/d14_liens.js` → `XVERS={"année|titre":carte}` (9 événements) ; bouton « Voir sur la carte d'Afrique… » dans le carton (main_tail.js, XNOM).
- D8 : 17 remplacements en Asie (tribus → groupes/clans/peuples) ; noms propres gardés (« Cinq Tribus civilisées », « Tribus unies de Nouvelle-Zélande »). D9 : fiche Coumans reformulée et sourcée (en.wikipedia Cumans, lu le 01/12). D10 : mention retirée.
- D13 : +10 événements amsud (d7b_events_maj.js, relus sur en.wikipedia le 01/12) et +4 afrique (d14_maj.js, faits vérifiés le 29/11). D16 : +6 événements caribéens amnord (Jaragua 1503, Borikén 1511, Hatuey 1512, Saint-Christophe 1626, traité de Saint-Charles 1660, réserve de la Dominique 1903). Journaux : refonte/equilibre/<carte>-ajouts.csv.
- D14 : refonte/A_FAIRE_PLUS_TARD.md. D15 : les 47 rubriques visées n'existaient plus dans les données (déjà vidées par le nettoyage) ; 39 autres mentions de travail retirées le 01/12 (nettoyage.csv).
- D17 : page de relecture https://claude.ai/artifact/ET3vrRp1KfkviHPnjWToRN ← relecture/Relecture-atlas.html + relecture.json (489 lignes) ; décisions : ArtifactData list, collection `relecture`, doc_id = ID de ligne, {choix: ok|non|corriger, note}.
- U3 : fillOf (layers.js) → empires et États en ardoise `--tw-b`. U11 : `#m2fade` (m2.js) fondu aux bords + fond uni hors cadre.
- P1 : agent en cours (navigateur intégré, API Wikimedia) → <carte>/x_images.js. Les artefacts bloquent les images externes (CSP) : visibles seulement sur le site GitHub Pages. P2 : huggingface.co bloqué par le réseau ; seule route : archive de voix sur github.com/rhasspy/piper (releases) → demander confirmation nom/source/taille avant téléchargement.

## 01/12 (suite) — IMAGES INTÉGRÉES, CARTON ILLUSTRÉ, DEUX DÉFAUTS ANCIENS CORRIGÉS
- **Images (P1)** : six `x_images.js` (211 événements majeurs sur 265 ; fichiers de travail dans `refonte/images/`). Licences contrôlées à la main
  sur 12 fichiers via l'API Commons (toutes conformes). Les artefacts claude.ai bloquent les images externes : elles ne s'affichent que sur
  GitHub Pages ; sans image, le bloc disparaît (imgWire).
- **Moteur** : `images.js` → `imgFR` (« Public domain » → « Domaine public », « Unknown author/anonymous » → « Auteur inconnu »), `imgCredit`
  (ligne de crédit `.imgcr` au bas du carton). `m2.js` → `loge()` : classe `evth` (vignette 60 px à droite du titre ; toujours sur téléphone,
  sur écran large quand la place manque après réduction du bandeau jusqu'à 88 px), classe `evlong` (texte qui défile, boutons collés),
  le carton ne monte plus sur l'horloge (`max-height` calculé). `m2.css` : bloc « carton illustré en vignette », liens secondaires en texte
  sur téléphone, ligne de date bornée (`.evty` en ellipse). `main_tail.js` : crochet de test `__atlas.showEv(clé)`.
- **Défauts anciens trouvés au passage et corrigés** : (1) `isEuro` sans borne ouest → tout événement nord-américain au nord de 44,5° N
  portait « Voir sur la carte d'Europe » (ex. Convention de la Baie-James) ; borne `lon>-25` ajoutée. (2) Téléphone, Europe : navigation
  « ‹ 26/45 › » hors du carton sur 2 événements à période + type long.
- **Tests** : `node tools/test_images.js [cartes]` (422 cartons : bureau 1440×900 + téléphone ; `VP=1280x720` pour un portable) ;
  `tools/ux_audit.js` et `tools/test_site.js` servent désormais des images locales (paysage `refonte/terre/apercu.jpg`, portrait
  `refonte/terre/portrait.jpg`) à la place de Wikimedia.
- **Reste** : P2 voix (attente de la confirmation du téléchargement) ; U12, G1–G5 sans réponse ; page de relecture (489 lignes) non remplie.
- 01/12 : P2 (voix off) reportée après la migration GitHub, sur décision de l'utilisateur — ne rien télécharger ici. Voir refonte/A_FAIRE_PLUS_TARD.md.

## 01/12 (fin) — RELECTURE PAR WIKIPÉDIA, AVERTISSEMENT, PAQUET GITHUB
- **Règle de l'utilisateur** : quand Wikipédia est la seule source, elle suffit ; ne lui laisser que les vrais conflits ; atlas gratuit
  fait pour informer, le risque d'erreur est dit dans l'avertissement (cartes : `moteur/gabarit.html` ; accueil ; film).
- **Relecture** : 12 agents (sonnet), consignes `refonte/relecture2/CONSIGNES.md`, sorties `refonte/relecture2/sorties/*.jsonl`,
  application par `tools/appliquer_relecture.py` (relançable sans dommage) → `refonte/relecture2/application.csv`.
  489 lignes : 201 confirmées, 254 corrigées (229 automatiques dans les données des cartes, 1 relue par moi (Tchécoslovaquie),
  22 dans le film, Fushun 1901→1905, date de l'Empire russe gardée), 16 sans effet à l'écran, 7 non traitées par les fiches,
  11 conflits laissés à l'utilisateur (page de relecture, `relecture/relecture.json` ; les 489 d'origine : `relecture-489.json`).
  Reprises à la main : EU-00378 (Tribur 887 écarté), AMN-01008, OC-01073, AMN-01781 (laissé à l'utilisateur).
- **Film** : `antiquite/prep.py` bloc `OVR.update` (19 bornes) + `OVR['Kushan Empire']=(30,None)` : l'Empire kouchan n'était plus tracé
  (ancienne borne 240 après la fin des tracés 43-237). Chaîne relancée : prep.py → mapshaper → anchors.js → film_data.py → build.py ;
  287 entités, 1686 tracés ; test_film : 67/67.
- **Moteur** : `build.py` n'affiche plus de fausse alerte « src hors Wikimedia Commons » pour les adresses `Special:FilePath`.
- **Tests** : `refonte/tests/construire.sh` utilise toujours le jeu d'essai d'images pour les pages `fx` (les 6 tests `--fx` échouaient
  depuis l'arrivée des vrais `x_images.js`).
- **Paquet GitHub** : `tools/paquet_github.py` → `depot-atlas/` (+ `depot-atlas-geometrie/`) ; documents du dépôt rédigés dans
  `depot-docs/` (CLAUDE.md, README.md, docs/MIGRATION.md, docs/A_FAIRE.md). Chemins rendus relatifs dans la copie seulement.
  Vérification : `npm install`, constructions et `site/` identique au site d'origine (12 fichiers, md5).
- **Signalement (01/12, demande de l'utilisateur)** : drapeau dans la navigation de chaque carton (`main_tail.js`, `data-sig="ev"`) et dans
  l'en-tête de chaque fiche (`layers.js`, `data-sig="fiche"`) ; fenêtre « Signaler une erreur » (`m2.js`, fin de fichier ; styles en fin de
  `m2.css`) : objet, lien direct, message, contact facultatif, « Copier le signalement », et « Envoyer » si `ATLAS_SIGNAL.url` est réglé
  (`refonte/ui/atlas-menu.js`). Boîte de réception à choisir par l'utilisateur (formulaire prérempli recommandé, tickets GitHub ou courriel).
  Test : `node tools/test_signal.js [dossier] [cartes]`.
- **Défaut corrigé** : sur téléphone, le crédit « Image : … » restait affiché seul quand l'image était bloquée (pages claude.ai) : la règle
  qui coupe le texte du carton à quatre lignes l'emportait sur `.imgcr{display:none}` ; `!important` ajouté, cas couvert par test_signal.js.
- Tests après relecture (avant le signalement) : fonctions 12/12, site, 422 cartons illustrés, pauses, accueil 71, continuer Europe et
  Amérique du Sud : tout passe.
- **Conflits tranchés par l'utilisateur (01/12, page de relecture)** : 9 « garder l'écran » (Guinée équatoriale 1991, Mapungubwe, flèches
  Madagascar et Goa, Jolo, Antigua, Colchide, Okjeo, Kashi), Saint-Martin → note de tutelle libre (`amnord/data/d7_mod_b.js`, champ 9),
  Protectorat des Régions de l'Ouest → fin 439 (`antiquite/prep.py`). Fiche Mapungubwe alignée sur le lieu (« vers 1075 – vers 1300 »).
  Règle des sources notée dans CLAUDE.md du dépôt. Film : 287 entités, 1683 tracés, test_film 67/67.
- **Audits finaux** : audit par clics réels complet (16 parcours) sans bloc rogné ni erreur ; audit téléphone refait après le déplacement
  du drapeau ; test_images 422 + 211 (1280×720), test_signal 24, 265 cartons téléphone sans image, pauses, fonctions 12/12.
- Publiés : Asie v42, Afrique v51, Europe v11, AmNord v17, AmSud v20, Océanie v16, accueil v17, film v11.
- **Vérification du paquet (01/12, dernière étape)** : `depot-atlas/` assemblé par `tools/paquet_github.py`, `npm install`, les quatre
  constructions : `site/` identique au site d'origine (12 fichiers, `docs/site.md5`). Tests lancés depuis ce dossier : site, fonctions
  12/12, signalement 24, cartons illustrés 422, accueil 71, film 67, audit par clics réels d'une carte (Océanie, téléphone) : tout passe.
  Deux défauts du paquet corrigés à cette occasion : jeux d'essai d'images vidés par l'assemblage ; musique et textures voisines de
  l'accueil absentes (les constructions de l'accueil et du film les copient désormais depuis `refonte/globe` et `antiquite/musique`).
  Non vérifié depuis le dépôt : régénération de la géométrie (scripts `*.mjs`, demande historical-basemaps) et `antiquite/prep.py`
  (demande Cliopatria) ; l'audit complet des huit pages n'a été lancé que dans le dossier d'origine.

## 1er décembre 2026 — mise en place du dépôt GitHub (wallideb/HumanOdyssey, branche dev)
- Archive décompressée à la racine (README remplacé, `LICENSE` GPL-3.0 gardé), `LICENCES.md` déplacé dans `docs/`, archives retirées.
  Décisions de l'utilisateur déposées dans `docs/DECISIONS-2026-12-01.md` (l'emportent sur MIGRATION et A_FAIRE).
- **Étape 1 de MIGRATION vérifiée dans le dépôt** (Node 22, Python 3.13, Linux) : `npm install` (crée `package-lock.json`, versionné
  pour `npm ci`), quatre constructions, `site/` identique à `docs/site.md5` (12/12). Tests : site TOUT PASSE, fonctions 12/12 [OK],
  cartons illustrés 422, accueil 71/71, film 67/67.
- **Signalement** : `ATLAS_SIGNAL` réglé sur les tickets GitHub du dépôt ; nouvelles clés `contact:false` (retire « Votre contact »,
  les tickets étant publics) et `note` (dit qu'un compte GitHub est nécessaire) lues par `moteur/js/m2.js`. `tools/test_signal.js`
  contrôle en plus le lien « Envoyer », l'absence du champ et de la ligne « Contact » : 24 drapeaux, tout passe.
  Pas encore fait : drapeau sur l'accueil et dans le film (DECISIONS, section 4).
- **Publication** : `.github/workflows/pages.yml` (push sur main ou dev : constructions, `test_site.js`, puis copie dans `gh-pages`,
  racine pour main sans toucher à `dev/`, `dev/` pour dev, page d'attente à la racine tant que main n'a rien publié).
  `ATLAS_NOINDEX=1 python3 tools/build_site.py` ajoute `<meta name="robots" content="noindex">` (version dev). Déploiement simulé en
  local sur un dépôt nu (dev, main, dev) : les deux versions coexistent. Réglage Pages → branche `gh-pages` à faire par l'utilisateur
  (API Pages inaccessible depuis la session). Issues activées (vérifié).


## 1er décembre 2026 (suite) — tâches « avant main » sur dev
- **Titre** « Human Odyssey — Atlas des histoires humaines » : `<title>` et titre de l'accueil (sous-titre « Atlas des histoires
  humaines »), bouton du menu, étiquette du film, en-tête des signalements. Téléphone : nom sur deux lignes sous 440 px (sinon le
  bouton de thème sortait de l'écran ; mesuré à 360, 390, 414 px).
- **Polices et bibliothèques en local** (`tools/build_site.py`) : @fontsource (OFL, latin + latin-ext) et d3/topojson depuis
  node_modules (ISC), textes de licence joints ; aucune requête vers Google Fonts ni jsDelivr (contrôlé en bloquant le réseau).
- **Signalement** : fenêtre commune aux huit pages dans le kit (`atlasSignaler`, couleurs prises à l'endroit d'où elle s'ouvre) ;
  drapeau ajouté au carton d'étape de l'accueil et à la barre d'outils du film ; `test_signal.js` : 28 drapeaux.
- **Deux défauts connus corrigés et reproduits avant/après** (version en ligne contre version locale) : « Ce qui change » restait
  affiché si le pointeur était dessus à l'expiration (survol simulé : `:hover` ne répond pas dans Chromium sans affichage) ; infobulle
  de survol pendant un carton (9 positions sur 16 avant, 0 après). Étapes ajoutées à `tools/ux_scenarios.js` (bureau).
- **Test de l'accueil H** (« au retour, l'écran-titre propose les explorations ») : échec intermittent dû à l'environnement de test,
  pas à l'accueil. Dans Chromium sans affichage, le localStorage des pages file:// est parfois perdu entre deux documents (le marqueur
  du test disparaissait et la reprise était re-semée ; 2 retours sur 10 affichaient même « Commencer »). Une première explication
  (écriture différée, attente de 600 ms) était fausse. Corrigé : l'étape est servie en http (`servir()` dans `accueil/tests/outils.js`),
  10 réussites sur 10 en http contre 1 à 2 échecs sur 10 en file://.
- **Menu commun** : pied « Crédits et licences · Mentions légales · Code source ». C'est un `div` : dans les cartes,
  `header.top p{display:none}` (carte.css, téléphone) masque tous les paragraphes du menu, y compris, déjà avant, les intitulés
  « Films » et « Cartes ». Tests des cartes et de l'accueil : comptage des liens limité aux huit pages.
- **Audit Europe bureau** : 84 signalements « texte tronqué » (étiquettes d'ère abrégées) et « recouvert » (repères de frise serrés),
  identiques sans les polices : non liés à ces changements, à revoir lors de la relecture visuelle.
- **Crédits et mentions légales** : pages `credits.html` et `mentions-legales.html` (voir `docs/LICENCES.md`, état au 1er décembre),
  reliées depuis le pied du menu. `LICENSE-TEXTES.md`. Faits vérifiés en ligne : licence de Glottolog, adresse de GitHub, Inc.,
  journalisation des adresses IP par GitHub Pages.
- Réseau de l'environnement : ajout de wallideb.github.io, commons/upload.wikimedia.org, glottolog.org, docs.github.com,
  fr/en.wikipedia.org (accord de l'utilisateur à chaque fois).
- Retours de l'utilisateur sur l'accueil et le film : `docs/A_FAIRE.md`, section 5.

## 2 décembre 2026 — relecture visuelle complète sur la version dev en ligne
Audit par clics réels (`AUDIT_BASE=https://wallideb.github.io/HumanOdyssey/dev/`), 8 pages × bureau et téléphone, planches regardées.
- **Afrique** (45 + 43 étapes) : nombres coupés en fin de ligne (« 3 millions – 50 / 000 ans ») → corrigé partout (`atlasInsecables`).
- **Asie** (41 + 39) : fiche de Jérusalem « Capitale actuelle : Israël » sans la précision « statut contesté » de la fiche du pays →
  la précision de statut (statut, contesté, revendiqué, contrôlé) est désormais reprise dans les bulles de lieux (`gloss_engine.js`).
- **Amérique du Nord** (45 + 43) : grande date de l'introduction rognée et coupée sur trois lignes → plus étroite, équilibrée, masquée
  si elle chevauche le menu ou la recherche ; étiquette d'ère qui passait sous le menu entre 821 et 1180 px → largeur bornée, nom de
  la carte retiré du bouton de menu à ces largeurs ; étiquette d'événement (« 1838 · La Piste des larmes ») sous « Antilles ⤢
  agrandir » → les étiquettes de flèches évitent les encadrés (reproduit en ligne : 2 chevauchements, 0 après).
- **Amérique du Sud** (45 + 43) : étiquette d'ère rognée (même correctif) ; téléphone, « Deux mondes » : repères dessinés sur les
  étiquettes « Nations autochtones / Empires et États coloniaux » → étiquettes au-dessus (z-index 4).
- **Europe, Océanie, accueil, film** : déjà relus avant la remise ; rien de nouveau hors les nombres coupés. Reste non corrigé :
  Océanie, l'étiquette « Hawaï ⤢ agrandir » passe parfois sous la barre de recherche.
- Signalements automatiques restants, non bloquants à l'œil : étiquettes d'ère abrégées et repères serrés de la frise (attendus).
- **Images Wikimedia en conditions réelles : non vérifiables depuis la session.** Le navigateur automatisé reçoit une erreur 429
  « We suspect this request is automated » de Wikimedia (vu en ouvrant l'image comme page), que Chromium bloque ensuite (ORB). Le
  contrôle en vrai doit être fait par l'utilisateur dans son navigateur.
- **Contrôle des licences des 211 images (199 fichiers)** : impossible depuis la session. L'API répond 429 « Too Many Requests » sur
  commons.wikimedia.org (deux essais, à deux minutes d'intervalle) et sur en.wikipedia.org (dépôt partagé) : l'adresse de sortie de
  la session est limitée par Wikimedia. Rien n'est supposé. Outil prêt : `python3 tools/controle_licences.py` (sans dépendance),
  à lancer depuis un ordinateur personnel → `refonte/licences/rapport.csv` (verdicts OK, LICENCE, AUTEUR, NON-LIBRE, ABSENT).
  Licences affichées aujourd'hui : domaine public 139, CC BY-SA 3.0 26, CC BY-SA 4.0 21, CC0 6, autres CC BY/BY-SA 19.
- **Licences des images : contrôle fait** (script lancé par l'utilisateur dans un codespace GitHub, rapport `refonte/licences/rapport.csv`) :
  211 usages, 198 OK ; aucune licence non libre, aucune licence différente de celle affichée, aucun fichier absent. 13 écarts
  « AUTEUR », tous des faux positifs de la comparaison automatique (le crédit affiché est juste ; Commons ajoute « Image taken by… »,
  « Original : … Vector : … », un lien). Trois crédits harmonisés : « Unknown » et « Anonymous » → « Auteur inconnu »,
  « User:Cculber007 » → « Cculber007 ».
- **Film antique (suite, 2 décembre)** : horloge calée sur l'apparition de la phrase qui cite l'année ; symboles guerre / union /
  commerce selon la phrase (phrase précédente qui s'estompe en 4 s), routes entre villes citées, modes de vie des aires
  culturelles (chasse, agriculture, élevage, d'après leur description) affichés ~6 s ; légende ; 34 villes (coordonnées Wikipédia,
  `tools/lieux_film.py`, lancé par l'utilisateur dans un codespace).
- **Films « Avant l'an 1000 » des six cartes** : 45 lieux cités et non placés ajoutés comme repères (`tools/lieux_intros.py` →
  `<données>/d14_intro_lieux.js`, coordonnées Wikipédia ; non placés faute de coordonnées : Cooper's Ferry, Nenumbo ; Nalanda déjà
  placée dans une scène voisine) ; durée maximale d'une scène 60 → 110 s (les longues scènes changeaient avant la fin de la lecture) ;
  Asie, prologue « Avant notre ère » : plus de carte d'États de l'an 1 sous un texte sur l'Indus, les Shang et Ashoka (`vide:true`).
- **Images choisies par l'utilisateur** (page à cases à cocher, choix relus en base) : 24 tournants du film et 13 étapes de l'accueil,
  `antiquite/film_images.json` et `accueil/images.json` (clé = titre de l'étape), crédits mis à jour (248 images).
- **Accueil : 9 étapes ajoutées à la demande de l'utilisateur (15 → 24)** : premiers outils (Lomekwi), feu (Wonderwerk), signes et
  parures (Blombos), rencontres avec Néandertaliens et Dénisoviens, chien, agriculture, bétail (taurin, zébu), chat (Shillourokambos),
  cheval (Botai, Volga–Don). Faits et coordonnées relus sur Wikipédia (articles cités dans chaque étape). Non écrit faute de source lue :
  le rôle du cheval jusqu'à l'automobile. Tests de l'accueil adaptés (NB=24). Images des nouvelles étapes : `tools/images_candidats.py
  --nouveaux`, à lancer dans un codespace.
- **Accueil, suite (3 décembre 2026)** : images des nouvelles étapes ; deux images pour le cheval (Przewalski, coffre de Toutânkhamon),
  affichées côte à côte. Lieux cités placés sur la carte (règle de l'utilisateur) : Don–basse Volga, Gona, pont des Filles-de-Jacob,
  Skhul et Misliya (regroupés avec Qafzeh), Levant, ouest de l'Iran, régions du chien. Étiquettes des lieux placées sans chevauchement
  (`placer()` dans `accueil/page.html`), raccourcies sur téléphone faute de place. Coordonnées de Gona reprises de Wikipédia
  (12,23° N, 39,23° E), non recoupées.
- **Film antique** : lecture intégrale à ×1,5 sans erreur (38 plans dans l'ordre, 24 tournants illustrés). Les 2 « reculs d'horloge »
  relevés sont la fin des retours en arrière des plans 13 et 28 (2 ans, mesure prise juste après la levée de l'indicateur de retour) :
  pas un défaut. Vitesse ×1,5 : seuls film et sous-titres accélèrent, la musique garde sa cadence (contrôle ajouté, 68 vérifications).
- **Séance du 3 décembre 2026 (suite)** :
  - Corrections tirées de Wikipédia dans les films « Avant l'an 1000 » (Hongrois : installation progressive puis franchissement des
    Carpates ; Caral ; Cueva de las Manos ; Tasmanie, fourchette de deux sources ; noms corrigés par `d15_intro_corr.js`).
  - Accueil : vitesse ×1 / ×1,5 / ×0,75, « agrandir » l'image (pause du film, pas de la musique, légende et lien Wikipédia),
    compteur de population estimée (`refonte/ui/population.js` : moyenne PRB, HYDE, McEvedy & Jones), drapeau de signalement non tronqué.
    Plongée vers la région choisie (zoom, fondu au noir, ouverture après environ 1 s de noir ; crochet `atlasPlongee` du kit).
  - Film antique : même compteur ; rouge si croissance < 0,01 %/an (stagnation ou recul) ou > 2 fois la moyenne du film.
  - Films « Avant l'an 1000 » : changement de mode ou clic pendant le film ne casse plus l'interface (`modes.js`) ; cadre pointillé des
    pays sélectionnés retiré ; année ajustée à la place libre (`ybFit`, `m2.js`) ; cadres « agrandir » masqués pendant le film.
    Test de clics au hasard (12 films × bureau/téléphone) : aucun problème.
  - Cartes : fondu des bords réduit de moitié (les pays des extrémités paraissaient flous) ; mode clair : mer bleutée, halo côtier
    bleu soutenu qui s'éclaircit vers le large. Amériques (`evCentre` dans `d0_config.js`) : plus de zoom sur un événement, la carte
    glisse seulement si le lieu sort de la zone libre ; les lieux cités par un événement s'affichent à toute échelle (signature de
    redessin corrigée dans `layers.js`), priorité au lieu du titre (Tenochtitlan).
  - Descriptions d'événements par pays : Afrique 183 textes (11 restent vides, dates à vérifier), Asie 248 (2 vides) ; sources
    Wikipédia lues par deux sous-agents, relues. Dates corrigées : Lan Xang 1353, guerre du Cachemire 1947-1949.
  - Reste : règle flèches / événements en mode Essentiel (question posée à l'utilisateur), refonte « cinéma » des films avant 1000
    (reportée par l'utilisateur).
- **Refonte « cinéma » des films « Avant l'an 1000 » (3 décembre 2026)**, six cartes (`moteur/js/intro_engine.js`, styles en fin de
  `moteur/css/m2.css`) :
  - carton détaché à droite (bas de l'écran sur téléphone) : « Scène i / N · date », titre, texte, repères ; en mode Complet, légende
    des flèches, zones de la carte et sources ; boutons « Continuer » / « Entrer dans l'an 1000 », « Passer le film », signalement ;
  - frise de lecture : scène précédente / suivante, pause, un segment par scène (clic = retour ou saut, aperçu au survol), vitesse
    ×1 / ×1,5 / ×0,75 (mémorisée), compteur ; clavier : flèches, Espace, Échap ; temps écoulé conservé à la pause et au changement
    de vitesse ; la dernière scène s'arrête d'elle-même ;
  - date animée à chaque scène, synchronisée avec le carton, visible aussi sur téléphone (sous l'en-tête) ;
  - caméra : cadrage automatique des flèches, repères (avec la largeur de leurs étiquettes) et zones dans la place laissée libre par
    la date, le carton et la frise ; dézoom sous 1 seulement si les repères l'exigent ;
  - contrôles : 12 lectures au hasard (`cinefuzz.js`, 6 cartes × bureau/téléphone, 60 actions chacune) sans erreur ni désaccord
    carton / frise ; captures de toutes les scènes relues (cadrages corrigés : Europe 4 et 9, Afrique 1, Amérique du Nord 13,
    Océanie 8) ; tests des cartes adaptés (`fonctions.js`).
  - Audit par clics réels (16 parcours, scénario du film mis à jour : `#ifSuiv`, retour par la frise, `#icPasser`) : aucune erreur
    console ni état inattendu. Corrigé ensuite : bords de carte non dessinés pendant un dézoom du film (fond pré-rendu pour la vue
    d'arrivée, `bgPre` dans `main_tail.js` ; `applyT` redessine directement au dézoom) ; segments de frise étroits sur téléphone
    (on glisse le doigt le long de la frise, aperçu, scène ouverte au relâcher) ; réveil de l'interface de l'accueil dans l'audit
    téléphone (`tools/ux_audit.js`). Restent signalés par l'audit, sans défaut réel : « cible trop petite » des segments (voir
    ci-dessus), bruit connu (repères de frise serrés, fenêtres modales, `h1` masqué, avertissement sur une ligne).
- **Revérification des dates corrigées (4 décembre 2026)** : les 20 dates et textes modifiés lors des corrections du 3 décembre ont
  été relus sur les pages Wikipédia elles-mêmes (citations relevées par deux agents). Confirmés : Libye 1956, Kimberley 1871,
  Zanzibar 1840, Swaziland 1903, Saint-Louis 1817, Guinée portugaise 1879, Manifeste de l'indépendance 1944, révolution torodo 1776,
  Tunisie 1846 et 1861, Yémen 1635, Lan Xang 1353, Cachemire 1947-1949, guerre de l'opium 1839, Succession d'Espagne 1701,
  État libre d'Irlande 1922, Anguilla 1834. Corrigé : protectorat russe sur Boukhara daté de 1873 (1868 = défaite et perte de
  Samarkand). Divergence fr/en, tranchée par l'utilisateur (garder 1717) : Panama, rattaché à la Nouvelle-Grenade en 1717 (liste des provinces, fr) ou en 1739
  (en) ; la fiche garde 1717 et cite le rétablissement de 1739.
- `docs/site.md5` régénéré : 40 fichiers de `site/` (hors `.zip`), construction vérifiée déterministe (deux constructions identiques).
- **Films sur téléphone (4 décembre 2026, demande de l'utilisateur : défilement trop lent, pauses trop longues, encart court)** :
  - accueil (`accueil/page.html`) : sur écran étroit, durée d'étape = temps de lecture du texte court (première phrase de 60 signes
    au moins, `COURT`) ; lien « Lire la suite » (met en pause et affiche le texte entier) ; carton caché pendant le vol de la caméra
    puis révélé à l'arrivée (`is-attente`) ; globe plus grand, zoom par étape adapté, étiquettes à 15 px (largeur estimée ajustée) ;
  - film antiquité (`antiquite/src.html`, constante `TEL` au chargement) : durée de plan = temps de lecture (≈ 19 signes/s + 0,6 s
    par phrase), déplacements de 1,6 s ; plus d'arrêt aux tournants : le carton s'affiche en bas, à la place des sous-titres, avec
    la phrase en cours, pendant 4,5 à 7 s, le film continuant (la flèche le ferme) ; durée totale 13 min 39 → 9 min 02 ; légendes
    des foyers d'écriture sur deux lignes quand elles sont trop longues, placées là où elles gênent le moins ; bandeau de chapitre
    réservé aux étiquettes ; noms d'États à 12,5 px au moins ;
  - partout : pastille « En pause / Reprendre » retirée du film antiquité (le bouton de lecture suffit) ; « Continuer » des cartons
    remplacé par une flèche ronde à droite (antiquité) ou sur la ligne « Étape n / N » avec le drapeau (accueil ; pied complet gardé
    à la dernière étape et quand « Recentrer la vue » est proposé). Tests adaptés (`accueil/tests/parcours.js` : mesure après la
    révélation du carton ; `antiquite/tools/test_film.js` : pastille retirée, sous-titres masqués pendant le carton sur téléphone).
  - suite de la relecture des planches : légendes des foyers d'écriture et lieux cités placés là où ils ne recouvrent aucune autre
    étiquette (à droite, à gauche, au-dessus, au-dessous) ; sur téléphone, la scène remonte au-dessus du carton pendant qu'il est
    affiché ; « Lire la suite » avec une zone tactile de 43 px ; double clic sur « Continuer » : le second clic n'ouvre plus l'image
    de l'étape suivante (protection de 600 ms dans `ouvrirVisu`). Tests : film 69/69, accueil 77 lignes bonnes, site et
    signalement « TOUT PASSE » ; audit de l'accueil et du film (bureau, téléphone) : 4 « FIN », signalements connus seulement.
- **Compteur de population de l'accueil (4 décembre 2026, décision de l'utilisateur)** : étiquette « Hominidés (Afrique) » pour les
  étapes chiffrées d'après l'estimation des hominidés d'Afrique (10 000 – 100 000, Wikipédia en « Prehistoric demography »), « Homo
  sapiens » ensuite ; la précision (période, nature de l'estimation, source) s'affiche aussi sur téléphone. Non vérifié : le chiffre
  « ≈ 2 – 8 millions » du dernier maximum glaciaire n'a pas été retrouvé dans les articles relus.
- **Suite mobile (4 décembre 2026)** :
  - accueil : encart de population réduit, précisions repliées derrière un petit triangle (`#popPlus`, ne met pas le film en
    pause) ; téléphone couché (largeur > 1,3 × hauteur, hauteur < 520 px, classe `is-paysage`) : globe à gauche, carton à droite ;
  - film antiquité : le mode téléphone (`TEL`, classe `tel`) couvre aussi le téléphone couché (écran tactile de moins de 500 px de
    haut) : même rythme (9 min 02), carton sans arrêt en haut à droite, sans image, plus large ; aide mise à jour (bouton de
    lecture au lieu de « Reprendre », cartons sans arrêt sur téléphone).
  - Population, sources relues (Wikipédia en « Prehistoric demography », d'après Gautney et Holliday 2015) : au dernier maximum
    glaciaire, Afrique et Eurasie entre 2 998 820 et 8 260 262 personnes, ou 2 120 000 à 2 950 000 selon un autre calcul ;
    « ≈ 2 – 8 millions » = l'enveloppe des deux. Vers 100 000 ans, Homo sapiens majoritaire : plausible (≈ 100 000 – 300 000
    sapiens vers 130 000 ans, Sjödin et al. 2012 ; Néandertaliens : effectif efficace de 3 000 à 12 000, article « Neanderthal »)
    mais aucune source ne l'affirme : non vérifié.
- **Boutons des films (4 décembre 2026, demandes de l'utilisateur)** :
  - films d'introduction des six cartes : le grand bouton « Continuer » devient une flèche ronde dans l'en-tête du carton
    (`.icine-tete`, numéro réduit à « Scène n / N ») ; « Passer le film » quitte le carton pour un bouton fixe « aller à la fin »
    (`#ifFin`, nouvelle icône `fin` du kit) dans la frise, à droite de « Scène suivante » ; à la dernière scène, « Entrer dans
    l'an 1000 » reste en bas du carton ;
  - téléphone (accueil, film antique, intros des cartes) : la lecture ne s'arrête pas aux étapes, la flèche « Continuer » des
    cartons est donc masquée ; on avance avec les boutons du lecteur ;
  - accueil, téléphone : l'astuce de pause (« En pause : glissez ou pincez la planète ») passe en haut, sur une ligne, et ne couvre
    plus le globe.
- **Plan « vue monde » (4 décembre 2026)** : `docs/PLAN-VUE-MONDE.md`, avec les décisions de l'utilisateur : le film antique
  reste à part ; fond = globe du film ; premier jalon = résumé « avant l'an 1000 » d'un continent, choisi depuis la fin du film
  antique ; brouillard réglable ; phrases de liaison acceptées ; données au poids minimal. Travail à faire sur `dev` après la
  publication de `main`. Rien n'est codé.
- **Publication restreinte de `main` (4 décembre 2026, décision de l'utilisateur)** : `main` ne publie que l'accueil et le film
  antique ; `dev` garde tout. Interrupteur unique `publication.json`, lu par `tools/build_site.py` (`ATLAS_CIBLE`, posé par
  `.github/workflows/pages.yml`) et appliqué à `ATLAS_PUBLIEES` du kit (`refonte/ui/atlas-menu.js`) :
  - une page non publiée n'est pas copiée dans `site/` ;
  - ses liens sont grisés et non cliquables, avec « À venir prochainement » : menu de l'atlas, choix des explorations et globe de
    l'accueil (la caméra vole quand même vers la région), fin du film antique ;
  - la pastille « La suite après le film : carte… » n'apparaît plus ;
  - les crédits ne listent que les images des pages publiées.

  `tools/test_site.js` teste les deux versions (en version restreinte : liens grisés, `atlasGo` sans effet). Les cartes seront
  plus tard reprises sous forme de films (plan « vue monde ») ; elles restent dans le dépôt, pour archive et pour une future option
  « cartes seules ».
- **Vérification avant `main` (4 décembre 2026)** :
  - audit par clics réels **sur la version `dev` en ligne** (vraies images Wikimedia, vraie musique), accueil et film, bureau et
    téléphone : 4 lignes « FIN », aucun état inattendu ; planches relues ;
  - un défaut trouvé et corrigé : sur téléphone, à l'étape 11 de l'accueil, l'étiquette « Bacho Kiro » chevauchait la date du
    trajet « ≈ 45 000 ans ». Les dates des trajets réservent maintenant leur place avant le placement des étiquettes des lieux ;
  - reste non vérifié : Safari sur iPhone (seul Chromium est disponible dans la session).
- **Retours iPhone (Chrome) de l'utilisateur, 4 décembre 2026** :
  - film antique, téléphone : un tournant ne masque plus les sous-titres. Le carton du tournant remonte au-dessus d'eux, et seule
    la ligne « tournant » du bas disparaît ;
  - bouton ⏭ « Aller à la fin » dans le lecteur des films :
    - film antique : `#toEnd`, qui mène à l'écran de fin ;
    - accueil : `#bFin`, qui mène au choix des explorations et remplace le bouton texte « Passer le film » ;
  - récit « avant l'an 1000 » des cartes, téléphone : carton court (titre, 3 lignes, lien « Lire la suite » qui ouvre le texte
    entier et met en pause ; cible tactile de 44 px). La durée d'une scène est raccourcie en conséquence. La carte reste visible ;
  - le lieu le plus à l'est d'une scène écrit son nom vers l'intérieur (« Çatalhöyük » sortait de l'écran) ;
  - bords du fond en relief fondus (`tools/relief_fondu.py`, idempotent ; +50 Ko au total pour six cartes) : le bord rectangulaire
    se voyait quand la caméra recule ;
  - audit par clics réels : 16 lignes « FIN ». Restent des alertes anciennes (pastilles de période tronquées, segments de frise
    étroits, outils sous la fiche) ;
  - reste à voir : sur téléphone, la scène 2 de l'Europe recule beaucoup (Grande-Bretagne → Anatolie), et l'on voit le bord des
    données de la carte. Safari n'est pas testé.
- **Retours téléphone, suite (5 décembre 2026)** :
  - accueil, choix des explorations : sur iPhone, la liste ne défilait pas. Le panneau défilant était en `pointer-events:none`, et
    WebKit ne fait pas défiler un tel conteneur. Il commence maintenant sous le globe et reçoit le doigt (Chromium défilait
    déjà ; la correction n'a pas pu être vérifiée sous WebKit) ;
  - **téléphone couché** (essais à 844×390 et 932×430) :
    - film antique : le carton du tournant est à droite ; la date, les sous-titres et la scène passent à sa gauche ; la pastille
      « humains vivants » s'efface le temps du carton ;
    - accueil : un écran bas et tactile (moins de 520 px de haut) compte comme téléphone. Le carton tient entre la barre du haut
      et le lecteur, son texte défile ; les noms de lieux restent à gauche du carton ; la pastille suit la hauteur du titre de
      l'horloge ;
    - récit avant l'an 1000 des cartes : carton court en haut à droite, au-dessus de la frise ; date dans la partie libre ;
  - titres des cartons plus petits sur téléphone : 18 px debout, 17 px couché.
- **Dernière repasse mobile et films (5 décembre 2026)** : audit complet par clics réels (16 lignes « FIN », planches de l'accueil et
  du film relues, bureau et téléphone) et captures en téléphone couché à 667×375, 844×390 et 932×430 :
  - film antique, petit téléphone couché (667×375) : il prenait la mise en page « téléphone debout » (titre coupé, carton du
    tournant invisible) ; il prend maintenant la mise en page couchée ;
  - film antique couché : la date s'efface quand les commandes s'affichent, la barre du haut la recouvrait ;
  - film antique debout : le carton réserve trois lignes de sous-titres au lieu de deux ;
  - accueil couché : le carton s'ajuste à son texte (il restait un grand vide en bas). Les boîtes des étiquettes ont la hauteur
    réelle du texte (15 px sur téléphone), et quand aucune place n'est libre, c'est la moins gênante qui est retenue (« Bacho Kiro »
    chevauchait la date du trajet).
- **Film antique, téléphone (5 décembre 2026, demande de l'utilisateur)** : plus de pastille « La suite après le film : carte… »
  sur téléphone, debout ou couché (place perdue, peu utile) ; elle reste sur ordinateur. Les cartes restent proposées à
  l'écran de fin.
- **Première publication de `main` (5 décembre 2026, demande de l'utilisateur)** : `dev` (1fbcc34) poussé en avance rapide sur
  `main`. La publication a réussi. En ligne, à la racine : accueil (film du peuplement), film antique, crédits et mentions. Les
  six cartes sont absentes de la racine (404), grisées « À venir prochainement » dans les menus et au choix des explorations.
  `dev/` reste complet. Vérifié en ligne : codes de réponse et captures téléphone.
- **Écran noir entre l'accueil et le film antique (5 décembre 2026, retour de l'utilisateur sur `main`)** : chaque page est un
  fichier entier ; passer de l'une à l'autre recharge tout, globe compris. Mesures (téléphone simulé, processeur ÷4) : page de
  659 Ko compressés (2 Mo une fois décompressée, avec les tracés), analyse ≈ 1,1 s, textures ≈ 0,4 s. Avant cela, l'accueil
  jouait une plongée de 2,5 s qui finissait au noir. Corrections :
  - plongée supprimée (code gardé, non branché), départ par le voile court du kit (0,3 s) ;
  - préchargement des pages publiées (`atlasPrefetch`, kit) : au survol ou au toucher d'un lien, au choix des explorations (film
    antique), à l'écran de fin du film (accueil). Vérifié dans Chromium avec les en-têtes de cache de GitHub Pages : la
    navigation est servie depuis le cache (0 octet transféré). Non vérifié sous Safari.
- **Vue monde, premier jalon : l'Europe (5 décembre 2026, demande de l'utilisateur)**, branche `claude/eloquent-wozniak-hfmuhc`,
  plan `docs/PLAN-VUE-MONDE.md` (état des étapes ajouté au plan). Réponse de l'utilisateur à la question ouverte : garder les
  scènes, voir si retravailler le rythme suffit ; ne rien inventer ; respecter l'aspect et la fluidité des films.
  - étape 1 : les 13 scènes « avant l'an 1000 » de la carte d'Europe relues dans la page construite et ramenées en longitude et
    latitude (`monde/outils/extraire.js`), TopoJSON quantifié 127 Ko (41 Ko compressé), contrôle par points sans écart non
    expliqué (`monde/outils/controle.mjs` : 211 923 points, 33 écarts de bord) ;
  - page `monde/europe.html` (source `monde/src.html`, dérivée du moteur du film antique) : choix du continent, vol de la caméra,
    question, résumé sur rail, écran de fin ; brouillard et portée réglable ; aucun texte nouveau (sous-titres = phrases des
    scènes ; horloge = années citées ; caméra = lieux cités ; flèches = flèches des scènes) ;
  - relecture des planches (bureau et téléphone) : chevauchements corrigés (points des lieux, symboles de thème, sous-titres et
    bandeau évités par les étiquettes ; étiquettes des lieux cités placées avant celles des entités), horloge qui restait bloquée
    quand une phrase citait plusieurs années, scène 9 trop dézoomée (califat abbasside écarté du cadrage), libellés « Rome » ou
    « Carthage » doublés, « J.-C. » coupé en fin de ligne ;
  - intégration : page publiée sur `dev` seulement ; fin du film antique : la carte « Europe » mène à la vue monde quand elle est
    publiée ; lien `monde` du kit (11 liens) ; action de publication et crédits complétés ; `docs/site.md5` régénéré (41 fichiers,
    construction déterministe) ; `europe/data/d11_intro.js` : « av. J.-C.. » corrigé ;
  - tests : site (dev et main) TOUT PASSE ; fonctions des cartes 12 [OK] ; film antique 69/69 ; vue monde
    (`monde/outils/captures.js`) bureau 8 min 51 s et téléphone 7 min 3 s sans erreur ; audit par clics du film antique
    (bureau, téléphone) : signalements habituels seulement ;
  - non fait : moteur B, mesure de fluidité sur vrai matériel (dans le bac à sable, rendu logiciel : même rythme que le film
    antique), Safari.
- **Optimisation du socle et des films (6 décembre 2026, plan validé par l'utilisateur, volets 1 et 2)** :
  - dépôt : `refonte/audit.old` retiré de l'index (git passe de 421 à 365 Mo) ; outils et tests morts supprimés ;
  - `tools/build_site.py` : cible inconnue refusée, échec si une ressource externe reste ; kit, `terre.js` et texture 2048 sortis
    dans `site/assets/` (`?v=` empreinte) : accueil 412 → 71 Ko compressés, film 635 → 302 Ko ; l'action de publication lance
    `test_site`, le parcours de l'accueil et le test du film ;
  - kit : une seule règle téléphone (`atlasTel`, 899 px ou petit écran tactile couché) pour l'accueil et le film, plein écran
    (`atlasPleinEcran`), vitesses (`ATLAS_VITESSES`), clé `son` commune ; les cartes gardent 820 px jusqu'au nettoyage de leur CSS ;
  - film et accueil, image par image : interpolations, état, tracés et `Path2D` mémorisés, plus de lecture de taille après écriture
    (`ResizeObserver`), SVG réécrit seulement s'il change, rotation automatique à 30 images/s ; code mort retiré (plongée, bouton
    « Passer », carton secondaire du film) ;
  - cartes : drapeaux identiques intégrés une fois (Amérique du Nord −82 Ko), convertis en `blob:` au démarrage ; fond de carte
    redessiné seulement s'il ne couvre plus la vue ; notes d'introduction affichées sur les cinq cartes (seule l'Asie les montrait) ;
  - pages d'essai avec les vraies polices : trois défauts révélés et corrigés (horloge de l'accueil sous le menu à 1280×720, barre
    d'outils du film qui débordait à 390 px, toast « En pause » de l'accueil sur le compteur de population au téléphone) ;
  - règles de conception écrites dans `docs/REGLES-MOTEUR.md`. Restent à unifier dans le noyau commun : musique, gestes,
    étiquettes, compteur de population.
- **Publication de `main` (6 décembre 2026, accord de l'utilisateur)** : `dev` (a503ac7) poussé en avance rapide sur `main`. En ligne
  à la racine : accueil, film antique, crédits, mentions ; cartes absentes (404), grisées dans les menus ; `dev/` complet. Vérifié en
  ligne : codes de réponse, fichiers partagés `assets/?v=`, musique du film gardée en pause, captures iPhone 13 sans erreur.
  Musique de l'accueil au dézoom : continue dans Chromium (non reproduit), non vérifié sur iPhone.
- **Vue monde alignée sur les volets 1 et 2 (6 décembre 2026)** : `dev` fusionné dans la branche de la vue monde ; `monde/src.html`
  resynchronisé avec le film antique optimisé par une fusion à trois (base : film au moment de la copie, a7b5b3f), 14 conflits
  résolus à la main : règle téléphone du kit, plein écran du kit, clé `son`, préchargement de la carte d'Europe à l'écran de fin,
  boîtes du bandeau et du sous-titre mesurées une fois par changement (plus de lecture de taille à chaque image). Fichiers
  partagés : page de la vue monde 805 → 309 Ko. Une ligne de démarrage avait un commentaire qui avalait `setSpeed(1); setPlayUI();`
  (corrigé). Tests : site dev et main TOUT PASSE, film 70/70, accueil 77 lignes, vue monde bureau 8 min 51 s et téléphone
  7 min 3 s sans erreur, planches relues ; audit par clics du film antique : signalements habituels.
- **Moteur unique des films (6 décembre 2026, demande de l'utilisateur : « chaque exploration comme couche de données », priorité
  absolue)** : `antiquite/src.html` supprimé, `monde/src.html` seul moteur ; le film antique et le résumé d'Europe n'apportent que
  leurs données et leurs textes d'écran (`textes.html`, blocs `<!--T:nom-->` remplacés par `textes()` dans les deux `build.py`).
  Oracle de non-régression `monde/outils/oracle.js` (plans calculés, captures à instants fixes) : film antique, même durée
  (819,4 s), années identiques sauf corrections ; captures avant/après à moins de 0,7 % de pixels différents. Corrigés au passage :
  film antique, sous-titres coupés « vers le VIe siècle av. » / « -C. » et années 326 et 220 sautées ; vue monde, années de la
  scène Auguste → Théodose (l'an 0 franchi : signe lu dans « av. J.-C. »), horloge tenue sur l'année citée sans masquer la
  suivante (533, 554), étiquettes sous le sous-titre ou le titre à l'arrêt (redessin après mesure), « av. J.-C. » rejeté seul à
  la ligne (règle ajoutée à `atlasInsecables` du kit et au sous-titre). Tests : cartes 12/12, film 70/70, accueil 77 lignes,
  site dev et main TOUT PASSE, vue monde bureau 8 min 51 s et téléphone 7 min 3 s sans erreur, planches relues ; audit par clics
  du film antique : 24 et 17 signalements, les mêmes que la version en ligne de `dev` avant l'unification.
- **Résumés des six continents et données après l'an 1000 sur le globe (6 décembre 2026, demande de l'utilisateur : « les intros
  films de tous les autres continents… la seule donnée sur laquelle l'ensemble est construit est globe+temps »)** :
  - une seule page `monde/index.html` (six couches, `#continent=`), textes d'écran communs `monde/textes.html` ; données
    extraites et contrôlées pour Afrique, Asie, Amériques et Océanie (0 écart non expliqué ; Océanie : Mercator, antiméridien et
    trous de polygones corrigés dans `extraire.js`) ; dates des scènes lues par `film.mjs` (« il y a … ans », millénaires, siècles) ;
  - relecture des planches des six films : corrigés dans le moteur commun « 13 000 » lu comme l'an 13 et « 500 000 personnes » lu
    comme l'an 500, flèches Fidji – Tonga qui faisaient le tour du globe, sous-titres de six lignes sur téléphone, titre de scène
    caché sous le menu, caméra envoyée en Europe pour la période archaïque d'Amérique du Nord ; film antique identique (oracle) ;
  - après l'an 1000 : `evenements.js` + `fusion.mjs` → 1 094 événements sur le globe (19 racontés par deux cartes, versions
    gardées), liens vérifiés (`liens.json` : même fait, partie de, suite, refus, étapes), 28 visites réunies, 162 étapes sur 237
    rattachées à un événement du globe ;
  - tests : six parcours de captures bureau et téléphone TOUT PASSE sans erreur (Europe 8 min 52 s … Amérique du Sud 14 min 48 s),
    film 70/70, site dev et main TOUT PASSE (accueil et cartes reconstruits : lien du menu vers `monde/index.html`),
    `docs/site.md5` régénéré, construction déterministe, cartes 12/12, accueil 77 lignes. Non relancé : audit par clics
    (`ux_tout.sh`).
- **Exploration libre, étapes 1 à 3 (6 décembre 2026, demande de l'utilisateur : « évalue comment faire pour l'exploration libre…
  le moteur de globe actuel suffit-il ? » puis « commence tout »)** :
  - évaluation : le moteur des films suffit (globe WebGL + calque d3 ; 1,5 ms de projection par image pour le plus gros instantané
    d'Europe) ; moteur B (MapLibre) abandonné ;
  - couches chargées à la demande : moteur enveloppé dans `demarrer(COUCHE)`, une couche par continent (`couches/<carte>.js?v=`),
    page de la vue monde 628 Ko ; film antique inchangé (oracle) ;
  - tous les instantanés des six cartes extraits en lon/lat avec les états année par année, contrôle par points de tous les
    instantanés : 0 écart non expliqué sur les six cartes (2,4 millions de points) ; `coeurs.mjs` partage le globe (une carte par
    point, limites en mer ou sur les limites usuelles des continents), découpe instantané par instantané (découper tout ensemble
    ajoutait les croisements d'un instantané à l'autre : ×2,4 points), couleurs communes par nom affiché, table d'équivalences
    relevée par paires de voisins le long des lignes de partage (dont Russie → URSS de 1922 à 1991) ; carte d'Europe : quatre
    libellés restés en anglais traduits ; frontières par maillage abandonnées (les tracés voisins d'une carte ne partagent pas
    leurs sommets) : contours par État, comme dans le film ;
  - mode libre dans le moteur : frise des années, glisser, molette, pincement, lecture (8 ans par seconde), États des six cartes,
    territoires dominés hachurés à la couleur de la puissance, événements de l'année et des six d'avant, fiche (État ou
    événement) avec lien vers la carte à l'année ; entrée par l'écran de fin des résumés (retour à la même année) ou par l'adresse ;
  - tests : oracle identique pour le film antique et les six résumés, film 70/70, site dev et main TOUT PASSE, mode libre bureau et
    téléphone sans erreur (captures relues), `docs/site.md5` régénéré. Non relancés : audit par clics (`ux_tout.sh`), parcours
    complets de captures des six résumés (moteur des films inchangé selon l'oracle).
- **Exploration libre, étape 4 : visites guidées (6 décembre 2026, même demande)** :
  - les 28 visites de `monde/donnees/monde/visites.json` jouées dans le mode libre (`couches/visites.js`, chargée à l'entrée) :
    vol de la caméra et des années d'une étape à l'autre, panneau d'étape (texte, sources, précédente / suivante, recentrer),
    globe décalé vers la partie visible, repère de l'étape placé avant les étiquettes ; le globe reste libre (glisser, frise) et
    « Retour à la visite » reprend à l'étape ; « Terminer » laisse en exploration libre à la même année ; adresse
    `&visite=<id>&etape=n` ;
  - accueil : section « Visites guidées » du choix des explorations, groupée par continent, affichée seulement si la vue monde est
    publiée (liste compacte injectée par `accueil/build.py`, marqueur `/*VISITES*/`) ;
  - tests : oracle identique (film antique et six résumés), film 70/70, accueil 77 lignes, site dev et main TOUT PASSE, visite et
    mode libre bureau et téléphone sans erreur (captures relues), `docs/site.md5` régénéré ; audit par clics (`ux_tout.sh`) :
    16 « FIN », signalements habituels seulement (accueil : aucun sur le choix des explorations, captures relues) ; lien de
    visite cliqué depuis l'accueil jusqu'au panneau d'étape (bureau, téléphone). Défaut vu sur capture et corrigé : années
    affichées « 1 789 apr. J.-C. » → « 1789 » (`fmtY` / `fmtYear` du moteur des films : pas d'espace des milliers dans une
    année, pas d'ère après l'an 1000 ; oracle identique). Reste à faire par l'utilisateur : fluidité sur un vrai téléphone.
- **Tout sur le globe (6 décembre 2026, demande de l'utilisateur : « je t'avais explicitement demandé de faire exactement comme le
  moteur commun au peuplement / antiquité, et que tout se fasse sur un globe où on peut aller regarder partout ailleurs »)** :
  - constat : les résumés sur le globe n'étaient atteignables que par la fin du film antique ; accueil et menu ouvraient encore les
    anciennes cartes (et leur résumé à plat). Intégration (étape 7 du plan) laissée à tort « à décider » ;
  - une règle dans le kit (`atlasHref`) : quand la vue monde est publiée, les six continents ouvrent le globe partout (accueil,
    menu, liens des films et des cartes) ; année ≥ 1000 demandée → exploration libre à cette année ; anciennes cartes en réserve
    (`carte:<continent>`, lien discret « Ancienne carte … (version précédente) » à la fin des résumés, choix de l'utilisateur) ;
    accueil : « Explorer sur le globe », modes Essentiel / Complet masqués (le globe ne les a pas encore) ; adresse `#libre` lue
    aussi au changement d'adresse ; liens des écrans de texte de la vue monde enfin pourvus d'adresse (clavier) ;
  - résumés : les cinq autres continents dessinés à la même année, sous le continent choisi (scène qui couvre l'année, sinon la
    plus proche à 50 ans près ; tracés dans leur propre cœur, `coeur()` de `coeurs.mjs` injectée telle quelle ; un État déjà montré
    ne l'est pas deux fois) ; couches chargées après la première ; brouillard inchangé (voile visuel) ;
  - accueil : visites thématiques au survol d'un continent du globe (pastille, délai de 450 ms pour l'atteindre), menu circulaire
    (ovale sur téléphone) avec croix au centre, Échap ; au doigt, premier toucher = étiquette et pastille, second = ouverture ;
    rangée de boutons par continent pour le clavier (remplace la longue liste) ;
  - tests mis à jour (adresses attendues = celles du kit) : cartes 12/12, accueil 77, film 70/70, site dev et main TOUT PASSE,
    oracle identique (film antique et six résumés), clics réels des entrées et du menu circulaire (bureau, téléphone), captures
    relues ; `docs/site.md5` régénéré.
  - noté pour plus tard (utilisateur) : frontières des résumés moins précises que celles des cartes (lignes droites).
- Audit par clics complet (16 « FIN », signalements habituels) ; ré-audit accueil et film (`refonte/audit2`) revenu au niveau de référence.
  Textes corrigés après lecture des planches : écran de question « centré sur … », menu « Continents · sur le globe », intitulé et
  chapeau de l'accueil décrivant le globe ; scénario d'audit « vers-carte » aligné sur l'arrivée au globe. Cartes 12/12, accueil 77,
  film 70/70, site main et dev « TOUT PASSE ».

## 7 décembre 2026 — Exploration libre : zones sur le globe, brouillard
- Retour de l'utilisateur sur `dev` : résumés avant l'an 1000 « très bien », exploration libre fluide même sur téléphone, mais
  manquent événements, légendes, calques et images (dans les résumés aussi) ; Russie et Kazakhstan coupés en deux à l'Oural.
  Consigne : « nous ne sommes plus sur les cartes, retravailler directement avec les zones sur le globe » ; le brouillard filtre
  visuellement ce qui apparaît, événements et images compris.
- Cause de la coupure : partage du globe par « cœur » de carte au méridien 60° E ; la carte Europe s'arrête vers 59-62° E au nord de
  50° N et vers 49° E plus au sud, d'où des vides (ouest du khanat kazakh) et des coutures (Russie dessinée par deux cartes).
- `monde/outils/coeurs.mjs` : hors de son cœur, un tracé est gardé là où la carte du lieu ne trace aucun État pendant la même période
  (objets `instantané@carte@instantané`) ; limite Europe-Asie à l'Oural puis à la Volga, en deçà du bord de la carte Europe.
- `monde/src.html` : les morceaux d'un même État n'en font qu'un (`actLibre` : un remplissage, le seul bord extérieur, un nom) ;
  clé des morceaux corrigée (un tracé découpé en plusieurs morceaux n'en dessinait qu'un) ; brouillard dans l'exploration libre
  (`porteeRad`, États, noms, points d'événements), même voile que les résumés ; survol sans mention de carte.
- Vérifié par captures (Oural 1300, 1500, 1750, 1900 ; Méditerranée 1600 ; Panama 1800) ; site `dev` TOUT PASSE.

## 7 décembre 2026 (suite) — Veille, nuages, événements et fiches sur le globe
- Demande : lecture sans mise en veille du téléphone ; brouillard en **nuages** (zone visible dégagée, nuages légers au-delà, qui
  s'écartent à l'arrivée de la caméra) ; événements, tracés et images avec Essentiel / Complet ; fiches au clic ; sous-titres des
  visites ; suivre un pays ; « toutes les fonctionnalités des cartes sur le globe ».
- Kit : `atlasEveil(on)` (Wake Lock, repris au retour sur l'onglet) ; appelé par la lecture des films et de l'accueil.
- `monde/src.html` : nuages (460 bouffées fixes, 4 sprites) à la place du voile ; événements de l'exploration : listes des cartes
  (Essentiel = `x_major.js`), pause sur chaque événement retenu de la zone dégagée, carton avec image Commons et crédit, États
  concernés en doré (`cad`/`ent`), thèmes ; fiches : `monde/outils/fiches.js` lit les données des cartes (ENT/POWERS, DETAIL, LANGS,
  LANGPOLY, x_images) → `monde/donnees/<carte>/fiches.json`, couches `fiches_<carte>.js` et `langues.js` chargées au premier clic ;
  « Suivre » fait d'une chronologie DETAIL une visite ; sous-titres des visites (texte de l'étape, bouton CC) ; réglages
  (portée, Essentiel / Complet, thèmes, langues, légende). Téléphone : carton en bas, la caméra place le lieu au-dessus.
- Défauts trouvés en relisant les captures et corrigés : carton masqué hors du film (règle CSS), panneau de visite collé en haut sur
  téléphone, cases des réglages étirées, aires de langues à plusieurs morceaux ou disparues (anneau vide), étiquette de langue
  au Groenland (anneau schématique qui se recoupe : ancre = moyenne des sommets), commentaire `//` qui avalait du code (2e fois :
  vérifier la fin de ligne après chaque commentaire inséré), frise du téléphone trop pleine en visite.
- Vérifié : site TOUT PASSE, accueil 77 lignes, film 70 contrôles, captures de l'exploration bureau et téléphone relues.
- Demande suivante : « projette sur le globe et non plus par région (résout les cartes aux frontières) ». Cause relevée : chaque
  carte avait été découpée à son cadre (masque des terres de sa région) ; la Russie de la carte Asie s'arrêtait à 180° (Tchoukotka
  absente). `monde/outils/coeurs.mjs` : hors du cadre de sa carte, un État reprend le tracé mondial historical-basemaps de la même
  année (téléchargé une fois dans `monde/.cache/hb/`, non versionné) ; dans le cadre, le tracé de la carte et ses corrections restent
  seuls ; éclats côtiers écartés (surface et compacité). Moteur : un État n'est plus atténué d'après la distance de son centre mais
  d'après celle de sa boîte englobante (`dBoite`) : la Russie vue de l'Alaska disparaissait. Outil `monde/outils/captures.js` : les
  couches `.js` étaient servies avec un mauvais type (refusées par Chromium).

- Visites sur téléphone : le lieu de l'étape est recentré au-dessus du sous-titre. Contrôles avant publication sur dev : six films
  de résumé (`captures.js <carte> tous`, bureau + téléphone, TOUT PASSE, 0 erreur console, planches Asie et Afrique relues), les
  28 visites (0 erreur), `test_site.js` TOUT PASSE, accueil 77 lignes, film antique 70 contrôles, audit par clics 16 « FIN »
  (signaux habituels), planches accueil et film antique relues.

## 7 décembre 2026 (fin) — Résumés reprojetés, parité du globe, images des scènes
- Demande : résumés avant l'an 1000 encore découpés carte par carte ; manquent sur le globe « Deux mondes », la recherche, les
  drapeaux, les étapes du mode Complet dans les films ; scènes des résumés sans images.
- Résumés : `coeurs.mjs` écrit `donnees/<carte>/topo_globe.json` (hors des tracés de la carte, État complété par le tracé mondial de
  même année ; effacement contre les tracés de la carte elle-même et non son masque, qui pour l'Europe couvre l'Afrique du Nord).
- Fiches : drapeaux (`fl`, `fd` dans `fiches.json`, grisés pour un territoire dominé) ; événements mondiaux par indice (`gi`).
- Recherche (loupe) : États, événements et visites ; un État est ouvert à l'année demandée, ou à sa première année s'il n'existe pas.
- « Deux mondes » (Amériques, Afrique, Océanie) : couleurs autochtones / coloniales et compteur de la carte regardée.
- Défaut trouvé : dans `draw()`, la variable de boucle `mode` masquait le mode global ; voile, contour doré, langues et couleurs ne
  s'appliquaient jamais aux États en exploration libre. Renommée.
- « Suivre » en mode Complet : événements de la carte et étapes « Dans le monde », comme le film de pays des cartes.
- Images des scènes : `monde/outils/images_resumes.py` ; le choix automatique par articles donnait des images hors sujet (bonobo,
  vues de villes actuelles) : recherche Commons ciblée par scène (`images_requetes.json`), licence et auteur lus sur la page du
  fichier ; crédits ajoutés à la page de crédits. Image affichée sur bureau, à côté du texte de la scène.
- Images relues sur une planche de vignettes : remplacées quand hors sujet ou trompeuses (copie de tête olmèque à Addis-Abeba, banc
  laotien pour Chan Chan, sculpture moderne à L'Anse aux Meadows, timbre, affiche, passants) ; trois scènes d'Océanie sans image
  (rien de sûr ; restes humains de Mungo écartés) ; crédits illisibles corrigés à la main (Bacho Kiro, Orante de Kyiv, Met, Sûtra
  du diamant), styles des modèles Commons retirés des crédits.
- Contrôles : site TOUT PASSE, accueil 77 lignes, film 70 contrôles, six résumés bureau + téléphone (téléphone 0 erreur ; sur bureau
  les images bloquées comptaient comme erreurs : `captures.js` sert désormais une image d'essai, Océanie revérifiée TOUT PASSE),
  28 visites (seul écart : espace insécable de « 40 000 », affichage voulu), audit par clics 16 « FIN » (film 24/17, niveau de
  référence), planches de l'accueil relues.

## 7 décembre 2026 (soir) — Retours sur dev : netteté, fondu au noir, nuages, visites
- Demande (essai de dev, version 706d9c8) : globe très pixelisé en visite et après choix d'un continent ; fondu au noir en entrant
  dans un continent alors que tout est sur le même globe ; nuages pixelisés ; en visite thématique, les événements arrêtent la
  lecture ; frise peu détaillée, avec le choix d'une version simple ou d'une version où les événements apparaissent.
- Netteté : la texture la plus fine (8192, 23 px par degré) ne suffit plus au-delà d'un zoom ≈ 2 sur écran Retina. Tuiles de détail
  `refonte/globe/detail/` (288 tuiles de 15°, 1024 px, 68 px par degré, 25 Mo) tirées de Natural Earth II 1:10 m
  (`NE2_HR_LC_SR_W.tif`, domaine public ; naciscdn.org refusé par le mandataire, copie S3 de Natural Earth utilisée) par
  `refonte/globe/outils/tuiles.py`, même étalonnage que la base (moyennes identiques à 0,2 niveau près). `terre.js`, option
  `detail` : fenêtre de 4 × 4 tuiles (3 × 3 ou 2 × 2 sur téléphone) autour du centre de l'écran, chargée seulement quand l'écran
  demande plus de 1,15 × la résolution de la texture active, bords fondus ; captures avec et sans détail comparées (relief des
  Alpes net, pas de couture ni d'écart de teinte). Vue monde et film antique ; copie dans `site/assets/terre_detail/`.
- Passage d'une page à globe à l'autre (continent, accueil → globe) : la page quittée photographie son globe (`atlasCliche` du kit,
  seuls les canvas d'au moins la moitié de l'écran), la suivante l'affiche dès sa tête (`tools/build_site.py`, script `PHOTO`) et
  reprend la caméra, puis s'efface quand son globe est dessiné : plus de voile noir. Défaut trouvé : photo noire de l'accueil (le
  repli canvas 2D dessine dans un canvas voisin).
- Nuages : motifs dessinés à 512 px et lissage de haute qualité.
- Visites : Lecture enchaîne les étapes (durée selon la longueur du texte), sans pause d'événement ; frise resserrée sur les années
  de la visite, un trait par événement (doré : majeur) et un losange par étape ; case des réglages pour la frise simple.
- Revue Impeccable (deux évaluations isolées par page : revue de design sur captures, détecteur + mesures) de l'accueil et du moteur
  des films. Corrigé : accueil (Tab enfermé dans le menu des visites, + − 0 dans le choix des explorations, dates insécables, masque
  de défilement, nom de l'atlas sur une ligne et bouton Film en icône au téléphone, pastille du préambule, cibles et libellés du
  compteur) ; films (sur-titre « Visite guidée », libellés des commandes selon le mode, bornes de la frise en exploration, message
  de visite introuvable, frise du résumé numérotée, légende des entités, bandeau d'acte sans sur-titre en double, « ? » insécable,
  note fausse de l'écran de choix, aide de la recherche vide, cases à cocher dorées, préchargement de la texture en `fetch`, sources
  « Wikipédia (anglais) »). Propositions et questions : `docs/A_FAIRE.md` § 3.

## 7 décembre 2026 (nuit) — Propositions de la revue Impeccable réalisées
- Décisions de l'utilisateur : accroche de l'accueil « Des premiers outils de pierre au monde actuel » ; fin du film : avertissement
  en une ligne + lien « En savoir plus » vers l'avertissement complet de l'accueil ; « Ancienne carte (Nom) » en petit au pied du
  menu des résumés, retiré de l'écran de fin ; réaliser les quatre groupes de propositions avant le passage sur dev.
- Envie d'explorer : bouton « Visites guidées » sur l'écran-question et l'écran de fin (liste filtrée, continent courant en tête),
  amorce affichée une fois à l'entrée en exploration libre, noms de continents visibles au repos sur l'accueil, aperçu de la visite
  survolée dans le menu circulaire (écrans ≥ 1100 px), « N visites guidées » sur les cartes de continent, légende permanente en
  exploration sur grand écran, premier « Suivre » mis en avant.
- Téléphone : carton à vignette 84 × 84 limité à 40 % de la hauteur, traits d'événements retirés de la frise (peigne), sous-titres
  de visite à 14 px, toucher en lecture = pause, icône de visite dans le panneau.
- Espaces morts et lisibilité : sur-titre limité à la place libre entre menu et outils (`--eraw`), étiquettes qui évitent le
  sous-titre, réponses de la recherche en colonne, bandeau d'acte sans ère en double, fiche latérale ajustée à son contenu sur grand
  écran (plus de vide sous les boutons), pastille « Événement » de la légende alignée.
- Fluidité : l'écran-titre des films n'apparaît qu'une fois rempli (`data-mode="charge"` jusqu'à la fin de l'initialisation) ;
  décalage de mise en page du film antique sur bureau 0,106 → 0,001. Vérifié sans suite : la texture n'est téléchargée qu'une fois
  (le second accès vient du cache) ; la tâche longue du démarrage (≈ 0,4 s) est le rendu WebGL logiciel du navigateur de test.
- Relecture des planches de l'audit : sur l'accueil, en « Choisir une exploration », les noms de continents au repos débordaient
  (coupés par le bord, sous le panneau de droite, sous la barre du menu au téléphone) : un nom n'est plus écrit que s'il tient en
  entier dans la place libre.
- Contrôles : site TOUT PASSE, accueil 77 lignes, film 70 contrôles, cartes 12 [OK], 28 visites bureau + téléphone, captures Europe
  TOUT PASSE, audit par clics 16 « FIN » (alertes du bilan sur les anciennes cartes seulement, inchangées) ; planches de l'accueil,
  du film antique et de la vue monde (Europe, téléphone) relues.
- Passage sur dev avec l'accord de l'utilisateur (52dea7b). Puis, à sa demande : le préambule annonce « un court film, « Le
  peuplement de la Terre » » au lieu d'« une courte introduction en Afrique » ; suffixe « (région) » retiré des six étiquettes de
  l'accueil (« Thatta (région) », capitale connue par sa seule région en Asie, est un autre usage et reste).
- Publication sur main (décision de l'utilisateur, 7 décembre) : accueil, film antique et vue monde ; les six anciennes cartes
  complètes restent inaccessibles (`publication.json`). Le kit distingue désormais le continent (s'ouvre sur le globe, publié avec la
  vue monde) de l'ancienne carte `carte:<k>` (publiée seulement si la carte l'est) ; le lien « Ancienne carte » du menu et le bouton
  « Sur la carte de …, en AAAA » des fiches disparaissent quand la carte n'est pas publiée. Défaut corrigé au passage : ce bouton
  visait le continent et renvoyait donc au globe lui-même au lieu de l'ancienne carte. `tools/test_site.js` adapté (main : continent
  → globe, `carte:asie` sans effet). Contrôles : site TOUT PASSE en version main et dev, accueil 77 lignes, film 70.

## 7 décembre 2026 (soir, suite) — Nuages, zone dégagée, caméra pendant les films, accueil dans le menu, images près du lieu
- Retours de l'utilisateur : nuages répétitifs et tous identiques ; couronne de nuages qui grandit au dézoom alors qu'elle est en
  kilomètres ; question « à quoi bon bouger pendant un film s'il s'arrête ? » ; pas de bouton Accueil dans le menu ; dans les
  résumés, la caméra doit pouvoir aller sur les autres continents ; images mal placées sur grand écran.
- Nuages (`monde/src.html`) : 160 amas tirés au hasard (2 à 9 bouffées étirées, tailles, orientations, opacités variées) au lieu de
  460 bouffées sur une grille régulière ; 10 motifs en bruit fractal (5 octaves, enveloppe de 3 à 7 lobes, nuls au bord du cadre),
  faits au premier besoin ; chaque bouffée est posée à plat sur le globe (repère est-nord local projeté : taille en kilomètres,
  raccourcie vers le bord de la Terre, elle tourne avec elle).
- Zone dégagée : son rayon suit le cadre voulu par le film (zoom du plan) ou par le vol de l'exploration (`LIB.zc`), jamais le zoom
  de l'utilisateur (`porteeRad` lit `st.zc`) : au dézoom, la couronne garde sa taille en kilomètres.
- Caméra pendant les films (réponse à la question, recommandation appliquée) : glisser, pincer ou zoomer ne met plus en pause ; le
  film continue (année, sous-titres, tracés des six continents sur le même globe) et la caméra reste où on l'a laissée (`det`)
  jusqu'à la scène suivante ou au bouton « Revenir au film » (bas gauche ; sous l'horloge au téléphone), puis revient en glissant.
  Toucher sans glisser au téléphone met toujours en pause. Même règle pour le film antique.
- Résumés : l'image de scène n'apparaît qu'une fois la caméra arrivée, et pas quand l'utilisateur regarde ailleurs.
- Voisins des résumés : parmi les scènes d'un autre continent qui couvrent l'année, celle dont le milieu est le plus proche (avant :
  la plus récente à commencer ; en 376, l'Asie montrait la scène 301–600, aux tracés des années 600 : Sui, Türk, Harsha).
- Images et cartons sur grand écran (`placerPres`) : posés près du lieu montré (centre de la caméra du film, lieu de l'événement en
  exploration), à la place qui cache le moins de ce qui est dessiné (occupation du calque réduit au 1/16, étiquettes), jamais sur
  les commandes ; les étiquettes évitent ensuite leur boîte. Téléphone et écran étroit : place fixe inchangée.
- Kit (`refonte/ui/atlas-menu.js`) : entrée « Accueil » en tête du menu, vers l'écran de choix de l'accueil (`#explorer` : film
  d'ouverture, film antique, continents).
- Tests adaptés : `antiquite/tools/test_film.js` (dézoom et glisser : le film continue ; « Revenir au film »),
  `accueil/tests/parcours.js` (entrée Accueil du menu)., `refonte/tests/fonctions.js` (entrée Accueil vérifiée à part).
- Contrôles : site TOUT PASSE ; accueil 78 lignes ; film 70/0 ; cartes 12 [OK] ; visites TOUT PASSE ; captures Europe bureau et
  téléphone TOUT PASSE (planches relues) ; audit par clics 16 FIN, alertes du même type qu'aux audits précédents (anciennes cartes :
  menu sur les commandes, textes tronqués de la recherche ; accueil et film : fenêtres ouvertes par-dessus le contenu, attendu).
  Asie en 376 et 395 vue depuis l'Europe : scène 220–589 (Jin orientaux), plus de Sui ni de Türk.
- Changer de résumé en cours de route (demande de l'utilisateur) : pendant un résumé, un clic sur un État d'un autre continent ouvre
  sa fiche (corrigée : scène et source de ce continent, au lieu de « Cliopatria ») avec « Passer au résumé d'Asie, en 395 apr. J.-C. » ;
  le bouton recharge la page sur `#continent=<k>&annee=<a>&lecture` (photo du globe, sans fondu au noir) et le résumé de ce continent
  reprend en lecture à cette année (bornée aux scènes du continent). Contrôle ajouté à `tools/test_site.js` (TOUT PASSE).
- « Une période, plusieurs continents » (demande de l'utilisateur ; choix : avant et après l'an 1000, bouton dans la barre d'outils) :
  fenêtre `#tourDlg` (début, fin, continents dans l'ordre où on les coche). Étapes `TOURP` : avant 1000, le résumé de chaque continent
  de l'année de début jusqu'à l'année de fin (ou la fin du résumé) ; après 1000, l'exploration libre, caméra sur chaque continent, de
  l'année de début à l'année de fin (pauses sur les événements comme d'habitude). Un résumé d'un autre continent recharge la page
  (`#continent=<k>&tour=<c>_<début>_<fin>_<r|l>.…`) ; l'exploration libre reste dans la page. Un message sous l'horloge annonce chaque
  étape et la suivante ; déplacer la frise met fin au parcours. Au passage : les messages (`akToast`) passent sous l'horloge, plus
  jamais sur les sous-titres ; le sous-titre d'un résumé ne reste plus affiché en exploration libre ; `ecran()` ne projette plus avant
  le premier dessin. Contrôle ajouté à `tools/test_site.js`.

## 8 décembre 2026 — enchaînement automatique, parcours par période corrigé, audit du globe
- « Enchaîner » (demande de l'utilisateur) : en exploration libre, chaque carton reste affiché le temps de le lire (5 à 16 s selon la
  longueur, barre de progression), puis la lecture reprend seule ; en visite guidée, les étapes s'enchaînent de même. Bouton
  « Enchaîner » dans la barre de lecture (bureau) et dans le panneau de visite, case dans les Réglages (seul accès sur téléphone, où
  la barre est pleine). Choix gardé d'une visite à l'autre (`monde.auto`), désactivé par défaut.
- « Une période, plusieurs continents » après l'an 1000 (défaut signalé : monde entier visible, événements du monde entier, parcours
  impossible à finir) : seuls les événements du continent de l'étape s'affichent et arrêtent la lecture (`horsTour`, région `coeur`),
  les États des autres continents sont estompés, le zoom est au moins celui du continent, la liste des événements déjà vus est remise
  à zéro à chaque étape.
- « Événements manquants en changeant de continent » : non reproduit (chaque continent a sur le globe autant d'événements que sa carte :
  Europe 256, Asie 162, Afrique 148, Amérique du Nord 254, Amérique du Sud 144, Océanie 149). Causes possibles : liste des événements
  déjà vus conservée d'une étape à l'autre (corrigé), repères affichés six ans seulement après l'événement, mode Essentiel.
- Téléphone : carton masqué sous une fiche ouverte ; bouton « Enchaîner » de la visite en icône seule (les autres boutons gardent
  leur taille).
- Audit par clics : le globe (`monde/index.html`) entre dans `tools/ux_tout.sh` (scénario `globe` de `tools/ux_scenarios.js` :
  résumé, réglages, période, exploration libre enchaînée, fiche, recherche, visite enchaînée, période après 1000, menu) ; 18 parcours.
- Bouton « Enchaîner » : un seul à l'écran (celui de la barre est masqué tant que le panneau de visite est ouvert).
- Contrôles : site TOUT PASSE ; film 70/0 ; audit par clics 18 FIN (globe bureau 6 alertes, téléphone 15 : fenêtres et panneaux
  ouverts par-dessus la barre, attendu ; anciennes cartes : mêmes alertes qu'aux audits précédents), planches du globe relues.
- Fluidité (conteneur sans carte graphique : le globe passe par son rendu de secours par pixel, `passe` de `terre.js`, choisi
  exprès quand WebGL est émulé) : exploration libre et parcours par période ≈ 50–58 images/s caméra immobile ; résumé, caméra
  toujours en mouvement, ≈ 12–14 images/s, dont ≈ 23 ms par image pour le globe de secours et ≈ 18 ms pour les tracés (mesures
  sous profileur). Le chemin WebGL d'un vrai appareil n'est pas mesurable ici.

## 10 décembre 2026 — audit du site entier (sécurité, performances, code), textes d'écran, guide de première visite
- Sécurité (aucune faille grave trouvée) : CSP par empreintes des scripts intégrés (`tools/build_site.py`, images Commons via
  `*.wikimedia.org`), action de publication sans jeton persistant ni scripts npm tiers (`--ignore-scripts`), branche passée par
  variable d'environnement, clés lues dans l'adresse vérifiées par `Object.hasOwn` (`monde/build.py`, `moteur/js/ux.js`).
- Code : verrou de veille sans double demande, écouteurs de préchargement fusionnés, piège du focus dans la fenêtre de signalement,
  nouvel essai possible si les fiches ne se chargent pas, touche Début en exploration libre, attente bornée de la photo du globe,
  texture de détail libérée au passage au rendu de secours ; fichiers morts retirés (`moteur/js/atlas_links.js`,
  `refonte/globe/cotes_50m.js`). Contrôle de syntaxe de chaque script intégré ajouté au build.
- Performances (mesures dans le conteneur) : variable `--p` de la frise écrite seulement quand elle change (−22 à −35 % de temps de
  tâche pendant la lecture du film) ; `TOPO` du film et données d'exploration en `JSON.parse` (lecture 40 à 60 % plus rapide) ;
  pas de tuiles de détail avant l'étalonnage du globe (1 à 2 Mo évités sans vraie carte graphique). Non faits (changent le rendu
  ou la structure) : retirer la texture 8192, cache des tracés en exploration libre, nuages fabriqués en plusieurs fois.
- Textes d'écran (Impeccable clarify) : aide devenue fausse (« le film se met en pause » → la lecture continue, « Revenir au film »),
  « Revenir au résumé », « Scène précédente / suivante » dans les résumés, « Le globe · <continent> » au lieu de « Vue monde »,
  « Explorer de l'an 1000 à nos jours » partout, question d'entrée raccourcie, contexte de signalement lisible, fin du film antique.
- Affichage : barre d'outils de l'exploration libre resserrée sur téléphone étroit (l'icône drapeau sortait de l'écran).
- Guide de première visite sous-titré (accueil 5 étapes, globe 5, film 4), prêt pour des voix (`voix` par étape).
  Il se retire au premier clic ailleurs (l'audit le montrait par-dessus « Aide », « À propos » et le préambule).
- Affichage (relecture des planches) : messages du kit (`akToast`) limités à la moitié de l'écran par `left:50%` (7 lignes sur
  téléphone) : `width:max-content` ; fondu du haut de « Choisir une exploration » qui estompait le titre et masquait le sur-titre
  sur téléphone.
- Contrôles : site TOUT PASSE ; film 70/0 ; accueil 78 ; six cartes 12 [OK] ; signalement 28 drapeaux ; images 422 cartons ;
  audit par clics 18 FIN, puis accueil, film et globe relancés après les derniers correctifs ; planches relues.
- Décisions de l'utilisateur sur les performances restantes : texture 8192 gardée ; tracés de l'exploration libre gardés en `Path2D`
  tant que la caméra ne bouge pas (accepté « si cela ne coûte rien en ressources » : mémoire bornée à deux fois les États affichés,
  vidée à chaque mouvement ; `digits(null)` pour un rendu identique au pixel près, vérifié par comparaison de captures) ; motifs de
  nuages fabriqués un par un aux temps morts (accepté « si rendu identique » : mêmes graines, captures identiques). Mesure en
  exploration libre, 6 s de lecture : ≈ 35–44 → 45–48 images/s, calcul 650–870 → 405–500 ms.
- Source Wikibooks vérifiée en ligne (accord de l'utilisateur) : le miroir `wikipedia.jakami.de` répond « Page not found » (404) ;
  l'original `de.wikibooks.org/wiki/Geschichte_Europas/_Überblick` existe (plan chronologique en anglais : guerre civile anglaise
  1642-1649, succession d'Autriche 1740-1748, révolution industrielle britannique 1750, guerre d'Espagne 1936-1939). Lien et nom
  de la source remplacés par l'original (4 événements, `europe/`, `monde/donnees/`). La date de 1760 retenue pour la révolution
  industrielle reste celle de Wikipédia (règle des sources).
- « Enchaîner » coché par défaut sur téléphone (décision de l'utilisateur) tant que le visiteur n'a rien choisi ; décoché, le
  choix est gardé (`monde.auto` = 0).
- **Double carte au zoom (retour de l'utilisateur, Europe et Asie)** : entre les zooms 2,25 et 2,8, le passage du globe à la carte
  plane (décision « globe 3D avec zoom qui aplatit en carte ») était un fondu enchaîné : globe et carte plane dessinés l'un sur
  l'autre en transparence, décalés, d'où une deuxième carte « aplanie » et un effet de trouble. Remplacé par une vraie déformation :
  une seule image, chaque point glisse de sa place sur le globe à sa place sur la carte (x = (1-t)·cosφ·sinλ + t·λ,
  y = (1-t)·sinφ + t·φ, coupée là où le dessin se replierait). Fond : shader de `refonte/globe/terre.js` (inverse par dichotomie)
  et rendu de secours sans WebGL (`morphInv`, écart à l'écran < 0,01 px vérifié) ; tracés, noms, nuages : projection d3
  `projDe` de `monde/src.html`. Captures du passage relues (bureau, téléphone, sans WebGL).
- **Guide de l'accueil (retour de l'utilisateur)** : les étapes 2 et 3 citaient « Commencer » et « Passer le film » même quand les
  boutons disaient « Choisir une exploration » / « Revoir le film » (film déjà vu) ou « Reprendre à l'étape N » / « Depuis le
  début » (film interrompu) ; pas un effet de cache. Un texte d'étape peut maintenant être une fonction du libellé affiché par sa
  cible (`atlasGuide`, `ATLAS_GUIDES`) : les trois états vérifiés, bureau et téléphone, y compris en rouvrant le guide.
- **Exploration libre : nuages = données non affichées (retour de l'utilisateur, 10 décembre 2026)** : sur certains continents
  (Afrique) aucun nuage, tous les événements du monde affichés, site lent, rayon des nuages sans effet. La portée en exploration
  libre est maintenant le réglage seul (le zoom l'emportait) ; au-delà de la zone dégagée (fondu sur 30 %), ni tracé, ni nom, ni clic,
  ni événement, ni repère de frise (`enZone`). Les couches de continent se chargent de proche en proche : centre de la vue et deux
  une couronne au bord (16 directions) → `coeur()` → `chargerExplo` (au départ : événements et continent choisi ; la recherche charge
  tout). Résumés : mêmes règles, un État voisin n'est cliquable que dans la zone dégagée (`tools/test_site.js` clique Rouran).
- **« Suivre ce pays » (Islande)** : la lecture n'était pas figée, mais chaque étape tient 6 à 24 s sans rien qui bouge ; barre de
  temps de lecture de l'étape (`#visBar`) dans le panneau de visite.
- **Optimisation WebGL et affichage** (sources : emscripten, « Optimizing WebGL », emscripten.org/docs/optimizing/Optimizing-WebGL.html ;
  MDN, « WebGL best practices ») : globe non redessiné quand la caméra ne bouge pas ; contexte `alpha:true` ; texture de détail
  allouée une fois (plus de réallocation à chaque déplacement, `texSubImage2D`), mipmaps regroupés, arrivée d'une tuile = une image
  au prochain `requestAnimationFrame` ; nuages sur un calque à part (`#nuages`) redessiné seulement quand la vue change.
  Calques de `monde/src.html`, de bas en haut : `#terre`, `#cv` (tracés, points d'événements), `#nuages`, `#noms` (noms, lieux,
  noms d'événements) : un nom n'est plus coupé par un nuage ; un nom d'État évite les points d'événements (décalé d'une ligne).
  Mesures sans GPU (Chromium sans tête) : glisser 3,7 s → 2,0 s de JS (rendu de secours), 2,6 s → 1,0 s (WebGL logiciel) ;
  lecture immobile : 14 → 0 redessins du globe en 4 s.
- **Mentions légales** : section « Responsabilité » (contenus fondés sur des informations en libre accès, non-responsabilité pour
  les affirmations établies sans vérification, rappel du drapeau de signalement).
- **Publication (10 décembre 2026)** : une file par branche (`pages-<branche>` dans `.github/workflows/pages.yml`) ; deux poussées
  simultanées sur dev et main ne s'annulent plus. Les deux écrivent sur gh-pages à des endroits distincts : une poussée refusée est
  refaite sur une copie fraîche (3 essais).
- **Exploration libre : vague autour d'un événement qui apparaît** (demande de l'utilisateur, sans son) : trois cercles dorés qui
  s'élargissent et s'effacent (≈ 3 s), comme les foyers d'écriture du film antique ; rien si le système demande moins d'animations.
- **Écran noir entre deux pages à globe** (fin du film antique → continent ; retour de l'utilisateur) : avec WebGL, la photo
  transmise à la page suivante était noire, parce que le globe n'était pas redessiné avant la photo (caméra immobile) et qu'un
  canevas WebGL ne se lit que juste après son dessin. `atlasPhoto` (moteur des films, accueil) force le dessin (`terre.render._k=null`).
  Vérifié avec WebGL forcé (`?gl=force`) : centre de la photo noir avant, couleur de la Terre après.
- **Résumé → exploration libre, sans carte vide puis pleine** (question de l'utilisateur sur l'Afrique, 10 décembre 2026) :
  - zone dégagée de départ : celle qui couvre toutes les entités de la dernière scène du résumé vues du centre de la caméra, au moins
    celle de la dernière image (`libre()` de `monde/src.html`, curseur porté à 6 000 km au plus) ; non mémorisée, le curseur la réduit ;
  - entités de la fin du résumé que les cartes ne tracent pas (aires de peuples, Madagascar, Nouvelle-Zélande…) : gardées sous les
    cartes et effacées de 1000 à 1040 (`fondu()`), sans fiche ni clic ; une entité dont le point d'ancrage tombe dans un tracé des
    cartes, ou de même nom, n'est pas redessinée ; leurs noms passent après ceux des cartes ;
  - noms harmonisés entre résumés et cartes (une entité, un nom) : résumés (`brut.json` et `film.json`, champ du nom seulement) :
    Fatimides, Mapungubwe, Hadramaout, Peuples ouraliens de la taïga, Bulgarie de la Volga, Sâmes, Prussiens (Baltes), Empire byzantin,
    Judicats de Sardaigne, Hongrie, Lombards du Sud, Royaumes gaéliques d'Irlande, Duché de Souabe (Empire), Chimor, Wari, Tiwanaku ;
    cartes (`ALIAS` de `monde/outils/coeurs.mjs`, bornés au nom juste à la date) : Empire du Ghana (→ 1600), Royaumes du Manden,
    Empire byzantin (→ 1454), Sâmes, Tangoutes (Xia) (→ 1038), Đại Cồ Việt (→ 1054), Mataram (Medang) (→ 1019), Califat de Cordoue
    (→ 1031), Premier Empire bulgare (→ 1018), État libre islandais (→ 1262), Royaumes géorgiens (→ 1008), Royaume de France (→ 1792).
  Contrôle : transition sur les six continents (zone 3 900 à 6 000 km, fondu 1 → 0,32 en 1025), paires résumé ↔ carte relues ;
  test_site, test_film 70/0, accueil 78 lignes, signalement ; audit du globe 8 et 10 signalements (inchangés), planches relues.
- **Finition des pages publiées (« polish », 11 décembre 2026)** : accueil, film antique, globe, crédits, mentions légales.
  - sur-titres qui répétaient le nom de la page déjà donné par le menu retirés (globe ×2, film, crédits, mentions) ; celui de
    l'accueil (« Des premiers outils de pierre au monde actuel ») gardé, il porte l'accroche ; `.ak-label` équilibré (`text-wrap:balance`,
    plus de mot seul en fin de ligne) ;
  - espaces insécables avant `: ; ? ! »` et après `«` dans le texte des pages (pas dans les chaînes du code) : plus de « : » seul en
    début de ligne sur téléphone ;
  - globe, écrans d'accueil et de fin : liens secondaires (Visites guidées, Autre continent, Accueil de l'atlas) sur une ligne à part
    (`.f-cta--sec`), icône posée sur la marge du texte, côte à côte sur téléphone (sinon la bulle du guide les cachait) ;
  - crédits : colonne « Licence » élargie (`min-width:9.5em`, plus de retour à la ligne tous les deux mots).
  Contrôle : captures bureau et téléphone des écrans d'accueil et de fin relues ; test_site, test_film 70/0, accueil 78 lignes, signalement ;
  audit du globe 8 et 10 signalements (inchangés).
- **Retours sur le globe (16 décembre 2026)** :
  - « Continuer » dans les cartons de l'exploration libre sur téléphone : la flèche y était masquée (règle des films) ; toucher le
    carton ne faisait rien, il fallait deux touches sur lecture (pause puis lecture). Flèche réaffichée en exploration libre seulement ;
  - vitesse ×2 ajoutée (`ATLAS_VITESSES` du kit : ×1 → ×1,5 → ×2 → ×0,75), pour les films, l'accueil et le globe ;
  - États à cheval sur deux continents (Turquie, Russie…) : le contour doré de mise en avant traçait la ligne de partage entre leurs
    morceaux. Contour commun (`contour()`, `lignes()` de `monde/src.html`) : les segments qui ont le même État des deux côtés (test à
    0,3°, près des lignes de partage seulement) ne sont plus tracés ; l'ancien masque « pair-impair » laissait un trait fin là où les
    morceaux de deux cartes se chevauchent ou laissent un vide (grilles des cœurs décalées, bords des données) ;
  - exploration libre : seuls les événements du continent regardé (centre de la vue, `regionOf`) arrêtent la lecture ; ceux des autres
    continents dans la zone dégagée restent affichés et cliquables (l'Afrique à 4 700 km s'arrêtait sur l'Europe). Le parcours
    « une période, plusieurs continents » garde sa règle.
  - mode Complet, « il faut cliquer 4 ou 5 fois » (État libre d'Irlande, 1922) : chaque clic marchait, mais le carton suivant de la
    même année s'ouvrait aussitôt, sans transition. Date du carton : « 1922 · 1 sur 4 cette année » ; entrée du carton rejouée.
  - État cité par un carton mais pas encore tracé (Prise d'Aoudaghost, 1054 : les Almoravides n'apparaissent qu'au tracé de 1100,
    les instantanés de historical-basemaps étant espacés d'un siècle à cette époque) : son prochain tracé connu, à moins de 150 ans,
    en pointillés dorés avec « Almoravides (tracé de 1100) » (`esquisse()` de `monde/src.html`, choix de l'utilisateur).
  - Esquisse des Almoravides : pointillés doublés au sud (vers le Mali), dus à une bande étroite d'une autre carte le long du tracé
    principal. `lignes()` : un segment est intérieur s'il a l'État des deux côtés à 0,05° ou à 0,3°, testé près d'une autre pièce
    seulement (boîte + 0,5°), et non plus près des lignes de partage entre continents.
- Guerres et tournants mondiaux (demande de l'utilisateur, 16 décembre 2026) :
  - **États en guerre** (choix « États en rouge + épées ») : `monde/donnees/monde/guerres.json`, 27 conflits majeurs de l'Essentiel,
    belligérants et années d'entrée et de sortie relevés dans Wikipédia en français (article cité dans « source » ; un belligérant sans
    tracé à cette date ou sans date d'entrée dans l'article n'est pas listé). Seconde Guerre mondiale : Pologne, Allemagne, Royaume-Uni,
    France… en 1939, puis chacun à son entrée (URSS 1941, États-Unis 1941…) ; Japon et Chine depuis 1937 (guerre sino-japonaise).
    Clés `carte|id[|nom]` (le nom quand l'identifiant couvre aussi des colonies : « france » de la carte d'Afrique = Algérie, AOF…).
    Sur le globe (`enGuerre`, `guerreR` de `monde/src.html`) : remplissage rouge qui bat, contour rouge, épées croisées au-dessus du
    nom (une paire par État), tant que l'événement est montré (Essentiel/Complet, thèmes) ; légende complétée.
  - **Tournants mondiaux** (`monde/donnees/monde/tournants.json`, liste validée par l'utilisateur) : arrêt de l'exploration libre où
    que l'on regarde, « Tournant mondial » dans la date du carton, trois ondes dorées partent du lieu et font le tour du globe
    (pas d'ondes si mouvement réduit). Passés dans l'Essentiel : Déclaration des droits, Rethondes, krach de 1929, Hiroshima,
    11 septembre, crise de la dette (Grèce), Covid-19, guerre sino-japonaise.
  - Événements ajoutés (sources Wikipédia FR) : « Début de la guerre du Viêt Nam » (1955, carte d'Asie) ; « Faillite de Lehman
    Brothers, crise financière mondiale » (2008, carte d'Amérique du Nord). Données reconstruites : `moteur/build.py`,
    `evenements.js`, `fusion.mjs`, `monde/build.py` (contrôle : tout identifiant de `guerres.json`/`tournants.json` doit exister).
  - Vérifications demandées par l'utilisateur : Vienne 1683, entrée de la Pologne en septembre confirmée par l'article (arrivée de
    Sobieski le 12 septembre) ; Tondibi 1591, le Songhaï finit l'année de la bataille (« vers 1430 – 1591 ») et n'a donc plus de tracé :
    `esquisse()` cherche aussi le dernier tracé quand l'État cité ne revient pas (« Songhaï (tracé de 1590) »), étiquette décalée sous
    le nom qui occupe la place ; téléphone : épées plus petites, jamais deux paires l'une sur l'autre (les plus grands États d'abord).
- Audit par clics complet (18 « FIN ») et planches relues. Corrigé : les visites guidées ouvertes par l'adresse (`&visite=…`,
  menu de l'accueil, recherche) ne démarraient plus depuis le chargement à la demande (d527b86) : `visites.js` n'était plus chargé
  à l'entrée dans l'exploration ; l'esquisse d'un État cité cherche en arrière sur 10 ans seulement (Grunwald montrait
  « Lituanie (tracé de 1300) ») et son étiquette se décale à droite si le carton occupe la place (Tondibi). Ré-audit du globe :
  bureau 10, téléphone 15 signalements (référence audit2 : 8 et 17) ; test_site TOUT PASSE.
- Relecture des planches des six anciennes cartes (139 planches, trois relecteurs) et revue du code récent du globe :
  - cartes : barre du haut qui sortait de l'écran sur téléphone (bouton jour/nuit coupé) : logo seul sous 420 px, comme le globe
    (`moteur/css/m2.css`) ; « Deux mondes » : « peuples d'Océanie » (minuscule en tête seulement, `moteur/js/twoworlds.js`) ;
    résumé Essentiel des fiches : « » » ne termine une phrase qu'après un point (`essSentences`, fiche Bavière coupée net).
  - événements : rien d'oublié (1 115 événements des cartes → 1 096 sur le globe + 19 racontés deux fois ; 276 majeurs tous appariés) ;
    « Attaque de Pearl Harbor » ajoutée à l'Essentiel (entrée des États-Unis dans la guerre, demandée le 16 décembre).
  - globe : esquisse calculée à l'année de l'événement (ouverture depuis la recherche) ; cache des États en guerre par année, mode et
    thèmes (thème masqué pris en compte, plus de recalcul à chaque image) ; redessin qui n'est plus annulé par l'esquisse en mouvement
    réduit ; contours des États en plusieurs pièces gardés tant que la géométrie ne change pas (147 géométries pour 218 contours sur
    1900-2026) ; clés de belligérants corrigées (`asie|russia|URSS`, `europe|byzantium`) et contrôlées par `monde/build.py`
    (clé portée par un tracé, sortie après entrée).
  - non corrigé (cartes en réserve) : sur téléphone, le carton n'est pas recadré au-dessus du lieu (Cahokia caché) ; chevauchements
    d'étiquettes ; jour d'un pixel entre les pièces de deux cartes (visible sous le rouge de l'URSS).

- 22 décembre 2026 : « Attaque de Pearl Harbor » ajoutée aux tournants mondiaux (demande de l'utilisateur ; 20 tournants) : la lecture s'y
  arrête depuis tous les continents (Hawaï relève de l'Océanie), vérifié depuis l'Amérique du Nord (bureau) et l'Europe (téléphone).
- 22 décembre 2026 (revue graphique, performances, textes de la voix ; demande de l'utilisateur) :
  - **Tracés du globe** (`tracer`, `monde/src.html` : film antique, résumés, exploration) : sommets gardés en vecteurs unitaires, une seule
    matrice par image, sommets à moins d'un demi-pixel sautés ; d3 en secours des anneaux autour d'un pôle ou passant aux antipodes.
    Comparé à d3 forme par forme (120 vues, quatre jeux de données) : écart d'au plus un liseré de pixel ; calcul des tracés 4 fois plus
    court. Travail du processeur par image, vue téléphone : film 27 → 9 ms, exploration 6,4 → 2,3 ms (conteneur sans carte graphique).
  - Contours des États en plusieurs pièces et graticule gardés tant que la caméra ne bouge pas ; battement des guerres et de l'esquisse
    limité à 30 images par seconde ; calques moins fins (2 → 1,5 → 1 point par pixel) si 45 images durent plus de 26 ms.
  - **Téléphone** : la barre d'outils sortait de l'écran (résumés à 390 px, globe et film de 421 à 560 px : signalement et crédits hors
    d'atteinte), le bouton son dépassait la frise en exploration libre : tout tient de 360 à 430 px (mesuré). Date du carton plus
    recouverte par la flèche. Textes de 11 px passés à 12 ; « av./apr. J.-C. » plus lisible ; curseur de portée doré.
  - **Tournant mondial d'un autre continent** : la caméra y va (grand écran aussi : il était au bord du globe), puis revient au continent
    regardé quand la lecture reprend, sauf si le visiteur a déplacé le globe. Avant, sur téléphone, on restait sur l'autre continent.
  - **Textes à dire** (`voix/`) : 133 plans réécrits pour l'oreille (38 000 signes contre 61 000 à l'écran), événements, visites et guides
    convertis (chiffres romains, abréviations, unités, parenthèses). `voix.py` contrôle nombres, mots de caméra et signes imprononçables.
  - **Nouvelle-Zélande** (accueil, étape 23), vérifiée sur Wikipédia : arrivée 1250-1300, peuplement principal à partir de 1320-1350 (en) ;
    « entre 1250 et 1350 » (fr). Étiquette 1320-1350 → 1250-1350 ; le texte dit maintenant les deux.
- 22 décembre 2026 (voix, Piper, dev seulement ; demande de l'utilisateur) :
  - `voix/enregistrer.py` : chaque phrase dite à part (instants exacts), niveau égalisé, mp3 48 kbit/s ; noms propres relus en phonétique
    (« Fès » dit « fè », « Goths » à l'anglaise…) et corrigés par `prononciation.py` (seulement pour la voix).
  - Accueil, film antique et six résumés : le son mène l'horloge, la caméra et les années suivent les phrases dites, la musique baisse
    pendant la voix, la carte d'un tournant n'arrête plus le film ; bouton Voix (V). Sans son (coupé, absent, refusé), le film avance seul.
- 22 décembre 2026 (suite) : voix Piper remplacée par **Pocket TTS, « estelle »** (choisie sur extrait par l'utilisateur, contre Supertonic 3
  et Kokoro). Scènes dites d'un seul tenant ; nombres en toutes lettres (en chiffres, le modèle les saute) ; chaque scène réécoutée par un
  modèle de phonèmes, redite si une phrase manque ; `prononciation.py` réduit aux noms que cette voix dit mal, mesurés un par un.
  133 scènes, 33 min 35 s, 14 Mo ; ressemblance de la phrase la plus faible : 0,67 ; contrôle du débit, des silences et des fins de fichier.
  - Film antique, plan « avec Alexandre » : la source (Cliopatria) réduisait l'empire à la Macédoine de 331 à 324 av. J.-C. (carte vide pendant
    la conquête). `antiquite/tools/alexandre.mjs` réunit les tracés du même fichier (conquêtes, dernier tracé perse, partage de 323) ; à
    relancer si `prep.py` l'est. Trajet suivi : l'horloge ne s'attarde plus sur 334, la caméra part avec le récit.
- 23 décembre 2026 : voix Estelle et correction d'Alexandre publiées sur dev (b0b4dad), puis demande de l'utilisateur : tout relire, optimiser, et
  passer du film au **film interactif** (contenus et visites inchangés). Détail du fonctionnement : CLAUDE.md, « Film interactif ».
  - Continents enchaînés sur la même page (`RELAIS`) : le globe vole d'un continent à l'autre, musique et voix continuent, bouton Précédent respecté.
  - Carrefours de fin de scène : autres continents à la même date (61 scènes sur 66 en ont au moins deux), retour au continent quitté ; film
    antique : six fils (Mésopotamie et Perse, Égypte et Afrique, Inde, Chine, monde grec et romain, Amériques) ; le récit n'est jamais
    arrêté, il attend si le pointeur est sur un choix. Exploration : événement majeur d'un autre continent à moins de dix ans. Visites : suite.
  - Mots dorés du sous-titre : la caméra va au lieu cité. Élan du globe et zoom vers le pointeur.
  - Accueil : glisser n'arrête plus le film, la planète se manipule dès l'écran-titre, un point ouvre son image, un trajet survolé dit son étape.
  - Bogues corrigés (relecture par un agent, reproduits puis testés) : photo figée 4 s vers l'accueil et les pages annexes ; menu ouvert effacé
    pendant la lecture ; toucher de réveil qui actionnait un bouton ; reprise et « Déjà visitée » des continents jamais affichées ; Retour du
    navigateur qui quittait le site ; visites en cercle superposées sur petit téléphone (liste) ; continent perdu dans l'adresse d'un résumé ;
    recherche d'un État toujours au zoom maximal ; musique d'iPhone sur la voix (non vérifié sur un vrai appareil).
  - Chargement (processeur ralenti 4 fois) : plus long blocage à l'entrée de l'exploration ≈ 1,4 s → 0,5 s, film antique ≈ 0,97 → 0,78 s ;
    texture de 4,8 Mo chargée seulement au zoom ; nuages du film antique, jamais affichés, plus fabriqués.
  - Tests : `tools/test_interactif.js` (nouveau), `accueil/tests/parcours.js` lançable par parties.
- 24 décembre 2026, retours de l'utilisateur après écoute sur téléphone :
  - **Son sur téléphone** : la voix ne partait qu'après avoir touché aux boutons. Cause : l'élément audio était débloqué quand le doigt se pose, or un
    navigateur mobile ne l'autorise que quand il se lève. `atlasAudio` du kit débloque voix et musique au premier geste, quel qu'il soit ; arrivée sans geste :
    « Touchez l'écran pour entendre la voix ». iPhone (volume non réglable) : musique déjà baissée (`Peuplement-musique-4min-bas.mp3`). Défaut reproduit
    puis corrigé sous des règles simulées (`tools/test_son_mobile.js`) ; pas d'essai sur un vrai téléphone.
  - **Prononciation** : 1 221 graphies (`voix/prononciation.py`), « est » point cardinal distingué du verbe, Huns, Irhoud, Wonderwerk ; un nom qui passe mal est
    redit autrement. Relecture mot par mot par un modèle de phonèmes : elle a retrouvé les erreurs signalées.
  - **Exploration** : événements sur la frise du téléphone (une règle les cachait, même case cochée ; barres par tranche) ; points d'événements écartés, épées
    de guerre à côté des points et des noms ; musique pendant l'exploration ; bulle au survol d'un point (elle provoquait une erreur).
  - **Voix des événements** quel que soit le contexte (carton, point touché, visite, « Suivre un pays » en Complet), des visites, et **liaisons entre
    continents** dans « une période, plusieurs continents » et après un choix de fin de scène. La voix finie, « Enchaîner » reprend.
  - Enregistrement : événements et visites en mode quantifié (1,8 fois plus rapide, même hauteur, timbre à 0,7 dB près), 40 kbit/s.
  - Relecture avant dev : durée de chaque phrase comparée à la longueur de son texte (2 223 phrases) → deux événements vietnamiens où la voix sautait un
    morceau (lettres « Đ », « ế » inconnues du modèle) : graphies ajoutées, sons refaits ; l'enregistreur insiste jusqu'à six fois si une phrase ne passe pas.
    Bouton voix du panneau des visites : téléphone seulement (il poussait « Enchaîner » hors du cadre sur ordinateur). Tests : voix, téléphone simulé, film
    interactif, site, film (70), accueil (83), cartes (12), signalement (28), audit par clics des trois pages publiées. 852 sons ; les
    événements du mode Complet suivent.
  - Suite du 24 décembre : **événements du mode Complet enregistrés** (1 115 événements, 1 550 sons, 6 h 48 min, 126 Mo). Réécoute des 1 550 sons un par un :
    six passages réellement sautés (Chatham 1835, Te Kooti 1868, Hokkaidō 1869, Kalisz 1264, Potosí étape 1, Libertadores étape 5), sons refaits,
    ainsi que les 49 où une phrase était mal reconnue. Une première comparaison (`difflib`) en annonçait une trentaine : elle se perdait quand des dates
    voisines se répètent ; `apparier` de `voix/enregistrer.py` fait un alignement exact, et un passage sauté est redit jusqu'à dix fois.
    Une phrase n'est plus coupée après une initiale (« G. A. Robinson ») : même règle dans `voix/enregistrer.py` et `monde/src.html`.
    « v. » des procès américains se dit « contre ».
  - Retour de l'utilisateur : « Musique un peu trop forte ». Volume 0,3 → 0,2 sans voix (−3,5 dB), 0,105 → 0,05 sous la voix (−6,4 dB) ;
    fichier `-bas` de l'iPhone, dont le volume n'est pas réglable : −35 → −42 LUFS (tiré du fichier d'origine, `volume=-23dB`). La voix est à −17 LUFS.
  - Retour de l'utilisateur : « Dmanisi » dit « damanisi », « sapiens » sans son « s », **tous les noms propres à revérifier**. La relecture automatique avait deux
    angles morts : un son ajouté n'était pas compté, et un nom sans graphie n'était jamais comparé. Nouveau relevé, mot par mot, de ce que la voix dit dans les
    1 550 sons : environ 240 graphies ajoutées ou refaites, essayées avec la vraie voix (1 468 en tout), 402 sons refaits puis réécoutés.
    Cause la plus fréquente : les lettres étrangères que la voix ne connaît pas (á, ó, ā, ō, ł…) → table `LETTRES` de `voix/prononciation.py`, appliquée à tous les textes.
    Reste : léger « e » ajouté dans Tbilissi, Tver, Khmelnytsky, quelle que soit la graphie essayée.
    `tools/test_interactif.js` : attend la fin du mouvement de caméra avant de toucher un État ; refuse un nom de cas inconnu (il annonçait « TOUT PASSE » sans rien tester).
- 25 décembre 2026, demande de l'utilisateur : « Ajoute la voix au guide de première visite, puis pousse sur main ».
  - **Guide dit par la voix** (accueil, globe, film antique) : 20 textes enregistrés, variantes comprises (film déjà commencé ou déjà vu). Un seul lecteur,
    `atlasVoix` : pendant le guide il est à lui, le film attend. Navigateur qui refuse le son avant un geste : bouton « Écouter », ou toucher le fond ; sinon le guide
    parle seul. Bouton haut-parleur dans le guide ; le réglage vaut ensuite pour toute la page (événement `atlas-voix`).
  - Textes corrigés : le guide citait des boutons absents (réglages dans le film antique, recherche avant l'exploration) ; « le bouton « X » » pour être compris à l'oreille ;
    espaces insécables (un guillemet restait seul en fin de ligne).
  - **Voix publiée sur main** : clé « voix » de `publication.json`. Tests : `node tools/test_voix.js guide`, cas « Écouter » dans `tools/test_son_mobile.js`.
