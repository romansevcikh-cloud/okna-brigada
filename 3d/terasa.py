import sys
from dilna import *
# terasa.py <sirka> <vyska> <vzorku> <vystup> <spina|cista>
W,H,vz,ven,stav=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],sys.argv[5]=='spina'
s=nova(W,H,vz,.35); M=materialy(); L=listi_mat(); K=kura()
# dlažba 60×40 na vazbu
def dl(j,c,sp):
    m=mat(j,c,.8); u=U(m); k=u.souradnice(); r=u.n('ObjectInfo').outputs['Random']
    b=u.rampa(r,[(0,tuple(x*.88 for x in c)),(1,tuple(x*1.08 for x in c))]); skv=u.rampa(u.sum(14,8,k),[(.35,(.86,.86,.86)),(.7,(1,1,1))])
    def nas(a,bb,f=1.0,t='MULTIPLY'):
        x=u.n('Mix',{},data_type='RGBA',blend_type=t); i=[q for q in x.inputs if q.type=='RGBA']; u.l(a,i[0]); u.l(bb,i[1]); 
        if hasattr(f,'links'): u.l(f,x.inputs['Factor'])
        else: x.inputs['Factor'].default_value=f
        return [o for o in x.outputs if o.type=='RGBA'][0]
    v=nas(b,skv)
    if sp:
        barva=u.rampa(u.sum(5,8,k),[(.3,(.030,.036,.022)),(.55,(.085,.082,.060)),(.8,(.055,.085,.025))])
        v=nas(v,barva,u.rampa(u.sum(1.6,9,k,.62),[(.25,(.66,)*3),(.62,(.95,)*3)]),'MIX')
    u.l(v,u.b.inputs['Base Color']); u.l(u.hrbol(u.sum(90,5,k),.35 if not sp else .7,.004),u.b.inputs['Normal']); return m
DL=dl('dlazba',(.47,.43,.36),stav); g=random.Random(4)
for r in range(13):
    for i in range(-7,8):
        x=i*.606+(.303 if r%2 else 0); y=-r*.406
        xa,xb=max(x,-3.75),min(x+.6,4.0) # krajní dlaždice jsou přiříznuté
        if xb-xa<.05: continue
        h=g.uniform(-.002,.002); kvadr((xa,y-.4,-.04+h),(xb,y,h),DL,.005)
spa=mat('spara',(.030,.045,.015) if stav else (.34,.31,.26),.95); kvadr((-3.75,-5.3,-.06),(4,0.0,-.012),spa,0)
if stav: # mech ve spárách
    n=26000; q=np.random.default_rng(9); rr=q.integers(0,13,n); ho=q.random(n)<.6
    x=np.where(ho,q.uniform(-3.7,3.95,n),(q.integers(-6,7,n)+.0)*.606+np.where(rr%2,.303,0)-.003)+q.normal(0,.006,n); y=np.where(ho,-rr*.406+.003,-rr*.406-q.uniform(0,.4,n))+q.normal(0,.006,n)
    hu=(np.sin(x*3.1)+np.sin(y*4.3+1)+q.normal(0,.6,n))>-.3; x,y=x[hu],y[hu]; n=len(x)
    a=q.uniform(0,6.28,n); hh=q.uniform(.006,.022,n); d=np.stack([np.cos(a),np.sin(a),0*a],-1)*.005; P=np.stack([x,y,np.full(n,-.008)],-1); T=P+np.stack([q.normal(0,.006,n),q.normal(0,.006,n),hh],-1)
    objekt('mech',np.stack([P-d,P+d,T],1).reshape(-1,3).tolist(),np.arange(n*3).reshape(-1,3).tolist(),mat('mech',(.075,.14,.02),.9))
travnik(-9,-3.78,-9,1,-.05,60000,3,.06); travnik(4.03,9,-9,1,-.05,50000,4,.06); travnik(-9,9,-10,-5.32,-.05,90000,6,.06)
# dům s posuvnými dveřmi
stena(-9,9,-.3,4,[(-2.3,1.1,.02,2.3)],.34,M['omitka']); okno(-2.3,1.1,.02,2.3,M); pokoj(-2.3,1.1,.05,2.3,3,True,10,(.3,.34,.32))
kvadr((-9,-.02,-.3),(-2.3,.0,.22),mat('sokl',(.28,.29,.28),.9),.003); kvadr((1.1,-.02,-.3),(9,.0,.22),D.materials['sokl'],.003)
# stůl, dvě židle, květináče
dr=mat('drevo',(.44,.25,.11),.55); u=U(dr); mp=u.n('Mapping',{'Vector':u.souradnice(),'Scale':(2,26,26)}).outputs[0]; u.l(u.rampa(u.sum(3,5,mp),[(.3,(.30,.155,.06)),(.7,(.50,.29,.13))]),u.b.inputs['Base Color'])
cx,cy=1.9,-2.1
for i in range(7): kvadr((cx-.8,cy-.42+i*.122,.71),(cx+.8,cy-.42+i*.122+.112,.74),dr,.004)
for a in(-.7,.7):
    for b in(-.34,.34): kvadr((cx+a-.03,cy+b-.03,0),(cx+a+.03,cy+b+.03,.71),M['cerna'],.004)
    kvadr((cx+a-.03,cy-.34,.66),(cx+a+.03,cy+.34,.71),M['cerna'],.004)
def zidle(x,y,sm):
    for i in range(4): kvadr((x-.23,y-.22+i*.115,.44),(x+.23,y-.22+i*.115+.105,.465),dr,.004)
    for i in range(3): kvadr((x-.23,y+sm*.25-.012,.58+i*.115),(x+.23,y+sm*.25+.012,.685+i*.115),dr,.004)
    for a in(-.21,.21):
        for b in(-.2,.25): z=.93 if b==.25 else .44; kvadr((x+a-.014,y+sm*b-.014,0),(x+a+.014,y+sm*b+.014,z),M['cerna'],.003)
zidle(cx-.35,cy+.72,1); zidle(cx+.35,cy-.74,-1)
kv=mat('kvetinac',(.17,.19,.19),.6)
for i,(x,y,r,v) in enumerate(((-2.95,-.55,.24,1.5),(1.75,-.45,.2,.95),(3.5,-.6,.27,1.7))): valec((x,y,0),(x,y,r*1.9),r*.78,kv,r); strom(x,y,r*1.8,v,.26,2600,L,K,70+i,.10)
valec((cx-.25,cy,.74),(cx-.25,cy,.84),.05,mat('hr',(.8,.8,.77),.4)); valec((cx+.3,cy+.1,.74),(cx+.3,cy+.1,.83),.038,D.materials['hr'])
strom(-7.2,-7.5,-.2,6.4,.5,9500,L,K,5,.16)
obloha(44,-44,.42,.5,5.0,.6)
cam=kamera((-1.3,-6.9,4.0),(.25,-1.75,.15),33); cam.data.sensor_width=36
uloz(ven)
