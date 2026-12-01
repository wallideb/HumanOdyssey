#!/bin/bash
# Teste les DONNÉES actuelles d'une carte avec le moteur figé d'avant refonte (refonte/snap), sans dépendre des travaux en cours sur l'interface.
# Usage : tools/test_data.sh <dossier>   (asie | src | amsud | oceanie | amnord | europe)   [rapide]
set -e; d=$1; T=/tmp/claude-0/test_data_$d; rm -rf $T; mkdir -p $T/$d
cp /home/claude/refonte/snap/*.js /home/claude/refonte/snap/*.css /home/claude/refonte/snap/*.json $T/
cp -r /home/claude/refonte/snap/$d/. $T/$d/
# données vivantes par-dessus le moteur figé
ENG="head.html build.py main_head.js main_tail.js main.js layers.js intro_engine.js gloss_engine.js"
[ "$d" = "src" ] && ENG="$ENG intro.js gloss.js"
for f in /home/claude/$d/*.js /home/claude/$d/data/*.js /home/claude/$d/data/*.json; do [ -f "$f" ] || continue; b=$(basename $f); case " $ENG chk.js " in *" $b "*) continue;; esac; rel=${f#/home/claude/$d/}; cp "$f" "$T/$d/$rel"; done
cp /home/claude/tours_*.json $T/ 2>/dev/null || true
cd $T/$d && python3 build.py >/dev/null && echo "construction OK"
out=$(ls -t $T/$d/*.html | grep -v -E "head.html|app.html|mob.html" | head -1)
node --check $T/$d/chk.js && echo "syntaxe OK"
if [ "$2" != "rapide" ]; then cd /home/claude && timeout 1500 node tools/sample.js $out intro-vu | tail -3; fi
echo "page de test : $out"
