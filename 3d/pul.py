import sys
from dilna import *
# pul.py <sirka> <vyska> <vzorku> <vystup> <venku|uvnitr|popredi>: stejné okno zvenku a zevnitř, rámy na sebe sedí
# popredi = jen závěs a kytka na průhledném pozadí, aby pěna na webu zůstala za nimi
W,H,vz,ven,kde=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],sys.argv[5]
s=nova(W,H,vz,.68); M=materialy(); x0,x1,z0,z1=-1.1,1.1,.85,2.35; ZB=1.55; V=2.5; SIR=V*W/H
stena(-6,6,-1,5,[(x0,x1,z0,z1)],.34,M['omitka']); okno(x0,x1,z0,z1,M); parapet(x0,x1,z0,M)
L=listi_mat(); K=kura()
if kde=='venku':
    pokoj(x0,x1,z0,z1,3.2,True,14,(.30,.36,.34))
    strom(-5.4,-5.2,-1,6.6,.5,9500,L,K,5,.15)
    for i,(x,y,v) in enumerate(((-11,-22,7),(8.5,-24,6.5),(15,-25,8),(-18,-26,8))): strom(x,y,-1.2,v,.7,16000,L,K,20+i,.3)
    kvadr((-40,-60,-1.3),(40,-.4,-1.2),mat('zem',(.13,.145,.10),.95),0); obloha(40,-38,.40,.56,5.2,.6)
    cam=kamera((0,-7.2,.5),(0,0,.5),50); cam.data.lens=36*7.2/SIR; cam.data.shift_y=(ZB-.5)/SIR
else:
    zed=mat('zed2',(.34,.45,.41),.9); u=U(zed); u.l(u.hrbol(u.sum(180,3),.25,.001),u.b.inputs['Normal'])
    stena(-6,6,0,2.9,[(x0,x1,z0,z1)],.01,zed,.34)
    kvadr((x0-.06,.19,z0-.035),(x1+.06,.60,z0),M['ram'],.008)
    for a,b in (((-6,.34,-.05),(6,6,0)),((-6,.34,2.9),(6,8,2.95)),((-6,7.9,0),(6,8,2.9)),((-6,.34,0),(-5.9,8,2.9)),((5.9,.34,0),(6,8,2.9))): kvadr(a,b,mat('svetla',(.8,.79,.75),.9),0)
    pozadi=set(D.objects)
    # závěs na levé straně okna (při pohledu zevnitř vpravo)
    l=mat('latka',(.84,.83,.78),.95); u=U(l); tr=u.n('BsdfTranslucent',{'Color':(.9,.88,.82,1)}).outputs[0]; u.l(u.n('MixShader',{0:.45,1:u.b.outputs[0],2:tr}).outputs[0],[n for n in u.t.nodes if n.type=='OUTPUT_MATERIAL'][0].inputs[0])
    N=300; Vv=[];F=[]
    for i in range(N+1):
        t=i/N; x=-1.62+.72*t; y=.68+.05*math.sin(t*math.pi*2*6)+.014*math.sin(t*37); Vv+=[(x,y,.02),(x,.67+(y-.68)*.8,2.56)]
    for i in range(N): F.append((2*i,2*i+2,2*i+3,2*i+1))
    objekt('zaves',Vv,F,l,True); valec((-1.9,.68,2.6),(1.9,.68,2.6),.014,M['mosaz'])
    hl=mat('hlina',(.55,.24,.13),.8); valec((-.52,.42,z0),(-.52,.42,z0+.15),.062,hl,.085); strom(-.52,.42,z0+.13,.42,.20,520,L,K,7,.12)
    popredi=set(D.objects)-pozadi
    # zahrada
    travnik(-14,14,-26,-.5,-1.0,90000,5,.12)
    kvadr((-30,-60,-1.2),(30,-.4,-1.1),trava_mat(),0)
    for i,(x,y,v,n) in enumerate(((-6.5,-12,6,26000),(3.2,-15,5.6,26000),(7.5,-20,8,20000),(-1,-30,8,16000),(-9,-26,9,16000),(12,-30,10,16000),(-16,-34,10,14000),(4,-38,9,14000),(-5,-42,9,14000),(18,-40,11,14000))): strom(x,y,-1.1,v,.55,n,L,K,50+i,.16 if y>-18 else .28)
    kvadr((-.03,.182,z0+.05),(.03,.20,z1-.05),M['ram'],.004); kvadr((x0,.196,z0-.005),(x1,.212,z0+.03),M['ram'],.003) # klapačka a lišta u parapetu
    g=np.random.default_rng(4); n=110000; P=np.stack([g.uniform(-20,20,n),g.uniform(-22.8,-22.0,n),g.uniform(-1.1,1.72,n)],-1)
    a=g.uniform(0,6.28,n); d=np.stack([np.cos(a),np.sin(a),g.normal(0,.6,n)],-1)*.09; e=np.stack([-np.sin(a),np.cos(a),g.normal(0,.5,n)],-1)*.05
    Q=np.stack([P-d,P+e,P+d,P-e],1).reshape(-1,3); objekt('plot',Q.tolist(),np.arange(n*4).reshape(-1,4).tolist(),L); kvadr((-20,-22.5,-1.2),(20,-22.3,1.62),mat('pl',(.03,.06,.02),.9),0)
    # stromy za plotem, místo jednoho hřebene, který by z dálky vypadal jako kulisa
    for i in range(16): strom(-27+i*3.6+(i*37%5-2)*.5,-46-(i*53%17),-2.5,8+(i*29%5),.6,9000,L,K,90+i,.42)
    obloha(46,38,.46,.50,5.2,.6)
    svetlo((0,6,2.5),(0,.3,1.4),150,3.5,(1,.97,.93))
    s.view_settings.exposure=.65
    cam=kamera((0,.34+7.2,1.55),(0,0,1.55),50); cam.data.lens=36*7.2/SIR
    if kde=='popredi':
        for o in D.objects: o.hide_render = o.type=='MESH' and o not in popredi
        s.render.film_transparent=True; s.render.image_settings.color_mode='RGBA'
uloz(ven)
