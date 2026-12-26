"""Hlustar á fullbúnu þættina: er hver lína á sínum stað og ekkert aukalega?"""
import sys,json,subprocess,numpy as np,difflib;sys.path.insert(0,'/home/claude/vibe')
from mat import ord_,UPP
from faster_whisper import WhisperModel
W=WhisperModel('small.en',compute_type='int8',cpu_threads=2);G='/home/claude/gettu-betur/'
h=json.load(open(G+'data/skrun-handrit.json'));T=json.load(open(G+'data/skrun-hljod.json'))
for k,m in h.items():
    if m['format']!='hlad' or (len(sys.argv)>1 and sys.argv[1] not in k):continue
    a=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f"{G}hljod/{k.replace('/','-')}.mp3",'-f','f32le','-ar','16000','-ac','1','-'],capture_output=True).stdout,np.float32)
    y=[(z,w.start) for s in W.transcribe(a,word_timestamps=True,beam_size=4,condition_on_previous_text=False)[0] for w in s.words for z in ord_(w.word)];x=[(z,i) for i,s in enumerate(m['senur']) for z in ord_(s['lesid'])]
    q=difflib.SequenceMatcher(None,[p[0] for p in x],[p[0] for p in y],autojunk=False);print('==',k[:30],T[k]['t'][-1],round(q.ratio(),3))
    for op,i,j,u,v in q.get_opcodes():
        if op!='equal' and set(p[0] for p in x[i:j]+y[u:v])-UPP:print('  ',op,x[min(i,len(x)-1)][1],' '.join(p[0] for p in x[i:j]),'->',' '.join(p[0] for p in y[u:v]))
    t=T[k]['t'];l=[(round((t[i+1]-t[i])/max(1,len(s['lesid'].split())),2),i,s['texti'][:40]) for i,s in enumerate(m['senur'])]
    print('  hægar línur',[z for z in l if z[0]>.75 and len(z[2])>12])
    d=0
    for i,s in enumerate(m['senur']):
        w=[p[1] for p,(z,n) in zip([],[])]
