"""Klippihljóðin í Skruninu: swoosh, smellir, bassahögg og fleira. Öll reiknuð hér, svo enginn á réttinn að þeim.
   setja_hljod() leggur þau ofan á lesturinn: við hverja klippingu, og eftir því hvað er sagt."""
import re, zlib, numpy as np
SR = 24000; rng = np.random.default_rng(7)
tt = lambda s: np.arange(int(SR * s)) / SR
def sia(x, f, q=1.2):  # bandsía með tíðni sem færist til
    f = np.broadcast_to(f, x.shape); lo = ba = 0.0; ut = np.empty_like(x); k = 1 / q
    for i in range(len(x)): g = 2 * np.sin(np.pi * min(f[i], 5500) / SR); lo += g * ba; hi = x[i] - lo - k * ba; ba += g * hi; ut[i] = ba
    return ut
def norm(x, h): return (x / max(1e-6, np.abs(x).max()) * h).astype(np.float32)
def swoosh(s, f0, f1, topp=0.55):
    t = tt(s); p = t / s; return norm(sia(rng.normal(size=len(t)), f0 * (f1 / f0) ** p) * np.where(p < topp, (p / topp) ** 2, ((1 - p) / (1 - topp)) ** 1.6), 0.5)
def sinus(s, f, a=0.004): t = tt(s); return np.sin(2 * np.pi * np.cumsum(np.broadcast_to(f, t.shape)) / SR) * np.minimum(1, t / a)
def bomm():  t = tt(1.0); return norm(np.tanh(3 * sinus(1.0, 42 + 95 * np.exp(-t * 26))) * np.exp(-t * 4.2) + rng.normal(size=len(t)) * np.exp(-t * 90) * 0.5, 0.75)
def smellur():  # myndavél
    t = tt(0.14); y = np.zeros(len(t))
    for fra, h in ((0, 1), (0.062, 0.8)): i = int(fra * SR); y[i:] += sia(rng.normal(size=len(t) - i), 3200) * np.exp(-t[:len(t) - i] * 130) * h
    return norm(y, 0.45)
def popp(): t = tt(0.09); return norm(sinus(0.09, 420 + 900 * (t / 0.09) ** 2) * np.exp(-t * 32), 0.4)
def kassi():
    t = tt(0.75); y = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) * h for f, d, h in ((2093, 6, 1), (2637, 7, 0.8), (4186, 11, 0.5), (5274, 14, 0.3))); y[int(0.09 * SR):] += 0.9 * y[:-int(0.09 * SR)]
    return norm(y + rng.normal(size=len(t)) * np.exp(-t * 60) * 0.7, 0.3)
def rispa():  # plötuspilari sem stoppar
    t = tt(0.42); f = 700 + 1900 * np.abs(np.sin(2 * np.pi * (1.1 + 3.4 * t) * t)); return norm(sia(rng.normal(size=len(t)), f, 4) * np.minimum(1, (0.42 - t) * 14) * (0.35 + np.abs(np.sin(2 * np.pi * 4.2 * t))), 0.42)
def ris(s=0.62): t = tt(s); p = t / s; return norm((sia(rng.normal(size=len(t)), 400 * 10 ** p) + 0.5 * sinus(s, 220 * 4 ** p)) * p ** 2.2, 0.4)
def ding(): t = tt(0.8); return norm(sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) * h for f, d, h in ((1319, 5, 1), (1976, 6, 0.7), (2637, 9, 0.35))), 0.3)
def tikk(f): t = tt(0.09); return norm(sinus(0.09, f) * np.exp(-t * 40), 0.3)
H = {"upp": swoosh(0.34, 500, 3600), "nidur": swoosh(0.34, 3400, 450), "stutt": swoosh(0.2, 1400, 4200, 0.6), "mjukt": swoosh(0.5, 350, 900) * 0.4, "bomm": bomm(), "djupt": bomm() * 0.45, "smellur": smellur(), "popp": popp(), "kassi": kassi(), "rispa": rispa(), "ris": ris(), "ding": ding(), "tikk": tikk(880), "tikkloka": tikk(1175)}
TOPPUR = {"upp": 0.19, "nidur": 0.19, "stutt": 0.12, "mjukt": 0.27, "ris": 0.62}  # hvenær hljóðið er sterkast: það á að lenda á klippingunni
ALVARA = re.compile(r"\b(died?|dies|dead|killed|murder|starved|assassinated|executed|shot|burn them|burn her|crucified|sentenced|enslaved|Holocaust|orphan|Famine|no freedom|attacked, many)\b", re.I)
PENINGAR = re.compile(r"\b(guilders|pounds (of gold)?|gold|million pounds|Paid|taxed?|Royal Mint|money|got very rich)\b", re.I); SNUNINGUR = re.compile(r"plot twist|\bWrong\b|flops|Absolutely not|EVERY YEAR|Fake news|I lost the paper|not exactly|that's not an army|You LOST", re.I); VA = re.compile(r"Nobel|genius|unreal|aura|insane|Iceland|No cap|glow-up|iconic|hit\.", re.I)
def lidur(s, m):  # þögn á undan línunni, svo höggið heyrist
    return 0.3 if s.get("svar") or s.get("tier") else 0.16 if s.get("nr") or s.get("aldur") else 0.0
def setja_hljod(a, m, t, sr, skipti):  # skipti: úr skipti.mjs, hvenær myndirnar koma
    assert sr == SR; ut = np.concatenate([a, np.zeros(int(SR * 0.4), np.float32)]); rolegt = m.get("taktur") is False
    def baeta(n, hve, styrkur=1.0):
        i = int((hve - TOPPUR.get(n, 0)) * SR); y = H[n]
        if i < 0: y = y[-i:]; i = 0
        y = y[:len(ut) - i]; ut[i:i + len(y)] += y * styrkur
    klipp = ["upp", "stutt", "nidur", "smellur"]; nr = zlib.crc32(m["krokur"].encode()) % 4
    for i, s in enumerate(m["senur"]):
        x = s["texti"]; alvara = bool(ALVARA.search(x)); lengd = t[i + 1] - t[i]
        if s.get("bid"):
            for k in range(int(s["bid"])): baeta("tikk" if k < s["bid"] - 1 else "tikkloka", t[i] + k)
            baeta("ris", t[i + 1]); continue
        if rolegt: i and skipti[i]["ny"] and baeta("mjukt", t[i], 0.8); continue
        if s.get("tier"): baeta("djupt" if s["tier"] == "F" or alvara else "bomm", t[i] + 0.04); baeta("ding", t[i] + 0.1, 0.8) if s["tier"] == "S" and not alvara else None
        elif s.get("svar"): baeta("bomm", t[i] + 0.02); baeta("ding", t[i] + 0.12)
        elif s.get("nr") and m["format"] == "listi": baeta("upp", t[i]); baeta("bomm", t[i] + 0.03, 0.75)
        elif s.get("nr") or s.get("aldur"): baeta("stutt", t[i]); baeta("popp", t[i] + 0.05)
        elif s.get("fra"): baeta("popp", t[i], 0.8)
        elif i == 0: baeta("bomm", 0, 0.6); baeta("upp", 0.19, 0.8)
        elif alvara: baeta("djupt", t[i]); baeta("mjukt", t[i])
        elif skipti[i]["ny"]: baeta(klipp[nr % 4], t[i], 0.85); nr += 1
        # Fleiri en ein mynd í sömu línu: smellur þegar skipt er
        for p in skipti[i]["hve"]: baeta("mjukt" if alvara else klipp[(nr := nr + 1) % 4], t[i] + lengd * p, 0.75)
        if alvara: continue
        hvar = lambda r: t[i] + lengd * min(0.92, (r.end() + 1) / max(1, len(x)))
        if r := PENINGAR.search(x): baeta("kassi", hvar(r), 0.8)
        elif r := SNUNINGUR.search(x): baeta("rispa", hvar(r), 0.8)
        elif r := VA.search(x): baeta("ding", hvar(r), 0.7)
    return ut
