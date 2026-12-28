import numpy as np,io,cairosvg,sys
sys.path.insert(0,'/tmp/art')
from PIL import Image,ImageFilter
W,H=1100,1600
a=Image.open('vollur.png').convert('RGBA'); y,x=np.mgrid[0:H,0:W].astype(float)
t=np.clip(y/(H*.55),0,1)[...,None]; c=lambda h:np.array([int(h[i:i+2],16)/255 for i in(0,2,4)])
sky=c('0a4a2a')*(1-t)**1+c('5ccf6a')*t; sky=np.where(t<.6,c('0a4a2a')+(c('1c9a4c')-c('0a4a2a'))*t/.6,c('1c9a4c')+(c('b9ea7a')-c('1c9a4c'))*(t-.6)/.4)
a_=np.asarray(a.filter(ImageFilter.GaussianBlur(3.6))).astype(float)/255; al=a_[...,3:]; rgb=a_[...,:3]; gr=(rgb.mean(-1,keepdims=True)*np.array([.75,1.1,.8])); m=np.clip((1192-y)/12,0,1)[...,None]*np.clip((y-640)/40,0,1)[...,None]; rgb=rgb*(1-m)+(rgb*.62+gr*.38)*.66*m; im=sky*(1-al)+rgb*al
cx,cy=550,950; an=np.arctan2(y-cy,x-cx); d=np.hypot(x-cx,y-cy)
g=(np.clip(np.sin(an*17+.6)*3,-1,1)*.5+.5)*np.exp(-d/620)*.20*np.clip(d/150,0,1)
g+=np.exp(-(d/360)**2)*.42
im=1-(1-im)*(1-g[...,None]*np.array([1,.93,.45]))
for lx,ly in eval(sys.argv[1]):
    q=np.hypot(x-lx,y-ly); im=1-(1-im)*(1-(np.exp(-(q/75)**2)*.75+np.exp(-q/170)*.35)[...,None]*np.array([1,.98,.75]))
im*=(1-.45*np.clip((d-420)/900,0,1)**1.3)[...,None]
Image.fromarray((np.clip(im,0,1)*255).astype('uint8')).save('/tmp/vollur.png')
