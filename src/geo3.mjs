import fs from 'fs'; import {geoAzimuthalEqualArea,geoPath,geoArea,geoCentroid} from 'd3-geo';
const fix=poly=>geoArea({type:'Polygon',coordinates:poly})>2*Math.PI?poly.map(r=>r.slice().reverse()):poly;
function rw(g){ if(!g) return g; if(g.type==='Polygon') g.coordinates=fix(g.coordinates); else if(g.type==='MultiPolygon') g.coordinates=g.coordinates.map(fix); else if(g.type==='GeometryCollection') g.geometries.forEach(rw); return g; }
const mask=JSON.parse(fs.readFileSync('out/mask.json')); rw(mask);
const pr=geoAzimuthalEqualArea().rotate([-17,-3]).fitExtent([[12,12],[988,1048]],mask); const path=geoPath(pr).digits(1);
const out={};
for(const y of ['bc3000','bc1500','bc500','bc200','bc1','400','600','800','900','1000']){ const d=JSON.parse(fs.readFileSync(`out/i${y}.json`));
 out[y]=d.features.filter(f=>f.geometry&&f.properties.NAME).map(f=>{rw(f.geometry); const c=pr(geoCentroid(f)); return {n:f.properties.NAME,a:Math.round(geoArea(f)*6371*6371),c:c.map(v=>Math.round(v)),d:path(f)};}).filter(f=>f.a>3000&&f.a<2e7&&f.d); }
fs.writeFileSync('out/geo3.json',JSON.stringify(out)); console.log(fs.statSync('out/geo3.json').size);
