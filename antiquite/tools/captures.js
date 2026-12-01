const ROOT=require('path').resolve(__dirname,'..','..');
// Captures du film : node tools/captures.js <largeur> <hauteur> <suffixe> [noms…]   (noms : titre lecture carton fiche barre fin reprise aide repos chapitres)
const {chromium}=require('playwright');(async()=>{
 const [,,w='1440',h='900',suf='1440',...noms]=process.argv; const veut=n=>!noms.length||noms.includes(n);
 // FILM_URL=http://localhost:8765/test.html?gl=force FILM_GL=1 : rendu WebGL émulé (lent), servi en HTTP pour les textures fines
 const OUT=ROOT+'/refonte/captures/film-', URL=process.env.FILM_URL||'file://'+ROOT+'/antiquite/build/test.html';
 const b=await chromium.launch(process.env.FILM_GL?{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}:{}); const ctx=await b.newContext({viewport:{width:+w,height:+h},deviceScaleFactor:1,hasTouch:+w<500,isMobile:+w<500});
 const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text().slice(0,160)); });
 const shot=async n=>{ await p.screenshot({path:OUT+n+'-'+suf+'.png'}); console.log('capture',n); };
 const at=async(i,f,jouer)=>{ await p.evaluate(([i,f,jouer])=>{ const P=__film.PLANS[i]; __film.seek(P.t0+P.len*f); if(jouer) __film.play(); else __film.pause(); },[i,f,jouer]); await p.waitForTimeout(process.env.FILM_GL?5000:700); };
 await p.goto(URL); await p.waitForTimeout(process.env.FILM_GL?9000:1000);
 if(veut('titre')) await shot('titre');
 if(veut('reprise')){ await p.evaluate(()=>atlasProgress.set('reprise.antiquite','plan=17')); await p.reload(); await p.waitForTimeout(1000); await shot('reprise'); await p.evaluate(()=>atlasProgress.set('reprise.antiquite',null)); }
 await p.evaluate(()=>{ __film.images["Chute de Ninive"]={src:"../../refonte/terre/apercu.jpg",page:"https://commons.wikimedia.org/wiki/File:Exemple.jpg",credit:"Image d'essai locale",lic:"domaine public",alt:"Image d'essai"}; __film.begin(0,false); });
 if(veut('lecture')){ await at(10,.45,true); await p.mouse.move(+w/2,+h/2); await p.waitForTimeout(250); await shot('lecture'); }
 if(veut('repos')){ await at(27,.5,true); await p.mouse.move(+w/2,+h/2+3); await p.waitForTimeout(3900); await shot('repos'); }
 if(veut('carton')){ await p.evaluate(()=>{ const P=__film.PLANS[16]; __film.seek(P.t0+1); __film.seek(P.t0+P.move+P.tc+1.6); __film.play(); }); await p.waitForTimeout(900); await p.mouse.move(+w/2,+h/2); await shot('carton'); }
 if(veut('fiche')){ await at(26,.7,false); const xy=await p.evaluate(()=>__film.locate('parthe')||__film.locate('Rome')||__film.locate('Han')); if(+w<500) await p.touchscreen.tap(xy[0],xy[1]); else await p.mouse.click(xy[0],xy[1]); await p.waitForTimeout(700); console.log('fiche :',await p.evaluate(()=>document.querySelector('#fiche').innerText.replace(/\n+/g,' | ').slice(0,200))); await shot('fiche'); await p.keyboard.press('Escape'); }
 if(veut('barre')){ await at(22,.5,false); const r=await p.evaluate(()=>{const r=document.querySelector('#rule').getBoundingClientRect();return [r.left,r.top,r.width,r.height];}); await p.mouse.move(r[0]+r[2]*.36,r[1]+r[3]/2); await p.waitForTimeout(400); await shot('barre'); }
 if(veut('bandeau')){ await p.evaluate(()=>{ const P=__film.PLANS[8]; __film.seek(P.t0+1.6); __film.pause(); }); await p.waitForTimeout(900); await shot('bandeau'); }
 if(veut('aide')){ await at(5,.3,false); await p.keyboard.press('?'); await p.waitForTimeout(400); await shot('aide'); await p.keyboard.press('Escape'); }
 if(veut('chapitres')){ await at(5,.3,false); await p.click('#chapBtn'); await p.waitForTimeout(400); await shot('chapitres'); await p.keyboard.press('Escape'); }
 if(veut('fin')){ await p.evaluate(()=>{ __film.seek(__film.TOTAL-.3); __film.play(); }); await p.waitForTimeout(2600); await shot('fin'); }
 console.log('erreurs',errs.length,errs.slice(0,4)); await b.close(); })();
