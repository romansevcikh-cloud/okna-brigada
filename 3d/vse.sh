#!/bin/sh
# Vykreslí všechny scény do 3d/r/ a převede je pro web. Potřebuje Python 3.13 (pip install bpy numpy pillow) a ffmpeg.
# Na 4 jádrech to trvá asi dvě hodiny.
set -e
cd "$(dirname "$0")"
mkdir -p r/film r/film2
P=${PYTHON:-python3.13}
$P uvod.py 2400 1350 64 r/uvod-s0.png na_sirku 0
$P uvod.py 1200 2000 64 r/uvod-v0.png na_vysku 0
$P celni.py dum 130 64 r/dum.png
for o in o1 o2 o3 o4; do $P celni.py $o 220 48 r/$o.png; done
$P terasa.py 1800 1200 64 r/terasa-spina.png spina
$P terasa.py 1800 1200 64 r/terasa-cista.png cista
$P pul.py 2000 1125 64 r/venku.png venku
$P pul.py 2000 1125 80 r/uvnitr.png uvnitr
$P pul.py 2000 1125 80 r/popredi.png popredi
$P naradi.py 96 r/sterka.png
$P uvod.py 1000 562 40 r/uvod-s1.png na_sirku 1 zed; $P uvod.py 1000 562 40 r/uvod-s2.png na_sirku 0 zed
$P uvod.py 600 1000 40 r/uvod-v1.png na_vysku 1 zed; $P uvod.py 600 1000 40 r/uvod-v2.png na_vysku 0 zed
$P film.py 1280 720 32 r/film 0 168
$P pena.py r/pena.png
$P obrazky.py ../web/obrazky
$P najezd.py r/film r/film2
ffmpeg -y -framerate 24 -i r/film2/%04d.png -c:v libx264 -preset veryslow -crf 25 -pix_fmt yuv420p -movflags +faststart -an ../web/obrazky/film.mp4
