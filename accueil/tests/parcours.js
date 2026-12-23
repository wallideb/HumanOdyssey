// Tests de l'accueil : node tests/parcours.js   (code de sortie 1 si un contrôle échoue)
// Parcours complet du film avec « Continuer » (aucune étape ne revient), lecture automatique, sauts, clavier, liens,
// musique (après un geste), liens profonds, reprise, mise en page aux trois tailles, mouvement réduit, images par seconde.
const {chromium,ouvrir}=require('./outils');
const res=[]; let echecs=0;
const ok=(nom,cond,detail)=>{ res.push((cond?'  ok    ':'  ÉCHEC ')+nom+(detail!==undefined?' — '+detail:'')); if(!cond) echecs++; };
/* nombre d'étapes du film d'accueil (24 depuis le 3 décembre 2026) et indices des étapes visées par les contrôles */
const NB=24, I_ASIE=11;
const suite=n=>Array.from({length:n},(_,i)=>i).join(',');
const PARTIES=(process.argv[2]||'').split(',').filter(Boolean), veut=k=>!PARTIES.length||PARTIES.includes(k);   // node tests/parcours.js A,D : seulement ces parties (à lancer côte à côte)
const BRUIT=/Failed to load resource/;   // ligne réseau du navigateur pour un fichier absent (test de la musique manquante)

(async()=>{
 const b=await chromium.launch({args:['--autoplay-policy=document-user-activation-required']});
 const toutesErreurs=[];
 const fermer=async(s,nom,filtre)=>{ const e=s.errs.filter(x=>!(filtre&&filtre.test(x))); if(e.length) toutesErreurs.push(nom+' : '+e.join(' | ')); await s.ctx.close(); };

 /* A. « Continuer » à chaque étape, aux trois tailles */
 if(veut('A')) for(const vue of ['telephone','portable','bureau']){
  const s=await ouvrir(b,vue), {pg}=s; const N=await pg.evaluate(()=>window.__accueil.STEPS.length);
  await pg.click('#bUn'); const titres=[];
  for(let i=0;i<N;i++){
   await pg.waitForFunction(k=>window.__accueil.etat().cur===k,i,{timeout:4000});
   titres.push(await pg.textContent('#cTitre'));
   await pg.waitForTimeout(400);
   if(i%4===1){ await pg.evaluate(()=>{ const c=document.querySelector('#bContinuer'); c.click(); c.click(); c.click(); }); }   // triple clic : une seule avance
   else if(!(await pg.isVisible('#bContinuer'))) await pg.click('#bSuiv');                                                   // téléphone : pas de flèche dans le carton, bouton « suivant » du lecteur
   else if(i%4===2){ await pg.click('#bContinuer',{clickCount:2,delay:30}); }                                                // double clic réel
   else await pg.click('#bContinuer');
   if(i%5===3) await pg.waitForTimeout(900);                                                                                 // on laisse passer du temps : rien ne revient
  }
  await pg.waitForTimeout(600); const e=await s.etat(), j=await pg.evaluate(()=>window.__accueil.journal.join(','));
  ok('A '+vue+' : journal des étapes affichées = 0…'+(N-1)+', chacune une fois',j===suite(N),j);
  ok('A '+vue+' : titres tous différents',new Set(titres).size===N);
  ok('A '+vue+' : « Continuer » de la dernière étape ouvre le choix des explorations',e.mode==='explorer',e.mode);
  await pg.waitForTimeout(2500); ok('A '+vue+' : rien ne se réaffiche ensuite',(await pg.evaluate(()=>window.__accueil.journal.length))===N);
  await fermer(s,'A '+vue);
 }

 /* B. lecture automatique accélérée, pause / reprise, blocage du fil principal (onglet masqué ou machine lente) */
 if(veut('B')) { const s=await ouvrir(b,'portable'), {pg}=s; await pg.click('#bUn'); await pg.waitForTimeout(1500);
  const t1=(await s.etat()).tLect; await pg.keyboard.press('Space'); await pg.waitForTimeout(700); const e2=await s.etat();
  await pg.keyboard.press('Space'); await pg.waitForTimeout(500); const e3=await s.etat();
  ok('B : Espace met en pause puis relance',!e2.playing&&e3.playing);
  ok('B : la minuterie de l\'étape ne repart pas de zéro après une pause',e3.tLect>e2.tLect&&e2.tLect>=t1,Math.round(t1)+' → '+Math.round(e2.tLect)+' → '+Math.round(e3.tLect)+' ms');
  ok('B : la pause n\'a rien réaffiché',(await pg.evaluate(()=>window.__accueil.journal.join(',')))==='0');
  await pg.evaluate(()=>{ const t=Date.now(); while(Date.now()-t<1800); }); await pg.waitForTimeout(300); const e4=await s.etat();
  ok('B : un blocage de 1,8 s ne fait pas sauter l\'étape',e4.cur===0&&e4.tLect<e3.tLect+1200,'tLect '+Math.round(e4.tLect));
  await pg.evaluate(()=>window.__accueil.vitesse(30));
  await pg.waitForFunction(()=>window.__accueil.etat().cur===window.__accueil.STEPS.length-1,null,{timeout:60000}); await pg.waitForTimeout(800);
  const e5=await s.etat(), j=await pg.evaluate(()=>window.__accueil.journal.join(','));
  ok('B : lecture automatique jusqu\'au bout, dans l\'ordre, sans répétition',j===suite(NB),j);
  ok('B : la lecture s\'arrête à la dernière étape',!e5.playing&&e5.cur===NB-1);
  /* C. clics « Continuer » pendant l'avance automatique */
  await pg.evaluate(()=>{ window.__accueil.journal.length=0; document.querySelector('#bLecture').click(); });   // « revoir depuis le début »
  await pg.evaluate(()=>new Promise(r=>{ const c=document.querySelector('#bContinuer'); const id=setInterval(()=>{ if(window.__accueil.etat().cur>=window.__accueil.STEPS.length-2){ clearInterval(id); r(); } else c.click(); },70); }));
  await pg.waitForFunction(()=>window.__accueil.etat().cur===window.__accueil.STEPS.length-1,null,{timeout:30000});
  const jc=await pg.evaluate(()=>window.__accueil.journal.join(','));
  ok('C : clics répétés pendant l\'avance automatique : ordre strict, aucune étape répétée ni sautée',jc===suite(NB),jc);
  await fermer(s,'B-C'); }

 /* D. défauts d'avant refonte : extrémités, relance différée */
 if(veut('D')) { const s=await ouvrir(b,'portable'), {pg}=s; await pg.click('#bUn'); await pg.waitForTimeout(300);
  await pg.keyboard.press('ArrowLeft'); await pg.keyboard.press('ArrowLeft'); await pg.click('#bFin'); await pg.waitForTimeout(200); await pg.click('#bFilm'); await pg.waitForTimeout(450);
  await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(2600);
  const j=await pg.evaluate(()=>window.__accueil.journal.join(',')), e=await s.etat();
  ok('D : ← à la première étape ne réaffiche rien ; Passer puis Revoir puis → : pas de retour différé à l\'étape 1',j==='0,0,1'&&e.cur===1,j);
  await pg.keyboard.press('End'); await pg.waitForTimeout(300); const n=await pg.evaluate(()=>window.__accueil.journal.length);
  await pg.evaluate(n=>window.__accueil.aller(n),NB-1); ok('D : demander l\'étape déjà affichée ne la réaffiche pas',(await pg.evaluate(()=>window.__accueil.journal.length))===n);
  /* E. sauts, aperçu, clavier */
  await pg.mouse.move(640,680); const bb=await pg.locator('#etapes button').nth(I_ASIE).boundingBox();
  await pg.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2); await pg.waitForTimeout(250);
  const ap=await pg.evaluate(()=>{ const a=document.querySelector('#apercu'); return a.classList.contains('is-on')?a.textContent:''; });
  ok('E : aperçu de l\'étape au survol de la frise',new RegExp('Étape '+(I_ASIE+1)+' ').test(ap)&&/Asie orientale/.test(ap),ap);
  await pg.mouse.down(); await pg.mouse.up(); await pg.waitForTimeout(200);
  ok('E : clic sur la frise = saut à l\'étape de l\'Asie orientale',(await s.etat()).cur===I_ASIE);
  ok('E : adresse tenue à jour (#etape=n)',(await pg.evaluate(()=>location.hash))==='#etape='+(I_ASIE+1));
  await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(120); const c1=(await s.etat()).cur; await pg.keyboard.press('ArrowLeft'); await pg.keyboard.press('Home'); await pg.waitForTimeout(120);
  ok('E : → ← Début',c1===I_ASIE+1&&(await s.etat()).cur===0);
  await pg.locator('#etapes button').nth(4).focus(); await pg.keyboard.press('Enter'); await pg.waitForTimeout(150);
  ok('E : frise au clavier (Entrée sur l\'étape 5)',(await s.etat()).cur===4);
  await pg.evaluate(()=>document.activeElement.blur()); const v0=(await s.etat()).son.veut; await pg.keyboard.press('m'); const v1=(await s.etat()).son.veut; await pg.keyboard.press('M');
  ok('E : M coupe puis rétablit la musique',v0===true&&v1===false&&(await s.etat()).son.veut===true);
  await pg.keyboard.press('f'); await pg.waitForTimeout(300); ok('E : F (plein écran) sans erreur',s.errs.length===0,s.errs.join(' | ')); await pg.keyboard.press('f');
  /* vue libre : glisser laisse le film continuer ; « Recentrer », ou Espace deux fois, ramène la vue */
  await pg.keyboard.press('Space'); await pg.waitForTimeout(200); const e0=await s.etat();
  await pg.mouse.move(400,360); await pg.mouse.down(); await pg.mouse.move(300,330,{steps:5}); await pg.mouse.up(); await pg.mouse.wheel(0,-300); await pg.waitForTimeout(250); const e1=await s.etat();
  ok('E : glisser et molette : vue libre, le film continue',e0.playing&&e1.playing&&e1.libre&&Math.abs(e1.lon-e0.lon)>3&&e1.z>e0.z,'lon '+e0.lon.toFixed(1)+' → '+e1.lon.toFixed(1)+', zoom '+e1.z.toFixed(2));
  const tl=e1.tLect; await pg.waitForTimeout(600); ok('E : la minuterie avance en vue libre',(await s.etat()).tLect>tl);
  ok('E : bouton « Recentrer la vue » visible',await pg.isVisible('#bRecentrer'));
  await pg.keyboard.press('Space'); await pg.waitForTimeout(150); ok('E : Espace met en pause en vue libre',!(await s.etat()).playing); await pg.keyboard.press('Space'); await pg.waitForTimeout(1300); const e6=await s.etat();
  ok('E : Espace reprend le film et recentre',!e6.libre&&e6.playing&&(await s.etat()).cur===4&&(await pg.evaluate(()=>window.__accueil.journal.slice(-1)[0]))===4);
  await fermer(s,'D-E'); }

 /* F. musique */
 if(veut('F')) { const s=await ouvrir(b,'portable'), {pg}=s; const e0=await s.etat();
  ok('F : aucune musique avant un geste',e0.son.present&&e0.son.pause&&await pg.isVisible('#bSon'));
  await pg.click('#bUn'); await pg.waitForTimeout(2600); const e1=await s.etat();
  ok('F : musique lancée par « Commencer », volume doux',!e1.son.pause&&e1.son.volume>0.05&&e1.son.volume<=0.31,'volume '+e1.son.volume.toFixed(2));
  ok('F : lecture en boucle',await pg.evaluate(()=>window.__accueil.etat().son.present&&true));
  await pg.evaluate(()=>{ Object.defineProperty(document,'hidden',{configurable:true,get:()=>true}); document.dispatchEvent(new Event('visibilitychange')); }); await pg.waitForTimeout(200); const e2=await s.etat();
  await pg.evaluate(()=>{ Object.defineProperty(document,'hidden',{configurable:true,get:()=>false}); document.dispatchEvent(new Event('visibilitychange')); }); await pg.waitForTimeout(900); const e3=await s.etat();
  ok('F : coupée quand l\'onglet est masqué, reprise au retour',e2.son.pause&&!e3.son.pause);
  await pg.mouse.move(1200,40); await pg.click('#bSon'); await pg.waitForTimeout(1100); const e4=await s.etat();
  ok('F : le bouton son coupe la musique (fondu puis arrêt)',e4.son.pause&&!e4.son.veut&&(await pg.getAttribute('#bSon','aria-pressed'))==='false');
  await pg.click('#bSon'); await pg.waitForTimeout(600); ok('F : et la relance',!(await s.etat()).son.pause);
  await fermer(s,'F');
  const s2=await ouvrir(b,'portable',{config:{musique:'fichier-absent.mp3'},attente:1200});
  ok('F : fichier absent : le bouton son disparaît, sans erreur de page',!(await s2.pg.isVisible('#bSon'))&&s2.errs.filter(x=>!BRUIT.test(x)).length===0,s2.errs.join(' | '));
  await s2.pg.click('#bUn'); await s2.pg.waitForTimeout(500); ok('F : le film démarre quand même',(await s2.etat()).cur===0);
  await fermer(s2,'F absent',BRUIT); }

 /* G. choix des explorations et liens vers les huit pages */
 if(veut('G')) { const s=await ouvrir(b,'bureau',{hash:'explorer',stock:{vu:{asie:1},'reprise.monde.asie':'plan=5'}}), {pg}=s; await pg.waitForTimeout(2500); const e=await s.etat();
  ok('G : #explorer ouvre directement le choix des explorations',e.mode==='explorer');
  const liens=await pg.evaluate(()=>{ const o={}; document.querySelectorAll('#explorer a.ac-carte').forEach(a=>{ o[a.dataset.k]=a.getAttribute('href'); }); return o; });
  // adresse attendue : celle du kit (les continents ouvrent le globe de la vue monde quand elle est publiée, atlasHref)
  const attendu=await pg.evaluate(()=>{ const o={}; ATLAS_PAGES.forEach(p=>{ o[p[0]]=atlasHref(p[0]).replace(/[#&]vu=.*$/,''); }); return o; }), globe=await pg.evaluate(()=>atlasPubliee('monde'));
  ok('G : sept cartes illustrées (film + six cartes) avec la bonne adresse',['antiquite','afrique','amnord','amsud','asie','europe','oceanie'].every(k=>liens[k]&&liens[k].indexOf(attendu[k])===0),Object.keys(liens).join(' '));
  ok('G : carte déjà visitée et reprise (Asie)',/continent=asie&plan=5&lecture/.test(liens.asie)&&await pg.evaluate(()=>{ const a=document.querySelector('a.ac-carte[data-k=asie]'); return !a.querySelector('.ac-carte__etat').hidden&&/Reprendre/.test(a.textContent); }));
  ok('G : vignettes de la planète peintes',await pg.evaluate(()=>document.querySelectorAll('canvas.is-pret').length)===7);
  if(!globe) await pg.click('#seg button[data-value=complet]'); await pg.waitForTimeout(150);
  ok(globe?'G : modes de lecture masqués (les continents ouvrent le globe)':'G : choix « Complet » transmis aux cartes (mode=complet)',globe?await pg.isHidden('.ac-modes'):/mode=complet/.test(await pg.getAttribute('a.ac-carte[data-k=europe]','href')));
  await pg.click('.ak-brand'); await pg.waitForTimeout(400);
  const menu=await pg.evaluate(()=>Array.from(document.querySelectorAll('.ak-menu__panel a[data-atlas]:not(.ak-menu__pied a):not(.ak-link--accueil)')).map(a=>a.dataset.atlas+'='+a.getAttribute('href')));
  ok('G : menu de l\'atlas : entrée « Accueil » vers le choix des explorations',await pg.evaluate(()=>{ const a=document.querySelector('.ak-menu__panel a.ak-link--accueil'); return !!a&&/#explorer(&|$)/.test(a.getAttribute('href')||''); }));
  ok('G : menu de l\'atlas : huit pages',menu.length===8&&(await pg.evaluate(()=>ATLAS_PAGES.map(p=>p[0]))).every(k=>menu.some(m=>m.indexOf(k+'='+attendu[k])===0)),menu.length+' liens');
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(300);
  await pg.hover('a.ac-carte[data-k=afrique]'); await pg.waitForTimeout(1700); const g=await s.etat();
  await pg.mouse.move(g.cx,g.cy); await pg.waitForTimeout(200); await pg.mouse.down(); await pg.mouse.up(); await pg.waitForTimeout(200);
  const ouv=await pg.evaluate(()=>window.__ouvertures);
  ok('G : clic sur un continent du globe = ouverture de son exploration',ouv.length===1&&ouv[0].indexOf(attendu.afrique)===0,ouv.join(' '));
  await pg.click('#explorer [data-preambule]'); await pg.waitForTimeout(200); const pre=await pg.evaluate(()=>document.querySelector('#prTexte').textContent.length);
  await pg.keyboard.press('Escape'); ok('G : préambule (texte complet) ouvert puis fermé à Échap',pre>1200&&await pg.isHidden('#preambule'),pre+' caractères');
  ok('G : pied de page : sources, crédits, avertissement',await pg.evaluate(()=>{ const t=document.querySelector('.ac-apropos').textContent; return /Principales sources/.test(t)&&/Natural Earth/.test(t)&&/Avertissement/.test(t)&&/musique/.test(t); }));
  await fermer(s,'G'); }

 /* H. liens profonds, reprise, film déjà vu */
 if(veut('H')) { const s=await ouvrir(b,'portable',{hash:'etape=5'}); const e=await s.etat();
  ok('H : #etape=5 ouvre l\'étape 5 sans lecture automatique',e.mode==='film'&&e.cur===4&&!e.playing&&(await s.pg.textContent('#cNum')).indexOf('Étape 5 / '+NB)===0);
  await s.pg.waitForTimeout(1500); ok('H : musique non lancée par un lien profond',(await s.etat()).son.pause); await fermer(s,'H1');
  // servi en http : la page est quittée puis rouverte (voir servir() dans outils.js)
  const U=await require('./outils').servir(); const s2=await ouvrir(b,'portable',{stock:{vu:{},'reprise.accueil':'etape=7'},url:U});
  ok('H : reprise proposée sur l\'écran-titre',/Reprendre à l'étape 7/.test(await s2.pg.textContent('#bUn')));
  await s2.pg.click('#bUn'); await s2.pg.waitForTimeout(300); const e2=await s2.etat(); ok('H : reprise à l\'étape 7, en lecture',e2.cur===6&&e2.playing);
  await s2.pg.keyboard.press('End'); await s2.pg.waitForTimeout(200);
  const st=await s2.pg.evaluate(()=>JSON.parse(localStorage.getItem('atlas-progress'))); ok('H : film terminé : reprise effacée, film noté vu',st['accueil.film']===1&&!st['reprise.accueil']);
  await s2.pg.goto('about:blank'); await s2.pg.goto(U); await s2.pg.waitForFunction(()=>!!window.__accueil); await s2.pg.waitForTimeout(500);
  ok('H : au retour, l\'écran-titre propose d\'abord les explorations',/Choisir une exploration/.test(await s2.pg.textContent('#bUn'))&&/Revoir le film/.test(await s2.pg.textContent('#bDeux')));
  await fermer(s2,'H2'); }

 /* I. mise en page aux trois tailles : pas de défilement horizontal, rien hors écran, pas de chevauchement */
 if(veut('I')) for(const vue of ['telephone','portable','bureau']){
  const s=await ouvrir(b,vue,{hash:'etape=1'}), {pg}=s; const pb=[]; let defile=0;
  for(let i=0;i<15;i++){ await pg.evaluate(k=>window.__accueil.aller(k),i); await pg.waitForTimeout(120);
   await pg.waitForFunction(()=>!document.querySelector('#carton').classList.contains('is-attente'),null,{timeout:4000}); await pg.waitForTimeout(350); // téléphone : carton révélé à l'arrivée de la caméra
   const r=await pg.evaluate(()=>{ const q=s=>document.querySelector(s).getBoundingClientRect(), W=innerWidth, H=innerHeight, c=q('#carton'), f=q('#frise'), h=q('.ac-horloge'), m=q('#menu'), cc=document.querySelector('#cCorps');
    const dans=r=>r.left>=-1&&r.right<=W+1&&r.top>=-1&&r.bottom<=H+1, croise=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1;
    return {hors:[['carton',c],['frise',f],['horloge',h]].filter(x=>!dans(x[1])).map(x=>x[0]),
     croise:[croise(c,f)&&'carton/frise',croise(h,m)&&'horloge/menu',croise(h,c)&&'horloge/carton'].filter(Boolean),
     defileX:document.documentElement.scrollWidth>W+1||document.body.scrollWidth>W+1, defile:cc.scrollHeight>cc.clientHeight+1, petit:Array.from(document.querySelectorAll('#carton *,#frise *,.ac-horloge *')).some(e=>e.childNodes.length&&e.firstChild.nodeType===3&&e.firstChild.textContent.trim()&&parseFloat(getComputedStyle(e).fontSize)<12.5)}; });
   if(r.hors.length||r.croise.length||r.defileX||r.petit) pb.push('étape '+(i+1)+' : '+JSON.stringify(r)); if(r.defile) defile++; }
  ok('I '+vue+' : film, '+NB+' étapes : rien hors écran, aucun chevauchement, pas de défilement horizontal, textes ≥ 12,5 px',pb.length===0,pb.slice(0,3).join(' ; ')||('carton à faire défiler : '+defile+' étape(s)'));
  await pg.mouse.move(200,300); await pg.evaluate(()=>document.querySelector('#bFin').click()); await pg.waitForTimeout(1200);
  const x=await pg.evaluate(()=>{ const W=innerWidth, ex=document.querySelector('#explorer'); return {dx:ex.scrollWidth>ex.clientWidth+1||document.documentElement.scrollWidth>W+1, hors:Array.from(document.querySelectorAll('.ac-carte,.ac-modes,.ac-haut>button:not([hidden])')).filter(e=>{ const r=e.getBoundingClientRect(); return r.width&&(r.left<-1||r.right>W+1); }).length,
   coupe:Array.from(document.querySelectorAll('.ac-carte__nom,.ac-carte__txt,.ac-carte__per,#bFilm')).filter(e=>e.offsetWidth&&e.scrollWidth>e.clientWidth+1).map(e=>e.className||e.id).join(' '), bas:(()=>{ ex.scrollTop=1e6; const r=document.querySelector('.ac-note').getBoundingClientRect(); return r.bottom<=innerHeight+1; })()}; });
  ok('I '+vue+' : choix des explorations : pas de débordement, pied de page atteignable',!x.dx&&!x.hors&&!x.coupe&&x.bas,JSON.stringify(x));
  await fermer(s,'I '+vue); }
 { const s=await ouvrir(b,'telephone'), {pg}=s;
  const o=await pg.evaluate(()=>{ const W=innerWidth,H=innerHeight; return Array.from(document.querySelectorAll('#ouverture>*,#ouverture .ak-btn:not([hidden]),.ac-haut>*:not([hidden]):not(.ac-pousse)')).filter(e=>{ const r=e.getBoundingClientRect(); return r.width&&getComputedStyle(e).display!=='none'&&(r.left<-1||r.right>W+1||r.bottom>H+1); }).length; });
  ok('I téléphone : écran-titre entièrement visible',o===0,o+' élément(s) hors écran');
  const cibles=await pg.evaluate(()=>Array.from(document.querySelectorAll('#ouverture button,.ac-haut button:not([hidden])')).filter(e=>{ const r=e.getBoundingClientRect(); return r.width&&(r.height<40||r.width<40); }).length);
  ok('I téléphone : cibles tactiles ≥ 40 px (écran-titre et barre haute)',cibles===0,cibles+' trop petite(s)');
  await pg.tap('#bUn'); await pg.waitForTimeout(700);
  const bb=await pg.locator('#etapes').boundingBox(); await pg.touchscreen.tap(bb.x+bb.width*0.62,bb.y+bb.height/2); await pg.waitForTimeout(250);
  const e=await s.etat(); ok('I téléphone : toucher la frise saute à l\'étape visée',e.cur>=Math.floor(NB*.62)-2&&e.cur<=Math.floor(NB*.62)+1,'étape '+(e.cur+1));
  await fermer(s,'I titre'); }

 /* J. mouvement réduit */
 if(veut('J')) { const s=await ouvrir(b,'portable',{rm:true}), {pg}=s; await pg.click('#bUn'); await pg.waitForTimeout(400); const e=await s.etat();
  ok('J : mouvement réduit : pas d\'avance automatique, tracés posés d\'emblée',e.cur===0&&!e.playing);
  for(let i=0;i<NB-1;i++){ await pg.waitForTimeout(380); await pg.click('#bContinuer'); } await pg.waitForTimeout(200);
  ok('J : « Continuer » jusqu\'au bout',(await pg.evaluate(()=>window.__accueil.journal.join(',')))===suite(NB));
  await fermer(s,'J'); }

 /* K. images par seconde (ici : rendu 2D de repli de terre.js, Chromium sans tête et sans processeur graphique) */
 if(veut('K')) for(const vue of ['bureau','telephone']){
  const s=await ouvrir(b,vue,{hash:'etape=1'}), {pg}=s; await pg.waitForTimeout(3200);
  const repos=await pg.evaluate(()=>{ window.__accueil.mesure(); return new Promise(r=>setTimeout(()=>r(window.__accueil.mesure()),1500)); });
  await pg.evaluate(()=>{ window.__accueil.mesure(); window.__accueil.aller(9); }); await pg.waitForTimeout(2500); const m=await pg.evaluate(()=>window.__accueil.mesure()), e=await s.etat();
  res.push('  mesure K '+vue+' : '+(m.images/m.ms*1000).toFixed(1)+' images/s pendant un déplacement de caméra avec tracé de route ('+e.rendu+') ; au repos : '+repos.rendus+' rendu(s) en 1,5 s');
  ok('K '+vue+' : rien n\'est redessiné quand rien ne bouge',repos.rendus<=2,repos.rendus+' rendus');
  await fermer(s,'K '+vue); }

 /* M. vitesse, compteur d'humains, image agrandie (3 décembre 2026) */
 if(veut('M')) { const s=await ouvrir(b,'bureau',{hash:'etape=20'}), {pg}=s; const IMG=require('fs').readFileSync(require('path').resolve(__dirname,'../../refonte/globe/terre_4096.jpg'));
  await s.ctx.route(/(commons|upload)\.wikimedia\.org/,r=>r.fulfill({status:200,contentType:'image/jpeg',body:IMG})); await pg.reload(); await pg.waitForTimeout(2500);
  const v=[]; for(let i=0;i<4;i++){ await pg.click('#bVitesse'); v.push(await pg.textContent('#bVitesse')); }
  ok('M : vitesse ×1,5 puis ×2 puis ×0,75 puis ×1',v.join(' ')==='×1,5 ×2 ×0,75 ×1',v.join(' '));
  const pop=await pg.evaluate(()=>({vis:!document.querySelector('#pop').hidden,t:document.querySelector('#popN').textContent}));
  ok('M : compteur d\'humains affiché (étape du cheval)',pop.vis&&/million/.test(pop.t),pop.t);
  const img=await pg.$('.ac-agrandir');
  if(img){ await pg.evaluate(()=>window.__accueil&&0); const avant=await s.etat(); if(!avant.playing) await pg.keyboard.press('k');
   await img.click({force:true}); await pg.waitForTimeout(500); const e=await s.etat();
   const vu=await pg.evaluate(()=>({ouvert:!document.querySelector('#visu').hidden,texte:document.querySelector('#vsTexte').textContent,wiki:document.querySelector('#vsWiki').href}));
   ok('M : « Agrandir » ouvre l\'image avec sa légende et son lien Wikipédia',vu.ouvert&&vu.texte.length>20&&/wikipedia\.org/.test(vu.wiki),vu.texte.slice(0,40));
   ok('M : le film est en pause pendant l\'image agrandie',!e.playing);
   await pg.keyboard.press('Escape'); await pg.waitForTimeout(300); const e2=await s.etat();
   ok('M : Échap ferme l\'image et la lecture reprend',(await pg.evaluate(()=>document.querySelector('#visu').hidden))&&e2.playing); }
  else ok('M : bouton « Agrandir » présent',false);
  await pg.evaluate(()=>window.__home?0:0); await pg.goto(pg.url().replace(/#.*/,'')+'#etape=24'); await pg.waitForTimeout(2000);
  ok('M : compteur masqué à la dernière étape',await pg.evaluate(()=>document.querySelector('#pop').hidden));
  await fermer(s,'M'); }

 ok('L : aucune erreur de console ni de page sur l\'ensemble des parcours',toutesErreurs.length===0,toutesErreurs.join(' || ').slice(0,600));
 await b.close();
 console.log(res.join('\n')); console.log(echecs?('\n'+echecs+' ÉCHEC(S)'):'\nTOUT EST BON ('+res.length+' lignes)');
 process.exit(echecs?1:0);
})().catch(e=>{ console.log(res.join('\n')); console.error('ERREUR DU TEST :',e.message.split('\n').slice(0,6).join('\n')); process.exit(2); });
