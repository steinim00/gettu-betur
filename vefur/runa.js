// Runan: hve marga daga í röð hefur nemandinn staðið sig? Hreinn reikningur, engin tenging (tests/runa.test.mjs).
// Til og með 23. des. 2026 telst dagur ef nemandinn kom á síðuna. Frá og með 24. des. þarf 10 svör sama dag.
// Einn frídagur í viku (mán. til sun.) er sjálfkrafa fyrirgefinn: hann slítur ekki rununni en telst ekki með.
// Dagurinn í dag slítur aldrei neinu, hann er ekki búinn.
export const MARK = 10, SVOR_FRA = "d20261224", AFANGAR = [7, 30, 100];
const DAGUR = 86400000;
export const daglykill = (t = Date.now()) => "d" + new Date(t).toISOString().slice(0, 10).replaceAll("-", ""); // UTC er íslenskur tími
const vika = (t) => Math.floor((Math.floor(t / DAGUR) + 3) / 7); // 1. jan. 1970 var fimmtudagur, svo vikan byrjar á mánudegi

const naddur = ({ heimsoknir = {}, svor = {} }, t) => { const d = daglykill(t); return d < SVOR_FRA ? !!(heimsoknir[d] || svor[d]) : (svor[d] || 0) >= MARK; };
// Vikan sem stendur yfir, mánudagur fyrst: n = náðist, i = í dag og ekki komið enn, m = datt út, e = á eftir að koma
export function vikan(dagar = {}, nu = Date.now()) { const d = (Math.floor(nu / DAGUR) + 3) % 7; return Array.from({ length: 7 }, (_, i) => (i > d ? "e" : naddur(dagar, nu + (i - d) * DAGUR) ? "n" : i === d ? "i" : "m")); }

// heimsoknir: { d20261223: 1 }   svor: { d20261224: 12 }
export function reiknaRunu({ heimsoknir = {}, svor = {} } = {}, nu = Date.now()) {
  const nad = (t) => naddur({ heimsoknir, svor }, t), fri = new Set(); let lengd = nad(nu) ? 1 : 0;
  for (let t = nu - DAGUR; ; t -= DAGUR) { if (nad(t)) { lengd++; continue; } if (fri.has(vika(t))) break; fri.add(vika(t)); }
  return { lengd, buid: nad(nu), idag: svor[daglykill(nu)] || 0, svorTelja: daglykill(nu) >= SVOR_FRA, afangi: AFANGAR.filter((a) => lengd >= a).pop() || 0 };
}

// Línan sem bætist aftan við tilkynningar: hve margar spurningar vantar í dag til að halda rununni. Tóm sé runan engin eða dagurinn búinn.
// Sami reikningur er í scripts/tilkynningar/Code.gs fyrir tímasettar tilkynningar (tests/timasetning.test.mjs ber þá saman).
export function runulina(dagar, nu = Date.now()) {
  const r = reiknaRunu(dagar, nu), v = MARK - r.idag; if (!r.lengd || r.buid || !r.svorTelja || v < 1) return "";
  return `${v === 1 ? "Ein spurning" : `${v} spurningar`} eftir í dag til að halda ${r.lengd} ${r.lengd % 10 === 1 && r.lengd % 100 !== 11 ? "dags" : "daga"} rununni 🔥`;
}

// Heimsóknir voru ekki skráðar áður. Þær eru lesnar úr því sem ber dagsetningu: svörum, opnuðum glærum, síðum og verkefnum.
// Dagar þar sem nemandinn skoðaði síðuna án þess að neitt af þessu skráðist sjást ekki.
const ms = (t) => (typeof t === "number" ? t : t?.toMillis?.() || 0);
export function eldriHeimsoknir(gogn, svartimar = []) {
  const t = [...svartimar, gogn.lastActive, gogn.sidastSvaradAt, gogn.createdAt, ...Object.values(gogn.glaeruLesid || {}), ...Object.values(gogn.profSkilad || {}), ...["flipar", "verkefniOpnud", "glaerurOpnad"].flatMap((k) => Object.values(gogn[k] || {}).map((x) => x?.sidast))].map(ms).filter(Boolean);
  return Object.fromEntries([...new Set([...t.map(daglykill), ...Object.keys(gogn.svarDagar || {})])].sort().map((d) => [d, 1]));
}
