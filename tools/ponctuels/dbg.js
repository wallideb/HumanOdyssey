const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});
await p.goto('file:///home/claude/asie/asie.html');await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>[document.body.className,document.querySelector('#yearbig').firstChild.nodeValue]));
await p.evaluate(()=>{const R=document.querySelector('#range');R.value=1480;R.dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForTimeout(300);
console.log(await p.evaluate(()=>[document.body.className,document.querySelector('#yearbig').firstChild.nodeValue,document.querySelector('#range').value]));await b.close();})();
