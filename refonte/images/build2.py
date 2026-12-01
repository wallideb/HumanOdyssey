import json,re,collections
from urllib.parse import quote
d=json.load(open('majeurs.json')); pi=json.load(open('pageimages.json')); lic=json.load(open('licences.json'))
FREE=("CC","Public domain","PD","GFDL","FAL","No restrictions","Attribution","Copyrighted free use")
dest={'asie':'/home/claude/asie','afrique':'/home/claude/src','europe':'/home/claude/europe','amnord':'/home/claude/amnord','amsud':'/home/claude/amsud','oceanie':'/home/claude/oceanie'}
tag=lambda s:re.sub(r'\s+',' ',re.sub(r'<[^>]*>','',s or '')).strip()
stats={};lics=collections.Counter()
for c,evs in d.items():
    st=collections.Counter(total=len(evs)); lines=[]
    for e in evs:
        f=pi.get(e['s'])
        if not f: st['sans_image']+=1; continue
        if not re.search(r'\.(jpe?g|png|gif|svg)$',f,re.I): st['format']+=1; continue
        r=lic.get(f)
        if not r: st['absente_commons']+=1; continue
        if not r['lic'].startswith(FREE): st['licence_non_libre']+=1; continue
        n=quote(f,safe="()!'~*-._"); n=quote(f.replace(' ','_'),safe="")
        art=tag(r['artist']) or "Auteur inconnu"
        if len(art)>90: art=art[:89]+"…"
        alt=tag(r['desc']) or e['t']
        v={"src":f"https://commons.wikimedia.org/wiki/Special:FilePath/{n}?width=960","page":f"https://commons.wikimedia.org/wiki/File:{n}","credit":art,"lic":r['lic'],"alt":alt}
        lines.append(json.dumps(f"{e['y']}|{e['t']}",ensure_ascii=False)+":"+json.dumps(v,ensure_ascii=False))
        st['retenues']+=1; lics[r['lic']]+=1
    txt="// Images des événements majeurs (Wikimedia Commons, licences libres). Généré le 01/12/2026 par refonte/images/.\nconst IMG={\n"+",\n".join(lines)+"\n};\n"
    open(dest[c]+'/x_images.js','w',encoding='utf8').write(txt); stats[c]=dict(st)
for c,s in stats.items(): print(c,s)
print(dict(lics))
