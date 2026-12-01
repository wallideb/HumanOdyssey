// Corrections géométriques Afrique (anneaux lon/lat grossiers d'après les cartes Wikipédia ; limites approximatives les plus admises).
// Chaque anneau est retiré des entités existantes puis ajouté sous le nom indiqué (nom null = zone laissée sans État cartographié).
import fs from 'fs'; import {execSync} from 'child_process';
const FUNJ=[[32,16.2],[33.5,16.3],[34.6,15.7],[35.5,14],[35.2,12.2],[34.3,11],[33.6,10.4],[32.6,10.6],[32.3,12],[31.8,13.3],[32.2,15]];
const BENIN=[[4.4,6.3],[4.7,7.6],[5.6,7.9],[6.5,7.4],[6.6,6.4],[6.2,5.5],[5.2,5.4]];
const ASANTE1715=[[-2.6,5.9],[-2.8,7.4],[-1.8,8.1],[-0.7,7.8],[-0.5,7.0],[-1.0,6.2],[-2.0,5.8]];
const SOMALI=[[42,-0.6],[43,1.8],[44.5,4.2],[46.5,5.8],[48.5,7.6],[49.3,6.3],[48,4.2],[46.5,2.2],[44.6,0.9],[42.6,-1.3]];
const BUGANDA=[[31.5,0.2],[32,1.0],[32.9,1.2],[33.3,0.5],[33.1,0.0],[32.5,-0.3],[31.8,-0.6],[31.4,-0.3]];
const BUNYORO=[[30.6,1.3],[31.2,2.3],[32.2,2.3],[32.6,1.6],[32,1.0],[31.5,0.2],[30.9,0.4]];
const RWANDA=[[28.9,-2.4],[29.4,-1.4],[30.4,-1.05],[30.9,-1.6],[30.8,-2.4],[30.4,-2.4],[29.9,-2.7],[29.0,-2.8]];
const BURUNDI=[[29.0,-2.8],[29.9,-2.7],[30.4,-2.4],[30.85,-3.2],[30.4,-4.2],[29.6,-4.4],[29.2,-3.4]];
const NYAMW=[[30.9,-3.2],[33.5,-2.6],[35,-5],[33,-7],[30.5,-6]];
const DARFUR=[[22.5,14],[23.2,15.8],[24,17],[26,16.6],[27.5,15],[27.4,12.6],[26.2,10.6],[24.6,9.6],[23.4,10.6],[22.5,12]];
const WADAI=[[19.6,12.6],[19.8,14.6],[20.3,16],[22,16.5],[23.2,15.8],[22.5,14],[22.5,12],[21.2,11.4],[20.2,11.8]];
const BAGIRMI=[[15.2,11.2],[15.6,12.2],[17.5,12.3],[18.6,12],[19.3,11.2],[18.6,10.2],[17.2,9.9],[16,10.2]];
const LUNDA=[[20.5,-6.3],[22.3,-5.8],[24.5,-6.2],[25.2,-7.5],[24.6,-9.3],[23,-10.5],[21.3,-10.2],[20.4,-8.6]];
const TUNISIA=[[8.2,36.95],[9.9,37.4],[11.2,37.1],[11.1,35.3],[11.6,33.2],[10.3,33.1],[9.6,30.3],[9.1,32.0],[7.6,33.2],[8.3,34.6]];
const CHAD=[[13.5,23.4],[16,23.5],[24,19.5],[24,15.7],[22.5,14],[22,12.7],[23.5,10.9],[22,10.6],[18.6,8.1],[15.5,7.5],[14.5,10],[15.1,10.6],[14.1,13.1],[13.5,14.4],[15.5,17],[15.5,20.8]];
const DARFUR1914=[[22.5,14],[23.2,15.8],[24,17],[26,16.6],[27.5,15],[27.4,12.6],[26.2,10.6],[24.6,9.6],[23.4,10.6],[22,10.6],[23.5,10.9],[22,12.7]];
const AKAN_C=[[-3.1,5.0],[-3.0,5.85],[-2.0,5.8],[-1.0,6.2],[0.5,6.2],[1.2,6.1],[0.9,5.7],[-1.0,5.0],[-2.0,4.7]];
const ANKOLE=[[29.6,-0.2],[30.3,0.3],[31.4,-0.3],[31.8,-0.6],[31.2,-1.0],[30.2,-1.0]];
// --- Moyen Âge (1000–1650) ---
const ZIRID=[[8.3,36.95],[11.1,37.1],[11.2,35],[10.3,33.5],[8.5,34]];
const HAMMADID=[[3.4,36.9],[8.3,36.95],[8.5,34],[5,34.5],[3,35.5]];
const LIBYA_T=[[11.2,33.4],[11.6,32.8],[15,31.6],[19.5,30.5],[20,32.6],[24.5,32.3],[24.9,30],[20,26.5],[15,26],[10.2,30.2]];
const ALMOHAD=[[-13,28.5],[-9.8,32.5],[-6,35.8],[-2,35.2],[3,36.9],[11.1,37.1],[11.2,33.4],[13.6,32.9],[13.5,30.5],[10,30],[5,31],[0,31.2],[-4,30],[-8,28]];
const IFE=[[3.8,7.0],[4.0,8.0],[5.0,8.1],[5.3,7.3],[4.9,6.8],[4.2,6.7]];
const ZAYYANID=[[-2,35.2],[1.5,36.5],[3,36.9],[3.5,35.5],[2,34],[-1,33.5],[-2,34]];
const KONGO1400=[[12.2,-5.8],[13.5,-4.8],[15.5,-4.8],[16,-6.5],[15.5,-8],[13.2,-8.2],[12.8,-7]];
const AJURAN=[[42.5,-0.5],[43.5,1.5],[45,2.5],[46.5,4.5],[47.5,5.5],[45.5,6],[43.5,4.5],[42,2]];
const NDONGO=[[14.0,-8.45],[14.5,-8.4],[16.5,-8.8],[17,-10],[15.5,-10.6],[14,-10]];
const ANGOLA_PT=[[13.0,-8.4],[14.0,-8.45],[14.0,-10.0],[13.3,-9.6]];
const HAUSA=[[5.5,13.8],[8,13.9],[9.6,12.8],[9,11],[7.5,10.6],[6,11.5],[5.2,12.6]];
const MALI1492=[[-11,10],[-11.5,12.5],[-9,13.5],[-7,13],[-6.5,11],[-8.5,9.5]];
const AIR=[[6,15.5],[6.5,19.5],[9,20.5],[10,18.5],[9.5,16],[8,15.3]];
const BUTUA=[[26.5,-19],[28.5,-18.2],[30,-19],[30.5,-20.8],[29,-21.8],[27,-21.5]];
const ALODIA=[[31.8,13],[32,16.2],[33.5,16.3],[34.6,15.7],[35.5,14],[35.2,12.2],[34,10.8],[32.6,10.8]];
const HAFSID1530=[[8.3,36.95],[11.1,37.1],[11.2,33.5],[10,33],[8,34],[6.2,36.9]];
const ALGIERS1530=[[-1.8,35.1],[3,36.9],[6.2,36.9],[6,35],[2,34.5],[-1,34.5]];

// --- revue des frontières anciennes (17/11/2026) : tracés approximatifs d'après les cartes des articles Wikipédia cités dans les fiches ---
const MALI1530=[[-11.5,13.5],[-9,13.8],[-7.5,13],[-7.5,11],[-9,10.5],[-11,11]];
const DAHOMEY_S=[[1.7,7.0],[2.6,7.0],[2.6,7.8],[1.7,7.8]], DAHOMEY_L=[[1.6,6.3],[2.7,6.3],[2.7,7.9],[1.6,7.9]];
const KUBA=[[21,-4],[22.6,-4],[22.6,-5.2],[21,-5.2]];
const MASSINA=[[-5.6,13.4],[-4.9,15.6],[-3.0,16.2],[-2.2,15.3],[-3.0,13.6],[-4.3,13.1]];
const FUTAJ=[[-13.5,10.2],[-13.5,12.2],[-11.5,12.3],[-11,11],[-11.6,10],[-12.8,9.8]];
const WASSOULOU=[[-10,9],[-9.8,11.5],[-8,12],[-6.5,11],[-7,9],[-8.5,8.5]];
const TRANSV=[[26,-27],[25.5,-25.5],[26.5,-23.5],[29,-22.5],[31,-22.4],[31.9,-25.3],[30.8,-25.7],[31,-27.3],[30,-27.3],[28,-27.0]];
const ORANGE=[[24.5,-29.0],[25,-27.2],[26,-27],[28,-27.0],[29.4,-28.6],[28.2,-28.6],[27.4,-29.0],[27.0,-29.6],[26,-30.5],[24.8,-29.8]];
const LESOTHO=[[27.0,-29.6],[27.4,-29.0],[28.2,-28.6],[29.4,-28.6],[29.4,-29.8],[28.2,-30.7],[27.0,-30.6]];
const SWAZI=[[30.8,-25.7],[32.1,-25.9],[32.1,-27.3],[31,-27.3]];
const SHEWA=[[37.5,8.0],[37.2,10.2],[38.5,10.8],[40.2,10.2],[40.5,8.8],[39.5,7.6],[38.2,7.4]];
const GSWA=[[11.8,-17.3],[20.9,-17.9],[21,-22],[20,-22],[20,-28.4],[16.5,-28.6],[15,-27],[14.4,-23],[13.2,-20.2]];
const KAMERUN=[[8.6,4.8],[9.6,6.0],[11.2,6.5],[14.4,6.6],[15.5,5.5],[15.5,4],[16.2,2.2],[13.3,2.2],[11.3,2.2],[9.8,2.3],[9.6,3.8]];
const TOGO=[[0,6.1],[1.6,6.2],[1.5,9],[0.9,11],[0,11],[0.4,8.5]];
const KENYA=[[34,-1],[34,1],[35,4.6],[39.5,3.5],[41,4],[41,-1.5],[39.5,-4.6],[37.6,-3],[37,-2]];
const FRCONGO=[[11.5,2.2],[16.2,2.2],[18.5,4],[22,4.8],[24,5.2],[24,8],[20,9],[16,7.5],[15.5,4],[15.2,0],[14,-2],[13,-3.5],[11.2,-3.8],[9.5,-1],[9.6,1]];
const ERITREA=[[36.5,14.5],[38.6,18],[39.5,15.8],[41.5,13.9],[43.1,12.7],[42.4,12.5],[40,14.3],[38.2,14.4]];
export const OVR={
 1100:[["Hausa States",HAUSA],["Zirids",ZIRID],["Hammadids",HAMMADID],[null,LIBYA_T],["Ife",IFE]],
 1200:[["Hausa States",HAUSA],["Almohad Caliphate",ALMOHAD],["Ife",IFE]],
 1279:[["Ife",IFE],["Hausa States",HAUSA],["Abdelouadides",ZAYYANID],["Alwa",ALODIA]],
 1400:[["Hausa States",HAUSA],["Alwa",ALODIA],["Zayyanid Caliphate",ZAYYANID],["Congo",KONGO1400],["Ajuran",AJURAN]],
 1492:[["Ajuran",AJURAN],["Mali",MALI1492],["Air",AIR],["Rozwi",BUTUA],["Hafsid Caliphate",HAFSID1530]],
 1530:[["Mali",MALI1530],["Air",AIR],["Rozwi",BUTUA],["Funj",FUNJ],["Ajuran",AJURAN],["Ndongo",NDONGO],["Hafsid Caliphate",HAFSID1530],["Regency of Algiers",ALGIERS1530]],
 1600:[["Bunyoro",BUNYORO],["Buganda",BUGANDA],["Ajuran",AJURAN],["Ndongo",NDONGO],["Angola (Portugal)",ANGOLA_PT],["Air",AIR],["Rozwi",BUTUA],["Funj",FUNJ]],
 1650:[["Dahomey",DAHOMEY_S],["Kuba",KUBA],["Bunyoro",BUNYORO],["Buganda",BUGANDA],["Ndongo",NDONGO],["Angola (Portugal)",ANGOLA_PT],["Air",AIR],["Funj",FUNJ]],
 1700:[["Dahomey",DAHOMEY_S],["Kuba",KUBA],["Bunyoro",BUNYORO],["Buganda",BUGANDA],["Rwanda",RWANDA],["Burundi",BURUNDI],["Funj",FUNJ]],
 1715:[["Dahomey",DAHOMEY_L],["Kuba",KUBA],["Bunyoro",BUNYORO],["Buganda",BUGANDA],["Rwanda",RWANDA],["Burundi",BURUNDI],["Futa Jallon (fix)",FUTAJ],["Akan",AKAN_C],["Funj",FUNJ],["Benin",BENIN],["Asante",ASANTE1715],["Somali sultanates",SOMALI]],
 1783:[["Kuba",KUBA],["Futa Jallon (fix)",FUTAJ],["Benin",BENIN],["Bunyoro",BUNYORO],["Buganda",BUGANDA],["Rwanda",RWANDA],["Burundi",BURUNDI],["Somali sultanates",SOMALI]],
 1815:[["Dahomey",DAHOMEY_L],["Kuba",KUBA],["Futa Jallon (fix)",FUTAJ],["Massina (fix)",MASSINA],["Transvaal (fix)",TRANSV],["Orange (fix)",ORANGE],["Sotho",LESOTHO],["Swazi (fix)",SWAZI],["Benin",BENIN],["Funj",FUNJ],["Darfur",DARFUR],["Wadai",WADAI],["Bagirmi",BAGIRMI],["Lunda",LUNDA],["Bunyoro",BUNYORO],["Buganda",BUGANDA],["Rwanda",RWANDA],["Burundi",BURUNDI],[null,NYAMW],[null,ANKOLE],["Somali sultanates",SOMALI]],
 1880:[["Burundi",BURUNDI],["Futa Jallon (fix)",FUTAJ],["Wassoulou (fix)",WASSOULOU],["Shewa (fix)",SHEWA],["German SWA (fix)",GSWA],["Kamerun (fix)",KAMERUN],["Togo (fix)",TOGO],["BEA (fix)",KENYA],["French Congo (fix)",FRCONGO],["Eritrea (fix)",ERITREA],["Benin",BENIN],["Lunda",LUNDA],["Tunisia (bey)",TUNISIA],["Wadai",WADAI],["Bagirmi",BAGIRMI],["Darfur (1880)",DARFUR]],
 1914:[["French Equatorial Africa",CHAD],["Darfur",DARFUR1914]]
};
for(const [y,L] of Object.entries(OVR)){
 const fc={type:'FeatureCollection',features:L.map(([n,r])=>({type:'Feature',properties:n?{NAME:n,SUBJECTO:n,OVR:1}:{OVR:1},geometry:{type:'Polygon',coordinates:[r.concat([r[0]])]}}))};
 fs.writeFileSync('out/ovr.json',JSON.stringify(fc));
 execSync('npx mapshaper -i out/ovr.json -clip out/mask.json -o out/ovrc.json format=geojson force',{stdio:'ignore'});
 execSync(`npx mapshaper -i out/h${y}.json -erase out/ovr.json -o out/he.json format=geojson force`,{stdio:'ignore'});
 const a=JSON.parse(fs.readFileSync('out/he.json')), b=JSON.parse(fs.readFileSync('out/ovrc.json'));
 const polys=g=>g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];
 for(const f of b.features.filter(f=>f.properties.NAME&&f.geometry)){ const same=a.features.filter(x=>x.geometry&&x.properties.NAME===f.properties.NAME);
  if(same.length){ const host=same[0]; host.geometry={type:'MultiPolygon',coordinates:polys(host.geometry).concat(polys(f.geometry),...same.slice(1).map(x=>polys(x.geometry)))}; same.slice(1).forEach(x=>x.geometry=null); }
  else a.features.push(f); } fs.writeFileSync(`out/o${y}.json`,JSON.stringify(a)); console.log(y,a.features.length);
}
