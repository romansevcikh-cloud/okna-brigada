# Z renderů ve složce r/ udělá obrázky pro web. Chybějící rendery přeskočí.
import os, sys, numpy as np
from PIL import Image, ImageFilter, ImageOps
from ton import tep
R,W='r/',sys.argv[1]+'/'; os.makedirs(W,exist_ok=True)
ma=lambda *f: all(os.path.exists(R+x) for x in f)
def uloz(im,jm,q=80): im.save(W+jm+'.webp',quality=q,method=6); print(jm,im.size,os.path.getsize(W+jm+'.webp')//1024,'kB')
# Jemné zrno, aby komprese neudělala na hladké omítce čtverce.
def zrno(im): a=np.asarray(im).astype(np.float32); g=np.random.default_rng(1).normal(0,1.6,a.shape[:2])[...,None]; return Image.fromarray((a+g).clip(0,255).astype('uint8'))
for a,b in (('uvod-s0','uvod-sirka'),('uvod-v0','uvod-vyska')):
    if ma(a+'.png'): uloz(zrno(tep(Image.open(R+a+'.png').convert('RGB'))),b,80)
for a,b,q in (('venku','venku',78),('terasa-spina','terasa-spina',74),('terasa-cista','terasa-cista',74)):
    if ma(a+'.png'): uloz(tep(Image.open(R+a+'.png').convert('RGB')),b,q)
if ma('uvnitr.png','popredi.png'):
    u=np.asarray(Image.open(R+'uvnitr.png').convert('RGB')).copy(); r=u[866:884]; r[r.max(-1)<60]=(118,117,112); u=Image.fromarray(u) # černá škvíra mezi rámem a parapetem
    uloz(tep(u),'uvnitr',78); p=tep(u); p.putalpha(Image.open(R+'popredi.png').getchannel('A')); uloz(p.crop((1030,250,1450,890)),'popredi',80)
if ma('dum.png'): d=Image.open(R+'dum.png'); q=tep(d.convert('RGB')); q.putalpha(d.getchannel('A')); uloz(q,'dum',80)
if ma('sterka.png'): uloz(Image.open(R+'sterka.png'),'sterka',88)
if ma('pena.png'): Image.open(R+'pena.png').resize((900,750),Image.LANCZOS).save(W+'pena.webp',quality=42,alpha_quality=55,method=6)
# stín stromu: o kolik je zeď ve stínu tmavší
for s,jm in (('s','stin-sirka'),('v','stin-vyska')):
    if not ma(f'uvod-{s}1.png',f'uvod-{s}2.png'): continue
    a,b=[np.asarray(Image.open(R+f'uvod-{s}{i}.png').convert('RGB')).astype(np.float32)+1 for i in (1,2)]
    al=1-(a/b).mean(-1); al=np.clip((al-.03)/.97,0,1)
    im=np.zeros((*al.shape,4),np.uint8); im[...,:3]=(40,62,66); im[...,3]=np.clip(al*1.15*255,0,200)
    uloz(Image.fromarray(im,'RGBA').filter(ImageFilter.GaussianBlur(.8)),jm,60)
# okna: sytý výřez otvoru, kolem něj jen stín
for o in ('o1','o2','o3','o4'):
    if not ma(o+'.png',o+'-zed.png'): continue
    a=np.asarray(tep(Image.open(R+o+'.png').convert('RGB'))).astype(np.float32); z=np.asarray(tep(Image.open(R+o+'-zed.png').convert('RGB')).filter(ImageFilter.GaussianBlur(3))).astype(np.float32)
    h,w=a.shape[:2]; m=int(.16*220); al=np.clip(1-(a/z).mean(-1)-.025,0,1); rgb=np.zeros_like(a); rgb[:]=(30,44,46)
    al=al*1.25
    # otvor a parapet pod ním zůstávají celé
    rgb[m-2:h-m+2,m-2:w-m+2]=a[m-2:h-m+2,m-2:w-m+2]; al[m-2:h-m+2,m-2:w-m+2]=1
    p=slice(h-m,h-m+12); q=slice(m-6,w-m+6); rgb[p,q]=a[p,q]; al[p,q]=1
    uloz(Image.fromarray(np.dstack([rgb,np.clip(al,0,1)*255]).astype('uint8'),'RGBA'),o,82)


# Pruh trávy na pokračování trávníku do stran: kousek z obrázku domu a jeho zrcadlo, takže navazuje sám na sebe.
dum = Image.open(f'{sys.argv[1]}/dum.webp')
kus = dum.crop((0, dum.height - 22, 250, dum.height))
trava = Image.new('RGBA', (500, 22))
trava.paste(kus, (0, 0))
trava.paste(ImageOps.mirror(kus), (250, 0))
trava.save(f'{sys.argv[1]}/trava.webp', quality=85)
