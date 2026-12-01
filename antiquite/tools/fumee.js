const ROOT=require('path').resolve(__dirname,'..','..');
// Essai rapide : chargement, erreurs de console, démarrage, quelques sauts. node tools/fumee.js [largeur hauteur] [http]
const {chromium}=require('playwright');(async()=>{
 const [,,w='1440',h='900',url='file://'+ROOT+'/antiquite/build/test.html']=process.argv;
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:+w,height:+h}});
 const errs=[]; p.on('pageerror',e=>errs.push('page: '+e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push('console: '+m.text().slice(0,200)); });
 p.on('requestfailed',r=>errs.push('réseau: '+r.url().slice(0,120)));
 await p.goto(url); await p.waitForTimeout(900);
 console.log('mode',await p.evaluate(()=>[__film.mode(),__film.terre.stats.renderer,__film.terre.stats.texture,__film.TOTAL.toFixed(1),document.documentElement.scrollWidth>innerWidth]));
 await p.click('#go'); await p.waitForTimeout(2600);
 console.log('après Commencer',await p.evaluate(()=>[__film.mode(),__film.playing(),__film.g().toFixed(2),document.querySelector('#year').textContent,document.querySelector('#era').textContent,location.hash]));
 await p.evaluate(()=>__film.pause());
 const r=await p.evaluate(()=>{const out=[];for(const P of __film.PLANS){for(const f of [.05,.5,.98]){const t=performance.now();__film.seek(P.t0+P.len*f);out.push(+(performance.now()-t).toFixed(1));}}out.sort((a,b)=>a-b);return {n:out.length,med:out[out.length>>1],max:out[out.length-1]};});
 console.log('saut + rendu (ms)',JSON.stringify(r));
 console.log('erreurs',errs.length,errs.slice(0,6)); await b.close(); })();
