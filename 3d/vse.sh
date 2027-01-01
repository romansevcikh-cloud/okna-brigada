#!/bin/sh
# Vykreslí všechny scény do 3d/r/ a převede je pro web. Potřebuje Python 3.13 (pip install bpy numpy pillow) a $P najezd.py r/film r/film2
ffmpeg -y -framerate 24 -i r/film2/%04d.png -c:v libx264 -preset veryslow -crf 25 -pix_fmt yuv420p -movflags +faststart -an ../web/obrazky/film.mp4
