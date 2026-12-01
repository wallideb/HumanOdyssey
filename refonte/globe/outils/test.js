const ROOT=require('path').resolve(__dirname,'..','..','..');
// Tests du module terre.js : erreurs console, calage des projections (points de repère rendus par le nuanceur,
// comparaison avec d3-geo), aplatissement, repli canvas 2D, perte de contexte, images par seconde, captures.
// Usage : node test.js [captures]      (sert refonte/globe en HTTP local, Chromium sans tête + SwiftShader)
const {chromium}=require('playwright'), http=require('http'), fs=require('fs'), path=require('path');
const DIR=path.join(__dirname,'..'), CAP=path.join(DIR,'..','captures'), D3=ROOT+'/node_modules/d3-geo/dist/d3-geo.min.js', D3A=ROOT+'/node_modules/d3-array/dist/d3-array.min.js';
const MIME={'.html':'text/html','.js':'text/javascript','.jpg':'image/jpeg','.png':'image/png'};
const srv=http.createServer((q,r)=>{ const f=path.join(DIR,decodeURIComponent(q.url.split('?')[0])); fs.readFile(f,(e,d)=>{ if(e){ r.writeHead(404); r.end(); } else { r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'}); r.end(d); } }); });
(async()=>{
 await new Promise(r=>srv.listen(0,r)); const U='http://127.0.0.1:'+srv.address().port+'/';
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const errs=[]; const page=async(w,h,url)=>{ const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1}); p.on('pageerror',e=>errs.push('page: '+e.message)); p.on('console',m=>{ if(m.type()==='error'||m.type()==='warning') errs.push(m.type()+': '+m.text().slice(0,200)); }); await p.goto(U+url); return p; };
 const attendre=(p,taille,ms=20000)=>p.waitForFunction(t=>__demo.terre.stats.texture>=t,taille,{timeout:ms}).then(()=>p.waitForTimeout(700)).catch(()=>{});

 // ---- 1. calage : points de repère
 let p=await page(1000,700,'demo.html?adaptatif=0&textures=0&cotes=0');
 await attendre(p,2048); await p.addScriptTag({path:D3A}); await p.addScriptTag({path:D3});
 const cal=await p.evaluate(async()=>{
  const TW=4096,TH=2048, c=document.createElement('canvas'); c.width=TW; c.height=TH; const g=c.getContext('2d'); g.fillStyle='#000'; g.fillRect(0,0,TW,TH);
  const pts=[]; for(let la=-75;la<=75;la+=15) for(let lo=-170;lo<=180;lo+=10) pts.push([lo+(la%2?3.3:0),la+1.7]);
  g.fillStyle='#fff'; for(const [lo,la] of pts){ g.beginPath(); g.arc((lo+180)/360*TW,(90-la)/180*TH,3,0,6.3); g.fill(); }
  const cv=document.createElement('canvas'); cv.style.cssText='position:fixed;left:0;top:0;width:900px;height:640px;z-index:99'; document.body.appendChild(cv);
  const T=createTerre(cv,{texture:c,progressive:false,adaptive:false,stars:0,nebula:0,atmosphere:0,shade:0,space:[0,0,0],autoResize:false});
  await new Promise(r=>setTimeout(r,300));
  const r2=document.createElement('canvas'), x2=r2.getContext('2d',{willReadFrequently:true}); const out=[];
  const cams=[{lon:10,lat:20,z:1,flat:0},{lon:-75,lat:-35,z:1.9,flat:0},{lon:140,lat:55,z:2.2,flat:0},{lon:175,lat:5,z:3,flat:1},{lon:30,lat:40,z:5,flat:1},{lon:-100,lat:-50,z:2.5,flat:1},{lon:0,lat:80,z:1.4,flat:0}];
  for(const cam of cams){ const v=T.render(cam); r2.width=cv.width; r2.height=cv.height; x2.drawImage(cv,0,0); const im=x2.getImageData(0,0,r2.width,r2.height).data, W=r2.width;
   let n=0,sum=0,max=0; const o=[0,0,false,0];
   for(const [lo,la] of pts){ T.project(lo,la,o,cam.flat); if(!o[2]||(!cam.flat&&o[3]<.35)||o[0]<20||o[1]<20||o[0]>v.W-20||o[1]>v.H-20) continue;
    let sx=0,sy=0,sw=0; const X=Math.round(o[0]),Y=Math.round(o[1]); for(let j=Y-9;j<=Y+9;j++) for(let i=X-9;i<=X+9;i++){ const w=im[(j*W+i)*4]; if(w>24){ sx+=w*(i+.5); sy+=w*(j+.5); sw+=w; } }
    if(sw<200) { out.push('point absent '+lo+','+la); continue; } const d=Math.hypot(sx/sw-o[0],sy/sw-o[1]); n++; sum+=d; max=Math.max(max,d); }
   // comparaison avec d3 + aller-retour
   const P=(cam.flat?d3.geoEquirectangular():d3.geoOrthographic()).rotate([-cam.lon,-cam.lat]).scale(v.R).translate([v.cx,v.cy]); let dd=0,di=0;
   for(const [lo,la] of pts){ const q=P([lo,la]); T.project(lo,la,o,cam.flat); dd=Math.max(dd,Math.hypot(q[0]-o[0],q[1]-o[1])); if(o[2]&&(cam.flat||o[3]>.05)){ const inv=T.invert(o[0],o[1],cam.flat); if(inv) di=Math.max(di,Math.abs(inv[1]-la),Math.abs(((inv[0]-lo+540)%360)-180)*Math.cos(la*Math.PI/180)); } }
   out.push(`${cam.flat?'carte':'globe'} lon ${cam.lon} lat ${cam.lat} z ${cam.z} : ${n} repères, écart moyen ${(sum/n).toFixed(3)} px, max ${max.toFixed(3)} px ; écart avec d3 ${dd.toExponential(1)} px ; aller-retour ${di.toExponential(1)}°`); }
  T.destroy(); cv.remove(); return out; });
 console.log('CALAGE (nuanceur ↔ project ↔ d3)\n '+cal.join('\n '));
 // aplatissement par défaut
 console.log('APLATISSEMENT z→flat :',await p.evaluate(()=>[2,2.25,2.4,2.525,2.7,2.8,3].map(z=>z+'→'+__demo.terre.render({lon:0,lat:0,z}).flat.toFixed(3)).join('  ')));
 // perte puis restauration du contexte
 console.log('CONTEXTE :',await p.evaluate(async()=>{ const T=__demo.terre, cv=T.canvas, gl=cv.getContext('webgl2')||cv.getContext('webgl'), ext=gl.getExtension('WEBGL_lose_context'); const r=[T.stats.renderer]; ext.loseContext(); await new Promise(f=>setTimeout(f,400)); __demo.rendre(); r.push(T.stats.renderer+' ('+T.stats.fallback+')');
  const s=cv.nextElementSibling; const g=s&&s.getContext&&s.getContext('2d'); if(g){ const d=g.getImageData(s.width>>1,s.height>>1,1,1).data; r.push('pixel central du repli '+[d[0],d[1],d[2]]); }
  ext.restoreContext(); await new Promise(f=>setTimeout(f,900)); __demo.rendre(); r.push(T.stats.renderer+' texture '+T.stats.texture); return r.join(' → '); }));
 await p.close();

 // ---- 2. repli sans WebGL
 p=await page(1440,900,'demo.html?canvas2d=1#lon=18&lat=22&z=1'); await attendre(p,2048,8000);
 console.log('REPLI 2D :',JSON.stringify(await p.evaluate(()=>{ const s=__demo.terre.stats; const t=performance.now(); for(let i=0;i<5;i++) __demo.rendre({lon:18+i}); return {moteur:s.renderer,raison:s.fallback,texture:s.texture,msParImage:+((performance.now()-t)/5).toFixed(1)}; })));
 if(process.argv[2]==='captures'){ await p.evaluate(()=>__demo.rendre({lon:18,lat:22,z:1})); await p.screenshot({path:CAP+'/globe-repli2d-1440.png'}); await p.evaluate(()=>__demo.rendre({lon:30,lat:35,z:3})); await p.screenshot({path:CAP+'/globe-repli2d-carte-1440.png'}); }
 console.log('REPLI 2D i/s :',(await p.evaluate(()=>__demo.mesurer(4000))).ips.toFixed(1));
 await p.close();

 // ---- 3. chargement progressif, images par seconde, captures
 for(const [w,h,nom] of [[1440,900,'1440'],[390,844,'390']]){
  p=await page(w,h,'demo.html?adaptatif=0'); const t0=Date.now(); const etapes=[];
  for(const t of [2048,4096,8192]){ await p.waitForFunction(t=>__demo.terre.stats.texture>=t,t,{timeout:t>4096?(w>1200?60000:3000):30000}).then(()=>etapes.push(t+' à '+(Date.now()-t0)+' ms')).catch(()=>etapes.push(t+' non chargée')); }
  await p.waitForTimeout(800);
  const st=await p.evaluate(()=>{ const s=__demo.terre.stats; return {moteur:s.renderer,maxTexture:s.maxTexture,aniso:s.anisotropy,tampon:__demo.terre.canvas.width+'×'+__demo.terre.canvas.height}; });
  console.log(`CHARGEMENT ${nom} :`,etapes.join(' ; '),JSON.stringify(st));
  await p.evaluate(()=>{ __demo.cotes=false; }); const m1=await p.evaluate(()=>__demo.mesurer(5000));
  await p.evaluate(()=>{ __demo.cotes=true; }); const m2=await p.evaluate(()=>__demo.mesurer(5000));
  const brut=await p.evaluate(()=>{ const T=__demo.terre, gl=T.canvas.getContext('webgl2')||T.canvas.getContext('webgl'), px=new Uint8Array(4), r={}; for(const [n,c] of [['globe',{lon:18,lat:22,z:1}],['transition',{lon:18,lat:35,z:2.5}],['carte',{lon:18,lat:35,z:4}]]){ let t=performance.now(); for(let i=0;i<12;i++){ c.lon+=1; T.render(c); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px); } r[n]=+((performance.now()-t)/12).toFixed(1); } return r; });
  console.log(`DÉBIT ${nom} : sans côtes ${m1.ips.toFixed(1)} i/s (pire ${Math.round(m1.max)} ms) ; avec côtes ${m2.ips.toFixed(1)} i/s ; coût GPU logiciel par image (ms) ${JSON.stringify(brut)}`);
  if(process.argv[2]==='captures') for(const [n,c,cotes] of [['globe',{lon:18,lat:22,z:1},false],['globe-cotes',{lon:18,lat:22,z:1},true],['z2',{lon:25,lat:36,z:2},false],['transition',{lon:25,lat:36,z:2.5},true],['carte-z4',{lon:28,lat:37,z:4},false],['carte-z8-cotes',{lon:24,lat:38,z:8},true],['pacifique',{lon:-160,lat:-10,z:.8},false]]){
   await p.evaluate(([c,k])=>{ __demo.cotes=k; __demo.rendre(c); },[c,cotes]); await p.waitForTimeout(250); await p.evaluate(c=>__demo.rendre(c),c); await p.screenshot({path:`${CAP}/globe-${n}-${nom}.png`}); }
  await p.close(); }
 for(const q of ['etoiles=0&nebuleuse=0','aniso=1','etoiles=0&nebuleuse=0&aniso=1&atmosphere=0&ombrage=0']){ p=await page(1440,900,'demo.html?adaptatif=0&textures=0&'+q); await attendre(p,2048,8000);
  console.log('COÛT 1440 ['+q+'] ms :',JSON.stringify(await p.evaluate(()=>{ const T=__demo.terre, gl=T.canvas.getContext('webgl2'), px=new Uint8Array(4), r={}; for(const [n,c] of [['globe',{lon:18,lat:22,z:1}],['carte',{lon:18,lat:35,z:4}]]){ let t=performance.now(); for(let i=0;i<6;i++){ c.lon+=1; T.render(c); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px); } r[n]=Math.round((performance.now()-t)/6); } return r; }))); await p.close(); }
 // adaptatif (réglage par défaut) sous rendu logiciel
 p=await page(1440,900,'demo.html'); await attendre(p,2048,8000); console.log('ADAPTATIF 1440 :',JSON.stringify(await p.evaluate(()=>{ const s=__demo.terre.stats; return {moteur:s.renderer,raison:s.fallback,gpu:s.gpu.slice(0,60),benchMs:s.benchMs,echelle:s.scale,tampon:__demo.terre.canvas.width+'×'+__demo.terre.canvas.height}; }))); await p.close();
 console.log('ERREURS/AVERTISSEMENTS CONSOLE :',errs.length?errs:'aucun'); await b.close(); srv.close();
})().catch(e=>{ console.error('ÉCHEC',e); process.exit(1); });
