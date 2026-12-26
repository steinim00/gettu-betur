import sys,wave,numpy as np,parselmouth
def f0(a,sr=24000):
    p=parselmouth.Sound(a.astype(np.float64),sr).to_pitch(pitch_floor=70,pitch_ceiling=500).selected_array['frequency'];p=p[p>0]
    if len(p)<5:return 0,0,0
    s=12*np.log2(p/np.median(p));return round(float(np.median(p))),round(float(np.std(s)),1),round(float(np.percentile(s,95)-np.percentile(s,5)),1)
def les(f):
    w=wave.open(f);return np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
if __name__=='__main__':
    from faster_whisper import WhisperModel;W=WhisperModel('small.en',compute_type='int8',cpu_threads=2)
    for f in sys.argv[1:]:
        a=les(f);b=np.interp(np.arange(0,len(a),1.5),np.arange(len(a)),a).astype(np.float32);print(f,f0(a),' '.join(s.text for s in W.transcribe(b)[0]))
