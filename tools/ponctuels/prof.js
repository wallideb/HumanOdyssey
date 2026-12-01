const {chromium}=require('playwright');(async()=>{const f=process.argv[2];const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});
await p.goto('file://'+f);await p.waitForTimeout(2500);
await p.evaluate(()=>{const R=document.querySelector('#range');R.value=+(window.SY||1480);R.dispatchEvent(new Event('input',{bubbles:true}));});
const c=await p.context().newCDPSession(p);await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:200});await c.send('Profiler.start');
await p.evaluate(()=>document.querySelector('#play').click());await p.waitForTimeout(6000);await p.evaluate(()=>document.querySelector('#play').click());
const {profile}=await c.send('Profiler.stop');const self={};const dt=profile.timeDeltas;const idx={};profile.nodes.forEach(n=>idx[n.id]=n);
profile.samples.forEach((s,i)=>{const n=idx[s];const k=n.callFrame.functionName+':'+n.callFrame.lineNumber;self[k]=(self[k]||0)+(dt[i]||0)/1000;});
console.log(Object.entries(self).sort((a,b)=>b[1]-a[1]).slice(0,18).map(([k,v])=>k+' '+v.toFixed(0)+'ms').join('\n'));await b.close();})();
