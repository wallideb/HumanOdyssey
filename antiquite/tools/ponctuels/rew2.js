const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();
for(const [n,o] of [['d',{viewport:{width:1100,height:760}}],['m',{...devices['iPhone 13']}]]){ const c=await b.newContext(o); const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/antiquite/build/test.html');await p.waitForTimeout(400);await p.click('#go');
await p.evaluate(()=>{const P=__film.PLANS[11];__film.seek(P.t0+.05);__film.play();}); await p.waitForTimeout(1400);
await p.screenshot({path:`shots/rew_${n}.png`}); console.log(n,errs); await c.close();}
await b.close();})();
