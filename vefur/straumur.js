// Hvað kemur næst í Skruninu? Hreinn reikningur, engin tenging við síðuna (tests/straumur.test.mjs).
//   saga   myndband með eigin handriti     moli   glæra til að lesa, um einhvern sem var að sjást     spurning
export const TAKTUR = ["saga", "saga", "moli", "saga", "spurning"], PASA = 25;
export const tegund = (nr) => (nr && nr % (PASA + 1) === PASA ? "pasa" : TAKTUR[(nr - Math.floor(nr / (PASA + 1))) % TAKTUR.length]);

const titill = (s) => (s.title || "").trim();
const heitiILagi = (s) => { const t = titill(s); return t.length >= 3 && t.length <= 70; };
export const erMoli = (s) => heitiILagi(s) && (s.body || "").trim().length >= (s.image ? 40 : 90);

// Tími til að lesa hverja línu ef ekkert hljóð er, í ms
export const lengd = (s) => s.bid ? s.bid * 1000 : 900 + s.texti.length * 52;

/* ---------- Skjátextinn: fá orð í einu, og hvenær hvert orð er lesið ---------- */
// Skilar [{ ord: [{ o, fra }] }] þar sem fra er hlutfall af senunni (0 til 1). Orð fær tíma eftir lengd, og bið er eftir greinarmerkjum.
export function skjatexti(s) {
  const hluti = (t, titill) => (t || "").split(" ").filter(Boolean).map((o, i, l) => ({ o, titill, v: Math.min(26, o.replace(/\d/g, "xxxxx").length + 1.5) + (i === l.length - 1 ? 8 : /[.!?:]$/.test(o) ? 6 : /[,)]$/.test(o) ? 3 : 0) }));
  const l = hluti(s.texti, false), alls = l.reduce((a, x) => a + x.v, 0) || 1, ut = []; let n = 0, b = null;
  for (const x of l) {
    const lengd_ = b ? b.ord.reduce((a, y) => a + y.o.length + 1, 0) : 0; if (!b || b.titill !== x.titill || (!x.titill && (b.ord.length >= 4 || lengd_ + x.o.length > 24 || (/[.!?,;:]$/.test(b.ord.at(-1).o) && !/(\d|^\p{L}{1,3})\.$/u.test(b.ord.at(-1).o))))) ut.push((b = { titill: x.titill, ord: [] }));
    b.ord.push({ o: x.o, fra: n / alls }); n += x.v;
  } return ut;
}
export const merki = (flokkur) => flokkur.split("/").map((f) => "#" + f.toLowerCase().replace(/[^\p{L}\d]+/gu, "")).filter((x, i, l) => x.length > 1 && x !== "#annað" && l.indexOf(x) === i).join(" ");

// Raðar svo sama sniðið komi ekki tvisvar í röð, sé þess kostur. snid(k) skilar sniðinu, sidasta er sniðið sem var síðast á skjánum.
export function dreifa(l, snid, sidasta) { const eftir = [...l], ut = []; let f = sidasta; while (eftir.length) { const n = {}; for (const k of eftir) n[snid(k)] = (n[snid(k)] || 0) + 1; const algengast = Object.keys(n).find((s) => s !== f && n[s] > eftir.length / 2); let i = eftir.findIndex((k) => (algengast ? snid(k) === algengast : snid(k) !== f)); if (i < 0) i = 0; const [k] = eftir.splice(i, 1); ut.push(k); f = snid(k); } return ut; }

// Myndbönd sem eiga sér röð (t.d. bækurnar, frá fornöld til okkar daga) halda sætunum sínum í straumnum en koma í réttri röð innbyrðis.
export function iRod(l, nr) { const a = l.filter((k) => nr(k) !== undefined).sort((x, y) => nr(x) - nr(y)); return l.map((k) => (nr(k) === undefined ? k : a.shift())); }
