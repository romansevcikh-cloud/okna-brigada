# Přidá filmu pomalý nájezd kamery a sluneční tón: najezd.py <složka se snímky> <složka pro výsledek>
import os, sys
from PIL import Image
from ton import tep
odkud, kam = sys.argv[1:3]
os.makedirs(kam, exist_ok=True)
snimky = sorted(os.listdir(odkud))
for i, f in enumerate(snimky):
    im = tep(Image.open(f'{odkud}/{f}').convert('RGB'))
    t = i / (len(snimky) - 1); t = t * t * (3 - 2 * t)
    z = 1 / (1.014 + .07 * t)  # 1 = celý záběr, menší = blíž; začíná o chlup blíž, ať do kraje nečouhá list
    sx, sy = im.width * .48, im.height * .46  # bod, ke kterému se kamera blíží
    im.transform(im.size, Image.AFFINE, (z, 0, sx * (1 - z), 0, z, sy * (1 - z)), Image.BICUBIC).save(f'{kam}/{f}')
