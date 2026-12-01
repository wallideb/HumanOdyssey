const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/antiquite/build/test.html');await p.waitForTimeout(400);await p.click('#go');
await p.evaluate(()=>{const P=__film.PLANS[11];__film.seek(P.t0+.05);__film.play();}); await p.waitForTimeout(1300);
await p.screenshot({path:'shots/rewind.png'}); console.log(await p.evaluate(()=>[document.querySelector('#year').textContent,document.querySelector('#actT').textContent,document.querySelector('#banner').textContent]));
console.log('total',await p.evaluate(()=>__film.TOTAL.toFixed(0)),'erreurs',errs);await b.close();})();
