import fs from 'fs'; import {optimize} from 'svgo';
import {geoAzimuthalEqualArea} from 'd3-geo';
const ISO={"Algeria":"dz","Angola":"ao","Benin":"bj","Botswana":"bw","Burkina Faso":"bf","Burundi":"bi","Cabo Verde":"cv","Cameroon":"cm","Central African Rep.":"cf","Chad":"td","Comoros":"km","Congo":"cg","Dem. Rep. Congo":"cd","Côte d'Ivoire":"ci","Djibouti":"dj","Egypt":"eg","Eq. Guinea":"gq","Eritrea":"er","eSwatini":"sz","Ethiopia":"et","Gabon":"ga","Gambia":"gm","Ghana":"gh","Guinea":"gn","Guinea-Bissau":"gw","Kenya":"ke","Lesotho":"ls","Liberia":"lr","Libya":"ly","Madagascar":"mg","Malawi":"mw","Mali":"ml","Mauritania":"mr","Mauritius":"mu","Morocco":"ma","Mozambique":"mz","Namibia":"na","Niger":"ne","Nigeria":"ng","Rwanda":"rw","São Tomé and Principe":"st","Senegal":"sn","Seychelles":"sc","Sierra Leone":"sl","Somalia":"so","South Africa":"za","S. Sudan":"ss","Sudan":"sd","Tanzania":"tz","Togo":"tg","Tunisia":"tn","Uganda":"ug","Zambia":"zm","Zimbabwe":"zw",
 "_france":"fr","_britain":"gb","_belgium":"be","_netherlands":"nl","_portugal":"pt","_italy":"it"};
const out={};
for(const [k,c] of Object.entries(ISO)){
  const raw=fs.readFileSync(`node_modules/flag-icons/flags/4x3/${c}.svg`,'utf8');
  const o=optimize(raw,{multipass:true,floatPrecision:1}).data;
  out[k]='data:image/svg+xml;base64,'+Buffer.from(o).toString('base64');
}
// drapeaux historiques simplifiés dessinés à la main (640x480)
const H={
 _ottoman:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="480" fill="#e30a17"/><circle cx="250" cy="240" r="120" fill="#fff"/><circle cx="280" cy="240" r="96" fill="#e30a17"/><path fill="#fff" d="m400 240 -78 25 48 -66v82l-48-66z"/></svg>',
 _redplain:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="480" fill="#c1272d"/></svg>',
 _germany:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="160"/><rect y="160" width="640" height="160" fill="#fff"/><rect y="320" width="640" height="160" fill="#dd0000"/></svg>',
 _spain:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="480" fill="#aa151b"/><rect y="120" width="640" height="240" fill="#f1bf00"/></svg>',
 _portugal_mon:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="320" height="480" fill="#0039a6"/><rect x="320" width="320" height="480" fill="#fff"/></svg>',
 _ethiopia_emp:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="160" fill="#078930"/><rect y="160" width="640" height="160" fill="#fcdd09"/><rect y="320" width="640" height="160" fill="#da121a"/></svg>',
 _transvaal:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="160" fill="#c8102e"/><rect y="160" width="640" height="160" fill="#fff"/><rect y="320" width="640" height="160" fill="#012169"/><rect width="200" height="480" fill="#007a3d"/></svg>',
 _orange:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="480" fill="#fff"/><g fill="#f77f00"><rect y="68.6" width="640" height="68.6"/><rect y="205.7" width="640" height="68.6"/><rect y="342.9" width="640" height="68.6"/></g><rect width="240" height="68.6" fill="#ae1c28"/><rect y="68.6" width="240" height="68.6" fill="#fff"/><rect y="137.2" width="240" height="68.6" fill="#21468b"/></svg>',
 _egypt_khed:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="480" fill="#c8102e"/><g fill="#fff"><circle cx="200" cy="170" r="60"/><circle cx="440" cy="170" r="60"/><circle cx="320" cy="330" r="60"/></g><g fill="#c8102e"><circle cx="222" cy="170" r="50"/><circle cx="462" cy="170" r="50"/><circle cx="342" cy="330" r="50"/></g></svg>',
};
for(const [k,s] of Object.entries(H)) out[k]='data:image/svg+xml;base64,'+Buffer.from(s).toString('base64');
fs.writeFileSync('out/flags.json',JSON.stringify(out));
console.log('flags bytes',fs.statSync('out/flags.json').size);
// projection
const mask=JSON.parse(fs.readFileSync('out/mask.json'));
function rw(g){const fix=poly=>poly; return g}
import {geoArea} from 'd3-geo';
const fixp=poly=>geoArea({type:'Polygon',coordinates:poly})>2*Math.PI?poly.map(r=>r.slice().reverse()):poly;
for(const g of mask.geometries){ if(g.type==='Polygon') g.coordinates=fixp(g.coordinates); else g.coordinates=g.coordinates.map(fixp); }
const pr=geoAzimuthalEqualArea().rotate([-17,-3]).fitExtent([[12,12],[988,1048]],mask);
console.log(JSON.stringify({s:pr.scale(),t:pr.translate()}), JSON.stringify(pr([3.06,36.75])), JSON.stringify(pr([31.24,30.04])));
