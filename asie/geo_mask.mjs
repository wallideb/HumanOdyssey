import fs from 'fs'; import * as topo from 'topojson-client'; import {execSync} from 'child_process';
const w=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const fc=topo.feature(w,w.objects.countries);
const AS=new Set(['Yemen','Vietnam','Uzbekistan','United Arab Emirates','Turkmenistan','Turkey','Timor-Leste','Thailand','Tajikistan','Taiwan','Syria','Sri Lanka','South Korea','Singapore','Saudi Arabia','Qatar','Philippines','Pakistan','Oman','North Korea','Nepal','Mongolia','Maldives','Malaysia','Lebanon','Laos','Kyrgyzstan','Kuwait','Kazakhstan','Jordan','Japan','Israel','Palestine','Iraq','Iran','Indonesia','India','Georgia','N. Cyprus','Cyprus','China','Macao','Hong Kong','Cambodia','Myanmar','Brunei','Bhutan','Bangladesh','Bahrain','Azerbaijan','Armenia','Afghanistan','Siachen Glacier','Russia']);
const as=fc.features.filter(f=>AS.has(f.properties.name)&&f.properties.name!=='Russia'); const ru=fc.features.filter(f=>f.properties.name==='Russia');
const shift=c=>Array.isArray(c[0])?c.map(shift):[c[0]<0?c[0]+360:c[0],c[1]];
ru.forEach(f=>{f.geometry.coordinates=shift(f.geometry.coordinates);});
fs.writeFileSync('out/ru_raw.json',JSON.stringify({type:'FeatureCollection',features:ru}));
fs.writeFileSync('out/asia_raw.json',JSON.stringify({type:'FeatureCollection',features:as}));
// Russie : partie asiatique au sud de 60°N (cadre de la carte)
fs.writeFileSync('out/bbox.json',JSON.stringify({type:'FeatureCollection',features:[{type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[[[19,-12],[180,-12],[180,82],[19,82],[19,-12]]]}}]}));
fs.writeFileSync('out/ruscut.json',JSON.stringify({type:'FeatureCollection',features:[{type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[[[25,40],[59.5,40],[59.5,62],[25,62],[25,40]]]}}]}));
fs.writeFileSync('out/rubox.json',JSON.stringify({type:'FeatureCollection',features:[{type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[[[19,40],[195,40],[195,83],[19,83],[19,40]]]}}]}));
fs.writeFileSync('out/crimea.json',JSON.stringify({type:'FeatureCollection',features:[{type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[[[32.2,44.2],[36.8,44.2],[36.8,46.25],[32.2,46.25],[32.2,44.2]]]}}]}));
execSync('npx mapshaper -i out/ru_raw.json -clip out/rubox.json -erase out/crimea.json -o out/ru.json format=geojson force',{stdio:'inherit'});
execSync('npx mapshaper -i out/asia_raw.json -clip out/bbox.json -o out/as1.json format=geojson force',{stdio:'inherit'});
execSync('npx mapshaper -i combine-files out/as1.json out/ru.json -merge-layers -o out/asia_countries.json format=geojson force',{stdio:'inherit'});
execSync('npx mapshaper -i out/asia_countries.json -dissolve -o out/mask.json format=geojson force',{stdio:'inherit'});
console.log(fs.statSync('out/mask.json').size);
