#!/usr/bin/env python3
"""Exporte tous les faits des six cartes (un fait par ligne, avec dates et sources) en CSV UTF-8.
Entrée : export/raw_<carte>.json (données extraites des pages construites), ères (data/eras_*.json) et visites (tours_*.json)."""
import json, csv, re, glob, os
from urllib.parse import quote
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MAPS=[('asie','Asie','asie'),('afrique','Afrique','src'),('amsud','Amérique du Sud','amsud'),('oceanie','Océanie','oceanie'),('amnord','Amérique du Nord','amnord'),('europe','Europe','europe')]
TOURS={'asie':'tours_asie.json','afrique':'tours_af.json','amsud':'tours_amsud.json','amnord':'tours_amnord.json','europe':'tours_europe.json'}
WK=lambda lang,t:f"https://{lang}.wikipedia.org/wiki/"+quote(t.strip().replace(' ','_'),safe="()_,'’-.:%")
def url(s,refs):
    if s is None: return []
    if isinstance(s,(list,tuple)):
        if len(s)==2 and all(isinstance(x,str) for x in s) and any(x.startswith('http') for x in s):
            u=[x for x in s if x.startswith('http')][0]; l=[x for x in s if not x.startswith('http')][0]; return [f"{l} <{u}>"]
        out=[]
        for x in s: out+=url(x,refs)
        return out
    if not isinstance(s,str) or not s.strip(): return []
    if s in refs: return url(refs[s],refs)
    if s.startswith('http'): return [s]
    m=re.match(r'^([a-z]{1,3}):(.+)$',s)
    if m:
        p,t=m.groups(); lang={'w':'fr','e':'en'}.get(p,p); return [f"Wikipédia {lang.upper()} : {t} <{WK(lang,t)}>"]
    return [f"Wikipédia FR : {s} <{WK('fr',s)}>"]
SRCHINT=lambda t:f"(pas de source dédiée ; recherche Wikipédia : <https://fr.wikipedia.org/w/index.php?search={quote(t)}>)"
FLD={'n':'Nom','d':'Période','cap':'Capitale / centres','agr':'Agriculture','eco':'Économie','ric':'Ressources et richesse','rel':'Religion','lng':'Langues','soc':'Société et pouvoir','ori':'Origine','chu':'Fin / chute','col':'Relations, guerres et influences','aut':'Autonomie / peuple autochtone'}
MODF=['Nom','Indépendance (AAAA.MM)','Tutelle avant indépendance','Capitale','Langues officielles','Religions','Économie','Trajectoire','Statut','Note sur la tutelle']
rows=[]
def add(carte,cat,ident,titre,y1,y2,per,txt,lon,lat,src):
    rows.append([carte,cat,ident,titre,'' if y1 in (None,'') else y1,'' if y2 in (None,0,'') else y2,per or '',(txt or '').strip(),'' if lon in (None,'') else lon,'' if lat in (None,'') else lat,' | '.join(dict.fromkeys(src)) if src else ''])
for key,carte,folder in MAPS:
    d=json.load(open(f'export/raw_{key}.json')); refs=d.get('REFS') or {}
    # événements de la frise
    EVX=d.get('EVX')
    for i,e in enumerate(d.get('EVENTS',[])):
        if EVX:
            x=EVX[i] if i<len(EVX) else []
            src=url(e[4],refs) if len(e)>4 and e[4] else [SRCHINT(e[1])]
            add(carte,'Événement (frise)',e[3],e[1],e[0],x[3] if len(x)>3 else '',x[0] if x else '',e[2],x[1] if len(x)>1 else '',x[2] if len(x)>2 else '',src)
        else:
            add(carte,'Événement (frise)',e[3],e[1],e[0],e[8] if len(e)>8 else '',e[5] if len(e)>5 else '',e[2],e[6] if len(e)>6 else '',e[7] if len(e)>7 else '',url(e[4],refs) if len(e)>4 and e[4] else [SRCHINT(e[1])])
    # fiches des États, peuples et puissances
    for grp,cat in [('ENT','Fiche État / peuple'),('POWERS','Fiche puissance extérieure')]:
        for k,e in (d.get(grp) or {}).items():
            src=url(e.get('src'),refs) or [SRCHINT(e.get('n',k))]
            per=e.get('d','')
            for f,lab in FLD.items():
                v=e.get(f)
                if f=='d' or not v or not isinstance(v,str): continue
                add(carte,cat,k,f"{e.get('n',k)} — {lab}",'','',per,v,'','',src)
            for c in e.get('ctrl') or []:
                add(carte,cat,k,f"{e.get('n',k)} — domination extérieure",c[0],c[1],per,f"Sous domination / contrôle de « {c[2]} »",'','',src)
    # pays actuels et leur histoire détaillée
    DET=d.get('DETAIL') or {}
    for k,m in (d.get('MOD') or {}).items():
        det=DET.get(k,{}); src=url(det.get('src'),refs) or (url('w:'+det['w'],refs) if det.get('w') else []) or [SRCHINT(m[0] if m else k)]
        for i,v in enumerate(m):
            if i==0 or v in (None,'',0) : continue
            add(carte,'Pays actuel',k,f"{m[0]} — {MODF[i] if i<len(MODF) else 'champ '+str(i)}",m[1] if i==1 else '','','',str(v),'','',src)
        for ev in det.get('ev',[]):
            s2=url(ev[8],refs) if len(ev)>8 and ev[8] else src
            add(carte,'Histoire du pays actuel',k,ev[3],ev[0],ev[1],ev[2],ev[4],ev[5] if len(ev)>5 else '',ev[6] if len(ev)>6 else '',s2)
    # repères globaux
    G=d.get('GLOBAL') or []; GS=d.get('GSRC') or []
    for i,g in enumerate(G):
        add(carte,'Repère global',g[4] if len(g)>4 else '',g[2],g[0],g[1],'',g[3],'','',url(GS[i],refs) if i<len(GS) and GS[i] else [SRCHINT(g[2])])
    # flèches (mouvements)
    for a in d.get('ARRIVALS') or []:
        fr=a[3] if len(a)>3 else []; to=a[4] if len(a)>4 else []
        add(carte,'Flèche (mouvement)',a[1],a[5] if len(a)>5 else '',a[0],'',a[2],f"Départ : {fr[2] if len(fr)>2 else ''} ({fr[0] if fr else ''}, {fr[1] if len(fr)>1 else ''}) → arrivée ({to[0] if to else ''}, {to[1] if len(to)>1 else ''})",to[0] if to else '',to[1] if len(to)>1 else '',url(a[6],refs) if len(a)>6 and a[6] else [SRCHINT(a[5] if len(a)>5 else '')])
    # lieux
    PN=d.get('PNOW') or {}
    for p in d.get('PLACES') or []:
        note=PN.get(p[0],'')
        add(carte,'Lieu',p[6] if len(p)>6 else '',p[0],p[4] if len(p)>4 else '',p[5] if len(p)>5 else '',f"rôles {p[3]}" if len(p)>3 else '',note,p[1],p[2],[SRCHINT(p[0])])
    # résumé avant l'an 1000
    NOTES=d.get('INOTES') or []
    for i,s in enumerate(d.get('SCENES') or []):
        src=url(s.get('src'),refs) or [SRCHINT(s.get('t',''))]
        add(carte,'Résumé avant l\'an 1000 (scène)',f"scène {i+1}",s.get('t'),'','',s.get('d'),s.get('x'),'','',src)
        for n in (NOTES[i] if i<len(NOTES) else []) or []:
            if isinstance(n,list) and len(n)>=2: add(carte,'Résumé avant l\'an 1000 (repère)',f"scène {i+1}",n[0],'','',s.get('d'),n[1],'','',src)
    # glossaire
    for g in d.get('GLX') or []:
        names=g[0] if isinstance(g[0],list) else [g[0]]
        add(carte,'Glossaire (terme / lieu)',names[0],', '.join(names),'','',('aujourd\'hui : '+g[4]) if len(g)>4 and isinstance(g[4],str) else '',g[3] if len(g)>3 else '',g[1] if len(g)>1 and g[1] else '',g[2] if len(g)>2 and g[2] else '',(url([x for x in g[3:] if isinstance(x,list)],refs) or [SRCHINT(names[0])]))
    for g in d.get('GLP') or []:
        names=g[0] if isinstance(g[0],list) else [g[0]]
        add(carte,'Glossaire (personne)',names[0],', '.join(names),'','',g[1] if len(g)>1 else '',g[2] if len(g)>2 else '','','',(url([x for x in g[3:] if isinstance(x,list)],refs) or [SRCHINT(names[0])]))
    # ères
    for f in sorted(glob.glob(f'{folder}/data/eras_*.json')+glob.glob(f'{folder}/eras_*.json')):
        for t,v in json.load(open(f)).items():
            add(carte,'Ère (texte d\'introduction)',t,t,'','','',v.get('t') if isinstance(v,dict) else v,'','',url(v.get('refs'),refs) if isinstance(v,dict) else [])
    # visites guidées
    if key in TOURS and os.path.exists(TOURS[key]):
        for tour in json.load(open(TOURS[key])):
            for st in tour.get('steps',[]):
                add(carte,f"Visite guidée : {tour.get('title','')}",tour.get('id',''),st.get('place',''),st.get('y',''),'','',' '.join(x for x in [st.get('t',''),st.get('x','')] if x),st.get('lon',''),st.get('lat',''),url(st.get('src'),refs) or [SRCHINT(st.get('t',''))])
    # sources générales de la carte
    for s in d.get('GENSRC') or []:
        add(carte,'Source générale de la carte','','','','','','',  '','',url(s,refs))
H=['Carte','Catégorie','Identifiant (entité / pays / région)','Titre','Année début','Année fin','Période / type / date en texte','Fait (texte affiché)','Longitude','Latitude','Sources (titre <URL>)']
with open('export/Atlas-faits-et-sources.csv','w',newline='',encoding='utf-8-sig') as fh:
    w=csv.writer(fh,delimiter=';'); w.writerow(H); w.writerows(rows)
from collections import Counter
print(len(rows)); print(Counter((r[0],r[1]) for r in rows).most_common(80))
nos=sum(1 for r in rows if r[10].startswith('(pas de source'))
print('sans source dédiée',nos)
