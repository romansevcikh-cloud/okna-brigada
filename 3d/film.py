import sys
from dilna import *
import os
# film.py <sirka> <vyska> <vzorku> <slozka> <od> <do> [krok]
W,H,vz,ven=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; od,do=int(sys.argv[5]),int(sys.argv[6]); krok=int(sys.argv[7]) if len(sys.argv)>7 else 1
s=nova(W,H,vz,.62); M=materialy()
OK=(-.85,.85,3.35,4.75)
stena(-4.2,1.75,-.2,5.35,[OK,(-3.6,-2.2,3.35,4.75),(-.85,.85,.75,2.15)],.34,M['omitka'])
kvadr((1.75-.34,.34,-.2),(1.75,7,5.35),M['omitka'],0)
skla=okno(*OK,M); parapet(OK[0],OK[1],OK[2],M); pokoj(OK[0],OK[1],OK[2]-.02,OK[3],2.6,True,5,(.10,.12,.13))
okno(-3.6,-2.2,3.35,4.75,M); parapet(-3.6,-2.2,3.35,M); kvadr((-3.9,.32,3.1),(-1.9,.34,5),mat('tma',(.05,.06,.07),.9),0); okno(-.85,.85,.75,2.15,M); parapet(-.85,.85,.75,M)
T=tasky_mat(); strecha(-4.4,1.9,-.52,5.32,3.4,38,T)
drevo=mat('podbiti',(.82,.83,.81),.6); kvadr((-4.4,-.5,5.24),(2.0,.1,5.28),drevo,.003); kvadr((-4.4,-.52,5.22),(2.0,-.49,5.40),drevo,.003)
okap(-4.5,2.05,-.60,5.34,M['plech']); valec((1.62,-.60,5.27),(1.62,-.09,4.95),.045,M['plech']); valec((1.62,-.09,4.97),(1.62,-.09,0),.045,M['plech'])
L=listi_mat(); K=kura(); strom(-5.6,-6.0,-1,7.6,.5,9000,L,K,5,.15)
for i,(x,y,v) in enumerate(((9,9,9),(13,15,11),(6,20,10),(-9,-22,9),(3,-26,9),(9,-24,8),(-3,-27,9),(15,-20,9))): strom(x,y,-1,v,.65,14000,L,K,30+i,.3)
kvadr((-60,-60,-.3),(60,60,-.2),mat('zem',(.13,.145,.10),.95),0)
obloha(40,-38,.40,.56,5.2,.6)
# pěna: rovina těsně před sklem, průhlednost řídí obrázek s umytými pruhy
RES=(480,400); maska=np.ones((RES[1],RES[0]),np.float32)
im=D.images.new('maska',*RES,float_buffer=False); im.colorspace_settings.name='Non-Color'
pm=mat('pena',(.90,.93,.90),.6); u=U(pm); uv=u.souradnice('UV'); mk=u.n('TexImage',{'Vector':uv},image=im).outputs['Color']
k=u.souradnice(); fl=u.rampa(u.sum(9,7,k),[(.25,(.62,)*3),(.7,(1,)*3)]); vo=u.n('TexVoronoi',{'Vector':k,'Scale':95}).outputs['Distance']
bub=u.rampa(vo,[(.1,(1,1,1)),(.45,(.72,.72,.72))]); al=u.n('Math',{0:u.n('Math',{0:fl,1:bub},operation='MULTIPLY').outputs[0],1:mk},operation='MULTIPLY').outputs[0]
u.l(al,u.b.inputs['Alpha']); u.l(u.hrbol(vo,.5,.004),u.b.inputs['Normal'])
for g in skla:
    o=objekt('pena',[(g[0],.138,g[2]),(g[1],.138,g[2]),(g[1],.138,g[3]),(g[0],.138,g[3])],[(0,1,2,3)],pm); l=o.data.uv_layers.new()
    X=lambda x:(x-OK[0])/(OK[1]-OK[0]); Z=lambda z:(z-OK[2])/(OK[3]-OK[2])
    for i,(a,b) in enumerate(((g[0],g[2]),(g[1],g[2]),(g[1],g[3]),(g[0],g[3]))): l.data[i].uv=(X(a),Z(b))
# stěrka na tyči
sir=(skla[0][1]-skla[0][0])/2+.012; st=sterka(M,sir*.96)
for o in list(st.children)[3:]: D.objects.remove(o)
dily=[valec((0,0,0),(0,0,1),r,m,n=24,jmeno='tyc') for r,m in ((.024,M['cerna']),(.019,M['hlinik']),(.014,M['cerna']))]; spoj=[valec((0,0,0),(0,0,.07),r,M['zelena'],n=24) for r in (.030,.025)]
Y=.128
def mezi(a,b,t): t=max(0,min(1,t)); t=t*t*(3-2*t); return a+(b-a)*t
# časová osa (v sekundách): dráha středu gumy a jestli je na skle
osa=[(0,-.2,1.0,-.55,0),(1.25,None,None,-.22,0)]
tahy=[]; cas=1.25; x_=[]
for g in skla:
    w=g[1]-g[0]; x_+= [g[0]+w*.25,g[0]+w*.75]
z_h,z_d=skla[0][3]-.01,skla[0][2]+.012
body=[(0.0,-.1,1.35,-.75)]
for i,x in enumerate(x_):
    body+= [(cas,x,z_h,Y-.05 if i else -.12),(cas+.12,x,z_h,Y),(cas+.82,x,z_d,Y),(cas+.95,x,z_d+.05,Y-.06)]; cas+=1.22
body+=[(cas+.75,.25,1.2,-.9)]
DELKA=cas+.9
def bod(t):
    for a,b in zip(body,body[1:]):
        if a[0]<=t<=b[0]: q=(t-a[0])/(b[0]-a[0]); return [mezi(a[i],b[i],q) for i in (1,2,3)]
    return list((body[0] if t<body[0][0] else body[-1])[1:])
def mezi_lin(t): return bod(t)
hotovo=-1/240
def umyj(t):
    global hotovo
    while hotovo<t:
        hotovo+=1/240; x,z,y=bod(hotovo)
        if y>Y-.004:
            g=min(skla,key=lambda g:abs((g[0]+g[1])/2-x))
            a=int((max(x-sir/2,g[0]-.02)-OK[0])/(OK[1]-OK[0])*RES[0]); b=int((min(x+sir/2,g[1]+.02)-OK[0])/(OK[1]-OK[0])*RES[0]); c=int((z-.004-OK[2])/(OK[3]-OK[2])*RES[1])
            maska[max(0,c):min(RES[1],c+(40 if z>z_h-.06 else 12)),max(0,a):b]=0
    p=np.ones((RES[1],RES[0],4),np.float32); p[...,:3]=maska[...,None]; im.pixels.foreach_set(p.ravel()); im.update(); im.update_tag()
def nastav(t):
    x,z,y=bod(t); P=Vector((x,y,z)); R=Vector((x*.35+.25,-2.5,-.3)); smer=(R-P).normalized()
    st.location=P; st.rotation_euler=(math.atan2(-smer.y,-smer.z)*.45-.15,0,0); 
    bpy.context.view_layer.update(); kloub=st.matrix_world@Vector((0,-.045,-.075)); cel=(R-kloub).length; sm=(R-kloub).normalized()
    a1=cel*.36; a2=cel*.70; rez=((kloub+sm*a2,cel-a2),(kloub+sm*(a1-.05),a2-a1+.1),(kloub,a1+.02)); q=(-sm).to_track_quat('Z','Y') 
    for o,(p,d) in zip(dily,((R,cel-a2),(kloub+sm*(a2+.05),a2-a1+.05),(kloub+sm*(a1+.05),a1+.05))): o.location=p; o.rotation_mode='QUATERNION'; o.rotation_quaternion=q; o.scale=(1,1,d)
    for o,p in zip(spoj,(a2,a1)): o.location=kloub+sm*(p+.035); o.rotation_mode='QUATERNION'; o.rotation_quaternion=q
cam=kamera((2,-4,2.2),(0,0,4),38)
print('DELKA %.2f s, snimku %d'%(DELKA,int(DELKA*24)))
# Kamera stojí, takže se v každém snímku kreslí jen výřez, ve kterém se něco hýbe. Zbytek zůstává z předchozího snímku.
# Jemný nájezd kamery dodá až skript najezd.py.
from PIL import Image, ImageFilter
from bpy_extras.object_utils import world_to_camera_view as w2c
o_=Vector((1.88,-4.1,2.32)); cam.location=o_; cam.rotation_euler=(o_-Vector((.12,0,3.95))).to_track_quat('Z','Y').to_euler()
e,a=math.radians(40),math.radians(-38); slunce=Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))
def vyrez():
    """Část obrazu, kde je okno, stěrka, tyč a jejich stín na zdi."""
    bpy.context.view_layer.update(); b3=[Vector((x,0,z)) for x in OK[:2] for z in OK[2:]]; hl=[o.matrix_world@Vector(q) for o in st.children for q in o.bound_box]
    R=Vector((st.location.x*.35+.25,-2.5,-.3)); K_=st.matrix_world@Vector((0,-.045,-.075)); hl+=[K_.lerp(R,i/60) for i in range(61)]
    for b in hl: b3.append(b); b3.append(b-slunce*(b.y/slunce.y))
    u_=[w2c(s,cam,b) for b in b3]; u_=[q for q in u_ if q.z>.3 and -.05<q.x<1.05 and -.05<q.y<1.05]
    o=.03; return [max(0,min(q.x for q in u_)-o),min(1,max(q.x for q in u_)+o),max(0,min(q.y for q in u_)-o),min(1,max(q.y for q in u_)+o)]
os.makedirs(ven,exist_ok=True); s.render.use_crop_to_border=True; obraz=None; minuly=None
for f in range(od,do,krok):
    nastav(f/24); umyj(f/24); s.cycles.seed=f; s.cycles.samples=vz if obraz else vz*4; v=vyrez(); r=s.render
    u_=v if minuly is None else [min(v[0],minuly[0]),max(v[1],minuly[1]),min(v[2],minuly[2]),max(v[3],minuly[3])]; minuly=v
    if obraz is None: u_=[0,1,0,1]
    r.use_border=True; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=u_
    uloz('/tmp/vyrez.png'); k=Image.open('/tmp/vyrez.png').convert('RGB')
    if obraz is None: obraz=k
    else: # okraj výřezu se prolne, aby nebyl vidět šev
        m_=Image.new('L',k.size,0); m_.paste(255,(14,14 if u_[3]<1 else 0,k.width-14,k.height)); m_=m_.filter(ImageFilter.BoxBlur(12))
        m_.paste(255,(14,k.height-26,k.width-14,k.height)) if u_[2]==0 else None
        obraz.paste(k,(int(u_[0]*W+.5),H-int(u_[3]*H+.5)),m_)
    obraz.save(f'{ven}/{f:04d}.png'); print('SNIMEK',f,['%.2f'%q for q in u_],k.size,flush=True)
