import fs from 'fs'; import * as topo from 'topojson-client'; import {geoCentroid} from 'd3-geo';
const w=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const fc=topo.feature(w,w.objects.countries);
const nonAf=new Set(['Yemen','Saudi Arabia','Oman','Israel','Jordan','Iraq','Syria','Lebanon','Kuwait','Qatar','United Arab Emirates','Bahrain','Iran','Palestine','Cyprus','N. Cyprus','Malta','Greece','Turkey','Spain','Italy','Portugal','France','Gibraltar','Indian Ocean Ter.','Fr. S. Antarctic Lands','Br. Indian Ocean Ter.','Akrotiri','Dhekelia']);
const af=fc.features.filter(f=>{const [x,y]=geoCentroid(f);return x>-26&&x<64&&y>-47&&y<38&&!nonAf.has(f.properties.name)});
console.log(af.length, af.map(f=>f.properties.name).join('|'));
fs.writeFileSync('africa_countries.json',JSON.stringify({type:'FeatureCollection',features:af}));
