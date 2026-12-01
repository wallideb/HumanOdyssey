const {chromium}=require('playwright');(async()=>{const f=process.argv[2];const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});
await p.goto('file://'+f);await p.waitForTimeout(2500);if(process.env.CSS)await p.addStyleTag({content:process.env.CSS});
await p.evaluate(()=>{const R=document.querySelector('#range');R.value=+(1480);R.dispatchEvent(new Event('input',{bubbles:true}));const w=document.querySelector('#optWait')||[...document.querySelectorAll('input[type=checkbox]')].find(c=>/Attendre/.test(c.parentNode.textContent));if(w&&w.checked)w.click();});
const r=await p.evaluate(async()=>{const lt=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>lt.push(Math.round(e.duration)))).observe({type:'longtask'});
 document.querySelector('#play').click();let fr=0,gaps=[],last=performance.now();const t0=last;await new Promise(res=>{const tick=()=>{const n=performance.now();gaps.push(n-last);last=n;fr++;if(n-t0<6000)requestAnimationFrame(tick);else res();};requestAnimationFrame(tick);});
 document.querySelector('#play').click();gaps.sort((a,b)=>a-b);return {fps:(fr/6).toFixed(0),p95gap:gaps[Math.floor(gaps.length*.95)].toFixed(0),maxgap:gaps[gaps.length-1].toFixed(0),longtasks:lt.length,lt:lt.slice(0,12),year:document.querySelector('#yearbig').firstChild.nodeValue};});
console.log(f.split('/').pop(),JSON.stringify(r));await b.close();})();
