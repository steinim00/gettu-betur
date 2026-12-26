"""Hljóðblöndun hlaðvarpanna: stefið í byrjun, brandaratromman, bollinn, herbergið sem þau sitja í og hvar hvor þeirra heyrist.
   Allt reiknað hér, svo enginn á réttinn að því. Er sér skrá svo hin myndböndin séu ekki blönduð upp á nýtt þegar þessu er breytt."""
import numpy as np
SR = 24000; HRADI, THOGN = 1.12, 0.34; rng = np.random.default_rng(11)  # HRADI: hve hratt samtölin eru, THOGN: lengsta þögn inni í línu
tt = lambda s: np.arange(int(SR * s)) / SR
norm = lambda x, h: (x / max(1e-6, np.abs(x).max()) * h).astype(np.float32)
def sud(s, d, hatt=0.0): t = tt(s); y = rng.normal(size=len(t)) * np.exp(-t * d); return np.diff(y, prepend=0) if hatt else y
def tromma(f, s=0.28, d=16): t = tt(s); return np.sin(2 * np.pi * np.cumsum(f * (1 + 0.6 * np.exp(-t * 40))) / SR) * np.exp(-t * d) + sud(s, 45) * 0.25
def leggja(ut, y, hve, h=1.0): i = int(hve * SR); y = y[:max(0, len(ut) - i)]; ut[i:i + len(y)] += y * h
def badumtss():  # tvö högg og diskur
    ut = np.zeros(int(SR * 1.3)); leggja(ut, tromma(210), 0); leggja(ut, tromma(150), 0.13); leggja(ut, sud(1.0, 5.5, 1) * 0.55 + tromma(70, 1.0, 14)[:SR] * 0.8, 0.3); return norm(ut, 0.3)
def flauta():  # leikhlé: „One nil!“
    t = tt(0.5); f = 2350 + 90 * np.sign(np.sin(2 * np.pi * 38 * t)); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t * 60) * np.minimum(1, (0.5 - t) * 25), 0.13)
def bolli(): t = tt(0.8); g = lambda: sum(np.sin(2 * np.pi * f * t) * np.exp(-t * q) * h for f, q, h in ((3140, 11, 1), (4710, 15, 0.6), (6890, 22, 0.35))); ut = g(); ut[int(0.14 * SR):] += 0.6 * g()[:-int(0.14 * SR)]; return norm(ut, 0.12)
def tonn(n, s, d, gerd): t = tt(s); f = 440 * 2 ** ((n - 69) / 12); y = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t) if gerd else np.tanh(2.2 * np.sin(2 * np.pi * f * t)); return y * np.exp(-t * d) * np.minimum(1, t * 250)
def stef(folk):  # stutt stef þáttarins undir fyrstu orðunum
    ut = np.zeros(int(SR * 2.4))
    if folk == "gaurar":
        for n, h in ((40, 0), (40, 0.24), (43, 0.36), (45, 0.6), (40, 0.96)): leggja(ut, tonn(n, 0.5, 6, 0) * 0.5, h)
        for h in (0, 0.48, 0.96): leggja(ut, tromma(62, 0.3, 14), h)
        for h in (0.24, 0.72): leggja(ut, sud(0.2, 22), h, 0.22)
        leggja(ut, sud(1.0, 5, 1), 0.96, 0.3)
    else:
        for i, n in enumerate((72, 76, 79, 83, 84)): leggja(ut, tonn(n, 1.1, 5, 1) * 0.5, i * 0.12)
        for n in (60, 64, 67, 71): leggja(ut, tonn(n, 1.5, 2.6, 1) * 0.22, 0.6)
        for h in (0.3, 0.6): leggja(ut, sud(0.12, 40, 1), h, 0.35)
    return norm(ut, 0.2)
H = {"badum": badumtss(), "flauta": flauta(), "bolli": bolli()}
def _oma(n, frae):  # lítið, dempað herbergi: örfá snör endurkast og stuttur hali
    r = np.random.default_rng(frae); y = np.zeros(n); y[0] = 0
    for k in range(9): y[int(SR * r.uniform(0.004, 0.032))] += r.choice([-1, 1]) * r.uniform(0.25, 0.7) * 0.75 ** k
    t = np.arange(n) / SR; h = r.normal(size=n) * np.exp(-t * 32) * 0.06; h = np.convolve(h, np.ones(5) / 5, "same"); return y + h
def folding(a, b): n = 1 << int(np.ceil(np.log2(len(a) + len(b)))); return np.fft.irfft(np.fft.rfft(a, n) * np.fft.rfft(b, n), n)[:len(a)]
def herbergi(A, B, hlutfall=0.17):
    """A og B eru raddirnar hvor á sinni rás. Þær sitja sín hvorum megin, leka örlítið í hljóðnema hvor annarrar og eru í sama herbergi."""
    n = int(SR * 0.22); s = A + B; W, H_ = folding(s, _oma(n, 1)) * hlutfall, folding(s, _oma(n, 2)) * hlutfall; tof = int(SR * 0.0004); sein = lambda x: np.concatenate([np.zeros(tof, x.dtype), x[:-tof]])
    loft = np.convolve(rng.normal(size=len(A)), np.ones(9) / 9, "same") * 0.0011  # þögnin er ekki alveg tóm
    return np.stack([A + 0.62 * sein(B) + W + loft, 0.62 * sein(A) + B + H_ + np.roll(loft, 911)])
def jafna_rodd(a, mark=0.12):
    """Hljóðneminn nálægt: dýpsta drunið burt, og háværu orðin tekin niður svo hvíslið heyrist líka."""
    n = 1 << int(np.ceil(np.log2(len(a) + 1))); f = np.fft.rfftfreq(n, 1 / SR); g = 1 / (1 + (70 / np.maximum(f, 1)) ** 4) * (1 + 0.18 * np.exp(-((f - 3500) / 1800) ** 2) + 0.12 * np.exp(-((f - 180) / 90) ** 2)); a = np.fft.irfft(np.fft.rfft(a, n) * g, n)[:len(a)]
    m = int(SR * 0.03); e = np.sqrt(np.convolve(a ** 2, np.ones(m) / m, "same") + 1e-9); t = 0.7 * np.sqrt(np.mean(a[e > 0.1 * e.max()] ** 2)); a = a * np.minimum(1, (t / np.maximum(e, 1e-6)) ** 0.35)
    return (a / max(1e-4, np.sqrt(np.mean(a[e > 0.1 * e.max()] ** 2))) * mark).astype(np.float32)
