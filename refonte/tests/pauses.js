const ROOT=require('path').resolve(__dirname,'..','..');
// Lecture complète avec « Pauses » coché : la lecture doit s'arrêter sur chaque événement attendu, dans l'ordre, une seule fois.
// node refonte/tests/pauses.js [dossier des pages, défaut refonte/vivant]
// Oracle indépendant du moteur pour Essentiel : le fichier x_major.js des données.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const D={asie:'asie',afrique:'src',europe:'europe',amnord:'amnord',amsud:'amsud',oceanie:'oceanie'},R=ROOT+'/';
const dir=path.resolve(process.argv[2]||R+'refonte/vivant');
async function lecture(p,vitesse){
 return p.evaluate(async vitesse=>{const a=__atlas,vus=[],sl=ms=>new Promise(r=>setTimeout(r,ms));
  document.querySelector('#manual').checked=true;const sp=document.querySelector('#speed');sp.selectedIndex=vitesse;
  a.stop();a.setYear(+document.querySelector('#range').min||1000);a.start();const t0=Date.now();
  while(Date.now()-t0<170000){const s=a.playState();if(!s.playing)break;
   if(s.waiting){vus.push(a.curEvent);const b=document.querySelector('#evgo');if(b)b.click();else break;await sl(30)}else await sl(15)}
  return {vus,fin:!a.playState().playing,an:a.year}},vitesse)}
(async()=>{const b=await chromium.launch();let ko=0;
 for(const c in D){const maj=new Function(fs.readFileSync(R+D[c]+'/x_major.js','utf8')+';return MAJOR')().map(m=>m[0]+'|'+m[1]);
  for(const [mode,vit] of (process.env.RAPIDE?[['essentiel',2],['complet',2]]:[['essentiel',2],['essentiel',1],['complet',2]])){
   const p=await b.newPage({viewport:{width:1440,height:900}});await p.route(/fonts\./,r=>r.abort());
   await p.goto('file://'+dir+'/'+c+'.html#mode='+mode);await p.waitForFunction(()=>window.__atlas);await p.waitForTimeout(700);
   const att=await p.evaluate(m=>{__atlas.setMode(m);return {ev:__atlas.evKeys(),pa:__atlas.pauseKeys()}},mode);
   // attendu : Essentiel = tous les majeurs, dans l'ordre chronologique des événements ; Complet = la liste des pauses, qui doit contenir tous les majeurs
   const attendu=mode==='essentiel'?att.ev.filter(k=>maj.includes(k)):att.pa, r=await lecture(p,vit);
   const manq=attendu.filter(k=>!r.vus.includes(k)),trop=r.vus.filter(k=>!attendu.includes(k)),dbl=r.vus.filter((k,i)=>r.vus.indexOf(k)!==i);
   const ordre=r.vus.every((k,i)=>!i||+k.split('|')[0]>=+r.vus[i-1].split('|')[0]),majOk=maj.every(k=>attendu.includes(k));
   const ok=!manq.length&&!trop.length&&!dbl.length&&ordre&&r.fin&&majOk;if(!ok)ko++;
   console.log((ok?'ok  ':'KO  ')+c.padEnd(8),mode.padEnd(9),'vitesse',vit,'| arrêts',r.vus.length,'/',attendu.length,'| manqués',manq.length,'| en trop',trop.length,'| doublons',dbl.length,'| ordre',ordre,'| fin',r.fin,r.an);
   manq.slice(0,5).forEach(k=>console.log('      manqué :',k));await p.close()}}
 await b.close();console.log(ko?ko+' ÉCHEC(S)':'TOUT PASSE');process.exit(ko?1:0)})();
