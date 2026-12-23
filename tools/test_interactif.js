// Film interactif sur le site assemblé : relais d'un continent à l'autre sans recharger la page, carrefours, mots du sous-titre, caméra.
//   node tools/test_interactif.js        (après les constructions et tools/build_site.py)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const S=path.join(__dirname,'..','site'),T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mp3':'audio/mpeg','.jpg':'image/jpeg','.woff2':'font/woff2'};
let ko=0;const ok=(n,c,d)=>{console.log((c?'ok     ':'ÉCHEC  ')+n+(c||d===undefined?'':' → '+JSON.stringify(d)));if(!c)ko++};
(async()=>{const srv=http.createServer((q,r)=>{const f=path.join(S,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(S)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(0,'127.0.0.1');await new Promise(f=>srv.on('listening',f));
 const B='http://127.0.0.1:'+srv.address().port+'/',b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 const page=async(u,tel,prog={})=>{const c=await b.newContext({viewport:tel?{width:390,height:844}:{width:1280,height:800},isMobile:!!tel,hasTouch:!!tel});
  await c.addInitScript(p=>{if(!localStorage.getItem('atlas-progress'))localStorage.setItem('atlas-progress',JSON.stringify(p));const A=window.Audio;window.__sons=[];window.Audio=function(s){const a=new A(s);window.__sons.push(a);return a}},{'guide.antiquite':1,'guide.monde':1,'guide.accueil':1,'monde.amorce':1,...prog});
  const p=await c.newPage();p.on('pageerror',e=>ok('erreur de page : '+e.message,false));p.F=(f,a)=>p.evaluate(f,a);p.att=(f,a,t=12000)=>p.waitForFunction(f,a,{timeout:t,polling:100}).then(()=>true,()=>false);await p.goto(B+u);await p.att(()=>window.__film&&__film.terre.stats.texture);return p};
 const CAS={
 relais:async()=>{const p=await page('monde/index.html#continent=asie&annee=378&lecture');await p.att(()=>__film.mode()==='film'&&__film.playing());await p.waitForTimeout(1500);
  await p.F(()=>{window.__marque=1;window.__vieux=__film;const v=__film.view();window.__dep=v.ll.slice();location.hash='continent=europe&annee=378&lecture'});
  ok('relais : autre continent, même page',await p.att(()=>window.__marque&&__film!==__vieux&&__film.FILM.carte==='europe'));
  const d=await p.F(()=>{const a=__film.view().ll,b=__dep;return Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])});ok('relais : la caméra part de la vue quittée',d<25,d);
  ok('relais : le film reprend à la même date',await p.att(()=>__film.playing())&&await p.F(()=>Math.abs(__film.state().year-378)<60),await p.F(()=>__film.state().year));
  ok('relais : l’ancienne boucle est arrêtée',await p.F(async()=>{const n=__vieux.frames();await new Promise(f=>setTimeout(f,600));return __vieux.frames()===n&&__film.frames()>0}));
  await p.keyboard.press('Space');await p.waitForTimeout(200);ok('relais : une seule écoute du clavier (Espace = pause)',await p.F(()=>!__film.playing()));
  ok('relais : une seule musique',await p.F(()=>__sons.filter(a=>/musique/.test(a.src)).length)<=1);
  ok('relais : le continent reste dans l’adresse',/continent=europe&plan=/.test(p.url()),p.url());
  await p.F(()=>{location.hash='continent=afrique&libre&annee=1450'});ok('relais : vers l’exploration libre d’un autre continent',await p.att(()=>__film.FILM.carte==='afrique'&&__film.mode()==='libre'&&__film.XC.afrique));
  await p.F(()=>{location.hash='continent=asie&libre&annee=1500'});ok('relais : données de l’exploration rejouées',await p.att(()=>__film.FILM.carte==='asie'&&__film.XC.afrique&&__film.XC.asie&&__film.view().act.length>20));
  await p.goBack();ok('relais : bouton Précédent du navigateur',await p.att(()=>__film.FILM.carte==='afrique'&&window.__marque));
  ok('relais : une seule Terre à l’écran',await p.F(()=>document.querySelectorAll('#terre').length===1&&document.querySelectorAll('#stage>canvas').length===4));await p.context().close()},
 };
 const L=process.argv.slice(2);await Promise.all(Object.keys(CAS).filter(k=>!L.length||L.includes(k)).map(k=>CAS[k]().catch(e=>ok(k+' : '+e.message.split('\n')[0],false))));
 await b.close();srv.close();console.log(ko?ko+' ÉCHEC(S)':'TOUT PASSE');process.exit(ko?1:0)})();
