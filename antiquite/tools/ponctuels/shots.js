// Captures du film à des instants choisis + erreurs console + temps de rendu
const {chromium}=require('playwright');
(async()=>{
 const [,,w='1400',h='900',...plans]=process.argv;
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:+w,height:+h}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
 await p.goto('file:///home/claude/antiquite/build/test.html'); await p.waitForTimeout(800);
 await p.screenshot({path:`/home/claude/antiquite/shots/start_${w}.png`});
 await p.click('#go'); await p.waitForTimeout(300); await p.evaluate(()=>__film.pause());
 for(const spec of plans){ const [i,frac]=spec.split(':'); 
  const ms=await p.evaluate(([i,frac])=>{ const P=__film.PLANS[+i]; __film.seek(P.t0+P.len*(+frac)); const t=performance.now(); for(let k=0;k<5;k++) __film.seek(P.t0+P.len*(+frac)); return (performance.now()-t)/5; },[i,frac||'0.6']);
  await p.waitForTimeout(150);
  const st=await p.evaluate(()=>{const s=__film.state(); return {y:Math.round(s.year),z:s.z,ll:s.ll.map(Math.round)};});
  console.log(spec, JSON.stringify(st), 'rendu', ms.toFixed(1),'ms');
  await p.screenshot({path:`/home/claude/antiquite/shots/p${i}_${w}.png`}); }
 console.log('erreurs', errs.slice(0,5)); await b.close(); })();
