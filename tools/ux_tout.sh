#!/bin/bash
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
# Audit UX complet : six cartes × (bureau, téléphone), puis accueil et film. Usage : tools/ux_tout.sh [dossier]   (3 parcours en parallèle)
cd $ROOT; D=${1:-refonte/audit}; rm -rf $D; mkdir -p $D
L="cartes/afrique.html cartes/asie.html cartes/europe.html cartes/amerique-du-nord.html cartes/amerique-du-sud.html cartes/oceanie.html index.html films/antiquite.html"
for v in bureau tel; do for p in $L; do echo "$p $v"; done; done | xargs -P 3 -L 1 sh -c 'timeout 900 node tools/ux_audit.js $0 $1 '$D' > '$D'/$(basename $0 .html)-$1.log 2>&1'
for f in $D/*.log; do tail -1 $f; done
