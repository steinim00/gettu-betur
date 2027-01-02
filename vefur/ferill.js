// Hvað gera nemendur á síðunni? Atburðirnir eru stuttar línur í users/{uid}.ferill.{dagur}: "HHMMSS|gerð|a|b|c" (UTC, sem er íslenskur tími).
// Skráð í nemandi.js, sýnt þjálfaranum í Notkun á stjórnborðinu. Nemendum er sagt frá þessu á Verkefni. Hreinn reikningur hér
// (tests/ferill.test.mjs). Aldrei er skráð hvað stendur í glósum eða hvað er skrifað í svarreiti.
//   inn tæki app ms   kom á síðuna (ms = hve lengi hún var að opnast)     ut / aftur   fór úr glugganum / kom aftur
//   s slóð            opnaði síðu                                          l slug nr af  las glærur, komst á glæru nr af af
//   r titill          reel sem kom á skjáinn
//   q slug 1/0/p spurning svar    svaraði spurningu (rétt, rangt, pass); svar er rétta svarið
//   b slug            byrjaði á spurningum     k slug rétt af              kláraði       h slug svarað af   hætti í miðju
//   f orð fjöldi      leitaði í glærum         t takki                     v texti       villa eða eitthvað sem tókst ekki
import { daglykill } from "./runa.js";
export const DAGAR = 14, HLE = 30 * 60000, DAGUR = 86400000;
const hreint = (x, mest) => String(x ?? "").replace(/[|\n]/g, " ").slice(0, mest);
export const lina = (k, a, t = Date.now()) => [new Date(t).toISOString().slice(11, 19).replaceAll(":", ""), k, ...a.map((x) => hreint(x, k === "q" ? 200 : 90))].join("|");
export const gamlirDagar = (ferill, nu = Date.now()) => { const mork = daglykill(nu - DAGAR * DAGUR); return Object.keys(ferill || {}).filter((d) => d < mork); };

export function lesaFeril(ferill = {}) {
  return Object.entries(ferill).flatMap(([d, l]) => { const g = Date.UTC(+d.slice(1, 5), +d.slice(5, 7) - 1, +d.slice(7, 9)); return (Array.isArray(l) ? l : []).map((x, i) => { const [t, k, ...a] = String(x).split("|"); return { t: g + (+t.slice(0, 2) * 3600 + +t.slice(2, 4) * 60 + +t.slice(4, 6)) * 1000, i, k, a }; }); }).filter((x) => x.t && x.k).sort((a, b) => a.t - b.t || a.i - b.i);
}
// Heimsókn endar þegar nemandinn opnar síðuna upp á nýtt eða ekkert gerist í hálftíma. sek er tíminn sem fór í hvern atburð,
// mest fimm mínútur í einu svo opin síða sem enginn horfir á telji ekki.
export function heimsoknir(atburdir) {
  const ut = []; let h = null;
  atburdir.forEach((x, i) => { if (!h || x.k === "inn" || x.t - h.til > HLE) ut.push((h = { fra: x.t, til: x.t, sek: 0, taeki: "", atburdir: [] })); if (x.k === "inn") h.taeki = x.a[0] || ""; const n = atburdir[i + 1], sek = x.k === "ut" || !n || n.k === "inn" || n.t - x.t > HLE ? 0 : Math.min(300, (n.t - x.t) / 1000); h.til = x.t; h.sek += sek; h.atburdir.push({ ...x, sek }); }); return ut;
}
const SIDUR = ["heim", "skrun", "verkefni", "glaerur", "glosur", "ahugavert", "bio", "hverer", "app", "prof", "leikir"];
// Allt saman, yfir alla nemendur: [{ id, ferill }]
export function samantekt(nemendur, fra = 0) {
  const sidur = Object.fromEntries(SIDUR.map((s) => [s, { fjoldi: 0, sek: 0, hverjir: new Set() }])), sofn = {}, leit = {}, villur = {}, takkar = {}, hle = []; let heims = 0, sek = 0; const taeki = { simi: 0, tolva: 0 };
  const telja = (o, k, id) => { const x = (o[k] ??= { fjoldi: 0, hverjir: new Set() }); x.fjoldi++; x.hverjir.add(id); return x; };
  for (const { id, ferill } of nemendur) for (const h of heimsoknir(lesaFeril(ferill).filter((x) => x.t >= fra))) {
    heims++; sek += h.sek; if (h.taeki in taeki) taeki[h.taeki]++; let sida = "";
    for (const { k, a, sek: s } of h.atburdir) {
      if (k === "s") { sida = a[0].split("/")[0]; const x = sidur[sida]; if (x) { x.fjoldi++; x.hverjir.add(id); } } if (k === "b") sida = ""; if (sidur[sida]) sidur[sida].sek += s;
      if (k === "b" || k === "k" || k === "h") { const x = (sofn[a[0]] ??= { byrjad: 0, klarad: 0, haett: 0, svarad: 0, sek: 0 }); if (k === "b") { x.byrjad++; x.sek += s; } if (k === "k") x.klarad++; if (k === "h") { x.haett++; x.svarad += +a[1] || 0; } }
      if (k === "f" && a[1] === "0") telja(leit, a[0].toLowerCase(), id); if (k === "v") telja(villur, a[0], id); if (k === "t") telja(takkar, a[0], id); if (k === "inn" && +a[2] > 0) hle.push(+a[2]);
    }
  }
  hle.sort((a, b) => a - b); return { sidur, sofn, leit, villur, takkar, taeki, heims, sek, bid: hle.length ? hle[Math.floor(hle.length / 2)] : 0 };
}
// Hvenær var síðan síðast opnuð sem app, í síma og í tölvu? Appið sést fyrst þegar það er opnað, ekki þegar það er sótt.
export function appid({ appOpnad = {}, ferill = {} }) { const ut = { simi: appOpnad.simi || 0, tolva: appOpnad.tolva || 0 }; lesaFeril(ferill).forEach((x) => { if (x.k === "inn" && x.a[1] === "app" && x.a[0] in ut) ut[x.a[0]] = Math.max(ut[x.a[0]], x.t); }); return ut; }
// Er heimsóknin sem stendur yfir í appinu? Hafi nemandinn farið þaðan og verið virkur annars staðar síðan (t.d. á gamla vefnum) er svarið nei.
export function iAppinu({ ferill = {}, sidast = 0 }) { const l = lesaFeril(ferill), inn = l.findLast((x) => x.k === "inn"), sein = l.at(-1); return inn?.a[1] === "app" && !(sein.k === "ut" && sidast - sein.t > 60000); }
// Hvað er nemandinn að gera (eða gerði síðast)? opnun: [{ t, k, a }] er það sem gamli vefurinn skráir líka: opnaðar síður, glærur og spurningar.
// slitrott = skrefin vantar, þ.e. nemandinn er á gamla vefnum eða með síðu opna sem var sótt áður en skráningin byrjaði.
export function sidastGert({ ferill = {}, opnun = [], sidast = 0 }, nu = Date.now()) {
  const l = lesaFeril(ferill), sein = l.at(-1), op = opnun.reduce((a, x) => (x.t > (a?.t || 0) ? x : a), null), her = l.findLast((x) => "sbkhlrq".includes(x.k));
  const vantar = sidast > 0 && nu - sidast < DAGUR && (!sein || (op && op.t > sein.t + 60000 && nu - op.t > 30000) || (sein.k === "ut" && sidast - sein.t > 60000 && nu - sidast > 30000));
  if (vantar) return op ? { ...op, slitrott: true } : { t: 0, k: "", a: [], slitrott: true };
  return her ? { ...her, slitrott: false } : null;
}
