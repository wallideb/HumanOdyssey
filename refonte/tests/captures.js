// Série de captures d'une carte : node refonte/tests/captures.js <page.html> <carte> [noms séparés par des virgules]
// Sorties : refonte/captures/carte-<carte>-<nom>.png ; affiche les erreurs de console et quelques mesures.
// Les images de Wikimedia (injoignable ici) sont remplacées par une image locale pour contrôler la mise en page.
const {chromium}=require('playwright'), path=require('path'), fs=require('fs');
const [page,carte,only]=process.argv.slice(2); const want=only?only.split(','):null;
const OUT=path.resolve(__dirname,'../captures'), IMG=fs.readFileSync(path.resolve(__dirname,'../terre/apercu.jpg'));
const S=[ // [nom, {mobile,sombre,w,h,hash}, action(pg)]
 ['accueil',{w:1440,h:900,hash:'mode=essentiel'},null],
 ['lecture',{w:1440,h:900,sombre:1,hash:'mode=essentiel'},async pg=>{ await pg.evaluate(()=>window.__atlas.start()); await pg.waitForSelector('#evgo',{timeout:60000}); await pg.waitForTimeout(1500); }],
 ['carton-image',{w:1280,h:720,hash:'mode=complet'},async pg=>{ const k=await pg.evaluate(()=>{ const A=window.__atlas, ks=(Array.isArray(A.images)?A.images:Object.keys(A.images||{})).filter(k=>!k.startsWith('fiche:')); const all=A.evKeys(); return ks.find(k=>all.includes(k))||all[Math.floor(all.length/2)]; }); await pg.evaluate(k=>{ const [y]=k.split('|'); window.__atlas.setYear(+y); const b=[...document.querySelectorAll('#ticks button')].find(b=>b.getAttribute('aria-label').startsWith(k.replace('|',' : '))); if(b) b.click(); },k); await pg.waitForTimeout(1800); }],
 ['fiche-essentiel',{w:1440,h:900,hash:'annee=1500&mode=essentiel'},async pg=>{ await pg.evaluate(()=>document.querySelector('#panel .list button').click()); await pg.waitForTimeout(900); }],
 ['fiche-complet',{w:1280,h:720,sombre:1,hash:'annee=1500&mode=complet'},async pg=>{ await pg.evaluate(()=>{ const I=window.__atlas.images||[], f=(Array.isArray(I)?I:Object.keys(I)).find(k=>k.startsWith('fiche:')); if(f) window.__atlas.gotoRef(f.slice(6)); else document.querySelector('#panel .list button').click(); }); await pg.waitForTimeout(1200); }],
 ['centre',{w:1440,h:900,sombre:1,hash:'annee=1650&mode=essentiel'},async pg=>{ await pg.evaluate(()=>document.querySelector('#m2hubb').click()); await pg.waitForTimeout(600); }],
 ['visites',{w:1280,h:720,hash:'annee=1650&mode=essentiel'},async pg=>{ await pg.evaluate(()=>document.querySelector('#m2tourb').click()); await pg.waitForTimeout(600); }],
 ['visite',{w:1440,h:900,hash:'mode=essentiel'},async pg=>{ await pg.evaluate(()=>window.__atlas.tourGo(0,1)); await pg.waitForTimeout(2200); }],
 ['deux-mondes',{w:1440,h:900,hash:'annee=1850&mode=complet'},async pg=>{ await pg.evaluate(()=>{ const b=document.querySelector('#twb'); if(b) b.click(); }); await pg.waitForTimeout(1200); }],
 ['langues',{w:1280,h:720,sombre:1,hash:'annee=1500&mode=complet'},async pg=>{ await pg.evaluate(()=>document.querySelector('#langbtn').click()); await pg.waitForTimeout(1500); }],
 ['sombre',{w:1280,h:720,sombre:1,hash:'annee=1800&mode=complet'},null],
 ['fin',{w:1280,h:720,hash:'annee=2000&mode=essentiel'},async pg=>{ await pg.evaluate(()=>document.dispatchEvent(new CustomEvent('atlas:fin'))); await pg.waitForTimeout(1600); }],
 ['intro',{w:1280,h:720,hash:'mode=essentiel'},async pg=>{ await pg.evaluate(()=>document.querySelector('#resume').click()); await pg.waitForTimeout(2600); }],
 ['telephone',{mobile:1,hash:'mode=essentiel'},null],
 ['telephone-carton',{mobile:1,sombre:1,hash:'mode=essentiel'},async pg=>{ await pg.evaluate(()=>window.__atlas.start()); await pg.waitForSelector('#evgo',{timeout:60000}); await pg.waitForTimeout(1500); }],
 ['telephone-fiche',{mobile:1,hash:'annee=1500&mode=essentiel'},async pg=>{ await pg.evaluate(()=>{ document.querySelector('#info').click(); }); await pg.waitForTimeout(500); await pg.evaluate(()=>document.querySelector('#panel .list button').click()); await pg.waitForTimeout(900); }],
 ['telephone-centre',{mobile:1,sombre:1,hash:'annee=1650&mode=complet'},async pg=>{ await pg.evaluate(()=>document.querySelector('#m2hubb').click()); await pg.waitForTimeout(600); }],
];
(async()=>{ const b=await chromium.launch(); let bad=0;
 for(const [nom,o,act] of S){ if(want&&!want.includes(nom)) continue;
  const ctx=await b.newContext(Object.assign(o.mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:o.w,height:o.h}},{deviceScaleFactor:1,colorScheme:o.sombre?'dark':'light'}));
  const pg=await ctx.newPage(), errs=[]; pg.on('pageerror',e=>errs.push(String(e).slice(0,200))); pg.on('console',m=>{ if(m.type()==='error'&&!/Failed to load resource|net::ERR/.test(m.text())) errs.push(m.text().slice(0,200)); });
  await pg.route(/upload\.wikimedia\.org/,r=>r.fulfill({body:IMG,contentType:'image/jpeg'}));
  await pg.addInitScript(()=>{ try{ for(const k of ['asie','afrique','amsud','amnord','europe','oceanie']) localStorage.setItem(k+'-intro-vue','1'); localStorage.setItem('ux-aide','1'); localStorage.setItem('m2-hub','1'); }catch(e){} });
  try{ await pg.goto('file://'+path.resolve(page)+(o.hash?'#'+o.hash:'')); await pg.waitForTimeout(2000); if(act) await act(pg);
   const m=await pg.evaluate(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth,petit:[...document.querySelectorAll('.app *')].filter(e=>e.offsetParent&&e.childElementCount===0&&e.textContent.trim()&&parseFloat(getComputedStyle(e).fontSize)<12.4&&parseFloat(getComputedStyle(e).fontSize)>0&&!e.closest('svg')).slice(0,4).map(e=>e.tagName+'.'+e.className+':'+getComputedStyle(e).fontSize)}));
   await pg.screenshot({path:path.join(OUT,`carte-${carte}-${nom}.png`)});
   const pb=(m.sw>m.iw?[`défilement horizontal ${m.sw}>${m.iw}`]:[]).concat(m.petit.length?['texte < 12,5 px : '+m.petit.join(' ')]:[]).concat(errs);
   if(pb.length){ bad++; console.log(`[${nom}] `+pb.join(' | ')); } else console.log(`[${nom}] ok`);
  }catch(e){ bad++; console.log(`[${nom}] ÉCHEC ${String(e).slice(0,160)} ${errs.join(' | ')}`); }
  await ctx.close(); }
 await b.close(); process.exit(bad?1:0); })();
