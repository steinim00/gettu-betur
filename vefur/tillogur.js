// Hvaða spil eiga að vera á forsíðu hvers og eins? Hreinn reikningur, engin tenging við gagnagrunn eða síðu,
// svo hægt er að prófa hann beint (tests/tillogur.test.mjs).
//
// Röðin: 1) það sem þjálfarinn setti, 2) það sem er í gangi, glærur eða spurningar (nýlegast fyrst), 3) það sem gekk illa og þarf að
// rifja upp, 4) það sem nemandinn valdi sjálfur, 5) ný söfn úr þeim flokkum sem hann er mest í.
// Söfn sem eru kláruð með góðum árangri detta út.
const DAGUR = 86400000;
const hnignun = (t, nu, dagar) => (t ? Math.exp(-Math.max(0, nu - t) / DAGUR / dagar) : 0);

// sofn: [{ slug, titill, flokkur, alls }]   alls = fjöldi spurninga (0 = ekki hægt að spila)
// virkni: { slug: { svarad, rett, pass, sidast, nyleg, opnad, lengst, af } }   nyleg = svör síðustu 14 daga,
//   lesid = nemandinn merkti sjálfur sem lesið, opnad = hvenær glærurnar voru síðast opnaðar, lengst/af = hve langt í þær nemandinn komst
// valin: { slug: tími }   uthlutad: [slug]
export function reiknaHond({ sofn, virkni = {}, valin = {}, uthlutad = [], fjoldi = 8, ny = 2, nu = Date.now() }) {
  const eftirSlug = new Map(sofn.map((s) => [s.slug, s])), ut = [], ahugi = new Map(), fyrirmynd = new Map();
  for (const s of sofn) {
    const v = virkni[s.slug] || {}, svarad = Math.min(v.svarad || 0, s.alls || v.svarad || 0), metin = Math.max(0, (v.svarad || 0) - (v.pass || 0)), hlutfall = metin ? (v.rett || 0) / metin : null;
    const ferskt = hnignun(v.sidast, nu, 7), skodad = hnignun(v.opnad, nu, 5), buid = s.alls > 0 && svarad >= s.alls, fra = uthlutad.includes(s.slug), valid = valin[s.slug];
    let stig = 0, astaeda = "", tegund = "";
    const setja = (n, t, a) => { if (n > 0) { stig += n; if (!tegund) { tegund = t; astaeda = a; } } };
    if (fra && !(buid && hlutfall >= 0.8)) setja(500, "uthlutad", svarad ? `${svarad} af ${s.alls} svarað` : "Ekki byrjað");
    if (metin >= 5 && hlutfall < 0.65) setja(35 + 45 * (0.65 - hlutfall) + 15 * ferskt + (buid ? 12 : 0), "upprifjun", `${Math.round(hlutfall * 100)}% rétt, gott að rifja upp`);
    if (svarad && !buid) setja(28 + 55 * ferskt + Math.min(12, v.nyleg || 0), "gangi", `Í gangi, ${svarad} af ${s.alls} svarað`);
    const lesid = v.lesid ? 1 : v.af ? Math.min(1, (v.lengst || 0) / v.af) : 0; // eigin merking nemandans („Búin(n) að lesa“) gildir umfram talninguna
    if (skodad > 0.05 && !buid) setja(20 + 45 * skodad + 10 * (lesid > 0 && lesid < 1), "skodad", !v.lengst && !v.lesid ? "Glærurnar opnaðar nýlega" : lesid >= 0.95 ? "Glærurnar lesnar, spurningar eftir" : `Les glærurnar, komst á ${v.lengst} af ${v.af}`);
    if (valid && !(buid && hlutfall >= 0.8)) setja(30 + 20 * hnignun(valid === true ? 0 : valid, nu, 21), "valid", "Valið í Glærum");
    // Áhugi á flokknum: allt sem er nýlegt telur, líka það sem er búið
    const a = 3 * ferskt + Math.min(3, (v.nyleg || 0) / 5) + 2 * skodad + (valid ? 1 : 0) + (fra ? 0.5 : 0);
    if (a > 0.2) { ahugi.set(s.flokkur, (ahugi.get(s.flokkur) || 0) + a); if (!fyrirmynd.has(s.flokkur) || fyrirmynd.get(s.flokkur).a < a) fyrirmynd.set(s.flokkur, { a, titill: s.titill }); }
    if (stig > 0) ut.push({ slug: s.slug, stig, tegund, astaeda });
  }
  ut.sort((a, b) => b.stig - a.stig);
  const til = new Set(ut.map((x) => x.slug)), nytt = [], flokkar = [...ahugi].sort((a, b) => b[1] - a[1]).map(([f]) => f);
  // Eitt nýtt safn úr hverjum flokki í einu, vinsælasti flokkurinn fyrst
  const rod = flokkar.map((f) => sofn.filter((s) => s.flokkur === f && s.alls >= 4 && !til.has(s.slug) && !(virkni[s.slug]?.svarad > 0)));
  for (let i = 0; nytt.length < ny && rod.some((l) => l[i]); i++) rod.forEach((l) => { if (l[i] && nytt.length < ny) nytt.push({ slug: l[i].slug, stig: 0, tegund: "nytt", astaeda: `Líkt og ${fyrirmynd.get(l[i].flokkur).titill}` }); });
  return [...ut.slice(0, Math.max(0, fjoldi - nytt.length)), ...nytt].filter((x) => eftirSlug.has(x.slug));
}

// Forsíðan byrjar á þremur spilum: Sækja appið, Hraðapakkanum og einu safni. Það sem nemandinn setti sjálfur á hendi (eða þjálfarinn
// úthlutaði) sést alltaf, reiknuðu tillögurnar fylla bara upp í. Spil sem tekið er af kemur ekki aftur sem tillaga, og plássið
// er autt þann daginn svo nýtt spil stökkvi ekki strax inn í staðinn.
// eigin sést alltaf, fylla er það af því sem kemur í stað tillögunnar (t.d. það sem þjálfarinn setti)
export const SOFN_A_FORSIDU = 1;
export function thrjuSpil(rod, { eigin = [], fylla = eigin, falin = {}, nu = Date.now() }) {
  const sjast = rod.filter((x) => eigin.includes(x.slug) || !falin[x.slug]), mitt = sjast.filter((x) => eigin.includes(x.slug));
  const nyfalin = Object.entries(falin).filter(([s, t]) => s !== "hradapakki" && s !== "app" && s !== "skrun" && nu - t < 86400000).length;
  const laust = Math.max(0, SOFN_A_FORSIDU - mitt.filter((x) => fylla.includes(x.slug)).length - nyfalin), fyllt = new Set(sjast.filter((x) => !eigin.includes(x.slug)).slice(0, laust));
  return sjast.filter((x) => eigin.includes(x.slug) || fyllt.has(x));
}

// Hve oft er búið að fara í gegnum spurningarnar? fjoldar = hve oft hverri spurningu hefur verið svarað.
// Umferð er búin þegar öllum hefur verið svarað, nu er hve mörgum er svarað í þeirri sem er í gangi.
export function telja(fjoldar) { const alls = fjoldar.length, umferdir = alls ? Math.min(...fjoldar) : 0; return { alls, umferdir, nu: fjoldar.filter((x) => x > umferdir).length, gert: fjoldar.filter(Boolean).length }; }
export function framvindutexti({ alls, umferdir, nu }) {
  if (!alls) return ""; if (!umferdir) return nu ? `${nu} af ${alls} svarað` : `${alls} spurningar, ekki byrjað`;
  return `Farið ${umferdir === 1 ? "einu sinni" : `${umferdir} ${umferdir % 10 === 1 && umferdir % 100 !== 11 ? "sinni" : "sinnum"}`} í gegnum${nu ? `, ${nu} af ${alls} í umferð ${umferdir + 1}` : ""}`;
}
