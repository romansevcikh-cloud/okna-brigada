import sys
from dilna import *
s=nova(900,620,int(sys.argv[1]),.5); s.render.film_transparent=True; s.render.image_settings.color_mode='RGBA'; M=materialy(); sterka(M,.45)
obloha(40,-38,.5,.5,4.2,1.5); svetlo((.6,-1.2,.8),(0,0,-.1),14,.7)
c=kamera((0,-3,.2),(0,0,-.118),50); c.data.type='ORTHO'; c.data.ortho_scale=.50; uloz(sys.argv[2])
