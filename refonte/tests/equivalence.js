// Compare deux constructions d'une même carte (avant / après) : état de la carte, panneau, fiches, cartes d'événement, captures.
// Usage : node refonte/tests/equivalence.js <avant.html> <apres.html> [--pas=4] [--annees=1000,1500,…] [--captures=<dossier>]
// Sert à vérifier qu'une modification du moteur ne change pas le comportement (étape « unification » de M1, puis toute refonte interne).
const {chromium}=require('playwright'), path=require('path'), fs=require('fs');
const args=process.argv.slice(2), files=args.filter(a=>!a.startsWith('--')), val=(n,d)=>{ const a=args.find(a=>a.startsWith('--'+n+'=')); return a?a.split('=').slice(1).join('='):d; };
const YS=val('annees','1000,1100,1250,1400,1492,1530,1600,1700,1790,1850,1900,1914,1930,1950,1975,2000,2026').split(',').map(Number), PAS=+val('pas',4), CAP=val('captures',null);
const norm=h=>h.replace(/\s+/g,' ').replace(/ ?style="[^"]*--cx[^"]*"/g,'').trim();
(async()=>{
 const b=await chromium.launch(); const P=[];
 for(const f of files){ const pg=await b.newPage({viewport:{width:1280,height:760},deviceScaleFactor:1}); pg._errs=[]; pg.on('pageerror',e=>pg._errs.push(e.message));
  await pg.addInitScript(()=>{ try{ for(const k of ['asie','afrique','amsud','amnord','europe','oceanie']) localStorage.setItem(k+'-intro-vue','1'); localStorage.setItem('ux-aide','1'); localStorage.setItem('atlas-decouverte','1'); localStorage.setItem('atlas-mode','complet'); }catch(e){} });
  /* copie avec <meta charset> : sans lui, Chromium devine parfois mal l'encodage d'un fragment ouvert en file:// */
  const tmp=path.join(path.dirname(path.resolve(files[1])),'.eq-'+process.pid+'-'+P.length+'.html'); fs.writeFileSync(tmp,'<meta charset="utf-8">\n'+fs.readFileSync(f,'utf8')); await pg.goto('file://'+tmp); await pg.waitForTimeout(1500); await pg.evaluate(()=>{ for(const id of ['optFollow','optZoom']){ const c=document.querySelector('#'+id); if(c.checked) c.click(); } }); P.push(pg); }
 const both=async(fn,arg)=>Promise.all(P.map(pg=>pg.evaluate(fn,arg)));
 const setY=y=>both(y=>{ const r=document.querySelector('#range'); r.value=y; r.dispatchEvent(new Event('input',{bubbles:true})); },y);
 let n=0; const diffs=[]; const cmp=(what,a,b)=>{ n++; if(a!==b){ let i=0; while(i<a.length&&a[i]===b[i]) i++; diffs.push({what,avant:a.slice(Math.max(0,i-60),i+140),apres:b.slice(Math.max(0,i-60),i+140)}); } };
 const state=()=>{ const q=s=>document.querySelector(s);
  return {feats:[...document.querySelectorAll('#layers .layer:last-of-type path.feat')].map(p=>(p.getAttribute('aria-label')||'')+'|'+p.style.fill+'|'+p.getAttribute('class').replace(' shock','')).join('\n'),
   labels:[...document.querySelectorAll('#labels text')].map(t=>t.textContent+'@'+Math.round(t.getAttribute('x')||0)+','+Math.round(t.getAttribute('y')||0)).sort().join('\n'),
   places:[...document.querySelectorAll('#places g title')].map(t=>t.textContent).sort().join('\n'),
   pins:[...document.querySelectorAll('#pins g title')].map(t=>t.textContent).sort().join('\n'),
   flags:String(document.querySelectorAll('#flags g').length), era:q('#erab').textContent, panel:q('#panel').innerHTML}; };
 for(const y of YS){ await setY(y); await Promise.all(P.map(pg=>pg.waitForTimeout(1500)));
  const [A,B]=await both(state); for(const k of Object.keys(A)) cmp(`année ${y} · ${k}`,norm(A[k]),norm(B[k]));
  if(CAP){ fs.mkdirSync(CAP,{recursive:true}); const sh=await Promise.all(P.map(pg=>pg.locator('#mapwrap').screenshot())); const same=Buffer.compare(sh[0],sh[1])===0; n++;
   if(!same){ const base=path.basename(files[1],'.html'); fs.writeFileSync(path.join(CAP,`${base}-${y}-avant.png`),sh[0]); fs.writeFileSync(path.join(CAP,`${base}-${y}-apres.png`),sh[1]);
    const r=await P[0].evaluate(async([a,b])=>{ const ld=s=>new Promise(r=>{ const i=new Image(); i.onload=()=>r(i); i.src='data:image/png;base64,'+s; }); const [ia,ib]=await Promise.all([ld(a),ld(b)]); const px=i=>{ const c=document.createElement('canvas'); c.width=i.width; c.height=i.height; const x=c.getContext('2d'); x.drawImage(i,0,0); return x.getImageData(0,0,i.width,i.height).data; };
      if(ia.width!==ib.width||ia.height!==ib.height) return -1; const da=px(ia), db=px(ib); let d=0; for(let i=0;i<da.length;i+=4) if(Math.abs(da[i]-db[i])+Math.abs(da[i+1]-db[i+1])+Math.abs(da[i+2]-db[i+2])>24) d++; return d/(da.length/4); },sh.map(s=>s.toString('base64')));
    if(r<0||r>0.002) diffs.push({what:`année ${y} · capture`,avant:'',apres:`pixels différents : ${r<0?'tailles différentes':(r*100).toFixed(2)+' %'}`}); else fs.unlinkSync(path.join(CAP,`${base}-${y}-avant.png`)), fs.unlinkSync(path.join(CAP,`${base}-${y}-apres.png`)); } }
  // fiches
  const lks=(await P[0].evaluate(()=>[...document.querySelectorAll('#panel .list button[data-lk]')].map(b=>b.dataset.lk))).filter((_,i)=>i%PAS===0);
  for(const lk of lks){ await both(()=>{ const c=document.querySelector('#pclose'); if(c) c.click(); }); await setY(y);
   await both(lk=>{ const x=[...document.querySelectorAll('#panel .list button[data-lk]')].find(b=>b.dataset.lk===lk); if(x) x.click(); },lk); await Promise.all(P.map(pg=>pg.waitForTimeout(260)));
   const [a,c]=await both(()=>document.querySelector('#panel').innerHTML); cmp(`année ${y} · fiche ${lk}`,norm(a),norm(c)); }
  await both(()=>{ const c=document.querySelector('#pclose'); if(c) c.click(); });
 }
 // événements
 const nt=await P[0].evaluate(()=>document.querySelectorAll('#ticks button').length), nt2=await P[1].evaluate(()=>document.querySelectorAll('#ticks button').length); cmp('nombre de repères',String(nt),String(nt2));
 for(let i=0;i<Math.min(nt,nt2);i+=2){ await both(i=>document.querySelectorAll('#ticks button')[i].click(),i); await Promise.all(P.map(pg=>pg.waitForTimeout(120)));
  const [a,c]=await both(()=>document.querySelector('#evcard').innerHTML); cmp(`événement ${i}`,norm(a),norm(c)); }
 await both(()=>{ const x=document.querySelector('#evx'); if(x) x.click(); });
 // sources, légende, recherche
 await both(()=>document.querySelector('#srcbtn').click()); { const [a,c]=await both(()=>document.querySelector('#srcbody').innerHTML); cmp('page Sources',norm(a),norm(c)); } await both(()=>document.querySelector('#srcx').click());
 await both(()=>{ document.querySelector('input[name="fillmode"][value="lang"]').click(); document.querySelector('#uxlegb').click(); }); await Promise.all(P.map(pg=>pg.waitForTimeout(300)));
 { const [a,c]=await both(()=>document.querySelector('#uxleg').innerHTML); cmp('légende (langues)',norm(a),norm(c)); }
 const errs=P.map(pg=>[...new Set(pg._errs)]);
 console.log(`${path.basename(files[1])} : ${n} comparaisons, ${diffs.length} différence(s) ; erreurs avant=${errs[0].length} après=${errs[1].length}`);
 const seen=new Set(); for(const d of diffs){ const k=d.what.replace(/année \d+ · /,'').replace(/fiche .*/,'fiche')+'|'+d.avant.slice(40,90); if(seen.has(k)) continue; seen.add(k); if(seen.size>14) break; console.log(' ≠ '+d.what+'\n    avant : '+d.avant+'\n    après : '+d.apres); }
 if(errs[1].length) console.log(' erreurs après :',errs[1].slice(0,5));
 await b.close(); process.exit(diffs.length||errs[1].length?1:0);
})();
