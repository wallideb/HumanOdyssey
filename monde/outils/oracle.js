// Oracle de non-régression du moteur : node monde/outils/oracle.js <page.html> <sortie.json> [dossier-captures]
// Écrit les plans calculés par le moteur (durées, sous-titres, images clés de l'horloge) et, si demandé, des captures à instants fixes.
// Comparer deux sorties : node monde/outils/oracle.js --comparer a.json b.json
const fs=require('fs'),path=require('path');
if(process.argv[2]==='--comparer'){ const [a,b]=process.argv.slice(3).map(f=>JSON.parse(fs.readFileSync(f)));
 let n=0; const N=Math.max(a.plans.length,b.plans.length); if(a.total!==b.total){ n++; console.log('durée totale',a.total,'→',b.total); }
 for(let i=0;i<N;i++){ const x=a.plans[i]||{}, y=b.plans[i]||{}; for(const k of ['t0','len','main','subs','kf']) if(JSON.stringify(x[k])!==JSON.stringify(y[k])){ n++; console.log('plan',i,k,'\n  avant',JSON.stringify(x[k]).slice(0,300),'\n  après',JSON.stringify(y[k]).slice(0,300)); } }
 console.log(n?n+' différence(s)':'IDENTIQUES'); process.exit(n?1:0); }
const [page,out,cap]=process.argv.slice(2);
(async()=>{ const {chromium}=require('playwright'); const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
 await p.goto('file://'+path.resolve(page)); await p.waitForTimeout(2500);
 const r=await p.evaluate(()=>({total:+__film.TOTAL.toFixed(3),plans:__film.PLANS.map(q=>({t0:+q.t0.toFixed(3),len:+q.len.toFixed(3),main:+(q.main||0).toFixed(3),subs:(q.subs||[]).map(u=>[u.s,+u.t.toFixed(3)]),kf:(q.kf||[]).map(k=>k.map(v=>+v.toFixed(3)))}))}));
 fs.writeFileSync(out,JSON.stringify(r)); console.log(out,r.plans.length,'plans, erreurs',errs.length,errs[0]||'');
 if(cap){ fs.mkdirSync(cap,{recursive:true}); await p.evaluate(()=>__film.begin(0,false)); await p.waitForTimeout(800);
  for(const f of [.03,.15,.3,.45,.6,.75,.9]){ await p.evaluate(f=>{ __film.pause(); __film.seek(__film.TOTAL*f); },f); await p.waitForTimeout(700); await p.screenshot({path:cap+'/'+String(Math.round(f*100)).padStart(2,'0')+'.png'}); } }
 await b.close(); process.exit(errs.length?1:0); })();
