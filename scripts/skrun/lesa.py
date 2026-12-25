"""Les upp myndböndin í Skruninu með íslenskri rödd (Piper: Salka eða Steinn). Handritin eru í data/skrun-handrit.json.
   Skrifar hljod/*.mp3 og data/skrun-hljod.json, þar sem t er byrjunartími hverrar línu.
   python3 scripts/skrun/lesa.py RADDMAPPA [hraði]      (pip install sherpa-onnx==1.12.40, og ffmpeg)
   Raddirnar: https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models  (vits-piper-is_IS-salka-medium og -steinn-medium,
   hvor í sinni möppu, salka/ og steinn/, og kokoro-en-v0_19 í kokoro/ fyrir ensku). Lína má hafa "lesid" ef hún á að vera lesin öðruvísi en hún er skrifuð."""
import sys, json, os, hashlib, subprocess, numpy as np, sherpa_onnx
from framburdur import framburdur
mappa = sys.argv[1]; HRADI = float((sys.argv[2:] or [1.45])[0]); ROT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../"); BIL = 0.06; HRADI_EN = 1.3
# Enska: rodd er númer í Kokoro. 1 bella, 3 sarah, 5 adam, 6 michael (bandarískar), 7 emma, 8 isabella, 9 george, 10 lewis (breskar)
def rodd(n):
    if n == "enska": d = f"{mappa}/kokoro/"; return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=d+"model.onnx", voices=d+"voices.bin", tokens=d+"tokens.txt", data_dir=d+"espeak-ng-data"), num_threads=2)))
    d = f"{mappa}/{n}/"; return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=f"{d}is_IS-{n}-medium.onnx", tokens=d+"tokens.txt", data_dir=d+"espeak-ng-data"), num_threads=2)))
def snyrta(a, sr):  # þögnin fremst og aftast tekin af, svo næsta lína komi strax
    v = np.where(np.abs(a) > 0.012 * max(1e-6, np.abs(a).max()) + 0.004)[0]; return a if not len(v) else a[max(0, v[0] - int(sr * 0.015)):v[-1] + int(sr * 0.05)]
# Hljóð sem fylgja sniðunum, öll búin til hér: smellur í spjalli, klukka sem telur niður, rétt og rangt
def tonn(sr, sek, f0, f1=None, k=0.25, kantur=False):
    x = np.arange(int(sr * sek)) / sr; f = np.linspace(f0, f1 or f0, len(x)); y = np.sin(2 * np.pi * np.cumsum(f) / sr); return ((np.sign(y) * 0.5 if kantur else y) * k * np.minimum(1, x * 200) * (1 - x / sek) ** 1.5).astype(np.float32)
def bid(sr, sek):
    a = np.zeros(int(sr * sek), np.float32)
    for i in range(int(sek)): t = tonn(sr, 0.09, 880 if i < sek - 1 else 1175); a[int(sr * i):int(sr * i) + len(t)] += t
    return a
def undan(sr, m, s):
    if s.get("fra"): return tonn(sr, 0.07, 520 if s["fra"] == "G" else 390, 760 if s["fra"] == "G" else 300)
    if s.get("svar") or s.get("stimpill") == "TRUE": return np.concatenate([tonn(sr, 0.1, 784), tonn(sr, 0.22, 1175)])
    if s.get("stimpill") == "FALSE": return tonn(sr, 0.3, 170, 130, 0.2, True)
    return tonn(sr, 0.12, 300, 900, 0.12) if s.get("nr") or s.get("aldur") else np.zeros(0, np.float32)
jafna = lambda a: a / max(1e-4, np.sqrt(np.mean(a ** 2))) * 0.12  # raddirnar jafn háar
fyrri = json.load(open(ROT + "data/skrun-hljod.json")) if os.path.exists(ROT + "data/skrun-hljod.json") else {}
# Aðeins það sem breyttist er lesið aftur: h er fingrafar af því sem heyrist
fingrafar = lambda m: hashlib.md5(json.dumps([m["rodd"], [[s.get(q) for q in ("texti", "lesid", "bid", "rodd", "fra", "svar", "stimpill", "nr", "aldur")] for s in m["senur"]]]).encode()).hexdigest()[:8]
raddir, til = {}, {}; os.makedirs(ROT + "hljod", exist_ok=True)
for k, m in json.load(open(ROT + "data/skrun-handrit.json")).items():
    skra, f = f"{ROT}hljod/{k.replace('/', '-')}.mp3", fingrafar(m)
    if fyrri.get(k, {}).get("h") == f and os.path.exists(skra): til[k] = fyrri[k]; continue
    en = m.get("mal") == "en"; n0 = "enska" if en else m["rodd"]
    if n0 not in raddir: raddir[n0] = rodd(n0)
    tts = raddir[n0]; sr = tts.sample_rate; hl, t, n = [], [], 0
    for s in m["senur"]:
        t.append(round(n / sr, 2)); texti = s.get("lesid") or s["texti"]
        if s.get("bid"): b = [bid(sr, s["bid"])]
        else:
            r = tts.generate(texti, sid=s.get("rodd", m["rodd"]), speed=HRADI_EN) if en else tts.generate(framburdur(texti), sid=0, speed=HRADI)
            b = [undan(sr, m, s), jafna(snyrta(np.array(r.samples, dtype=np.float32), sr)), np.zeros(int(sr * (0.22 if s.get("fra") else BIL)), np.float32)]
        hl += b; n += sum(map(len, b))
    t.append(round(n / sr, 2)); a = np.clip(np.concatenate(hl) * 1.5, -0.97, 0.97); a = (a * 32767).astype(np.int16)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(sr), "-ac", "1", "-i", "-", "-b:a", "48k", skra], input=a.tobytes(), check=True)
    til[k] = {"t": t, "h": f}; print(k, t[-1], "sek", flush=True)
    json.dump({**fyrri, **til}, open(ROT + "data/skrun-hljod.json", "w"), separators=(",", ":"))
json.dump(til, open(ROT + "data/skrun-hljod.json", "w"), separators=(",", ":"))
