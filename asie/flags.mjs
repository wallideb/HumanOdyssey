import fs from 'fs'; import {optimize} from 'svgo';
import {geoAzimuthalEqualArea} from 'd3-geo';
const ISO={"Afghanistan": "af", "Armenia": "am", "Azerbaijan": "az", "Bahrain": "bh", "Bangladesh": "bd", "Bhutan": "bt", "Brunei": "bn", "Cambodia": "kh", "China": "cn", "Cyprus": "cy", "Georgia": "ge", "Hong Kong": "hk", "India": "in", "Indonesia": "id", "Iran": "ir", "Iraq": "iq", "Israel": "il", "Japan": "jp", "Jordan": "jo", "Kazakhstan": "kz", "Kuwait": "kw", "Kyrgyzstan": "kg", "Laos": "la", "Lebanon": "lb", "Malaysia": "my", "Mongolia": "mn", "Myanmar": "mm", "Nepal": "np", "North Korea": "kp", "Oman": "om", "Pakistan": "pk", "Palestine": "ps", "Philippines": "ph", "Qatar": "qa", "Russia": "ru", "Saudi Arabia": "sa", "Singapore": "sg", "South Korea": "kr", "Sri Lanka": "lk", "Syria": "sy", "Taiwan": "tw", "Tajikistan": "tj", "Thailand": "th", "Timor-Leste": "tl", "Turkey": "tr", "Turkmenistan": "tm", "United Arab Emirates": "ae", "Uzbekistan": "uz", "Vietnam": "vn", "Yemen": "ye", "_france": "fr", "_britain": "gb", "_netherlands": "nl", "_portugal": "pt", "_italy": "it", "_usa": "us", "_russia": "ru", "_greece": "gr"};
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
 _white:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="480" fill="#f4f1e8"/><rect x="2" y="2" width="636" height="476" fill="none" stroke="#bbb" stroke-width="4"/></svg>',
 _spain:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="480" fill="#aa151b"/><rect y="120" width="640" height="240" fill="#f1bf00"/></svg>',
 _portugal_mon:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="320" height="480" fill="#0039a6"/><rect x="320" width="320" height="480" fill="#fff"/></svg>',
 _ussr:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="480" fill="#cc0000"/><path fill="#ffd700" d="M120 60l11 34h36l-29 21 11 34-29-21-29 21 11-34-29-21h36z"/><path fill="#ffd700" d="M90 200c30 30 70 30 100 0l12 12c-38 38-86 38-124 0zM150 140l50 50-10 10-50-50z"/></svg>',
 _qing:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="480" fill="#f6c700"/><circle cx="120" cy="110" r="38" fill="#d6001c"/><path d="M180 300c60-120 160-140 240-80s150 60 190-20" fill="none" stroke="#1f4fa0" stroke-width="44" stroke-linecap="round"/><circle cx="560" cy="200" r="30" fill="#1f4fa0"/></svg>',
 _roc5:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="96" fill="#de2910"/><rect y="96" width="640" height="96" fill="#ffd200"/><rect y="192" width="640" height="96" fill="#2e6cc5"/><rect y="288" width="640" height="96" fill="#fff"/><rect y="384" width="640" height="96" fill="#111"/></svg>',
 _manchukuo:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="480" fill="#fcd116"/><rect width="240" height="40" fill="#d50000"/><rect y="40" width="240" height="40" fill="#1565c0"/><rect y="80" width="240" height="40" fill="#fff"/><rect y="120" width="240" height="40" fill="#111"/></svg>',
 _hejaz:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="160" fill="#111"/><rect y="160" width="640" height="160" fill="#007a3d"/><rect y="320" width="640" height="160" fill="#fff"/><path d="M0 0l280 240L0 480z" fill="#ce1126"/></svg>',
 _iran_ls:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="160" fill="#239f40"/><rect y="160" width="640" height="160" fill="#fff"/><rect y="320" width="640" height="160" fill="#da0000"/><circle cx="320" cy="240" r="50" fill="#e0a800"/></svg>'
};
for(const [k,s] of Object.entries(H)) out[k]='data:image/svg+xml;base64,'+Buffer.from(s).toString('base64');
fs.writeFileSync('out/flags.json',JSON.stringify(out));
console.log('flags bytes',fs.statSync('out/flags.json').size);
