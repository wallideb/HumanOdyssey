const ROOT=require('path').resolve(__dirname,'..');
// Audit UX par parcours réel (vrais clics, pas d'accès interne au moteur) sur le site assemblé site.
// node tools/ux_audit.js <page> <bureau|tel|moyen> [dossier de sortie]   ex. : node tools/ux_audit.js cartes/asie.html bureau
// AUDIT_BASE=https://wallideb.github.io/HumanOdyssey/dev/ node tools/ux_audit.js … : même parcours sur le site en ligne (vraies images)
// À chaque étape : contrôles automatiques (boutons recouverts, blocs qui se chevauchent, éléments rognés, textes tronqués
// ou trop petits, débordement, erreurs) + capture. Sortie : <sortie>/<page>-<vue>-NN-<étape>.png et <page>-<vue>.json
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const R=ROOT+'/site',T={'.html':'text/html; charset=utf-8','.jpg':'image/jpeg','.mp3':'audio/mpeg','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.json':'application/json'};
const [pg,vue='bureau',OUT=ROOT+'/refonte/audit']=process.argv.slice(2);
const VP={bureau:{width:1440,height:900},moyen:{width:1024,height:700},tel:{width:390,height:844}}[vue],tel=vue==='tel';
const nom=(pg.startsWith('monde/')?'monde':pg.replace(/^.*\//,'').replace('.html',''))+'-'+vue; fs.mkdirSync(OUT,{recursive:true});

/* ---------- contrôles génériques, exécutés dans la page ---------- */
function controle(tel){
 const vw=innerWidth,vh=innerHeight,F=[],nm=e=>{if(!e)return '?';let s=e.id?'#'+e.id:e.tagName.toLowerCase()+(typeof e.className==='string'&&e.className.trim()?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):'');const t=(e.getAttribute&&e.getAttribute('aria-label')||e.textContent||'').trim().replace(/\s+/g,' ').slice(0,26);return s+(t?' «'+t+'»':'')};
 const vis=e=>{const s=getComputedStyle(e);if(s.visibility==='hidden'||s.display==='none')return null;const r=e.getBoundingClientRect();return r.width<2||r.height<2?null:r};
 const clip=e=>{const r=e.getBoundingClientRect();let x0=r.left,y0=r.top,x1=r.right,y1=r.bottom,defil=false;
  for(let a=e;a;a=a.parentElement){const s=getComputedStyle(a);if(+s.opacity<.05||s.visibility==='hidden'||s.pointerEvents==='none'&&a===e)return null;if(a===e)continue;
   const o=s.overflow+s.overflowX+s.overflowY;if(/(hidden|auto|scroll|clip)/.test(o)){if(/(auto|scroll)/.test(o))defil=true;const q=a.getBoundingClientRect();x0=Math.max(x0,q.left);y0=Math.max(y0,q.top);x1=Math.min(x1,q.right);y1=Math.min(y1,q.bottom)}}
  const X0=Math.max(x0,0),Y0=Math.max(y0,0),X1=Math.min(x1,vw),Y1=Math.min(y1,vh);
  return {ok:X1-X0>2&&Y1-Y0>2,x:(X0+X1)/2,y:(Y0+Y1)/2,part:Math.max(0,X1-X0)*Math.max(0,Y1-Y0)/(r.width*r.height),defil,hors:(r.right>vw+3||r.left<-3||r.bottom>vh+3||r.top<-3)&&x0===r.left&&x1===r.right&&y0===r.top&&y1===r.bottom}};
 const inert=e=>{for(let a=e;a;a=a.parentElement)if(getComputedStyle(a).pointerEvents==='none')return true;return false};
 // A. boutons recouverts par un autre élément (clic impossible ou trompeur)
 const couv={};let petits=0,exP=[];
 for(const e of document.querySelectorAll('button,a[href],input,select,[role=button]')){const r=vis(e);if(!r||e.disabled||inert(e))continue;const c=clip(e);if(!c||!c.ok){continue}
  if(e.tagName==='A'&&e.getClientRects().length>1){const q=e.getClientRects()[0];c.x=q.left+q.width/2;c.y=q.top+q.height/2}
  const t=document.elementFromPoint(c.x,c.y);if(t&&t!==e&&!e.contains(t)&&!(t.tagName==='LABEL'&&t.contains(e))&&!(t.closest('label')&&t.closest('label').contains(e))){const k=nm(t.closest('[id]')||t).slice(0,60);(couv[k]=couv[k]||[]).push(nm(e))}
  if(c.hors&&!c.defil)F.push(['rogné par l\'écran',nm(e)+' ('+Math.round(r.left)+','+Math.round(r.top)+' '+Math.round(r.width)+'×'+Math.round(r.height)+')']);
  if(Math.min(r.width,r.height)<(tel?30:16)&&!e.closest('#ticks')&&e.tagName!=='A'&&!(e.tagName==='INPUT'&&e.closest('label'))){petits++;if(exP.length<3)exP.push(nm(e)+' '+Math.round(r.width)+'×'+Math.round(r.height))}}
 for(const k in couv)F.push(['recouvert',couv[k].length+' élément(s) sous '+k+' : '+couv[k].slice(0,3).join(' ; ')]);
 if(petits)F.push(['cible trop petite',petits+' élément(s), ex. '+exP.join(' ; ')]);
 // B. blocs (panneaux flottants) qui se chevauchent
 const blocs=[];for(const e of document.querySelectorAll('body *')){if(e.closest('svg'))continue;const s=getComputedStyle(e);if(!/fixed|absolute|sticky/.test(s.position))continue;const r=vis(e);if(!r||r.width*r.height<5000||+s.opacity<.3)continue;
  const m=s.backgroundColor.match(/rgba?\(([^)]+)\)/),al=m?(m[1].split(',')[3]===undefined?1:+m[1].split(',')[3]):0;if(al<.3&&s.backdropFilter==='none'&&s.backgroundImage==='none')continue;
  if(r.width*r.height>vw*vh*.6)continue;const c=clip(e);if(!c||!c.ok)continue;blocs.push({e,r})}
 const top=blocs.filter(b=>!blocs.some(o=>o!==b&&o.e.contains(b.e)));
 for(let i=0;i<top.length;i++)for(let j=i+1;j<top.length;j++){const a=top[i].r,b=top[j].r,w=Math.min(a.right,b.right)-Math.max(a.left,b.left),h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
  if(w>6&&h>6&&w*h>500)F.push(['chevauchement',nm(top[i].e).slice(0,44)+' × '+nm(top[j].e).slice(0,44)+' : '+Math.round(w)+'×'+Math.round(h)+' px'])}
 for(const b of top){const r=b.r;if(r.right>vw+3||r.left<-3||r.bottom>vh+3||r.top<-3)F.push(['bloc hors écran',nm(b.e).slice(0,50)+' ('+Math.round(r.left)+','+Math.round(r.top)+' → '+Math.round(r.right)+','+Math.round(r.bottom)+')'])}
 // C. textes tronqués, coupés ou trop petits
 let tr=[],cp=[],pt=0,exT=[];
 for(const e of document.querySelectorAll('body *')){if(e.closest('svg')||!e.firstChild)continue;const txt=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.nodeValue).join('').trim();if(!txt)continue;const r=vis(e);if(!r)continue;const c=clip(e);if(!c||!c.ok)continue;const s=getComputedStyle(e);
  if(e.scrollWidth>e.clientWidth+2&&/hidden|clip/.test(s.overflowX)&&e.clientWidth>0)tr.push(nm(e));
  if(e.scrollHeight>e.clientHeight+3&&/hidden|clip/.test(s.overflowY)&&e.clientHeight>0&&s.webkitLineClamp==='none')cp.push(nm(e));
  if(parseFloat(s.fontSize)<12&&parseFloat(s.fontSize)>0){pt++;if(exT.length<3)exT.push(nm(e)+' '+s.fontSize)}}
 if(tr.length)F.push(['texte tronqué',tr.length+' : '+tr.slice(0,4).join(' ; ')]);if(cp.length)F.push(['texte coupé en hauteur',cp.length+' : '+cp.slice(0,4).join(' ; ')]);if(pt)F.push(['texte < 12 px',pt+' : '+exT.join(' ; ')]);
 if(document.documentElement.scrollWidth>vw+1)F.push(['débordement horizontal',document.documentElement.scrollWidth+' px pour '+vw]);
 return F}

/* ---------- état lisible à l'écran (DOM seulement) ---------- */
const etat=p=>p.evaluate(()=>{const q=s=>document.querySelector(s),c=q('#evcard'),v=e=>!!e&&!e.hidden&&e.getBoundingClientRect().width>0;
 return {an:(q('#yearbig')||{}).firstChild?q('#yearbig').firstChild.nodeValue.trim():'',ere:(q('#erab')||{}).textContent||'',carton:v(c)?c.dataset.key:null,lecture:(q('#play')||{getAttribute(){}}).getAttribute('aria-label'),
  fiche:v(q('#pclose')),classes:document.body.className,url:location.hash}});

(async()=>{
 const srv=http.createServer((q,s)=>{let f=path.join(R,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);s.end();return}s.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});s.end(d)})});
 await new Promise(r=>srv.listen(0,r));
 // AUDIT_BASE=https://…/dev/ : audit du site en ligne, avec les vraies images de Wikimedia Commons (relecture « en conditions réelles »)
 const EN_LIGNE=!!process.env.AUDIT_BASE, B=EN_LIGNE?process.env.AUDIT_BASE.replace(/\/?$/,'/'):'http://127.0.0.1:'+srv.address().port+'/';
 const b=await chromium.launch(),ctx=await b.newContext({viewport:VP,isMobile:tel,hasTouch:tel,deviceScaleFactor:1});
 if(!EN_LIGNE) await ctx.route(/(commons|upload)\.wikimedia\.org/,r=>{const u=r.request().url();let h=0;for(const c of u)h=(h*31+c.charCodeAt(0))>>>0;r.fulfill({status:200,contentType:'image/jpeg',body:fs.readFileSync(ROOT+'/refonte/terre/'+(h%3?'apercu':'portrait')+'.jpg')})});
 await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
 await ctx.route(/cdn\.jsdelivr\.net\/npm\//,r=>{const m=r.request().url().match(/npm\/([a-z0-9-]+)@[^/]+\/(.*)$/);r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(ROOT+'/node_modules/'+m[1]+'/'+m[2])})});
 const p=await ctx.newPage(),J=[];let n=0,errs=[];
 p.on('pageerror',e=>errs.push(String(e).slice(0,160)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,160))});
 const sl=ms=>p.waitForTimeout(ms);
 let wk=0;const reveil=async()=>{if(tel){/* interface effacée : un toucher sur la carte la rappelle */if(await p.evaluate(()=>!!document.querySelector('.ak-idle'))){await p.touchscreen.tap(VP.width/2,150);await p.waitForTimeout(450)}return}wk++;await p.mouse.move(VP.width/2+(wk%2?7:-7),96+(wk%3));await p.waitForTimeout(260)};
 const clic=async(sel,o={})=>{try{await reveil();await p.click(sel,{timeout:o.t||3500});return true}catch(e){const l=String(e).split('\n').find(x=>/intercepts/.test(x));return 'clic impossible sur '+sel+(l?' — '+l.replace(/\u001b\[\d+m/g,'').trim().slice(0,110):/Timeout/.test(String(e))?' — introuvable ou invisible':'')}};
 const carton=async(avant,t=75000)=>{try{await p.waitForFunction(k=>{const c=document.querySelector('#evcard');return c&&!c.hidden&&c.getBoundingClientRect().width>0&&c.dataset.key!==k},avant||'',{timeout:t});await sl(1500);return true}catch(e){return 'aucun carton d\'événement après '+t/1000+' s'}};
 // une étape : actions (chaînes = clics ; fonctions = libres), puis contrôle + capture ; attendu(e) → message si l'état est faux
 const etape=async(titre,actions,attendu)=>{const D=[];errs=[];
  for(const a of [].concat(actions||[])){let r=true;try{r=typeof a==='string'?await clic(a):await a()}catch(e){r='exception : '+String(e).slice(0,140)}if(r!==true&&r!==undefined&&r!==null)D.push(['action',String(r)]);await sl(450)}
  await sl(900);if(!/repos/.test(titre))await reveil();const e=await etat(p);if(attendu){const m=await attendu(e);if(m)D.push(['état inattendu',m])}
  for(const f of await p.evaluate(controle,tel))D.push(f);for(const x of [...new Set(errs)])D.push(['erreur console',x]);
  const f=nom+'-'+String(++n).padStart(2,'0')+'-'+titre+'.png';await p.screenshot({path:path.join(OUT,f)});J.push({etape:titre,capture:f,etat:e,defauts:D});
  console.log(String(n).padStart(2,'0'),titre.padEnd(26),'an',String(e.an).padEnd(16),'|',D.length?D.map(d=>d[0]).join(', '):'—');return e};
 const existe=s=>p.evaluate(s=>{const e=document.querySelector(s);return !!e&&!e.hidden&&e.getBoundingClientRect().width>0},s);
 await p.goto(B+pg,{waitUntil:'load'});await sl(2600);
 const sc=require('./ux_scenarios.js');await (pg.startsWith('cartes')?sc.carte:pg.startsWith('films')?sc.film:pg.startsWith('monde')?sc.globe:sc.accueil)({p,etape,clic,carton,existe,sl,reveil,etat:()=>etat(p),tel,vue,B,ctx});
 fs.writeFileSync(path.join(OUT,nom+'.json'),JSON.stringify(J,null,1));
 const tot=J.reduce((s,x)=>s+x.defauts.length,0);console.log('FIN',nom,':',J.length,'étapes,',tot,'signalement(s)');await b.close();srv.close()})();
