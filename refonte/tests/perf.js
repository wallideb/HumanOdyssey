// Mesure de fluidité : node refonte/tests/perf.js <page.html> → temps moyen de setYear() et images par seconde en lecture (sans pause aux événements).
const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1}); const pg=await ctx.newPage();
 await pg.addInitScript(()=>{ try{ for(const k of ['asie','afrique','amsud','amnord','europe','oceanie']) localStorage.setItem(k+'-intro-vue','1'); localStorage.setItem('ux-aide','1'); localStorage.setItem('m2-hub','1'); }catch(e){} });
 await pg.goto('file://'+path.resolve(process.argv[2])+'#annee=1400&mode=complet'); await pg.waitForTimeout(2500);
 const r=await pg.evaluate(async()=>{ const A=window.__atlas, t=[]; for(let y=1400;y<1700;y+=7){ const a=performance.now(); A.setYear(y); t.push(performance.now()-a); await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))); }
  t.sort((a,b)=>a-b); const moy=t.reduce((a,b)=>a+b,0)/t.length;
  const m=document.querySelector('#manual'); if(m.checked) m.click(); const pop=document.querySelector('#optZoom'); if(pop&&pop.checked) pop.click(); A.setYear(1500); let n=0, longs=0, last=performance.now(); const t0=last; A.start();
  await new Promise(res=>{ const f=now=>{ n++; if(now-last>50) longs++; last=now; if(now-t0<6000) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); }); A.stop();
  return {setYear_ms:+moy.toFixed(1),p95_ms:+t[Math.floor(t.length*.95)].toFixed(1),ips:+(n/6).toFixed(1),trames_longues:longs,annee:A.year}; });
 console.log(path.basename(process.argv[2]),JSON.stringify(r)); await b.close(); })();
