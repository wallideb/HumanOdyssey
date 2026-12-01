// Capture d'une page : node refonte/tests/capture.js <page.html[#hash]> <sortie.png> [--mobile] [--sombre] [--attente=ms] [--clic=sélecteur]
const {chromium}=require('playwright'); const a=process.argv.slice(2), f=a.filter(x=>!x.startsWith('--')), has=n=>a.includes('--'+n), val=(n,d)=>{ const x=a.find(x=>x.startsWith('--'+n+'=')); return x?x.split('=').slice(1).join('='):d; };
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext(Object.assign(has('mobile')?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}},{deviceScaleFactor:1,colorScheme:has('sombre')?'dark':'light'}));
 const pg=await ctx.newPage(); await pg.addInitScript(()=>{ try{ for(const k of ['asie','afrique','amsud','amnord','europe','oceanie']) localStorage.setItem(k+'-intro-vue','1'); localStorage.setItem('ux-aide','1'); }catch(e){} });
 const [p,h]=f[0].split('#'); await pg.goto('file://'+require('path').resolve(p)+(h?'#'+h:'')); await pg.waitForTimeout(+val('attente',1800));
 if(val('clic')){ await pg.evaluate(s=>document.querySelector(s).click(),val('clic')); await pg.waitForTimeout(700); }
 await pg.screenshot({path:f[1]}); await b.close(); })();
