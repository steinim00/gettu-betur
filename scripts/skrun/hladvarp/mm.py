import sys,numpy as np;sys.path.insert(0,'/home/claude/turbo');import tala,os
from maela import f0
for r in('bella','emma','leo','sam'):
    R=tala.rodd(r,None)
    for i,t in enumerate(['Mm-hm.','Yeah.','Right.','Mm-hm.']):
        b=None
        for fr in range(3):
            a=tala.segja(t,R,30+i*5+fr,.8,hamark=40);d=len(a)/24000
            if b is None or abs(d-.7)<abs(b[0]-.7):b=(d,a)
        np.save(f'/home/claude/rodd/hlad/mm-{r}-{i}.npy',b[1].astype(np.float32));print(r,t,round(b[0],2),f0(b[1]),flush=True)
