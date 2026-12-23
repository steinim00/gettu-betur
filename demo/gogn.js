// Gögn demósins. Les sömu opnu skrár og síðan sjálf (glærusöfn, bíólisti, hver-er.html) og snertir
// aldrei Firebase: framvinda, höndin og glósur eru aðeins geymd í vafranum.
import { samraema, erSvarRett } from "../js/yfirferd.js";

const pakki = window.DEMO_PAKKI; // aðeins til í sýnishorni utan síðunnar
export const myndaslod = (s) => (!s ? "" : pakki ? pakki.myndir[s] || "" : "../" + s.split("/").map(encodeURIComponent).join("/"));
const saekja = async (slod) => { if (pakki) return pakki.skrar[slod]; const s = await fetch("../" + slod); if (!s.ok) throw new Error(s.status); return slod.endsWith(".html") ? s.text() : s.json(); };

/* ---------- Geymsla í vafranum ---------- */
const LYKILL = "gb-demo-spilin", UPPHAF = ["eldfjoll", "borgir-a-nordurlondum", "fraeg-skip", "fraegar-bryr", "fraegir-bilar", "hvalir-vid-island", "ostar", "hljodfaeri-sinfo"];
const nytt = () => ({ hond: [...UPPHAF], hradi: [...UPPHAF], nem: { Anna: ["eldfjoll", "fraeg-skip", "ostar"], Birkir: ["borgir-a-nordurlondum", "fraegir-bilar", "hvalir-vid-island", "fraegar-bryr"], Sunna: ["hljodfaeri-sinfo", "fraegar-bryr", "eldfjoll", "ostar", "hvalir-vid-island"] }, sem: "", ytt: [], prof: {}, profBuin: [], unnid: {}, svorud: 0, rett: 0, missti: [], glosur: "", sed: [], tek: [] });
export let stada = nytt();
try { stada = { ...stada, ...JSON.parse(localStorage.getItem(LYKILL) || "{}") }; } catch { /* byrjað upp á nýtt */ }
export const vista = () => { try { localStorage.setItem(LYKILL, JSON.stringify(stada)); } catch { /* geymist þá bara á meðan síðan er opin */ } };
export const nullstilla = () => { stada = nytt(); vista(); };

/* ---------- Glærusöfn ---------- */
let yfirlit; const stokkar = new Map();
export const hladaYfirlit = async () => (yfirlit ??= (await saekja("data/glaerusafn/index.json")).stokkar);
export const HRADI = { slug: "hradapakki", titill: "Hraðapakki", flokkur: "Hraðapakki" };
export const safnid = (slug) => slug === HRADI.slug ? HRADI : yfirlit.find((s) => s.slug === slug);
export async function hladaStokk(slug) { if (!stokkar.has(slug)) stokkar.set(slug, await saekja(`data/glaerusafn/${slug}.json`)); return stokkar.get(slug); }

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
  const g = await hladaStokk(slug), s = safnid(slug), sed = new Set([g.titill.toLowerCase()]), folk = /^(Saga|Menning|Íþróttir|Hver er)/.test(s.flokkur);
  const ur = g.slides.slice(1).filter((x) => { const t = x.title.trim(), l = t.toLowerCase(); if (!x.image || (pakki && !myndaslod(x.image)) || t.length < 3 || t.length > 42 || EKKI.test(t) || sed.has(l)) return false; sed.add(l); return true; })
    .map((x) => ({ slug, id: x.title, texti: folk ? "Hver eða hvað er þetta?" : "Hvað er þetta?", mynd: x.image, svar: hreint(x.title), rett: svorUrTitli(x.title) }));
  return [...(SYNI[slug] || []).map(([t, v]) => ({ slug, id: t, texti: t, svar: v, rett: [samraema(v)] })), ...ur];
}
export const erRett = (svar, q) => erSvarRett(samraema(svar), q.rett);
export const blanda = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
// Tíu spil í umferð, og þau sem ekki hafa unnist ganga fyrir
export const umferd = (l, n = 10) => { const u = (q) => (stada.unnid[q.slug] || []).includes(q.id); return [...blanda(l.filter((q) => !u(q))), ...blanda(l.filter(u))].slice(0, n); };
export function skra(q, rett) {
  stada.svorud++; if (rett) { stada.rett++; const l = (stada.unnid[q.slug] ??= []); if (!l.includes(q.id)) l.push(q.id); stada.missti = stada.missti.filter((m) => m.id !== q.id); }
  else if (!stada.missti.some((m) => m.id === q.id)) stada.missti = [{ slug: q.slug, id: q.id, texti: q.texti, svar: q.svar, mynd: q.mynd }, ...stada.missti].slice(0, 24);
  vista();
}
export const unninAlls = () => Object.values(stada.unnid).reduce((a, l) => a + l.length, 0);

/* ---------- Bíólisti og Hver er ---------- */
export async function biolisti() { const d = await saekja("data/biolisti.json"), ut = []; for (const [f, l] of Object.entries(d)) for (const m of l) { const til = ut.find((x) => x.imdb === m.imdb); til ? til.flokkar.push(f) : ut.push({ ...m, flokkar: [f] }); } return ut.sort((a, b) => a.ar - b.ar); }
export async function hverEr() {
  const s = new DOMParser().parseFromString(await saekja("hver-er.html"), "text/html");
  return [...s.querySelectorAll(".spb-kort")].map((k) => ({ sp: k.querySelector(".spb-spurning").textContent.replace(/^\d+\.\s*/, ""), sv: k.querySelector(".spb-svar")?.textContent || "", mynd: k.querySelector("img")?.getAttribute("src") || "", merki: !!k.querySelector("img.merki") })).filter((x) => x.sv);
}
