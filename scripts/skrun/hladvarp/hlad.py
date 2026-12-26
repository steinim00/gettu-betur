"""Hlaðvörpin: hlad.txt -> skrun-handrit.json. Keyra á eftir nytt4/nytt5 ef þau eru keyrð aftur.
A|B [hissa|hlaer|leid] [~s grípur fram í] [_s þögn á undan] [^ hinn hlær undir] [<Kort|undir>] [mynd]: texti með [laugh] o.fl."""
import re
import sys;sys.path.insert(0,'/home/claude/verk')
import json as _j;BIL=_j.load(open('/home/claude/verk/bil.json'))
src=open('/home/claude/verk/nytt6.py').read().split('im=lambda')[0];exec(src)
im=lambda k:[I(y) for y in k.split('+')]
for b in open('/home/claude/verk/hlad2.txt').read().split('## ')[1:]:
    h,*l=b.strip().split('\n');key,rA,rB,*meta=[x.strip() for x in h.split('|')];v=d.get(key) or {'mal':'en','format':'hlad'};s=[]
    if meta:v.update(thattur=meta[0],folk=meta[1],titill=meta[2],krokur=meta[3],efni=meta[4].split(','),leit=meta[5])
    d[key]=v
    if 'fyrstu sex keis' in v.get('leit',''):v['rod']=10
    for x in l:
        k,t=x.split(': ',1);t0=re.sub(r'\{([^|]*)\|[^}]*\}',r'\1',t);t=re.sub(r'\{[^|]*\|([^}]*)\}',r'\1',t);w=k[0];r=k[1:];q={'texti':re.sub(r'\[[^\]]*\]\s*','',t0).strip(),'hver':w,'talar':rA if w=='A' else rB,'lesid':t}
        if m:=re.search(r'<([^>]*)>',r):q['kort']=m[1].split('|');r=r.replace(m[0],'')
        for y in r.split():
            if y in('hissa','hlaer','leid'):q['eigin']=y
            elif y[0]=='~':q['bil']=-float(y[1:])
            elif y[0]=='_':q['bil']=float(y[1:])
            elif y[0]=='!':q['hljod']=y[1:]
            elif y=='^':q['hlatur']=rB if w=='A' else rA
            else:q['myndir']=im(y)
        s.append(q)
    for q,n in zip(s,s[1:]+[{}]):  # hinn bregst við um leið: hlær með, eða er kominn með svipinn sem fylgir næstu línu hans
        z='hlaer' if q.get('hlatur') else n.get('eigin') if n.get('hver')!=q['hver'] else None
        if z:q['svip']=z
    kk=key.replace('/','-')
    for i,q in enumerate(s):  # bilið úr tökunni sjálfri, þjappað; viðbrögð koma hraðar, alvaran hægar. Hinn segir „mm-hm“ undir löngum línum.
        g=BIL.get(f"{kk}|{q['hver']}|{q['lesid']}");g=.3 if g is None else g;f=.6 if q.get('eigin') in('hlaer','hissa') else 1.25 if q.get('eigin')=='leid' else 1
        q.setdefault('bil',round(min(.45,max(.04,g*.45))*f,2))
        if len(q['texti'].split())>=19 and not q.get('hlatur') and (i<1 or not s[i-1].get('undir')):q['undir']=rB if q['hver']=='A' else rA
    for q in s:
        if v['folk']=='gellur' and re.search(r'\btea\b|spill',q['texti'],re.I):q['te']=1
    v['senur']=s;v['rodd']=0
    print(key,len(s))
json.dump(d,open(p,'w'),ensure_ascii=False,indent=1)
