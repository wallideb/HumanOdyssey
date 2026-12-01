import json,re
from urllib.parse import quote
p=json.load(open('pageimages.json'))
ok=sorted(set(v for v in p.values() if re.search(r'\.(jpe?g|png|gif|svg)$',v,re.I)))
bad=sorted(set(v for v in p.values())-set(ok));print(len(p),len(ok),bad)
base="https://commons.wikimedia.org/w/api.php?action=query&prop=imageinfo&iiprop=extmetadata&iiextmetadatafilter=LicenseShortName|Artist|ImageDescription&format=json&formatversion=2&titles="
L=[base+"|".join("File:"+quote(f.replace('_',' '),safe='') for f in ok[i:i+20]) for i in range(0,len(ok),20)]
open('urls2.txt','w').write("\n".join(L)+"\n");print(len(L))
json.dump(ok,open('ok.json','w'),ensure_ascii=False)
