// usage: node overlap.js fichier.html clé-intro années [largeur hauteur]
const {chromium}=require('playwright');(async()=>{const [f,key,ys,w,h]=process.argv.slice(2);const b=await chromium.launch();const p=await b.newPage({viewport:{width:+(w||1400),height:+(h||900)}});
await p.addInitScript(k=>{localStorage.setItem(k,'1');localStorage.setItem('ux-aide','1')},key);const err=[];p.on('pageerror',e=>err.push(e.message));
await p.goto('file://'+f);await p.waitForTimeout(1500);for(let i=0;i<(+process.env.ZOOM||0);i++){await p.evaluate(()=>document.querySelector('#zin').click());await p.waitForTimeout(500);}
for(const y of ys.split(',')){await p.evaluate(y=>{const r=document.querySelector('#range');r.value=y;r.dispatchEvent(new Event('input',{bubbles:true}));},+y);await p.waitForTimeout(900);
 const res=await p.evaluate(()=>{const T=[...document.querySelectorAll('#map text')].filter(t=>{const cs=getComputedStyle(t);return cs.display!=='none'&&cs.visibility!=='hidden'&&+cs.opacity>0.2&&t.textContent.trim();}).map(t=>{const r=t.getBoundingClientRect();return {c:(t.getAttribute('class')||t.parentNode.getAttribute('class')||'?').split(' ')[0],t:t.textContent.slice(0,22),r,fs:parseFloat(getComputedStyle(t).fontSize)*(r.height?1:1)}}).filter(o=>o.r.width>2);
  const sz=T.map(o=>o.r.height); let ov=[];for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const a=T[i].r,b=T[j].r;const ix=Math.min(a.right,b.right)-Math.max(a.left,b.left),iy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(ix>2&&iy>2){const ar=ix*iy/Math.min(a.width*a.height,b.width*b.height);if(ar>.25)ov.push(T[i].c+':'+T[i].t+' × '+T[j].c+':'+T[j].t);}}
  sz.sort((a,b)=>a-b);return {n:T.length,h:[sz[0],sz[sz.length>>1],sz[sz.length-1]].map(v=>v&&v.toFixed(1)).join('/'),ov:ov.length,ex:ov.slice(0,6)};});
 console.log(y,JSON.stringify(res));}
console.log('errors',JSON.stringify(err.slice(0,3)));await b.close()})();
