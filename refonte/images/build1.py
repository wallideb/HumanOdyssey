import json,re,sys
sys.dont_write_bytecode=True
d=json.load(open('majeurs.json'))
reqs=set(e['s'] for v in d.values() for e in v)
out={}
for i,p in enumerate("wwееее"[0:0] or "wweeee"):
    ns={}; exec(open(f'raw/b{i+1}.py',encoding='utf8').read(),ns)
    for k,v in ns['pi'].items(): out[p+':'+k]=v
    for f,t in ns['red'].items():
        if t in ns['pi']: out[p+':'+f]=ns['pi'][t]
res={k:v for k,v in out.items() if k in reqs}
print(len(reqs),len(res),'extra',[k for k in out if k not in reqs][:20])
print('unmatched reqs w/o image',len(reqs-set(res)))
json.dump(res,open('pageimages.json','w'),ensure_ascii=False,indent=0)
