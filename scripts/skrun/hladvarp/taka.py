"""Tekur upp samtölin í hlad2.txt í bútum (heilar syrpur, svo raddirnar svari hvor annarri), nokkra búta í einu.
   v/bin/python taka.py <hámark sek> [lykilhluti ...]   Skrifar tokur/<lykill>-<bútur>-<fræ>.npy; mat.py velur."""
import sys,re,os,time,numpy as np,torch;sys.path.insert(0,'/home/claude/vibe')
import vv
T='/home/claude/vibe/tokur/';os.makedirs(T,exist_ok=True)
def butar(n=11):
    ut=[]
    for b in open('/home/claude/verk/hlad2.txt').read().split('## ')[1:]:
        h,*l=b.strip().split('\n');k,A,B=[x.strip() for x in h.split('|')][:3];L=[]
        for x in l:q,t=x.split(': ',1);L.append((q[0],re.sub(r'\{[^|]*\|([^}]*)\}',r'\1',t)))
        m=max(1,round(len(L)/n));s=[round(i*len(L)/m) for i in range(m+1)]
        for i in range(m):ut.append((k.replace('/','-'),i,A,B,L[s[i]:s[i+1]]))
    return ut
def hopur(l,frae,cfg=1.3,skref=10):
    m,p=vv.hlada();m.set_ddpm_inference_steps(num_steps=skref);torch.manual_seed(frae);t=time.time();te=[];ra=[]
    for k,i,A,B,L in l:
        fyrst=L[0][0];nr={fyrst:1,('B' if fyrst=='A' else 'A'):2};r={'A':A,'B':B};te.append('\n'.join(f'Speaker {nr[q]}: {x}' for q,x in L));ra.append([f'/home/claude/vibe/{r[q]}2.wav' for q in sorted(nr,key=nr.get)])
    x=p(text=te,voice_samples=ra,padding=True,return_tensors='pt',return_attention_mask=True)
    with torch.inference_mode():o=m.generate(**x,max_new_tokens=600,cfg_scale=cfg,tokenizer=p.tokenizer,generation_config={'do_sample':False},verbose=False,show_progress_bar=False,max_length_times=4)
    s=0
    for (k,i,*_),a in zip(l,o.speech_outputs):
        a=a.float().numpy().reshape(-1);s+=len(a)/24000;np.save(f'{T}{k}-{i}-{frae}.npy',a.astype(np.float32))
    print([x[0][:12]+str(x[1]) for x in l],frae,f'{s:.0f}s hljóð á {time.time()-t:.0f}s',flush=True)
if __name__=='__main__':
    t0=time.time();H=float(sys.argv[1]);N=int(os.environ.get('N','4'));vil=sys.argv[2:]
    for frae in [int(x) for x in os.environ.get('FRAE','1,2').split(',')]:
        l=[b for b in butar() if (not vil or any(v in f'{b[0]}-{b[1]}' for v in vil)) and not os.path.exists(f'{T}{b[0]}-{b[1]}-{frae}.npy') and not os.path.exists(f'{T}{b[0]}-{b[1]}.ok')]
        l.sort(key=lambda b:sum(len(x[1]) for x in b[4]))
        for i in range(0,len(l),N):
            if time.time()-t0>H:print('meira eftir');sys.exit()
            hopur(l[i:i+N],frae)
    print('allt búið')
