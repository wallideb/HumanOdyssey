import fs from 'fs'; import {optimize} from 'svgo';
import {geoAzimuthalEqualArea} from 'd3-geo';
const ISO={"Argentina":"ar","Bolivia":"bo","Brazil":"br","Chile":"cl","Colombia":"co","Ecuador":"ec","Guyana":"gy","Paraguay":"py","Peru":"pe","Suriname":"sr","Uruguay":"uy","Venezuela":"ve","Panama":"pa","Trinidad and Tobago":"tt","French Guiana":"gf","Falkland Is.":"fk","_france":"fr","_britain":"gb","_netherlands":"nl","_portugal":"pt","_usa":"us"};
const out={};
for(const [k,c] of Object.entries(ISO)){
  const raw=fs.readFileSync(`node_modules/flag-icons/flags/4x3/${c}.svg`,'utf8');
  const o=optimize(raw,{multipass:true,floatPrecision:1}).data;
  out[k]='data:image/svg+xml;base64,'+Buffer.from(o).toString('base64');
}
// drapeaux historiques simplifiés dessinés à la main (640x480)
const H={
 _white:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="480" fill="#f4f1e8"/><rect x="2" y="2" width="636" height="476" fill="none" stroke="#bbb" stroke-width="4"/></svg>',
 _spain:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="480" fill="#aa151b"/><rect y="120" width="640" height="240" fill="#f1bf00"/></svg>',
 _portugal_mon:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="320" height="480" fill="#0039a6"/><rect x="320" width="320" height="480" fill="#fff"/></svg>',
};
for(const [k,s] of Object.entries(H)) out[k]='data:image/svg+xml;base64,'+Buffer.from(s).toString('base64');
fs.writeFileSync('out/flags.json',JSON.stringify(out));
console.log('flags bytes',fs.statSync('out/flags.json').size);
