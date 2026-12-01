import fs from 'fs'; import {optimize} from 'svgo';
const ISO={"Australia":"au","New Zealand":"nz","Papua New Guinea":"pg","Western New Guinea":"id","Solomon Is.":"sb","Vanuatu":"vu","New Caledonia":"fr","Fiji":"fj","Tonga":"to","Samoa":"ws","American Samoa":"as","Wallis and Futuna Is.":"wf","Tuvalu":"tv","Nauru":"nr","Kiribati":"ki","Marshall Is.":"mh","Micronesia":"fm","Palau":"pw","Guam":"gu","N. Mariana Is.":"mp","Cook Is.":"ck","Niue":"nu","Pitcairn Is.":"pn","Norfolk Island":"nf","Fr. Polynesia":"pf","Hawaii":"us","Rapa Nui":"cl",
 "_france":"fr","_britain":"gb","_netherlands":"nl","_usa":"us","_japan":"jp","_chile":"cl","_australia":"au","_nz":"nz","_indonesia":"id","_germany":"de"};
const out={};
for(const [k,c] of Object.entries(ISO)){ const raw=fs.readFileSync(`node_modules/flag-icons/flags/4x3/${c}.svg`,'utf8'); out[k]='data:image/svg+xml;base64,'+Buffer.from(optimize(raw,{multipass:true,floatPrecision:1}).data).toString('base64'); }
// drapeaux historiques simplifiés (640x480)
const H={
 _white:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="480" fill="#f4f1e8"/><rect x="2" y="2" width="636" height="476" fill="none" stroke="#bbb" stroke-width="4"/></svg>',
 _spain:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="480" fill="#aa151b"/><rect y="120" width="640" height="240" fill="#f1bf00"/></svg>',
 _germany_emp:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="160" fill="#000"/><rect y="160" width="640" height="160" fill="#fff"/><rect y="320" width="640" height="160" fill="#dd0000"/></svg>',
 _japan_rs:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="480" fill="#fff"/><circle cx="320" cy="240" r="144" fill="#bc002d"/></svg>',
 _hawaii:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">'+[...Array(8)].map((_,i)=>`<rect y="${i*60}" width="640" height="60" fill="${['#fff','#d21034','#1d3c8f'][i%3]}"/>`).join('')+'<rect width="300" height="240" fill="#012169"/><path d="M0 0L300 240M300 0L0 240" stroke="#fff" stroke-width="44"/><path d="M150 0V240M0 120H300" stroke="#fff" stroke-width="70"/><path d="M150 0V240M0 120H300" stroke="#c8102e" stroke-width="40"/></svg>'
};
for(const [k,s] of Object.entries(H)) out[k]='data:image/svg+xml;base64,'+Buffer.from(s).toString('base64');
fs.writeFileSync('out/flags.json',JSON.stringify(out)); console.log('flags',Object.keys(out).length,fs.statSync('out/flags.json').size);
