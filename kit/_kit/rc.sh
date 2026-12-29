#!/bin/bash
# Baut ein Reel komplett als RC: rendern, ablegen, Effekte, Computerstimme, Mischen, Szenenbilder, Pruefungen. Aufruf in kit/: bash _kit/rc.sh <slug>
set -e; S=$1; P=_kit/specs/$S.json; A=_kit/arbeit/$S; mkdir -p /tmp/$S
python3 _kit/render.py $P /tmp/$S/x --only reel
python3 _kit/ablegen.py $S /tmp/$S/x
python3 -I _kit/sfx/vertonen.py $S $P
python3 -I _kit/sfx/stimme_entwurf.py $S $P
python3 -I _kit/sfx/mischen.py $S $P
python3 _kit/szenenbilder.py $S $P
montage $A/szenen/[0-9]*.png -tile x1 -geometry 432x768+8+8 -background '#ddd' $A/szenen_uebersicht.png
python3 _kit/hyperframes/hf.py $S --check
ffprobe -v error -show_entries stream=codec_name,width,height,duration -of csv=p=0 output/$S-reel/reel.mp4
