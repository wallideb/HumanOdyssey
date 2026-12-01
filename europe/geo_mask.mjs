// Masque « Europe » : de l'Islande à l'Oural (Russie coupée à 62° E, au-delà de l'Oural), Caucase, Turquie et Chypre ;
// terres voisines (Afrique du Nord, Proche-Orient, Asie centrale) gardées comme contexte gris (out/context.json), sans territoires.
import fs from 'fs'; import * as topo from 'topojson-client'; import {execSync} from 'child_process'; import {geoCentroid} from 'd3-geo';
const w=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const fc=topo.feature(w,w.objects.countries);
const EU=new Set(['Iceland','Faeroe Is.','Ireland','United Kingdom','Isle of Man','Jersey','Guernsey','Portugal','Spain','Andorra','France','Monaco','Belgium','Luxembourg','Netherlands','Germany','Denmark','Norway','Sweden','Finland','Åland','Estonia','Latvia','Lithuania','Poland','Czechia','Slovakia','Austria','Switzerland','Liechtenstein','Italy','San Marino','Vatican','Malta','Slovenia','Croatia','Bosnia and Herz.','Serbia','Montenegro','Kosovo','Albania','Macedonia','Greece','Bulgaria','Romania','Moldova','Hungary','Ukraine','Belarus','Russia','Georgia','Armenia','Azerbaijan','Turkey','Cyprus','N. Cyprus']);
const BOX=[-25,34,62,71.6];
const inBox=p=>p[0].some(([x,y])=>x>BOX[0]&&x<BOX[2]&&y>BOX[1]&&y<BOX[3]);
const polys=g=>g.type==='Polygon'?[g.coordinates]:g.coordinates;
const eu=[], ctx=[];
for(const f of fc.features){ const n=f.properties.name; const c=geoCentroid(f);
 if(n==='Russia'){ // Russie d'Europe : sujets fédéraux à l'ouest de l'Oural (Natural Earth admin-1), sans les îles arctiques (Nouvelle-Zemble, Terre François-Joseph)
  const A=JSON.parse(fs.readFileSync('ne/adm1.geojson')).features.filter(g=>g.properties.admin==='Russia'&&geoCentroid(g)[0]<59.5&&geoCentroid(g)[0]>0);
  // Crimée (Crimée + Sébastopol) : unité distincte, affichée comme territoire ukrainien occupé et annexé par la Russie depuis 2014 (annexion non reconnue par l'AG de l'ONU, rés. 68/262)
  const CR=['Crimea','Sevastopol']; const crim=A.filter(g=>CR.includes(g.properties.name)); A.splice(0,A.length,...A.filter(g=>!CR.includes(g.properties.name)));
  fs.writeFileSync('out/_cr.json',JSON.stringify({type:'FeatureCollection',features:[{type:'Feature',properties:{name:'Crimea'},geometry:{type:'MultiPolygon',coordinates:crim.flatMap(g=>polys(g.geometry))}}]}));
  execSync('npx mapshaper -i out/_cr.json -dissolve fields=name -o out/_cr2.json format=geojson geojson-type=FeatureCollection force',{stdio:'ignore'});
  eu.push({type:'Feature',properties:{name:'Crimea'},geometry:JSON.parse(fs.readFileSync('out/_cr2.json')).features[0].geometry});
  const ps=A.flatMap(g=>polys(g.geometry)).filter(p=>geoCentroid({type:'Polygon',coordinates:p})[1]<70);
  fs.writeFileSync('out/_ru.json',JSON.stringify({type:'FeatureCollection',features:[{type:'Feature',properties:{name:'Russia'},geometry:{type:'MultiPolygon',coordinates:ps}}]}));
  execSync('npx mapshaper -i out/_ru.json -dissolve fields=name -o out/_ru2.json format=geojson geojson-type=FeatureCollection force',{stdio:'ignore'});
  f.geometry=JSON.parse(fs.readFileSync('out/_ru2.json')).features[0].geometry; }
 if(EU.has(n)){ const ps=polys(f.geometry).filter(inBox); if(ps.length) eu.push({type:'Feature',properties:{name:n},geometry:{type:'MultiPolygon',coordinates:ps}}); }
 else if(c[0]>-30&&c[0]<75&&c[1]>20&&c[1]<75) ctx.push({type:'Feature',properties:{name:n},geometry:f.geometry}); }
fs.writeFileSync('out/eu_countries.json',JSON.stringify({type:'FeatureCollection',features:eu}));
fs.writeFileSync('out/ctx_raw.json',JSON.stringify({type:'FeatureCollection',features:ctx}));
const box=`${BOX[0]},${BOX[1]-6},${BOX[2]+8},${BOX[3]+1}`;
// Russie : couper à 62° E (Oural)
fs.writeFileSync('out/_clip.json',JSON.stringify({type:'FeatureCollection',features:[{type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[[[-25,34],[62,34],[62,68.6],[50,68.6],[50,71.6],[-25,71.6],[-25,34]]]}}]}));
execSync(`npx mapshaper -i out/eu_countries.json -clip out/_clip.json -o out/eu_countries.json format=geojson geojson-type=FeatureCollection force`,{stdio:'ignore'});
execSync(`npx mapshaper -i out/eu_countries.json -dissolve -o out/mask.json format=geojson geojson-type=FeatureCollection force`,{stdio:'ignore'});
execSync(`npx mapshaper -i out/ctx_raw.json -clip bbox=${box} -dissolve -o out/context.json format=geojson geojson-type=FeatureCollection force`,{stdio:'ignore'});
console.log('pays',eu.length,'contexte',ctx.length);
