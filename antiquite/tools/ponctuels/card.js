const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();
for(const [n,o] of [['d',{viewport:{width:1280,height:800}}],['m',{...devices['iPhone 13']}]]){ const c=await b.newContext(o); const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/antiquite/build/test.html');await p.waitForTimeout(400);await p.click('#go');
await p.evaluate(()=>{__film.pause();const P=__film.PLANS[5];__film.seek(P.t0+P.move+P.tc+1.5);}); await p.waitForTimeout(800);
await p.screenshot({path:`shots/card_${n}.png`});
// étoile : passage de l'année de Byblos en lecture
await p.evaluate(()=>{const P=__film.PLANS[14];__film.seek(P.t0+P.move+2);__film.play();}); await p.waitForTimeout(3500);
console.log(n,errs); await c.close();}
await b.close();})();
