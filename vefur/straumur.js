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
// Hvenær hver mynd kemur í senunni (0 til 1): jafnt skipt, en fært að næsta textabita svo mynd og texti skipti saman.
export function myndaskipti(bitar, n) {
  const ut = [0]; for (let k = 1; k < n; k++) { const jafnt = k / n, naest = bitar.map((b) => b.ord[0].fra).filter((f) => f > ut[k - 1] + 0.08 && Math.abs(f - jafnt) < 0.6 / n).sort((a, b) => Math.abs(a - jafnt) - Math.abs(b - jafnt))[0]; ut.push(naest ?? Math.max(jafnt, ut[k - 1] + 0.08)); } return ut;
}
/* ---------- Útlit skjátextans: leturgerð eftir efni, og staðurinn færist til á nokkurra sena fresti ---------- */
export const LETUR = { lilita: "Lilita One", anton: "Anton", bangers: "Bangers", cinzel: "Cinzel", russo: "Russo One", abril: "Abril Fatface", titan: "Titan One", ritvel: "Courier Prime", kassi: "Poppins" };
const EFTIR_EFNI = [[/Íþróttir/, ["bangers", "bangers", "anton"]], [/Vísindi|Geimurinn|Uppfinningar/, ["russo", "russo"]], [/Fornöld|Goðafræði|Trú/, ["cinzel", "cinzel"]], [/Myndlist|Tónlist|Bókmenntir|Tíska|Heimspeki/, ["abril", "abril"]], [/Miðaldir|1500|19\. öld/, ["abril"]], [/20\. öld|Herforingjar/, ["ritvel"]], [/Dýr|Matur|Kvikmyndir/, ["titan", "titan"]]];
// Alltaf eins fyrir sama myndband. Neðst sést andlitið best; efst er aðeins laust þar sem ekkert yfirlag er; tómur skjár fær textann í miðjuna.
export function utlit(lykill, format, efni, senur, folk) {
  let t = [...lykill].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261); const kast = (n) => ((t = Math.imul(t ^ (t >>> 15), 2246822507) >>> 0) >>> 8) % n;
  if (format === "hlad") return { letur: folk === "gaurar" ? "anton" : "titan", stadir: senur.map(() => "") };
  const l = ["kassi", "anton", "lilita"]; for (const [r, x] of EFTIR_EFNI) if (efni.some((e) => r.test(e))) l.push(...x);
  const letur = l[kast(l.length)], lausir = ["listi", "aldur", "tier", "gettu"].includes(format) ? ["nidri", "midja"] : ["nidri", "uppi", "midja"]; let nu = kast(3) ? "nidri" : "midja", eftir = 2 + kast(3), mynd = false;
  return { letur, stadir: senur.map((s) => { if (s.stadur) return s.stadur; if (s.myndir) mynd = s.myndir.length > 0; if (!eftir--) { nu = nu !== "nidri" ? "nidri" : lausir[1 + kast(lausir.length - 1)]; eftir = (nu === "nidri" ? 2 : 1) + kast(2); } return mynd ? nu : "midja"; }) };
}
export const merki = (flokkur) => flokkur.split("/").map((f) => "#" + f.toLowerCase().replace(/[^\p{L}\d]+/gu, "")).filter((x, i, l) => x.length > 1 && x !== "#annað" && l.indexOf(x) === i).join(" ");

// Raðar svo sama sniðið komi ekki tvisvar í röð, sé þess kostur. snid(k) skilar sniðinu, sidasta er sniðið sem var síðast á skjánum.
export function dreifa(l, snid, sidasta) { const eftir = [...l], ut = []; let f = sidasta; while (eftir.length) { const n = {}; for (const k of eftir) n[snid(k)] = (n[snid(k)] || 0) + 1; const algengast = Object.keys(n).find((s) => s !== f && n[s] > eftir.length / 2); let i = eftir.findIndex((k) => (algengast ? snid(k) === algengast : snid(k) !== f)); if (i < 0) i = 0; const [k] = eftir.splice(i, 1); ut.push(k); f = snid(k); } return ut; }

// Myndbönd sem eiga sér röð (t.d. bækurnar, frá fornöld til okkar daga) halda sætunum sínum í straumnum en koma í réttri röð innbyrðis.
export function iRod(l, nr) { const a = l.filter((k) => nr(k) !== undefined).sort((x, y) => nr(x) - nr(y)); return l.map((k) => (nr(k) === undefined ? k : a.shift())); }

/* ---------- Leitin: eftir einstaklingum, efni, tímabili og sniði ---------- */
export const EFNI = [["Efni", ["Leiðtogar", "Herforingjar", "Vísindi", "Myndlist", "Tónlist", "Bókmenntir", "Heimspeki", "Trú", "Landkönnuðir", "Mannréttindi", "Konur", "Goðafræði", "Geimurinn", "Dýr", "Uppfinningar", "Skip og hamfarir", "Borgir og mannvirki", "Tíska og hönnun", "Matur", "Kvikmyndir", "Mannkynssaga", "Súrt og sykurlaust", "Íþróttir"]], ["Tímabil", ["Fornöld", "Miðaldir", "1500–1800", "19. öld", "20. öld"]], ["Snið", ["Sögur", "Topp 5", "Tier list", "Getraunir", "Spjall", "Á hraðspólun", "Hlaðvarp"]]];
export const SNID = { saga: "Sögur", listi: "Topp 5", tier: "Tier list", gettu: "Getraunir", spjall: "Spjall", aldur: "Á hraðspólun", hlad: "Hlaðvarp" };
export const einfalda = (t) => String(t ?? "").toLowerCase().replace(/ð/g, "d").replace(/þ/g, "th").replace(/æ/g, "ae").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
// Ein innsláttarvilla: stafur vantar, er of mikið, er rangur, eða tveir hafa víxlast
export function naerri(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; let m = a.length - 1, n = b.length - 1; while (m >= i && n >= i && a[m] === b[n]) { m--; n--; }
  return (m - i < 1 && n - i < 1) || (m - i === 1 && n - i === 1 && a[i] === b[i + 1] && a[i + 1] === b[i]);
}
// l: [{ k, nafn, leit, efni: [], texti }]. valin eru hnapparnir og þurfa allir að passa. Nafnið vegur mest, svo efnið og loks það sem er sagt í myndbandinu.
export function leita(l, q, valin = []) {
  const ord = einfalda(q).split(" ").filter(Boolean), stig = (x) => {
    const reitir = [[`${x.nafn} ${x.leit || ""}`, 3], [x.efni.join(" "), 2], [x.texti || "", 1]].map(([t, v]) => [einfalda(t).split(" "), v]); let s = 0;
    for (const o of ord) { const r = reitir.find(([t]) => t.some((y) => y.startsWith(o))) || (o.length > 4 && reitir.slice(0, 2).find(([t]) => t.some((y) => naerri(o, y.slice(0, Math.max(o.length, y.length < o.length ? 0 : y.length)))))); if (!r) return 0; s += r[1]; } return s || 1;
  };
  return l.filter((x) => valin.every((v) => x.efni.includes(v))).map((x, i) => [x, stig(x), i]).filter(([, s]) => s).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(([x]) => x);
}
