const ROOT=require('path').resolve(__dirname,'..');
// node tools/ux_bilan.js [dossier] [filtre de nom] : regroupe les signalements identiques et liste les étapes concernées
const fs=require('fs'),D=process.argv[2]||ROOT+'/refonte/audit',flt=process.argv[3]||'';const M={};
for(const f of fs.readdirSync(D).filter(f=>f.endsWith('.json')&&f.includes(flt))){const run=f.replace('.json','');for(const s of JSON.parse(fs.readFileSync(D+'/'+f)))for(const [t,d] of s.defauts){const k=t+' | '+d.replace(/\d+ élément\(s\)/,'N').replace(/^\d+ :/,'N :');(M[k]=M[k]||new Set()).add(run.replace(/^.*-(bureau|tel|moyen)$/,(m,v)=>run.slice(0,4)+'/'+v[0])+':'+s.etape)}}
for(const k of Object.keys(M).sort())console.log(k.slice(0,230)+'\n      ↳ '+M[k].size+' : '+[...M[k]].slice(0,6).join(', ')+(M[k].size>6?' …':''));
