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
  try{ if(!localStorage.getItem('test-seme')){ localStorage.setItem('test-seme','1'); localStorage.setItem('atlas-progress',JSON.stringify({voix:false,...o.stock})); } }catch(e){}   // sans voix : tools/test_voix.js s'en charge   // semé une seule fois
  if(o.config) window.ATLAS_ACCUEIL=o.config; },{stock:opt.stock||null,config:opt.config||null});
 await pg.goto((opt.url||PAGE)+(opt.hash?'#'+opt.hash:'')); await pg.waitForFunction(()=>!!window.__accueil); await pg.waitForTimeout(opt.attente==null?800:opt.attente);
 return {pg,ctx,errs,etat:()=>pg.evaluate(()=>window.__accueil.etat())};
}
// Serveur http local du dossier de l'accueil. Pour les contrôles qui quittent la page puis y reviennent : dans Chromium sans
// affichage, le localStorage des pages file:// est parfois perdu entre deux documents (constaté le 1er décembre 2026), pas en http.
let URL_HTTP=null;
async function servir(){ if(URL_HTTP) return URL_HTTP; const http=require('http'),fs=require('fs'),D=path.resolve(__dirname,'..');
 const TYPES={'.html':'text/html; charset=utf-8','.jpg':'image/jpeg','.mp3':'audio/mpeg','.js':'text/javascript'};
 const srv=http.createServer((q,r)=>{const f=path.join(D,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(D)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}
  r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
 await new Promise(ok=>srv.listen(0,'127.0.0.1',ok)); srv.unref(); URL_HTTP='http://127.0.0.1:'+srv.address().port+'/test.html'; return URL_HTTP; }
module.exports={chromium,ouvrir,servir,PAGE,VUES};
