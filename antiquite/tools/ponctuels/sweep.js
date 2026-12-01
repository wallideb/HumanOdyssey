// Parcourt tous les plans (3 instants chacun) : erreurs, temps de rendu, année
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/antiquite/build/test.html');await p.waitForTimeout(500);await p.click('#go');await p.evaluate(()=>__film.pause());
const r=await p.evaluate(()=>{const out=[];for(const P of __film.PLANS){for(const f of [.05,.5,.98]){const t=performance.now();__film.seek(P.t0+P.len*f);out.push([P.i,f,Math.round(__film.state().year),+(performance.now()-t).toFixed(0)]);}}return out;});
const slow=r.filter(x=>x[3]>45);console.log('max',Math.max(...r.map(x=>x[3])),'ms ; lents',JSON.stringify(slow));
for(const spec of process.argv.slice(2)){const [i,f]=spec.split(':');await p.evaluate(([i,f])=>{const P=__film.PLANS[+i];__film.seek(P.t0+P.len*(+f));},[i,f]);await p.waitForTimeout(650);await p.screenshot({path:`shots/s${i}.png`});}
console.log('erreurs',errs);await b.close();})();
