const fs=require('fs');const [,,dir,list]=process.argv;
const files=dir==='src'?['data.js','data2.js','data3.js','data4.js','intro.js','gloss.js']:['d1_powers.js','d2_east.js','d3_west.js','d4_south.js','d5_se.js','d6_map.js','d7_mod.js','d8_detail.js','d11_intro.js','d12_gloss.js'];
const t=files.map(f=>fs.readFileSync((dir==='src'?'src/':'asie/')+f,'utf8')).join('\n');
const C=fs.readFileSync(list,'utf8').split('|').map(s=>s.trim()).filter(Boolean);
console.log(C.filter(c=>new RegExp('(^|[^\\p{L}])'+c+'(?![\\p{L}])','u').test(t)).join(' | '));
