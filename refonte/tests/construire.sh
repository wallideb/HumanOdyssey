#!/bin/bash
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
# Construit les pages d'essai à partir des DONNÉES VIVANTES (asie, src, europe, amnord, amsud, oceanie) :
#   refonte/vivant/<carte>.html      moteur + données vivantes (x_major.js, visites, aut / TWCFG / TWX réels)
#   refonte/vivant/fx/<carte>.html   idem + jeu d'essai d'images (image locale, image introuvable) ; Asie et Europe, sans champ « aut » réel,
#                                    reçoivent aussi le champ aut provisoire pour essayer « Deux mondes »
# Usage : refonte/tests/construire.sh [carte…]     (sans argument : les six). Rien n'est écrit dans les dossiers des cartes.
cd $ROOT; F=refonte/work/fixtures; [ -f $F/essai.png ] || node refonte/work/outils/fixtures.js >/dev/null
mkdir -p refonte/vivant/fx; cp -f $F/essai.png refonte/vivant/fx/ 2>/dev/null
declare -A DOS=([asie]=asie [afrique]=src [amsud]=amsud [amnord]=amnord [europe]=europe [oceanie]=oceanie)
for c in ${@:-asie afrique amsud amnord europe oceanie}; do d=${DOS[$c]}
 python3 moteur/build.py $c --donnees $d --sortie refonte/vivant/$c.html --charset || exit 1
 x=""; if [ $c = asie ] || [ $c = europe ]; then x="--essai $F/aut_$c.js"; fi
 im="--images $F/x_images_$c.js"   # toujours le jeu d'essai (image locale + image introuvable) : le test --fx en dépend, même quand la carte a son x_images.js
 python3 moteur/build.py $c --donnees $d --sortie refonte/vivant/fx/$c.html $im $x --charset --silencieux || exit 1
done
