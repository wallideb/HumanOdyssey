// Répartition du coût d'une image (ms, moyenne sur 40 images) : Terre, remplissages, traits, textes, reste (projection d3 + interface). node tools/prof2.js [plans…]
const {chromium}=require('playwright');(async()=>{ const pl=process.argv.slice(2).map(Number); const plans=pl.length?pl:[10,20,25,30];
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900}}); await p.goto('file:///home/claude/antiquite/build/test.html'); await p.waitForTimeout(900); await p.evaluate(()=>__film.begin(0,false));
 const r=await p.evaluate(plans=>{ const C=CanvasRenderingContext2D.prototype, acc={terre:0,fill:0,stroke:0,texte:0};
  const wrap=(o,k,n)=>{ const f=o[k]; o[k]=function(){ const t=performance.now(); const r=f.apply(this,arguments); acc[n]+=performance.now()-t; return r; }; };
  wrap(__film.terre,'render','terre'); wrap(C,'fill','fill'); wrap(C,'stroke','stroke'); wrap(C,'strokeText','texte'); wrap(C,'fillText','texte'); wrap(C,'measureText','texte');
  const out=[]; for(const i of plans){ const P=__film.PLANS[i]; __film.seek(P.t0+P.move+1); for(const k in acc) acc[k]=0; const t=performance.now(), N=40; for(let k=0;k<N;k++) __film.advance(.033); const tot=(performance.now()-t)/N;
   const o={plan:i,total:+tot.toFixed(1)}; let s=0; for(const k in acc){ o[k]=+(acc[k]/N).toFixed(1); s+=acc[k]/N; } o.reste=+(tot-s).toFixed(1); o.etats=__film.view().act.length; out.push(o); } return out; },plans);
 for(const x of r) console.log(JSON.stringify(x)); await b.close(); })();
