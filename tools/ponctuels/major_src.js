// Pour chaque carte : événements majeurs (x_major.js) → source Wikipédia de l'événement. Sortie refonte/images/majeurs.json
const {chromium}=require('playwright');const fs=require('fs');const T='/tmp/claude-0/test_data_';
const M=[['asie','asie','asie'],['src','afrique','afrique'],['amsud','amsud','amsud'],['oceanie','oceanie','oceanie'],['amnord','amnord','amnord'],['europe','europe','europe']];
(async()=>{const b=await chromium.launch();const out={};
for(const [d,h,k] of M){const p=await b.newPage();await p.goto('file://'+T+d+'/'+d+'/'+h+'.html');await p.waitForTimeout(1500);
 const mj=fs.readFileSync('/home/claude/'+d+'/x_major.js','utf8');
 const r=await p.evaluate(mj=>{const MAJOR=eval(mj.replace(/const MAJOR=/,'(')+')'.replace(/^\)$/,''));return 0},mj).catch(()=>0);
 const major=Function(mj+';return MAJOR')();
 const ev=await p.evaluate(()=>{let E=[];try{E=E.concat(EVENTS)}catch(e){}try{if(typeof EVX!=='undefined')E=E.concat(EVX)}catch(e){}return JSON.stringify(E.map(v=>Array.isArray(v)?[v[0],v[1],v[4],v[3]]:[v.y,v.t,v.src,v.ref]))});
 const E=JSON.parse(ev);out[k]=major.map(([y,t])=>{const e=E.find(v=>v[0]===y&&v[1]===t);return {y,t,src:e?e[2]:null,ref:e?e[3]:null}});
 console.log(k,out[k].length,'sans source:',out[k].filter(x=>!x.src).length);await p.close();}
fs.mkdirSync('/home/claude/refonte/images',{recursive:true});fs.writeFileSync('/home/claude/refonte/images/majeurs.json',JSON.stringify(out,null,1));await b.close()})();
