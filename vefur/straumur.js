// Hvað kemur næst í Skruninu? Hreinn reikningur, engin tenging við síðuna (tests/straumur.test.mjs).
// Fimm spjöld í hring: tveir fróðleiksmolar, ein ágiskun, einn moli og ein spurning. Pása eftir hver 25 spjöld.
export const TAKTUR = ["moli", "moli", "giska", "moli", "spurning"], PASA = 25;
export const tegund = (nr) => (nr && nr % (PASA + 1) === PASA ? "pasa" : TAKTUR[(nr - Math.floor(nr / (PASA + 1))) % TAKTUR.length]);

const EKKI = /frh|framhald|fleiri|nokkr|ýmis|yfirlit|heimild|spurning|[?:]|\bog\b.*\bog\b|^\d+$/i;
const titill = (s) => (s.title || "").trim();
export const erMoli = (s) => { const t = titill(s), b = (s.body || "").trim().length; return t.length >= 3 && t.length <= 70 && b >= (s.image ? 40 : 90); };
// Mynd og stutt heiti sem hægt er að giska á. Heiti sem koma tvisvar í safninu eða eru heiti safnsins sjálfs eru ekki notuð.
export const erGiska = (s, allar, safn = "") => { const t = titill(s); return !!s.image && t.length >= 3 && t.length <= 42 && !EKKI.test(t) && t.toLowerCase() !== safn.toLowerCase() && allar.filter((x) => titill(x) === t).length === 1; };

// Dregið með vægi: það sem er á forsíðunni kemur oftast, svo efni sem nemandinn hefur geymt. Aldrei sama safn og síðast.
export function draga(sofn, { oftar = [], geymd = [], sidast = "" } = {}, tala = Math.random()) {
  const l = sofn.filter((s) => s.slug !== sidast || sofn.length === 1), v = l.map((s) => 1 + (oftar.includes(s.slug) ? l.length / 12 : 0) + (geymd.includes(s.slug) ? l.length / 25 : 0));
  let r = tala * v.reduce((a, b) => a + b, 0); for (let i = 0; i < l.length; i++) if ((r -= v[i]) < 0) return l[i]; return l[l.length - 1];
}
