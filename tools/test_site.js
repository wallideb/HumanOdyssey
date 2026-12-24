const ROOT=require('path').resolve(__dirname,'..');
// Test du site assemblé : node tools/test_site.js  (sert site sur un port local)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const R=ROOT+'/site',T={'.html':'text/html; charset=utf-8','.jpg':'image/jpeg','.mp3':'audio/mpeg','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.json':'application/json'};
const srv=http.createServer((q,s)=>{let p=path.join(R,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
 fs.readFile(p,(e,d)=>{if(e){s.writeHead(404);s.end();return}s.writeHead(200,{'content-type':T[path.extname(p)]||'application/octet-stream'});s.end(d)})});
(async()=>{await new Promise(r=>srv.listen(0,r));const B='http://127.0.0.1:'+srv.address().port+'/';
 const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:1440,height:900}});
 // Le bac à sable n'a pas accès aux CDN : polices vides, bibliothèques servies depuis node_modules.
 await ctx.route(/(commons|upload)\.wikimedia\.org/,r=>{const u=r.request().url();let h=0;for(const c of u)h=(h*31+c.charCodeAt(0))>>>0;r.fulfill({status:200,contentType:'image/jpeg',body:fs.readFileSync(ROOT+'/refonte/terre/'+(h%3?'apercu':'portrait')+'.jpg')})});
 await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
 await ctx.route(/cdn\.jsdelivr\.net\/npm\//,r=>{const m=r.request().url().match(/npm\/([a-z0-9-]+)@[^/]+\/(.*)$/);r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(ROOT+'/node_modules/'+m[1]+'/'+m[2])})});
 const pages=['index.html','films/antiquite.html','cartes/afrique.html','cartes/asie.html','cartes/europe.html','cartes/amerique-du-nord.html','cartes/amerique-du-sud.html','cartes/oceanie.html','monde/index.html','credits.html','mentions-legales.html'];
 // version restreinte (ATLAS_CIBLE=main) : seules les pages présentes dans site/ sont testées ; les autres doivent être grisées
 const presentes=pages.filter(pg=>fs.existsSync(R+'/'+pg)), restreint=presentes.length<pages.length;
 let ko=0;const say=(ok,m)=>{if(!ok)ko++;console.log((ok?'ok  ':'KO  ')+m)};
 for(const pg of presentes){const p=await ctx.newPage();const errs=[],bad=[];
  p.on('pageerror',e=>errs.push(String(e).slice(0,120)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,120))});
  p.on('response',r=>{if(r.status()>=400)bad.push(r.url().replace(B,''))});
  await p.goto(B+pg+(pg.startsWith('cartes')?'#annee=1453':''),{waitUntil:'load'});await p.waitForTimeout(2500);
  const L=await p.evaluate(()=>typeof ATLAS_LINKS==='object'?ATLAS_LINKS:null);
  say(!!L&&Object.keys(L).length===11,pg+' : ATLAS_LINKS '+(L?Object.keys(L).length:0)+' liens');
  const PUB=await p.evaluate(()=>typeof ATLAS_PUBLIEES==='undefined'?null:ATLAS_PUBLIEES);
  if(restreint)say(Array.isArray(PUB),pg+' : liste des pages publiées présente ('+JSON.stringify(PUB)+')');
  if(L)for(const k in L){if(PUB&&!PUB.includes(k)&&k!=='credits'&&k!=='mentions')continue;const u=new URL(L[k],B+pg).href;const r=await p.request.get(u);if(r.status()!==200)say(false,pg+' → '+k+' '+L[k]+' : '+r.status())}
  say(!errs.length,pg+' : erreurs console '+errs.length+(errs.length?' '+errs[0]:''));say(!bad.length,pg+' : ressources en échec '+bad.join(','));
  // liens internes du document (crédits, mentions, textes de licence joints) : tous doivent répondre
  for(const h of await p.evaluate(()=>[...document.querySelectorAll('main a[href]')].map(a=>a.getAttribute('href')).filter(h=>!/^(https?:|#|mailto:)/.test(h)))){const r=await p.request.get(new URL(h,B+pg).href);if(r.status()!==200)say(false,pg+' → lien '+h+' : '+r.status())}
  if(pg.startsWith('cartes')){const y=await p.evaluate(()=>document.body.innerText.includes('1453'));say(y,pg+' : lien profond #annee=1453')}
  await p.close()}
 // navigation dans le même onglet : accueil → Asie (si publiée) → film → accueil
 const p=await ctx.newPage();await p.goto(B+'index.html',{waitUntil:'load'});await p.waitForTimeout(1500);
 const pubM=await p.evaluate(()=>atlasPubliee('monde'));   // vue monde publiée : les continents s'ouvrent sur le globe
 if(restreint&&!pubM){
  // continent non publié : lien grisé, atlasGo sans effet, menu « À venir prochainement »
  const r=await p.evaluate(()=>{const a=document.querySelector('a[data-atlas="asie"]');atlasGo('asie');return{grise:!!a&&a.classList.contains('is-avenir')&&!a.hasAttribute('href')&&a.getAttribute('aria-disabled')==='true',texte:a?a.textContent:''}});
  await p.waitForTimeout(800);
  say(r.grise&&/À venir prochainement/.test(r.texte),'carte d\'Asie grisée, « À venir prochainement » ('+r.texte.slice(0,60)+')');
  say(p.url().replace(B,'').split('#')[0]==='index.html','atlasGo(asie) sans effet : '+p.url().replace(B,''));
 }
 if(restreint&&!await p.evaluate(()=>atlasPubliee('carte:asie'))){
  // ancienne carte non publiée : atlasGo('carte:asie') sans effet
  await p.evaluate(()=>atlasGo('carte:asie'));await p.waitForTimeout(800);
  say(p.url().replace(B,'').split('#')[0]==='index.html','atlasGo(carte:asie) sans effet : '+p.url().replace(B,''));
 }
 for(const [k,attendu] of (pubM?[['asie','monde/index.html']]:[]).concat([['antiquite','films/antiquite.html'],['accueil','index.html']])){
  await Promise.all([p.waitForNavigation({timeout:15000}).catch(()=>0),p.evaluate(k=>atlasGo(k),k)]);await p.waitForTimeout(1500);
  say(p.url().replace(B,'').split('#')[0].split('?')[0]===attendu,'atlasGo('+k+') → '+p.url().replace(B,''))}
 if(pubM){
  // pendant un résumé, clic sur un autre continent → fiche → « Passer au résumé d'Asie » : même année, en lecture
  await p.goto(B+'monde/index.html#continent=europe&annee=395',{waitUntil:'load'});await p.waitForTimeout(4000);
  await p.evaluate(()=>__film.play());await p.waitForTimeout(800);await p.mouse.move(640,400);
  for(let i=0;i<6;i++){await p.mouse.wheel(0,400);await p.waitForTimeout(150)}
  await p.mouse.down();await p.mouse.move(260,400,{steps:12});await p.mouse.up();await p.waitForTimeout(800);
  const q=await p.evaluate(()=>__film.locate('Rouran')),y=await p.evaluate(()=>Math.round(__film.state().year));
  if(q)await p.mouse.click(q[0],q[1]);await p.waitForTimeout(700);const bt=await p.$('[data-passer="asie"]');
  say(!!bt,'clic sur l\'Asie pendant le résumé Europe : bouton '+(bt?await bt.textContent():'absent'));
  if(bt){await Promise.all([p.waitForNavigation({timeout:15000}).catch(()=>0),bt.click()]);await p.waitForTimeout(3000);
   const r=await p.evaluate(()=>[__film.FILM.carte,__film.mode(),__film.playing(),Math.round(__film.state().year)]);
   say(r[0]==='asie'&&r[1]==='film'&&r[2]&&r[3]>=y&&r[3]<y+80,'résumé d\'Asie pris en cours à '+y+' : '+r.join(' '))}
 }
 if(pubM){
  // « Une période, plusieurs continents » : Europe puis Asie, 380–400 apr. J.-C.  ; l'Asie prend la suite au début de la phrase qui couvre 380 (voix)
  await p.goto(B+'monde/index.html#continent=europe&annee=380',{waitUntil:'load'});await p.waitForTimeout(4000);
  await p.click('#tourBtn');await p.fill('#tourA','380');await p.selectOption('#tourAe','1');await p.fill('#tourB','400');await p.selectOption('#tourBe','1');
  await p.click('#tourC label:has-text("Asie") input');await p.click('#tourGo');let r=null;
  for(let i=0;i<90&&!(r&&r[0]==='asie'&&r[2]);i++){await p.waitForTimeout(1000);r=await p.evaluate(()=>[__film.FILM.carte,__film.mode(),__film.playing(),Math.round(__film.state().year)]).catch(()=>null)}
  say(r&&r[0]==='asie'&&r[1]==='film'&&r[2]&&r[3]>=300&&r[3]<480,'parcours Europe → Asie, 380–400 : '+(r||[]).join(' '))
 }
 say(b.contexts().reduce((n,c)=>n+c.pages().length,0)===1,'aucun nouvel onglet ouvert');
 await b.close();srv.close();console.log(ko?ko+' ÉCHEC(S)':'TOUT PASSE');process.exit(ko?1:0)})();
