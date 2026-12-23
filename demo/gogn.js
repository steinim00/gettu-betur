// Gögn demósins. Les sömu opnu skrár og síðan sjálf (glærusöfn, bíólisti, hver-er.html) og snertir
// aldrei gagnagrunninn nema þjálfarinn sé innskráður, og þá er aðeins lesið (sjá alvoru.js). Framvinda, höndin og
// glósur eru geymd í vafranum.
import { samraema, erSvarRett } from "../js/yfirferd.js";
import { reiknaHond, thrjuSpil } from "./tillogur.js";
import { FJOLDI, FAERRI } from "./fjoldi.js";
import { hreinarGlaerur } from "./glaerur.js";

const pakki = window.DEMO_PAKKI; // aðeins til í sýnishorni utan síðunnar
export const myndaslod = (s) => (!s ? "" : /^https?:/.test(s) ? s : pakki ? pakki.myndir[s] || "" : "../" + s.split("/").map(encodeURIComponent).join("/"));
const saekja = async (slod) => { if (pakki) return pakki.skrar[slod]; const s = await fetch("../" + slod); if (!s.ok) throw new Error(s.status); return slod.endsWith(".html") ? s.text() : s.json(); };

/* ---------- Geymsla í vafranum ---------- */
const LYKILL = "gb-demo-spilin2", GAMLAR = ["eldfjoll", "borgir-a-nordurlondum", "fraeg-skip", "fraegar-bryr", "fraegir-bilar", "hvalir-vid-island", "ostar", "hljodfaeri-sinfo"], UPPHAF = GAMLAR.slice(0, 2);
const nytt = () => ({ hond: [...UPPHAF], hradi: [...GAMLAR], falin: {}, nem: { Anna: ["fraeg-skip"], Birkir: ["hvalir-vid-island"], Sunna: [] }, ytt: [], prof: {}, profBuin: [], virkni: {}, aef: null, aefSaga: [], unnid: {}, svorud: 0, rett: 0, missti: [], glosur: "", sed: [], stjornur: {}, tek: [], lestur: "glaerur" });
export let stada = nytt();
try { stada = { ...stada, ...JSON.parse(localStorage.getItem(LYKILL) || "{}") }; } catch { /* byrjað upp á nýtt */ }
if (JSON.stringify(stada.hond) === JSON.stringify(GAMLAR)) stada.hond = [...UPPHAF]; // höndin byrjaði áður á átta spilum
export const vista = () => { try { localStorage.setItem(LYKILL, JSON.stringify(stada)); } catch { /* geymist þá bara á meðan síðan er opin */ } };
export const nullstilla = () => { stada = nytt(); vista(); };

/* ---------- Glærusöfn ---------- */
let yfirlit; const stokkar = new Map();
export const hladaYfirlit = async () => (yfirlit ??= (await saekja("data/glaerusafn/index.json")).stokkar);
export const HRADI = { slug: "hradapakki", titill: "Hraðapakki", flokkur: "Hraðapakki" };
export const APPSPIL = { slug: "app", titill: "Sækja appið", flokkur: "Appið" };
export const safnid = (slug) => slug === HRADI.slug ? HRADI : slug === "app" ? APPSPIL : yfirlit.find((s) => s.slug === slug) || alvoru?.aukasofn.find((s) => s.slug === slug);

/* ---------- Alvöru gögn, aðeins lesin ---------- */
export let alvoru = null;
// Sýninemendur sjást aðeins í sýnishorninu (pakkanum). Á síðunni sjálfri eru bara réttu nemendurnir, eða engir.
export let tenging = pakki ? "syni" : "saeki"; // syni | saeki | tengt | oinnskradur | villa
export async function tengjaAlvoru() {
  if (pakki) return false;
  try { alvoru = await (await import("./alvoru.js")).saekjaAlvoru(); tenging = alvoru ? "tengt" : "oinnskradur"; } catch (e) { console.warn("Alvöru gögn náðust ekki", e); tenging = "villa"; }
  return true;
}
// Söfn sem spurningar hafa verið samdar úr (sama skrá og hakið á Glærum í leikur.html notar)
let medSp;
export const medSpurningum = async () => (medSp ??= new Set(Object.keys((await saekja("data/glaerusafn/spurningar.json").catch(() => null)) || {})));
export async function hladaStokk(slug) { if (!stokkar.has(slug)) { const g = await saekja(`data/glaerusafn/${slug}.json`); stokkar.set(slug, { ...g, slides: hreinarGlaerur(g.slides) }); } return stokkar.get(slug); }
export const fjoldiGlaera = (s) => s.fjoldi - (FAERRI[s.slug] ?? 1); // titilglæran telur ekki

/* ---------- Spurningar ---------- */
// Spurningabankarnir eru bak við innskráningu og eiga ekki heima í opnu demói. Hér eru myndaspurningar
// búnar til úr glærunum sjálfum, og fáeinar sýnispurningar fyrir teiknuðu spilin.
export const SYNI = {
  eldfjoll: [["Hvaða eldfjall gróf borgina Pompeii árið 79?", "Vesúvíus"], ["Á hvaða eyju er eldfjallið Etna?", "Sikiley"], ["Hvaða gos stöðvaði flugumferð í Evrópu árið 2010?", "Eyjafjallajökull"], ["Í hvaða landi er eldfjallið Fuji?", "Japan"], ["Hvaða eyja myndaðist í gosi sem hófst árið 1963?", "Surtsey"]],
  "borgir-a-nordurlondum": [["Hver er höfuðborg Finnlands?", "Helsinki"], ["Í hvaða borg situr Litla hafmeyjan?", "Kaupmannahöfn"], ["Hver er höfuðborg Færeyja?", "Þórshöfn"], ["Í hvaða landi er borgin Tampere?", "Finnland"], ["Hver er höfuðborg Svíþjóðar?", "Stokkhólmur"]],
  "fraeg-skip": [["Hvaða sænska herskip sökk í jómfrúarferð sinni árið 1628?", "Vasa"], ["Hvaða skip rakst á ísjaka í jómfrúarferð sinni árið 1912?", "Titanic"], ["Á hvaða skipi sigldi Charles Darwin umhverfis jörðina?", "Beagle"], ["Hvert var stærsta skip Kólumbusar árið 1492?", "Santa María"], ["Hvaða skip flutti pílagrímana til Ameríku árið 1620?", "Mayflower"]],
  "fraegar-bryr": [["Í hvaða borg er Rialto-brúin?", "Feneyjar"], ["Í hvaða borg er Karlsbrúin?", "Prag"], ["Hvaða brú tengir Danmörku og Svíþjóð?", "Eyrarsundsbrúin"], ["Hvaða borgarhluta tengir Brooklyn-brúin við Brooklyn?", "Manhattan"], ["Við hvaða borg stendur Golden Gate-brúin?", "San Francisco"]],
  "fraegir-bilar": [["Hvaða fyrirtæki framleiddi Model T?", "Ford"], ["Frá hvaða landi er Ferrari?", "Ítalía"], ["Frá hvaða landi er Volvo?", "Svíþjóð"], ["Hvaða framleiðandi gerði Bjölluna?", "Volkswagen"], ["Frá hvaða landi er Skoda?", "Tékkland"]]
};
const EKKI = /frh|framhald|fleiri|nokkr|ýmis|yfirlit|[?:]|\bog\b.*\bog\b|^\d+$/i;
const hreint = (t) => t.replace(/(\p{L})-\s*(\p{Ll})/gu, (m, a, b) => a + b).replace(/\s+/g, " ").trim();
function svorUrTitli(titill) {
  const an = titill.replace(/\([^)]*\)/g, " ").replace(/[„“"]/g, "").trim(), innan = [...titill.matchAll(/\(([^)]{3,})\)/g)].map((m) => m[1]).filter((x) => !/^\d|\d{4}/.test(x));
  const hlutar = an.split(/\s+[–-]\s+|\s+eða\s+|,\s+|\s*\/\s*/).filter((x) => x.trim().length > 2);
  return [...new Set([titill, an, hreint(an), an.replace(/-/g, " "), an.replace(/\s*\d{4}\s*/g, " "), ...hlutar, ...innan].map(samraema).filter(Boolean))];
}
export async function spurningar(slug) {
  const banki = slug === HRADI.slug ? alvoru?.hradi : alvoru?.spurningar(slug);
  if (banki?.length) return banki.map((q) => ({ slug, id: q.id, texti: q.texti, svar: q.svar, rett: q.rett, mynd: q.myndStrax ? q.slodMynd : "", myndEftir: q.slodMynd, heimild: q.heimild }));
  if (slug === HRADI.slug || slug.startsWith("v:")) return [];
  const g = await hladaStokk(slug), s = safnid(slug), sed = new Set([g.titill.toLowerCase()]), folk = /^(Saga|Menning|Íþróttir|Hver er)/.test(s.flokkur);
  const ur = g.slides.filter((x) => { const t = x.title.trim(), l = t.toLowerCase(); if (!x.image || (pakki && !myndaslod(x.image)) || t.length < 3 || t.length > 42 || EKKI.test(t) || sed.has(l)) return false; sed.add(l); return true; })
    .map((x) => ({ slug, id: x.title, texti: folk ? "Hver eða hvað er þetta?" : "Hvað er þetta?", mynd: x.image, svar: hreint(x.title), rett: svorUrTitli(x.title) }));
  return [...(SYNI[slug] || []).map(([t, v]) => ({ slug, id: t, texti: t, svar: v, rett: [samraema(v)] })), ...ur];
}
export const erRett = (svar, q) => erSvarRett(samraema(svar), q.rett);
export const blanda = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
// Tíu spil í umferð, og þau sem ekki hafa unnist ganga fyrir
export const umferd = (l, n = 10) => { const u = (q) => (stada.unnid[q.slug] || []).includes(q.id); return [...blanda(l.filter((q) => !u(q))), ...blanda(l.filter(u))].slice(0, n); };
export function skra(q, rett) {
  stada.svorud++; if (rett) { stada.rett++; const l = (stada.unnid[q.slug] ??= []); if (!l.includes(q.id)) l.push(q.id); stada.missti = stada.missti.filter((m) => m.id !== q.id); }
  else if (!stada.missti.some((m) => m.id === q.id)) stada.missti = [{ slug: q.slug, id: q.id, texti: q.texti, svar: q.svar, mynd: q.mynd, myndEftir: q.myndEftir }, ...stada.missti].slice(0, 24);
 const v = (stada.virkni[q.slug] ??= {}); v.svor = { ...v.svor, [q.id]: rett || v.svor?.[q.id] ? 1 : 0 }; v.sidast = Date.now();
  vista();
}
export const erLesid = (slug) => !!stada.virkni[slug]?.lesid;
export const merkjaLesid = (slug) => { const v = (stada.virkni[slug] ??= {}); v.lesid = v.lesid ? 0 : Date.now(); vista(); return !!v.lesid; };
export const skodadi = (slug, nr, af) => { const v = (stada.virkni[slug] ??= {}); v.opnad = Date.now(); v.af = af; v.lengst = Math.max(v.lengst || 0, nr); vista(); };
export const unninAlls = () => Object.values(stada.unnid).reduce((a, l) => a + l.length, 0);

/* ---------- Bíólisti og Hver er ---------- */
export async function biolisti() { const d = await saekja("data/biolisti.json"), ut = []; // Sé mynd í báðum flokkum gildir textinn úr Sögufrægustu
  for (const [f, l] of Object.entries(d).sort(([a]) => (a === "Sögufrægustu" ? -1 : 1))) for (const m of l) { const til = ut.find((x) => x.imdb === m.imdb); til ? til.flokkar.push(f) : ut.push({ ...m, flokkar: [f] }); } return ut.sort((a, b) => a.ar - b.ar); }
export async function hverEr() {
  const s = new DOMParser().parseFromString(await saekja("hver-er.html"), "text/html");
  return [...s.querySelectorAll(".spb-kort")].map((k) => ({ sp: k.querySelector(".spb-spurning").textContent.replace(/^\d+\.\s*/, ""), sv: k.querySelector(".spb-svar")?.textContent || "", mynd: k.querySelector("img")?.getAttribute("src") || "", merki: !!k.querySelector("img.merki") })).filter((x) => x.sv);
}

/* ---------- Hver á að fá hvað á forsíðuna? (reikningurinn er í tillogur.js) ---------- */
const DAGUR = 86400000, fyrir = (d) => Date.now() - d * DAGUR;
const SYNINEM = [
  { id: "Anna", nafn: "Anna", svarad: 412, rett: 326, pass: 0, sidast: fyrir(0.1), virkni: { ostar: { svarad: 11, rett: 9, sidast: fyrir(0.2), nyleg: 11 }, krydd: { svarad: 6, rett: 5, sidast: fyrir(2), nyleg: 6 }, eldfjoll: { svarad: 21, rett: 20, sidast: fyrir(9) } }, valin: {}, hradi: [] },
  { id: "Birkir", nafn: "Birkir", svarad: 187, rett: 131, pass: 0, sidast: fyrir(6), virkni: { "borgir-a-nordurlondum": { svarad: 12, rett: 5, sidast: fyrir(6), nyleg: 4 }, "fraegir-bilar": { svarad: 9, rett: 8, sidast: fyrir(6), nyleg: 9 } }, valin: { "borgir-evropa": fyrir(8) }, hradi: [] },
  { id: "Sunna", nafn: "Sunna", svarad: 298, rett: 251, pass: 0, sidast: fyrir(1), virkni: { "hljodfaeri-sinfo": { svarad: 12, rett: 11, sidast: fyrir(1), nyleg: 12 }, "mannvirki-i": { svarad: 10, rett: 8, sidast: fyrir(3), nyleg: 10 }, "fraegar-bryr": { opnad: fyrir(1), lengst: 12, af: 26 } }, valin: { avextir: fyrir(4) }, hradi: [] }
];
export const sem = { id: "" };
export const nemendur = () => alvoru?.nemendur || SYNINEM.map((n) => ({ ...n, uthlutad: stada.nem[n.id] }));
export const nemandi = (id) => nemendur().find((n) => n.id === id);
export const setjaUthlutun = (id, l) => { if (alvoru) nemandi(id).uthlutad = l; else { stada.nem[id] = l; vista(); } };
const oll = () => [...yfirlit, ...(alvoru?.aukasofn || [])].map((s) => ({ ...s, alls: alvoru?.spurningar(s.slug).length || (alvoru ? 0 : FJOLDI[s.slug] || 0) }));
export function hondFyrir(id = "") {
  if (id) { const n = nemandi(id); return n ? thrjuSpil(reiknaHond({ sofn: oll(), virkni: n.virkni, valin: n.valin, uthlutad: n.uthlutad }), { eigin: n.uthlutad }) : []; }
  const virkni = Object.fromEntries(Object.entries(stada.virkni).map(([s, v]) => { const l = Object.values(v.svor || {}); return [s, { svarad: l.length, rett: l.filter(Boolean).length, sidast: v.sidast, opnad: v.opnad, lengst: v.lengst, af: v.af, lesid: v.lesid, nyleg: l.length }]; }));
  const sofn = oll().map((s) => ({ ...s, alls: s.alls || FJOLDI[s.slug] || 0 })), h = reiknaHond({ sofn, virkni, valin: Object.fromEntries(stada.hond.map((s) => [s, true])), fjoldi: stada.hond.length + 3, ny: Object.keys(stada.virkni).length ? 2 : 0 });
  return thrjuSpil(Object.keys(stada.virkni).length ? h : stada.hond.map((slug) => ({ slug, tegund: "valid", astaeda: "" })), { eigin: stada.hond, falin: stada.falin });
}

// Taka spil af forsíðunni og setja það aftur á
export function takaAf(slug) { const i = stada.hond.indexOf(slug), adur = [...stada.hond]; if (i >= 0) stada.hond.splice(i, 1); stada.falin[slug] = Date.now(); vista(); return () => { stada.hond = adur; delete stada.falin[slug]; vista(); }; }
export function setjaAftur(slug) { delete stada.falin[slug]; vista(); }
