import numpy as np, onnxruntime as ort, os, time, json, hashlib
from tokenizers import Tokenizer
D='/home/claude/turbo/';SR=24000;so=ort.SessionOptions();so.intra_op_num_threads=2;so.add_session_config_entry('session.intra_op.allow_spinning','0')
S=lambda n:ort.InferenceSession(D+n+'.onnx',so,providers=['CPUExecutionProvider'])
tok=Tokenizer.from_file(D+'tokenizer.json');_s={}
def ses(n):
    if n not in _s:_s[n]=S(n)
    return _s[n]
def rodd(nafn,wav):  # wav: float32 24 kHz
    f=f'{D}rodd_{nafn}.npz'
    if not os.path.exists(f):
        r=ses('speech_encoder').run(None,{'audio_values':wav[None].astype(np.float32)});np.savez(f,a=r[0],b=r[1],c=r[2],d=r[3]);_s.pop('speech_encoder')
    z=np.load(f);return z['a'],z['b'],z['c'],z['d']
def segja(texti,R,fr=0,hiti=0.8,top_p=0.95,rep=1.2,hamark=600):
    g=np.random.default_rng(fr);ids=np.array([tok.encode(texti).ids],np.int64);E=ses('embed_tokens');L=ses('language_model');inn=[i.name for i in L.get_inputs() if 'past' in i.name];ut=[6561]
    x=np.concatenate((R[0],E.run(None,{'input_ids':ids})[0]),1);n=x.shape[1];kv={k:np.zeros((1,16,0,64),np.float32) for k in inn};m=np.ones((1,n),np.int64);p=np.arange(n)[None].astype(np.int64)
    for _ in range(hamark):
        l,*k=L.run(None,{'inputs_embeds':x,'attention_mask':m,'position_ids':p,**kv});l=l[0,-1].astype(np.float64)
        u=np.unique(ut);l[u]=np.where(l[u]<0,l[u]*rep,l[u]/rep);l/=hiti;o=np.argsort(-l)[:1000];q=np.exp(l[o]-l[o[0]]);q/=q.sum();c=np.cumsum(q);b=np.searchsorted(c,top_p)+1;q=q[:b]/q[:b].sum();t=int(o[g.choice(b,p=q)]);ut.append(t)
        if t==6562:break
        x=E.run(None,{'input_ids':np.array([[t]],np.int64)})[0];m=np.ones((1,m.shape[1]+1),np.int64);p=p[:,-1:]+1;kv=dict(zip(inn,k))
    s=[t for t in ut[1:] if t<6561];s=np.concatenate([R[1],np.array([s+[4299]*3],np.int64)],1)
    return ses('conditional_decoder').run(None,{'speech_tokens':s,'speaker_embeddings':R[2],'speaker_features':R[3]})[0].reshape(-1)
