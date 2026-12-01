const ROOT=require('path').resolve(__dirname,'..','..','..');
// Fabrique les jeux d'essai de M1 dans refonte/work/fixtures (aucun contenu nouveau : tout est tiré des données figées).
//   x_major_<carte>.js   ~40 événements majeurs provisoires (répartis régulièrement)
//   x_images_<carte>.js  une image locale sur le premier événement majeur et sur une fiche, + une image volontairement introuvable
//   aut_<carte>.js       champ aut provisoire sur les entités de d2_native.js + TWCFG (cartes sans aut)
//   tours_oceanie.json   visite d'essai construite à partir de quatre événements localisés de la carte
const fs=require('fs'), zlib=require('zlib'), path=require('path'); const W=ROOT+'/refonte/work/', F=W+'fixtures/';
// image PNG locale (dégradé 480×270)
{ const w=480,h=270, raw=Buffer.alloc((w*3+1)*h); for(let y=0;y<h;y++){ raw[y*(w*3+1)]=0; for(let x=0;x<w;x++){ const o=y*(w*3+1)+1+x*3; raw[o]=120+x/4; raw[o+1]=90+y/3; raw[o+2]=70; } }
  const crc=b=>{ let c,t=[]; for(let n=0;n<256;n++){ c=n; for(let k=0;k<8;k++) c=c&1?0xedb88320^(c>>>1):c>>>1; t[n]=c>>>0; } let r=0xffffffff; for(const x of b) r=t[(r^x)&255]^(r>>>8); return (r^0xffffffff)>>>0; };
  const ch=(ty,d)=>{ const l=Buffer.alloc(4); l.writeUInt32BE(d.length); const td=Buffer.concat([Buffer.from(ty),d]); const c=Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l,td,c]); };
  const ih=Buffer.alloc(13); ih.writeUInt32BE(w,0); ih.writeUInt32BE(h,4); ih[8]=8; ih[9]=2;
  fs.writeFileSync(F+'essai.png',Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',ih),ch('IDAT',zlib.deflateSync(raw)),ch('IEND',Buffer.alloc(0))])); }
for(const c of ['asie','afrique','amsud','amnord','europe','oceanie']){
 let s=fs.readFileSync(W+'dev/'+c+'.chk.js','utf8'); s=s.slice(0,s.indexOf('(()=>{\nconst $=s=>document.querySelector'));
 const D=new Function('document','window',s+';return {EVENTS,ENT,MOD,natifs:typeof ENT!=="undefined"?Object.keys(ENT):[]}')({querySelector:()=>null,createElement:()=>({style:{}}),head:{appendChild(){}}},{});
 const ev=D.EVENTS.filter(e=>e[0]>=1000).sort((a,b)=>a[0]-b[0]), pas=Math.max(1,Math.floor(ev.length/40)), maj=ev.filter((_,i)=>i%pas===0).slice(0,45);
 fs.writeFileSync(F+`x_major_${c}.js`,'// PROVISOIRE (essais M1) : remplacé par le x_major.js de la carte\nconst MAJOR='+JSON.stringify(maj.map(e=>[e[0],e[1]]))+';\n');
 const loc='file://'+F+'essai.png', ent=Object.keys(D.ENT)[0];
 fs.writeFileSync(F+`x_images_${c}.js`,'// PROVISOIRE (essais M1) : image locale de remplacement\nconst IMG='+JSON.stringify({[maj[1][0]+'|'+maj[1][1]]:{src:loc,page:'https://commons.wikimedia.org/wiki/File:Essai.png',credit:'Image d\'essai',lic:'Domaine public',alt:'Dégradé de couleurs servant d\'image d\'essai'},
   [maj[2][0]+'|'+maj[2][1]]:{src:'file://'+F+'introuvable.png',page:'https://commons.wikimedia.org/wiki/File:Introuvable.png',credit:'Image absente',lic:'CC0',alt:'Image volontairement introuvable'},
   ['fiche:'+ent]:{src:loc,page:'https://commons.wikimedia.org/wiki/File:Essai.png',credit:'Image d\'essai',lic:'Domaine public',alt:'Image d\'essai pour une fiche'}},null,1)+';\n');
 if(!Object.values(D.ENT).some(e=>e.aut)){ const ids=Object.keys(D.ENT).filter((_,i)=>i%2===0).slice(0,25);
  fs.writeFileSync(F+`aut_${c}.js`,'// PROVISOIRE (essais M1) : champ aut posé sur une entité sur deux pour essayer « Deux mondes »\nfor(const id of '+JSON.stringify(ids)+') if(ENT[id]) ENT[id].aut=1;\nconst TWCFG={a:"Pouvoirs locaux (essai)",b:"Empires et États coloniaux (essai)",bouton:"Deux mondes"'+(c==="afrique"?",M:1":"")+'};\n'); }
 if(c==='oceanie'){ const st=ev.filter(e=>e[6]!=null&&e[4]).filter((_,i,a)=>i%Math.floor(a.length/4)===0).slice(0,4).map(e=>({y:e[0],lon:e[6],lat:e[7],place:'Lieu de l\'événement',t:e[1],x:e[2],src:Array.isArray(e[4])?e[4]:['Source de l\'événement',/^https?:/.test(e[4])?e[4].split('|')[0]:'https://fr.wikipedia.org/w/index.php?search='+encodeURIComponent(e[4].slice(2))]}));
  fs.writeFileSync(F+'tours_oceanie.json',JSON.stringify([{id:'essai',title:'Visite d\'essai (jeu de test M1)',intro:'Visite provisoire construite à partir de quatre événements de la carte, pour vérifier le moteur des visites.',steps:st}],null,1)); }
 console.log(c,'majeurs',maj.length,'/',ev.length);
}
