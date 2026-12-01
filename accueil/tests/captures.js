// Captures de l'accueil : node captures.js [bureau|portable|telephone ...]  → refonte/captures/accueil-*.png
const {chromium,ouvrir}=require('./outils'); const path=require('path');
const OUT=path.resolve(__dirname,'../../refonte/captures');
(async()=>{
 const b=await chromium.launch(); const vues=process.argv.slice(2).length?process.argv.slice(2):['bureau','telephone'];
 for(const vue of vues){
  const {pg,errs}=await ouvrir(b,vue,{attente:1500}); const nom=n=>path.join(OUT,'accueil-'+n+'-'+vue+'.png'); const tel=vue==='telephone';
  await pg.screenshot({path:nom('ouverture')});
  await pg.click('#bUn'); await pg.waitForTimeout(1500);
  await pg.evaluate(()=>window.__accueil.aller(9)); await pg.waitForTimeout(4300);
  await pg.screenshot({path:nom('etape10-lecture')}); await pg.keyboard.press('Space');
  await pg.evaluate(()=>window.__accueil.aller(2)); await pg.waitForTimeout(4300);
  if(tel){ await pg.screenshot({path:nom('etape3')}); }
  else { await pg.mouse.move(700,860); await pg.mouse.move(640,862); await pg.waitForTimeout(350); await pg.mouse.move(500,400); await pg.mouse.down(); await pg.mouse.move(380,430,{steps:6}); await pg.mouse.up(); await pg.mouse.move(640,862); await pg.waitForTimeout(500); await pg.screenshot({path:nom('pause-vue-libre')}); }
  await pg.evaluate(()=>window.__accueil.aller(14)); await pg.waitForTimeout(3600);
  await pg.screenshot({path:nom('fin')});
  await pg.click('#bContinuer'); await pg.waitForTimeout(4200);
  await pg.screenshot({path:nom('explorer')});
  if(tel){ await pg.evaluate(()=>{ document.querySelector('#explorer').scrollTop=520; }); await pg.waitForTimeout(500); await pg.screenshot({path:nom('explorer-bas')}); }
  console.log(vue,'erreurs :',errs.length?errs.join(' | '):'aucune');
  await pg.context().close();
 }
 await b.close();
})();
