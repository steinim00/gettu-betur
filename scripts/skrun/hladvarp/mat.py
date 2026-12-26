"""Ber hverja töku saman við handritið: orðvilla, hvenær hver lína byrjar og endar, og hver talar. python3 mat.py [hluti]"""
import sys,re,os,glob,json,difflib,subprocess,numpy as np;sys.path.insert(0,'/home/claude/turbo');sys.path.insert(0,'/home/claude/vibe');sys.path.insert(0,'/home/claude/gettu-betur/scripts/skrun')
from maela import f0
T='/home/claude/vibe/tokur/'
def butar(n=11):
    s=open('/home/claude/vibe/taka.py').read();s=s[s.index('def butar'):s.index('def hopur')];d={'re':re};exec(s,d);return d['butar'](n)
TAL=[('8th','eighth'),('1872','eighteen seventy two'),('1637','sixteen thirty seven'),('1926','nineteen twenty six'),('1904','nineteen oh four'),('1630s','sixteen thirties'),('1500s','fifteen hundreds'),('10,000','ten thousand'),('15,000','fifteen thousand'),('1,000','a thousand'),('144','a hundred and forty four'),('200','two hundred'),('44','forty four'),('41','forty one'),('32','thirty two'),('24','twenty four'),('23','twenty three'),('14','fourteen'),('13','thirteen'),('12','twelve'),('11','eleven'),('40','forty'),('20','twenty'),('15','fifteen')]
def ord_(t):
    t=t.lower().replace('viii','the eighth').replace('grandmother','grandma').replace('okay','ok').replace('ok','okay').replace('color','colour').replace('neale','neele').replace('neal','neele').replace('neil','neele').replace('neele','neel').replace('neel','neele').replace('yo-kitch','yokitch').replace('yo kitch','yokitch').replace('kawhi','kahwhy').replace('kah-why','kahwhy').replace('jokic','yokitch').replace('jokić','yokitch').replace('catherine','katherine').replace('tycho','tico').replace('goose bumps','goosebumps').replace('cat fished','catfished').replace('t-shirt','tshirt').replace('break up','breakup')
    for a,b in TAL:t=t.replace(a,b)
    return re.sub(r"[^a-z ]",'',t.replace('-',' ').replace('—',' ')).split()
UPP={'haha','ha','um','oh','hahaha','uh','ah','well'}
W=None
def hlusta(f):
    global W;j=f[:-4]+'.json'
    if os.path.exists(j):return json.load(open(j))
    if W is None:
        from faster_whisper import WhisperModel;W=WhisperModel('small.en',compute_type='int8',cpu_threads=2)
    a=np.load(f);b=np.interp(np.arange(0,len(a),1.5),np.arange(len(a)),a).astype(np.float32);r=[[w.word,round(w.start,2),round(w.end,2)] for s in W.transcribe(b,word_timestamps=True,beam_size=4,condition_on_previous_text=False)[0] for w in s.words];json.dump(r,open(j,'w'));return r
def meta(f,L):
    h=hlusta(f);a=np.load(f);y=[(z,w[1],w[2]) for w in h for z in ord_(w[0])];x=[(z,i) for i,(q,t) in enumerate(L) for z in ord_(t)]
    m=difflib.SequenceMatcher(None,[p[0] for p in x],[p[0] for p in y],autojunk=False);par={};
    for i,j,n in m.get_matching_blocks():
        for k in range(n):par[i+k]=j+k
    ut=[]
    for i,(q,t) in enumerate(L):
        v=[k for k,p in enumerate(x) if p[1]==i];s=[par[k] for k in v if k in par];kj=[k for k in v if x[k][0] not in UPP];hit=sum(k in par for k in kj)/max(1,len(kj))
        ut.append((hit,y[min(s)][1] if s else None,y[max(s)][2] if s else None))
    auka=[p[0] for j,p in enumerate(y) if j not in par.values() and p[0] not in UPP]
    return ut,auka,len(a)/24000,h
if __name__=='__main__':
    vil=sys.argv[1:]
    for k,i,A,B,L in butar():
        if vil and not any(v in f'{k}-{i}' for v in vil):continue
        for f in sorted(glob.glob(f'{T}{k}-{i}-*.npy')):
            u,auka,d,h=meta(f,L);a=np.load(f);print(f'== {k[:14]} {i} fræ {f[:-4].split("-")[-1]} {d:.1f}s heilt {np.mean([x[0] for x in u]):.2f} auka {len(auka)}: {" ".join(auka)[:120]}')
            for (q,t),(hi,s,e) in zip(L,u):print(f'   {q} {hi:.2f} {s} {e} {f0(a[int(s*24000):int(e*24000)]) if s is not None and e>s else ""} {t[:70]}')
