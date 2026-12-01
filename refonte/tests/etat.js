// État d'une construction : node refonte/tests/etat.js <page.html>…  → erreurs, événements, MAJOR (orphelins), visites, images, Deux mondes
const {chromium}=require('playwright'), path=require('path');(async()=>{ const b=await chromium.launch();
 for(const f of process.argv.slice(2)){ const pg=await b.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(e.message.slice(0,120)));
  await pg.addInitScript(()=>{ try{ for(const k of ['asie','afrique','amsud','amnord','europe','oceanie']) localStorage.setItem(k+'-intro-vue','1'); localStorage.setItem('ux-aide','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(f)); await pg.waitForTimeout(1500);
  const r=await pg.evaluate(()=>{ const A=window.__atlas; if(!A) return null; return {ev:A.evKeys().length,ess:[...document.querySelectorAll('#ticks button')].filter(x=>x.offsetParent).length,orph:A.majorOrphelins,tours:A.tours.length,img:A.images.length,tw:!!document.querySelector('#twb'),twx:document.querySelectorAll('.tw button.x').length,labs:[...document.querySelectorAll('.tw .lab')].map(l=>l.textContent).join(' / ')}; });
  console.log(path.basename(f)+' : '+(r?`${r.ev} événements, ${r.ess} repères en Essentiel, ${r.orph.length} entrée(s) MAJOR orpheline(s)${r.orph.length?' ['+r.orph.slice(0,3).join(' ; ')+']':''}, ${r.tours} visite(s), ${r.img} image(s), Deux mondes ${r.tw?'actif ('+r.labs+', '+r.twx+' rencontres)':'inactif'}`:'page non démarrée')+(errs.length?' ; ERREURS : '+[...new Set(errs)].join(' | '):'')); await pg.close(); }
 await b.close(); })();
