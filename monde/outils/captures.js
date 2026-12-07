// Captures et contrôles de la vue monde : node monde/outils/captures.js [europe|asie|…] [bureau|tel|tous] [dossier]   (dossier : monde/build/captures/<carte>)
// Parcours : choix du continent → vol → question → résumé (deux captures par scène) → fin. Erreurs console comptées.
const ROOT=require('path').resolve(__dirname,'../..'), fs=require('fs'), path=require('path'), http=require('http');
const {chromium,devices}=require('playwright');
const carte=process.argv[2]||'europe', vues=(process.argv[3]||'tous')==='tous'?['bureau','tel']:[process.argv[3]], OUT=process.argv[4]||ROOT+'/monde/build/captures/'+carte;
fs.mkdirSync(OUT,{recursive:true}); const B=ROOT+'/monde/build';
const srv=http.createServer((q,s)=>{ const f=path.join(B,decodeURIComponent(q.url.split('?')[0].split('#')[0])); fs.readFile(f,(e,d)=>{ if(e){ s.writeHead(404); s.end(); return; } s.writeHead(200,{'content-type':f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.jpg')?'image/jpeg':f.endsWith('.woff2')?'font/woff2':f.endsWith('.js')?'text/javascript':'audio/mpeg'}); s.end(d); }); });
(async()=>{ await new Promise(r=>srv.listen(0,r)); const U='http://127.0.0.1:'+srv.address().port+'/monde-test.html';
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader']}); let ko=0;
 for(const v of vues){ const ctx=await b.newContext(v==='tel'?{...devices['iPhone 13'],deviceScaleFactor:1}:{viewport:{width:1440,height:900}}); const p=await ctx.newPage(); const errs=[];
  p.on('pageerror',e=>errs.push(String(e).slice(0,200))); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text().slice(0,200)); });
  await p.route(/fonts\.g/,r=>r.abort()); await p.route(/(commons|upload)\.wikimedia\.org/,r=>r.fulfill({status:200,contentType:'image/jpeg',body:fs.readFileSync(ROOT+'/refonte/terre/apercu.jpg')}));   // images des scènes : image d'essai locale
  await p.goto(U+'?gl=force'); await p.waitForTimeout(1500); const shot=async n=>p.screenshot({path:`${OUT}/${v}-${n}.png`});
  await shot('00-choix');
  // ordre des boutons : celui du moteur ; un autre continent que la couche ouverte recharge la page sur sa couche, puis la caméra vole
  await p.click('#conts button >> nth='+['europe','afrique','asie','amnord','amsud','oceanie'].indexOf(carte));
  await p.waitForFunction(c=>window.__film&&__film.FILM.carte===c&&__film.mode()==='vol',carte,{timeout:15000}); await p.waitForTimeout(900); await shot('01-vol'); await p.waitForTimeout(2200); await shot('02-question');
  const mode=await p.evaluate(()=>__film.mode()); if(mode!=='ask'){ ko++; console.log('KO mode après le vol :',mode); }
  await p.click('#go'); await p.waitForTimeout(2600);
  const N=await p.evaluate(()=>__film.PLANS.length);
  for(let i=0;i<N;i++){ for(const [k,f] of [['a',.12],['b',.6]]){ await p.evaluate(([i,f])=>{ const P=__film.PLANS[i]; __film.pause(); __film.seek(P.t0+P.move+(P.dur-P.move)*f); },[i,f]); await p.waitForTimeout(350); await shot(`${10+i}-scene${i+1}${k}`); } }
  await p.evaluate(()=>{ __film.seek(__film.TOTAL-2); __film.play(); __film.advance(3); }); await p.waitForTimeout(1800); await shot('90-fin');
  const fin=await p.evaluate(()=>__film.mode()); if(fin!=='end'){ ko++; console.log('KO fin :',fin); }
  const tot=await p.evaluate(()=>__film.TOTAL); console.log(v,'durée',Math.floor(tot/60)+' min '+Math.round(tot%60)+' s','erreurs console',errs.length,errs.slice(0,3).join(' | ')); if(errs.length) ko++;
  await ctx.close(); }
 await b.close(); srv.close(); console.log(ko?'ÉCHECS '+ko:'TOUT PASSE'); process.exitCode=ko?1:0; })();
