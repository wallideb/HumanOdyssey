// Images par seconde sur tout le film (2 s de lecture réelle par plan), avec et sans le rendu de la Terre.
// Sans carte graphique, terre.js passe en canvas 2D : la première série mesure surtout ce repli, la seconde les tracés et l'interface seuls.
// node tools/fps.js [largeur hauteur]
const {chromium}=require('playwright');(async()=>{ const [,,w='1440',h='900']=process.argv;
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:+w,height:+h}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file:///home/claude/antiquite/build/test.html'); await p.waitForTimeout(900); await p.evaluate(()=>__film.begin(0,false));
 const n=await p.evaluate(()=>__film.PLANS.length); console.log(w+'×'+h, await p.evaluate(()=>__film.terre.stats.renderer));
 for(const serie of ['avec la Terre (repli 2D)','tracés et interface seuls']){
  if(serie.startsWith('tracés')) await p.evaluate(()=>{ __film.terre.render=()=>{}; });
  const out=[];
  for(let i=0;i<n;i++){ await p.evaluate(i=>{ const P=__film.PLANS[i]; __film.seek(P.t0+Math.min(P.len*.3,P.move+1)); __film.play(); },i);
   out.push(await p.evaluate(()=>new Promise(r=>{ const t0=performance.now(); let k=0,last=t0,mx=0; const f0=__film.frames(); const f=t=>{ k++; mx=Math.max(mx,t-last); last=t; if(t-t0<2000) requestAnimationFrame(f); else r([+((__film.frames()-f0)/2).toFixed(1),Math.round(mx)]); }; requestAnimationFrame(f); }))); }
  await p.evaluate(()=>__film.pause());
  const v=out.map(x=>x[0]).slice().sort((a,b)=>a-b), g=out.map(x=>x[1]).slice().sort((a,b)=>a-b);
  console.log(serie+' : images/s min '+v[0]+', médiane '+v[v.length>>1]+', max '+v[v.length-1]+' ; plus long intervalle entre deux images : médiane '+g[g.length>>1]+' ms, pire '+g[g.length-1]+' ms ; plans sous 30 images/s : '+JSON.stringify(out.map((x,i)=>[i,x[0]]).filter(x=>x[1]<30))); }
 console.log('erreurs',errs.length); await b.close(); })();
