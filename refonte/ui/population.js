/* Population mondiale estimée (en millions), commune à l'accueil et au film de l'Antiquité.
   Source : tableau « Before 1950 » de https://en.wikipedia.org/wiki/Estimates_of_historical_world_population (lu le 3 décembre 2026).
   On fait la moyenne des trois séries qui couvrent sans interruption toute la période utilisée (−10 000 à 1400) : PRB (1973–2016),
   HYDE (2010) et McEvedy & Jones (1978). Les séries qui ne commencent qu'à l'an 1 (Nations unies, Maddison, Biraben, Clark, Durand,
   Thomlinson) créeraient un saut artificiel de la moyenne à leur entrée ; Gapminder recopie McEvedy & Jones puis Biraben.
   Entre deux valeurs d'une même série, interpolation géométrique (croissance régulière). */
const POP_SERIES={
 "PRB (1973–2016)":{"-8000":5,"-7000":7,"-6000":14,"-5000":27,"-4000":50,"-3000":100,"-1000":100,"-500":150,"-200":227,"1":300,"500":280,"1000":400,"1100":450,"1200":500,"1300":500,"1400":500},
 "HYDE (2010)":{"-10000":2,"-9000":4,"-8000":5,"-7000":8,"-6000":11,"-5000":18,"-4000":28,"-3000":45,"-2000":72,"-1000":115,"1":188,"100":195,"200":202,"300":205,"400":209,"500":210,"600":213,"700":226,"800":240,"900":269,"1000":295,"1100":353,"1200":393,"1300":392,"1400":390},
 "McEvedy & Jones (1978)":{"-10000":4,"-5000":5,"-4000":7,"-3000":14,"-2000":27,"-1000":50,"-200":150,"1":170,"200":190,"400":190,"500":190,"600":200,"700":210,"800":220,"900":240,"1000":265,"1100":320,"1200":360,"1300":360,"1400":350}
};
const POP_SOURCE="https://en.wikipedia.org/wiki/Estimates_of_historical_world_population";
const POP_PTS=Object.values(POP_SERIES).map(s=>Object.keys(s).map(Number).sort((a,b)=>a-b).map(k=>[k,s[k]]));
/* valeur d'une série pour l'année y (années astronomiques : 1 av. J.-C. = 0), ou null hors de sa plage */
function popSerie(P,y){ if(y<P[0][0]||y>P[P.length-1][0]) return null;
 for(let i=1;i<P.length;i++){ const [a,va]=P[i-1], [b,vb]=P[i]; if(y<=b) return Math.exp(Math.log(va)+(Math.log(vb)-Math.log(va))*(y-a)/(b-a)); }
 return P[P.length-1][1]; }
/* moyenne des séries qui couvrent l'année y (millions) */
function popMoyenne(y){ let n=0, t=0; for(const P of POP_PTS){ const v=popSerie(P,y); if(v!=null){ n++; t+=v; } } return n?t/n:null; }
/* croissance annuelle moyenne autour de y (fenêtre de ±100 ans), en fraction par an */
function popTaux(y){ const a=popMoyenne(y-100), b=popMoyenne(y+100); return a&&b?Math.log(b/a)/200:null; }
/* « ≈ 4 millions », « ≈ 230 millions » : un chiffre significatif sous 10 millions, deux au-delà */
function popTexte(m){ if(m==null) return ""; const r=m<10?Math.round(m):Number(m.toPrecision(2));
 return r>=1000?(r/1000).toLocaleString("fr-FR",{maximumFractionDigits:1})+" milliard"+(r>=2000?"s":""):r.toLocaleString("fr-FR")+" million"+(r>=2?"s":""); }
