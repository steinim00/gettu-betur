"""Les upp myndböndin í Skruninu með íslenskri rödd (Piper: Salka eða Steinn). Handritin eru í data/skrun-handrit.json.
   Skrifar hljod/*.mp3 og data/skrun-hljod.json, þar sem t er byrjunartími hverrar línu.
   python3 scripts/skrun/lesa.py RADDMAPPA [hraði]      (pip install sherpa-onnx==1.12.40, og ffmpeg)
   Raddirnar: https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models  (vits-piper-is_IS-salka-medium og -steinn-medium,
   hvor í sinni möppu, salka/ og steinn/, og kokoro-en-v0_19 í kokoro/ fyrir ensku). Lína má hafa "lesid" ef hún á að vera lesin öðruvísi en hún er skrifuð."""
import sys, json, os, hashlib, subprocess, numpy as np, sherpa_onnx
from framburdur import framburdur, enska
from klippihljod import setja_hljod, lidur
mappa = sys.argv[1]; HRADI = float((sys.argv[2:] or [1.45])[0]); ROT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../"); BIL = 0.06; HRADI_EN = 1.3
# Enska: rodd er númer í Kokoro. 1 bella, 3 sarah, 5 adam, 6 michael (bandarískar), 7 emma, 8 isabella, 9 george, 10 lewis (breskar)
def rodd(n):
    if n == "enska": d = f"{mappa}/kokoro/"; return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=d+"model.onnx", voices=d+"voices.bin", tokens=d+"tokens.txt", data_dir=d+"espeak-ng-data"), num_threads=2)))
    d = f"{mappa}/{n}/"; return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=f"{d}is_IS-{n}-medium.onnx", tokens=d+"tokens.txt", data_dir=d+"espeak-ng-data"), num_threads=2)))
def snyrta(a, sr):  # þögnin fremst og aftast tekin af, svo næsta lína komi strax
    v = np.where(np.abs(a) > 0.012 * max(1e-6, np.abs(a).max()) + 0.004)[0]; return a if not len(v) else a[max(0, v[0] - int(sr * 0.015)):v[-1] + int(sr * 0.05)]
jafna = lambda a: a / max(1e-4, np.sqrt(np.mean(a ** 2))) * 0.12  # raddirnar jafn háar
fyrri = json.load(open(ROT + "data/skrun-hljod.json")) if os.path.exists(ROT + "data/skrun-hljod.json") else {}
KLIPP = hashlib.md5(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "klippihljod.py"), "rb").read()).hexdigest()  # breytist hljóðin er allt blandað upp á nýtt
# Aðeins það sem breyttist er lesið aftur: h er fingrafar af því sem heyrist
lesnar = lambda m: [s.get("lesid") or s["texti"] for s in m["senur"]]
SKIPTI = json.loads(subprocess.run(["node", ROT + "scripts/skrun/skipti.mjs"], capture_output=True, check=True, text=True).stdout)
fingrafar = lambda m, skipti: hashlib.md5(json.dumps([m["rodd"], [[s.get(q) for q in ("texti", "lesid", "bid", "rodd", "fra", "svar", "tier", "nr", "aldur")] + [y["ny"], y["hve"]] for s, y in zip(m["senur"], skipti)], m["krokur"], m["format"], m.get("taktur"), KLIPP] + [enska(t) for t in lesnar(m) if m.get("mal") == "en" and enska(t) != t]).encode()).hexdigest()[:8]
def lina(tts, texti, sid, hradi, rodd="en"):  # hver lína er geymd í raddmöppunni, svo aðeins nýjar línur séu lesnar
    f = f"{mappa}/linur/{hashlib.md5(json.dumps([rodd, texti, sid, hradi]).encode()).hexdigest()}.npy"
    if not os.path.exists(f): os.makedirs(os.path.dirname(f), exist_ok=True); np.save(f, np.array(tts.generate(texti, sid=sid, speed=hradi).samples, dtype=np.float32))
    return np.load(f)
raddir, til = {}, {}; os.makedirs(ROT + "hljod", exist_ok=True)
for k, m in json.load(open(ROT + "data/skrun-handrit.json")).items():
    skra, f = f"{ROT}hljod/{k.replace('/', '-')}.mp3", fingrafar(m, SKIPTI[k])
    if fyrri.get(k, {}).get("h") == f and os.path.exists(skra): til[k] = fyrri[k]; continue
    en = m.get("mal") == "en"; n0 = "enska" if en else m["rodd"]
    if n0 not in raddir: raddir[n0] = rodd(n0)
    tts = raddir[n0]; sr = tts.sample_rate; hl, t, n = [], [], 0
    for s in m["senur"]:
        t.append(round(n / sr, 2)); texti = s.get("lesid") or s["texti"]
        if s.get("bid"): b = [np.zeros(int(sr * s["bid"]), np.float32)]
        else:
            r = lina(tts, enska(texti), s.get("rodd", m["rodd"]), HRADI_EN) if en else lina(tts, framburdur(texti), 0, HRADI, n0)
            b = [np.zeros(int(sr * lidur(s, m)), np.float32), jafna(snyrta(r, sr)), np.zeros(int(sr * (0.22 if s.get("fra") else BIL)), np.float32)]
        hl += b; n += sum(map(len, b))
    t.append(round(n / sr, 2)); a = np.concatenate(hl) * 1.5; a = setja_hljod(a, m, t, sr, SKIPTI[k]) if en else a; a = np.tanh(a * 0.9) * 0.98; a = (a * 32767).astype(np.int16)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(sr), "-ac", "1", "-i", "-", "-b:a", "48k", skra], input=a.tobytes(), check=True)
    til[k] = {"t": t, "h": f}; print(k, t[-1], "sek", flush=True)
    json.dump({**fyrri, **til}, open(ROT + "data/skrun-hljod.json", "w"), separators=(",", ":"))
json.dump(til, open(ROT + "data/skrun-hljod.json", "w"), separators=(",", ":"))
