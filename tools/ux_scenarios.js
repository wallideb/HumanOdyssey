// Parcours d'un visiteur, par vrais clics. Utilisé par tools/ux_audit.js.
exports.carte=async({p,etape,clic,carton,existe,sl,reveil,etat,tel,vue,B})=>{
 const fermer=async()=>{for(let i=0;i<3;i++){if(await existe('.m2scrim')||await existe('.ak-menu__scrim')||await existe('#layerpop')||await existe('.uxhelp')){await p.keyboard.press('Escape');await sl(350)}}if(await existe('.m2scrim'))await clic('#m2hub .m2x')};
 const cle=async()=>(await etat()).carton;
 const anNum=e=>parseInt(e.an,10);
 await etape('chargement',[],e=>!/intro/.test(e.classes)&&'pas d\'introduction à la première visite');
 await etape('intro-scene-2','#ifSuiv');
 await etape('intro-scene-4',['#ifSuiv','#ifSuiv']);
 await etape('intro-retour-frise','#ifScenes button:first-child',async()=>!/^1 \//.test((await p.textContent('#ifCompte')).trim())&&'la frise ne ramène pas à la scène 1');
 await etape('apres-intro',['#ifFin',()=>sl(1700)],e=>/intro/i.test(e.ere)&&'étiquette d\'ère restée sur « Introduction »');
 if(await existe('.uxhelp')){await etape('tutoriel-2','.uxhelp [data-h=n]');await etape('tutoriel-3','.uxhelp [data-h=n]');await etape('tutoriel-fini','.uxhelp [data-h=n]',async()=>await existe('.uxhelp')&&'le tutoriel ne se ferme pas')}
 else await etape('pas-de-tutoriel',[],()=>'le tutoriel de première visite ne s\'affiche pas');
 // lecture et pauses
 await etape('pause-1',['#play',()=>carton('')],e=>!e.carton&&'pas d\'arrêt sur le premier événement');
 let k=await cle();
 const e2=await etape('pause-2',['#evgo',()=>carton(k)],e=>(!e.carton||e.carton===k)&&'« Continuer » ne mène pas à l\'événement suivant');
 k=await cle();
 if(await existe('#evf')){await etape('fiche-depuis-carton','#evf',e=>!e.fiche&&'« Voir la fiche » n\'ouvre pas de fiche');
  await etape('fiche-fermee','#pclose',e=>e.fiche&&'la fiche ne se ferme pas')}
 // reprise après la fiche : le carton est-il toujours là ? la lecture reprend-elle ?
 if(await existe('#evgo'))await etape('pause-3',['#evgo',()=>carton(k)],e=>(!e.carton||e.carton===k)&&'la lecture ne reprend pas après la fiche');
 else await etape('pause-3',['#play',()=>carton(k)],e=>!e.carton&&'la lecture ne reprend pas après la fiche (bouton lecture)');
 k=await cle();
 await etape('evenement-suivant','#evnext',e=>(!e.carton||e.carton===k)&&'la flèche « suivant » du carton ne change pas d\'événement');
 // fermer le carton par la croix pendant une lecture en pause : la lecture ne doit pas rester bloquée
 k=await cle();await clic('#play');await carton(k,60000);
 // l'interface au repos pendant une pause : le carton et « Continuer » doivent rester visibles
 await etape('repos-pendant-pause',[()=>sl(4500)],async e=>!e.carton?'le carton disparaît au repos':!(await p.evaluate(()=>{const b=document.querySelector('#evgo');if(!b)return false;const r=b.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return t===b||b.contains(t)}))&&'« Continuer » n\'est pas cliquable au repos');
 await etape('pause-par-bouton','#play',e=>e.lecture!=='Lecture'&&'le bouton pause n\'arrête pas la lecture');
 // frise : ère, repère, curseur
 await etape('clic-ere',tel?'#eras button:nth-child(3), button[data-era="2"]':'button[data-era="2"]',e=>!(anNum(e)>1000)&&'le clic sur une ère ne déplace pas l\'année');
 await etape('clic-repere',async()=>{const ok=await p.evaluate(()=>{const t=[...document.querySelectorAll('#ticks button')].filter(b=>b.getBoundingClientRect().width>0);const b=t[Math.floor(t.length*.6)];if(!b)return null;const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,b.getAttribute('aria-label')||b.title||'']});
   if(!ok)return 'aucun repère visible sur la frise';if(tel)await p.touchscreen.tap(ok[0],ok[1]);else await p.mouse.click(ok[0],ok[1]);await sl(1200);const c=(await etat()).carton;if(!c)return 'clic sur un repère sans effet ('+ok[2].slice(0,40)+')';
   /* des repères à moins de 4 px l'un de l'autre sont indiscernables : on tolère le voisin */const dy=Math.abs(parseInt(ok[2])-parseInt(c)),tol=Math.ceil(4*1026/(await p.evaluate(()=>document.querySelector('#ticks').getBoundingClientRect().width)));if(!ok[2].includes(c.split('|')[1].slice(0,12))&&dy>tol)return 'le repère visé ('+ok[2].slice(0,40)+') ouvre un autre événement ('+c+')'});
 if(await existe('#evx'))await clic('#evx');
 // fiches
 await etape('fiche-essentiel',tel?[async()=>{const r=await p.evaluate(()=>{const s=document.querySelector('#mapwrap').getBoundingClientRect();for(let fy=.3;fy<.8;fy+=.07)for(let fx=.2;fx<.85;fx+=.08){const x=s.left+s.width*fx,y=s.top+s.height*fy,t=document.elementFromPoint(x,y);if(t&&t.tagName==='path'&&t.closest('#mapwrap')&&getComputedStyle(t).cursor==='pointer')return [x,y]}return null});if(!r){const q=await clic('#info');if(q!==true)return q;return clic('#panel button[data-lk]')}await p.touchscreen.tap(r[0],r[1]);await sl(900);if(!(await existe('#pclose'))){const q=await clic('#info');if(q!==true)return q;return clic('#panel button[data-lk]')}}]:['#panel button[data-lk]'],e=>!e.fiche&&'aucune fiche ouverte');
 if(await existe('.essmore'))await etape('fiche-complet','.essmore',e=>!/mode-complet/.test(e.classes)&&'« Tout voir » ne passe pas en Complet');
 else await etape('fiche-complet','button[data-mode=complet]');
 await etape('fiche-bas',async()=>{await p.evaluate(()=>{const a=document.querySelector('#panel');a.scrollTop=a.scrollHeight;const b=document.querySelector('#panel .pbody,#panel .scroll');if(b)b.scrollTop=b.scrollHeight})});
 await clic('#pclose');await fermer();
 // centre d'exploration, visites
 await etape('centre','#m2hubb');
 await etape('visites','.ak-feature[data-f=visites]');
 await etape('visite-etape-1',['.m2tour[data-tour="0"]',()=>sl(2200)]);
 await etape('visite-etape-2',['button[data-d="1"]',()=>sl(2200)]);
 await etape('visite-etape-3',['button[data-d="1"]',()=>sl(2200)]);
 await etape('visite-quittee','button.tx[aria-label="Quitter la visite"]');
 // Deux mondes
 await clic('#m2hubb');
 if(await existe('.ak-feature[data-f=tw]')){await etape('deux-mondes',['.ak-feature[data-f=tw]',()=>sl(1500)]);
  await etape('deux-mondes-ere',['button[data-era="3"]',()=>sl(1500)]);k=await cle();
  await etape('deux-mondes-pause',['#play',()=>carton(k,60000)]);
  if((await etat()).lecture==='Pause')await clic('#play');if(await existe('#evx'))await clic('#evx');
  await etape('deux-mondes-off','#m2twb',e=>/twon/.test(e.classes)&&'Deux mondes ne se désactive pas')}
 await fermer();
 // langues, calques, légende
 await clic('button[data-mode=complet]');await clic('#m2hubb');await etape('langues',['.ak-feature[data-f=lang]',()=>sl(1500)]);
 await fermer();await clic('#m2hubb');await etape('langues-off',['.ak-feature[data-f=lang]',()=>sl(1000)]);
 await fermer();await etape('calques','#lay');await p.keyboard.press('Escape');await sl(300);if(await existe('#layerpop'))await clic('#lay');
 await etape('legende','#m2legb');await p.keyboard.press('Escape');await sl(300);
 await fermer();
 // deux défauts connus corrigés en décembre 2026 (bureau : le téléphone n'a ni survol ni infobulle)
 if(!tel){
  // « Ce qui change » survolé à l'expiration de son délai : il doit disparaître une fois le survol fini. Le survol est simulé
  // (:hover ne répond pas dans Chromium sans affichage).
  await etape('ce-qui-change-survole',[async()=>{await p.evaluate(()=>{window.__survol=true;const m=Element.prototype.matches;if(!window.__survolPose){window.__survolPose=1;Element.prototype.matches=function(s){return s===':hover'&&this.classList&&this.classList.contains('uxchg')?window.__survol:m.call(this,s)}}});
   await p.evaluate(()=>window.__atlas.setYear(Math.min(2000,window.__atlas.playState().year+80)));await sl(17000);await p.evaluate(()=>window.__survol=false);await sl(2500)}],
   async()=>await p.evaluate(()=>{const e=document.querySelector('.uxchg');return !!e&&!e.hidden})&&'le panneau « Ce qui change » reste affiché après le survol');
  // infobulle de survol : jamais pendant un carton d'événement
  await etape('infobulle-pendant-carton',[async()=>{await p.evaluate(()=>{const A=window.__atlas;A.showEv(A.evKeys()[Math.floor(A.evKeys().length/2)])});await sl(900);
   for(let x=500;x<=1100;x+=50){await p.mouse.move(x,450);await sl(60)}}],
   async()=>await p.evaluate(()=>{const t=document.querySelector('#tip');return !!t&&!t.hidden&&[...document.querySelectorAll('.evcard')].some(c=>!c.hidden&&c.offsetParent)})&&'infobulle de survol affichée pendant un carton');
  await fermer();
 }
 // recherche
 await etape('recherche',[tel?async()=>{const r=await clic('#m2hubb');if(r!==true)return r;return clic('.ak-btn[data-f=recherche]')}:'#q',async()=>{await p.keyboard.type('emp',{delay:60});await sl(700)}],async()=>!(await existe('#sres'))&&'aucun résultat de recherche affiché');
 await etape('recherche-resultat',[async()=>{await p.keyboard.press('Enter');await sl(1500)}],e=>!e.fiche&&!e.carton&&'le résultat choisi n\'ouvre ni fiche ni événement');
 if(await existe('#pclose'))await clic('#pclose');if(await existe('#evx'))await clic('#evx');
 await fermer();
 // même recherche depuis le début de la frise : l'entité n'existe pas encore, la carte doit aller à sa première date et ouvrir la fiche
 await fermer();await clic('#prevev').catch(()=>0);await etape('recherche-depuis-1000',[async()=>{await p.evaluate(()=>{const r=document.querySelector('#range');r.value=r.min;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))});await sl(900);if(await existe('#evx'))await clic('#evx')},tel?async()=>{const r=await clic('#m2hubb');if(r!==true)return r;return clic('.ak-btn[data-f=recherche]')}:'#q',async()=>{await p.keyboard.press('Control+A');await p.keyboard.type('emp',{delay:60});await sl(700);await p.keyboard.press('Enter');await sl(1800)}],e=>!e.fiche&&!e.carton&&'le résultat choisi depuis l\'an 1000 n\'ouvre ni fiche ni événement');
 if(await existe('#pclose'))await clic('#pclose');if(await existe('#evx'))await clic('#evx');
 // thème sombre + carton
 await etape('sombre','#m2theme');k=await cle();
 await etape('sombre-carton','#nextev',e=>!e.carton&&'« événement suivant » de la frise sans effet');
 await etape('sombre-fiche',async()=>{if(await existe('#evf'))return clic('#evf')});
 if(await existe('#pclose'))await clic('#pclose');if(await existe('#evx'))await clic('#evx');
 await fermer();
 // fin de frise
 await etape('fin-de-frise',[async()=>{await p.evaluate(()=>{const r=document.querySelector('#range');r.value=r.max-3;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))});await sl(600)},'#play',()=>sl(9000),async()=>{for(let i=0;i<4&&await existe('#evgo');i++){await clic('#evgo');await sl(2500)}}],async e=>!(await existe('#m2fin'))&&'pas d\'écran de fin « La suite » en bout de frise');
 if(await existe('#m2fin .m2x'))await clic('#m2fin .m2x');else await p.keyboard.press('Escape');
 // menu de l'atlas et passage à une autre carte
 await etape('menu-atlas','#atlasb');
 const cible=pg=>pg.includes('europe')?'asie':'europe';
 await etape('autre-carte',[`.ak-menu [data-atlas="${cible(p.url())}"]`,()=>sl(3500)],e=>!p.url().includes(cible(p.url())==='asie'?'europe':'asie')&&null);
 await etape('retour-navigateur',[async()=>{await p.goBack();await sl(3000)}],e=>/intro/.test(e.classes)&&'au retour, l\'introduction se rejoue');
};
exports.accueil=async({p,etape,clic,existe,sl,tel})=>{
 /* téléphone : les commandes s'effacent en lecture ; un toucher sur la planète les rappelle */
 const rappel=async sel=>{if(!tel)return;if(!(await p.evaluate(s=>{const e=document.querySelector(s);return !!e&&getComputedStyle(e).visibility!=='hidden'&&+getComputedStyle(e).opacity>.5&&e.getBoundingClientRect().width>0},sel))){await p.touchscreen.tap(195,250);await sl(500)}};
 await etape('titre',[]);
 await etape('preambule','.ac-lien');await p.keyboard.press('Escape');await sl(500);
 if(await existe('.ac-lien')===false&&await existe('#bUn')===false)await etape('preambule-non-ferme',[],()=>'le préambule ne se ferme pas avec Échap');
 await etape('film-etape-1',['#bUn',()=>sl(5000)]);
 await etape('film-etape-2',[async()=>{if(await existe('#bContinuer'))return clic('#bContinuer');if(tel){await rappel('#bSuiv');return clic('#bSuiv')}return 'pas de bouton « Continuer » sur le carton'},()=>sl(6000)]);
 await etape('film-suivant',[()=>rappel('#bSuiv'),'#bSuiv',()=>sl(4500)]);
 await etape('film-etape-10',[()=>rappel('button[data-i="9"]'),'button[data-i="9"]',()=>sl(6000)]);
 await etape('film-pause',[()=>rappel('#bLecture'),'#bLecture']);
 await etape('film-zoom',tel?[async()=>{await p.touchscreen.tap(195,250);await sl(400)}]:['#bPlus','#bPlus',()=>sl(800)]);
 await etape('film-repos-lecture',tel?['#bLecture',()=>sl(5500)]:['#bCadre','#bLecture',()=>sl(5500)]);
 await etape('film-fin',[()=>rappel('button[data-i="14"]'),'button[data-i="14"]',()=>sl(6000)]);
 await etape('explorer',[async()=>{await rappel('#bFin');if(await existe('#bFin'))return clic('#bFin');return 'pas de bouton « Passer le film » dans le lecteur'},()=>sl(3000)]);
 await etape('explorer-bas',[async()=>{await p.evaluate(()=>{window.scrollTo(0,document.documentElement.scrollHeight);for(const e of document.querySelectorAll('*'))if(e.scrollHeight>e.clientHeight+40&&/(auto|scroll)/.test(getComputedStyle(e).overflowY))e.scrollTop=e.scrollHeight})}]);
 await etape('menu-atlas','.ak-brand');
 await etape('vers-carte',['.ak-menu [data-atlas="afrique"]',()=>sl(3500)],()=>!p.url().includes('monde/index.html#continent=afrique')&&'le menu n\'ouvre pas le globe sur l\'Afrique');   // continents → globe (règle du kit)
 await etape('retour-accueil',[async()=>{await p.goBack();await sl(3500)}],()=>!/index\.html|\/$/.test(p.url().split('#')[0])&&'le retour ne ramène pas à l\'accueil');
};
exports.film=async({p,etape,clic,existe,sl,tel})=>{
 /* téléphone : toucher l'image met en pause et rappelle les commandes */
 const rappel=async sel=>{if(!tel)return;if(!(await p.evaluate(s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.width>0&&(t===e||e.contains(t))},sel))){await p.touchscreen.tap(195,330);await sl(600)}};
 await etape('titre',[]);
 await etape('aide','#helpBtn');await p.keyboard.press('Escape');await sl(400);
 await etape('a-propos','#aboutBtn');await p.keyboard.press('Escape');await sl(400);
 await etape('lecture-1',['#go',()=>sl(7000)]);
 await etape('lecture-2',[()=>sl(9000)]);
 await etape('repos-en-lecture',[()=>sl(5000)]);
 await etape('plan-suivant',[()=>rappel('#next'),'#next',()=>sl(5000)]);
 await etape('plan-suivant-2',[()=>rappel('#next'),'#next',()=>sl(5000)]);
 await etape('pause',[async()=>{await rappel('#play');if((await p.evaluate(()=>document.querySelector('#play').getAttribute('aria-label')))==='Pause')return clic('#play')}]);
 await etape('chapitres',[()=>rappel('#chapBtn'),'#chapBtn']);await p.keyboard.press('Escape');await sl(400);
 await etape('acte-4',[async()=>{if(tel){/* téléphone : les actes se choisissent dans « Chapitres » */await rappel('#chapBtn');const q=await clic('#chapBtn');if(q!==true)return q;try{await p.locator('#chap button').nth(3).click({timeout:3500})}catch(e){return 'clic impossible sur le chapitre IV'}return}const b=p.locator('button[aria-label^="Acte IV"],button:has-text("Acte IV")').first();try{await b.click({timeout:3500})}catch(e){return 'clic impossible sur l\'acte IV de la frise'}},()=>sl(6000)]);
 await etape('sous-titres-coupes',[()=>rappel('#cc'),'#cc']);await clic('#cc');
 await etape('vitesse',[()=>rappel('#speed'),'#speed']);
 await etape('fin',[async()=>{await p.evaluate(()=>{const r=document.querySelector('#range');r.value=r.max;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))});await sl(1500);if((await p.evaluate(()=>document.querySelector('#play').getAttribute('aria-label')))==='Lecture')await clic('#play')},()=>sl(9000)]);
 await etape('menu-atlas','.ak-brand');
 await etape('vers-carte',['.ak-menu [data-atlas="asie"]',()=>sl(3500)],()=>!p.url().includes('monde/index.html#continent=asie')&&'le menu n\'ouvre pas le globe sur l\'Asie');   // continents → globe (règle du kit)
};

/* globe (vue monde) : résumé, réglages, « une période, plusieurs continents », exploration libre avec enchaînement, fiche, recherche,
   visite guidée enchaînée, menu. Chaque entrée recharge la page par son adresse (comme un lien de l'accueil). */
exports.globe=async({p,etape,clic,existe,sl,tel,B})=>{
 const ouvre=async h=>{await p.goto('about:blank');await p.goto(B+'monde/index.html#'+h,{waitUntil:'load'});await sl(5000)};
 const periode=(a,b,c)=>[()=>clic('#tourBtn'),async()=>{await p.fill('#tourA',a);await p.selectOption('#tourAe','1');await p.fill('#tourB',b);await p.selectOption('#tourBe','1');return clic('#tourC label:has-text("'+c+'") input')}];
 await ouvre('continent=europe');await etape('accueil-europe',[]);
 await ouvre('continent=europe&annee=395');await etape('resume-395',[]);
 await etape('resume-lecture',['#play',()=>sl(6000)]);
 await etape('reglages','#porteeBtn');await p.keyboard.press('Escape');await sl(400);
 await etape('periode-fenetre',periode('380','420','Asie'));
 await etape('periode-europe',['#tourGo',()=>sl(5000)]);
 await ouvre('continent=europe&libre&annee=1450');await etape('libre-1450',[]);
 const auto=async sel=>{if((await p.evaluate(()=>document.querySelector('[data-auto]').getAttribute('aria-pressed')))!=='true')return clic(sel)};   // n'active « Enchaîner » que s'il ne l'est pas déjà (le choix est gardé d'une page à l'autre)
 await etape('libre-enchainer',[...(tel?['#porteeBtn',()=>auto('#xAuto'),async()=>{await p.keyboard.press('Escape');await sl(400)}]:[()=>auto('#autoBtn')]),'#play',()=>p.waitForSelector('#card.on',{timeout:60000}).then(()=>true,()=>'aucun carton en 60 s'),()=>sl(1500)]);
 await etape('libre-carton-suivant',[()=>sl(20000)]);
 await etape('libre-pause','#play');
 await etape('libre-fiche',[async()=>{const v=p.viewportSize(),lit=()=>p.evaluate(()=>document.querySelector('#play').getAttribute('aria-label'));   // quelques points du globe, jusqu'à tomber sur un État
  for(const [x,y] of [[.5,.32],[.62,.28],[.5,.45],[.53,.53],[.44,.53],[.6,.45],[.47,.6]]){if(tel)await p.touchscreen.tap(v.width*x,v.height*y);else await p.mouse.click(v.width*x,v.height*y);await sl(800);if(await existe('#fiche.is-open'))return true;if(await lit()==='Pause')await clic('#play')}
  return 'pas de fiche au clic sur le globe'}]);
 await p.keyboard.press('Escape');await sl(400);
 await etape('recherche','#chercheBtn');await p.keyboard.press('Escape');await sl(400);
 await ouvre('continent=europe&visite=europe-mediterranee-medievale');await etape('visite',[]);
 await etape('visite-enchainer',[()=>auto('.f-vis-nav .f-auto'),()=>sl(30000)]);
 await ouvre('continent=europe&libre&annee=1400');
 await etape('periode-libre',[...periode('1400','1450','Asie'),'#tourGo',()=>sl(8000)]);
 await etape('periode-libre-suite',[()=>sl(25000)]);
 await etape('menu-atlas','.ak-brand');
};
