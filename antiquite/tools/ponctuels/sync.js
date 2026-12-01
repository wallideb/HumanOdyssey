// Pour chaque plan : repères année ↔ texte, instant du carton, et année affichée à chaque sous-titre
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/antiquite/build/test.html');await p.waitForTimeout(400);
const r=await p.evaluate(()=>__film.PLANS.map(P=>({i:P.i,kf:P.kf.map(k=>[+k[0].toFixed(1),k[1]]),tc:P.tc&&+P.tc.toFixed(1),yt:P.yt})));
for(const x of r) console.log(x.i,JSON.stringify(x.kf),x.yt!==undefined?'carton '+x.yt+' à '+x.tc+'s':'');console.log('erreurs',errs);await b.close();})();
