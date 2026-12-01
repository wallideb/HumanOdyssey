// Outils communs aux tests de l'accueil (Playwright, Chromium sans tête : terre.js y bascule seul en rendu 2D).
const {chromium}=(()=>{try{return require('playwright')}catch(e){return require('/opt/npm-tools/node_modules/playwright')}})();
const path=require('path');
const PAGE='file://'+path.resolve(__dirname,'..','test.html');
const VUES={bureau:{width:1440,height:900},portable:{width:1280,height:720},telephone:{width:390,height:844}};
async function ouvrir(b,vue,opt={}){
 const tel=vue==='telephone';
 const ctx=await b.newContext({viewport:VUES[vue],deviceScaleFactor:1,hasTouch:tel,isMobile:tel,reducedMotion:opt.rm?'reduce':'no-preference'});
 const pg=await ctx.newPage(); const errs=[];
 pg.on('pageerror',e=>errs.push('page : '+e.message));
 pg.on('console',m=>{ if(m.type()==='error') errs.push('console : '+m.text()); });
 await pg.addInitScript(o=>{ window.__ouvertures=[]; window.open=(u)=>{ window.__ouvertures.push(String(u)); return null; };
  if(o.stock) try{ if(!localStorage.getItem('test-seme')){ localStorage.setItem('test-seme','1'); localStorage.setItem('atlas-progress',JSON.stringify(o.stock)); } }catch(e){}   // semé une seule fois
  if(o.config) window.ATLAS_ACCUEIL=o.config; },{stock:opt.stock||null,config:opt.config||null});
 await pg.goto(PAGE+(opt.hash?'#'+opt.hash:'')); await pg.waitForFunction(()=>!!window.__accueil); await pg.waitForTimeout(opt.attente==null?800:opt.attente);
 return {pg,ctx,errs,etat:()=>pg.evaluate(()=>window.__accueil.etat())};
}
module.exports={chromium,ouvrir,PAGE,VUES};
