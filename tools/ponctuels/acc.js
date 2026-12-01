const {chromium}=require('playwright');(async()=>{const S='/tmp/claude-0/-home-claude/a64a3ee2-ec60-54e3-a632-f4b4c57ded7d/scratchpad/';const b=await chromium.launch();
for(const [w,h,tag] of [[1400,900,'d'],[390,844,'m']]){const p=await b.newPage({viewport:{width:w,height:h}});const err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',m=>m.type()==='error'&&!/ERR_TUNNEL/.test(m.text())&&err.push(m.text()));
await p.goto('file://'+S+'acc_test.html');await p.waitForTimeout(9000);await p.screenshot({path:S+'acc_'+tag+'1.png'});
await p.evaluate(()=>document.querySelector('#skip').click());await p.waitForTimeout(3500);await p.screenshot({path:S+'acc_'+tag+'2.png'});
await p.evaluate(()=>{for(let i=0;i<4;i++)document.querySelector('#cnext').click();});await p.waitForTimeout(4000);await p.screenshot({path:S+'acc_'+tag+'3.png'});
await p.evaluate(()=>document.querySelector('#cend').click());await p.waitForTimeout(300);
// clic sur l'Afrique : trouver un point du globe sur l'Afrique
const fps=await p.evaluate(async()=>{let n=0;const t0=performance.now();await new Promise(r=>{const f=()=>{n++;performance.now()-t0<2000?requestAnimationFrame(f):r()};requestAnimationFrame(f)});return n/2;});
const ovb=await p.evaluate(()=>{const r=document.querySelector('#ov').getBoundingClientRect();return [r.left,r.top,r.width,r.height]});
await p.evaluate(()=>document.querySelector('.cc[data-k="europe"]').click());await p.waitForTimeout(1600);await p.screenshot({path:S+'acc_'+tag+'4.png'});
const ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);console.log(tag,'errors',JSON.stringify(err),'hscroll',ov,'fps',fps);await p.close();}
await b.close();})();
