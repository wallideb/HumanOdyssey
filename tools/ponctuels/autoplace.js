// usage: node autoplace.js <src|asie>
const fs=require('fs');const d3=require('/home/claude/src/node_modules/d3-geo');const which=process.argv[2];
let src='';
if(which==='src'){ for(const f of ['data.js','data2.js','data3.js','data4.js'])src+=fs.readFileSync('/home/claude/src/'+f,'utf8')+'\n'; const g=fs.readFileSync('/home/claude/src/gloss.js','utf8');src+=g.slice(0,g.indexOf('/* --- index')); src+=fs.readFileSync('/home/claude/src/intro.js','utf8').split('const introG=')[0]; }
else { for(const f of ['d1_powers.js','d2_east.js','d3_west.js','d4_south.js','d5_se.js','d6_map.js','d7_mod.js','d8_detail.js','d10_places.js','d11_intro.js','d12_gloss.js'])src+=fs.readFileSync('/home/claude/asie/'+f,'utf8')+'\n'; }
const ctx={};new Function('ctx',src+';Object.assign(ctx,{MOD,EVENTS,DETAIL,PLACES,GLP,GLX,SCENES,EVX:typeof EVX!=="undefined"?EVX:null})')(ctx);
const known=new Set();ctx.GLP.forEach(p=>p[0].forEach(n=>known.add(n)));ctx.GLX.forEach(p=>p[0].forEach(n=>known.add(n)));
ctx.PLACES.forEach(p=>{const b=p[0].replace(/\s*\(.*\)$/,'');known.add(b);const a=(p[0].match(/\(([^)]+)\)/)||[])[1];if(a)known.add(a);});
const C=JSON.parse(fs.readFileSync(which==='src'?'/home/claude/src/africa_countries.json':'/home/claude/asie/out/asia_raw.json'));
const fix=poly=>d3.geoArea({type:'Polygon',coordinates:poly})>2*Math.PI?poly.map(r=>r.slice().reverse()):poly;
C.features.forEach(f=>{const g=f.geometry;if(g.type==='Polygon')g.coordinates=fix(g.coordinates);else g.coordinates=g.coordinates.map(fix);});
const countryAt=(lo,la)=>{let best=null,bd=1e9;for(const f of C.features){if(d3.geoContains(f,[lo,la]))return f.properties.name; const c=d3.geoCentroid(f);const dd=d3.geoDistance(c,[lo,la]);if(dd<bd){bd=dd;best=f.properties.name;}}return best+'?';};
const items=[];
for(const k in ctx.DETAIL) for(const e of ctx.DETAIL[k].ev) items.push({t:e[3]+' — '+e[4],lo:e[5],la:e[6]});
ctx.EVENTS.forEach((e,i)=>{ let lo=e[6],la=e[7]; if(which==='src'&&ctx.EVX&&ctx.EVX[i]){lo=ctx.EVX[i][1];la=ctx.EVX[i][2];} if(lo!=null) items.push({t:e[1]+' — '+e[2],lo,la}); });
const re=/(?:\bde |\bd'|\bdu |\bà |\bsur |\bau |\bPrise d'|Bataille de |Siège de |Massacre de |Fondation de |Traité de |Destruction de |Chute de |Révolte de |Émeutes de )(\p{Lu}[\p{L}'’-]+(?: \p{Lu}[\p{L}'’-]+)?)/gu;
const out={};
for(const it of items){ let m; re.lastIndex=0; while((m=re.exec(it.t))){ const w=m[1]; if(known.has(w)||[...known].some(k=>k===w)) continue; (out[w]=out[w]||[]).push(it); } }
for(const [w,a] of Object.entries(out)) console.log(w+'\t'+a[0].lo+','+a[0].la+'\t'+countryAt(a[0].lo,a[0].la)+'\t'+a[0].t.slice(0,80));
