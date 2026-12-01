const ROOT=require('path').resolve(__dirname,'..');
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const [f,key,out] of [["asie/asie.html","asie","asie"],["src/afrique.html","afrique","afrique"],["amsud/amsud.html","amsud","amsud"],["oceanie/oceanie.html","oceanie","oceanie"],["amnord/amnord.html","amnord","amnord"]]){
 const p=await b.newPage();await p.addInitScript(k=>{localStorage.setItem(k+'-intro-vue','1')},key);await p.setContent(require('fs').readFileSync(ROOT+'/'+f,'utf8'));await p.waitForTimeout(800);
 const d=await p.evaluate(()=>({ev:(typeof EVENTS!=="undefined"?EVENTS:[]).map(e=>[e[0],e[1],e[2]]),gl:(typeof GLOBAL!=="undefined"?GLOBAL:[]).map(e=>[e[0],e[2],e[3]]),dt:Object.entries(typeof DETAIL!=="undefined"?DETAIL:{}).flatMap(([k,v])=>(v.ev||[]).map(e=>[e[0],e[3],e[4],k]))}));
 require('fs').writeFileSync(ROOT+'/export/ev_'+out+'.json',JSON.stringify(d));console.log(out,d.ev.length,d.gl.length,d.dt.length);await p.close();}
await b.close();})();
