import fs from 'fs'; import {optimize} from 'svgo';
const ISO={"Iceland": "is", "Faeroe Is.": "fo", "Ireland": "ie", "United Kingdom": "gb", "Isle of Man": "im", "Jersey": "je", "Guernsey": "gg", "Portugal": "pt", "Spain": "es", "Andorra": "ad", "France": "fr", "Monaco": "mc", "Belgium": "be", "Luxembourg": "lu", "Netherlands": "nl", "Germany": "de", "Denmark": "dk", "Norway": "no", "Sweden": "se", "Finland": "fi", "Åland": "ax", "Estonia": "ee", "Latvia": "lv", "Lithuania": "lt", "Poland": "pl", "Czechia": "cz", "Slovakia": "sk", "Austria": "at", "Switzerland": "ch", "Liechtenstein": "li", "Italy": "it", "San Marino": "sm", "Vatican": "va", "Malta": "mt", "Slovenia": "si", "Croatia": "hr", "Bosnia and Herz.": "ba", "Serbia": "rs", "Montenegro": "me", "Kosovo": "xk", "Albania": "al", "Macedonia": "mk", "Greece": "gr", "Bulgaria": "bg", "Romania": "ro", "Moldova": "md", "Hungary": "hu", "Ukraine": "ua", "Belarus": "by", "Russia": "ru", "Georgia": "ge", "Armenia": "am", "Azerbaijan": "az", "Turkey": "tr", "Cyprus": "cy", "_eu": "eu"};
const out={};
for(const [k,c] of Object.entries(ISO)){ const raw=fs.readFileSync(`node_modules/flag-icons/flags/4x3/${c}.svg`,'utf8'); out[k]='data:image/svg+xml;base64,'+Buffer.from(optimize(raw,{multipass:true,floatPrecision:1}).data).toString('base64'); }
// drapeaux historiques simplifiés (640x480)
const H={
 _white:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="480" fill="#f4f1e8"/><rect x="2" y="2" width="636" height="476" fill="none" stroke="#bbb" stroke-width="4"/></svg>',
};
for(const [k,s] of Object.entries(H)) out[k]='data:image/svg+xml;base64,'+Buffer.from(s).toString('base64');
fs.writeFileSync('out/flags.json',JSON.stringify(out)); console.log('flags',Object.keys(out).length,fs.statSync('out/flags.json').size);
