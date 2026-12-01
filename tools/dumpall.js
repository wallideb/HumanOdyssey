const ROOT=require('path').resolve(__dirname,'..');
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();
for(const [f,k] of [['asie/asie.html','asie'],['src/afrique.html','afrique'],['amsud/amsud.html','amsud'],['oceanie/oceanie.html','oceanie'],['amnord/amnord.html','amnord'],['europe/europe.html','europe']]){
const p=await b.newPage();await p.goto('file://'+ROOT+'/'+f);await p.waitForTimeout(1200);
const d=await p.evaluate(()=>{const o={};for(const k of ['EVENTS','EVX','ENT','POWERS','MOD','DETAIL','PLACES','PNOW','GLOBAL','GSRC','ARRIVALS','SCENES','INOTES','GLX','GLP','REFS','GENSRC','SHORT']){try{o[k]=eval(k)}catch(e){}}return JSON.parse(JSON.stringify(o))});
fs.writeFileSync('export/raw_'+k+'.json',JSON.stringify(d));await p.close();}
await b.close()})();
