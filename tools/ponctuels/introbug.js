const {chromium}=require('playwright');(async()=>{const S='/tmp/claude-0/-home-claude/a64a3ee2-ec60-54e3-a632-f4b4c57ded7d/scratchpad/';const b=await chromium.launch();const p=await b.newPage({viewport:process.env.MOB?{width:390,height:844}:{width:1400,height:900},isMobile:!!process.env.MOB,hasTouch:!!process.env.MOB});const err=[];p.on('pageerror',e=>err.push(e.message));
if(process.argv[4]) await p.addInitScript(k=>{try{localStorage.setItem(k,'1')}catch(e){}},process.argv[4]); await p.goto('file:///home/claude/'+process.argv[2]);if(process.argv[4]){await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelector('#resume').click());}await p.waitForTimeout(2500);
const st=()=>p.evaluate(()=>[document.body.className,document.querySelector('#yearbig').firstChild.nodeValue,typeof intro!=='undefined'&&intro?('scene '+intro.i):'nointro']);
console.log('start',await st());
await p.evaluate(()=>{const n=document.querySelector('#inext');n&&n.click();});await p.waitForTimeout(1500);console.log('next',await st());
for(const id of (process.argv[3]||'#uxlegb').split(',')){await p.evaluate(id=>{const e=document.querySelector(id);e&&e.click();},id);await p.waitForTimeout(1500);console.log('after',id,await st());}
await p.screenshot({path:S+'ib.png'});
await p.evaluate(()=>{const n=document.querySelector('#inext');n&&n.click();});await p.waitForTimeout(1500);console.log('next2',await st(),err);await b.close()})();
