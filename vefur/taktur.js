// Rólegur taktur undir upplestrinum í Skruninu. Búinn til hér í vafranum, svo engin tónlist er sótt og enginn á réttinn að henni.
// Þrjú stef: [slög á mínútu, hljómar (nótur í MIDI)]. Eitt stef er átta slög á hljóm og fer í hring.
const STEF = [[88, [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 59, 64], [55, 59, 62, 65]]], [96, [[50, 57, 60, 65], [55, 59, 62, 65], [48, 55, 59, 64], [57, 60, 64, 67]]], [80, [[52, 59, 62, 67], [48, 55, 59, 62], [55, 59, 62, 66], [50, 57, 60, 66]]]];
const HZ = 22050, hz = (n) => 440 * 2 ** ((n - 69) / 12); let ctx = null, styrkur = null, spilar = null, nuna = -1; const bufar = [];
function semja([bpm, hljomar]) {
  const slag = 60 / bpm, n = Math.round(slag * 4 * hljomar.length * HZ), d = new Float32Array(n), leggja = (t, lengd, f) => { const a = Math.round(t * HZ), m = Math.round(lengd * HZ); for (let i = 0; i < m; i++) d[(a + i) % n] += f(i / HZ, i / m); };
  const thri = (x) => Math.abs(((x % 1) + 1) % 1 * 4 - 2) - 1; let fr = 7; const sud = () => ((fr = (fr * 16807) % 2147483647) / 1073741823.5 - 1);
  hljomar.forEach((h, k) => {
    const t0 = k * 4 * slag; h.forEach((m, j) => leggja(t0 + j * 0.02, slag * 4, (t, p) => thri(t * hz(m)) * 0.07 * Math.min(1, t * 12) * (1 - p) ** 1.3));
    for (const b of [0, 1.5, 2.5]) leggja(t0 + b * slag, slag * 0.9, (t, p) => Math.sin(6.2832 * hz(h[0] - 12) * t) * 0.24 * (1 - p));
    for (const b of [0, 1.75, 2]) leggja(t0 + b * slag, 0.24, (t, p) => Math.sin(6.2832 * (48 * t + 6 * (1 - Math.exp(-t * 28)))) * 0.5 * (1 - p) ** 2);
    for (const b of [1, 3]) leggja(t0 + b * slag, 0.16, (t, p) => sud() * 0.17 * (1 - p) ** 3);
    for (let b = 0; b < 4; b += 0.5) leggja(t0 + (b + (b % 1 ? 0.08 : 0)) * slag, 0.045, (t, p) => sud() * 0.06 * (1 - p) ** 2);
    [4, 5.5, 6.5].forEach((b, j) => leggja(t0 + (b / 2) * slag, slag * 0.8, (t, p) => Math.sin(6.2832 * hz(h[(j + k) % 4] + 12) * t) * 0.07 * (1 - p) ** 2));
  }); return d;
}
const opna = () => { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== "running") ctx.resume().catch(() => {}); };
export const vekjaTakt = () => { try { opna(); } catch { /* enginn taktur */ } }; // þarf að gerast um leið og ýtt er á skjáinn
export function takturA(nr) {
  try {
    opna(); nr %= STEF.length; if (!styrkur) { styrkur = ctx.createGain(); styrkur.gain.value = 0; styrkur.connect(ctx.destination); }
    if (nuna !== nr || !spilar) { spilar?.stop(); if (!bufar[nr]) { const d = semja(STEF[nr]); (bufar[nr] = ctx.createBuffer(1, d.length, HZ)).copyToChannel(d, 0); } spilar = ctx.createBufferSource(); spilar.buffer = bufar[nr]; spilar.loop = true; spilar.connect(styrkur); spilar.start(); nuna = nr; }
    styrkur.gain.setTargetAtTime(0.2, ctx.currentTime, 0.15);
  } catch { /* enginn taktur */ }
}
export function takturAf() { if (styrkur) styrkur.gain.setTargetAtTime(0, ctx.currentTime, 0.08); }
