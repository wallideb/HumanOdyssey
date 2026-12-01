/* Définitions courtes des zones visibles du résumé (complètent l'encadré « Sur la carte »).
   Aucune zone n'est tracée dans les scènes de l'Océanie (pas de polygones anciens) : table vide, conservée pour le moteur. */
const IDESC=(()=>{ const D={}; const add=(names,t)=>names.split("|").forEach(n=>D[n]=t);
return D; })();
