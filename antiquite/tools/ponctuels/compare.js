// Compare le débit (images/s en lecture réelle, 2 s par plan) entre l'ancien film et le nouveau, plan par plan et en alternance.
// node tools/compare.js <ancien test.html> [plans…]
const {chromium}=require('playwright');(async()=>{ const [,,ancien,...pl]=process.argv; const plans=pl.length?pl.map(Number):[5,10,13,20,25,26,30,34];
 const b=await chromium.launch(); const mk=async(url,neuf)=>{ const p=await b.newPage({viewport:{width:1440,height:900}}); await p.goto(url); await p.waitForTimeout(900); if(neuf) await p.evaluate(()=>__film.begin(0,false)); else { await p.click('#go'); await p.evaluate(()=>__film.pause()); } return p; };
 const A=await mk('file://'+ancien,false), N=await mk('file:///home/claude/antiquite/build/test.html',true);
 const mes=async(p,i)=>{ await p.bringToFront(); await p.evaluate(i=>{ const P=__film.PLANS[i]; __film.seek(P.t0+Math.min(P.len*.3,P.move+1)); __film.play(); },i);
  const r=await p.evaluate(()=>new Promise(r=>{ const t0=performance.now(); let k=0,last=t0,mx=0; const f=t=>{ k++; mx=Math.max(mx,t-last); last=t; if(t-t0<2000) requestAnimationFrame(f); else r([k/2,Math.round(mx)]); }; requestAnimationFrame(f); })); await p.evaluate(()=>__film.pause()); return r; };
 for(const i of plans){ const a=await mes(A,i), n=await mes(N,i); console.log('plan',i,'ancien',a[0],'img/s (pire intervalle',a[1],'ms) ; nouveau',n[0],'img/s (pire',n[1],'ms)'); }
 await b.close(); })();
