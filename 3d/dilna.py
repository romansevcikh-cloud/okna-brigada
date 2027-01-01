# Společné díly pro rendery webu: dům, okno, stěrka, strom, světlo.
import bpy, math, random, sys
import numpy as np
from mathutils import Vector, Matrix

D = bpy.data
def nova(sirka, vyska, vzorku=64, exp=0.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'; c = s.cycles
    c.device = 'CPU'; c.samples = vzorku; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    c.use_adaptive_sampling = True; c.adaptive_threshold = .02
    c.max_bounces = 8; c.transparent_max_bounces = 16; c.caustics_reflective = c.caustics_refractive = False
    c.sample_clamp_indirect = 6
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = sirka, vyska, 100
    s.render.use_persistent_data = True
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = exp
    s.render.image_settings.file_format = 'PNG'
    return s

def mat(jmeno, barva=(.8,.8,.8), drsnost=.5, kov=0, **vstupy):
    m = D.materials.new(jmeno); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*barva, 1); b.inputs['Roughness'].default_value = drsnost; b.inputs['Metallic'].default_value = kov
    for k, v in vstupy.items(): b.inputs[k.replace('_', ' ')].default_value = v
    return m

class U:  # zkratky pro skládání uzlů
    def __init__(s, m): s.t = m.node_tree; s.b = s.t.nodes.get('Principled BSDF')
    def n(s, typ, vst=None, **kw):
        x = s.t.nodes.new('ShaderNode' + typ)
        for k, v in kw.items(): setattr(x, k, v)
        for k, v in (vst or {}).items():
            if hasattr(v, 'links'): s.t.links.new(v, x.inputs[k])
            else: x.inputs[k].default_value = v
        return x
    def l(s, a, b): s.t.links.new(a, b)
    def souradnice(s, co='Object'): return s.n('TexCoord').outputs[co]
    def sum(s, meritko, detail=4, vektor=None, drs=.55):
        return s.n('TexNoise', {'Scale': meritko, 'Detail': detail, 'Roughness': drs, 'Vector': vektor or s.souradnice()}).outputs['Fac']
    def rampa(s, fac, body):
        r = s.n('ValToRGB', {'Fac': fac}); e = r.color_ramp.elements
        while len(e) < len(body): e.new(.5)
        for el, (p, c) in zip(e, body): el.position = p; el.color = (*c, 1) if len(c) == 3 else c
        return r.outputs['Color']
    def hrbol(s, vyska, sila, vzd=.01, pred=None):
        v = {'Height': vyska, 'Strength': sila, 'Distance': vzd}
        if pred is not None: v['Normal'] = pred
        return s.n('Bump', v).outputs['Normal']

def objekt(jmeno, verts, faces, m=None, hladky=False):
    me = D.meshes.new(jmeno); me.from_pydata(verts, [], faces); me.update()
    o = D.objects.new(jmeno, me); bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    if hladky: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    return o

def zkos(o, r=.004, seg=3):
    b = o.modifiers.new('b', 'BEVEL'); b.width = r; b.segments = seg; b.limit_method = 'ANGLE'; b.harden_normals = False
    o.data.polygons.foreach_set('use_smooth', [True]*len(o.data.polygons)); 
    w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True
    return o

def kvadr(a, b, m, r=.004, jmeno='k'):
    x0,y0,z0 = a; x1,y1,z1 = b
    v = [(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)]
    o = objekt(jmeno, v, [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)], m)
    return zkos(o, r) if r else o

def valec(a, b, r0, m, r1=None, n=32, jmeno='v'):
    a, b = Vector(a), Vector(b); r1 = r0 if r1 is None else r1
    q = (b-a).to_track_quat('Z','Y'); d = (b-a).length
    v = [q @ Vector((math.cos(t)*r, math.sin(t)*r, z)) + a for r, z in ((r0,0),(r1,d)) for t in (i*2*math.pi/n for i in range(n))]
    f = [(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)] + [tuple(range(n-1,-1,-1)), tuple(range(n,2*n))]
    return zkos(objekt(jmeno, v, f, m), min(r0, r1 or r0)*.12, 2)

def stena(x0, x1, z0, z1, diry, tl, m, y=0.0):
    """Stěna v rovině xz (líc v y, tloušťka dozadu) s pravoúhlými otvory (x0,x1,z0,z1)."""
    xs = sorted({x0,x1,*[d[0] for d in diry],*[d[1] for d in diry]}); zs = sorted({z0,z1,*[d[2] for d in diry],*[d[3] for d in diry]})
    plne = lambda i,j: 0<=i<len(xs)-1 and 0<=j<len(zs)-1 and not any(d[0]<=xs[i] and xs[i+1]<=d[1] and d[2]<=zs[j] and zs[j+1]<=d[3] for d in diry)
    V, F, ix = [], [], {}
    def v(x,yy,z):
        k=(x,yy,z)
        if k not in ix: ix[k]=len(V); V.append(k)
        return ix[k]
    for i in range(len(xs)-1):
        for j in range(len(zs)-1):
            if not plne(i,j): continue
            a,b,c,d = xs[i],xs[i+1],zs[j],zs[j+1]; p,q = y,y+tl
            F.append((v(a,p,c),v(b,p,c),v(b,p,d),v(a,p,d))); F.append((v(b,q,c),v(a,q,c),v(a,q,d),v(b,q,d)))
            if not plne(i-1,j): F.append((v(a,q,c),v(a,p,c),v(a,p,d),v(a,q,d)))
            if not plne(i+1,j): F.append((v(b,p,c),v(b,q,c),v(b,q,d),v(b,p,d)))
            if not plne(i,j-1): F.append((v(a,q,c),v(b,q,c),v(b,p,c),v(a,p,c)))
            if not plne(i,j+1): F.append((v(a,p,d),v(b,p,d),v(b,q,d),v(a,q,d)))
    return objekt('stena', V, F, m)

def omitka(barva=(.80,.80,.77)):
    m = mat('omitka', barva, .92); u = U(m); k = u.souradnice()
    u.l(u.rampa(u.sum(1.1, 6, k), [(.3, tuple(c*.93 for c in barva)), (.7, barva)]), u.b.inputs['Base Color'])
    h = u.n('Math', {0: u.sum(260, 3, k), 1: u.sum(38, 5, k)}, operation='ADD').outputs[0]
    u.l(u.hrbol(h, .55, .0022, u.hrbol(u.sum(2.2, 2, k), .25, .02)), u.b.inputs['Normal'])
    return m

def sklo_mat():
    """Sklo: průhledné, s odrazem podle úhlu o něco silnějším než jednoduché sklo (trojsklo odráží víckrát)."""
    m = D.materials.new('sklo'); m.use_nodes = True; u = U(m); u.t.nodes.clear()
    f = u.n('Fresnel', {'IOR': 1.75}).outputs[0]
    p = u.n('BsdfTransparent', {'Color': (.93,.96,.95,1)}).outputs[0]; g = u.n('BsdfGlossy', {'Roughness': .0, 'Color': (1,1,1,1)}).outputs[0]
    f2 = u.n('Math', {0: f, 1: 3.0}, operation='MULTIPLY', use_clamp=True).outputs[0]
    lp = u.n('LightPath').outputs['Is Shadow Ray']
    mix = u.n('MixShader', {0: f2, 1: p, 2: g}).outputs[0]
    mix2 = u.n('MixShader', {0: lp, 1: mix, 2: p}).outputs[0]
    u.l(mix2, u.n('OutputMaterial').inputs[0]); return m

def ram(x0, x1, z0, z1, y, s, hl, m, r=.008):
    """Rám ze čtyř lišt."""
    return [kvadr((x0,y,z0),(x0+s,y+hl,z1),m,r), kvadr((x1-s,y,z0),(x1,y+hl,z1),m,r), kvadr((x0+s,y,z0),(x1-s,y+hl,z0+s),m,r), kvadr((x0+s,y,z1-s),(x1-s,y+hl,z1),m,r)]

def okno(x0, x1, z0, z1, M, y=.13, kridel=2, sklo=True):
    """Okno v otvoru. Vrací seznam skel jako (x0,x1,z0,z1)."""
    ram(x0, x1, z0, z1, y, .055, .07, M['ram'])
    skla = []; a = x0+.045; w = (x1-x0-.09)/kridel
    for i in range(kridel):
        l, p = a+i*w+(.004 if i else 0), a+(i+1)*w-(.004 if i<kridel-1 else 0)
        ram(l, p, z0+.045, z1-.045, y-.018, .062, .07, M['ram'], .01)
        g = (l+.062, p-.062, z0+.107, z1-.107)
        ram(g[0]-.008, g[1]+.008, g[2]-.008, g[3]+.008, y+.004, .012, .01, M['guma'], .002)
        if sklo: objekt('sklo', [(g[0],y+.014,g[2]),(g[1],y+.014,g[2]),(g[1],y+.014,g[3]),(g[0],y+.014,g[3])], [(0,1,2,3)], M['sklo'])
        skla.append(g)
    return skla

def parapet(x0, x1, z, M, y=.13, presah=.05):
    v = [(x0-.02,y+.02,z+.012),(x1+.02,y+.02,z+.012),(x1+.02,-presah,z-.012),(x0-.02,-presah,z-.012),(x1+.02,-presah,z-.045),(x0-.02,-presah,z-.045)]
    o = objekt('parapet', v, [(3,2,1,0),(5,4,2,3)], M['plech']); s = o.modifiers.new('s','SOLIDIFY'); s.thickness = .003; return zkos(o, .002)

def materialy():
    return dict(omitka=omitka(), sklo=sklo_mat(), ram=mat('ram',(.86,.87,.86),.28, Coat_Weight=.15), guma=mat('guma',(.02,.022,.022),.6),
        plech=mat('plech',(.30,.33,.33),.38,.75), cerna=mat('cerna',(.012,.014,.014),.38), mosaz=mat('mosaz',(.83,.60,.25),.24,1),
        ocel=mat('ocel',(.72,.74,.75),.22,1), hlinik=mat('hlinik',(.66,.68,.69),.33,1), zelena=mat('zelena',(.012,.17,.13),.35))

def sterka(M, sirka=.45, tyc=0):
    """Stěrka: guma v ose x, střed gumy v počátku, rukojeť míří dolů (-z) a k myjícímu (-y)."""
    s = sirka/2; d = []
    d.append(kvadr((-s-.004,-.004,-.006),(s+.004,-.001,.022),M['cerna'],.001))
    d.append(kvadr((-s,-.016,-.022),(s,.004,.006),M['mosaz'],.004))
    d.append(valec((0,-.012,-.008),(0,-.045,-.075),.014,M['mosaz']))
    d.append(valec((0,-.040,-.065),(0,-.100,-.235),.017,M['cerna'],.0155)); d.append(valec((0,-.1,-.235),(0,-.104,-.246),.018,M['mosaz']))
    e = D.objects.new('sterka', None); bpy.context.collection.objects.link(e)
    for o in d: o.parent = e
    return e

def strom(x, y, z0, vyska, koruna, listu, M_list, M_kmen, sem=1, velikost=.07):
    rnd = random.Random(sem); g = np.random.default_rng(sem); body = []
    def vetev(a, smer, d, r, hl):
        b = a + smer*d; valec(a, b, r, M_kmen, r*.68, 8)
        if hl == 0 or hl == 1: body.append((a.lerp(b,.5), d)); body.append((b, d))
        if hl == 0: return
        for _ in range(rnd.choice((3,4)) if hl>1 else 3):
            s = (smer + Vector((rnd.uniform(-1,1),rnd.uniform(-1,1),rnd.uniform(-.45,.75)))*.85).normalized(); vetev(b, s, d*rnd.uniform(.62,.82), r*.6, hl-1)
    vetev(Vector((x,y,z0)), Vector((.04,.02,1)).normalized(), vyska*.38, vyska*.022, 4)
    P = np.array([[*b[0]] for b in body]); L = np.array([b[1] for b in body])
    i = g.integers(0, len(P), listu); c = P[i] + np.clip(g.normal(0, 1, (listu,3)),-1.5,1.5)*L[i][:,None]*koruna
    list_ = np.array([(0,0,0),(.32,.32,.04),(.25,.72,.02),(0,1.05,-.06),(-.25,.72,.02),(-.32,.32,.04)])
    a = g.uniform(0, 2*np.pi, listu); t = g.normal(-.5, .55, listu); r = g.normal(0,.6,listu); sz = velikost*g.uniform(.65,1.25,listu)
    def rot(ax, u):
        C,S=np.cos(u),np.sin(u); o=np.zeros_like(u); j=np.ones_like(u)
        return np.stack({'x':[j,o,o,o,C,-S,o,S,C],'y':[C,o,S,o,j,o,-S,o,C],'z':[C,-S,o,S,C,o,o,o,j]}[ax],-1).reshape(-1,3,3)
    R = rot('z',a)@rot('x',t)@rot('y',r)
    V = (np.einsum('nij,kj->nki', R, list_)*sz[:,None,None] + c[:,None,:]).reshape(-1,3)
    b = np.arange(listu)[:,None]*6; F = np.concatenate([b+np.array([0,1,2,3]), b+np.array([0,3,4,5])])
    me = D.meshes.new('listi'); me.from_pydata(V.tolist(), [], F.tolist()); me.materials.append(M_list)
    o = D.objects.new('listi', me); bpy.context.collection.objects.link(o); return o

def listi_mat(b=(.09,.20,.035)):
    m = mat('list', b, .45); u = U(m); ob = u.n('NewGeometry').outputs['Random Per Island']
    u.l(u.rampa(ob, [(0,tuple(c*.6 for c in b)),(.6,b),(1,(b[0]*2.1,b[1]*1.5,b[2]*1.2))]), u.b.inputs['Base Color'])
    tr = u.n('BsdfTranslucent', {'Color': (.28,.46,.06,1)}).outputs[0]; mx = u.n('MixShader', {0:.35, 1:u.b.outputs[0], 2:tr}).outputs[0]
    u.l(mx, [n for n in u.t.nodes if n.type=='OUTPUT_MATERIAL'][0].inputs[0]); return m

def kura(): return mat('kura',(.10,.075,.055),.9)

def obloha(slunce_vyska=42, slunce_smer=-35, sila=.5, mraky=.55, slunce=3.6, uhel=.9):
    """Modrá obloha s mraky a slunce. Směr 0 = slunce svítí kolmo na průčelí (z -y), kladně doprava."""
    w = D.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True
    class W: node_tree = w.node_tree
    u = U(W); u.t.nodes.clear(); g = u.n('TexCoord').outputs['Generated']
    s = u.n('SeparateXYZ', {0: g}); z = s.outputs[2]
    nebe = u.rampa(z, [(0,(.66,.80,.92)),(.08,(.42,.62,.86)),(.35,(.20,.40,.74)),(1,(.13,.25,.50))])
    d = u.n('Math', {0: z, 1: .18}, operation='ADD').outputs[0]
    px = u.n('Math', {0: s.outputs[0], 1: d}, operation='DIVIDE').outputs[0]; py = u.n('Math', {0: s.outputs[1], 1: d}, operation='DIVIDE').outputs[0]
    v = u.n('CombineXYZ', {0: px, 1: py, 2: 3.7}).outputs[0]
    m = u.rampa(u.sum(1.25, 9, v, .58), [(1-mraky,(0,0,0)),(min(.99,1.2-mraky),(1,1,1))])
    mx = u.n('Mix', {'Factor': m, 'A': nebe, 'B': (1.05,1.05,1.06,1)}, data_type='RGBA')
    fa = [i for i in mx.inputs if i.name=='A' and i.type=='RGBA'][0]; fb = [i for i in mx.inputs if i.name=='B' and i.type=='RGBA'][0]
    u.l(nebe, fa); fb.default_value = (1.05,1.05,1.06,1)
    out = [o for o in mx.outputs if o.type=='RGBA'][0]
    zem = u.n('Mix', {}, data_type='RGBA'); za=[i for i in zem.inputs if i.type=='RGBA']; 
    st = u.n('Math', {0: z, 1: -.01}, operation='LESS_THAN').outputs[0]
    u.l(st, zem.inputs['Factor']); u.l(out, za[0]); za[1].default_value = (.17,.19,.13,1)
    u.l(u.n('Background', {'Color': [o for o in zem.outputs if o.type=='RGBA'][0], 'Strength': sila*2}).outputs[0], u.n('OutputWorld').inputs[0])
    l = D.lights.new('slunce','SUN'); l.energy = slunce; l.angle = math.radians(uhel); l.color = (1,.945,.86)
    o = D.objects.new('slunce', l); bpy.context.collection.objects.link(o)
    e, a = math.radians(slunce_vyska), math.radians(slunce_smer)
    k = Vector((math.sin(a)*math.cos(e), -math.cos(a)*math.cos(e), math.sin(e)))
    o.rotation_euler = k.to_track_quat('Z','Y').to_euler(); return o

def kamera(odkud, kam, mm=50, clona=None, ostro=None):
    c = D.cameras.new('c'); c.lens = mm; o = D.objects.new('c', c); bpy.context.collection.objects.link(o)
    o.location = odkud; o.rotation_euler = (Vector(odkud)-Vector(kam)).to_track_quat('Z','Y').to_euler()
    if clona: c.dof.use_dof = True; c.dof.aperture_fstop = clona; c.dof.focus_distance = ostro or (Vector(odkud)-Vector(kam)).length
    bpy.context.scene.camera = o; return o

def svetlo(misto, kam, sila, velikost, barva=(1,1,1)):
    l = D.lights.new('p','AREA'); l.energy = sila; l.size = velikost; l.color = barva
    o = D.objects.new('p', l); bpy.context.collection.objects.link(o); o.location = misto
    o.rotation_euler = (Vector(misto)-Vector(kam)).to_track_quat('Z','Y').to_euler(); o.visible_camera = False; o.visible_glossy = False; return o

def pokoj(x0, x1, z0, z1, hl=3.2, zaves=True, sila=60, zed=(.70,.74,.70)):
    """Pokoj za oknem: stěny, podlaha, závěsy, obraz, lampa a kytka na parapetu."""
    st = mat("zed",zed,.9); pod = mat('podlaha',(.36,.22,.12),.5)
    y0=.3; n=z0-.85 if z0>2 else 0
    for a,b in (((x0-.8,y0+hl,n),(x1+.8,y0+hl+.05,n+2.9)),((x0-.85,y0,n),(x0-.8,y0+hl,n+2.9)),((x1+.8,y0,n),(x1+.85,y0+hl,n+2.9)),((x0-.8,y0,n+2.85),(x1+.8,y0+hl,n+2.9))): kvadr(a,b,st,0)
    kvadr((x0-.8,y0,n-.05),(x1+.8,y0+hl,n),pod,0)
    svetlo(((x0+x1)/2,y0+1.3,n+2.6),((x0+x1)/2,y0+2.2,n),sila,1.6,(1,.93,.84))
    if zaves:
        l = mat('latka',(.86,.85,.81),.95); u=U(l); tr=u.n('BsdfTranslucent',{'Color':(.9,.88,.82,1)}).outputs[0]; u.l(u.n('MixShader',{0:.5,1:u.b.outputs[0],2:tr}).outputs[0],[n for n in u.t.nodes if n.type=='OUTPUT_MATERIAL'][0].inputs[0])
        for strana,(a,b) in enumerate(((x0-.18,x0+(x1-x0)*.17),(x1-(x1-x0)*.17,x1+.18))[:1 if zaves=='vlevo' else 2]):
            N=260; V=[];F=[]
            for i in range(N+1):
                t=i/N; x=a+(b-a)*t; yy=.46+.035*math.sin(t*math.pi*2*6.5+strana)+.012*math.sin(t*41+1)
                V+= [(x,yy,n+.05),(x,yy*.97+.015,z1+.16)]
            for i in range(N): F.append((2*i,2*i+2,2*i+3,2*i+1))
            objekt('zaves',V,F,l,True)
    return st

def uloz(cesta):
    bpy.context.scene.render.filepath = cesta; bpy.ops.render.render(write_still=True)

def trava_mat(): 
    m = mat('trava',(.085,.17,.03),.95); u=U(m); k=u.souradnice()
    u.l(u.rampa(u.sum(3.5,6,k),[(.3,(.05,.115,.02)),(.7,(.13,.23,.045))]),u.b.inputs['Base Color']); return m

def travnik(x0,x1,y0,y1,z,kusu,sem=5,v=.07):
    """Stébla jako trojúhelníky."""
    g=np.random.default_rng(sem); kvadr((x0,y0,z-.1),(x1,y1,z),trava_mat(),0)
    P=np.stack([g.uniform(x0,x1,kusu),g.uniform(y0,y1,kusu),np.full(kusu,z)],-1); a=g.uniform(0,6.28,kusu); h=v*g.uniform(.5,1.3,kusu); s=.006*g.uniform(.7,1.5,kusu)
    d=np.stack([np.cos(a),np.sin(a),0*a],-1)*s[:,None]; n=np.stack([g.normal(0,.35,kusu)*h,g.normal(0,.35,kusu)*h,h],-1)
    V=np.stack([P-d,P+d,P+n],1).reshape(-1,3); F=np.arange(kusu*3).reshape(-1,3)
    return objekt('trava',V.tolist(),F.tolist(),listi_mat((.09,.19,.03)))

def strecha(x0,x1,y0,z0,hloubka,sklon,m,sir=.3,del_=.34):
    """Jedna střešní rovina z tašek: okap v (y0,z0), stoupá dozadu (+y)."""
    c,s=math.cos(math.radians(sklon)),math.sin(math.radians(sklon)); g=np.random.default_rng(2); V=[];F=[]; N=10
    rad=int(hloubka/c/del_)+1; sl=round((x1-x0)/sir)
    for r in range(rad):
        for i in range(sl):
            b=len(V); j=g.uniform(-.006,.006); x=x0+i*sir
            for t,(d,zd) in enumerate(((0,.035),(del_*1.12,.0))):
                for k in range(N+1):
                    u=k/N; prof=.045*math.sin(u*math.pi*2-.6) if u<.95 else .045*math.sin(.95*math.pi*2-.6)
                    D1=r*del_+d; h=prof+zd+j
                    V.append((x+u*sir*1.03,y0+D1*c-h*s,z0+D1*s+h*c))
            for k in range(N): F.append((b+k,b+k+1,b+N+2+k,b+N+1+k))
    o=objekt('tasky',V,F,m,True); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.014; return o

def tasky_mat():
    m=mat('tasky',(.50,.16,.07),.62); u=U(m); r=u.n('NewGeometry').outputs['Random Per Island']
    u.l(u.rampa(r,[(0,(.36,.10,.045)),(.5,(.50,.16,.07)),(1,(.60,.22,.10))]),u.b.inputs['Base Color'])
    u.l(u.hrbol(u.sum(60,4),.3,.004),u.b.inputs['Normal']); return m

def okap(x0,x1,y,z,m,r=.065):
    V=[];F=[];N=12
    for x in (x0,x1):
        for k in range(N+1): a=math.pi+k*math.pi/N; V.append((x,y+r*math.cos(a),z+r*math.sin(a)))
    for k in range(N): F.append((k,k+1,N+2+k,N+1+k))
    o=objekt('okap',V,F,m,True); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.004; valec((x0,y-r,z),(x1,y-r,z),.009,m,n=12)
    return o

def kopec(y, sirka, vyska, z, barva, sem=1):
    """Zalesněný hřeben na obzoru: mnoho malých korun na vlnitém hřbetu."""
    g=np.random.default_rng(sem); n=9000; x=g.uniform(-sirka,sirka,n); t=g.random(n)
    hreb=vyska*(.55+.25*np.sin(x/sirka*4+sem)+.2*np.sin(x/sirka*9+sem*2)); V=[];F=[]; kr=.95
    for i in range(n):
        b=len(V); r=kr*g.uniform(.6,1.3); c=(x[i],y+t[i]*3,z+hreb[i]*t[i]); h=r*g.uniform(1.0,2.6); k=7
        V.append((c[0],c[1],c[2]+h))
        for q in range(k): a=q*2*math.pi/k+g.uniform(0,.4); V.append((c[0]+r*.75*math.cos(a),c[1]+r*.75*math.sin(a),c[2]+h*.35))
        for q in range(k): a=q*2*math.pi/k; V.append((c[0]+r*.8*math.cos(a),c[1]+r*.8*math.sin(a),c[2]-h*.4))
        for q in range(k): F.append((b,b+1+q,b+1+(q+1)%k)); F.append((b+1+q,b+1+k+q,b+1+k+(q+1)%k,b+1+(q+1)%k))
    m=mat('les%d'%sem,barva,.95); u=U(m); r=u.n('NewGeometry').outputs['Random Per Island']; u.l(u.rampa(r,[(0,tuple(c*.75 for c in barva)),(1,tuple(c*1.25 for c in barva))]),u.b.inputs['Base Color'])
    objekt('les',V,F,m,True)
