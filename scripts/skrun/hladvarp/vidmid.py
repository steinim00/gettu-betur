import sys,numpy as np,time;sys.path.insert(0,'/home/claude/turbo')
import tala,soundfile as sf
from maela import f0
from upptaka import villa
T={'bella':["Okay, so I'm at the grocery store, right? And this guy just walks up to me and goes, are those your bananas?","And I'm like... yeah? They're in my cart! [laugh] Whose bananas would they be?","Anyway, long story short, we're getting coffee on Sunday."],
'emma':["Oh my God, no, wait, stop. You have to tell me everything, right now, from the beginning.","Because last time you left out the best bit, and I had to hear it from your sister! [laugh]","I mean, honestly, I'm not even mad. I'm just, like, a little bit hurt."],
'leo':["Mate, I'm telling you, I put the pizza in the oven, and I forgot to take it out of the box!","And the whole kitchen's full of smoke, and my nan's just sat there going, ooh, that smells lovely. [laugh]","So now I'm not allowed to cook anymore, which, to be fair, was sort of the plan."],
'sam':["Yeah, no, look, I get it, but you can't just turn up to a wedding in a tracksuit, can you?","I mean, they put you at the kids' table, and you had a better time than anyone else in the room. [laugh]","Which is sort of my point, really. There's no justice in it."]}
for r,l in T.items():
    R=tala.rodd(r,None);ut=[]
    for t in l:
        b=None
        for fr in range(5):
            a=tala.segja(t,R,fr+20,.85);e,h=villa(a,t);p=f0(a);s=e*5-min(p[2],16)/16
            if b is None or s<b[0]:b=(s,a,e,p,h)
            if fr>=2 and b[2]<.05:break
        ut+=[b[1]/np.abs(b[1]).max()*.7,np.zeros(4800,np.float32)];print(r,round(b[2],2),b[3],b[4],flush=True)
    sf.write(f'/home/claude/vibe/{r}2.wav',np.concatenate(ut),24000)
