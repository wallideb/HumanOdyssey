/* ===== Flèches partagées : arrivées par mer (flotte), invasions terrestres, conflits — avec drapeau de la puissance =====
 ARRIVALS=[[année,puissance,"sea"|"land"|"war",[lon,lat,"départ"(,"up")],[lon,lat],"titre","source"(,durée)],…] */
const arrG=document.createElementNS(NS,"g"); arrG.setAttribute("class","arrg"); focusG.parentNode.insertBefore(arrG,focusG);
/* les étiquettes des flèches sont dessinées au-dessus des noms de la carte (sinon un nom de pays s'imprimait par-dessus le texte) */
const arrTop=document.createElementNS(NS,"g"); arrTop.setAttribute("class","arrg"); arrTop.setAttribute("pointer-events","none"); focusTop.parentNode.insertBefore(arrTop,focusTop);
const ARR_SPAN=8, SWORD="M-7,-7 L7,7 M7,-7 L-7,7 M-8,-3 L-3,-8 M8,-3 L3,-8"; let arrSig=""; const ARRS=typeof ARRIVALS!=="undefined"?ARRIVALS:[];
const SHIP="M-9,2 L9,2 L6,6 L-6,6 Z M-0.6,2 L-0.6,-12 L0.6,-12 L0.6,2 Z M1,-11 Q8,-6 1,-1 Z M-1,-10 Q-7,-6 -1,-2 Z";
function arrSrc(s){ return s.startsWith("w:")?"https://fr.wikipedia.org/w/index.php?search="+encodeURIComponent(s.slice(2)):s.startsWith("e:")?"https://en.wikipedia.org/w/index.php?search="+encodeURIComponent(s.slice(2)):s; }
/* mode Essentiel (choix de l'utilisateur, 3/12/2026) : seules restent les flèches liées à une étape Essentiel
   (événement d'année proche, à 3 ans près, dont le titre partage un mot significatif avec celui de la flèche) */
const arrMots=t=>t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]/g," ").split(/\s+/).filter(w=>w.length>3&&!["dans","pour","avec","sous","depuis","contre","prise","fondation","guerre","prennent","premiere"].includes(w));
let arrEssC=null;
function arrEss(a){ if(!arrEssC){ arrEssC=new Map(); const P=EV.filter(v=>v.kind==="main"&&typeof MAJSET!=="undefined"&&MAJSET.has(v.y+"|"+v.t));
  for(const x of ARRS){ const w=arrMots(x[5]+" "+(x[3][2]||"")); arrEssC.set(x,P.some(v=>Math.abs(v.y-x[0])<=3&&arrMots(v.t).some(m=>w.includes(m)))); } }
 return arrEssC.get(a); }
function drawArrivals(force){
 const on=(!$("#optArr")||opt("optArr"))&&!film&&!(typeof intro!=="undefined"&&intro)&&!(typeof uxTour!=="undefined"&&uxTour), act=on?ARRS.filter(a=>year>=a[0]&&year<a[0]+(a[7]||ARR_SPAN)&&(MODE!=="essentiel"||!MAJSET.size||arrEss(a))):[];
 const sig=act.length?MODE+act.map(a=>a[0]+a[5]).join("|")+"@"+k.toFixed(2)+"@"+Math.round(tx/30)+"@"+Math.round(ty/30)+"@"+(card.hidden?0:1)+"@"+year+"@"+(window.TXTB||[]).length+"@"+(window.INSB||[]).map(q=>Math.round(q.x0)).join(","):""; if(sig===arrSig&&!force) return; arrSig=sig;
 const u=1.9/(k/(typeof UPX==="function"?UPX():1)), f=n=>n.toFixed(1); let h="", ht="", abox=[];
 let vis=null; try{ const w=$("#mapwrap").getBoundingClientRect(), m=arrG.getScreenCTM().inverse(), P=(x,y)=>{ const q=svg.createSVGPoint(); q.x=x; q.y=y; return q.matrixTransform(m); }, A=P(w.left+8,w.top+8), Bq=P(w.right-8,w.bottom-8); vis={x0:A.x,y0:A.y,x1:Bq.x,y1:Bq.y};
  /* le carton d'événement est un obstacle : aucune étiquette de flèche ne se glisse dessous */
  const cr=card.hidden?null:card.getBoundingClientRect(); if(cr&&cr.width){ const C0=P(cr.left-8,cr.top-8), C1=P(cr.right+8,cr.bottom+8); abox.push({x0:C0.x,y0:C0.y,x1:C1.x,y1:C1.y}); } }catch(e){}
 for(const a of act){ const p0=project(a[3][0],a[3][1]), p1=project(a[4][0],a[4][1]), col=colorOf(a[1]), age=year-a[0], op=Math.max(.35,1-age/(a[7]||ARR_SPAN));
  const dx=p1[0]-p0[0], dy=p1[1]-p0[1], L=Math.hypot(dx,dy)||1, bow=L*.12, c=[(p0[0]+p1[0])/2-dy/L*bow,(p0[1]+p1[1])/2+dx/L*bow];
  const ed=Math.hypot(p1[0]-c[0],p1[1]-c[1])||1, hx=(p1[0]-c[0])/ed, hy=(p1[1]-c[1])/ed, hl=12*u, B=[p1[0]-hx*hl,p1[1]-hy*hl], hw=hl*.55;
  h+=`<g opacity="${op.toFixed(2)}"><path class="arrl${a[2]!=="sea"?" land":""}" style="stroke:${col}" d="M${f(p0[0])},${f(p0[1])}Q${f(c[0])},${f(c[1])} ${f(B[0])},${f(B[1])}"/><path style="fill:${col}" d="M${f(p1[0])},${f(p1[1])}L${f(B[0]-hy*hw)},${f(B[1]+hx*hw)}L${f(B[0]+hy*hw)},${f(B[1]-hx*hw)}Z"/>`;
  const fl=flagOfId(a[1],a[0]), sx=p0[0], sy=p0[1];
  if(a[2]==="sea") h+=`<g transform="translate(${f(sx)},${f(sy)}) scale(${(1.25*u).toFixed(3)})"><path class="arrship" style="stroke:${col}" d="${SHIP}"/><path class="arrship" style="stroke:${col}" transform="translate(-11,5) scale(.6)" d="${SHIP}"/><path class="arrship" style="stroke:${col}" transform="translate(10,6) scale(.55)" d="${SHIP}"/>${fl?`<image href="${fl.src}" x="-7" y="-26" width="16" height="11" preserveAspectRatio="none"/>`:""}</g>`;
  else h+=`<g transform="translate(${f(sx)},${f(sy)}) scale(${(1.1*u).toFixed(3)})">${fl?`<image href="${fl.src}" x="-8" y="-6" width="16" height="11" preserveAspectRatio="none"/>`:`<circle r="4" style="fill:${col}"/>`}</g>`;
  if(a[2]==="war") h+=`<g transform="translate(${f(p1[0])},${f(p1[1])}) scale(${(1.15*u).toFixed(3)})"><circle r="10" class="arrwar"/><path class="arrsw" d="${SWORD}"/></g>`;
  // étiquette : première position libre (sous, au-dessus, à droite, à gauche) parmi les textes déjà placés sur la carte
  const up=a[3][3]==="up", t1=`${a[0]} · ${a[5]}`, ut=u*.7 /* texte : 14 px et 12 px à l'écran (il faisait 20 px, presque deux fois les noms de la carte) */, f1=10.5*ut, f2=9*ut, wl=Math.max(t1.length*f1,String(a[3][2]).length*f2)*.57, hh=f1+f2+6*ut;
  const below=sy+(a[2]==="sea"?16:13)*u, above=sy-(a[2]==="sea"?44:20)*u;
  const cand=(up?[[0,above],[0,below]]:[[0,below],[0,above]]).concat([[wl/2+14*u,sy+4*u],[-wl/2-14*u,sy+4*u]]);
  const free=b=>!(window.TXTB||[]).concat(window.INSB||[],abox).some(q=>b.x0<q.x1&&b.x1>q.x0&&b.y0<q.y1&&b.y1>q.y0);
  const dans=b=>!vis||(b.x0>=vis.x0&&b.x1<=vis.x1&&b.y0>=vis.y0&&b.y1<=vis.y1);
  /* départ de la flèche hors de l'écran : pas d'étiquette (elle se retrouvait collée au bord, loin de sa flèche) */
  const depart=!vis||(sx>=vis.x0&&sx<=vis.x1&&sy>=vis.y0&&sy<=vis.y1);
  let pos=null; for(const [ox,oy] of cand){ const b={x0:sx+ox-wl/2,x1:sx+ox+wl/2,y0:oy-f1,y1:oy-f1+hh}; if(free(b)&&dans(b)){ pos=[sx+ox,oy]; abox.push(b); break; } }
  /* aucune position libre et entièrement visible : étiquette ramenée dans la zone visible, sous le point de départ */
  if(!pos&&depart&&vis&&vis.x1-vis.x0>wl+8){ const cx=Math.max(vis.x0+wl/2+2,Math.min(vis.x1-wl/2-2,sx)), cy=Math.max(vis.y0+f1+2,Math.min(vis.y1-hh,below)), b={x0:cx-wl/2,x1:cx+wl/2,y0:cy-f1,y1:cy-f1+hh}; if(free(b)){ pos=[cx,cy]; abox.push(b); } }
  /* dernier recours : plutôt que de supprimer l'étiquette, on accepte de croiser un nom de la carte (jamais le carton ni une autre flèche) */
  if(!pos&&depart&&card.hidden){ /* pas pendant un carton : il dit déjà la même chose, et la plaque couvrirait le territoire mis en avant */ const libre2=b=>!abox.some(q=>b.x0<q.x1&&b.x1>q.x0&&b.y0<q.y1&&b.y1>q.y0); for(const [ox,oy] of cand){ const b={x0:sx+ox-wl/2,x1:sx+ox+wl/2,y0:oy-f1,y1:oy-f1+hh}; if(libre2(b)&&dans(b)){ pos=[sx+ox,oy]; abox.push(b); ht+=`<rect class="arrpl" opacity="${(op*.92).toFixed(2)}" x="${f(b.x0-3*ut)}" y="${f(b.y0-1.5*ut)}" width="${f(wl+6*ut)}" height="${f(hh+1*ut)}" rx="${f(3*ut)}"/>`; break; } } }
  if(pos){ ht+=`<text class="arrt" opacity="${op.toFixed(2)}" x="${f(pos[0])}" y="${f(pos[1])}" style="font-size:${f1.toFixed(2)}px;stroke-width:${(3.2*ut).toFixed(2)}px">${t1}</text>`;
   ht+=`<text class="arrt sub" opacity="${op.toFixed(2)}" x="${f(pos[0])}" y="${f(pos[1]+12*ut)}" style="font-size:${f2.toFixed(2)}px;stroke-width:${(3*ut).toFixed(2)}px">${a[3][2]}</text>`; }
  else h+=`<title>${t1} — ${a[3][2]}</title>`;
  h+=`</g>`; }
 arrG.innerHTML=h; arrTop.innerHTML=ht; }
setInterval(()=>drawArrivals(false),300);
(()=>{ const lp=document.querySelector(".layerpop"); if(!lp||$("#optArr")) return; const l=document.createElement("label"); l.innerHTML=`<input type="checkbox" id="optArr" checked> ${typeof CFG!=="undefined"&&CFG.arrLabel||"Flèches : arrivées, invasions, conflits"}`; lp.appendChild(l); $("#optArr").onchange=()=>drawArrivals(true); })();
