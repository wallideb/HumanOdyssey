const {chromium}=require('playwright');(async()=>{const S='/tmp/claude-0/-home-claude/a64a3ee2-ec60-54e3-a632-f4b4c57ded7d/scratchpad/';const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});
await p.addInitScript(()=>{try{localStorage.setItem('atlas-voyage-vu','1')}catch(e){}});
await p.goto('file://'+S+'acc_test.html');await p.waitForTimeout(800);await p.evaluate(()=>document.querySelector('#skip').click());await p.waitForTimeout(2000);
await p.mouse.move(400,350);await p.mouse.down();await p.mouse.move(400,650,{steps:12});await p.mouse.up();await p.waitForTimeout(300);
await p.screenshot({path:S+'pole.png',clip:{x:40,y:100,width:735,height:735}});
await p.mouse.move(400,650);await p.mouse.down();await p.mouse.move(400,100,{steps:12});await p.mouse.up();await p.waitForTimeout(300);
await p.screenshot({path:S+'pole2.png',clip:{x:40,y:100,width:735,height:735}});await b.close()})();
