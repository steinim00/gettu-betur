// Gögn síðunnar. Glærusöfn, bíólisti og Hver er eru opnar skrár. Spurningar og svör koma úr gagnagrunninum eftir innskráningu:
// nemandinn í nemandi.js (les og vistar sitt), þjálfarinn í alvoru.js (les) og thjalfari.js (vistar). Í sýnishorni utan
// síðunnar (DEMO_PAKKI) er enginn gagnagrunnur, þá geymist allt í vafranum og spurningarnar eru búnar til úr glærunum.
import { samraema, erSvarRett } from "../js/yfirferd.js";
import { reiknaHond, thrjuSpil, telja, framvindutexti } from "./tillogur.js";
import { FJOLDI, FAERRI } from "./fjoldi.js";
import { hreinarGlaerur } from "./glaerur.js";
import { daglykill, reiknaRunu, vikan } from "./runa.js";
import { lina } from "./ferill.js";

const pakki = window.DEMO_PAKKI; // aðeins til í sýnishorni utan síðunnar
export const ROT = pakki ? "" : new URL("../", import.meta.url).href; // rót vefsins, hvar sem þessi mappa er
export const myndaslod = (s) => (!s ? "" : /^https?:/.test(s) ? s : pakki ? pakki.myndir[s] || "" : ROT + s.split("/").map(encodeURIComponent).join("/"));
export const saekja = async (slod) => { if (pakki) return pakki.skrar[slod]; const s = await fetch(ROT + slod); if (!s.ok) throw new Error(s.status); return slod.endsWith(".html") ? s.text() : s.json(); };

/* ---------- Geymsla í vafranum ---------- */
const LYKILL = "gb-demo-spilin2", GAMLAR = ["eldfjoll", "borgir-a-nordurlondum", "fraeg-skip", "fraegar-bryr", "fraegir-bilar", "hvalir-vid-island", "ostar", "hljodfaeri-sinfo"], UPPHAF = GAMLAR.slice(0, 1);
const nytt = () => ({ hond: [...UPPHAF], valin: [], hradi: [...GAMLAR], falin: {}, nem: { Anna: ["fraeg-skip"], Birkir: ["hvalir-vid-island"], Sunna: [] }, ytt: [], prof: {}, profBuin: [], virkni: {}, aef: null, aefSaga: [], unnid: {}, svorud: 0, rett: 0, missti: [], dagar: {}, sinnum: {}, glosur: "", sed: [], stjornur: {}, tek: [], lestur: "glaerur" });
export let stada = nytt();
try { stada = { ...stada, ...JSON.parse(localStorage.getItem(LYKILL) || "{}") }; } catch { /* byrjað upp á nýtt */ }
if ([GAMLAR, GAMLAR.slice(0, 2)].some((g) => JSON.stringify(stada.hond) === JSON.stringify(g))) stada.hond = [...UPPHAF]; // byrjaði áður á fleiri söfnum
export const vista = () => { if (eg) eg.samstilla(stada); try { localStorage.setItem(eg ? EIGID(eg.uid) : alvoru ? THJALFARI : LYKILL, JSON.stringify(eg ? { lestur: stada.lestur, adeinsSp: stada.adeinsSp, ljosmyndir: stada.ljosmyndir } : stada)); } catch { /* geymist þá bara á meðan síðan er opin */ } };
const THJALFARI = "gb-thjalfari"; // það sem þjálfarinn geymir á þessu tæki, t.d. hálfkláruð æfing
const EIGID = (uid) => "gb-stillingar-" + uid; // stillingar nemandans á þessu tæki, allt annað er í gagnagrunninum
export const nullstilla = () => { stada = nytt(); vista(); };

/* ---------- Glærusöfn ---------- */
let yfirlit; const stokkar = new Map();
let yBid; export const hladaYfirlit = async () => yfirlit || (yBid ??= saekja("data/glaerusafn/index.json").then((j) => (yfirlit = j.stokkar)).finally(() => (yBid = null)));
export const HRADI = { slug: "hradapakki", titill: "Hraðapakki", flokkur: "Hraðapakki" };
export const APPSPIL = { slug: "app", titill: "Sækja appið", flokkur: "Appið" };
export const SKRUN = { slug: "skrun", titill: "Explore", flokkur: "Explore" };
// Uppboðið er fast fremst á forsíðunni frá kl. 21 á gamlárskvöld til kl. 5 á nýársdag. Annars er það neðar og má taka það af.
export const UPPBOD = { slug: "uppbod", titill: "Uppboðið", flokkur: "Uppboðið" };
const UPPBOD_FRA = Date.UTC(2026, 11, 31, 21), UPPBOD_TIL = Date.UTC(2027, 0, 1, 5); // íslenskur tími
export const uppbodFast = (nu = Date.now()) => nu >= UPPBOD_FRA && nu < UPPBOD_TIL;
// Sætið á forsíðunni (0 er fremst): ofarlega fyrir kvöldið, fremst um kvöldið og neðar eftir það
export const uppbodSaeti = (nu = Date.now()) => (uppbodFast(nu) ? 0 : nu < UPPBOD_FRA ? 3 : 6);
export const safnid = (slug) => slug === "uppbod" ? UPPBOD : slug === HRADI.slug ? HRADI : slug === "skrun" ? SKRUN : slug === "app" ? APPSPIL : slug.startsWith("p:") ? profspil().find((s) => s.slug === slug) : yfirlit.find((s) => s.slug === slug) || (eg || alvoru)?.aukasofn.find((s) => s.slug === slug);

/* ---------- Innskráning ---------- */
export let alvoru = null, eg = null; // þjálfarinn eða nemandinn, aldrei bæði
// Er innskráning geymd í vafranum? Ef ekki sést innskráningin strax, annars beinagrind síðunnar á meðan gögnin eru sótt.
const minnug = () => { try { return Object.keys(localStorage).some((k) => k.startsWith("firebase:authUser:")); } catch { return false; } }, varInni = !pakki && minnug();
const HLUTVERK = "gb-hlutverk"; export const varThjalfari = () => { try { return localStorage.getItem(HLUTVERK) === "thjalfari"; } catch { return false; } };
export let tenging = pakki ? "syni" : varInni ? "saeki" : "oinnskradur"; // syni | saeki | tengt | oinnskradur | villa
export const opin = () => tenging === "syni" || tenging === "tengt";
// Explore (heitir skrun í kóðanum) er opið öllum nemendum. SKRUN_OPID = false felur það fyrir öllum nema þjálfaranum.
export const SKRUN_OPID = true, serSkrun = (uid) => SKRUN_OPID || (!uid && !eg && (opin() || varThjalfari()));
// Leikirnir (milljon/ og skuggabaldur/) eru líka opnir öllum nemendum. LEIKIR_OPNIR = false felur þá fyrir öllum nema þjálfaranum og þeim sem eru taldir upp hér.
const LEIKIR_OPNIR = true;
const LEIKJA_NEMENDUR = ["WyTCijBobZX7nuUGLEVdEYGqgAF3"]; // Sólon
export const maLeiki = (uid) => LEIKIR_OPNIR || LEIKJA_NEMENDUR.includes(uid);
export const serLeiki = () => (eg ? maLeiki(eg.uid) : opin() || varThjalfari());
// Skuggabaldur sjá aðeins þjálfarinn og þau sem talin eru upp hér að ofan (ekki heldur sýnigögnin)
export const maSkugga = (uid) => LEIKJA_NEMENDUR.includes(uid);
export const serLeik = (slod) => serLeiki() && (slod !== "skuggabaldur" || (eg ? maSkugga(eg.uid) : tenging !== "syni"));
// Það sem þarf ekki notandaskjalið er sótt um leið og innskráningin er staðfest, ekki á eftir skjalinu
async function flyta() {
  const [m, { auth }] = await Promise.all([varThjalfari() ? import("./alvoru.js") : import("./nemandi.js"), import("../js/firebase-config.js")]);
  await auth.authStateReady?.(); if (auth.currentUser) m.undirbua();
}
export async function tengja({ breytt, endurnyja, villa }) {
  if (pakki) return; const setja = (t) => { tenging = t; breytt(); }, bid = setTimeout(() => tenging === "saeki" && setja("villa"), 20000);
  try {
    if (varInni) flyta().catch(() => {}); const { vaktaInnskraningu } = await import("../js/auth.js");
    vaktaInnskraningu({ requireAuth: false }, async (u, gogn) => {
      alvoru = eg = null;
      try {
        if (!u) { if (varInni && !minnug()) return location.reload(); return setja("oinnskradur"); } setja("saeki"); // útrunnin innskráning: byrjað upp á nýtt svo Google-glugginn sé tilbúinn
        if (gogn.role === "admin") {
          const a = await (await import("./alvoru.js")).saekjaAlvoru(); let s = null; try { s = JSON.parse(localStorage.getItem(THJALFARI) || "null"); } catch { /* byrjað upp á nýtt */ }
          stada = { ...nytt(), hond: [], hradi: [], ...(s || { aef: stada.aef, aefSaga: stada.aefSaga, lestur: stada.lestur }) }; alvoru = a;
        }
        else { const n = await (await import("./nemandi.js")).saekjaNemanda(u.uid, gogn, { breytt: endurnyja, villa }); let s = {}; try { s = JSON.parse(localStorage.getItem(EIGID(u.uid)) || "{}"); } catch { /* sjálfgefið */ } stada = n.stadan({ ...nytt(), ...s }); eg = n; }
        await hladaYfirlit(); try { localStorage.setItem(HLUTVERK, alvoru ? "thjalfari" : "nemandi"); } catch { /* aðeins til flýtis */ }
        setja("tengt");
      } catch (e) { console.error(e); setja("villa"); } finally { clearTimeout(bid); }
    });
  } catch (e) { console.error(e); clearTimeout(bid); setja("villa"); }
}
export const skraUt = async () => { await (await import("../js/auth.js")).skraUt(); location.hash = ""; location.reload(); };
export const ferill = (k, ...a) => eg?.ferill(k, ...a); // hvað er gert á síðunni, aðeins skráð hjá nemendum
export const profspil = () => (eg?.prof() || []).filter((p) => p.opid && !p.skilad).map((p) => ({ slug: "p:" + p.id, titill: p.titill, flokkur: "Próf", fjoldi: 0, mynd: "" }));
// Söfn sem spurningar hafa verið samdar úr (sama skrá og hakið á Glærum í leikur.html notar)
let medSp;
export const medSpurningum = async () => (eg || alvoru) ? new Set(yfirlit.filter((s) => fjoldiSp(s.slug)).map((s) => s.slug)) : (medSp ??= new Set(Object.keys((await saekja("data/glaerusafn/spurningar.json").catch(() => null)) || {})));
// Hve margar spurningar eru til úr safninu
export const fjoldiSp = (slug) => (eg ? eg.alls(slug) : alvoru ? (slug === HRADI.slug ? alvoru.hradi : alvoru.spurningar(slug)).length : FJOLDI[slug] || 0);
export async function hladaStokk(slug) { if (slug.startsWith("v:") && !stokkar.has(slug)) stokkar.set(slug, await (eg || alvoru).glaerur(slug.slice(2))); if (!stokkar.has(slug)) { const g = await saekja(`data/glaerusafn/${slug}.json`); stokkar.set(slug, { ...g, slides: hreinarGlaerur(g.slides) }); } return stokkar.get(slug); }
export const fjoldiGlaera = (s) => s.slug.startsWith("v:") ? s.fjoldi : s.fjoldi - (FAERRI[s.slug] ?? 1); // titilglæran telur ekki

/* ---------- Spurningar ---------- */
// Aðeins fyrir sýnishornið: myndaspurningar búnar til úr glærunum sjálfum og fáeinar sýnispurningar.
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
  if (eg) return eg.spurningar(slug);
  const banki = slug === HRADI.slug ? alvoru?.hradi : alvoru?.spurningar(slug);
  if (banki?.length) return banki.map((q) => ({ slug, id: q.id, texti: q.texti, svar: q.svar, rett: q.rett, mynd: q.myndStrax ? q.slodMynd : "", myndEftir: q.slodMynd, heimild: q.heimild }));
  if (alvoru || slug === HRADI.slug || slug.startsWith("v:")) return [];
  const g = await hladaStokk(slug), s = safnid(slug), sed = new Set([g.titill.toLowerCase()]), folk = /^(Saga|Menning|Íþróttir|Hver er)/.test(s.flokkur);
  const ur = g.slides.filter((x) => { const t = x.title.trim(), l = t.toLowerCase(); if (!x.image || (pakki && !myndaslod(x.image)) || t.length < 3 || t.length > 42 || EKKI.test(t) || sed.has(l)) return false; sed.add(l); return true; })
    .map((x) => ({ slug, id: x.title, texti: folk ? "Hver eða hvað er þetta?" : "Hvað er þetta?", mynd: x.image, svar: hreint(x.title), rett: svorUrTitli(x.title) }));
  return [...(SYNI[slug] || []).map(([t, v]) => ({ slug, id: t, texti: t, svar: v, rett: [samraema(v)] })), ...ur];
}
export const erRett = (svar, q) => erSvarRett(samraema(svar), q.rett);
export const blanda = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
// Tíu spil í umferð, og þau sem ekki hafa unnist ganga fyrir
export const umferd = (l, n = 10) => { if (eg) return eg.umferd(l, n); const u = (q) => (stada.unnid[q.slug] || []).includes(q.id); return [...blanda(l.filter((q) => !u(q))), ...blanda(l.filter(u))].slice(0, n); };
// hratt = null er pass. Skilar null ef ekkert stendur í svarinu.
export async function svara(q, hratt) { if (eg) return eg.svara(q, hratt); const rett = hratt !== null && erRett(hratt, q); skra(q, rett, hratt === null); return { rett, svar: q.svar }; }
// Þjálfarinn sér sömu uppsetningu og nemendur en aðeins sínar eigin tölur, geymdar í vafranum hans. Síðu nemanda sér hann með „Skoða síðuna“.
export const falid = (slug) => !!stada.falin[slug];
export const tolurnar = () => eg?.tolur() || { unnin: unninAlls(), metin: stada.svorud, rett: stada.rett };
export const runan = () => { const d = eg ? eg.dagar() : { heimsoknir: { [daglykill()]: 1 }, svor: stada.dagar }; return { ...reiknaRunu(d), vika: vikan(d) }; };
function skra(q, rett, pass) {
  if (!pass) { const d = daglykill(); stada.dagar[d] = (stada.dagar[d] || 0) + 1; }
  if (!pass) stada.sinnum[q.id] = (stada.sinnum[q.id] || 0) + 1;
  stada.svorud++; if (rett) { stada.rett++; const l = (stada.unnid[q.slug] ??= []); if (!l.includes(q.id)) l.push(q.id); stada.missti = stada.missti.filter((m) => m.id !== q.id); }
  else if (!stada.missti.some((m) => m.id === q.id)) stada.missti = [{ slug: q.slug, id: q.id, texti: q.texti, svar: q.svar, mynd: q.mynd, myndEftir: q.myndEftir }, ...stada.missti].slice(0, 24);
 const v = (stada.virkni[q.slug] ??= {}); v.svor = { ...v.svor, [q.id]: rett || v.svor?.[q.id] ? 1 : 0 }; v.sidast = Date.now();
  vista();
}
export const erLesid = (slug) => !!stada.virkni[slug]?.lesid;
export const merkjaLesid = (slug) => { const v = (stada.virkni[slug] ??= {}); v.lesid = v.lesid ? 0 : Date.now(); vista(); return !!v.lesid; };
export const skodadi = (slug, nr, af) => { if (eg) eg.skodadi(slug, nr, af, slug.startsWith("v:") ? af : safnid(slug)?.fjoldi || af); const v = (stada.virkni[slug] ??= {}); v.opnad = Date.now(); v.af = af; v.lengst = Math.max(v.lengst || 0, nr); if (!eg) vista(); };
const unninAlls = () => Object.values(stada.unnid).reduce((a, l) => a + l.length, 0);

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
  { id: "Anna", nafn: "Anna", svarad: 412, rett: 326, pass: 0, sidast: fyrir(0), virkni: { ostar: { svarad: 11, rett: 9, sidast: fyrir(0.2), nyleg: 11 }, krydd: { svarad: 6, rett: 5, sidast: fyrir(2), nyleg: 6 }, eldfjoll: { svarad: 21, rett: 20, sidast: fyrir(9) } }, valin: {}, hradi: [] },
  { id: "Birkir", nafn: "Birkir", svarad: 187, rett: 131, pass: 0, sidast: fyrir(6), virkni: { "borgir-a-nordurlondum": { svarad: 12, rett: 5, sidast: fyrir(6), nyleg: 4 }, "fraegir-bilar": { svarad: 9, rett: 8, sidast: fyrir(6), nyleg: 9 } }, valin: { "borgir-evropa": fyrir(8) }, hradi: [] },
  { id: "Sunna", nafn: "Sunna", svarad: 298, rett: 251, pass: 0, sidast: fyrir(1), virkni: { "hljodfaeri-sinfo": { svarad: 12, rett: 11, sidast: fyrir(1), nyleg: 12 }, "mannvirki-i": { svarad: 10, rett: 8, sidast: fyrir(3), nyleg: 10 }, "fraegar-bryr": { opnad: fyrir(1), lengst: 12, af: 26 } }, valin: { avextir: fyrir(4) }, hradi: [] }
];
// Tilbúinn ferill svo Notkun sjáist í sýnishorninu
const synaFeril = (n, m) => { const a = Date.now() - m * 60000, L = (s, k, ...x) => [daglykill(a + s * 1000), lina(k, x, a + s * 1000)], l = [L(0, "inn", n % 2 ? "simi" : "tolva", n === 1 ? "app" : "vafri", 1400 + n * 300), L(0, "s", "heim"), L(14, "b", "eldfjoll"), ...(n === 2 ? [L(70, "h", "eldfjoll", 3, 10)] : [L(210, "k", "eldfjoll", 8, 10)]), L(215, "s", "heim"), L(222, "s", "glaerur"), L(236, "f", n === 2 ? "fótbolti" : "ostar", n === 2 ? 0 : 1), L(240, "s", "glaerur/ostar"), L(300, "l", "ostar", 6, 12), L(302, "s", "bio"), L(340, "ut")], o = {}; l.forEach(([d, x]) => (o[d] ??= []).push(x)); return o; };
SYNINEM.forEach((n, i) => (n.ferill = { ...synaFeril(i + 1, 60 * 26), ...synaFeril(i + 1, 12 + i * 95) }));
export const sem = { id: "" };
export const nemendur = () => alvoru?.nemendur || SYNINEM.map((n) => ({ ...n, uthlutad: stada.nem[n.id] }));
export const nemandi = (id) => nemendur().find((n) => n.id === id);
export async function setjaUthlutun(id, slug, inn) {
  if (!alvoru) { const l = stada.nem[id]; stada.nem[id] = inn ? [...new Set([...l, slug])] : l.filter((s) => s !== slug); return vista(); }
  const n = nemandi(id); if (inn === !!n.fraThjalfara[slug]) return; await (await import("./thjalfari.js")).uthluta(id, slug, inn);
  inn ? (n.fraThjalfara[slug] = Date.now()) : delete n.fraThjalfara[slug]; if (inn) delete n.falin[slug]; n.uthlutad = [...new Set([...Object.keys(n.fraThjalfara), ...n.urVerkefni])];
}
const oll = (n) => [...yfirlit, ...((eg || alvoru)?.aukasofn || []).filter((s) => !s.eldri)].map((s) => ({ ...s, alls: n ? alvoru.framvinda(n, s.slug).alls : fjoldiSp(s.slug) }));
const BYRJUN = ["eldfjoll", "hvalir-vid-island"];
// Safnið sem tiltekinn nemandi byrjar með. Aðrir fá það sem reikningurinn setur efst. Fornöfn án brodda.
const einfalt = (t) => t.split(" ")[0].normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const FYRSTA_SAFN = { julia: "visindasaga-3-liffraedi", thjalfari: "visindasaga-3-liffraedi" };
// Í upphafi eru þrjú spil: appið, Hraðapakkinn og eitt safn. Fleiri bætast aðeins við ef nemandinn (eigin) eða þjálfarinn (fra) setur þau
// á forsíðuna. Úthlutuð verkefni og eldra val af gömlu síðunni eru á Verkefnum og ráða röðinni, en fylla ekki forsíðuna.
// Nákvæmlega sami reikningur hvort sem nemandinn horfir sjálfur eða þjálfarinn skoðar síðuna sem hann.
function forsida({ nafn, virkni, valin, uthlutad, eigin, fra, falin, n }) {
  const sofn = oll(n), sett = [...new Set([...fra.filter((s) => !falin[s]), ...eigin])], fyrsta = FYRSTA_SAFN[einfalt(nafn)], til = sofn.filter((s) => s.alls >= 4 && !s.slug.startsWith("v:"));
  const rod = reiknaHond({ sofn, virkni, valin, uthlutad, fjoldi: 60 }), nytt = (slug, astaeda) => ({ slug, tegund: "nytt", astaeda }), byrjun = [...BYRJUN.filter((b) => til.some((s) => s.slug === b)), ...til.map((s) => s.slug)].slice(0, 1).map((s) => nytt(s, "Gott til að byrja á"));
  if (fyrsta && !falin[fyrsta] && !sett.includes(fyrsta)) { sett.unshift(fyrsta); fra = [...fra, fyrsta]; }
  const allt = [...(fyrsta ? [rod.find((x) => x.slug === fyrsta) || nytt(fyrsta, "Gott til að byrja á")] : []), ...rod, ...(rod.length ? [] : byrjun), ...sett.map((s) => nytt(s, ""))];
  return thrjuSpil(allt.filter((x, i) => allt.findIndex((y) => y.slug === x.slug) === i), { eigin: sett, fylla: fra, falin });
}
export function hondFyrir(id = "") {
  if (id) { const n = nemandi(id); if (!n) return []; return alvoru ? forsida({ ...n, n, fra: Object.keys(n.fraThjalfara) }) : thrjuSpil(reiknaHond({ sofn: oll(), virkni: n.virkni, valin: n.valin, uthlutad: n.uthlutad }), { eigin: n.uthlutad }); }
  if (eg) return forsida({ nafn: eg.nafn, fra: Object.keys(eg.fraThjalfara()), virkni: eg.virkni(), valin: eg.valin(), uthlutad: eg.uthlutad(), eigin: stada.hond, falin: stada.falin });
  const virkni = Object.fromEntries(Object.entries(stada.virkni).map(([s, v]) => { const l = Object.values(v.svor || {}); return [s, { svarad: l.length, rett: l.filter(Boolean).length, sidast: v.sidast, opnad: v.opnad, lengst: v.lengst, af: v.af, lesid: v.lesid, nyleg: l.length }]; }));
  if (alvoru) return forsida({ nafn: "thjalfari", fra: [], virkni, valin: {}, uthlutad: [], eigin: stada.hond, falin: stada.falin });
  const h = reiknaHond({ sofn: oll().map((s) => ({ ...s, alls: s.alls })), virkni, valin: Object.fromEntries(stada.hond.map((s) => [s, true])), fjoldi: stada.hond.length + 3, ny: Object.keys(stada.virkni).length ? 2 : 0 });
  return thrjuSpil(Object.keys(stada.virkni).length ? h : stada.hond.map((slug) => ({ slug, tegund: "valid", astaeda: "" })), { eigin: stada.hond, falin: stada.falin });
}

// Taka efni af forsíðunni og setja það aftur á
export function takaAf(slug) { const i = stada.hond.indexOf(slug), adur = [...stada.hond]; if (i >= 0) stada.hond.splice(i, 1); stada.falin[slug] = Date.now() - (i >= 0 ? DAGUR : 0); /* eigið val skilur ekki eftir autt pláss */ vista(); return () => { stada.hond = adur; delete stada.falin[slug]; vista(); }; }
export function setjaAftur(slug) { delete stada.falin[slug]; vista(); }
// Verkefnin á Verkefni: það sem þjálfarinn setti, það sem nemandinn valdi og önnur opin verkefni
export function verkefnin() {
  const einu = (l) => [...new Set(l)]; if (eg) return { listi: einu([...eg.uthlutad(), ...stada.hond, ...stada.valin, ...eg.aukasofn.filter((s) => !s.eldri).map((s) => s.slug)]) };
  return { listi: einu([...stada.hond, ...(alvoru?.aukasofn || []).filter((s) => !s.eldri && !s.leyfdir.length).map((s) => s.slug)]) };
}
// Framvinda í safni: hve mörgu er svarað og hve oft er búið að fara í gegnum það. id = nemandi sem þjálfarinn skoðar.
export function framvinda(slug, id = "") {
  if (eg) return eg.framvinda(slug); const n = alvoru && id && nemandi(id); if (n) return alvoru.framvinda(n, slug);
  const alls = slug === HRADI.slug && !alvoru ? 0 : fjoldiSp(slug), l = id ? [] : Object.keys(stada.virkni[slug]?.svor || {}).map((q) => stada.sinnum[q] || 1); return telja([...l, ...Array(Math.max(0, alls - l.length)).fill(0)]);
}
// Bættust spurningar við safn sem nemandinn var byrjaður á?
export const fjoldiNyrra = (slug) => eg?.nyjar(slug) || 0;
export const framvindaISafni = (slug, id) => framvindutexti(framvinda(slug, id));
