/* ---------- « Deux mondes » : regard autochtone ----------
   Deux frises qui se rejoignent : en haut les nations autochtones, en bas les empires et États.
   Entre les deux, la part de la surface de la carte sous contrôle autochtone (calculée d'après les tracés de la carte, donc approximative).
   Les « coutures » sont les événements qui mettent en présence les deux mondes (traités, cessions, guerres, alliances).
   Sur la carte : compteur, et mise en évidence des territoires qui passent sous un autre contrôle quand l'année avance. */
(function(){
 if(!Object.values(ENT).some(e=>e.aut)) return;
 /* libellés : constante facultative des données TWCFG={a:"…",b:"…",…} */
 const TW=Object.assign({a:"Nations autochtones",b:"Empires et États",bouton:"Deux mondes",titre:"Regard autochtone : nations autochtones et États sur deux frises qui se rejoignent",aria:"Frise des deux mondes : nations autochtones et États",compteur:"Terres sous contrôle autochtone en",unite:"de terres autochtones",note:"Part de la surface de la carte, d'après ses tracés (approximatif). Le reste : empires, colonies et États.",perte:"terres autochtones qui changent de contrôle",rencontre:"rencontre des deux mondes",autre:"autre contrôle",radio:"Peuples autochtones (terres non cédées)"},(()=>{ const c=typeof TWCFG!=="undefined"&&TWCFG?TWCFG:{}; if(!c.a||c.a==="Nations autochtones") return c;
  /* autre vocabulaire (ex. « Pouvoirs africains ») : les libellés non fournis sont dérivés de a et b, sans le mot « autochtone » */
  const min=t=>t[0].toLowerCase()+t.slice(1), la=min(c.a), lb=min(c.b||"empires et États");   /* minuscule en tête seulement : « peuples d'Océanie » */
  return Object.assign({titre:`${c.a} et ${lb} sur deux frises qui se rejoignent`,aria:`Frise des deux mondes : ${la} et ${lb}`,compteur:`Part de la carte tenue par les ${la} en`,unite:`: ${la}`,note:"Part de la surface de la carte, d'après ses tracés (approximatif).",perte:"territoires qui changent de contrôle",radio:`${c.a} (territoires sous leur contrôle)`},c); })());
 { const l=$("#fmautl"); if(l){ l.hidden=false; $("#fmautt").textContent=TW.radio; } }
 /* TWCFG.M : les pays actuels (« M:pays », absents de ENT) comptent du côté « a » (ex. Afrique : États indépendants = pouvoirs africains) */
 const isAutId=id=>!!(id&&((ENT[id]&&ENT[id].aut)||(TW.M&&id.startsWith("M:")&&MOD[id.slice(2)])));
 const isAut=r=>!!(r&&r.ref&&!r.by&&isAutId(r.ref));
 const SER=[]; for(let y=Y0;y<=Y1;y+=3){ const key=snapFor(y); let a=0,t=0; for(const f of GEO.snaps[key]){ const r=resolve(f,key,y); t+=f.a; if(isAut(r)) a+=f.a; } SER.push([y,t?a/t:0]); }
 if(SER[SER.length-1][0]!==Y1) SER.push([Y1,SER[SER.length-1][1]]);
 const shareAt=y=>{ let s=SER[0][1]; for(const q of SER){ if(q[0]>y) break; s=q[1]; } return s; };
 /* TWX (facultatif, données) : ["année|titre exact", …] — événements de rencontre que le cadrage seul ne révèle pas (voie « x ») */
 const TWXS=new Set(typeof TWX!=="undefined"&&Array.isArray(TWX)?TWX:[]);
 const laneOf=v=>{ if(TWXS.has(v.y+"|"+v.t)) return "x"; const ids=[v.ref,...(v.fx||[])].filter(Boolean); const a=ids.some(isAutId), b=ids.some(id=>!isAutId(id)); return a&&b?"x":a?"a":"b"; };
 const st=document.createElement("style"); st.textContent=`
 .tw{position:relative;height:58px;margin:2px 0 0;display:none}
 body.twon .tw{display:block} body.twon #ticks{display:none}
 .tw svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
 .tw .lab{position:absolute;font:600 10px var(--f-mono,monospace);letter-spacing:.06em;text-transform:uppercase;pointer-events:none;white-space:nowrap}
 .tw .la{left:4px;top:2px;color:#6b4423} .tw .lb{left:4px;bottom:2px;color:#3d5266}
 .tw .lab{background:rgba(255,253,248,.8);padding:0 4px;border-radius:3px}
 .tw button{position:absolute;padding:0;border:0;cursor:pointer;transform:translate(-50%,-50%);background:none}
 .tw button i{display:block;border-radius:50%;width:8px;height:8px;border:1.5px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.25)}
 .tw button.a i{background:#8a5a2b} .tw button.b i{background:#4d6377}
 .tw button.x i{width:9px;height:9px;border-radius:2px;transform:rotate(45deg);background:#b23a2e;border:1.5px solid #fff}
 .tw button:hover i{transform:scale(1.35)}
 .tw .cur{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;background:var(--ink,#1b2124);pointer-events:none}
 .twc{position:absolute;left:16px;bottom:16px;z-index:5;display:none;background:rgba(255,253,248,.93);border:1px solid rgba(0,0,0,.12);border-radius:10px;padding:8px 12px;max-width:290px;box-shadow:0 2px 10px rgba(0,0,0,.08)}
 body.twon .twc{display:block} body.twon .uxchg{display:none!important}
 .twc em{display:none;font-style:normal;font-size:12px} .twc b{font:600 28px/1 var(--f-serif,Georgia,serif);color:#6b4423} .twc span{font-size:12.5px;color:var(--ink,#222)} .twc small{display:block;font-size:11px;color:var(--muted,#666);margin-top:3px}
 .twc .bar{height:7px;border-radius:4px;background:#4d6377;opacity:.85;margin:6px 0 2px;overflow:hidden} .twc .bar i{display:block;height:100%;background:#8a5a2b}
 .twloss{fill:none;stroke:#b23a2e;stroke-width:3;vector-effect:non-scaling-stroke;stroke-linejoin:round;animation:twp 1.4s ease-in-out 3}
 @keyframes twp{50%{stroke-opacity:.25}}
 .twt{position:absolute;left:16px;bottom:118px;z-index:6;max-width:300px;background:#fffdf8;border-left:4px solid #b23a2e;border-radius:6px;padding:8px 11px;box-shadow:0 3px 14px rgba(0,0,0,.15);font-size:13px;display:none}
 .twt.on{display:block;animation:twin .35s ease-out} @keyframes twin{from{opacity:0;transform:translateY(-6px)}}
 .twt .ey{font:600 10px var(--f-mono,monospace);letter-spacing:.08em;color:#b23a2e;text-transform:uppercase}
 .twb.on{background:#6b4423;color:#fff;border-color:#6b4423}
 @media (max-width:760px){ .tw{height:50px} .tw button i{width:6px;height:6px} .tw button.x i{width:6px;height:6px} .twc small,.twc span,.twc br{display:none} .twc em{display:inline} .twc .bar{margin:4px 0 0;height:5px} .twc{bottom:64px;padding:5px 9px;left:8px;padding:6px 9px;max-width:62vw} .twc b{font-size:17px} .twt{bottom:136px;left:8px;max-width:78vw} }
 @media (prefers-reduced-motion:reduce){ .twloss,.twt.on{animation:none} }`;
 document.head.appendChild(st);
 // frise double
 const tw=document.createElement("div"); tw.className="tw"; tw.setAttribute("role","group"); tw.setAttribute("aria-label",TW.aria);
 const H=100, B=y=>4+92*shareAt(y);
 let top=`M0 4`, bot=``; const pts=SER.map(([y,s])=>[pct(y)*10,4+92*s]);
 top+=pts.map(([x,b])=>`L${x.toFixed(1)} ${b.toFixed(1)}`).join("")+`L1000 4Z`;
 bot=`M0 96`+pts.map(([x,b])=>`L${x.toFixed(1)} ${b.toFixed(1)}`).join("")+`L1000 96Z`;
 const line=`M`+pts.map(([x,b])=>`${x.toFixed(1)} ${b.toFixed(1)}`).join("L");
 let h=`<svg viewBox="0 0 1000 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${top}" fill="#b98a5a" opacity=".42"/><path d="${bot}" fill="#6f8698" opacity=".38"/><path d="${line}" fill="none" stroke="#5a3b1f" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg><div class="lab la">${TW.a}</div><div class="lab lb">${TW.b}</div>`;
 const evs=EV.map((v,i)=>({v,i,l:laneOf(v)}));
 for(const {v,i,l} of evs){ const x=pct(v.y), yb=B(v.y)/H*100;
  const yy=l==="x"?Math.max(8,Math.min(92,yb)):l==="a"?Math.max(14,Math.min(yb-16,40)):Math.min(86,Math.max(yb+16,60));
  h+=`<button class="${l}" data-i="${i}" style="left:${x}%;top:${yy}%" title="${v.y} · ${v.t}${l==="x"?" — "+TW.rencontre:""}" aria-label="${v.y} : ${v.t}"><i></i></button>`; }
 h+=`<div class="cur" id="twcur"></div>`;
 tw.innerHTML=h; $("#ticks").before(tw);
 tw.querySelectorAll("button").forEach(b=>b.onclick=()=>{ const v=EV[+b.dataset.i]; stop(); setYear(v.y); showEvent(v,false); });
 // compteur
 const twc=document.createElement("div"); twc.className="twc"; twc.setAttribute("aria-live","polite"); svg.parentElement.appendChild(twc);
 const twt=document.createElement("div"); twt.className="twt"; svg.parentElement.appendChild(twt);
 const lossG=document.createElementNS(NS,"g"); lossG.id="twloss"; world.appendChild(lossG);
 let on=false, prevKey=null, prevAut=null, tT=null, lT=null;
 const nm=f=>{ const l=lblOf(f.n,year); if(l) return l; const k2=f.n.replace(/^u:/,""); return (MOD[k2]&&MOD[k2][0])||k2; };
 function counter(){ const s=shareAt(year), p=Math.round(s*100);
  twc.innerHTML=`<span>${TW.compteur} ${year}</span><br><b>${p} %</b><em> ${TW.unite}</em><div class="bar"><i style="width:${p}%"></i></div><small>${TW.note}${(TW.notes||[]).filter(n=>year>=n[0]&&year<=n[1]).map(n=>" "+n[2]).join("")}</small>`; /* TWCFG.notes=[[début,fin,"texte"]] : précisions datées */
  $("#twcur").style.left=pct(year)+"%"; }
 function losses(){ const key=cur.key; const now=new Map(); for(const o of cur.feats){ const r=resolve(o.f,key,year); now.set(o,r); }
  if(prevKey===key&&prevAut){ const lost=[]; for(const [o,r] of now){ const was=prevAut.get(o); if(was&&isAut(was)&&!isAut(r)&&year>prevYearTW) lost.push([o,r]); }
   if(lost.length){ lossG.innerHTML=""; const by=new Map();
    for(const [o,r] of lost){ const p=document.createElementNS(NS,"path"); p.setAttribute("d",o.p.getAttribute("d")); p.setAttribute("class","twloss"); lossG.appendChild(p);
     const who=r&&(r.by||r.ref)?nameOf(r.by||r.ref):TW.autre; if(!by.has(who)) by.set(who,[]); by.get(who).push(nm(o.f)); }
    twt.innerHTML=`<div class="ey">${year} · ${TW.perte}</div>`+[...by].map(([w,L])=>`<div>→ <b>${w}</b> : ${L.slice(0,6).join(", ")}${L.length>6?" +"+(L.length-6):""}</div>`).join("");
    twt.classList.remove("on"); void twt.offsetWidth; twt.classList.add("on");
    clearTimeout(tT); tT=setTimeout(()=>twt.classList.remove("on"),playing?4200:7000); clearTimeout(lT); lT=setTimeout(()=>lossG.innerHTML="",4800); } }
  prevKey=key; prevAut=new Map([...now].map(([o,r])=>[o,r])); prevYearTW=year; }
 let prevYearTW=Y0;
 let twM=null; const twMode=()=>{ if(twM===MODE) return; twM=MODE; tw.querySelectorAll("button").forEach(b=>b.style.display=isMajor(EV[+b.dataset.i])?"":"none"); };
 const _d2=drawOverlays; drawOverlays=function(){ const r=_d2.apply(this,arguments); twMode(); if(on){ counter(); losses(); } return r; }; twMode();
 function setOn(v){ on=v; document.body.classList.toggle("twon",on); btn.classList.toggle("on",on); btn.setAttribute("aria-pressed",on);
  const target=on?"aut":"pol", rb=document.querySelector(`input[name="fillmode"][value="${target}"]`);
  if(rb&&!rb.checked){ rb.checked=true; rb.dispatchEvent(new Event("change",{bubbles:true})); if(rb.onchange) rb.onchange(); }
  prevKey=null; prevAut=null; lossG.innerHTML=""; twt.classList.remove("on"); if(on&&typeof CHG!=="undefined"){ CHG.hidden=true; if(typeof chgG!=="undefined") chgG.innerHTML=""; } if(on){ prevYearTW=year; counter(); losses(); } }
 const btn=document.createElement("button"); btn.className="btn twb"; btn.id="twb"; btn.innerHTML=`<span class="ico">⇅</span><span class="lbl"> ${TW.bouton}</span>`; btn.title=TW.titre;
 btn.setAttribute("aria-pressed","false"); btn.onclick=()=>setOn(!on);
 const bar=document.querySelector(".uxbtns"); if(bar) bar.prepend(btn); else svg.parentElement.appendChild(btn);
 document.querySelectorAll('input[name="fillmode"]').forEach(rb=>rb.addEventListener("change",()=>{ const want=rb.checked&&rb.value==="aut"; if(rb.checked&&want!==on) setOn(want); }));
})();
