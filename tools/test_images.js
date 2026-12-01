const ROOT=require('path').resolve(__dirname,'..');
// Cartons illustrés : pour chaque événement doté d'une image, le carton est ouvert (bureau puis téléphone) et l'on vérifie
// que l'image s'affiche, que les boutons tiennent dans le carton, que rien ne recouvre la navigation, et que le crédit est visible.
// Les images sont servies localement (un paysage, un portrait) : le réseau du bac à sable n'atteint pas Wikimedia.
const {chromium}=require('playwright'),fs=require('fs');
const CARTES=process.argv[2]?process.argv[2].split(','):['afrique','asie','europe','amnord','amsud','oceanie'];
(async()=>{const b=await chromium.launch();let bad=0,n=0;
for(const [nom,vp] of (process.env.VP?[['bureau',{width:+process.env.VP.split('x')[0],height:+process.env.VP.split('x')[1]}]]:[['bureau',{width:1440,height:900}],['tel',{width:390,height:844}]])){
 const ctx=await b.newContext({viewport:vp,hasTouch:nom==='tel',isMobile:nom==='tel'});
 await ctx.route(/(commons|upload)\.wikimedia\.org/,r=>{const u=r.request().url();let h=0;for(const c of u)h=(h*31+c.charCodeAt(0))>>>0;r.fulfill({status:200,contentType:'image/jpeg',body:fs.readFileSync(ROOT+'/refonte/terre/'+(h%3?'apercu':'portrait')+'.jpg')})});
 await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
 for(const c of CARTES){const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,140)));
  await p.goto('file://'+ROOT+'/refonte/vivant/'+c+'.html');await p.waitForFunction(()=>window.__atlas&&window.__atlas.showEv);await p.waitForTimeout(1200);
  const ks=await p.evaluate(()=>window.__atlas.images.filter(k=>!k.startsWith('fiche:')));
  for(const k of ks){n++;const ok=await p.evaluate(k=>window.__atlas.showEv(k),k);if(!ok){bad++;console.log('ABSENT',nom,c,k);continue}
   try{await p.waitForFunction(()=>{const f=document.querySelector('.evcard:not(.introcard) figure.aimg');return f&&f.classList.contains('ok')},null,{timeout:4000})}catch(e){}
   await p.waitForTimeout(120);
   const d=await p.evaluate(tel=>{const cd=[...document.querySelectorAll('.evcard:not(.introcard)')].find(e=>!e.hidden&&e.querySelector('.evacts'));if(!cd)return ['pas de carton'];
    const R=e=>e.getBoundingClientRect(),P=[],f=cd.querySelector('figure.aimg'),ac=cd.querySelector('.evacts'),nav=cd.querySelector('.evnav'),c=R(cd);
    if(!f)return ['pas d\'image'];if(!f.classList.contains('ok'))P.push('image non affichée');const fr=R(f.querySelector('.aimgl'));if(fr.width<50||fr.height<50)P.push('image trop petite '+Math.round(fr.width)+'×'+Math.round(fr.height));
    if(cd.scrollHeight-cd.clientHeight>2&&!cd.classList.contains('evlong'))P.push('carton qui défile de '+(cd.scrollHeight-cd.clientHeight)+' px sans boutons collés');if(cd.classList.contains('evlong'))window.__longs=(window.__longs||0)+1;
    if(R(ac).bottom>c.bottom+1)P.push('boutons hors du carton');
    const cr=cd.classList.contains('evth')?cd.querySelector('.imgcr'):f.querySelector('figcaption');if(tel&&!cd.classList.contains('evth'))P.push('vignette absente sur téléphone');if(!cr||R(cr).height<8||R(cr).bottom>c.bottom+1||!/\S/.test(cr.textContent))P.push('crédit non visible');
    if(nav){const a=R(nav);if(!(a.right<=fr.left+1||a.left>=fr.right-1||a.bottom<=fr.top+1||a.top>=fr.bottom-1))P.push('navigation sous l\'image');if(a.right>c.right+1)P.push('navigation hors du carton')}
    for(const e of cd.querySelectorAll('.evin h3,.evin .ey')){const a=R(e);if(a.right>c.right+1)P.push('texte hors du carton')}
    if(c.right>innerWidth+1||c.left<-1||c.bottom>innerHeight+1)P.push('carton hors écran');return P},nom==='tel');
   if(d.length){bad++;console.log(nom,c,k,'→',d.join(' ; '))}}
  const lg=await p.evaluate(()=>window.__longs||0);if(lg)console.log('  note',nom,c,':',lg,'carton(s) dont le texte défile, boutons collés');if(errs.length){bad++;console.log('ERREURS',nom,c,[...new Set(errs)].slice(0,3).join(' | '))}await p.close();}
 await ctx.close();}
await b.close();console.log(bad?`${bad} défaut(s) sur ${n} cartons`:`TOUT PASSE (${n} cartons illustrés)`);process.exit(bad?1:0)})();
