// Temps de reconstruction après un saut, plan par plan (saut + rendu synchrone). node tools/prof.js
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});
await p.goto('file:///home/claude/antiquite/build/test.html');await p.waitForTimeout(900);await p.evaluate(()=>__film.begin(0,false));
for(let tour=0;tour<2;tour++){ const r=await p.evaluate(()=>{const out=[];for(const P of __film.PLANS){for(const f of [.05,.5,.98]){const t=performance.now();__film.seek(P.t0+P.len*f);out.push([P.i,f,+(performance.now()-t).toFixed(0)]);}}return out;});
 const v=r.map(x=>x[2]).sort((a,b)=>a-b); console.log('tour',tour,'médiane',v[v.length>>1],'p95',v[Math.floor(v.length*.95)],'max',v[v.length-1],'lents',JSON.stringify(r.filter(x=>x[2]>80))); }
await b.close();})();
