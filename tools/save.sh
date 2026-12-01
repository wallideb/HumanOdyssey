#!/bin/bash
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
# Sauvegarde intermédiaire : tools/save.sh <etiquette> [dossiers…]  (par défaut : toutes les sources, sans les gros fichiers reproductibles)
cd $ROOT; lab=${1:-save}; shift; what=${@:-accueil amnord amsud antiquite asie europe oceanie src tools refonte/globe refonte/notes refonte/equilibre refonte/images tours_*.json arrows.js twoworlds.js ux.js ux.css}
f=saves/$(date +%m%d-%H%M)-$lab.tgz
tar czf $f --exclude='*/node_modules' --exclude='*/hb' --exclude='antiquite/dl' --exclude='*/shots' --exclude='*.png' --exclude='*.tif' --exclude='refonte/snap' --exclude='antiquite/musique/*.wav' $what 2>/dev/null; ls -la $f | awk '{print "sauvegarde",$9,$5}'
