// Vue monde, données après l'an 1000 (globe + temps) : extrait les événements d'une carte tels que sa page les affiche.
// Usage : node monde/outils/evenements.js <carte>   (la page de la carte doit être construite)
// Sortie : monde/donnees/<carte>/evenements.json : [{y, fin, t, x, ent, src, type, ll:[lon,lat]|null, cad, major, img}]
//  - y, fin : années ; t, x : titre et texte ; ent : entité liée ; src : source telle que la carte la donne ;
//  - major : événement du parcours « Essentiel » (x_major.js) ; img : l'événement a une image (x_images.js, clé « année|titre »).
const ROOT=require('path').resolve(__dirname,'../..'), fs=require('fs');
const {chromium}=require('playwright');
const carte=process.argv[2]||'europe', CFG=JSON.parse(fs.readFileSync(ROOT+'/moteur/cartes/'+carte+'.json'));
const page=ROOT+'/'+CFG.dossier+'/'+CFG.sortie, OUT=ROOT+'/monde/donnees/'+carte; fs.mkdirSync(OUT,{recursive:true});
(async()=>{
 const b=await chromium.launch(), p=await b.newPage();
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
 await p.route(/cdn\.jsdelivr\.net\/npm\//,r=>{const m=r.request().url().match(/npm\/([a-z0-9-]+)@[^/]+\/(.*)$/);r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(ROOT+'/node_modules/'+m[1]+'/'+m[2])})});
 await p.route(/wikimedia\.org/,r=>r.abort());
 await p.goto('file://'+page); await p.waitForTimeout(1500);
 const E=await p.evaluate(()=>{ const maj=new Set((typeof MAJOR!=="undefined"?MAJOR:[]).map(([y,t])=>y+"|"+t)), img=typeof IMG!=="undefined"?IMG:{};
  // EVENTS : [année, titre, texte, entité, source, type, lon, lat, fin, cadrage] (moteur/js/main_head.js)
  return EVENTS.map(e=>({y:e[0],fin:e[8]??null,t:e[1],x:e[2],ent:e[3]||null,src:e[4]||null,type:e[5]||null,ll:e[6]!=null&&e[7]!=null?[e[6],e[7]]:null,cad:e[9]||null,major:maj.has(e[0]+"|"+e[1]),img:!!img[e[0]+"|"+e[1]]})); });
 await b.close();
 const sansLieu=E.filter(e=>!e.ll).length, nMaj=E.filter(e=>e.major).length;
 fs.writeFileSync(OUT+'/evenements.json',JSON.stringify(E,null,0).replace(/\},\{/g,'},\n{'));
 console.log(carte,E.length,'événements,',nMaj,'majeurs,',sansLieu,'sans lieu');
})();
