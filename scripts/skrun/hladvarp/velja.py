"""Velur bestu töku af hverjum bút, línu fyrir línu, og klippir. python3 velja.py  -> segir hvað vantar; --vista skrifar línurnar í rodd/hlad og bilin í verk/bil.json"""
import sys,os,glob,json,hashlib,numpy as np
import mat;from mat import butar,meta,ord_,UPP,T
def linur():
    ut={}
    for k,i,A,B,L in butar():
        tk={}
        for f in sorted(glob.glob(f'{T}{k}-{i}-*.npy')):
            u,auka,d,h=meta(f,L);r=[]
            for j,((q,t),(hi,s,e)) in enumerate(zip(L,u)):
                n=len(ord_(t));ok=s is not None and hi>=.8 and e-s<1.2+.62*n and e-s>.09*n
                r.append((ok,hi,s,e))
            tk[f]=r
        ut[(k,i)]=(A,B,L,tk)
    return ut
if __name__=='__main__':
    X=linur();vant=[]
    for (k,i),(A,B,L,tk) in X.items():
        fj=[any(r[j][0] for r in tk.values()) for j in range(len(L))];o=f'{T}{k}-{i}.ok'
        best=max((sum(x[0] for x in r) for r in tk.values()),default=0)
        if all(fj) and best>=len(L)-2:open(o,'w').close()
        else:
            vant.append(f'{k}-{i}');os.path.exists(o) and os.remove(o)
        for j,x in enumerate(fj):
            if not x:print(k[:14],i,j,L[j],[(round(r[j][1],2),r[j][2],r[j][3]) for r in tk.values()])
    print('vantar',len(vant),vant)
