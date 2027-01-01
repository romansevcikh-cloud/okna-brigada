# film.py <vzorku> <podklad> <kam> <od> <do>: stěrka na tyči myje okno v patře, 24 snímků za vteřinu
# Dům se nehýbe, proto se v každém snímku kreslí jen stěrka, její stín a odraz a složí se na podklad z film_podklad.py.
import os, sys
from patro import *
from bpy_extras.object_utils import world_to_camera_view
from PIL import Image
from scipy import ndimage

vzorku, podklad, kam, od, do = int(sys.argv[1]), sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5])
SKLO_Y = .144
s, M, skla = dum(vzorku, uplny=False)
zdi = [o for o in D.objects if o.type == 'MESH']
na_skle = [objekt('na_skle', [(g[0],.138,g[2]), (g[1],.138,g[2]), (g[1],.138,g[3]), (g[0],.138,g[3])], [(0,1,2,3)], M['ram']) for g in skla]  # zachytí stín tyče na pěně
x0, x1, z0, z1 = OKNO

# --- stěrka na tyči ---
sirka = (skla[0][1]-skla[0][0])/2 + .012
hlava = sterka(M, sirka*.96)
for o in list(hlava.children)[3:]: D.objects.remove(o)  # rukojeť nahradí tyč
dily = [valec((0,0,0), (0,0,1), r, m, n=24) for r, m in ((.024,M['cerna']),(.019,M['hlinik']),(.014,M['cerna']))]
spoje = [valec((0,0,0), (0,0,.07), r, M['zelena'], n=24) for r in (.030,.025)]
NA_SKLE = .128
NAHORU, DOLU = skla[0][3]-.01, skla[0][2]+.012

# Dráha středu gumy: čas, x, z, y. Čtyři tahy shora dolů, mezi nimi klidný návrat nahoru.
draha = [(0, -.1, 1.35, -.75)]; cas = 1.25
for g in skla:
    for ctvrt in (.25, .75):
        x = g[0]+(g[1]-g[0])*ctvrt
        draha += [(cas, x, NAHORU, NA_SKLE-.05 if len(draha) > 1 else -.12), (cas+.12, x, NAHORU, NA_SKLE), (cas+.86, x, DOLU, NA_SKLE), (cas+.98, x, DOLU+.05, NA_SKLE-.06)]
        cas += 1.5
draha.append((cas+.55, .25, 1.2, -.9))

def bod(t):
    for a, b in zip(draha, draha[1:]):
        if a[0] <= t <= b[0]:
            q = (t-a[0])/(b[0]-a[0]); q = q*q*(3-2*q)
            return [a[i]+(b[i]-a[i])*q for i in (1,2,3)]
    return list(draha[0 if t < 0 else -1][1:])

ruce = lambda x: Vector((x*.35+.25, -2.5, -.3))

def nastav(t):
    """Postaví stěrku a tyč, jak jsou v čase t. Vrátí kloub, kde tyč začíná."""
    x, z, y = bod(t); R = ruce(x); smer = (R-Vector((x,y,z))).normalized()
    hlava.location = (x,y,z); hlava.rotation_euler = (math.atan2(-smer.y,-smer.z)*.45-.15, 0, 0)
    bpy.context.view_layer.update()
    kloub = hlava.matrix_world@Vector((0,-.045,-.075)); delka = (R-kloub).length; sm = (R-kloub).normalized(); q = (-sm).to_track_quat('Z','Y')
    a, b = delka*.36, delka*.70
    for o, p, d in zip(dily, (R, kloub+sm*(b+.05), kloub+sm*(a+.05)), (delka-b, b-a+.05, a+.05)): o.location = p; o.rotation_quaternion = q; o.scale = (1,1,d)
    for o, p in zip(spoje, (b, a)): o.location = kloub+sm*(p+.035); o.rotation_quaternion = q
    return kloub

# Klíče v každém snímku, aby Cycles uměl rozmazat pohyb.
bpy.context.preferences.edit.keyframe_new_interpolation_type = 'LINEAR'
for o in dily+spoje: o.rotation_mode = 'QUATERNION'
for f in range(od-1, do+1):
    nastav(f/24)
    for o in [hlava, *dily, *spoje]:
        o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_euler' if o is hlava else 'rotation_quaternion', frame=f); o.keyframe_insert('scale', frame=f)
s.render.use_motion_blur = True; s.render.motion_blur_shutter = .5

# Zrcadlový obraz stěrky za sklem, z něj vznikne odraz.
zrcadlo = D.objects.new('zrcadlo', None); bpy.context.collection.objects.link(zrcadlo)
zrcadlo.scale = (1,-1,1); zrcadlo.location = (0,2*SKLO_Y,0)
predmet = [*hlava.children, *dily, *spoje]
obraz = D.collections.new('stroj')
for o in [hlava, *predmet]: obraz.objects.link(o)
zrcadlo.instance_type = 'COLLECTION'; zrcadlo.instance_collection = obraz

# --- vrstvy ---
s.render.film_transparent = True; s.render.use_persistent_data = False; s.render.use_border = s.render.use_crop_to_border = True
s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_mode = 'RGBA'
DOCASNY = f'/tmp/vrstva{od}.exr'
def nacti(cesta):
    im = D.images.load(cesta); w, h = im.size; a = np.empty(w*h*im.channels, np.float32); im.pixels.foreach_get(a); D.images.remove(im)
    return a.reshape(h, w, -1)  # řádky odspodu jako v Blenderu
def vrstva(druh):
    s.cycles.use_denoising = druh != 'odraz'; s.cycles.samples = {'nastroj': vzorku, 'stin': vzorku//2, 'odraz': 8}[druh]; s.cycles.use_adaptive_sampling = False
    for o in zdi: o.is_holdout = druh != 'stin'; o.is_shadow_catcher = druh == 'stin'
    for o in na_skle: o.is_shadow_catcher = True; o.hide_render = druh != 'stin'
    for o in predmet: o.visible_camera = druh != 'stin'
    zrcadlo.hide_render = druh != 'odraz'
    s.render.resolution_percentage = 50 if druh == 'stin' else 100; s.cycles.max_bounces = 2 if druh == 'stin' else 8  # stín je měkký, stačí mu poloviční rozlišení
    uloz(DOCASNY); return nacti(DOCASNY)

kamera_ = s.camera
def na_obraz(b): q = world_to_camera_view(s, kamera_, Vector(b)); return q.x*SIRKA, q.y*VYSKA
def vyrez(f):
    """Část obrazu se stěrkou, tyčí, stínem a odrazem."""
    body = []
    for t in (f-.5, f, f+.5):
        x, z, y = bod(t/24); kloub = Vector((x, y-.06, z-.06))
        h = [Vector((x+dx, y+dy, z+dz)) for dx in (-sirka/2-.03, sirka/2+.03) for dy in (-.1,.02) for dz in (-.16,.05)] + [kloub.lerp(ruce(x), i/60) for i in range(61)]
        for b in h: body += [b, b-SLUNCE*((b.y-.14)/SLUNCE.y), b-SLUNCE*(b.y/SLUNCE.y), Vector((b.x, 2*SKLO_Y-b.y, b.z))]
    q = [world_to_camera_view(s, kamera_, b) for b in body]; q = [p for p in q if p.z > .3 and -.1 < p.x < 1.1 and -.1 < p.y < 1.1]
    if not q: return None
    l, p, d, h = max(0,min(b.x for b in q)-.02), min(1,max(b.x for b in q)+.02), max(0,min(b.y for b in q)-.02), min(1,max(b.y for b in q)+.02)
    return (l, p, d, h) if p-l > .01 and h-d > .01 else None  # užší výřez Blender nevykreslí
e, a = math.radians(40), math.radians(-38); SLUNCE = Vector((math.sin(a)*math.cos(e), -math.cos(a)*math.cos(e), math.sin(e)))

# --- pěna, kterou stěrka stírá ---
MW, MH = 1360, 1120  # maska okna zepředu
maska = np.ones((MH,MW), np.float32); hotovo = -1/24
def setri(do_t):
    global hotovo
    while hotovo < do_t:
        hotovo += 1/480; x, z, y = bod(hotovo)
        if y < NA_SKLE-.004: continue
        g = min(skla, key=lambda g: abs((g[0]+g[1])/2-x)); X = lambda v: int((v-x0)/(x1-x0)*MW); Z = lambda v: int((v-z0)/(z1-z0)*MH)
        maska[max(0,Z(z-.05 if z < DOLU+.01 else z)):Z(z+.06 if z > NAHORU-.06 else z+.03), max(0,X(max(x-sirka/2, g[0]-.02))):X(min(x+sirka/2, g[1]+.02))] = 0
rohy = [na_obraz((x,.138,z)) for x, z in ((x0,z0),(x1,z0),(x1,z1),(x0,z1))]
A = []; B = []
for (u_, v_), (x, y) in zip(((0,0),(MW,0),(MW,MH),(0,MH)), rohy):
    A += [[x,y,1,0,0,0,-u_*x,-u_*y],[0,0,0,x,y,1,-v_*x,-v_*y]]; B += [u_,v_]
PERSPEKTIVA = np.linalg.solve(np.array(A), np.array(B))
def do_obrazu(m): return np.asarray(Image.fromarray(m).transform((SIRKA,VYSKA), Image.PERSPECTIVE, PERSPEKTIVA, Image.BILINEAR))
tabule = np.zeros((MH,MW), np.float32)
for g in skla: tabule[int((g[2]-z0)/(z1-z0)*MH):int((g[3]-z0)/(z1-z0)*MH), int((g[0]-x0)/(x1-x0)*MW):int((g[1]-x0)/(x1-x0)*MW)] = 1
tabule_zepredu = tabule; tabule = do_obrazu(tabule)[...,None]

def bez_osamelych_listu(a, zelena):
    """V odrazu nechá v každé tabuli jen korunu a listy, které visí samy, překryje okolním nebem."""
    casti, _ = ndimage.label(zelena); kolik = np.bincount(casti.ravel()); pryc = (kolik[casti] < 400) & zelena
    pryc = ndimage.binary_dilation(pryc, iterations=5) & ~(zelena & ~pryc) & ve_skle; okoli = (~ndimage.binary_dilation(zelena, iterations=5) & ve_skle).astype(np.float32)
    vaha = ndimage.gaussian_filter(okoli, 5)+1e-6; nebe = np.dstack([ndimage.gaussian_filter(a[...,k]*okoli, 5)/vaha for k in range(3)])
    return np.where((pryc & (vaha > .02))[...,None], nebe, a)
r_, g_, b_ = np.moveaxis(nacti(os.path.abspath(f'{podklad}/cisto.exr'))[...,:3], -1, 0)
dole = np.zeros_like(tabule_zepredu); dole[:int(.27*MH), :int(.84*MW)] = 1  # strom je jen dole, závěs vpravo se nesmí splést s listy
ve_skle = do_obrazu(dole*ndimage.binary_erosion(tabule_zepredu, iterations=9).astype(np.float32)) > .5
zelena = ndimage.binary_closing((g_ > b_*1.05) & (g_ > r_*1.02) & ve_skle, iterations=1)

# Řídká pěna prosvítá víc než hustá, ať je za ní vidět sklo.
hustota = np.asarray(Image.open('r/pena.png').getchannel('A').transpose(Image.FLIP_TOP_BOTTOM).resize((MW,MH)), np.float32)/255
hustota = do_obrazu(.22+.78*np.clip((hustota-.62)/.36, 0, 1)**1.5)[...,None]

cisto, pena = (bez_osamelych_listu(nacti(os.path.abspath(f'{podklad}/{n}.exr'))[...,:3], zelena) for n in ('cisto','pena'))
pena = cisto+(pena-cisto)*hustota
# Zeď na slunci a ve stínu: stín stěrky nesmí být tmavší než stín, který na zdi už je.
na_slunci = np.median(cisto[250:330,1400:1500], (0,1))
vysledek = D.images.new('vysledek', SIRKA, VYSKA, float_buffer=True); pixely = np.ones((VYSKA,SIRKA,4), np.float32)
s_ven = s.copy(); s_ven.render.image_settings.file_format = 'PNG'; s_ven.render.image_settings.color_mode = 'RGB'
os.makedirs(kam, exist_ok=True)

for f in range(0, do):
    casti = []
    for t in (f-.19, f-.06, f+.06, f+.19): setri(t/24); casti.append(maska.copy())
    if f < od: continue
    m = do_obrazu(np.mean(casti, 0))[...,None]; obr = cisto*(1-m)+pena*m; v = vyrez(f)
    if v:
        s.frame_set(f); r = s.render; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = v
        stin = vrstva('stin')[...,3]; nastroj = vrstva('nastroj'); odraz = vrstva('odraz')[...,3:]
        h, w = nastroj.shape[:2]; stin = np.asarray(Image.fromarray(stin).resize((w,h), Image.BICUBIC))[...,None]; X, Y = int(v[0]*SIRKA), int(v[2]*VYSKA); okoli = np.s_[Y:Y+h, X:X+w]
        b = obr[okoli]; na_penu = 1-(1-m[okoli])*tabule[okoli]  # na čistém skle stín není vidět
        b = b*(1-.6*np.clip(odraz-nastroj[...,3:],0,1)*tabule[okoli]*(1-m[okoli]))
        b = np.maximum(b*(1-stin*na_penu), np.minimum(b, na_slunci*(1-stin.max())))
        obr[okoli] = b*(1-nastroj[...,3:])+nastroj[...,:3]
    pixely[...,:3] = obr; vysledek.pixels.foreach_set(pixely.ravel()); vysledek.save_render(f'{kam}/{f:04d}.png', scene=s_ven)
    print('SNIMEK', f, v, flush=True)
print('CELKEM', int((draha[-1][0]+.45)*24))
