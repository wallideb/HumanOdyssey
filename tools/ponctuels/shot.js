// usage: node shot.js fichier.html clé-intro années...  → captures /tmp/.../shot_ANNEE.png + erreurs
const {chromium}=require('playwright');(async()=>{const [f,key,...ys]=process.argv.slice(2);const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});
await p.addInitScript(k=>{localStorage.setItem(k,'1');localStorage.setItem('ux-aide','1')},key);const err=[];p.on('pageerror',e=>err.push(e.message+' @ '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error')err.push(m.text())});
await p.goto('file://'+f);await p.waitForTimeout(1500);
for(const y of ys){ await p.evaluate(y=>{const r=document.querySelector('#range');r.value=y;r.dispatchEvent(new Event('input',{bubbles:true}));},y); await p.waitForTimeout(+(process.env.W||700)); await p.screenshot({path:process.env.OUT+'/shot_'+y+'.png'}); }
const info=await p.evaluate(()=>({unk:document.querySelectorAll('#map .unk').length,terr:document.querySelectorAll('#map path').length}));
console.log(JSON.stringify(info),'erreurs:',err.slice(0,8).join(' || '));await b.close();})();
