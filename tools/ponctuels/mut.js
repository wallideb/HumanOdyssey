const {chromium}=require('playwright');(async()=>{const f=process.argv[2];const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});
await p.goto('file://'+f);await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{const R=document.querySelector('#range');R.value=1480;R.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(r=>setTimeout(r,500));
 const cnt={};const svg=document.querySelector('#map')||document.querySelector('svg');const mo=new MutationObserver(l=>l.forEach(m=>{let t=m.target;const k=(t.getAttribute&&(t.getAttribute('class')||t.id)||t.nodeName)+':'+m.type+(m.attributeName?'.'+m.attributeName:'');cnt[k]=(cnt[k]||0)+1;}));
 mo.observe(document.body,{subtree:true,attributes:true,childList:true,characterData:true});
 document.querySelector('#play').click();await new Promise(r=>setTimeout(r,4000));document.querySelector('#play').click();mo.disconnect();return Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,25);});
console.log(r.map(x=>x.join(' ')).join('\n'));await b.close();})();
