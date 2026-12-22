// Voix des films sur le site assemblé : le son joue, mène l'horloge, se coupe, se recale après un saut ; sans son, le film avance seul.
//   node tools/test_voix.js        (après voix/enregistrer.py, les constructions et tools/build_site.py)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const S=path.join(__dirname,'..','site'),T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mp3':'audio/mpeg','.jpg':'image/jpeg','.woff2':'font/woff2'};
let ko=0;const ok=(n,c,d)=>{console.log((c?'ok     ':'ÉCHEC  ')+n+(c||d===undefined?'':' → '+JSON.stringify(d)));if(!c)ko++};
(async()=>{let coupe=false;const srv=http.createServer((q,r)=>{const f=path.join(S,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));
  if(!f.startsWith(S)||!fs.existsSync(f)||(coupe&&/film-.*mp3/.test(f))){r.writeHead(404);return r.end()}
  const b=fs.readFileSync(f),h={'Content-Type':T[path.extname(f)]||'application/octet-stream','Accept-Ranges':'bytes'},m=/bytes=(\d+)-(\d*)/.exec(q.headers.range||'');
  if(m){const a=+m[1],z=m[2]?+m[2]:b.length-1;r.writeHead(206,{...h,'Content-Range':`bytes ${a}-${z}/${b.length}`});return r.end(b.subarray(a,z+1))}
  r.writeHead(200,h);r.end(b)}).listen(0,'127.0.0.1');await new Promise(f=>srv.on('listening',f));
 const B='http://127.0.0.1:'+srv.address().port+'/',b=await chromium.launch({args:['--autoplay-policy=user-gesture-required']});
 const page=async(u,vp={width:1280,height:800})=>{const c=await b.newContext({viewport:vp,isMobile:vp.width<500,hasTouch:vp.width<500});
  await c.addInitScript(()=>{if(!localStorage.getItem('atlas-progress'))localStorage.setItem('atlas-progress','{"guide.antiquite":1,"guide.monde":1,"guide.accueil":1}');const A=window.Audio;window.__sons=[];window.Audio=function(s){const a=new A(s);window.__sons.push(a);return a}});
  const p=await c.newPage();p.on('pageerror',e=>ok('erreur de page : '+e.message,false));await p.goto(B+u);await p.waitForTimeout(3500);return p};
 const son=p=>p.evaluate(()=>{const a=window.__sons.find(a=>/film-/.test(a.src));return a?{f:a.src.split('/').pop().split('?')[0],t:a.currentTime,joue:!a.paused&&!a.ended}:null});
 const joue=p=>p.waitForFunction(()=>window.__sons.some(a=>/film-/.test(a.src)&&!a.paused&&a.currentTime>1),null,{timeout:25000}).catch(()=>{});   // machine chargée : on attend le son, pas une durée fixe
 await Promise.all([
 (async()=>{const p=await page('films/antiquite.html'),F=f=>p.evaluate(f);await p.click('#go');await joue(p);let s=await son(p),st=await F(()=>{const s=__film.state(),q=s.p;return{r:s.t-q.move-.3,sub:s.sub,i:q.i}});
  ok('film : le son du premier plan joue',s&&s.joue&&s.f==='film-antiquite-01.mp3',s);ok('film : horloge et son ensemble (< 0,3 s)',s&&Math.abs(s.t-st.r)<.3,[s,st]);ok('film : le sous-titre est le texte dit',/cinq mille ans/.test(st.sub),st.sub);
  await F(()=>{const q=__film.PLANS[8];__film.seek(q.t0+q.move+3)});await p.waitForTimeout(2500);s=await son(p);st=await F(()=>{const s=__film.state();return s.t-s.p.move-.3});ok('film : après un saut, le bon son au bon instant',s&&s.joue&&s.f==='film-antiquite-09.mp3'&&Math.abs(s.t-st)<.35,[s,st]);
  await F(()=>__film.pause());await p.waitForTimeout(400);s=await son(p);ok('film : la pause arrête la voix',!s.joue,s);await F(()=>__film.play());await p.waitForTimeout(900);
  await F(()=>document.querySelector('#snd').click());await p.waitForTimeout(400);const g0=await F(()=>__film.g());await p.waitForTimeout(1500);s=await son(p);ok('film : son coupé, la voix se tait et le film avance',!s.joue&&await F(()=>__film.g())-g0>.3,s);await F(()=>document.querySelector('#snd').click());
  const n=await F(()=>__film.TOTAL);await F(()=>document.querySelector('#vx').click());await p.waitForTimeout(4500);ok('film : voix coupée → textes d’origine, même plan, lecture reprise',await F(()=>__film.TOTAL)!==n&&await F(()=>__film.state().p.i)>=8&&await F(()=>__film.playing()&&document.querySelector('#vx').getAttribute('aria-pressed')==='false'),[n,await F(()=>[__film.TOTAL,__film.state().p.i,__film.playing()])]);await p.context().close()})(),
 (async()=>{const p=await page('monde/index.html#continent=asie',{width:390,height:844}),F=f=>p.evaluate(f);await p.click('#go');await joue(p);const s=await son(p);ok('résumé Asie, téléphone : la voix joue',s&&s.joue&&s.f==='film-asie-01.mp3',s);
  const d=await F(()=>{const f=document.querySelector('#frise').getBoundingClientRect();return[...document.querySelectorAll('#frise button')].filter(b=>b.offsetWidth).every(b=>b.getBoundingClientRect().right<=f.right)});ok('résumé, téléphone : la barre tient à l’écran avec le bouton Voix',d);await p.context().close()})(),
 (async()=>{const p=await page('index.html');await p.click('#bUn');await joue(p);const s=await son(p),e=await p.evaluate(()=>__accueil.etat());ok('accueil : la voix de l’étape 1 joue, avec l’horloge',s&&s.joue&&s.f==='film-accueil-01.mp3'&&Math.abs(s.t-(e.tLect/1000-1))<.35,[s,e.tLect]);
  await p.click('#bVoix');await p.waitForTimeout(400);ok('accueil : bouton Voix → silence',!(await son(p)).joue);await p.context().close()})()]);
 coupe=true;{const p=await page('films/antiquite.html');await p.click('#go');const g=await p.waitForFunction(()=>__film.g()>2,null,{timeout:25000}).then(()=>true,()=>false);ok('sons absents : le film avance quand même',g);await p.context().close()}
 await b.close();srv.close();console.log(ko?ko+' ÉCHEC(S)':'TOUT PASSE');process.exit(ko?1:0)})();
