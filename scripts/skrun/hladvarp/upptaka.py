import sys,re,json,time,hashlib,os,difflib;sys.path.insert(0,'/home/claude/turbo')
import tala,numpy as np;from maela import f0
from faster_whisper import WhisperModel
W=WhisperModel('base.en',compute_type='int8',cpu_threads=2);C='/home/claude/rodd/hlad/';os.makedirs(C,exist_ok=True);t0=time.time()
SMA={'you are':"you're"};N=lambda t:re.sub(r'\b(ha|haha|hahaha|oh|mm)\b','',re.sub(r"[^a-z0-9 ]",'',re.sub(r'\[[^\]]*\]','',t).lower().replace('-',' ').replace('…',' '))).split()
TAL={'44':'forty four','24':'twenty four','12':'twelve','10000':'ten thousand','15000':'fifteen thousand','1000':'a thousand','1630s':'sixteen thirties','144':'a hundred and forty four','200':'two hundred','13':'thirteen','11':'eleven','1':'one','6':'six','2':'two','10':'ten','8th':'eighth','18':'eighteen','1872':'eighteen seventy two','1926':'nineteen twenty six','1637':'sixteen thirty seven'}
import subprocess
sys.path.insert(0,'/home/claude/gettu-betur/scripts/skrun')
from framburdur import enska
def villa(a,texti):
    b=np.interp(np.arange(0,len(a),1.5),np.arange(len(a)),a).astype(np.float32);h=' '.join(s.text for s in W.transcribe(b,beam_size=1)[0]);x=N(enska(texti));y=N(h.replace(',',''));y=' '.join(TAL.get(z,z) for z in y).split();x=' '.join(TAL.get(z,z) for z in x).split()
    return 1-difflib.SequenceMatcher(None,''.join(x),''.join(y)).ratio() if x else 0,h
lykill=lambda r,t:C+hashlib.md5(f'{r}|{t}'.encode()).hexdigest()+'.npy'
if __name__=='__main__':
    for b in open('/home/claude/verk/hlad.txt').read().split('## ')[1:]:
        h,*l=b.strip().split('\n');k,rA,rB=[x.strip() for x in h.split('|')][:3]
        for x in l:
            q,t=x.split(': ',1);t=re.sub(r'\{[^|]*\|([^}]*)\}',r'\1',t);r=rA if q[0]=='A' else rB;f=lykill(r,t)
            if os.path.exists(f):continue
            if time.time()-t0>float(sys.argv[1]):print('meira eftir');sys.exit()
            R=tala.rodd(r,None);bestur=None;tt=enska(re.sub(r'\b([A-Z]{3,})\b',lambda m:m[1].lower(),t));o=len(t.split())
            for fr in range(6):
                a=tala.segja(tt,R,fr,0.8);T1=time.time();e,hh=villa(a,t);T2=time.time();p=f0(a);d=len(a)/24000;oedl=max(0,d-(1.6+0.5*o))+max(0,0.12*o-d)*2
                stig=e*4+oedl-min(p[2],14)/40
                if bestur is None or stig<bestur[0]:bestur=(stig,a,e,p,d,hh)
                if bestur[2]<0.06 and (fr>=1 or bestur[3][2]>8) and max(0,bestur[4]-(1.6+0.5*o))<.2:break
            np.save(f,bestur[1].astype(np.float32));print(q[0],r,f'{bestur[4]:.1f}s v{bestur[2]:.2f} f{bestur[3]} | {t} || {bestur[5].strip()} {T2-T1:.1f} {time.time()-t0:.0f}',flush=True)
    for r in ('bella','emma','leo','sam'):
        for i in range(5):
            f=C+f'hlatur-{r}-{i}.npy'
            if not os.path.exists(f):a=tala.segja(['[laugh]','[laugh] [laugh]','[chuckle]','[laugh] Oh my God.','[laugh]'][i],tala.rodd(r,None),10+i,.8,hamark=70);np.save(f,a.astype(np.float32));print('hlátur',r,i,round(len(a)/24000,1),villa(a,'x')[1],flush=True)
    print('allt búið')
