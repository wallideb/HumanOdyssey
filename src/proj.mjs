import fs from 'fs'; import {geoAzimuthalEqualArea,geoPath,geoArea,geoCentroid} from 'd3-geo';
function rw(g){ if(!g) return g;
 const fix=poly=>{ const t={type:'Polygon',coordinates:poly}; if(geoArea(t)>2*Math.PI) return poly.map(r=>r.slice().reverse()); return poly; };
 if(g.type==='Polygon') g.coordinates=fix(g.coordinates); else if(g.type==='MultiPolygon') g.coordinates=g.coordinates.map(fix); else if(g.type==='GeometryCollection') g.geometries.forEach(rw); return g;}
const mask=JSON.parse(fs.readFileSync('out/mask.json')); rw(mask.geometries?mask:mask);

const W=1000,H=1060;
const pr=geoAzimuthalEqualArea().rotate([-17,-3]).fitExtent([[12,12],[W-12,H-12]],mask);
const path=geoPath(pr).digits(1);
const res={W,H,mask:path(mask),snaps:{}};
// graticule-ish ref: lon/lat lines
const files={1000:'h1000',1100:'h1100',1200:'h1200',1279:'h1279',1400:'h1400',1492:'h1492',1530:'h1530',1600:'h1600',1650:'h1650',1700:'h1700',1715:'h1715',1783:'h1783',1815:'h1815',1880:'h1880',1914:'h1914',1920:'h1920',1938:'h1938',modern:'modern'};
for(const [k,f] of Object.entries(files)){
  const d=JSON.parse(fs.readFileSync(fs.existsSync(`out/o${k}.json`)&&k!=='modern'?`out/o${k}.json`:`out/${f}.json`));
  d.features.forEach(x=>rw(x.geometry));
  res.snaps[k]=d.features.filter(x=>x.geometry).map(x=>{
    const n=x.properties.NAME||x.properties.name; const c=pr(geoCentroid(x));
    return {n,s:x.properties.SUBJECTO||'',a:Math.round(geoArea(x)*6371*6371),c:c.map(v=>Math.round(v)),d:path(x)};
  }).filter(x=>x.a>(k==='modern'?100:3000) && x.d);
}
fs.writeFileSync('out/geo.json',JSON.stringify(res));
for(const k in res.snaps) console.log(k,res.snaps[k].length, res.snaps[k].map(x=>x.n+':'+Math.round(x.a/1000)).join(', '));
console.log('size',fs.statSync('out/geo.json').size);
// projector test points
console.log(JSON.stringify(pr([0,0])),JSON.stringify(pr([-17,14.7])));
