"""Les upp myndböndin í Skruninu með íslenskri rödd (Piper: Salka eða Steinn). Handritin eru í data/skrun-handrit.json.
   Skrifar hljod/*.mp3 og data/skrun-hljod.json, þar sem t er byrjunartími hverrar línu.
   python3 scripts/skrun/lesa.py RADDMAPPA [hraði]      (pip install sherpa-onnx==1.12.40, og ffmpeg)
   Raddirnar: https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models  (vits-piper-is_IS-salka-medium og -steinn-medium,
   hvor í sinni möppu, salka/ og steinn/, og kokoro-en-v0_19 í kokoro/ fyrir ensku). Lína má hafa "lesid" ef hún á að vera lesin öðruvísi en hún er skrifuð."""
import sys, json, os, re, hashlib, subprocess, numpy as np, sherpa_onnx
from framburdur import framburdur, enska
from klippihljod import setja_hljod, lidur
from hladhljod import H as HLJOD, HRADI as HRADI_HL, THOGN, stef, herbergi, jafna_rodd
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
HLAD = hashlib.md5(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "hladhljod.py"), "rb").read()).hexdigest()
def fingrafar_(k, m, skipti):  # hlaðvörpin fara líka eftir tökunum sjálfum og blöndunarskránni
    f = fingrafar(m, skipti); return f if m["format"] != "hlad" else hashlib.md5(json.dumps([f, HLAD, [[s.get("undir"), s.get("hljod"), hashlib.md5(upptaka(k, s["talar"], s["lesid"]).tobytes()).hexdigest()] for s in m["senur"]]]).encode()).hexdigest()[:8]
def lina(tts, texti, sid, hradi, rodd="en"):  # hver lína er geymd í raddmöppunni, svo aðeins nýjar línur séu lesnar
    f = f"{mappa}/linur/{hashlib.md5(json.dumps([rodd, texti, sid, hradi]).encode()).hexdigest()}.npy"
    if not os.path.exists(f): os.makedirs(os.path.dirname(f), exist_ok=True); np.save(f, np.array(tts.generate(texti, sid=sid, speed=hradi).samples, dtype=np.float32))
    return np.load(f)
# Hlaðvörpin: samtölin eru tekin upp í heilum syrpum með VibeVoice (hladvarp/taka.py), klippt í línur (klippa.py) og sett saman hér:
# bil < 0 grípur fram í, bil > 0 er þögn á undan, hlatur er hlátur hins undir línunni, undir er „mm-hm“ og hljod er brandaratromma eða flauta.
def upptaka(k, r, t): return np.load(f"{mappa}/hlad/{k.replace('/', '-')}~{hashlib.md5(f'{r}2|{t}'.encode()).hexdigest()}.npy")
def hradar(a, sr, h): return np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", f"atempo={h}", "-f", "f32le", "-"], input=a.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32)
def stytta(a, sr, mest=0.22):  # löng þögn inni í línu er stytt
    n = int(sr * 0.02); e = np.array([np.sqrt(np.mean(a[i:i + n] ** 2)) for i in range(0, len(a), n)]); hljott = e < 0.02 * e.max() + 0.003; ut, rod = [], 0
    for i, z in enumerate(hljott):
        rod = rod + 1 if z else 0
        if rod * 0.02 <= mest: ut.append(a[i * n:(i + 1) * n])
    return np.concatenate(ut)
def forskot(r, t):  # hve löng stund líður (hlátur, andköf) áður en fyrsta orðið heyrist, svo textinn bíði eftir því
    if not re.match(r"Haha", t): return 0
    f = f"{mappa}/hlad/{hashlib.md5(r.tobytes()).hexdigest()}.fors"
    if not os.path.exists(f):
        global W
        if "W" not in globals(): from faster_whisper import WhisperModel; W = WhisperModel("small.en", compute_type="int8", cpu_threads=2)
        o = [w for z in W.transcribe(np.interp(np.arange(0, len(r), 1.5), np.arange(len(r)), r).astype(np.float32), word_timestamps=True)[0] for w in z.words if not re.fullmatch(r"\W*(ha|ah|oh|hm+)*\W*", w.word.lower())]
        open(f, "w").write(str(o[0].start * 24000 / len(r) if o else 0))
    return round(min(0.7, float(open(f).read())), 2)
def samtal(k, m, sr, hradi=HRADI_HL):
    senur = m["senur"]; ras = {q: np.zeros(sr * 400, np.float32) for q in "AB"}; auka = np.zeros(sr * 400, np.float32); t, fors, n, hl, mm = [], {}, int(sr * 0.25), {}, {}
    leggja = lambda q, y, i, h=1.0: q.__setitem__(slice(i, i + len(y)), q[i:i + len(y)] + y * h)
    for i, s in enumerate(senur):
        r = hradar(stytta(snyrta(upptaka(k, s["talar"], s["lesid"]), sr), sr, THOGN), sr, hradi); r = jafna_rodd(r); a = max(0, n + int(sr * s.get("bil", 0.12)))
        if t and a / sr < t[-1] + 0.25: a = int(sr * (t[-1] + 0.25))
        d = int(sr * 0.012); r[:d] *= np.linspace(0, 1, d); r[-d:] *= np.linspace(1, 0, d); leggja(ras[s["hver"]], r, a); t.append(a / sr); x = forskot(r, s["lesid"]); hinn = "B" if s["hver"] == "A" else "A"
        if x > 0.05: fors[i] = x
        if s.get("hlatur"):
            v = s["hlatur"]; nr = hl[v] = hl.get(v, -1) + 1; y = jafna_rodd(hradar(snyrta(np.load(f"{mappa}/hlad/hlatur-{v}-{nr % 3}.npy"), sr), sr, hradi)); y = y[:int(sr * 1.6)].copy(); e = min(len(y), sr // 3); y[-e:] *= np.linspace(1, 0, e); leggja(ras[hinn], y, a + int(len(r) * 0.7), 0.42)
        if s.get("undir"):  # „mm-hm“ í lengstu þögninni inni í línunni
            v = s["undir"]; nr = mm[v] = mm.get(v, -1) + 1; y = jafna_rodd(snyrta(np.load(f"{mappa}/hlad/mm-{v}-{nr % 4}.npy"), sr)); w = int(sr * 0.16); e = np.convolve(r ** 2, np.ones(w) / w, "same"); l, h_ = int(len(r) * 0.3), int(len(r) * 0.8); leggja(ras[hinn], y, a + l + int(np.argmin(e[l:h_])) - w // 2, 0.4)
        if s.get("te"): leggja(auka, HLJOD["bolli"], a + int(sr * 0.05), 0.7)
        if s.get("hljod"): leggja(auka, HLJOD[s["hljod"]], a + len(r) + int(sr * 0.05), 0.8)
        n = a + len(r) + (int(sr * 0.75) if s.get("hljod") == "badum" else 0)
    leggja(auka, stef(m["folk"]), 0, 0.75); t[0] = 0.0; t = [round(x, 2) for x in t] + [round(n / sr + 0.35, 2)]; e = int(sr * t[-1]); return herbergi(ras["A"][:e], ras["B"][:e]) + auka[:e] * 0.8, t, fors
def vista(skra, a, m, t, sr, k, f, en, fors=None):
    tvo = a.ndim == 2; a = a * 1.5
    if tvo: g = setja_hljod(np.zeros(a.shape[1], np.float32), m, t, sr, SKIPTI[k]) * 0.6; a = np.concatenate([a, np.zeros((2, len(g) - a.shape[1]), a.dtype)], 1) + g; a = a.T
    elif en: a = setja_hljod(a, m, t, sr, SKIPTI[k])
    a = np.tanh(a * 0.9) * 0.98; a = (a * 32767).astype(np.int16)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(sr), "-ac", "2" if tvo else "1", "-i", "-", "-b:a", "80k" if tvo else "48k", skra], input=a.tobytes(), check=True)
    til[k] = {"t": t, "h": f, **({"f": fors} if fors else {})}; print(k, t[-1], "sek", flush=True)
    json.dump({**fyrri, **til}, open(ROT + "data/skrun-hljod.json", "w"), separators=(",", ":"))
raddir, til = {}, {}; os.makedirs(ROT + "hljod", exist_ok=True)
for k, m in json.load(open(ROT + "data/skrun-handrit.json")).items():
    skra, f = f"{ROT}hljod/{k.replace('/', '-')}.mp3", fingrafar_(k, m, SKIPTI[k])
    if fyrri.get(k, {}).get("h") == f and os.path.exists(skra): til[k] = fyrri[k]; continue
    if m["format"] == "hlad": sr = 24000; a, t, fors = samtal(k, m, sr); vista(skra, a, m, t, sr, k, f, True, fors); continue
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
