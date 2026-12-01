// Point d'ancrage des étiquettes : centroïde du plus grand polygone de chaque tracé (calculé une fois au montage)
const nm='/home/claude/src/node_modules/'; const d3=require(nm+'d3-geo'); const topo=require(nm+'topojson-client'); const fs=require('fs');
const T=JSON.parse(fs.readFileSync('build/topo.json')); const fc=topo.feature(T,T.objects[Object.keys(T.objects)[0]]);
const rv=p=>p.map(r=>r.slice().reverse()); const out=[];
for(const f of fc.features){ const g=f.geometry; if(!g){ out[f.properties.i]=[0,0]; continue; }
 if(d3.geoArea(f)>2*Math.PI){ if(g.type==='Polygon') g.coordinates=rv(g.coordinates); else g.coordinates=g.coordinates.map(rv); }
 const polys=g.type==='Polygon'?[g.coordinates]:g.coordinates; let best=null,ba=-1;
 for(const p of polys){ const a=d3.geoArea({type:'Polygon',coordinates:p}); if(a>ba&&a<6){ba=a;best=p;} }
 const c=d3.geoCentroid(best?{type:'Polygon',coordinates:best}:f); out[f.properties.i]=[+c[0].toFixed(2),+c[1].toFixed(2)]; }
fs.writeFileSync('build/anc.json',JSON.stringify(out)); console.log('ancres',out.length);
