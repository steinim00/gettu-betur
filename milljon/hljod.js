// Hljóðin í Viltu vinna milljón. Allt er búið til í vafranum, engar hljóðskrár.
// Hver tónn fer í annan af tveimur hópum (takt = klukkan, ahrif = allt hitt), fær svolítinn salarhljóm og endar í sameiginlegri þjöppu,
// svo ekkert stingi í eyrun og klukkan þagni þegar svari er læst. Allt er í d eins og í Skuggabaldri.
// Bassinn fær alltaf yfirtóna, því símahátalarar skila litlu undir 300 riðum.
window.HLJODBLANDA = (af, tilbuid) => {
  let c, inn, salur, sudid, hopar = {};
  const STYRKUR = { takt: 0.5, ahrif: 1 };
  const tengja = (...x) => x.reduce((a, b) => (a.connect(b), b));
  const thjappa = (threshold, ratio, attack, release, knee) => Object.assign(new DynamicsCompressorNode(c, { threshold, ratio, attack, release, knee }));
  function byggja() {
    c = tilbuid || new AudioContext();
    inn = new GainNode(c); salur = new GainNode(c);
    const ut = new GainNode(c, { gain: 0.6 });
    tengja(inn, new BiquadFilterNode(c, { type: "highpass", frequency: 45 }), new BiquadFilterNode(c, { type: "highshelf", frequency: 5200, gain: -5 }), thjappa(-20, 3, 0.006, 0.22, 12), ut, thjappa(-5, 20, 0.002, 0.12, 0), c.destination);
    // Salarhljómur: suð sem deyr út á rúmri sekúndu, ólíkt í hvoru eyra
    const n = Math.floor(c.sampleRate * 1.5), b = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: c.sampleRate });
    for (let r = 0; r < 2; r++) { const d = b.getChannelData(r); let y = 0; for (let i = 0; i < n; i++) { const t = i / n; y += (Math.random() * 2 - 1 - y) * (0.55 - 0.42 * t); d[i] = y * (1 - t) ** 3.2; } }
    tengja(salur, new BiquadFilterNode(c, { type: "highpass", frequency: 220 }), new ConvolverNode(c, { buffer: b }), new GainNode(c, { gain: 0.75 }), inn);
    sudid = new AudioBuffer({ length: c.sampleRate / 4, sampleRate: c.sampleRate }); const s = sudid.getChannelData(0); for (let i = 0; i < s.length; i++) s[i] = Math.random() * 2 - 1;
  }
  // Hver hópur á sína rás og sitt bergmál, svo hvort tveggja þagni í einu
  const hopur = (n) => (hopar[n] ??= (() => { const g = new GainNode(c, { gain: STYRKUR[n] }), b = new GainNode(c, { gain: STYRKUR[n] }); g.connect(inn); b.connect(salur); return { g, b }; })());
  // Slökkt er mjúklega á hópi, líka á því sem er á dagskrá en ekki byrjað
  function thagna(...n) { if (!c) return; for (const x of n.length ? n : Object.keys(hopar)) { const h = hopar[x]; if (!h) continue; delete hopar[x]; for (const g of [h.g, h.b]) { g.gain.setTargetAtTime(0, c.currentTime, 0.05); if (!tilbuid) setTimeout(() => g.disconnect(), 400); } } }
  function leid(t, o) { // hljóðstyrkur, staður í rýminu og salarhljómur
    const { s, l, upp = 0.008, halda = 0, pan = 0, bergmal = 0.22, h = "ahrif" } = o, g = new GainNode(c, { gain: 0 }), p = new StereoPannerNode(c, { pan });
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(s, t + upp);
    if (halda) { g.gain.setValueAtTime(s, t + Math.max(upp, l - halda)); g.gain.setTargetAtTime(0, t + Math.max(upp, l - halda), halda / 4); } else g.gain.setTargetAtTime(0, t + upp, Math.max(0.01, (l - upp) / 4.5));
    const ut = hopur(h); g.connect(p).connect(ut.g); if (bergmal) p.connect(new GainNode(c, { gain: bergmal })).connect(ut.b); return g;
  }
  function rodd(f, b, l, s, o = {}) {
    const t = c.currentTime + b, { teg = "triangle", til = f, sia = 0, siaTil = sia, breitt = 0 } = o, g = leid(t, { s: breitt ? s / 2 : s, l, ...o }), lok = t + l + 0.35;
    const vid = sia ? new BiquadFilterNode(c, { type: "lowpass", frequency: sia, Q: 0.6 }) : g; if (sia) { vid.frequency.setValueAtTime(sia, t); vid.frequency.exponentialRampToValueAtTime(siaTil, t + l); vid.connect(g); }
    for (const d of breitt ? [-breitt, breitt] : [0]) { const x = new OscillatorNode(c, { type: teg, frequency: f, detune: d }); x.frequency.setValueAtTime(f, t); if (til !== f) x.frequency.exponentialRampToValueAtTime(til, t + l); x.connect(vid); x.start(t); x.stop(lok); }
  }
  // Mjúkt tif í stað pípsins sem var
  function tif(b, s, pan = 0) { const t = c.currentTime + b, x = new AudioBufferSourceNode(c, { buffer: sudid }), g = leid(t, { s, l: 0.05, upp: 0.002, pan, bergmal: 0.12, h: "takt" }); tengja(x, new BiquadFilterNode(c, { type: "bandpass", frequency: 2300, Q: 2.2 }), g); x.start(t, 0, 0.08); }
  const slag = (b, s, f = 62, h = "ahrif") => { rodd(f * 2.1, b, 0.24, s, { teg: "sine", til: f, bergmal: 0, h }); rodd(f * 7, b, 0.14, s * 0.5, { til: f * 4, sia: 1100, bergmal: 0.15, h }); };
  const hljomur = (T, b, l, s, o = {}) => T.forEach((f, i) => rodd(f, b, l, s, { teg: "sawtooth", breitt: 6, sia: 700, siaTil: 1300, upp: 0.12, halda: l * 0.55, pan: (i / Math.max(1, T.length - 1) - 0.5) * 0.7, bergmal: 0.3, ...o }));
  const bjalla = (f, b, l, s, o = {}) => { rodd(f, b, l, s, { bergmal: 0.35, ...o }); rodd(f * 2, b, l * 0.55, s * 0.28, { teg: "sine", bergmal: 0.35, ...o }); };
  const D = 73.42, FIS = 1.2599, F = 1.1892, G = 1.3348, A = 1.4983, B = 1.5874, C = 1.7818;
  const HLJOD = {
    // Klukkan, eitt slag á sekúndu. b er tíminn fram að slaginu, svo takturinn sé jafn þótt teljarinn sé það ekki
    takt: (s, b = 0) => {
      const n = 30 - s, r = [D, D, D * F, D * C / 2][(n >> 2) % 4], dur = (n >> 2) % 4 > 1, a = [1, dur ? FIS : F, A, dur ? FIS : F][n % 4], h = "takt", v = s <= 10 ? 1 : s <= 20 ? 0.85 : 0.7;
      slag(b, 0.2 * v, r * 0.85, h); rodd(r * 2, b, 0.5, 0.11 * v, { sia: 800, bergmal: 0.15, h }); bjalla(r * 4 * a, b, 0.5, 0.05 * v, { pan: n % 2 ? 0.35 : -0.35, h }); tif(b, 0.12 * v, -0.15);
      if (s <= 20) { rodd(r * 2, b + 0.5, 0.25, 0.06 * v, { sia: 800, bergmal: 0.15, h }); bjalla(r * 4 * A, b + 0.5, 0.35, 0.03 * v, { pan: n % 2 ? -0.35 : 0.35, h }); tif(b + 0.5, 0.08 * v, 0.15); }
      if (s <= 10) { const e = D * 4 * [1, 1.1225, F, G, A, B, C, 2, 2.245, 2 * G][10 - s]; rodd(e, b, 1.05, 0.05 + (10 - s) * 0.003, { teg: "sawtooth", breitt: 7, sia: 900, siaTil: 1500, upp: 0.1, halda: 0.4, h }); tif(b + 0.25, 0.05, 0.4); tif(b + 0.75, 0.05, -0.4); }
      if (s <= 3) bjalla(D * 8, b, 0.7, 0.09, { h });
    },
    // Svarið læst: hjartsláttur og dimmur hljómur sem opnast rétt áður en svarið kemur í ljós
    laest: () => { thagna("takt"); for (let i = 0; i < 4; i++) { slag(i * 0.42, 0.26 + i * 0.03, 60); slag(i * 0.42 + 0.15, 0.17 + i * 0.02, 55); } hljomur([D * 2, D * 2 * A, D * 4, D * 4 * F, D * 4 * A], 0, 1.62, 0.062, { sia: 320, siaTil: 2600, upp: 0.5, halda: 0.12 }); },
    rett: () => { thagna(); [D * 4, D * 4 * FIS, D * 4 * A, D * 8].forEach((f, i) => bjalla(f, i * 0.09, 1.05, 0.17, { pan: i * 0.2 - 0.3 })); hljomur([D * 2, D * 2 * A, D * 4 * FIS], 0.02, 1.6, 0.075); slag(0, 0.22); },
    rangt: () => { thagna(); [D * 4 * F, D * 2 * B, D * 2 * F, D * 2].forEach((f, i) => rodd(f, i * 0.17, i === 3 ? 1.3 : 0.9, 0.2, { teg: "sawtooth", breitt: 5, sia: 1500, siaTil: 600, til: f * 0.975, upp: 0.02, bergmal: 0.3 })); slag(0, 0.24, 58); slag(0.4, 0.28, 48); },
    kjosa: () => { thagna("takt"); for (let i = 0; i < 13; i++) { rodd(D * 4 * [1, F, A, C][i % 4], i * 0.21, 0.24, 0.085, { sia: 2200, pan: [-0.5, 0.5, -0.2, 0.2][i % 4], bergmal: 0.3 }); if (i % 2 === 0) slag(i * 0.21, 0.13); } },
    kosid: (b = 0) => { [D * 4, D * 4 * FIS, D * 4 * A, D * 8].forEach((f, i) => bjalla(f, b + i * 0.035, 1.2, 0.085, { pan: i * 0.25 - 0.37 })); },
    timinn: () => { thagna(); [D * 4, D * 2 * B, D * 2 * F].forEach((f, i) => rodd(f, i * 0.05, 2.2, 0.16, { teg: "sawtooth", breitt: 7, sia: 1900, siaTil: 260, til: f * 0.944, upp: 0.02, pan: i * 0.4 - 0.4, bergmal: 0.35 })); slag(0, 0.3, 52); slag(0.5, 0.2, 46); },
    // Þrír ljóskastarar kvikna (0, 0,7 og 1,4 sek.) og svo opnast hljómurinn
    kynning: () => { thagna(); [[D, 0], [D * A, 0.7], [D * 2, 1.4]].forEach(([f, b], i) => { slag(b, 0.24); hljomur([f, f * 2], b, 3.3 - b, 0.06, { sia: 300, siaTil: 1000 }); bjalla(f * 4, b, 1, 0.075, { pan: [-0.5, 0.5, 0][i] }); }); [D * 4, D * 4 * FIS, D * 4 * A, D * 8].forEach((f, i) => bjalla(f, 2.3 + i * 0.06, 1.4, 0.09, { pan: i * 0.25 - 0.37 })); },
    threp: () => { [D * 8, D * 8 * FIS, D * 8 * A, D * 16].forEach((f, i) => bjalla(f, i * 0.13, i === 3 ? 1.5 : 0.6, 0.085, { pan: i * 0.2 - 0.3 })); hljomur([D * 2, D * 2 * A, D * 4, D * 4 * FIS], 0, 2, 0.055); slag(0, 0.22); slag(0.39, 0.2); },
    sigur: () => { thagna(); [1, FIS, A, 2, A, 2, 2 * FIS].forEach((x, i) => bjalla(D * 8 * x, i * 0.16, i === 6 ? 2.6 : 0.6, 0.12, { pan: i % 2 ? 0.3 : -0.3 })); hljomur([D * 2, D * 2 * A, D * 4], 0, 0.55, 0.075); hljomur([D * G * 2, D * 4, D * 4 * G * FIS], 0.48, 0.55, 0.075); hljomur([D, D * 2, D * 2 * A, D * 4, D * 4 * FIS, D * 4 * A], 0.96, 3.2, 0.075, { siaTil: 2200 }); [0, 0.32, 0.64, 0.96].forEach((b) => slag(b, 0.26)); },
  };
  const orugg = (f) => (...x) => { if (af()) return; try { if (!c) byggja(); if (!tilbuid) c.resume(); f(...x); } catch { /* leikurinn gengur án hljóðs */ } };
  return { HLJOD: Object.fromEntries(Object.entries(HLJOD).map(([k, f]) => [k, orugg(f)])), tonn: orugg((f, b, l, s = 0.12, teg = "triangle", til = f) => rodd(f, b, l, s, { teg, til, sia: teg === "triangle" ? 0 : 1200 })), thagna };
};
