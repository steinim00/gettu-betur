"""Les upp myndböndin í Skruninu með íslenskri rödd (Piper: Salka eða Steinn). Handritin eru í data/skrun-handrit.json.
   Skrifar hljod/*.mp3 og data/skrun-hljod.json, þar sem t er byrjunartími hverrar línu.
   python3 scripts/skrun/lesa.py RADDMAPPA [hraði]      (pip install sherpa-onnx==1.12.40, og ffmpeg)
   Raddirnar: https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models  (vits-piper-is_IS-salka-medium og -steinn-medium,
   hvor í sinni möppu, salka/ og steinn/). Lína má hafa "lesid" ef hún á að vera lesin öðruvísi en hún er skrifuð."""
import sys, json, os, subprocess, numpy as np, sherpa_onnx
from framburdur import framburdur
mappa = sys.argv[1]; HRADI = float((sys.argv[2:] or [1.45])[0]); ROT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../"); BIL = 0.06
def rodd(n):
    d = f"{mappa}/{n}/"; return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=f"{d}is_IS-{n}-medium.onnx", tokens=d+"tokens.txt", data_dir=d+"espeak-ng-data"), num_threads=2)))
def snyrta(a, sr):  # þögnin fremst og aftast tekin af, svo næsta lína komi strax
    v = np.where(np.abs(a) > 0.012 * max(1e-6, np.abs(a).max()) + 0.004)[0]; return a if not len(v) else a[max(0, v[0] - int(sr * 0.015)):v[-1] + int(sr * 0.05)]
raddir, til = {}, {}; os.makedirs(ROT + "hljod", exist_ok=True)
for k, m in json.load(open(ROT + "data/skrun-handrit.json")).items():
    tts = raddir.setdefault(m["rodd"], None) or raddir.__setitem__(m["rodd"], rodd(m["rodd"])) or raddir[m["rodd"]]; sr = tts.sample_rate; hl, t, n = [], [], 0
    for s in m["senur"]:
        t.append(round(n / sr, 2)); a = snyrta(np.array(tts.generate(framburdur(s.get("lesid") or s["texti"]), sid=0, speed=HRADI).samples, dtype=np.float32), sr); b = np.zeros(int(sr * BIL), np.float32); hl += [a, b]; n += len(a) + len(b)
    t.append(round(n / sr, 2)); a = np.concatenate(hl); a = (a / np.abs(a).max() * 0.92 * 32767).astype(np.int16)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(sr), "-ac", "1", "-i", "-", "-b:a", "48k", f"{ROT}hljod/{k.replace('/', '-')}.mp3"], input=a.tobytes(), check=True)
    til[k] = {"t": t}; print(k, t[-1], "sek,", round(sum(len(s["texti"]) for s in m["senur"]) / t[-1], 1), "stafir á sek")
json.dump(til, open(ROT + "data/skrun-hljod.json", "w"), separators=(",", ":"))
