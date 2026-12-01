const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();
const ctxs=[['desk',{viewport:{width:1280,height:800}}],['phone',{...devices['iPhone 13']}]];
for(const [n,o] of ctxs){ const c=await b.newContext(o); const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file:///home/claude/antiquite/build/test.html'); await p.waitForTimeout(600);
 await p.screenshot({path:`shots/ui_${n}_start.png`});
 await p.click('#go'); await p.evaluate(()=>{__film.pause(); const P=__film.PLANS[13]; __film.seek(P.t0+P.dur+1.5);}); await p.waitForTimeout(700);
 await p.screenshot({path:`shots/ui_${n}_card.png`});
 await p.evaluate(()=>{ const P=__film.PLANS[1]; __film.seek(P.t0+1.0); }); await p.waitForTimeout(400);
 await p.screenshot({path:`shots/ui_${n}_move.png`});
 console.log(n,'scrollW',await p.evaluate(()=>document.documentElement.scrollWidth),'errs',errs);
 await c.close(); }
await b.close();})();
