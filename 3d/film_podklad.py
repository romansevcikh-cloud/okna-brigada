# film_podklad.py <vzorku> <slozka>: nehybný dům pro film, jednou s čistým a jednou se zapěněným oknem
import os, sys
from patro import *

vzorku, kam = int(sys.argv[1]), os.path.abspath(sys.argv[2])
s, M, skla = dum(vzorku)
s.render.image_settings.file_format = 'OPEN_EXR'
uloz(f'{kam}/cisto.exr')
pena = D.materials.new('pena'); pena.use_nodes = True; u = U(pena)
t = u.n('TexImage', {'Vector': u.souradnice('UV')}, image=D.images.load(os.path.abspath('r/pena.png')))
u.l(t.outputs['Color'], u.b.inputs['Base Color']); u.b.inputs['Roughness'].default_value = .6
u.l(u.n('Math', {0: t.outputs['Alpha'], 1: .9}, operation='MULTIPLY').outputs[0], u.b.inputs['Alpha'])
x0, x1, z0, z1 = OKNO
for g in skla:
    rohy = [(g[0],g[2]), (g[1],g[2]), (g[1],g[3]), (g[0],g[3])]
    o = objekt('pena', [(x,.138,z) for x, z in rohy], [(0,1,2,3)], pena); uv = o.data.uv_layers.new()
    for i, (x, z) in enumerate(rohy): uv.data[i].uv = ((x-x0)/(x1-x0), (z-z0)/(z1-z0))
uloz(f'{kam}/pena.exr')
