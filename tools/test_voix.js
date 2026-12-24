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
  await p.click('#bVoix');await p.waitForTimeout(400);ok('accueil : bouton Voix → silence',!(await son(p)).joue);await p.context().close()})(),
 (async()=>{const p=await page('monde/index.html#continent=europe&libre&annee=1450'),F=(f,x)=>p.evaluate(f,x),att=(f,t=30000)=>p.waitForFunction(f,null,{timeout:t,polling:120}).then(()=>true,()=>false),EV=()=>window.__sons.some(a=>/voix\/evt-/.test(a.src)&&!a.paused&&a.currentTime>.5);
  await p.evaluate(()=>atlasProgress.set('monde.auto',1));await p.click('#play');ok('exploration : l’événement est dit quand son carton s’ouvre',await att(EV));
  const v0=await F(()=>__film.lib().vt);await F(()=>{const c=document.querySelector('#cv'),e=(t,x)=>c.dispatchEvent(new PointerEvent(t,{pointerId:1,pointerType:'mouse',button:0,clientX:x,clientY:300,bubbles:true}));e('pointerdown',900);e('pointermove',930);e('pointermove',960);e('pointerup',960)});await p.waitForTimeout(700);
  ok('exploration : faire glisser le globe n’arrête pas la voix',await F(EV)&&await F(()=>__film.lib().vt)>v0);
  await F(()=>{if(!__film.playing())__film.play()});await att(EV,8000);await F(()=>document.querySelector('#play').click());await p.waitForTimeout(400);const q=await F(()=>[__film.playing(),__film.lib().vt,__sons.filter(a=>/voix/.test(a.src)&&!a.paused).length]);ok('exploration : le bouton pause arrête la voix',!q[0]&&q[2]===0,q);
  await F(()=>document.querySelector('#play').click());await p.waitForTimeout(900);const r=await F(()=>[__film.playing(),__film.lib().vt,!!__film.lib().ev]);ok('exploration : lecture → la voix reprend où elle en était',r[2]&&r[1]>q[1]&&r[1]<q[1]+3,[q,r]);
  await F(()=>{const L=__film.lib();L.vt=L.ev.a[0]-.8});const t0=await F(()=>__film.lib().ev.v[0][1]);ok('exploration : la voix finie, la lecture reprend seule (Enchaîner)',await att(()=>!__film.lib().ev||__film.lib().ev.v[0][1]!==window.__t0,6000),t0);
  await F(()=>{location.hash='continent=europe&visite='+ATLAS_VISITES.find(v=>v[1]==='europe')[0]});ok('visite : l’introduction est dite',await att(()=>window.__sons.some(a=>/voix\/visite-.*-00/.test(a.src)&&!a.paused&&a.currentTime>.4),12000)||!await F(()=>!!__film.tour().v.a));
  await F(()=>{const T=__film.tour();T.lu=(T.v.a||[0])[0]+1});ok('visite : puis la première étape',await att(()=>window.__sons.some(a=>/voix\/visite-.*-01/.test(a.src)&&!a.paused&&a.currentTime>.4),12000)||!await F(()=>!!__film.tour().v.steps[0][7]));
  await p.context().close()})(),
 (async()=>{const p=await page('monde/index.html#continent=europe'),att=(f,t=30000)=>p.waitForFunction(f,null,{timeout:t,polling:120}).then(()=>true,()=>false);await p.waitForTimeout(1500);
  await p.evaluate(()=>{document.querySelector('#tourBtn').click();const v=(q,x)=>{document.querySelector(q).value=x};v('#tourA',300);v('#tourAe','1');v('#tourB',330);v('#tourBe','1');const i=document.querySelector('#tourC [data-c="asie"] input');if(!i.checked)i.click();document.querySelector('#tourGo').click()});
  ok('période : « Commençons par l’Europe » est dit',await att(()=>window.__sons.some(a=>/trans-debut-europe/.test(a.src)&&a.currentTime>.3)));
  ok('période : puis le résumé reprend au début d’une phrase',await att(()=>__film.playing()&&window.__sons.some(a=>/film-europe/.test(a.src)&&!a.paused&&a.currentTime>.3)));
  await p.evaluate(()=>{const s=__film.state().p;__film.advance(Math.max(.1,__film.timeOfYear(330)-__film.g()))});ok('période : la liaison vers l’Asie est dite, puis son résumé',await att(()=>window.__sons.some(a=>/trans-(fin|alors|retour)-asie/.test(a.src)&&a.currentTime>.3))&&await att(()=>__film.FILM.carte==='asie'&&__film.playing()));
  await p.context().close()})()]);
 coupe=true;{const p=await page('films/antiquite.html');await p.click('#go');const g=await p.waitForFunction(()=>__film.g()>2,null,{timeout:25000}).then(()=>true,()=>false);ok('sons absents : le film avance quand même',g);await p.context().close()}
 await b.close();srv.close();console.log(ko?ko+' ÉCHEC(S)':'TOUT PASSE');process.exit(ko?1:0)})();
