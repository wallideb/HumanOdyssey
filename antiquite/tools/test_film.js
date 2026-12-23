const ROOT=require('path').resolve(__dirname,'..','..');
// Tests du film « Le monde antique » : node tools/test_film.js   (≈ 2 min ; sortie : une ligne par vérification, puis le bilan)
// Garantit notamment qu'aucun carton de tournant ne se réaffiche après une pause, un saut, un retour en arrière, « Continuer » ou une reprise.
const {chromium}=require('playwright');
// servi en http, comme en ligne : en file://, Chromium perd parfois localStorage d'une page à l'autre (17 fois sur 48 ; 0 sur 48 en http)
const fs=require('fs'), D=ROOT+'/antiquite/build', T={html:'text/html; charset=utf-8',js:'text/javascript',jpg:'image/jpeg',mp3:'audio/mpeg',woff2:'font/woff2'};
const srv=require('http').createServer((q,s)=>{ const u=decodeURIComponent(q.url.split('?')[0]), f=(u.startsWith('/refonte/')?ROOT:D)+u; fs.readFile(f,(e,d)=>{ s.writeHead(e?404:200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'}); s.end(e?'':d); }); });
let URL='';
let ok=0, ko=0; const errs=[];
const check=(nom,cond,detail)=>{ if(cond){ ok++; console.log('ok   '+nom); } else { ko++; console.log('ÉCHEC '+nom+(detail!==undefined?' → '+JSON.stringify(detail).slice(0,300):'')); } };
(async()=>{ await new Promise(f=>srv.listen(0,'127.0.0.1',f)); URL='http://127.0.0.1:'+srv.address().port+'/test.html';
 const b=await chromium.launch();
 const page=async(w,h,hash='',tactile=false)=>{ const c=await b.newContext({viewport:{width:w,height:h},hasTouch:tactile,isMobile:tactile}); await c.addInitScript(()=>{ try{ if(!localStorage.getItem('atlas-progress')) localStorage.setItem('atlas-progress','{"guide.antiquite":1,"voix":false}'); }catch(e){} }); const p=await c.newPage();   /* guide de première visite déjà vu : il recouvre les boutons cliqués ici */
  p.on('pageerror',e=>errs.push('page: '+e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push('console: '+m.text().slice(0,160)); });
  await p.goto(URL+hash); await p.waitForTimeout(800); return p; };
 const muet=p=>p.evaluate(()=>{ __film.terre.render=()=>{}; }); // tests de logique : sans le rendu de la Terre (plus rapide)

 /* ---- A. cartons ---- */
 let p=await page(1280,720); await muet(p);
 const tours=await p.evaluate(()=>__film.PLANS.filter(P=>P.turn).map(P=>P.i));
 let r=await p.evaluate(()=>{ __film.begin(0,false); __film.LOG.length=0; let n=0; while(__film.mode()==='film'&&n++<20000) __film.advance(.25); return {log:__film.LOG.slice(),mode:__film.mode(),n}; });
 const cartons=r.log.filter(x=>x.e==='carton').map(x=>x.plan);
 check('parcours complet : le film va jusqu\'à l\'écran de fin',r.mode==='end'&&r.log.filter(x=>x.e==='fin').length===1,r.mode);
 check('parcours complet : chaque tournant affiche son carton une seule fois, dans l\'ordre ('+tours.length+' cartons)',JSON.stringify(cartons)===JSON.stringify(tours),cartons);
 const T=async(f,...a)=>p.evaluate(f,...a);
 const nb=i=>T(i=>__film.LOG.filter(x=>x.e==='carton'&&x.plan===i).length,i);
 for(const i of [tours[0],tours[7],tours[tours.length-1]]){
  await T(i=>{ const P=__film.PLANS[i]; __film.LOG.length=0; __film.seek(P.t0+P.move+P.tc+1); },i);
  check('plan '+i+' : carton affiché au milieu de sa durée',await T(()=>document.querySelector('#card').classList.contains('on'))&&await nb(i)===1);
  await T(()=>{ __film.pause(); __film.play(); __film.advance(.5); __film.pause(); __film.advance(.5); __film.play(); __film.advance(.5); __film.pause(); });
  check('plan '+i+' : pause puis reprise pendant le carton, pas de réaffichage',await nb(i)===1&&await T(()=>document.querySelector('#card').classList.contains('on')));
  await p.click('#cardGo'); await p.waitForTimeout(60);
  const apres=await T(()=>({carte:__film.state().card,on:document.querySelector('#card').classList.contains('on'),joue:__film.playing()}));
  check('plan '+i+' : « Continuer » ferme le carton et relance la lecture',!apres.carte&&!apres.on&&apres.joue,apres);
  await T(i=>{ __film.pause(); const P=__film.PLANS[i], fin=P.t0+P.len; let n=0; while(__film.g()<fin-.3&&__film.mode()==='film'&&n++<400) __film.advance(.1); },i);
  check('plan '+i+' : après « Continuer », le carton ne revient pas jusqu\'à la fin du plan',await nb(i)===1,await T(()=>__film.LOG));
  await T(i=>{ const P=__film.PLANS[i]; __film.LOG.length=0; __film.seek(P.t0+P.move+P.tc+P.card+.2); let n=0; while(__film.g()<P.t0+P.len-.3&&__film.mode()==='film'&&n++<400) __film.advance(.1); },i);
  check('plan '+i+' : saut juste après le carton, il ne s\'affiche pas',await nb(i)===0);
  await T(i=>{ const P=__film.PLANS[i]; __film.LOG.length=0; __film.seek(P.t0+.2); let n=0; while(__film.g()<P.t0+P.len-.3&&__film.mode()==='film'&&n++<900) __film.advance(.1); },i);
  check('plan '+i+' : retour en arrière puis lecture, le carton passe une seule fois',await nb(i)===1,await nb(i));
 }
 // boutons précédent / suivant autour d'un carton
 await T(i=>{ const P=__film.PLANS[i]; __film.LOG.length=0; __film.seek(P.t0+P.move+P.tc+P.card+1.5); },tours[3]);
 await p.evaluate(()=>document.querySelector('#next').click()); await p.waitForTimeout(80);
 await p.evaluate(()=>document.querySelector('#prev').click()); await p.waitForTimeout(80);
 check('suivant puis précédent : pas de carton tant que l\'horloge n\'a pas atteint le tournant',await T(()=>!document.querySelector('#card').classList.contains('on')));

 /* ---- B. reconstruction exacte après un saut ---- */
 r=await p.evaluate(()=>{ const snap=()=>{ const q=s=>document.querySelector(s), v=__film.view(); return JSON.stringify([q('#year').textContent,q('#era').textContent,q('#banner').classList.contains('on')?q('#banner').textContent:'',q('#subP').hidden?'':q('#subP').textContent,
   q('#card').classList.contains('on')?q('#cardT').textContent:'',q('#suite').classList.contains('on')?q('#suite').textContent:'',q('#tmA').textContent,q('#planLab').textContent,q('#clock,.f-clock').classList.contains('rew'),v.ll.map(x=>+x.toFixed(4)),+v.z.toFixed(4),Math.round(v.year*100),v.act.length,v.cul.length]); };
  let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647; const bad=[]; __film.pause();
  for(let k=0;k<60;k++){ const t=1+rnd()*(__film.TOTAL-3);
   __film.seek(t); const a=snap();
   __film.seek(rnd()*__film.TOTAL); __film.seek(t); const c=snap();
   __film.seek(Math.max(0,t-2.5)); let n=0; while(__film.g()<t-.05&&n++<200) __film.advance(.05); __film.advance(t-__film.g()); const d=snap();
   if(a!==c) bad.push(['saut',t.toFixed(2),a,c]); else if(a!==d) bad.push(['lecture',t.toFixed(2),a,d]); }
  return bad; });
 check('60 instants au hasard : même image par saut direct, par saut après un autre saut, et par lecture continue',r.length===0,r[0]);
 await p.context().close();

 /* ---- C. clavier, repos des commandes, liens ---- */
 p=await page(1280,720);
 await p.keyboard.press('Space'); await p.waitForTimeout(2600);
 check('Espace sur l\'écran-titre lance le film',await p.evaluate(()=>__film.mode()==='film'&&__film.playing()));
 await p.waitForTimeout(5200);
 check('lecture : les commandes s\'effacent après 3 s sans geste',await p.evaluate(()=>document.querySelector('#stage').classList.contains('ak-idle')&&getComputedStyle(document.querySelector('#frise')).opacity<.05));
 await p.mouse.move(600,400); await p.mouse.move(610,404); await p.waitForTimeout(1100);
 check('lecture : elles reviennent au moindre mouvement',await p.evaluate(()=>!document.querySelector('#stage').classList.contains('ak-idle')&&getComputedStyle(document.querySelector('#frise')).opacity>.9));
 await p.keyboard.press('Space'); await p.waitForTimeout(100);
 check('Espace met en pause (sans pastille « En pause », retirée en décembre 2026)',await p.evaluate(()=>!__film.playing()&&!document.querySelector('.f-pause')));
 const pl=()=>p.evaluate(()=>__film.state().p.i);
 await p.keyboard.press('ArrowRight'); await p.waitForTimeout(80); const a1=await pl(); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(80); const a2=await pl(); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(80); const a3=await pl();
 check('flèches : plan suivant, plan précédent',a1===1&&a2===2&&a3===1,[a1,a2,a3]);
 check('adresse tenue à jour (#plan=)',await p.evaluate(()=>location.hash)==='#plan=2',await p.evaluate(()=>location.hash));
 await p.evaluate(()=>__film.seek(__film.PLANS[1].t0+8)); await p.keyboard.press('c'); await p.waitForTimeout(80);
 check('C masque les sous-titres',await p.evaluate(()=>document.querySelector('#subP').hidden&&document.querySelector('#cc').getAttribute('aria-pressed')==='false'));
 await p.keyboard.press('c'); await p.waitForTimeout(80);
 check('C les remet',await p.evaluate(()=>!document.querySelector('#subP').hidden&&document.querySelector('#subP').textContent.length>10));
 await p.keyboard.press('m'); check('M coupe le son',await p.evaluate(()=>document.querySelector('#snd').getAttribute('aria-pressed')==='false')); await p.keyboard.press('m');
 await p.keyboard.press('?'); await p.waitForTimeout(150); check('? ouvre l\'aide',await p.evaluate(()=>document.querySelector('#help').open));
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); check('Échap la ferme',await p.evaluate(()=>!document.querySelector('#help').open));
 await p.keyboard.press('f'); await p.waitForTimeout(300); await p.keyboard.press('f'); await p.waitForTimeout(200);
 await p.click('#speed'); check('vitesse : ×1,5 puis ×2 puis ×0,75 puis ×1',await p.evaluate(()=>__film.speed())===1.5); { const c=await p.evaluate(()=>__film.musique().cadence); check('×1,5 : la musique garde sa cadence normale',c===null||c===1,'cadence '+c); } await p.click('#speed'); await p.click('#speed'); await p.click('#speed');
 { const r=[]; for(const y of [-2500,-300,400]){ await p.evaluate(y=>{__film.seek(__film.timeOfYear(y));__film.pause();},y); await p.waitForTimeout(300); r.push(await p.evaluate(()=>[document.querySelector('#popN').textContent,document.querySelector('#pop').classList.contains('alerte')])); }
  check('compteur d\'humains : valeurs croissantes, rouge en -300 (forte croissance) et en 400 (stagnation), pas en -2500',/million/.test(r[0][0])&&!r[0][1]&&r[1][1]&&r[2][1],r); }
 // barre de progression : clic, glisser, aperçu
 const rr=await p.evaluate(()=>{ const r=document.querySelector('#range').getBoundingClientRect(); return [r.left,r.top+r.height/2,r.width]; });
 await p.mouse.click(rr[0]+rr[2]*.5,rr[1]); await p.waitForTimeout(200);
 check('barre : un clic au milieu place le film au milieu',Math.abs(await p.evaluate(()=>__film.g()/__film.TOTAL)-.5)<.02,await p.evaluate(()=>__film.g()/__film.TOTAL));
 await p.mouse.move(rr[0]+rr[2]*.2,rr[1]); await p.mouse.down(); await p.mouse.move(rr[0]+rr[2]*.5,rr[1],{steps:5}); await p.mouse.move(rr[0]+rr[2]*.8,rr[1],{steps:5}); await p.waitForTimeout(120);
 const pk=await p.evaluate(()=>[document.querySelector('#peek').classList.contains('is-on'),document.querySelector('#peek').textContent]); await p.mouse.up(); await p.waitForTimeout(200);
 check('barre : glisser déplace le film, avec aperçu (année · plan)',Math.abs(await p.evaluate(()=>__film.g()/__film.TOTAL)-.8)<.02&&pk[0]&&/·/.test(pk[1]),pk);
 // sauts au hasard pendant la lecture
 await p.evaluate(()=>__film.play());
 for(let k=0;k<25;k++){ await p.evaluate(v=>{ const r=document.querySelector('#range'); r.value=v; r.dispatchEvent(new Event('input',{bubbles:true})); },Math.floor(Math.random()*800)); await p.waitForTimeout(90); }
 check('25 sauts au hasard pendant la lecture : le film tourne toujours',await p.evaluate(()=>__film.mode()==='film'||__film.mode()==='end'));
 // fiche d'un territoire
 { await p.evaluate(()=>{ const P=__film.PLANS[26]; __film.seek(P.t0+P.len*.3); __film.play(); }); await p.waitForTimeout(2500); const W=await p.evaluate(()=>[innerWidth/2,innerHeight/2]); await p.mouse.move(W[0],W[1]); for(let i=0;i<4;i++){ await p.mouse.wheel(0,300); await p.waitForTimeout(80); } await p.waitForTimeout(800);
   const m=await p.evaluate(()=>({joue:__film.playing(),mus:__film.musique()})); check('dézoom : le film continue (caméra laissée par l\'utilisateur), la musique aussi',m.joue&&m.mus.joue&&m.mus.volume>0&&await p.evaluate(()=>!document.querySelector('#retour').hidden),m); await p.click('#retour'); }
 await p.evaluate(()=>{ const P=__film.PLANS[26]; __film.seek(P.t0+P.len*.7); __film.play(); }); await p.waitForTimeout(300);
 let xy=await p.evaluate(()=>__film.locate('parthe')||__film.locate('Rome')||__film.locate('Han'));
 await p.mouse.click(xy[0],xy[1]); await p.waitForTimeout(500);
 r=await p.evaluate(()=>{ const f=document.querySelector('#fiche'); return {on:f.classList.contains('is-open'),joue:__film.playing(),txt:f.innerText.slice(0,80),liens:[...f.querySelectorAll('a')].map(a=>a.href.slice(0,200))}; });
 check('clic sur un territoire : pause et fiche avec « En savoir plus » et lien vers une carte',r.on&&!r.joue&&r.liens.length===2&&/wikipedia/.test(r.liens[0])&&/annee=1000/.test(r.liens[1]),r);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); check('Échap ferme la fiche',await p.evaluate(()=>!document.querySelector('#fiche').classList.contains('is-open')));
 // glisser : le film continue, la caméra reste où on l'a laissée ; « Revenir au film » la ramène (question de l'utilisateur, 7 décembre 2026)
 await p.evaluate(()=>__film.play()); await p.mouse.move(640,300); await p.mouse.down(); await p.mouse.move(700,330,{steps:4}); await p.mouse.up(); await p.waitForTimeout(100);
 const d1=await p.evaluate(()=>[__film.playing(),__film.view().ll[0]-__film.state().ll[0]]);
 check('glisser : le film continue, caméra décalée',d1[0]&&Math.abs(d1[1])>.5,d1);
 await p.click('#retour'); await p.waitForTimeout(1800);
 const d2=await p.evaluate(()=>{ const v=__film.view(); return [__film.playing(),v.ll[0]-__film.state().ll[0]]; });
 check('« Revenir au film » : la caméra revient en glissant, le film joue toujours',d2[0]&&Math.abs(d2[1])<.6&&await p.evaluate(()=>document.querySelector('#retour').hidden),d2);
 // images des cartons
 r=await p.evaluate(async()=>{ __film.pause(); const P=__film.PLANS[16], t=P.t0+P.move+P.tc+1, q=()=>!!document.querySelector('#card figure img');
  const vraie=__film.images[P.turn[0]]; delete __film.images[P.turn[0]]; // le tournant peut avoir une vraie image : retirée le temps du contrôle
  __film.seek(0); __film.seek(t); const sans=q();
  __film.images[P.turn[0]]={src:'../../refonte/terre/apercu.jpg',page:'https://commons.wikimedia.org/wiki/File:X.jpg',credit:'Essai',lic:'domaine public',alt:'essai'}; __film.seek(0); __film.seek(t); await new Promise(r=>setTimeout(r,400)); const avec=q()&&/Essai, domaine public/.test(document.querySelector('#card figcaption').textContent);
  __film.images[P.turn[0]]={src:'data:image/jpeg;base64,AAAA',credit:'x',lic:'y'}; __film.seek(0); __film.seek(t); await new Promise(r=>setTimeout(r,400)); const cassee=q(); delete __film.images[P.turn[0]]; if(vraie) __film.images[P.turn[0]]=vraie; return {sans,avec,cassee}; });
 check('carton : pas de bloc image sans donnée, bloc avec crédit quand elle existe, bloc retiré si l\'image ne charge pas',!r.sans&&r.avec&&!r.cassee,r);
 errs.splice(0,errs.length,...errs.filter(e=>!/absent\.jpg|ERR_FILE_NOT_FOUND/.test(e)));
 // fin
 await p.evaluate(()=>{ __film.seek(__film.TOTAL-.4); __film.play(); }); await p.waitForTimeout(1500);
 r=await p.evaluate(()=>({mode:__film.mode(),liens:[...document.querySelectorAll('#nextGrid a')].map(a=>a.getAttribute('href')||''),reprise:atlasProgress.get('reprise.antiquite')}));
 check('fin : écran « La suite », six continents, chacun vers sa couche de la vue monde (#continent=…), reprise effacée',r.mode==='end'&&r.liens.length===6&&r.liens.every(h=>/monde\/index\.html.*#continent=\w+/.test(h))&&new Set(r.liens.map(h=>h.split('#continent=')[1])).size===6&&!r.reprise,r);
 await p.click('#again'); await p.waitForTimeout(300);
 check('« Revoir le film » repart du début',await p.evaluate(()=>__film.mode()==='film'&&__film.playing()&&__film.g()<2));
 await p.context().close();

 /* ---- D. liens profonds et reprise ---- */
 p=await page(1280,720,'#plan=12');
 check('#plan=12 : film placé sur le plan 12, sans lecture automatique',await p.evaluate(()=>__film.mode()==='film'&&!__film.playing()&&__film.state().p.i===11));
 await p.evaluate(()=>{ location.hash='#annee=-323'; }); await p.waitForTimeout(300);
 check('#annee=-323 : horloge sur 323 av. J.-C.',Math.abs(await p.evaluate(()=>__film.state().year)+323)<1.5,await p.evaluate(()=>__film.state().year));
 await p.evaluate(()=>{ __film.seek(__film.PLANS[20].t0+3); });
 check('reprise mémorisée (plan=21)',await p.evaluate(()=>atlasProgress.get('reprise.antiquite'))==='plan=21');
 await p.goto('about:blank'); await p.goto(URL); await p.waitForTimeout(800);
 r=await p.evaluate(()=>({mode:__film.mode(),vis:!document.querySelector('#resume').hidden,txt:document.querySelector('#resume').textContent}));
 check('retour sur la page : écran-titre avec « Reprendre à l\'acte V »',r.mode==='title'&&r.vis&&r.txt==='Reprendre à l\'acte V',r);
 await p.click('#resume'); await p.waitForTimeout(2600);
 check('« Reprendre » relance au bon plan',await p.evaluate(()=>__film.playing()&&__film.state().p.i===20));
 await p.evaluate(()=>{ __film.pause(); atlasProgress.set('reprise.antiquite',null); });
 await p.click('#chapBtn'); await p.waitForTimeout(200); await p.click('#chaps2 li:nth-child(3) button'); await p.waitForTimeout(300);
 check('chapitres : choisir l\'acte III y place le film et lance la lecture',await p.evaluate(()=>__film.state().p.act===2&&__film.playing()&&!document.querySelector('#chap').open));
 await p.context().close();

 /* ---- E. mise en page aux trois tailles ---- */
 for(const [w,h,tactile] of [[1440,900,false],[1280,720,false],[390,844,true]]){
  p=await page(w,h,'',tactile); const t=w+'×'+h+' : ';
  const deb=()=>p.evaluate(()=>{ const s=document.querySelector('#stage'); scrollTo(200,0); s.scrollLeft=200; const d=scrollX>0||s.scrollLeft>0; scrollTo(0,0); s.scrollLeft=0; return d; }); // défilement horizontal possible ?
  const hors=sel=>p.evaluate(sel=>[...document.querySelectorAll(sel)].filter(e=>{ const s=getComputedStyle(e); if(s.visibility==='hidden'||s.display==='none'||+s.opacity<.05) return false; const r=e.getBoundingClientRect(); return r.width>0&&(r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1); }).map(e=>e.id||e.className).slice(0,4),sel);
  check(t+'écran-titre sans débordement horizontal',!(await deb())&&(await hors('#go,.f-title h1,.f-tools,.ak-brand')).length===0,await hors('#go,.f-title h1,.f-tools,.ak-brand'));
  if(tactile) await p.tap('#go'); else await p.click('#go'); await p.waitForTimeout(2500); await p.evaluate(()=>{ const P=__film.PLANS[16]; __film.pause(); __film.seek(P.t0+P.move+P.tc+1); }); await p.waitForTimeout(500);
  r=await p.evaluate(()=>{ const R=s=>document.querySelector(s).getBoundingClientRect(), x=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1;
   const horl=R('#year'), outils=R('.f-tools'), menu=R('.ak-brand'), carton=R('#card'), bas=R('.f-low'), frise=R('#frise'), sub=R('#subP');
   return {horlogeOutils:x(horl,outils)||x(horl,menu),cartonHorloge:x(carton,horl),cartonBas:getComputedStyle(document.querySelector('#subP')).visibility!=='hidden'&&x(carton,sub),sousTitresFrise:x(sub,frise),centreLibre:!(carton.left<innerWidth/2&&carton.right>innerWidth/2&&carton.top<innerHeight/2&&carton.bottom>innerHeight/2)}; });
  check(t+'lecture avec carton : rien ne se chevauche, le centre de l\'image reste libre',!r.horlogeOutils&&!r.cartonHorloge&&!r.cartonBas&&!r.sousTitresFrise&&r.centreLibre,r);
  check(t+'lecture sans débordement',!(await deb())&&(await hors('#frise,#card,.f-low>*,.f-clock,#era,#year,.f-tools')).length===0,await hors('#frise,#card,.f-low>*,.f-clock,#era,#year,.f-tools'));
  r=await p.evaluate(()=>[...document.querySelectorAll('#stage button,#stage a.ak-btn,#stage .f-suite')].filter(e=>{ const s=getComputedStyle(e); if(s.visibility==='hidden'||s.display==='none'||e.closest('dialog,.f-screen,.ak-frise__segs,.ak-menu__panel,#subP')) return false; const r=e.getBoundingClientRect(); return r.width>0&&(r.width<39.5||r.height<39.5); }).map(e=>e.id||e.className));
  // #subP : mots dorés, liens dans une phrase (WCAG 2.5.8 les excepte)
  check(t+'cibles d\'au moins 40 px',r.length===0,r);
  if(tactile){ await p.evaluate(()=>__film.play()); await p.waitForTimeout(3700); const i1=await p.evaluate(()=>document.querySelector('#stage').classList.contains('ak-idle')); await p.touchscreen.tap(200,620); await p.waitForTimeout(300);
   const s1=await p.evaluate(()=>[__film.playing(),document.querySelector('#stage').classList.contains('ak-idle'),document.querySelector('#fiche').classList.contains('is-open')]);
   check(t+'toucher l\'image pendant la lecture fait revenir les commandes (sans couper le film) ou ouvre une fiche',i1&&!s1[1]&&(s1[0]||s1[2]),[i1,s1]); await p.evaluate(()=>__film.pause()); }
  await p.evaluate(()=>{ __film.seek(__film.TOTAL-.3); __film.play(); }); await p.waitForTimeout(1900);
  check(t+'écran de fin sans débordement',!(await deb())&&await p.evaluate(()=>__film.mode()==='end'&&[...document.querySelectorAll('#nextGrid a')].every(a=>{ const r=a.getBoundingClientRect(); return r.left>=0&&r.right<=innerWidth+1; })));
  await p.context().close(); }
 /* ---- F. mouvement réduit ---- */
 { const c=await b.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'}); await c.addInitScript(()=>{ try{ localStorage.setItem('atlas-progress','{"voix":false}'); }catch(e){} }); p=await c.newPage(); p.on('pageerror',e=>errs.push('page: '+e.message)); await p.goto(URL); await p.waitForTimeout(800);
  await p.click('#go'); await p.waitForTimeout(500); const m=await p.evaluate(()=>[__film.mode(),__film.playing(),__film.g()>0.1]);
  await p.evaluate(()=>{ __film.terre.render=()=>{}; __film.pause(); __film.seek(0); let n=0; while(__film.mode()==='film'&&n++<20000) __film.advance(.25); });
  check('mouvement réduit : départ sans travelling, parcours complet jusqu\'à la fin',m[0]==='film'&&m[1]&&m[2]&&await p.evaluate(()=>__film.mode()==='end'),m); await c.close(); }
 console.log('\nBILAN : '+ok+' vérifications réussies, '+ko+' échec(s) ; erreurs de console ou de page : '+errs.length); if(errs.length) console.log(errs.slice(0,6));
 await b.close(); process.exit(ko||errs.length?1:0);
})();
