// pour chaque lieu de pouvoir : entité qui le contient au fil du temps (transitions seulement)
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();
const [file,key]=process.argv[2]==='asie'?['/home/claude/asie/asie.html','asie-intro-vue']:['/home/claude/src/afrique.html','afrique-intro-vue'];
await p.addInitScript(k=>{try{localStorage.setItem(k,'1')}catch(e){}},key);
await p.goto('file://'+file);await p.waitForTimeout(800);
const r=await p.evaluate(()=>{const A=window.__atlas;const svg=document.querySelector('#map');const pt=svg.createSVGPoint();const res={};
 const Y0=+document.querySelector('#range').min,Y1=+document.querySelector('#range').max;
 const pls=PLACES.filter(x=>x[3].includes('P'));
 for(let y=Y0;y<=Y1;y+=10){A.setYear(y);for(const x of pls){if(y<x[4]||(x[5]&&y>x[5]))continue;const at=A.project(x[1],x[2]);pt.x=at[0];pt.y=at[1];
  const o=A.cur.feats.find(o=>{try{return o.p.isPointInFill(pt)}catch(e){return false}});const s=o?(o.r.label+'['+(o.r.ref||'-')+(o.r.by?'/'+o.r.by:'')+']'):'∅';
  const a=res[x[0]]=res[x[0]]||[];if(!a.length||a[a.length-1][1]!==s)a.push([y,s]);}}
 return res;});
for(const [k,v] of Object.entries(r)) console.log(k+': '+v.map(([y,s])=>y+' '+s).join(' → '));
await b.close()})();
