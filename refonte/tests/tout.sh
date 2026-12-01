#!/bin/bash
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
# Batterie complète des tests des cartes (moteur M1 + habillage M2), données vivantes. Usage : refonte/tests/tout.sh [rapide]   → journal refonte/work/tests.log, résumé en sortie.
# « rapide » : tests fonctionnels seuls. Sinon : + lecture complète « Continuer » (six cartes et variantes) + tools/sample.js (six cartes ; Amérique du Nord : 15 à 25 min).
cd $ROOT; L=refonte/work/tests.log; : > $L; W=refonte/vivant
refonte/tests/construire.sh >> $L 2>&1 || { echo "construction en échec (voir $L)"; exit 1; }
run(){ echo "### $*" >> $L; timeout ${T:-900} "$@" >> $L 2>&1; local r=$?; echo "[$([ $r = 0 ] && echo OK || echo ÉCHEC)] $*" | sed "s#refonte/##g" ; }
for c in asie afrique amsud amnord europe oceanie; do run node refonte/tests/fonctions.js $W/fx/$c.html --fx --bref; run node refonte/tests/fonctions.js $W/$c.html --bref; done
[ "$1" = rapide ] && exit 0
# pauses : la lecture doit s'arrêter sur tous les événements majeurs (oracle : x_major.js), dans l'ordre, une seule fois (20 à 30 min)
T=3000 run node refonte/tests/pauses.js
for c in oceanie amsud afrique asie europe amnord; do T=1500 run node refonte/tests/continuer.js $W/$c.html --limite=1200; done
T=900 run node refonte/tests/continuer.js $W/fx/oceanie.html --mode=essentiel
T=900 run node refonte/tests/continuer.js $W/fx/asie.html --mode=essentiel --mobile
T=1500 run node refonte/tests/continuer.js $W/amsud.html --mobile --limite=1200
T=1500 run node refonte/tests/continuer.js $W/afrique.html --fiche --limite=1200
T=1500 run node refonte/tests/continuer.js $W/oceanie.html --auto --fiche --limite=1200
T=900 run node refonte/tests/continuer.js $W/asie.html --film=auto
T=900 run node refonte/tests/continuer.js $W/amnord.html --film=auto
for c in oceanie amsud afrique asie europe; do echo "### sample $c" >> $L; (timeout 1500 node tools/sample.js $ROOT/$W/$c.html intro-vu 2>&1 | tail -3) > $W/sample-$c.log; cat $W/sample-$c.log >> $L; echo "[sample $c] $(tr '\n' ' ' < $W/sample-$c.log | cut -c1-230)"; done
echo "### sample amnord" >> $L; (timeout 2400 node tools/sample.js $ROOT/$W/amnord.html intro-vu 2>&1 | tail -3) > $W/sample-amnord.log; cat $W/sample-amnord.log >> $L; echo "[sample amnord] $(tr '\n' ' ' < $W/sample-amnord.log | cut -c1-230)"
