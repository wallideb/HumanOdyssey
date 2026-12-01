const ROOT=require('path').resolve(__dirname,'..');
// Diagnostic des pauses : node tools/pauses_diag.js  → pour chaque carte, événements majeurs sans pause en Essentiel
const {chromium}=require('playwright'),fs=require('fs');
const D={asie:'asie',afrique:'src',europe:'europe',amnord:'amnord',amsud:'amsud',oceanie:'oceanie'};
(async()=>{const b=await chromium.launch();
 for(const c in D){const p=await b.newPage();await p.route(/fonts\./,r=>r.abort());
  await p.goto('file://'+ROOT+'/refonte/vivant/'+c+'.html#mode=essentiel');await p.waitForFunction(()=>window.__atlas);await p.waitForTimeout(800);
  const maj=new Function(fs.readFileSync(ROOT+'/'+D[c]+'/x_major.js','utf8')+';return MAJOR')().map(m=>m[0]+'|'+m[1]);
  const r=await p.evaluate(()=>{const a=__atlas;a.setMode('essentiel');const e=a.pauseKeys();a.setMode('complet');const k=a.pauseKeys();return {e,k,ev:a.evKeys()}});
  const manq=maj.filter(k=>!r.e.includes(k)),orph=maj.filter(k=>!r.ev.includes(k));
  console.log(c.padEnd(8),'majeurs',maj.length,'| pauses Essentiel',r.e.length,'| majeurs sans pause',manq.length,'| orphelins',orph.length,'| Complet : pauses',r.k.length,'/',r.ev.length,'événements');
  if(process.argv[2])manq.slice(0,6).forEach(k=>console.log('   ',k));
  await p.close()}
 await b.close()})();
