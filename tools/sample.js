// parcourt toutes les années-clés, ouvre une fiche par entité visible, lance un mode pays, et relève toute erreur
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1280,height:760}});const errs=[];pg.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await pg.addInitScript(k=>{localStorage.setItem(k,'1');localStorage.setItem('ux-aide','1')},process.argv[3]);await pg.goto('file://'+process.argv[2]);await pg.waitForTimeout(1500);
const setY=y=>pg.evaluate(y=>{const r=document.querySelector('#range');r.value=y;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))},y);
let fiches=0,vides=[];
for(const y of (process.env.YS||"1000,1500,1700,1850,1960,2026").split(",").map(Number)){await setY(y);await pg.waitForTimeout(500);
 await pg.evaluate(()=>{const c=document.querySelector('#pclose');if(c)c.click()}); await setY(y); await pg.waitForTimeout(400);
 const lks=await pg.evaluate(()=>[...document.querySelectorAll('.list button[data-lk]')].map(b=>b.dataset.lk));
 for(const lk of lks.filter((_,i)=>i%(+process.env.STEP||1)===0)){ await pg.evaluate(()=>{const c=document.querySelector('#pclose');if(c)c.click()}); await setY(y+1); await pg.waitForTimeout(150); await setY(y); await pg.waitForTimeout(250); const ok=await pg.evaluate(lk=>{const b=[...document.querySelectorAll('.list button[data-lk]')].find(b=>b.dataset.lk===lk); if(b){b.click();return true} return false},lk); if(!ok) continue; await pg.waitForTimeout(140); fiches++;
  const t=await pg.evaluate(()=>{const p=document.querySelector('#panel');return [p.querySelector('h2')?.textContent||'',p.textContent.length,/undefined|NaN|\[object/.test(p.innerHTML)]}); if(t[1]<200||t[2]) vides.push(y+':'+t[0]+(t[2]?' (undefined)':'')); }
 await pg.keyboard.press('Escape');
}
console.log('fiches ouvertes',fiches,'suspectes',JSON.stringify(vides.slice(0,30)));
// événements : ouvrir chacun
const nt=await pg.locator('#ticks button').count(); let bad=0; for(let i=0;i<nt;i+=3){ await pg.evaluate(i=>document.querySelectorAll('#ticks button')[i].click(),i); await pg.waitForTimeout(150); const h=await pg.evaluate(()=>document.querySelector('#evcard')?.innerHTML||''); if(/undefined|NaN/.test(h)) bad++; }
console.log('événements testés',Math.ceil(nt/3),'avec undefined',bad);
console.log('errors',JSON.stringify([...new Set(errs)].slice(0,8)));await b.close()})()
