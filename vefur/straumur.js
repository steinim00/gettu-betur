// Hvað kemur næst í Skruninu? Hreinn reikningur, engin tenging við síðuna (tests/straumur.test.mjs).
// Lesefni og myndbönd til skiptis, og ein spurning á hver tíu spjöld. Pása eftir hver 25 spjöld.
//   moli     glæra til að lesa                       saga     myndband úr einni glæru, setning fyrir setningu
//   syrpa    myndband með nokkrum glærum úr safni    youtube  myndband úr data/myndbond.json
export const TAKTUR = ["syrpa", "moli", "saga", "moli", "youtube", "moli", "syrpa", "moli", "saga", "spurning"], PASA = 25;
export const tegund = (nr) => (nr && nr % (PASA + 1) === PASA ? "pasa" : TAKTUR[(nr - Math.floor(nr / (PASA + 1))) % TAKTUR.length]);

const titill = (s) => (s.title || "").trim();
const heitiILagi = (s) => { const t = titill(s); return t.length >= 3 && t.length <= 70; };
export const erMoli = (s) => heitiILagi(s) && (s.body || "").trim().length >= (s.image ? 40 : 90);

/* ---------- Myndböndin: textanum skipt í senur ---------- */
// Punktur endar setningu nema á eftir skammstöfun (t.d., f. Kr., skv.) eða raðtölu (17. júní)
const STYTT = /(^|[\s(.])(\p{L}|skv|sbr|þ\.?e|a\.?m\.?k|frh|ca|ath|nr|bls|st|dr|kr|jr|sr|mr|mrs|u\.?þ\.?b|o\.?s\.?frv|m\.?a|t\.?d)\.$/iu;
const opinn = (s) => s.length < 220 && s.split("(").length > s.split(")").length; // í miðjum sviga
export function setningar(texti) {
  const ut = []; let s = ""; for (const o of (texti || "").replace(/\s+/g, " ").trim().split(" ")) { s += (s ? " " : "") + o; if (/[.!?…]["“”)]?$/.test(o) && !STYTT.test(s) && !/\d\.$/.test(o) && !opinn(s)) { ut.push(s); s = ""; } }
  if (s) ut.push(s); return ut;
}
// Langri setningu er skipt við kommu eða orðabil svo hún komist fyrir á skjánum
function kljufa(s, mest) { if (s.length <= mest) return [s]; const b = s.slice(0, mest), k = b.lastIndexOf(", "), i = k > mest * 0.45 ? k + 1 : b.lastIndexOf(" "); return i < 1 ? [s] : [s.slice(0, i), ...kljufa(s.slice(i).trim(), mest)]; }
export function textasenur(texti, { mest = 130, fjoldi = 9 } = {}) {
  const ut = []; for (const s of setningar(texti).flatMap((x) => kljufa(x, mest))) { const a = ut.at(-1); a && a.length + s.length < mest * 0.7 ? (ut[ut.length - 1] = a + " " + s) : ut.push(s); } return ut.slice(0, fjoldi);
}
export const erSaga = (s) => heitiILagi(s) && !!s.image && textasenur(s.body).length >= 3;
export const erSyrpa = (s) => heitiILagi(s) && !/frh|framhald|fleiri|nokkr|ýmis|yfirlit/i.test(titill(s)) && !!s.image && (setningar(s.body)[0] || "").length >= 25;
const myndir = (s) => (s.images?.length ? s.images : [s.image]);
export const sogusenur = (s) => [{ stort: titill(s), mynd: myndir(s)[0] }, ...textasenur(s.body).map((t, i) => ({ texti: t, mynd: myndir(s)[(i + 1) % myndir(s).length] }))];
export const syrpusenur = (heiti, l) => [{ stort: heiti.replace(/\s*[–-]?\s*glósur$/i, ""), mynd: l[0].image }, ...l.map((s) => ({ heiti: titill(s), texti: textasenur(setningar(s.body)[0], { mest: 150 })[0], mynd: s.image }))];
// Tími til að lesa hverja senu, í ms
export const lengd = (s) => (s.stort ? 2200 : 1500 + ((s.heiti || "").length + (s.texti || "").length) * 58);

// Dregið með vægi: það sem er á forsíðunni kemur oftast, svo efni sem nemandinn hefur geymt. Aldrei sama safn og síðast.
export function draga(sofn, { oftar = [], geymd = [], sidast = "" } = {}, tala = Math.random()) {
  const l = sofn.filter((s) => s.slug !== sidast || sofn.length === 1), v = l.map((s) => 1 + (oftar.includes(s.slug) ? l.length / 12 : 0) + (geymd.includes(s.slug) ? l.length / 25 : 0));
  let r = tala * v.reduce((a, b) => a + b, 0); for (let i = 0; i < l.length; i++) if ((r -= v[i]) < 0) return l[i]; return l[l.length - 1];
}
// Breytist textinn á glærunni passar upplesturinn ekki lengur. Þá er myndbandið sýnt án hans.
export const undirskrift = (senur) => { let a = 5381; for (const c of senur.map((s) => [s.stort, s.heiti, s.texti].join("|")).join("\n")) a = ((a * 33) ^ c.codePointAt(0)) >>> 0; return a.toString(36); };
