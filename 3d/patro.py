# Scéna pro film: dům zdola, okno v patře a kamera. Sdílí ji film_podklad.py a film.py.
from dilna import *

OKNO = (-.85, .85, 3.35, 4.75)
SIRKA, VYSKA = 1920, 1080

def dum(vzorku, uplny=True):
    """Postaví dům. Neúplný nemá stromy, pokoj a střechu, stačí pro stíny stěrky. Vrátí scénu, materiály a skla."""
    s = nova(SIRKA, VYSKA, vzorku, .62); M = materialy(); x0, x1, z0, z1 = OKNO
    stena(-4.2, 1.75, -.2, 5.35, [OKNO, (-3.6,-2.2,3.35,4.75), (-.85,.85,.75,2.15)], .34, M['omitka'])
    kvadr((1.41,.34,-.2), (1.75,7,5.35), M['omitka'], 0)
    skla = okno(*OKNO, M, sklo=uplny); parapet(x0, x1, z0, M)
    obloha(40, -38, .40, .56, 5.2, .6)
    c = Vector((1.88,-4.1,2.32)); kamera(c, (.12,0,3.95), 38)
    if not uplny: return s, M, skla
    pokoj(x0, x1, z0-.02, z1, 2.6, True, 5, (.10,.12,.13))
    okno(-3.6, -2.2, 3.35, 4.75, M); parapet(-3.6, -2.2, 3.35, M); kvadr((-3.9,.32,3.1), (-1.9,.34,5), mat('tma',(.05,.06,.07),.9), 0)
    okno(-.85, .85, .75, 2.15, M); parapet(-.85, .85, .75, M)
    strecha(-4.4, 1.9, -.52, 5.32, 3.4, 38, tasky_mat())
    drevo = mat('podbiti', (.82,.83,.81), .6); kvadr((-4.4,-.5,5.24), (2.0,.1,5.28), drevo, .003); kvadr((-4.4,-.52,5.22), (2.0,-.49,5.40), drevo, .003)
    okap(-4.5, 2.05, -.60, 5.34, M['plech']); valec((1.62,-.60,5.27), (1.62,-.09,4.95), .045, M['plech']); valec((1.62,-.09,4.97), (1.62,-.09,0), .045, M['plech'])
    L = listi_mat(); K = kura()
    bez_stromu = set(D.objects)
    strom(-5.6, -6.0, -1, 7.6, .5, 9000, L, K, 5, .15)
    for o in set(D.objects) - bez_stromu: o.visible_glossy = False  # stín na zdi ano, odraz ve skle ne: takhle zblízka by v něm listy visely bez větví
    for i, (x, y, v) in enumerate(((10.4,9,9),(14.5,15,11),(6,20,10),(-9,-22,9),(3,-26,9),(9,-24,8),(-3,-27,9),(15,-20,9))): strom(x, y, -1, v, .34, 30000, L, K, 30+i, .17)
    kvadr((-60,-60,-.3), (60,60,-.2), mat('zem',(.13,.145,.10),.95), 0)
    return s, M, skla
