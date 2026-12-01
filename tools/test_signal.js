// Signalement d'une erreur : drapeau du carton d'événement et de la fiche, fenêtre, copie, fermeture. Bureau et téléphone.
// Usage : node tools/test_signal.js [dossier des pages (défaut : refonte/vivant)] [cartes séparées par des virgules]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const DIR=path.resolve(process.argv[2]||path.join(__dirname,'..','refonte','vivant')), CARTES=(process.argv[3]||'afrique,asie,europe,amnord,amsud,oceanie').split(',');
(async()=>{const b=await chromium.launch();let bad=0,n=0;const ko=(...a)=>{bad++;console.log(...a)};
for(const [nom,vp] of [['bureau',{width:1440,height:900}],['tel',{width:390,height:844}]]){
 const ctx=await b.newContext({viewport:vp,hasTouch:nom==='tel',isMobile:nom==='tel'});await ctx.grantPermissions(['clipboard-read','clipboard-write']).catch(()=>{});
 await ctx.route(/wikimedia|fonts\.(googleapis|gstatic)/,r=>r.abort());
 for(const c of CARTES){const f=path.join(DIR,c+'.html');if(!fs.existsSync(f))continue;const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,140)));
  await p.goto('file://'+f+'#mode=essentiel');await p.waitForFunction(()=>window.__atlas&&window.__atlas.showEv);await p.waitForTimeout(1200);
  await p.evaluate(()=>{try{localStorage.setItem('ux-aide','1')}catch(e){}});
  // 1. carton d'événement
  const k=await p.evaluate(()=>{const A=window.__atlas,k=A.pauseKeys()[3];A.showEv(k);return k});await p.waitForTimeout(700);
  // images bloquées (cas des pages claude.ai) : ni image ni crédit orphelin dans le carton
  for(const ki of (await p.evaluate(()=>window.__atlas.images)).slice(0,6)){await p.evaluate(k=>window.__atlas.showEv(k),ki);await p.waitForTimeout(500);
   const o=await p.evaluate(()=>{const cd=[...document.querySelectorAll('.evcard:not(.introcard)')].find(e=>!e.hidden&&e.querySelector('.evacts'));if(!cd)return 'pas de carton';const cr=cd.querySelector('.imgcr'),f=cd.querySelector('figure.aimg');return (f?'image restée ':'')+(cr&&cr.getBoundingClientRect().height>1?'crédit sans image ':'')+(cd.classList.contains('evth')?'classe evth restée':'')});
   if(o)ko(nom,c,ki,'→',o)}
  await p.evaluate(k=>window.__atlas.showEv(k),k);await p.waitForTimeout(500);
  const drap=p.locator('.evcard:not(.introcard) [data-sig="ev"]:visible');n++;
  if(!await drap.count()){ko(nom,c,'pas de drapeau dans le carton');}
  else{const g=await p.evaluate(()=>{const cd=document.querySelector('.evcard:not(.introcard) [data-sig="ev"]').closest('.evcard'),R=e=>e.getBoundingClientRect(),c=R(cd),d=R([...cd.querySelectorAll('[data-sig]')].find(e=>e.offsetParent)),ac=R(cd.querySelector('.evacts')),nav=R(cd.querySelector('.evnav')),th=cd.querySelector('.aimg.evimg');const t=th?R(th):null;
     return {dans:d.left>=c.left-1&&d.right<=c.right+1&&d.top>=c.top-1&&d.bottom<=c.bottom+1,un:[...cd.querySelectorAll('[data-sig]')].filter(e=>e.offsetParent).length,nav:nav.right<=c.right+1,taille:Math.round(d.width)+'×'+Math.round(d.height),surImg:!!(t&&cd.classList.contains('evth')&&!(d.right<=t.left||d.left>=t.right||d.bottom<=t.top||d.top>=t.bottom))}});
   if(g.un!==1)ko(nom,c,'drapeaux visibles dans le carton :',g.un);if(!g.dans||!g.nav)ko(nom,c,'drapeau ou navigation hors du carton',JSON.stringify(g));if(g.surImg)ko(nom,c,'drapeau sur la vignette');
   if(c===CARTES[0])await p.screenshot({path:path.join(DIR,'..','signal-carton-'+nom+'.png')});
   await drap.click();await p.waitForTimeout(250);
   const m=await p.evaluate(()=>{const M=document.querySelector('#sigmodal'),bx=M.querySelector('.sigbox').getBoundingClientRect();return {ouvert:!M.hidden,objet:M.querySelector('#sigobj').textContent,foc:document.activeElement&&document.activeElement.id,hors:bx.left<-1||bx.right>innerWidth+1||bx.top<-1||bx.bottom>innerHeight+1,over:document.documentElement.scrollWidth-innerWidth,envoyer:!M.querySelector('#sigok').hidden,note:M.querySelector('#signote').textContent.length}});
   if(!m.ouvert)ko(nom,c,'fenêtre non ouverte');if(!m.objet.includes(k.split('|').slice(1).join('|')))ko(nom,c,'objet sans le titre de l\'événement :',m.objet);if(m.foc!=='sigmsg')ko(nom,c,'curseur pas dans le message');if(m.hors||m.over>1)ko(nom,c,'fenêtre hors écran');if(!m.note)ko(nom,c,'note absente');
   await p.fill('#sigmsg','La date me semble fausse.');
   // réglage de la réception (ATLAS_SIGNAL) : sans champ de contact, « Envoyer » doit porter le message, et aucune ligne « Contact »
   const r=await p.evaluate(()=>{const S=ATLAS_SIGNAL,M=document.querySelector('#sigmodal'),a=M.querySelector('#sigok');return {url:S.url,ct:S.contact,champ:!!M.querySelector('#sigct'),href:a.getAttribute('href')||'',vis:!a.hidden,note:M.querySelector('#signote').textContent}});
   if(r.url){if(!r.vis)ko(nom,c,'« Envoyer » caché alors que l\'adresse est réglée');const h=decodeURIComponent(r.href);if(!h.startsWith(r.url.split('{')[0])||!h.includes('La date me semble fausse.')||!h.includes(k.split('|').slice(1).join('|')))ko(nom,c,'lien « Envoyer » incomplet :',r.href.slice(0,160));
    if(r.ct===false){if(r.champ)ko(nom,c,'champ « Votre contact » encore présent');if(/Contact :/.test(h))ko(nom,c,'ligne « Contact » dans le ticket');if(/github\.com/.test(r.url)&&!/compte GitHub/.test(r.note))ko(nom,c,'la note ne dit pas qu\'un compte GitHub est nécessaire');}}
   await p.click('#sigcp');await p.waitForTimeout(300);
   const st=await p.textContent('#sigst');if(!/copié/.test(st))ko(nom,c,'copie :',st);
   const clip=await p.evaluate(()=>navigator.clipboard.readText().catch(()=>''));if(clip&&!(clip.includes('La date me semble fausse.')&&clip.includes('Lien : ')&&clip.includes('Objet : événement')))ko(nom,c,'texte copié incomplet');
   if(nom==='bureau'&&c===CARTES[0])await p.screenshot({path:path.join(DIR,'..','signal-bureau.png')});if(nom==='tel'&&c===CARTES[0])await p.screenshot({path:path.join(DIR,'..','signal-tel.png')});
   await p.keyboard.press('Escape');await p.waitForTimeout(150);if(!await p.evaluate(()=>document.querySelector('#sigmodal').hidden))ko(nom,c,'Échap ne ferme pas la fenêtre');
   if(await p.evaluate(()=>{const cd=[...document.querySelectorAll('.evcard:not(.introcard)')].find(e=>e.querySelector('.evacts'));return !cd||cd.hidden}))ko(nom,c,'le carton a disparu après la fermeture');}
  // 2. fiche
  const vu=await p.evaluate(()=>{const b=document.querySelector('.evcard:not(.introcard) #evf');if(b){b.click();return true}return false});await p.waitForTimeout(900);n++;
  const df=p.locator('#panel [data-sig="fiche"]');
  if(!vu||!await df.count()){ko(nom,c,'pas de drapeau dans la fiche',vu);}
  else{const g=await p.evaluate(()=>{const R=e=>e.getBoundingClientRect(),d=R(document.querySelector('#panel [data-sig="fiche"]')),x=R(document.querySelector('#pclose')),pn=R(document.querySelector('#panel')),h=R(document.querySelector('#panel .fhead h2'));return {vis:d.width>20&&d.right<=pn.right+1&&d.top>=pn.top-1,chev:!(d.right<=x.left+1||d.left>=x.right),titre:!(h.right<=d.left+1)&&!(h.bottom<=d.top||h.top>=d.bottom)}});
   if(!g.vis)ko(nom,c,'drapeau de fiche hors de la fiche');if(g.chev)ko(nom,c,'drapeau sur le bouton Fermer');if(g.titre)ko(nom,c,'drapeau sur le titre');
   await df.click();await p.waitForTimeout(250);const o=await p.evaluate(()=>({ouvert:!document.querySelector('#sigmodal').hidden,objet:document.querySelector('#sigobj').textContent,titre:document.querySelector('#panel .fhead h2').textContent.trim()}));
   if(!o.ouvert||!o.objet.includes('fiche « '+o.titre))ko(nom,c,'fenêtre de fiche :',JSON.stringify(o));
   await p.click('#sigx');await p.waitForTimeout(150);if(!await p.evaluate(()=>document.querySelector('#sigmodal').hidden))ko(nom,c,'Fermer ne ferme pas');}
  if(errs.length)ko('ERREURS',nom,c,[...new Set(errs)].slice(0,3).join(' | '));await p.close();}
 await ctx.close();}
await b.close();console.log(bad?`${bad} défaut(s)`:`TOUT PASSE (${n} drapeaux essayés)`);process.exit(bad?1:0)})();
