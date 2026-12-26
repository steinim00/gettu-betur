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
fingrafar = lambda m, skipti: hashlib.md5(json.dumps([m["rodd"], [[s.get(q) for q in ("texti", "lesid", "bid", "rodd", "fra", "svar", "tier", "nr", "aldur") + (("talar", "bil", "hlatur") + (("te",) if any(z.get("te") for z in m["senur"]) else ()) if m["format"] == "hlad" else ())] + [y["ny"], y["hve"]] for s, y in zip(m["senur"], skipti)], m["krokur"], m["format"], m.get("taktur"), KLIPP] + [enska(t) for t in lesnar(m) if m.get("mal") == "en" and enska(t) != t]).encode()).hexdigest()[:8]
def lina(tts, texti, sid, hradi, rodd="en"):  # hver lína er geymd í raddmöppunni, svo aðeins nýjar línur séu lesnar
    f = f"{mappa}/linur/{hashlib.md5(json.dumps([rodd, texti, sid, hradi]).encode()).hexdigest()}.npy"
    if not os.path.exists(f): os.makedirs(os.path.dirname(f), exist_ok=True); np.save(f, np.array(tts.generate(texti, sid=sid, speed=hradi).samples, dtype=np.float32))
    return np.load(f)
# Hlaðvörpin: línurnar eru teknar upp með Chatterbox Turbo (hladvarp/upptaka.py) sem getur hlegið. Hér eru þær klipptar saman:
# bil < 0 grípur fram í, bil > 0 er þögn á undan, og hlatur er hlátur hins undir línunni.
def upptaka(r, t): return np.load(f"{mappa}/hlad/{hashlib.md5(f'{r}|{t}'.encode()).hexdigest()}.npy")
def hradar(a, sr, h): return np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", f"atempo={h}", "-f", "f32le", "-"], input=a.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32)
def stytta(a, sr, mest=0.22):  # löng þögn inni í línu er stytt
    n = int(sr * 0.02); e = np.array([np.sqrt(np.mean(a[i:i + n] ** 2)) for i in range(0, len(a), n)]); hljott = e < 0.02 * e.max() + 0.003; ut, rod = [], 0
    for i, z in enumerate(hljott):
        rod = rod + 1 if z else 0
        if rod * 0.02 <= mest: ut.append(a[i * n:(i + 1) * n])
    return np.concatenate(ut)
def forskot(r, t):  # hve löng stund líður (hlátur, andköf) áður en fyrsta orðið heyrist, svo textinn bíði eftir því
    if not t.startswith("["): return 0
    f = f"{mappa}/hlad/{hashlib.md5(r.tobytes()).hexdigest()}.fors"
    if not os.path.exists(f):
        global W
        if "W" not in globals(): from faster_whisper import WhisperModel; W = WhisperModel("small.en", compute_type="int8", cpu_threads=2)
        o = [w for z in W.transcribe(np.interp(np.arange(0, len(r), 1.5), np.arange(len(r)), r).astype(np.float32), word_timestamps=True)[0] for w in z.words if not __import__("re").fullmatch(r"\W*(ha|ah|oh|hm+)*\W*", w.word.lower())]
        open(f, "w").write(str(o[0].start * 24000 / len(r) if o else 0))
    return round(min(0.7, float(open(f).read())), 2)
def samtal(senur, sr, hradi=1.12):
    ut = np.zeros(sr * 400, np.float32); t, fors, n, hl = [], {}, int(sr * 0.05), {}
    for i, s in enumerate(senur):
        r = hradar(stytta(snyrta(upptaka(s["talar"], s["lesid"]), sr), sr), sr, hradi); r = jafna(r) * 1.05; b = s.get("bil", 0.09); a = max(0, n + int(sr * b)) if i else n
        if t and a / sr < t[-1] + 0.3: a = int(sr * (t[-1] + 0.3))
        d = int(sr * 0.012); r = r.copy(); r[:d] *= np.linspace(0, 1, d); r[-d:] *= np.linspace(1, 0, d); ut[a:a + len(r)] += r; t.append(a / sr); x = forskot(r, s["lesid"])
        if x > 0.05: fors[i] = x
        if s.get("hlatur"):
            v = s["hlatur"]; nr = hl[v] = hl.get(v, -1) + 1; val = HLATRAR[v]; y = jafna(hradar(snyrta(np.load(f"{mappa}/hlad/hlatur-{v}-{val[nr % len(val)]}.npy"), sr), sr, hradi)) * 0.5; j = a + int(len(r) * 0.62); y = y[:int(sr * 1.6)].copy(); e = min(len(y), sr // 4); y[-e:] *= np.linspace(1, 0, e); ut[j:j + len(y)] += y
        if s.get("te"):  # bollinn glamrar
            g = np.arange(int(sr * 0.5)) / sr; g = sum(np.sin(2 * np.pi * f * g) * np.exp(-g * q) * h for f, q, h in ((3140, 11, 1), (4710, 15, 0.6), (6890, 22, 0.35))) * 0.07
            for w in (0.05, 0.19): j = a + int(sr * w); ut[j:j + len(g)] += g * (1 if w < 0.1 else 0.6)
        n = a + len(r)
    t[0] = 0.0; t = [round(x, 2) for x in t] + [round(n / sr + 0.35, 2)]; return ut[:int(sr * t[-1])], t, fors
HLATRAR = {"bella": [0, 1, 2], "emma": [0, 1, 2], "adam": [0, 1, 2], "lewis": [0, 1, 2], "leo": [0, 1, 2], "sam": [0, 1, 2]}
def vista(skra, a, m, t, sr, k, f, en, fors=None):
    a = a * 1.5; a = setja_hljod(a, m, t, sr, SKIPTI[k]) if en else a; a = np.tanh(a * 0.9) * 0.98; a = (a * 32767).astype(np.int16)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(sr), "-ac", "1", "-i", "-", "-b:a", "48k", skra], input=a.tobytes(), check=True)
    til[k] = {"t": t, "h": f, **({"f": fors} if fors else {})}; print(k, t[-1], "sek", flush=True)
    json.dump({**fyrri, **til}, open(ROT + "data/skrun-hljod.json", "w"), separators=(",", ":"))
raddir, til = {}, {}; os.makedirs(ROT + "hljod", exist_ok=True)
for k, m in json.load(open(ROT + "data/skrun-handrit.json")).items():
    skra, f = f"{ROT}hljod/{k.replace('/', '-')}.mp3", fingrafar(m, SKIPTI[k])
    if fyrri.get(k, {}).get("h") == f and os.path.exists(skra): til[k] = fyrri[k]; continue
    if m["format"] == "hlad": sr = 24000; a, t, fors = samtal(m["senur"], sr); vista(skra, a, m, t, sr, k, f, True, fors); continue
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
    t.append(round(n / sr, 2)); vista(skra, np.concatenate(hl), m, t, sr, k, f, en)
json.dump(til, open(ROT + "data/skrun-hljod.json", "w"), separators=(",", ":"))
