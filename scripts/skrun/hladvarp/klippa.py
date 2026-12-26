"""Klippir tökurnar úr VibeVoice niður í línur: rodd/hlad/<md5(rödd2|texti)>.npy og verk/bil.json með eðlilegu bili á undan hverri línu."""
import sys,json,hashlib,numpy as np;sys.path.insert(0,'/home/claude/vibe')
import velja;from mat import meta
SR=24000;C='/home/claude/rodd/hlad/';bil={}
# Handvalið: (þáttur, bútur, lína) -> fræ
VAL={('keis',2,0):2,('keis',2,10):12,('keis',2,11):2,('frae',1,1):12,('frae',1,2):12}
def ork(a,n=240):m=len(a)//n;return np.sqrt(np.mean(a[:m*n].reshape(m,n)**2,1))
def hljott(e,thr):
    r=[];i=0
    while i<len(e):
        if e[i]<thr:
            j=i
            while j<len(e) and e[j]<thr:j+=1
            r.append((i,j));i=j
        else:i+=1
    return r
def klippa(f,L):
    a=np.load(f);u,auka,d,h=meta(f,L);e=ork(a);thr=max(.012*e.max(),np.percentile(e,8)*1.6);S=hljott(e,thr);cut=[]
    for j in range(len(L)-1):
        if u[j][2] is None or u[j+1][1] is None:cut.append(None);continue
        lo,hi=int((u[j][2]-.12)*100),int((u[j+1][1]+.12)*100);r=[(max(x,lo),min(y,hi)) for x,y in S if min(y,hi)-max(x,lo)>=4]
        if not r:cut.append(((np.argmin(e[max(0,lo):max(lo+1,hi)])+max(0,lo))/100,)*2);continue
        g=r[0] if L[j+1][1].lower().startswith(('haha','oh','ugh','um')) else max(r,key=lambda x:x[1]-x[0]);cut.append((g[0]/100,g[1]/100))
    ut=[]
    for j in range(len(L)):
        if u[j][1] is None:ut.append(None);continue
        s=cut[j-1][1] if j and cut[j-1] else (0 if j==0 and u[0][1]<1.2 else u[j][1]-.1);t=cut[j][0] if j<len(L)-1 and cut[j] else (len(a)/SR if j==len(L)-1 and d-u[j][2]<1.5 else u[j][2]+.15)
        ut.append((a[int(max(0,s-.03)*SR):int((t+.05)*SR)],max(0,cut[j-1][1]-cut[j-1][0]) if j and cut[j-1] else None))
    return ut
if __name__=='__main__':
    for (k,i),(A,B,L,tk) in velja.linur().items():
        rod=sorted(tk,key=lambda f:-sum(x[0]*1+x[1]*.2 for x in tk[f]));K={}
        for j,(q,t) in enumerate(L):
            v=VAL.get((k[:4],i,j));vf=[f for f in rod if f.endswith(f'-{v}.npy')]
            for f in vf+rod:
                if tk[f][j][0] or f in vf:break
            else:f=max(rod,key=lambda f:tk[f][j][1]);print('LÉLEG',k[:14],i,j,t[:60],tk[f][j])
            K.setdefault(f,None)
            if K[f] is None:K[f]=klippa(f,L)
            if K[f][j] is None:print('VANTAR',k,i,j,t);continue
            y,g=K[f][j];r={'A':A,'B':B}[q]+'2';m=hashlib.md5(f'{r}|{t}'.encode()).hexdigest();np.save(f'{C}{k}~{m}.npy',y.astype(np.float32))
            bil[f'{k}|{q}|{t}']=None if g is None else round(float(g),2)
    json.dump(bil,open('/home/claude/verk/bil.json','w'),ensure_ascii=False,indent=0)
