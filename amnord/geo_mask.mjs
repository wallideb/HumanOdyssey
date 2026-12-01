// Masque « Amérique du Nord » : Canada, États-Unis (sans Hawaï), Groenland, Mexique, Amérique centrale (sans Panama, traité avec l'Amérique du Sud), Caraïbes, Bermudes
import fs from 'fs'; import * as topo from 'topojson-client'; import {execSync} from 'child_process'; import {geoCentroid} from 'd3-geo';
const w=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const fc=topo.feature(w,w.objects.countries);
const NA=new Set(['Canada','United States of America','Greenland','Mexico','Guatemala','Belize','Honduras','El Salvador','Nicaragua','Costa Rica','Cuba','Haiti','Dominican Rep.','Jamaica','Bahamas','Puerto Rico','Turks and Caicos Is.','Cayman Is.','Bermuda','Antigua and Barb.','St. Kitts and Nevis','Dominica','Saint Lucia','St. Vin. and Gren.','Grenada','Barbados','Montserrat','Anguilla','British Virgin Is.','U.S. Virgin Is.','Aruba','Curaçao','Sint Maarten','St-Martin','St-Barthélemy','St. Pierre and Miquelon']);
const out=[]; for(const f of fc.features){ const n=f.properties.name; if(!NA.has(n)) continue;
 if(n==='United States of America'){ const g=f.geometry; const ps=(g.type==='Polygon'?[g.coordinates]:g.coordinates).filter(p=>{ const c=geoCentroid({type:'Polygon',coordinates:p}); return !(c[0]<-150&&c[1]<30); }); f.geometry={type:'MultiPolygon',coordinates:ps}; }
 out.push(f); }
// Guadeloupe et Martinique : parties de "France" dans world-atlas → boîte
for(const f of fc.features.filter(f=>f.properties.name==='France')){ const g=f.geometry; const ps=(g.type==='Polygon'?[g.coordinates]:g.coordinates).filter(p=>{ const c=geoCentroid({type:'Polygon',coordinates:p}); return c[0]>-62&&c[0]<-60&&c[1]>14&&c[1]<16.6; }); if(ps.length) out.push({type:'Feature',properties:{name:'Antilles françaises'},geometry:{type:'MultiPolygon',coordinates:ps}}); }
console.log('absents',[...NA].filter(n=>!out.some(f=>f.properties.name===n)).join('|'));
fs.writeFileSync('out/na_countries.json',JSON.stringify({type:'FeatureCollection',features:out}));
execSync('npx mapshaper -i out/na_countries.json -dissolve -o out/mask.json format=geojson force',{stdio:'ignore'});
console.log(fs.statSync('out/mask.json').size, out.length,'pays/territoires');
