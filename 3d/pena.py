# Mýdlová pěna na skle jako poloprůhledný obrázek: film, oblouky od rozmyváku, bublinky a stékající kapky.
import numpy as np, sys
from PIL import Image, ImageDraw, ImageFilter
W,H=1200,1000; g=np.random.default_rng(7); S=2
def sum_(sx,sy,okt=5):
    v=np.zeros((H,W)); a=1
    for o in range(okt):
        n=g.random((max(2,int(H/sy*2**o))+3,max(2,int(W/sx*2**o))+3)).astype(np.float32)
        v+=a*np.asarray(Image.fromarray(n).resize((W,H),Image.BICUBIC)); a*=.5
    v-=v.min(); return v/v.max()
y,x=np.mgrid[0:H,0:W].astype(np.float32)
# oblouky: vzdálenost od středů tahů rozmyváku, pootočená šumem
tah=np.zeros((H,W)); w=sum_(300,300,3)*60
for cx,cy,r0 in ((300,1100,420),(900,1150,520),(600,-300,620),(100,-200,500),(1150,-100,480)):
    r=np.hypot(x-cx,y-cy)+w; p=np.exp(-((r-r0)/150)**2); tah=np.maximum(tah,p*.9)
film=.50+.34*sum_(420,300)+.14*tah+.12*sum_(14,700,3)
al=np.clip(film,0,.97); jas=.80+.12*sum_(260,200)+.10*tah
im=Image.new('L',(W*S,H*S),0); d=ImageDraw.Draw(im); im2=Image.new('L',(W*S,H*S),0); d2=ImageDraw.Draw(im2)
hust=sum_(260,220,4)
n=0
while n<11000:
    a,b=g.random(2); 
    if hust[int(b*H*.999),int(a*W*.999)]<g.uniform(.40,.72): continue
    n+=1; r=S*(.8+g.random()**4*15); X,Y=a*W*S,b*H*S
    d2.ellipse((X-r,Y-r,X+r,Y+r),fill=int(g.uniform(40,110))); d.ellipse((X-r,Y-r,X+r,Y+r),outline=int(g.uniform(150,255)),width=max(1,int(S*.6)))
    if r>S*3: q=r*.42; d.ellipse((X-q-r*.18,Y-q-r*.28,X-q+r*.2,Y-q+r*.1),fill=255)
# stékající pramínky
d3=ImageDraw.Draw(im2)
for _ in range(46):
    X=g.random()*W*S; Y=g.random()*H*S*.7; t=S*g.uniform(1.2,3.2)
    for k in range(int(g.uniform(60,330))): X+=g.normal(0,.35); Y+=S; d3.ellipse((X-t,Y-t,X+t,Y+t),fill=150)
    d3.ellipse((X-t*1.9,Y-t*1.5,X+t*1.9,Y+t*2.6),fill=210)
R=np.asarray(im.resize((W,H),Image.LANCZOS))/255; B=np.asarray(im2.filter(ImageFilter.GaussianBlur(S*.5)).resize((W,H),Image.LANCZOS))/255
al=np.clip(al+.25*R+.16*B,0,.985); L=np.clip(jas+.30*R+.05*B-.05*(1-R)*(B>.1),0,1)
rgb=np.stack([L*.965,L*.99,L*.985],-1)
Image.fromarray((np.dstack([rgb,al])*255).clip(0,255).astype('uint8'),'RGBA').save(sys.argv[1])
