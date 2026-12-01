const ROOT=require('path').resolve(__dirname,'..');
// Extrait les étapes du résumé « peuplement de la Terre » de la page d'accueil (STEPS, avec la constante E des liens)
const fs=require('fs');const src=fs.readFileSync(ROOT+'/accueil/Atlas-des-histoires-humaines.html','utf8');
const i=src.indexOf('const STEPS=[');let d=0,j=i+'const STEPS='.length;for(;j<src.length;j++){const c=src[j];if(c==='[')d++;else if(c===']'){d--;if(d===0)break;}}
const eDef=(src.match(/const E\s*=\s*("[^"]*"|'[^']*')/)||[])[1]||'"https://en.wikipedia.org/wiki/"';
const STEPS=eval('(()=>{const E='+eDef+';const F="https://fr.wikipedia.org/wiki/";return '+src.slice(i+'const STEPS='.length,j+1)+'})()');
fs.writeFileSync(ROOT+'/export/raw_accueil.json',JSON.stringify(STEPS));console.log(STEPS.length,'étapes',eDef);
