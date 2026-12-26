"""VibeVoice-1.5B: allt samtalið lesið í einu lagi, svo raddirnar svari hvor annarri.  v/bin/python vv.py ut.wav fræ cfg skref raddA.wav raddB.wav < texti (Speaker 1: ...)"""
import sys,time,os;sys.path.insert(0,'/home/claude/vibe/src')
import torch,numpy as np,soundfile as sf
torch.set_num_threads(2)
from vibevoice.modular.modeling_vibevoice_inference import VibeVoiceForConditionalGenerationInference as M
from vibevoice.processor.vibevoice_processor import VibeVoiceProcessor as P
_m=None
def hlada():
    global _m,_p
    if _m is None:
        import transformers;transformers.logging.set_verbosity_error();t=time.time()
        import json;f='/home/claude/vibe/m15/preprocessor_config.json';c=json.load(open(f));c['language_model_pretrained_name']='/home/claude/vibe/qwen';json.dump(c,open(f,'w'))
        _p=P.from_pretrained('/home/claude/vibe/m15');_m=M.from_pretrained('/home/claude/vibe/m15',torch_dtype=torch.bfloat16,device_map='cpu',attn_implementation='sdpa').eval();print('hlaðið',round(time.time()-t),flush=True)
    return _m,_p
def samtal(texti,raddir,frae=0,cfg=1.3,skref=10):
    m,p=hlada();m.set_ddpm_inference_steps(num_steps=skref);torch.manual_seed(frae);t=time.time()
    i=p(text=[texti],voice_samples=[raddir],padding=True,return_tensors='pt',return_attention_mask=True)
    with torch.inference_mode():o=m.generate(**i,max_new_tokens=None,cfg_scale=cfg,tokenizer=p.tokenizer,generation_config={'do_sample':False},verbose=False,show_progress_bar=False,max_length_times=4)
    a=o.speech_outputs[0].float().numpy().reshape(-1);print(f'{len(a)/24000:.1f}s hljóð á {time.time()-t:.0f}s',flush=True);return a
if __name__=='__main__':
    u,f,c,s,*r=sys.argv[1:];sf.write(u,samtal(sys.stdin.read().strip(),r,int(f),float(c),int(s)),24000)
