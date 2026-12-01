import re,sys
FR='''
/* cadrage mobile : la scène (flèches + lieux) est centrée dans la partie visible au-dessus du panneau */
function introTarget(S){
 if(innerWidth>820) return null; const P=[];
 S.ar.forEach(a=>a[1].forEach(q=>P.push(project(q[0],q[1])))); (S.pins||[]).forEach(p=>P.push(project(p[1],p[2])));
 const ok=P.filter(p=>p[0]>-50&&p[0]<GEO.W+50&&p[1]>-50&&p[1]<GEO.H+50); if(!ok.length) return {nk:1,ntx:0,nty:0};
 const xs=ok.map(p=>p[0]), ys=ok.map(p=>p[1]); let x0=Math.max(0,Math.min(...xs)), x1=Math.min(GEO.W,Math.max(...xs)), y0=Math.max(0,Math.min(...ys)), y1=Math.min(GEO.H,Math.max(...ys));
 const box=svg.parentNode.getBoundingClientRect(), s0=Math.min(box.width/GEO.W,box.height/GEO.H), ox=(box.width-GEO.W*s0)/2, oy=(box.height-GEO.H*s0)/2;
 let hv=box.height*.5; try{ const pr=panel.getBoundingClientRect(); if(pr.top>box.top+100&&pr.top<box.bottom) hv=pr.top-box.top; }catch(e){}
 const bw=Math.max(GEO.W*.25,x1-x0), bh=Math.max(GEO.H*.18,y1-y0), nk=Math.max(1,Math.min(3,box.width/(bw*1.3*s0),hv/(bh*1.35*s0)));
 const vx=(box.width/2-ox)/s0, vy=(hv/2-oy)/s0; return {nk,ntx:vx-nk*(x0+x1)/2,nty:vy-nk*(y0+y1)/2}; }
function introCam(T){ if(!T) return; const k0=k,x0=tx,y0=ty,t0=performance.now(); cancelAnimationFrame(intro&&intro.craf);
 if(reduced){ k=T.nk;tx=T.ntx;ty=T.nty;applyT();return; }
 const st=t=>{ const u=Math.min(1,(t-t0)/900), e=u<.5?4*u*u*u:1-((-2*u+2)**3)/2; k=k0+(T.nk-k0)*e; tx=x0+(T.ntx-x0)*e; ty=y0+(T.nty-y0)*e; applyT(); if(u<1&&intro) intro.craf=requestAnimationFrame(st); };
 if(intro) intro.craf=requestAnimationFrame(st); }
'''
for p in sys.argv[1:]:
    s=open(p).read()
    if 'introTarget' in s: print(p,'déjà'); continue
    s=s.replace(' const sk=1; let h="";',' const sk=1, iu=Math.max(1,typeof UPX==="function"?UPX():1)/((intro&&intro.k)||1); let h="";',1)
    s=s.replace('style="stroke:${A[1]};${A[2]?','style="stroke:${A[1]};stroke-width:${(3.2*iu).toFixed(2)}px;${A[2]?',1)
    s=s.replace('const w=n.length*5.6; let pos=[x+8,y+4,"start"]; if(hit({x0:x+8,x1:x+8+w,y0:y-6,y1:y+5})) pos=[x-8,y+4,"end"]; boxes.push(pos[2]==="start"?{x0:x+8,x1:x+8+w,y0:y-6,y1:y+5}:{x0:x-8-w,x1:x-8,y0:y-6,y1:y+5});',
      'const w=n.length*5.6*iu, o=8*iu; let pos=[x+o,y+4*iu,"start"]; if(hit({x0:x+o,x1:x+o+w,y0:y-6*iu,y1:y+5*iu})) pos=[x-o,y+4*iu,"end"]; boxes.push(pos[2]==="start"?{x0:x+o,x1:x+o+w,y0:y-6*iu,y1:y+5*iu}:{x0:x-o-w,x1:x-o,y0:y-6*iu,y1:y+5*iu});',1)
    s=s.replace('boxes.push({x0:x-5,x1:x+5,y0:y-5,y1:y+5});','boxes.push({x0:x-5*iu,x1:x+5*iu,y0:y-5*iu,y1:y+5*iu});',1)
    s=s.replace('<circle class="ipin" cx="${x}" cy="${y}" r="4"/><text class="ipn" x="${pos[0]}" y="${pos[1]}" style="text-anchor:${pos[2]}">',
      '<circle class="ipin" cx="${x}" cy="${y}" r="${4*iu}" style="stroke-width:${1.4*iu}px"/><text class="ipn" x="${pos[0]}" y="${pos[1]}" style="text-anchor:${pos[2]};font-size:${11*iu}px;stroke-width:${3*iu}px">',1)
    s=re.sub(r'const fs=S\.hl\.includes\(f\.n\)\?12\.5:10\.5,','const fs=(S.hl.includes(f.n)?12.5:10.5)*iu,',s,1)
    s=s.replace('for(const dy of [0,14,-14,28])','for(const dy of [0,14*iu,-14*iu,28*iu])',1)
    s=s.replace(' if(!keep) drawIntroMap(SCENES[i],prev); introCard();',' const T=keep?null:introTarget(SCENES[i]); intro.k=T?T.nk:(intro.k||1); if(!keep) drawIntroMap(SCENES[i],prev); introCard(); introCam(T);',1)
    s=s.replace('function introEnd(){\n if(!intro) return; cancelAnimationFrame(intro.raf);','function introEnd(){\n if(!intro) return; cancelAnimationFrame(intro.raf); cancelAnimationFrame(intro.craf); if(k!==1){ k=1;tx=0;ty=0;applyT(); }',1)
    s=s.replace('function introGo(i,keep){',FR+'function introGo(i,keep){',1)
    n=sum(x in s for x in ['iu=Math.max','stroke-width:${(3.2*iu)','const w=n.length*5.6*iu','r="${4*iu}"','introCam(T)','cancelAnimationFrame(intro.craf); if(k!==1)'])
    open(p,'w').write(s); print(p,n,'/6')
