#!/bin/bash
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
# Audit UX complet : six cartes × (bureau, téléphone), puis accueil, film et globe. Usage : tools/ux_tout.sh [dossier]   (3 parcours en parallèle)
cd $ROOT; D=${1:-refonte/audit}; rm -rf $D; mkdir -p $D
L="cartes/afrique.html cartes/asie.html cartes/europe.html cartes/amerique-du-nord.html cartes/amerique-du-sud.html cartes/oceanie.html index.html films/antiquite.html monde/index.html"
for v in bureau tel; do for p in $L; do echo "$p $v"; done; done | xargs -P 3 -L 1 sh -c 'timeout 900 node tools/ux_audit.js $0 $1 '$D' > '$D'/$(echo $0 | sed "s#monde/index#monde#; s#.*/##; s#[.]html##")-$1.log 2>&1'
for f in $D/*.log; do tail -1 $f; done
