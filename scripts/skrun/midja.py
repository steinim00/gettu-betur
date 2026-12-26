"""Finnur hvar miðjan á að vera þegar breið mynd fyllir háan skjá: andlit ef það sést, annars þar sem mest er um að vera.
   Skrifar data/skrun-myndir.json: { mynd: 0 til 100 }, eða -2 ef það á að teygja hana (þrílitir fánar).
   python3 scripts/skrun/midja.py      (pip install "opencv-python-headless<5"). Handvirkar leiðréttingar eru í midja-handvirkt.json."""
import json, os, sys, numpy as np, cv2
ROT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../"); FAST = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "midja-handvirkt.json")))["fast"]
and_ = [cv2.CascadeClassifier(cv2.data.haarcascades + f) for f in ("haarcascade_frontalface_alt2.xml", "haarcascade_profileface.xml")]; ut = {}
for m in sorted({x for v in json.load(open(ROT + "data/skrun-handrit.json")).values() for s in v["senur"] for x in s.get("myndir", []) if not x.endswith(".mp4")}):
    i = cv2.imread(ROT + m); h, w = i.shape[:2]
    if w / h <= 0.75: continue
    if m in FAST: ut[m] = FAST[m]; continue
    g = cv2.equalizeHist(cv2.cvtColor(i, cv2.COLOR_BGR2GRAY)); a = [b for c in and_ for b in c.detectMultiScale(g, 1.08, 6, minSize=(h // 11, h // 11))]
    if len(a): x, y, b, _ = max(a, key=lambda r: r[2]); ut[m] = round(100 * (x + b / 2) / w); continue
    e = np.abs(cv2.Laplacian(cv2.GaussianBlur(cv2.cvtColor(i, cv2.COLOR_BGR2GRAY), (0, 0), 2), cv2.CV_32F)).sum(0); n = max(1, int(h * 0.46)); s = np.convolve(e * (1 - 0.5 * np.abs(np.linspace(-1, 1, w))), np.ones(n), "valid"); ut[m] = round(100 * (int(s.argmax()) + n / 2) / w)
json.dump(ut, open(ROT + "data/skrun-myndir.json", "w"), ensure_ascii=False, indent=0); print(len(ut), "myndir")
