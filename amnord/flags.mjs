import fs from 'fs'; import {optimize} from 'svgo';
const ISO={"Canada":"ca","United States of America":"us","Greenland":"gl","Mexico":"mx","Guatemala":"gt","Belize":"bz","Honduras":"hn","El Salvador":"sv","Nicaragua":"ni","Costa Rica":"cr","Cuba":"cu","Haiti":"ht","Dominican Rep.":"do","Jamaica":"jm","Bahamas":"bs","Puerto Rico":"pr","Turks and Caicos Is.":"tc","Cayman Is.":"ky","Bermuda":"bm","Antigua and Barb.":"ag","St. Kitts and Nevis":"kn","Dominica":"dm","Saint Lucia":"lc","St. Vin. and Gren.":"vc","Grenada":"gd","Barbados":"bb","Montserrat":"ms","Anguilla":"ai","British Virgin Is.":"vg","U.S. Virgin Is.":"vi","Aruba":"aw","Curaçao":"cw","Sint Maarten":"sx","St-Martin":"mf","St-Barthélemy":"bl","Guadeloupe":"gp","Martinique":"mq","St. Pierre and Miquelon":"pm",
 "_france":"fr","_britain":"gb","_netherlands":"nl","_usa":"us","_spain":"es","_denmark":"dk","_sweden":"se","_russia":"ru","_mexico":"mx"};
const out={};
for(const [k,c] of Object.entries(ISO)){ const raw=fs.readFileSync(`node_modules/flag-icons/flags/4x3/${c}.svg`,'utf8'); out[k]='data:image/svg+xml;base64,'+Buffer.from(optimize(raw,{multipass:true,floatPrecision:1}).data).toString('base64'); }
// drapeaux historiques simplifiés (640x480)
const H={
 _white:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="480" fill="#f4f1e8"/><rect x="2" y="2" width="636" height="476" fill="none" stroke="#bbb" stroke-width="4"/></svg>',
};
for(const [k,s] of Object.entries(H)) out[k]='data:image/svg+xml;base64,'+Buffer.from(s).toString('base64');
fs.writeFileSync('out/flags.json',JSON.stringify(out)); console.log('flags',Object.keys(out).length,fs.statSync('out/flags.json').size);
