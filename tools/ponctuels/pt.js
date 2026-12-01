// usage: node pt.js asie|af "Lieu:1000,1100;Autre:1300"  (noms de PLACES) ou "lon,lat:years"
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();
const [file,key]=process.argv[2]==='asie'?['/home/claude/asie/asie.html','asie-intro-vue']:['/home/claude/src/afrique.html','afrique-intro-vue'];
await p.addInitScript(k=>{try{localStorage.setItem(k,'1')}catch(e){}},key);await p.goto('file://'+file);await p.waitForTimeout(800);
const r=await p.evaluate(q=>{const A=window.__atlas;const svg=document.querySelector('#map');const pt=svg.createSVGPoint();const out=[];
 for(const it of q.split(';')){const [nm,ys]=it.split(':');let ll;const pl=PLACES.find(x=>x[0].startsWith(nm));ll=pl?[pl[1],pl[2]]:nm.split(',').map(Number);
  for(const y of ys.split(',').map(Number)){A.setYear(y);const at=A.project(ll[0],ll[1]);pt.x=at[0];pt.y=at[1];const o=A.cur.feats.find(o=>{try{return o.p.isPointInFill(pt)}catch(e){return false}});
   out.push(nm+' '+y+' ['+A.cur.key+']: '+(o?('«'+o.f.n+'» → '+o.r.label+' ['+(o.r.ref||'-')+(o.r.by?'/'+o.r.by:'')+']'):'∅'));}}
 return out.join('\n');},process.argv[3]);console.log(r);await b.close()})();
