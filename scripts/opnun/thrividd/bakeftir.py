import numpy as np
from PIL import Image,ImageFilter
a=np.asarray(Image.open('/tmp/art/tri/bak.png').convert('RGB').filter(ImageFilter.GaussianBlur(3))).astype(float)/255
y,x=np.mgrid[0:1600,0:1600]; d=np.hypot(x-800,(y-1080)*.85)
v=1.12-.62*np.clip((d-250)/1150,0,1)**1.2; g=np.exp(-(d/430)**2)[...,None]*np.array([.34,.30,.02])
a=np.clip(a*v[...,None]+g*(.35+a),0,1); a+=np.random.default_rng(1).normal(0,.0015,a.shape)
o=Image.fromarray((np.clip(a,0,1)*255).round().astype('uint8')); o.save('/tmp/b.png'); o.save('/home/claude/gettu-betur/vefur/ikon/opnun/svid.webp',quality=84,method=6)
