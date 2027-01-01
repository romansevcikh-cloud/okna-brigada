import sys
from dilna import *
# celni.py dum|o1|o2|o3|o4 <px na metr> <vzorku> <vystup>; okna se renderují i bez okna, z rozdílu vznikne stín
co,ppm,vz,ven=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
def nebe(): obloha(40,-38,.42,.5,4.9,.6)
if co=='dum':
    x0,x1,z0,z1=-8.2,8.2,0,7.75
    s=nova(int((x1-x0)*ppm),int((z1-z0)*ppm),vz,.68); s.render.film_transparent=True; s.render.image_settings.color_mode='RGBA'; M=materialy(); L=listi_mat(); K=kura()
    DV=(3.15,4.15,.16,2.3)
    stena(-5,5,-.3,5.45,[DV],.34,M['omitka']); kvadr((-5,.34,-.3),(5,8,5.45),M['omitka'],0)
    so=mat('sokl',(.27,.285,.28),.9); kvadr((-5.02,-.025,-.3),(3.15,0,.3),so,.003); kvadr((4.15,-.025,-.3),(5.02,0,.3),so,.003)
    dv=mat('dvere',(.016,.13,.10),.32,Coat_Weight=.3); ram(*DV,.10,.07,.07,M['ram']); kvadr((3.22,.13,.18),(4.08,.18,2.23),dv,.004)
    for z in (.45,.95,1.45): kvadr((3.34,.118,z),(3.74,.135,z+.38),dv,.006)
    kvadr((3.82,.12,.45),(3.98,.134,1.83),M['sklo'] if 0 else mat('sv',(.35,.45,.50),.15),.003); valec((3.30,.06,1.0),(3.30,.06,1.35),.011,M['ocel']); kvadr((3.0,-1.1,-.3),(4.3,0,.16),mat('schod',(.5,.5,.47),.9),.01)
    kvadr((2.85,-.95,2.5),(4.45,0,2.57),M['plech'],.006); [valec((x,-.9,2.5),(x,0,2.95),.012,M['plech'],n=12) for x in (2.95,4.35)]
    T=tasky_mat(); strecha(-5.4,5.4,-.55,5.42,2.9,36,T); kvadr((-5.4,-.55,5.34),(5.4,.1,5.38),M['ram'],.003); kvadr((-5.38,-.5,5.385),(5.38,-.3,5.47),mat('podklad',(.16,.06,.03),.9),0); okap(-5.42,5.42,-.63,5.44,M['plech'])
    for a in (-4.86,): valec((a,-.63,5.38),(a,-.08,5.05),.045,M['plech']); valec((a,-.08,5.07),(a,-.08,0),.045,M['plech'])
    hz=5.42+(2.9/math.cos(math.radians(36)))*math.sin(math.radians(36)); valec((-5.42,2.33,hz),(5.42,2.33,hz),.11,T,n=20)
    kvadr((1.5,1.5,6.2),(2.2,2.1,7.55),mat('komin',(.72,.72,.70),.9),.01); kvadr((1.42,1.4,7.55),(2.28,2.2,7.62),M['plech'],.006)
    # kolo opřené o zeď, na něm tyč a kýbl
    bx,by=5.55,-.5; r=.335
    def kruh(c,R,t,m):
        V=[];F=[];n,k=64,10
        for i in range(n):
            a=i*2*math.pi/n
            for j in range(k): b=j*2*math.pi/k; V.append((c[0]+(R+t*math.cos(b))*math.cos(a),c[1]+t*math.sin(b),c[2]+(R+t*math.cos(b))*math.sin(a)))
        for i in range(n):
            for j in range(k): F.append((i*k+j,i*k+(j+1)%k,((i+1)%n)*k+(j+1)%k,((i+1)%n)*k+j))
        objekt('kolo',V,F,m,True)
    for cx in (bx-.52,bx+.52):
        kruh((cx,by,r),r-.02,.02,M['cerna']); kruh((cx,by,r),r-.045,.009,M['ocel']); valec((cx,by-.05,r),(cx,by+.05,r),.018,M['ocel'])
        for i in range(18): a=i*math.pi/9; valec((cx,by+.02*(-1)**i,r),(cx+(r-.05)*math.cos(a),by,r+(r-.05)*math.sin(a)),.0016,M['ocel'],n=5)
    zl=mat('zluta',(.75,.42,.03),.3,Coat_Weight=.5); A,B,C,E=(bx+.52,by,r),(bx+.06,by,.28),(bx+.20,by,.80),(bx-.36,by,.84); F_=(bx-.52,by,r)
    for a,b,t in ((A,B,.011),(A,C,.010),(B,C,.016),(B,E,.018),(C,E,.016),((bx-.385,by,.92),(bx-.44,by,.68),.018),((bx-.44,by,.68),F_,.012)): valec(a,b,t,zl,n=16)
    kruh(B,.085,.006,M['ocel']); valec(C,(bx+.235,by,.95),.013,M['ocel']); kvadr((bx+.11,by-.07,.95),(bx+.38,by+.07,1.0),M['cerna'],.024); valec((bx-.39,by,.92),(bx-.41,by,1.04),.013,M['ocel']); valec((bx-.44,by-.28,1.05),(bx-.44,by+.28,1.05),.013,M['cerna'])
    kvadr((bx+.28,by-.07,.72),(bx+.86,by+.07,.735),M['cerna'],.004); valec((bx+.60,by,.74),(bx+.60,by,1.02),.125,mat('kybl',(.02,.22,.17),.4),.155)
    valec((bx-.66,by-.11,.64),(bx+1.08,by-.11,.80),.022,M['hlinik']); valec((bx-.66,by-.11,.64),(bx-.2,by-.11,.683),.027,M['cerna'])
    # keře a tráva u zdi
    for i,(x,v) in enumerate(((-5.4,1.7),)): strom(x,-.45,-.1,v,.55,3600,L,K,80+i,.085)
    g=travnik(-8.2,8.2,-1.5,-1.0,-.02,26000,3,.11)
    strom(-5.5,3.5,-.5,3.8,.42,16000,L,K,61,.15); strom(6.0,5,-.5,4.1,.42,14000,L,K,62,.15)
    nebe(); c=kamera(((x0+x1)/2,-40,(z0+z1)/2),((x0+x1)/2,0,(z0+z1)/2)); c.data.type='ORTHO'; c.data.ortho_scale=x1-x0
    uloz(ven)
else:
    w,h,k={'o1':(.6,.9,1),'o2':(1.2,1.5,2),'o3':(.9,2.2,1),'o4':(3.0,2.2,2)}[co]; ok=.16
    for holy in (0,1):
        s=nova(int((w+2*ok)*ppm),int((h+2*ok)*ppm),vz,.68); M=materialy(); q=(-w/2,w/2,0,h)
        stena(-8,8,-4,8,[] if holy else [q],.34,M['omitka'])
        if not holy:
            okno(*q,M,kridel=k); parapet(q[0],q[1],0,M); pokoj(q[0],q[1],.0,h,3.0,True,12,(.28,.33,.32))
            L=listi_mat(); K=kura()
            for i,(x,y,v) in enumerate(((-7,-22,5.5),(5,-25,5),(12,-25,7))): strom(x,y,-3,v,.7,14000,L,K,20+i,.3)
        nebe(); d=8; S=w+2*ok; c=kamera((0,-d,-1.1),(0,0,-1.1)); c.data.sensor_fit='HORIZONTAL'; c.data.lens=36*d/S; c.data.shift_y=(h/2+1.1)/max(S,S)
        uloz(ven.replace('.png','-zed.png') if holy else ven)
