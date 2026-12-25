"""Les upp myndböndin í Skruninu með íslenskri rödd (Piper: Salka eða Steinn) og skrifar hljod/*.mp3 og data/skrun-hljod.json.
   python3 lesa.py listi.json RADDMAPPA [salka|steinn|baedi]     (pip install sherpa-onnx==1.12.40, og ffmpeg)
   Raddirnar: https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models  (vits-piper-is_IS-salka-medium og -steinn-medium)
   Myndband sem er þegar lesið og hefur ekki breyst er ekki lesið aftur."""
import sys, json, os, subprocess, numpy as np, sherpa_onnx
from framburdur import framburdur
listi, mappa, val = sys.argv[1], sys.argv[2], (sys.argv[3:] or ["salka"])[0]; HRADI = 1.15; ROT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../"); SKRA = ROT + "data/skrun-hljod.json"
def rodd(n):
    d = f"{mappa}/{n}/"; return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=f"{d}is_IS-{n}-medium.onnx", tokens=d+"tokens.txt", data_dir=d+"espeak-ng-data", length_scale=1.04), num_threads=2)))
raddir = {n: rodd(n) for n in (["salka", "steinn"] if val == "baedi" else [val])}
til = json.load(open(SKRA)) if os.path.exists(SKRA) else {}; os.makedirs(ROT + "hljod", exist_ok=True)
for k, m in enumerate(json.load(open(listi))):
    nafn = m["lykill"].replace("/", "-"); f = f"{ROT}hljod/{nafn}.mp3"; g = til.get(m["lykill"])
    if g and g["u"] == m["u"] and os.path.exists(f): continue
    r = list(raddir)[("nr" not in m) if len(raddir) == 1 else (0 if "nr" not in m else 1)] if len(raddir) > 1 else val; tts = raddir[r]; sr = tts.sample_rate; hl, t, n = [], [], 0
    for s in m["senur"]:
        t.append(round(n / sr, 2)); hlutar = [x for x in (s.get("stort") or s.get("heiti"), s.get("texti")) if x]
        for x in hlutar:
            x = framburdur(x); x += "" if x[-1:] in ".!?" else "."; a = np.array(tts.generate(x, sid=0, speed=HRADI).samples, dtype=np.float32); bil = np.zeros(int(sr * (0.22 if x is hlutar[-1] or len(hlutar) == 1 else 0.18)), np.float32); hl += [a, bil]; n += len(a) + len(bil)
    t.append(round(n / sr, 2)); a = np.concatenate(hl); a = (a / max(0.01, np.abs(a).max()) * 0.9 * 32767).astype(np.int16)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(sr), "-ac", "1", "-i", "-", "-b:a", "32k", f], input=a.tobytes(), check=True)
    til[m["lykill"]] = {"u": m["u"], "t": t, **({"nr": m["nr"]} if "nr" in m else {})}
    if k % 20 == 0: json.dump(til, open(SKRA, "w"), separators=(",", ":"))
json.dump(til, open(SKRA, "w"), separators=(",", ":")); print(len(til), "myndbönd,", round(sum(x["t"][-1] for x in til.values()) / 60), "mínútur")
