const {chromium}=require('playwright');(async()=>{const f=process.argv[2];const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const err=[];p.on('pageerror',e=>err.push(e.message));
await p.goto('file://'+f);await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{const lt=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>lt.push(e.duration))).observe({type:'longtask',buffered:false});
 const R=document.querySelector('#range');const t=[];for(let y=1000;y<=2020;y+=15){const t0=performance.now();R.value=y;R.dispatchEvent(new Event('input',{bubbles:true}));t.push(performance.now()-t0);await new Promise(r=>setTimeout(r,30));}
 t.sort((a,b)=>a-b);const sy={med:t[t.length>>1].toFixed(1),p90:t[Math.floor(t.length*.9)].toFixed(1),max:t[t.length-1].toFixed(1)};
 // zoom
 const svg=document.querySelector('svg');const z=[];for(let i=0;i<20;i++){const t0=performance.now();svg.dispatchEvent(new WheelEvent('wheel',{deltaY:i<10?-120:120,clientX:500,clientY:400,bubbles:true}));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));z.push(performance.now()-t0);}
 z.sort((a,b)=>a-b);
 await new Promise(r=>setTimeout(r,500));
 return {setYear:sy,zoomFrame:{med:z[10].toFixed(1),max:z[19].toFixed(1)},longtasks:lt.length,ltmax:Math.max(0,...lt).toFixed(0),nodes:document.querySelectorAll('*').length,intervals:0};});
console.log(f.split('/').pop(),JSON.stringify(r),'errors',err.length);await b.close();})();
