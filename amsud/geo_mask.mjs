import fs from 'fs'; import * as topo from 'topojson-client'; import {execSync} from 'child_process';
const w=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const fc=topo.feature(w,w.objects.countries);
const SA=new Set(['Argentina','Bolivia','Brazil','Chile','Colombia','Ecuador','Guyana','Paraguay','Peru','Suriname','Uruguay','Venezuela','Falkland Is.','Panama','Trinidad and Tobago']);
const sa=fc.features.filter(f=>SA.has(f.properties.name));
console.log(fc.features.filter(f=>/Guiana|France/.test(f.properties.name)).map(f=>f.properties.name).join('|'));
fs.writeFileSync('out/sa_raw.json',JSON.stringify({type:'FeatureCollection',features:sa}));
// Guyane : partie de "France" dans world-atlas → découpée par boîte
const fr=fc.features.filter(f=>f.properties.name==='France');
fs.writeFileSync('out/fr_raw.json',JSON.stringify({type:'FeatureCollection',features:fr}));
fs.writeFileSync('out/gfbox.json',JSON.stringify({type:'FeatureCollection',features:[{type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[[[-55,1.5],[-51,1.5],[-51,6.5],[-55,6.5],[-55,1.5]]]}}]}));
execSync('npx mapshaper -i out/fr_raw.json -clip out/gfbox.json -each "name=\'French Guiana\'" -o out/gf.json format=geojson force',{stdio:'inherit'});
execSync('npx mapshaper -i combine-files out/sa_raw.json out/gf.json -merge-layers -o out/sa_countries.json format=geojson force',{stdio:'inherit'});
execSync('npx mapshaper -i out/sa_countries.json -dissolve -o out/mask.json format=geojson force',{stdio:'inherit'});
console.log(fs.statSync('out/mask.json').size, JSON.parse(fs.readFileSync('out/sa_countries.json')).features.map(f=>f.properties.name).join('|'));
