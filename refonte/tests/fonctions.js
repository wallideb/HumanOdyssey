// Tests fonctionnels du moteur des cartes (M1). Usage : node refonte/tests/fonctions.js <page.html> [--fx] [--bref]
//   --fx : la page a été construite avec les jeux d'essai (refonte/tests/construire.sh → refonte/work/fx/) : vérifie aussi images, MAJOR, TWCFG.
// Vérifie : chargement sans erreur, liens profonds (lecture, mise à jour, copie, passerelles, URL uniques), bascule Essentiel / Complet,
// bloc image, Deux mondes, visites guidées, recherche, téléphone 390×844 (pas de défilement horizontal, cibles ≥ 40 px, lecture).
const {chromium}=require('playwright'), path=require('path'), fs=require('fs');
const args=process.argv.slice(2), page=args.find(a=>!a.startsWith('--')), FX=args.includes('--fx'); if(!page){ console.error('usage: node fonctions.js <page.html> [--fx]'); process.exit(2); }
const URL='file://'+path.resolve(page), html=fs.readFileSync(page,'utf8'); const res=[]; let errs=[];
const ok=(nom,cond,detail)=>{ res.push({nom,ok:!!cond,detail:cond?'':(detail===undefined?'':String(detail))}); };
const INTRO=()=>{ try{ for(const k of ['asie','afrique','amsud','amnord','europe','oceanie']) localStorage.setItem(k+'-intro-vue','1'); localStorage.setItem('ux-aide','1'); }catch(e){} };
(async()=>{
 const b=await chromium.launch();
 const open=async(hash,opt={})=>{ const ctx=await b.newContext(Object.assign(opt.mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}},{deviceScaleFactor:1}));
  const pg=await ctx.newPage(); pg.on('pageerror',e=>errs.push(e.message)); pg.on('console',m=>{ if(m.type()==='error'&&!/Failed to load resource/.test(m.text())) errs.push('console: '+m.text()); });
  if(!opt.premiere) await pg.addInitScript(INTRO); if(opt.init) await pg.addInitScript(opt.init);
  await pg.goto(URL+(hash?'#'+hash:'')); await pg.waitForTimeout(opt.attente||1300); return pg; };
 const E=(pg,f,a)=>pg.evaluate(f,a);
 // ---------- 1. chargement, structure ----------
 let pg=await open('');
 const A=await E(pg,()=>({api:!!window.__atlas,mode:window.__atlas.mode,cls:document.body.className,ticks:document.querySelectorAll('#ticks button').length,vis:[...document.querySelectorAll('#ticks button')].filter(b=>b.offsetParent).length,
   ev:window.__atlas.evKeys(),pause:window.__atlas.pauseKeys().length,orph:window.__atlas.majorOrphelins,imgs:window.__atlas.images,tours:window.__atlas.tours,hash:location.hash,y0:+document.querySelector('#range').min,y1:+document.querySelector('#range').max,
   ids:['map','panel','evcard','flagcard','range','ticks','eras','play','prevev','nextev','speed','manual','q','sres','resume','srcbtn','layerpop','modesw','atlasb','uxlink','toasts'].filter(i=>!document.getElementById(i))}));
 ok('chargement : API __atlas et identifiants DOM attendus',A.api&&!A.ids.length,'manquants : '+A.ids);
 ok('première visite : mode Essentiel par défaut, classe sur body',A.mode==='essentiel'&&/mode-essentiel/.test(A.cls),A.mode+' '+A.cls);
 ok('adresse par défaut : #mode=essentiel',A.hash==='#mode=essentiel',A.hash);
 const nMaj=(html.match(/const MAJOR=(\[.*?\]);\n/s)||[,'[]'])[1]; let MAJ=[]; try{ MAJ=JSON.parse(nMaj); }catch(e){ MAJ=null; }
 if(FX){ ok('MAJOR provisoire chargé, aucune entrée orpheline',MAJ&&MAJ.length>20&&!A.orph.length,'orphelins : '+A.orph.slice(0,3)); ok('Essentiel : la frise ne montre que les événements majeurs',A.vis===MAJ.length&&A.vis<A.ticks,`${A.vis} visibles pour ${MAJ&&MAJ.length} majeurs`); }
 else ok('MAJOR : entrées sans événement correspondant (année ou titre inexacts)',!A.orph.length,A.orph.length+' orphelin(s) : '+A.orph.slice(0,4).join(' ; '));
 // ---------- 2. bascule de mode ----------
 await E(pg,()=>document.querySelector('#modesw [data-mode="complet"]').click()); await pg.waitForTimeout(700);
 const B=await E(pg,()=>({mode:window.__atlas.mode,cls:document.body.className,vis:[...document.querySelectorAll('#ticks button')].filter(b=>b.offsetParent).length,hash:location.hash,ls:localStorage.getItem('atlas-mode'),adv:[...document.querySelectorAll('.adv')].length,pressed:document.querySelector('#modesw [data-mode="complet"]').getAttribute('aria-pressed')}));
 ok('bascule vers Complet : classe, tous les repères, adresse, mémorisation',B.mode==='complet'&&/mode-complet/.test(B.cls)&&B.vis===A.ticks&&/mode=complet/.test(B.hash)&&B.ls==='complet'&&B.pressed==='true',JSON.stringify(B));
 await pg.reload(); await pg.waitForTimeout(1200); ok('mode mémorisé après rechargement',await E(pg,()=>window.__atlas.mode)==='complet');
 // fiche en mode Complet puis Essentiel
 const lk=await E(pg,()=>{ const x=document.querySelector('#panel .list button[data-lk]'); x.click(); return x.dataset.lk; }); await pg.waitForTimeout(500);
 const F1=await E(pg,()=>({fhead:!!document.querySelector('#panel .fhead'),det:[...document.querySelectorAll('#panel details.lay')].filter(d=>d.offsetParent).length,ess:!!(document.querySelector('#panel .ess')&&document.querySelector('#panel .ess').offsetParent)}));
 ok('fiche en Complet : rubriques visibles, résumé Essentiel masqué',F1.fhead&&F1.det>0&&!F1.ess,JSON.stringify(F1));
 await E(pg,()=>document.querySelector('#modesw [data-mode="essentiel"]').click()); await pg.waitForTimeout(600);
 const F2=await E(pg,()=>({det:[...document.querySelectorAll('#panel details.lay')].filter(d=>d.offsetParent).length,ess:!!(document.querySelector('#panel .ess')&&document.querySelector('#panel .ess').offsetParent),facts:[...document.querySelectorAll('#panel .facts .fact')].filter(d=>d.offsetParent).length,adv:[...document.querySelectorAll('.adv')].filter(d=>d.offsetParent).length,h2:!!document.querySelector('#panel .fhead h2'),bad:/undefined|NaN|\[object/.test(document.querySelector('#panel').innerHTML)}));
 ok('fiche en Essentiel : nom, 2 faits au plus, résumé, rubriques et calques avancés masqués',F2.h2&&F2.det===0&&F2.ess&&F2.facts<=2&&F2.adv===0&&!F2.bad,JSON.stringify(F2));
 await E(pg,()=>document.querySelector('.essmore').click()); await pg.waitForTimeout(400); ok('« Tout afficher » repasse en Complet',await E(pg,()=>window.__atlas.mode)==='complet');
 // ---------- 3. liens profonds ----------
 await pg.waitForTimeout(700); const h1=await E(pg,()=>location.hash); ok('adresse tenue à jour (fiche, mode)',/fiche=/.test(h1)&&/mode=complet/.test(h1)&&/annee=/.test(h1),h1);
 await E(pg,()=>{ const r=document.querySelector('#range'); r.value=1453; r.dispatchEvent(new Event('input',{bubbles:true})); }); await pg.waitForTimeout(700);
 ok('adresse : année mise à jour',/annee=1453/.test(await E(pg,()=>location.hash)));
 await pg.context().grantPermissions(['clipboard-read','clipboard-write']).catch(()=>{}); await E(pg,()=>document.querySelector('#uxlink').click()); await pg.waitForTimeout(400);
 const clip=await E(pg,()=>navigator.clipboard.readText().catch(()=>'' )); ok('« Copier le lien » : lien avec année et mode',/#annee=1453/.test(clip)&&/mode=/.test(clip)||clip==='',clip);
 const ref=await E(pg,()=>window.__atlas.sel&&window.__atlas.sel.ref); await pg.context().close();
 const evk=A.ev.find(k=>+k.split('|')[0]>1200), [evy]=evk.split('|');
 pg=await open('annee=1453&mode=complet',{premiere:true}); let L=await E(pg,()=>({y:+document.querySelector('#range').value,mode:window.__atlas.mode,intro:document.body.classList.contains('intro'),play:window.__atlas.playState().playing}));
 ok('#annee=1453&mode=complet : année placée, mode lu, ni introduction ni lecture automatique',L.y===1453&&L.mode==='complet'&&!L.intro&&!L.play,JSON.stringify(L)); await pg.context().close();
 pg=await open('annee='+evy+'&fiche='+encodeURIComponent(ref)+'&mode=essentiel'); L=await E(pg,()=>({y:+document.querySelector('#range').value,fiche:window.__atlas.sel&&window.__atlas.sel.ref,fhead:!!document.querySelector('#panel .fhead'),mode:window.__atlas.mode}));
 ok('#fiche=<id> : fiche ouverte',L.fiche===ref&&L.fhead&&L.mode==='essentiel'&&L.y===+evy,JSON.stringify(L)); await pg.context().close();
 pg=await open(''); const slug=await E(pg,k=>{ const i=window.__atlas.evKeys().indexOf(k); return i; },evk); await pg.context().close();
 const mk=k=>k.split('|')[0]+'-'+k.split('|').slice(1).join('|').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
 pg=await open('evenement='+mk(evk)+'&mode=complet'); L=await E(pg,()=>({y:+document.querySelector('#range').value,card:!document.querySelector('#evcard').hidden,key:document.querySelector('#evcard').dataset.key,play:window.__atlas.playState().playing,go:!!document.querySelector('#evgo')}));
 ok('#evenement=<clé> : année placée et carton ouvert, sans lecture',L.card&&L.key===evk&&L.y===+evy&&!L.play&&!L.go,JSON.stringify(L)+' attendu '+evk);
 await pg.waitForTimeout(600); ok('adresse : événement reflété',new RegExp('evenement='+mk(evk).replace(/[-]/g,'\\-')).test(await E(pg,()=>decodeURIComponent(location.hash)))); await pg.context().close();
 pg=await open('a=1500&s='+encodeURIComponent(ref)); L=await E(pg,()=>({y:+document.querySelector('#range').value,fiche:window.__atlas.sel&&window.__atlas.sel.ref})); ok('anciens liens (#a=…&s=…) encore lus',L.y===1500&&L.fiche===ref,JSON.stringify(L));
 // passerelles
 await E(pg,()=>document.querySelector('#atlasb').click()); await pg.waitForTimeout(200);
 const M=await E(pg,()=>[...document.querySelectorAll('#atlasmenu a[data-atlas]:not([aria-current]):not(.ak-menu__pied a):not(.ak-link--accueil)')].map(a=>a.dataset.atlas+'→'+a.getAttribute('href')+'|'+a.target+'|'+a.rel));
 ok('menu de l\'atlas : entrée « Accueil » vers le choix des explorations',await E(pg,()=>{ const a=document.querySelector('#atlasmenu a.ak-link--accueil'); return !!a&&/#explorer(&|$)/.test(a.getAttribute('href')||''); }));
 ok('menu de l\'atlas : accueil, film et cinq autres cartes à la même année',M.length===7&&M.filter(x=>/[#&]annee=1500/.test(x)).length===5&&M.every(x=>/\|_blank\|noopener/.test(x))&&M.some(x=>x.startsWith('accueil→'))&&M.some(x=>x.startsWith('antiquite→')),M.join(' ; '));
 await E(pg,()=>{ document.querySelector('#atlasb').click(); document.querySelector('#resume').click(); }); await pg.waitForTimeout(700);
 ok('film d\'avant l\'an 1000 : carton à droite et frise des scènes',await E(pg,()=>!document.querySelector('#icarton').hidden&&!document.querySelector('#ifrise').hidden&&document.querySelectorAll('#ifScenes button').length>3));
 await E(pg,()=>{ const b=document.querySelectorAll('#ifScenes button'); b[b.length-1].click(); }); await pg.waitForTimeout(500);
 ok('film d\'avant l\'an 1000 : dernière scène → lien vers le film antique',await E(pg,()=>!!document.querySelector('#icPlus a[data-atlas="antiquite"]')));
 await E(pg,()=>document.querySelector('#ifScenes button').click()); await pg.waitForTimeout(400);
 ok('film d\'avant l\'an 1000 : retour à la scène 1 par la frise',await E(pg,()=>/^Scène 1 \//.test(document.querySelector('#icNum').textContent)));
 await E(pg,()=>window.__atlas.setMode('essentiel')); await pg.waitForTimeout(300);
 ok('film d\'avant l\'an 1000 : changement de mode sans casser le film',await E(pg,()=>document.body.classList.contains('intro')&&!document.querySelector('#icarton').hidden&&!document.querySelector('#icPlus .ion')));
 await E(pg,()=>window.__atlas.setMode('complet')); await pg.waitForTimeout(200);
 ok('film d\'avant l\'an 1000 : titre et texte du carton remplis',await E(pg,()=>document.querySelector('#icTitre').textContent.trim().length>3&&document.querySelector('#icTexte').textContent.trim().length>20));
 ok('film d\'avant l\'an 1000 : bouton « Passer le film » dans la frise',await E(pg,()=>{const b=document.querySelector('#ifFin');return !!b&&b.getBoundingClientRect().width>=36&&!!b.querySelector('svg')}));
 await pg.click('#ifFin'); await pg.waitForTimeout(300);
 const urls=[...new Set(html.match(/https:\/\/claude\.ai\/artifact\/[A-Za-z0-9]+/g)||[])]; const multi=urls.filter(u=>html.split(u).length-1!==1);
 ok('URL de l\'atlas : huit, une seule occurrence de chacune (objet ATLAS_LINKS)',urls.length===8&&!multi.length,urls.length+' URL, répétées : '+multi);
 // ---------- 4. recherche ----------
 const nom=await E(pg,()=>{ const b=document.querySelector('#panel .list button[data-lk]'); return b?b.textContent.trim():''; });
 await pg.fill('#q',nom.slice(0,Math.max(4,Math.min(nom.length,12)))); await pg.waitForTimeout(300); const nh=await E(pg,()=>document.querySelectorAll('#sres .hit').length); await pg.keyboard.press('Enter'); await pg.waitForTimeout(900);
 ok('recherche : résultats, Entrée ouvre le premier',nh>0&&await E(pg,()=>!!document.querySelector('#panel .fhead')||!document.querySelector('#evcard').hidden||document.body.classList.contains('filming')),nom+' → '+nh);
 await E(pg,()=>{ if(window.__atlas.film) document.querySelector('#fbx').click(); const c=document.querySelector('#pclose'); if(c) c.click(); const x=document.querySelector('#evx'); if(x) x.click(); });
 // ---------- 5. visites guidées ----------
 if(A.tours.length){ await E(pg,()=>window.__atlas.tourGo(0,0)); await pg.waitForTimeout(500); let steps=0, guard=0;
  while(guard++<40){ const t=await E(pg,()=>{ const c=document.querySelector('.uxtour'); if(!c||c.hidden) return null; const n=c.querySelector('[data-d="1"]'); const s={txt:c.textContent.length,bad:/undefined|NaN/.test(c.innerHTML),last:n&&n.textContent.trim()==='Terminer'}; n.click(); return s; }); if(!t) break; steps++; if(t.bad){ steps=-99; break; } await pg.waitForTimeout(250); }
  ok('visites guidées : première visite déroulée jusqu\'au bout ('+A.tours.length+' visite(s))',steps>3&&await E(pg,()=>document.querySelector('.uxtour').hidden),steps);
  await pg.context().close(); pg=await open('visite='+encodeURIComponent(A.tours[0]||'0')+'&etape=2&mode=complet',{attente:2200}); L=await E(pg,()=>({t:window.__atlas.tour,vis:!document.querySelector('.uxtour').hidden})); ok('#visite=<id>&etape=2 : visite ouverte à la deuxième étape',A.tours[0]?(L.vis&&L.t&&L.t.i===1):true,JSON.stringify(L)); }
 else ok('visites guidées : aucune visite dans cette construction (bouton masqué)',await E(pg,()=>![...document.querySelectorAll('header .btn')].some(b=>/^Visites/.test(b.textContent))));
 await pg.context().close();
 // ---------- 6. images ----------
 if(FX){ const keys=A.imgs.filter(k=>!k.startsWith('fiche:')), fk=A.imgs.find(k=>k.startsWith('fiche:'));
  pg=await open('evenement='+mk(keys[0])+'&mode=complet',{attente:2000}); let I=await E(pg,()=>{ const f=document.querySelector('#evcard figure.aimg'); if(!f) return null; const im=f.querySelector('img'); return {ok:f.classList.contains('ok'),alt:im.alt,lazy:im.loading,cap:f.querySelector('figcaption').textContent,link:!!f.querySelector('figcaption a[href*="commons.wikimedia.org"]'),first:document.querySelector('#evcard').firstElementChild===f,h:f.getBoundingClientRect().height}; });
  ok('image d\'événement : en tête du carton, alt, crédit, licence, lien, chargement paresseux',I&&I.ok&&I.alt&&I.lazy==='lazy'&&/Image d'essai · Domaine public/.test(I.cap)&&I.link&&I.first&&I.h>60,JSON.stringify(I)); await pg.context().close();
  pg=await open('evenement='+mk(keys[1])+'&mode=complet',{attente:2000}); I=await E(pg,()=>({card:!document.querySelector('#evcard').hidden,fig:!!document.querySelector('#evcard figure.aimg'),h3:!!document.querySelector('#evcard h3')})); ok('image introuvable : le bloc disparaît, le carton reste',I.card&&!I.fig&&I.h3,JSON.stringify(I)); await pg.context().close();
  pg=await open('annee=1500&fiche='+encodeURIComponent(fk.slice(6))+'&mode=essentiel',{attente:2000}); I=await E(pg,()=>{ const f=document.querySelector('#panel figure.aimg'); return f?{ok:f.classList.contains('ok'),cap:f.querySelector('figcaption').textContent}:null; }); ok('image de fiche (clé fiche:<id>)',I&&I.ok&&/Domaine public/.test(I.cap),JSON.stringify(I)); await pg.context().close(); }
 // ---------- 7. Deux mondes ----------
 pg=await open('annee=1700&mode=complet'); const hasTw=await E(pg,()=>!!document.querySelector('#twb'));
 if(hasTw){ await E(pg,()=>document.querySelector('#twb').click()); await pg.waitForTimeout(700);
  const T=await E(pg,()=>({on:document.body.classList.contains('twon'),tw:!!(document.querySelector('.tw')&&document.querySelector('.tw').offsetParent),labs:[...document.querySelectorAll('.tw .lab')].map(l=>l.textContent),n:document.querySelectorAll('.tw button').length,x:document.querySelectorAll('.tw button.x').length,c:(document.querySelector('.twc')||{}).textContent||'',radio:document.querySelector('input[name="fillmode"]:checked').value,rl:!document.querySelector('#fmautl').hidden}));
  ok('Deux mondes : frise double, compteur, remplissage « aut »',T.on&&T.tw&&T.n>10&&/%/.test(T.c)&&T.radio==='aut'&&T.rl,JSON.stringify(T).slice(0,300));
  if(/const TWCFG=/.test(html)) ok('Deux mondes : libellés de TWCFG',T.labs.length>=2&&T.labs.every(l=>l.trim().length>2)&&(!/\(essai\)"/.test(html)||/essai/.test(T.labs.join(' '))),T.labs.join(' | '));
  await E(pg,()=>document.querySelector('.tw button').click()); await pg.waitForTimeout(500); const cx=await E(pg,()=>{ const c=document.querySelector('#evcard'); const r=c.getBoundingClientRect(); return {vis:!c.hidden,left:r.left,w:r.width}; }); ok('Deux mondes : clic sur un repère → carton placé',cx.vis&&cx.w>100,JSON.stringify(cx));
  await E(pg,()=>{ document.querySelector('#evx').click(); document.querySelector('#twb').click(); }); await pg.waitForTimeout(400); ok('Deux mondes : retour à l\'affichage politique',await E(pg,()=>!document.body.classList.contains('twon')&&document.querySelector('input[name="fillmode"]:checked').value==='pol')); }
 else ok('Deux mondes : inactif sans champ aut (option de remplissage masquée)',await E(pg,()=>document.querySelector('#fmautl').hidden&&!document.querySelector('.tw')));
 await pg.context().close();
 // ---------- 8. téléphone 390×844 ----------
 // ---- M2 : habillage, centre d'exploration, frise, fin de frise ----
 pg=await open('annee=1500&mode=complet');
 let Z=await E(pg,()=>{ const r=q=>{ const e=document.querySelector(q); return e&&e.offsetParent?e.getBoundingClientRect():null; }, mw=r('#mapwrap'), pn=r('#panel'), tb=r('footer.timebar'), dk=r('.ctrls'), sv=document.querySelector('#map').getBoundingClientRect();
  return {plein:getComputedStyle(document.querySelector('#map')).overflow==='visible'&&mw.width>300&&mw.height>200, libre:!!(mw&&pn&&tb&&dk&&mw.right<=pn.left+1&&mw.bottom<=tb.top+1&&mw.left>=dk.right-1), dock:['m2hubb','lay','zin','zout','zreset','info'].every(i=>{ const e=document.getElementById(i); return e&&e.offsetParent&&e.getAttribute('aria-label')&&e.querySelector('svg'); }), kit:typeof akIcon==='function'&&typeof atlasProgress==='object'&&!!document.querySelector('.ak-menu #atlasb')}; });
 ok('M2 : carte plein écran, zone utile dégagée de la fiche, du dock et de la frise',Z.plein&&Z.libre,JSON.stringify(Z)); ok('M2 : dock (icônes du kit, libellés) et menu du kit',Z.dock&&Z.kit,JSON.stringify(Z));
 await E(pg,()=>document.querySelector('#m2hubb').click()); await pg.waitForTimeout(300);
 Z=await E(pg,()=>{ const h=document.querySelector('#m2hub'); return {ouvert:!h.hidden,cartes:[...h.querySelectorAll('.ak-feature')].map(f=>f.dataset.f||f.dataset.atlas),outils:h.querySelectorAll('.m2tools [data-f]').length,mode:!!h.querySelector('.modesw [data-mode="essentiel"]'),tours:window.__atlas.tours.length,tw:!!document.querySelector('#twb')}; });
 ok('M2 : centre d\'exploration (visites, Deux mondes, langues, avant l\'an 1000, pays, outils, mode)',Z.ouvert&&Z.cartes.includes('lang')&&Z.cartes.includes('avant')&&Z.cartes.includes('antiquite')&&(!Z.tours||Z.cartes.includes('visites'))&&(!Z.tw||Z.cartes.includes('tw'))&&Z.outils>=8&&Z.mode,JSON.stringify(Z));
 await E(pg,()=>document.querySelector('#m2hub .modesw [data-mode="essentiel"]').click()); await pg.waitForTimeout(400); ok('M2 : bascule de mode depuis le centre',await E(pg,()=>window.__atlas.mode==='essentiel'&&document.querySelector('#modesw [data-mode="essentiel"]').getAttribute('aria-pressed')==='true'));
 if(Z.tours){ await E(pg,()=>document.querySelector('#m2hub [data-f="visites"]').click()); await pg.waitForTimeout(200); const nv=await E(pg,()=>document.querySelectorAll('#m2hub .m2tour').length); await E(pg,()=>document.querySelector('#m2hub .m2tour').click()); await pg.waitForTimeout(1300);
  ok('M2 : liste des visites → visite lancée, centre refermé, progression affichée',nv===Z.tours&&await E(pg,()=>document.querySelector('#m2hub').hidden&&!document.querySelector('.uxtour').hidden&&!!document.querySelector('.uxtour .m2trp')),nv); await E(pg,()=>document.querySelector('.uxtour .tx').click()); }
 else await pg.keyboard.press('Escape');
 await pg.waitForTimeout(200); await E(pg,()=>document.querySelectorAll('#eras button')[2].click()); await pg.waitForTimeout(500);
 ok('M2 : ères cliquables (année placée au début de l\'ère, ère marquée)',await E(pg,()=>{ const b=document.querySelectorAll('#eras button')[2]; return +document.querySelector('#range').value===+b.dataset.y&&b.classList.contains('on'); }));
 await pg.keyboard.press('?'); await pg.waitForTimeout(250); const aide=await E(pg,()=>!document.querySelector('#m2hub').hidden&&!!document.querySelector('#m2hub .m2keys')); await pg.keyboard.press('Escape'); await pg.waitForTimeout(150);
 ok('M2 : « ? » ouvre l\'aide et les raccourcis, Échap referme',aide&&await E(pg,()=>document.querySelector('#m2hub').hidden));
 const th0=await E(pg,()=>document.documentElement.getAttribute('data-theme')); await E(pg,()=>document.querySelector('#m2theme').click()); await pg.waitForTimeout(500);
 ok('M2 : bouton de thème clair / sombre',await E(pg,()=>document.documentElement.getAttribute('data-theme'))==='dark'&&th0!=='dark'); await E(pg,()=>document.querySelector('#m2theme').click());
 await E(pg,()=>document.dispatchEvent(new CustomEvent('atlas:fin'))); await pg.waitForTimeout(1300);
 Z=await E(pg,()=>{ const f=document.querySelector('#m2fin'); return {ouvert:!f.hidden,liens:[...f.querySelectorAll('a[data-atlas]')].map(a=>a.dataset.atlas+'|'+(a.getAttribute('href')||'').split('#')[1]),boutons:f.querySelectorAll('[data-fin]').length}; });
 ok('M2 : fin de frise « La suite » (cinq autres cartes, film, accueil)',Z.ouvert&&Z.liens.length===7&&Z.liens.filter(l=>/[|&]annee=1000/.test(l)).length===5&&Z.boutons>=2,JSON.stringify(Z));
 await E(pg,()=>document.querySelector('#m2fin [data-fin="debut"]').click()); await pg.waitForTimeout(500); ok('M2 : « Revoir depuis l\'an 1000 »',await E(pg,()=>document.querySelector('#m2fin').hidden&&+document.querySelector('#range').value===1000));
 await E(pg,()=>window.__atlas.start()); await pg.waitForTimeout(4200);
 ok('M2 : en lecture, l\'interface s\'efface après 3 s sans geste et revient au mouvement',await E(pg,()=>document.querySelector('.app').classList.contains('ak-idle'))&&await (async()=>{ await pg.mouse.move(300,300); await pg.mouse.move(320,320); await pg.waitForTimeout(150); return E(pg,()=>!document.querySelector('.app').classList.contains('ak-idle')); })()); await E(pg,()=>window.__atlas.stop());
 await pg.context().close();
 pg=await open('',{mobile:true}); let P=await E(pg,()=>{ const vis=e=>e.offsetParent&&getComputedStyle(e).visibility!=='hidden'; const pet=[...document.querySelectorAll('#modesw button,#atlasb,#play,#prevev,#nextev,.ctrls button')].filter(vis).map(e=>{ const r=e.getBoundingClientRect(); return {id:e.id||e.textContent.trim().slice(0,10),w:Math.round(r.width),h:Math.round(r.height),hors:r.right>innerWidth+1||r.left<-1}; });
   return {sw:document.documentElement.scrollWidth,iw:innerWidth,bsw:document.body.scrollWidth,pet:pet.filter(p=>p.h<40||p.w<40||p.hors),msw:vis(document.querySelector('#modesw'))}; });
 ok('téléphone : pas de défilement horizontal',P.sw<=P.iw&&P.bsw<=P.iw,`${P.sw}/${P.bsw} > ${P.iw}`);
 ok('téléphone : bascule de mode visible, cibles principales ≥ 40 px et dans l\'écran',P.msw&&!P.pet.length,JSON.stringify(P.pet));
 await E(pg,()=>{ const s=document.querySelector('#speed'); s.value=s.options[s.options.length-1].value; document.querySelector('#play').click(); }); let seen=[], rep=false;
 for(let i=0;i<3;i++){ try{ await pg.waitForFunction(()=>!document.querySelector('#evcard').hidden&&document.querySelector('#evgo'),null,{timeout:30000}); }catch(e){ break; } const k=await E(pg,()=>document.querySelector('#evcard').dataset.key); if(seen.includes(k)) rep=true; seen.push(k);
  const c=await E(pg,()=>{ const r=document.querySelector('#evcard').getBoundingClientRect(), g=document.querySelector('#evgo').getBoundingClientRect(); return {l:r.left,r:r.right,gh:g.height,gb:g.bottom}; }); if(c.l<-1||c.r>391||c.gb>845) rep='carton hors écran '+JSON.stringify(c); await pg.locator('#evgo').tap(); await pg.waitForTimeout(150); }
 ok('téléphone : lecture, trois « Continuer » sans réapparition, carton dans l\'écran',seen.length===3&&rep===false,seen.join(' ; ')+' '+rep); await pg.context().close();
 ok('aucune erreur de console pendant tous les tests',!errs.length,[...new Set(errs)].slice(0,4).join(' | '));
 const ko=res.filter(r=>!r.ok); if(!args.includes('--bref')||ko.length) for(const r of (args.includes('--bref')?ko:res)) console.log((r.ok?'  ok   ':'  ÉCHEC ')+r.nom+(r.ok?'':' — '+r.detail.slice(0,400)));
 console.log(`${path.basename(path.dirname(page))}/${path.basename(page)} : ${res.length-ko.length}/${res.length} ${ko.length?'ÉCHEC':'OK'}`); await b.close(); process.exit(ko.length?1:0);
})().catch(e=>{ console.error('erreur du test :',e.message.slice(0,500)); process.exit(3); });
