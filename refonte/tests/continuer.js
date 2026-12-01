// Test de non-régression « Continuer » : déroule toute la frise en lecture automatique en cliquant « Continuer »
// à chaque arrêt, et échoue si un événement réapparaît, si la lecture se bloque ou si elle n'atteint pas la fin.
// Usage : node refonte/tests/continuer.js <page.html> [--mobile] [--auto] [--fiche] [--film=<clé pays>] [--delai=ms] [--debut=année] [--mode=essentiel|complet]
//   --auto   : décoche « Attendre à chaque événement » une fois sur trois (la carte repart seule)
//   --fiche  : ouvre une fiche (clic sur « Fiche : … » de la carte d'événement) une fois sur quatre avant de continuer
//   --film   : lance le mode « histoire d'un pays » sur ce pays (clé de MOD, ex. "India") et déroule sa chronologie
const {chromium}=require('playwright');
const args=process.argv.slice(2), page=args.find(a=>!a.startsWith('--')), has=n=>args.includes('--'+n), val=(n,d)=>{ const a=args.find(a=>a.startsWith('--'+n+'=')); return a?a.split('=').slice(1).join('='):d; };
if(!page){ console.error('usage: node continuer.js <page.html> [options]'); process.exit(2); }
(async()=>{
 const b=await chromium.launch(); const mobile=has('mobile');
 const ctx=await b.newContext(mobile?{viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1}:{viewport:{width:1280,height:760},deviceScaleFactor:1});
 const pg=await ctx.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(e.message)); pg.on('console',m=>{ if(m.type()==='error'&&!/Failed to load resource/.test(m.text())) errs.push('console: '+m.text()); }); // (polices et images distantes injoignables hors ligne : ignorées)
 await pg.addInitScript(()=>{ try{ for(const k of ['asie','afrique','amsud','amnord','europe','oceanie']) localStorage.setItem(k+'-intro-vue','1'); localStorage.setItem('ux-aide','1'); localStorage.setItem('atlas-decouverte','1'); }catch(e){} });
 const mode=val('mode','complet');
 await pg.goto('file://'+require('path').resolve(page)+'#mode='+mode); await pg.waitForTimeout(1500);
 const info=await pg.evaluate(()=>({y0:+document.querySelector('#range').min,y1:+document.querySelector('#range').max,ticks:document.querySelectorAll('#ticks button').length,api:!!(window.__atlas&&window.__atlas.playState)}));
 // journal, dans la page, de chaque apparition du carton (passage masqué → affiché) : une réapparition est donc un fait observé, pas une déduction
 await pg.evaluate(()=>{ const c=document.querySelector('#evcard'); window.__shows=[]; const key=()=>c.dataset.key||(((c.querySelector('.ey')||{}).textContent||'').split('·')[0].trim()+'|'+((c.querySelector('h3')||{}).textContent||''));
  new MutationObserver(rs=>{ for(const r of rs) if(r.oldValue!==null&&!c.hidden) window.__shows.push({k:key(),go:!!c.querySelector('#evgo')}); }).observe(c,{attributes:true,attributeFilter:['hidden'],attributeOldValue:true}); });
 let sansEffet=0;
 const film=val('film',null);
 if(film){ await pg.evaluate(k=>window.__atlas.startFilm(k==='auto'?window.__atlas.modKeys()[0]:k),film); await pg.waitForTimeout(1600); }
 const debut=+val('debut',0); if(debut&&!film) await pg.evaluate(y=>{ const r=document.querySelector('#range'); r.value=y; r.dispatchEvent(new Event('input',{bubbles:true})); },debut);
 await pg.evaluate(()=>{ const s=document.querySelector('#speed'); s.value=s.options[s.options.length-1].value; s.dispatchEvent(new Event('change',{bubbles:true})); });
 if(!film) await pg.evaluate(()=>document.querySelector('#play').click());
 const delai=+val('delai',0), seen=new Map(), order=[], pb=[]; let n=0, lastProgress=Date.now(), lastYear=-1, flags=0, done=false, fichesOuvertes=0;
 const T0=Date.now(), LIMIT=+val('limite',600)*1000;
 while(Date.now()-T0<LIMIT){
  const st=await pg.evaluate(()=>{ const q=s=>document.querySelector(s), c=q('#evcard'), f=q('#flagcard');
   return {year:+q('#range').value, playing:q('#play').getAttribute('aria-label')==='Pause', card:c&&!c.hidden?{ey:(c.querySelector('.ey')||{}).textContent||'',t:(c.querySelector('h3')||{}).textContent||'',go:!!c.querySelector('#evgo'),key:c.dataset.key||''}:null,
    flag:f&&!f.hidden?{t:f.textContent.slice(0,120),go:!!f.querySelector('#flgo')}:null, film:document.body.classList.contains('filming'), shows:window.__shows.splice(0)}; });
  if(st.year!==lastYear){ lastYear=st.year; lastProgress=Date.now(); }
  for(const sh of st.shows){ if(!sh.go) continue; n++; if(seen.has(sh.k)) pb.push(`RÉAPPARITION de « ${sh.k} » (arrêt n° ${n}, déjà vu à l'arrêt n° ${seen.get(sh.k)}), année ${st.year}`); else seen.set(sh.k,n); order.push(sh.k); }
  if(pb.length>5) break;
  if(st.card&&st.card.go){ const key=st.card.key||(st.card.ey.split('·')[0].trim()+'|'+st.card.t);
   if(delai) await pg.waitForTimeout(delai);
   if(has('fiche')&&n%4===0){ const ok=await pg.evaluate(()=>{ const f=document.querySelector('#evf'); if(f){ f.click(); return true; } return false; }); if(ok){ fichesOuvertes++; await pg.waitForTimeout(250); } }
   if(has('auto')&&n%3===0){ await pg.evaluate(()=>{ const m=document.querySelector('#manual'); m.checked=false; m.dispatchEvent(new Event('change',{bubbles:true})); }); await pg.waitForFunction(()=>document.querySelector('#evcard').hidden,null,{timeout:9000}).catch(()=>pb.push('la pause automatique ne se termine pas : '+key)); await pg.evaluate(()=>{ const m=document.querySelector('#manual'); m.checked=true; m.dispatchEvent(new Event('change',{bubbles:true})); }); }
   else { if(mobile) await pg.locator('#evgo').tap({timeout:3000}).catch(async()=>{ await pg.evaluate(()=>document.querySelector('#evgo')&&document.querySelector('#evgo').click()); }); else await pg.evaluate(()=>document.querySelector('#evgo').click()); }
   // le carton doit se fermer (ou un autre s'ouvrir) ; sinon le geste n'a pas eu d'effet : compté, et rejoué au tour suivant
   await pg.waitForFunction(()=>document.querySelector('#evcard').hidden||window.__shows.length>0,null,{timeout:2500}).catch(()=>{ sansEffet++; });
   lastProgress=Date.now(); continue; }
  if(st.flag&&st.flag.go){ flags++; await pg.evaluate(()=>document.querySelector('#flgo').click()); lastProgress=Date.now(); await pg.waitForTimeout(30); continue; }
  if(!st.playing){ if(st.year>=info.y1||(film&&st.year>=info.y1)){ done=true; break; }
   // lecture arrêtée ailleurs qu'à la fin : fiche de suivi sans « Continuer », ou blocage
   if(st.flag){ await pg.evaluate(()=>{ const x=document.querySelector('#flx'); if(x) x.click(); document.querySelector('#play').click(); }); flags++; continue; }
   pb.push(`lecture arrêtée en ${st.year} sans carte ni fin de frise`); break; }
  if(Date.now()-lastProgress>20000){ pb.push(`lecture bloquée en ${st.year} (20 s sans progression)`); break; }
  await pg.waitForTimeout(40);
 }
 if(!done&&!pb.length) pb.push('la lecture n\'a pas atteint la fin dans le temps imparti (année '+lastYear+')');
 const attendu=await pg.evaluate(()=>window.__atlas&&window.__atlas.pauseKeys?window.__atlas.pauseKeys():null);
 let manq=[]; if(attendu&&!debut&&!film){ manq=attendu.filter(k=>+k.split('|')[0]>=info.y0&&!seen.has(k)); if(manq.length) pb.push(`${manq.length} événement(s) attendu(s) jamais affiché(s) : ${manq.slice(0,6).join(' ; ')}`); }
 console.log(`${require('path').basename(page)}${mobile?' [mobile]':''}${film?' [film '+film+']':''} mode=${mode} : ${n} arrêts, ${seen.size} événements distincts${attendu?' / '+attendu.length+' attendus':''}, ${flags} fiches de suivi, ${fichesOuvertes} fiches ouvertes, ${sansEffet} geste(s) sans effet, fin atteinte=${done}, ${Math.round((Date.now()-T0)/1000)} s`);
 if(sansEffet&&!mobile) pb.push(sansEffet+' clic(s) sur « Continuer » sans effet');
 if(sansEffet>2) pb.push(sansEffet+' gestes tactiles sur « Continuer » sans effet');
 if(errs.length) pb.push('erreurs de console : '+[...new Set(errs)].slice(0,5).join(' | '));
 if(pb.length){ console.log('ÉCHEC\n - '+pb.join('\n - ')); await b.close(); process.exit(1); }
 console.log('OK'); await b.close();
})();
