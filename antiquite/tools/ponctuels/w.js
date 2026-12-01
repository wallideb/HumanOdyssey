const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});
await p.goto('file:///home/claude/antiquite/build/test.html');await p.waitForTimeout(500);
console.log(await p.evaluate(()=>{const o=[];for(const e of document.querySelectorAll('body *')){const r=e.getBoundingClientRect();if(r.right>1400&&e.offsetParent!==null)o.push(e.tagName+'.'+e.className+' '+Math.round(r.width));}return [document.documentElement.scrollWidth,o.slice(0,8)];}));await b.close();})();
