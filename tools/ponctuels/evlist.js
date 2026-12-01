const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+process.argv[2]);await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>EVENTS.map((e,i)=>i+'|'+e[0]+'|'+e[1]+'|'+e[3]).join('\n')));await b.close()})();
