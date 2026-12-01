import re,sys
STR=re.compile(r'"((?:[^"\\]|\\.)*)"')
W=r'[Ww]ikip[ée]dia'
LANG=r'(?:en )?(?:anglais|français|polonais|allemand|italien|espagnol|russe|turc|ukrainien|néerlandais|portugais|tchèque|hongrois|roumain|suédois|grec|serbe|croate|EN|FR|PL|DE|IT|ES|RU|TR|UK|NL|PT)'
PAGE=r'(?:la |cette |une )?page(?: consultée| du site| principale| [A-Z]{2}| anglaise| française| allemande| polonaise| italienne| espagnole| Wikipédia(?: [A-Z]{2})?| sur [^,.;)»"]{1,60}?| « [^»]{1,60}»)?'
def clean(t):
    # phrases qui disent seulement qu'une page ne donne pas l'information
    t=re.sub(r'(?:^|(?<=[.;] ))(?:[Ll]a |[Ll]es |[Cc]ette )?(?:page|pages|source|article)s?(?: consultées?| [A-Z]{2}| anglaise| française)? ne [^.;]*[.;]\s*','',t)
    t=re.sub(r'(?:^|(?<=[.;] ))[Ss]elon '+PAGE+r', ([a-zà-ü])',lambda m:m.group(1).upper(),t)
    t=re.sub(r'\s*\((?:'+W+r'(?: '+LANG+r')?|page [A-Z]{2}(?: « [^»]*»)?|selon '+PAGE+r'|selon '+W+r'(?: '+LANG+r')?|source : [^)]*|EN|FR|DE|IT|ES|PL)\)','',t)
    k=len(re.findall(r'selon '+W,t))
    if k==1: t=re.sub(r',?\s*selon '+W+r'(?: '+LANG+r')?','',t)
    else:
        n=[0]
        def sel(m):
            n[0]+=1; return 'selon certaines sources' if n[0]==1 else "selon d'autres sources"
        t=re.sub(r'selon '+W+r'(?: '+LANG+r')?',sel,t)
    t=re.sub(r',?\s*selon '+PAGE+r'(?: d[e\'][^,;()]{1,40})?(?=[,.;)\s]|$)','',t)
    t=t.replace("selon l'encyclopédie, ",'').replace(", selon l'encyclopédie,",''); t=re.sub(r',?\s*selon l\'encyclopédie',"",t); t=re.sub(r'\s*\((?:EN|FR|DE|IT|ES|PL),[^)]*\)','',t); t=t.replace("de l'infobox",'').replace(", coordonnées,",", coordonnées").replace("coordonnées ,","coordonnées")
    t=re.sub(r',?\s*selon l\'infobox(?: [a-zé]+)?','',t)
    t=re.sub(r'\(\s*,\s*','(',t); t=re.sub(r'\s+\)',')',t); t=re.sub(r'\(\s*\)','',t)
    t=re.sub(r'\s+([,.])(?!\d)',r'\1',t); t=re.sub(r'  +',' ',t); t=re.sub(r',\.','.',t); t=re.sub(r'\.\.(?!\.)','.',t); 
    t=re.sub(r'^,\s*','',t); t=t.strip(); t=re.sub(r'\s*;$','.',t)
    return t
def proc(s):
    ch=[]
    def rep(m):
        v=m.group(1)
        if v.startswith(('w:','e:','http')) or re.match(W,v) or len(v)<25: return m.group(0)
        c=clean(v)
        if c!=v: ch.append((v,c))
        return '"'+c+'"'
    return STR.sub(rep,s),ch
tot=0
for f in sys.argv[2:]:
    s=open(f,encoding='utf8').read(); s2,ch=proc(s); tot+=len(ch)
    if sys.argv[1]=='show':
        for a,b in ch[:3]: print('-',a[:220]); print('+',b[:220])
    elif ch: open(f,'w',encoding='utf8').write(s2)
print('changed strings',tot)
