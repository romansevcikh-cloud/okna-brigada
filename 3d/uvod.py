import sys
from dilna import *
# uvod.py <sirka|vyska> <vzorku> <vystup> <na_sirku|na_vysku> <se_stinem 1/0> [zed = jen holá zeď bez okna, pro samotný stín stromu]
W,H,vz,ven,tvar,stin = int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],sys.argv[5],int(sys.argv[6])
zed='zed' in sys.argv[7:]
s = nova(W,H,vz,.72); M = materialy()
x0,x1,z0,z1 = .2,2.45,.72,2.46
if zed:
    kvadr((-8,0,-1),(8,.34,6),M['omitka'],0)
    if stin: strom(-5.9 if tvar=='na_sirku' else -4.1,-5.2,-1,6.6,.5,9500,listi_mat(),kura(),5,.15)
    obloha(40,-38,.40,.56,5.2,.6)
else: stena(-8,8,-1,6,[(x0,x1,z0,z1)],.34,M['omitka'])
if not zed:
    skla = okno(x0,x1,z0,z1,M); parapet(x0,x1,z0,M)
    pokoj(x0,x1,z0,z1,3.2,'vlevo',20,(.33,.40,.37))
    # kytka a knihy na vnitřním parapetu
    kvadr((x0-.05,.2,z0-.04),(x1+.05,.9,z0+.0),M['ram'],.006)
    hl = mat('hlina',(.55,.24,.13),.8); valec((2.0,.64,z0),(2.0,.64,z0+.15),.062,hl,.085)
    L = listi_mat(); K=kura(); strom(2.0,.64,z0+.13,.42,.20,520,L,K,7,.12)
    for i,(b,v,t) in enumerate((((.02,.16,.14),.23,.035),((.62,.33,.10),.20,.028),((.75,.74,.70),.24,.03))): kvadr((.62+i*.04,.27,z0),(.62+i*.04+t,.44,z0+v),mat(f'kn{i}',b,.7),.003)
    # strom a keře za zády kamery: vrhají stín na zeď a zrcadlí se ve skle
    kvadr((.5,3.44,1.35),(1.3,3.49,2.25),mat('ramek',(.02,.02,.02),.4),.004); kvadr((.55,3.42,1.4),(1.25,3.45,2.2),mat('obraz',(.62,.68,.60),.8),0); kvadr((.67,3.41,1.52),(1.13,3.44,1.86),mat('o2',(.08,.24,.20),.8),0)
    lx=2.3 if tvar=='na_sirku' else 2.05 # lampa nesmí být za sloupkem okna
    valec((lx,2.4,2.3),(lx,2.4,2.9),.006,M['cerna'],n=8); valec((lx,2.4,2.08),(lx,2.4,2.32),.2,mat('stin',(.8,.79,.74),.7,Emission_Color=(1,.8,.55,1),Emission_Strength=1.2),.13)
    if stin: strom(-5.9 if tvar=='na_sirku' else -4.1,-5.2,-1,6.6,.5,9500,L,K,5,.15)
    for i,(x,y,v) in enumerate(((-12,-22,7),(9.5,-24,6.5),(16,-25,8),(-19,-26,8))):
        if tvar=='na_sirku' and i==1: continue # jeho odraz by se ve skle pletl s kytkou na parapetu
        strom(x,y,-1.2,v,.7,16000,L,K,20+i,.3)
    kvadr((-40,-60,-1.3),(40,-.4,-1.2),mat('zem',(.13,.145,.10),.95),0)
    obloha(40,-38,.40,.56,5.2,.6)
if tvar=='na_sirku': cam=kamera((.02,-7.2,.45),(.02,0,.45),50); cam.data.shift_y=1.15/5.3; cam.data.sensor_width=36; cam.data.lens=36*7.2/5.3
else: cam=kamera((1.325,-7.2,.45),(1.325,0,.45),50); cam.data.shift_y=1.9/2.75; cam.data.sensor_fit='HORIZONTAL'; cam.data.lens=36*7.2/2.75
from bpy_extras.object_utils import world_to_camera_view as w2c
bpy.context.view_layer.update()
for g in [] if zed else skla:
    a=w2c(s,cam,Vector((g[0],.144,g[3]))); b=w2c(s,cam,Vector((g[1],.144,g[2]))); print('SKLO %.4f %.4f %.4f %.4f'%(a.x,1-a.y,b.x,1-b.y))
uloz(ven)
