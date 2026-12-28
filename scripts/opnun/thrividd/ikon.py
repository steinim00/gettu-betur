import sys; sys.path.insert(0,'/tmp/art')
import numpy as np
from PIL import Image,ImageDraw,ImageFilter,ImageFont
S=1024
def lag(*n):
    a=None
    for x in n:
        i=Image.open(f'/tmp/art/tri/{x}.png').convert('RGBA')
        if a is None:a=Image.new('RGBA',i.size)
        a.alpha_composite(i)
    return a
def bak():
    y,x=np.mgrid[0:S,0:S].astype(float); cx,cy=512,560; an=np.arctan2(y-cy,x-cx); d=np.hypot(x-cx,y-cy)
    k=np.clip(np.sin(an*11+.5)*d*.09,-.5,.5)+.5
    a=np.array([0x0d,0x6e,0x35]);b=np.array([0x18,0x98,0x4b]); im=a*(1-k[...,None])+b*k[...,None]
    im=im+(np.exp(-(d/420)**2)*70)[...,None]*np.array([.8,1,.3]); im*=(1-.35*np.clip((d-380)/420,0,1))[...,None]
    return Image.fromarray(np.clip(im,0,255).astype('uint8')).convert('RGBA')
def gera(l,bx):  # bx: x0,y0,hlið í teikniseiningum (-50..550, 0..880)
    q=l.width/600; x0,y0,h=bx; c=l.transform((S,S),Image.AFFINE,(h*q/S,0,(x0+50)*q,0,h*q/S,y0*q),Image.BICUBIC) if 0 else l.crop((int((x0+50)*q),int(y0*q),int((x0+50+h)*q),int((y0+h)*q))).resize((S,S),Image.LANCZOS)
    o=bak(); sk=Image.new('RGBA',(S,S),(2,30,14,0)); sk.putalpha(c.getchannel('A').filter(ImageFilter.GaussianBlur(26)).point(lambda v:int(v*.55))); o.alpha_composite(sk.crop((0,0,S,S-18)),(0,18)); o.alpha_composite(c); return o.convert('RGB')
A=gera(lag('bikar'),(-9,318,535)); B=gera(lag('bikar'),(88,330,352)); C=gera(lag('bikar','bjalla','hnottur'),(-22,333,550))
nu=Image.open('vefur/ikon/ikon-512.png').convert('RGB').resize((S,S))
for n,i in zip('ABC',(A,B,C)): i.save(f'/tmp/ikon-{n}.png')
W=Image.new('RGB',(1560,860),'#f3f1ec'); d=ImageDraw.Draw(W); import glob
F=lambda s:ImageFont.truetype([f for f in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'DejaVuSans-Bold' in f or 'LiberationSans-Bold.' in f][0],s)
def hol(i,s):
    i=i.resize((s,s),Image.LANCZOS); m=Image.new('L',(s*4,s*4)); ImageDraw.Draw(m).rounded_rectangle((0,0,s*4,s*4),s*4*.225,fill=255); return i,m.resize((s,s),Image.LANCZOS)
for k,(t,i) in enumerate([('Núna',nu),('1. Allur bikarinn',A),('2. Andlitið',B),('3. Öll þrjú',C)]):
    x=60+k*375; a,m=hol(i,315); W.paste(a,(x,110),m); d.text((x+157,60),t,font=F(28),fill='#1d1a16',anchor='mm')
d.rounded_rectangle((60,490,1500,800),40,fill='#27453a')
for k,i in enumerate((nu,A,B,C)):
    x=60+k*375+157; a,m=hol(i,150); W.paste(a,(x-75,545),m); d.text((x,735),'GB',font=F(26),fill='white',anchor='mm')
W.save('/tmp/logo-tillogur.png')
# --- valin útgáfa: hvert lag sett sér
def setja(st):  # st: heildarstærð miðað við reitinn
    c=Image.new('RGBA',(S,S))
    for n,cx,cy,k in (('bikar',512,455,1.70),('bjalla',268,690,1.72),('hnottur',770,712,1.80)):
        i=lag(n); i=i.crop(i.getbbox()); q=lag('bikar').width/600; w=int(i.width/q*k*st); h=int(i.height/q*k*st); i=i.resize((w,h),Image.LANCZOS)
        x=int(512+(cx-512)*st-w/2); y=int(512+(cy-512)*st-h/2)
        if n!='bikar':
            sk=Image.new('RGBA',(S,S),(40,20,0,0)); m=Image.new('L',(S,S)); m.paste(i.getchannel('A'),(x+6,y+14)); sk.putalpha(m.filter(ImageFilter.GaussianBlur(16)).point(lambda v:int(v*.5))); 
            c.alpha_composite(sk)
        t=Image.new('RGBA',(S,S)); t.paste(i,(x,y)); c.alpha_composite(t)
    o=bak(); s2=Image.new('RGBA',(S,S),(2,30,14,0)); m=Image.new('L',(S,S)); m.paste(c.getchannel('A'),(0,18)); s2.putalpha(m.filter(ImageFilter.GaussianBlur(26)).point(lambda v:int(v*.55))); o.alpha_composite(s2); o.alpha_composite(c); return o.convert('RGB')
f=setja(1.0); hl=setja(.72); f.save('/tmp/ikon-full.png'); hl.save('/tmp/ikon-heil.png')
W=Image.new('RGB',(1300,520),'#27453a')
a,m=hol(f,440); W.paste(a,(40,40),m)
h=hl.resize((440,440),Image.LANCZOS); m=Image.new('L',(1760,1760)); ImageDraw.Draw(m).ellipse((176*.0+0,0,1760,1760),fill=255); W.paste(h,(520,40),m.resize((440,440)))
a,m=hol(f,150); W.paste(a,(1050,60),m); h=hl.resize((150,150),Image.LANCZOS); W.paste(h,(1050,280),Image.new('L',(150,150),0) if 0 else m)
W.save('/tmp/logo-3.png')
