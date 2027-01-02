// Skrun: endalaus straumur af lesefni og myndböndum úr glærunum, og létt krossaspurning við og við. Eitt spjald fyllir skjáinn og strokið er upp í það næsta.
// Hvað kemur næst ræðst í straumur.js: slembið, en hallast að flokkum, áhuga og kyni þess sem horfir.
// #skrun er reitirnir (reitir.js), #skrun/horfa er spilarinn hér. Reitirnir nota leitina, valið og geymsluna héðan.
// KVÓTI: hér er ekkert lesið úr gagnagrunninum og ekkert skrifað. Krossarnir eru í data/skrun-krossar.json og áhorfið er geymt á tækinu.
import { eg, saekja, hladaYfirlit, hladaStokk, safnid, fjoldiSp, runan, falid, myndaslod, blanda, alvoru, varThjalfari } from "./gogn.js";
import { litur, grafik, hljod, erHljodlaust, mutatakki, skilabod } from "./leikur.js";
import { saekjaMynd, saekjaBrot, brotaslod, erBrot, kyrrmynd } from "./myndir.js";
import { geislar } from "./teikningar.js";
import { MARK } from "./runa.js";
import { takturA, takturAf, vekjaTakt } from "./taktur.js"; import { studio } from "./hladvarp.js";
import { tegund, erMoli, lengd, skjatexti, myndaskipti, iRod, leita, flokkaahugi, efnisahugi, vaegi, veljaNaesta, hvadaKross, KROSS_SEK, utlit, LETUR, EFNI, SNID, PASA } from "./straumur.js";

const h = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const TAKN = {
  geyma: '<path d="M12 21.500 3 12.500a5.800 5.800 0 0 1 9-7.200 5.800 5.800 0 0 1 9 7.200z"/>', senda: '<path d="M13 3l9 8.500-9 8.500v-5c-5 0-8 1.500-11 5 .5-7 4-11.500 11-12z"/>', lesa: '<path d="M2 4c4-1 7-.5 9 1.500V21c-2-1.800-5-2.300-9-1.500zM22 4c-4-1-7-.5-9 1.500V21c2-1.800 5-2.300 9-1.500z"/>', spyrja: '<path d="M14 0 3 14h7l-2 10L21 9h-8z"/>',
  spila: '<path d="M6 3l15 9-15 9z"/>', aftur: '<path d="M12 4a8 8 0 1 1-7.700 5.800l2.900.8A5 5 0 1 0 12 7v4L5.500 5.500 12 0z"/>', rodd: '<path d="M2 8h5l6-5v18l-6-5H2zM16 8a5 5 0 0 1 0 8zM18 4a9 9 0 0 1 0 16l-1-2a7 7 0 0 0 0-12z"/>',
  leita: '<path fill-rule="evenodd" d="M10 1a9 9 0 0 1 7.200 14.400l6 6-2.300 2.300-6-6A9 9 0 1 1 10 1zm0 3.200a5.800 5.800 0 1 0 0 11.600 5.800 5.800 0 0 0 0-11.600z"/>', upp: '<path d="M12 5l9 10-3 3-6-7-6 7-3-3z"/>', nidur: '<path d="M12 19 3 9l3-3 6 7 6-7 3 3z"/>'
};
const takn = (n) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${TAKN[n]}</svg>`;
const GEISLAR = `<svg class="skgeislar" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${geislar(195, 300, 900, 22, "rgb(0 0 0/.09)")}</svg>`;

/* ---------- Geymt á tækinu: það sem nemandinn geymir og það sem hann hefur séð ---------- */
const lesa = (k) => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } }, skrifa = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* gildir þá bara núna */ } };
const lykill = (n) => `gb-skrun-${n}${eg ? "-" + eg.uid : ""}`;
let geymt = [], sed = new Set(), horft = {}, eigandi = null;
const erGeymt = (x) => geymt.some(([s, i]) => s === x.slug && i === x.i);

/* ---------- Straumurinn ---------- */
let flokkur = "", spjold = [], her = 0, bidur = null, lota = 0, svorud = 0, rett = 0, rot = null, sjar = null, opna = null, spurdar = new Set(), fraKross = 0, bilKross = 3;
const nyr = () => { skraHorf(spjold[virkt]); virkt = -1; spjold = []; her = 0; svorud = rett = 0; bidur = null; lota++; vog = null; fraKross = 0; };
// data/skrun-handrit.json: { "safn/nr": { krokur, rodd, senur: [{ texti, myndir }] } }, data/skrun-hljod.json: { "safn/nr": { t } } (scripts/skrun/lesa.py)
let handrit = {}, hljodin = {}, midjur = {}, krossar = {}, sotti = null;
const hlada = () => (sotti ??= Promise.all([saekja("data/skrun-handrit.json"), saekja("data/skrun-hljod.json").catch(() => ({})), saekja("data/skrun-myndir.json").catch(() => ({})), saekja("data/skrun-krossar.json").catch(() => ({}))]).then(([a, b, c, d]) => { handrit = a; hljodin = b; midjur = c || {}; krossar = d || {}; Object.values(LETUR).forEach((l) => document.fonts?.load(`800 40px "${l}"`).catch(() => {})); }).catch((e) => { sotti = null; throw e; }));
const lykillGlaeru = (slug, i) => `${slug}/${i}`, kljufa = (k) => { const n = k.lastIndexOf("/"); return [k.slice(0, n), parseInt(k.slice(n + 1), 10)]; }; // „39-en“ er sama glæra á ensku
async function myndband(k) {
  const [slug, i] = kljufa(k), m = handrit[k], g = (await hladaStokk(slug)).slides[i], t = hljodin[k]?.t; if (!g) return null;
  return { teg: "saga", slug, i, g, lykill: k, krokur: m.krokur, format: m.format || "saga", hinn: m.hinn, titill: m.titill || g.title, efni: m.efni, folk: m.folk, thattur: m.thattur, senur: m.senur, t: t?.length === m.senur.length + 1 ? t : null, fors: hljodin[k]?.f };
}
// Slembið val sem hallast að þeim sem horfir. Vogin er reiknuð einu sinni í lotu og svo aftur þegar áhorfið breytist.
let vog = null;
function vogin() {
  const flokkar = eg ? flokkaahugi(Object.values(handritasofn()), eg.virkni(), eg.valin()) : {}, geymd = new Set(Object.keys(handrit).filter((k) => { const [slug, i] = kljufa(k); return erGeymt({ slug, i }); })), efni = efnisahugi(horft, handrit, geymd), kyn = eg?.kyn;
  const v = Object.fromEntries(Object.keys(handrit).map((k) => [k, vaegi(k, handrit[k], { flokkur: safnid(kljufa(k)[0])?.flokkur, flokkar, efni, kyn, horft })])); return (k) => v[k];
}
const handritasofn = () => Object.fromEntries(Object.keys(handrit).map((k) => [kljufa(k)[0], safnid(kljufa(k)[0])]).filter(([, s]) => s));
const naestaMyndband = () => myndband(veljaNaesta(handrit, spjold.filter((x) => x.lykill && x.senur).map((x) => x.lykill), (vog ??= vogin())));
// Hve lengi var horft á þetta myndband? Skráð þegar farið er af því.
function skraHorf(x) {
  if (!x?.senur) return; const alls = x.senur.reduce((a, s, n) => a + timi_(x, n), 0) / 1000, [s0 = 0, h0 = 0] = horft[x.lykill] || [], s = Math.round(x.horft || 0); horft[x.lykill] = [Math.max(s0, s), +Math.max(h0, Math.min(1, (x.horft || 0) / alls)).toFixed(2), Date.now()]; skrifa(lykill("horft"), horft); vog = null;
}
// Lesefnið er um þá sem nýbúið er að sjá
async function moli() {
  const sidasti = spjold.findLastIndex((x) => x.teg === "moli"), ny = spjold.slice(sidasti + 1).filter((x) => x.lykill), [x] = blanda(ny); return x && erMoli(x.g) ? { teg: "moli", slug: x.slug, i: x.i, g: x.g } : null;
}
async function naesta() {
  // Valið úr leitinni: aðeins það sem fannst, og svo spjald sem segir að þetta sé allt
  if (flokkur === "leit") return leitrod.length ? myndband(leitrod.shift()) : spjold.at(-1)?.teg === "lok" ? null : { teg: "lok" };
  if (deilt) { const k = deilt; deilt = ""; if (handrit[k]) return myndband(k); }
  if (!flokkur && spjold.length === 1 && (alvoru || (!eg && varThjalfari()))) return { teg: "yt", ...YT_PRUFA };
  const t = tegund(spjold.filter((x) => x.teg !== "kross" && x.teg !== "yt").length); if (t === "pasa") return { teg: "pasa" };
  return (t === "moli" && (await moli())) || naestaMyndband();
}
// Alltaf fjögur spjöld tilbúin fyrir neðan, svo hægt sé að strjúka hratt. Nýju spjaldi er ekki bætt við á meðan strokið er, þá hikstar skrunið.
async function fylla() {
  if (flokkur === "geymt" || bidur) return bidur; const min = lota;
  bidur = (async () => { while (min === lota && spjold.length < her + 5) { const x = await naesta(); if (min !== lota) return; if (!x) break; if (spjold.length > her + 1) await kyrrt(); if (min !== lota) return; spjold.push(x); if (x.senur) [...new Set(x.senur.flatMap((s) => s.myndir || []))].slice(0, 12).forEach((m) => { saekjaMynd(kyrrmynd(m)); if (erBrot(m)) saekjaBrot(m); }); else if (x.g?.image) saekjaMynd(x.g.image); baeta(x, spjold.length - 1); } })();
  try { await bidur; rot?.querySelector(".skvilla")?.remove(); } catch (e) { console.error(e); if (min === lota) villa(); } finally { if (min === lota) bidur = null; }
}
function villa() { const f = rot?.querySelector(".skflaedi"); if (!f) return; f.querySelector(".skvilla")?.remove(); f.insertAdjacentHTML("beforeend", '<section class="skspj skvilla" style="--c:#4a5560"><div class="skmidja"><h2>Náði ekki í meira</h2><p>Athugaðu netið og reyndu aftur.</p><button class="takki" data-sk="reyna">Reyna aftur</button></div></section>'); }

/* ---------- Spjöldin ---------- */
const nrGlaeru = (x) => x.i;
const erHjarta = (x) => erGeymt({ slug: x.slug, i: nrGlaeru(x) });
const hlid = (x) => `<div class="skhlid">${x.senur ? `<button class="skavatar" data-sk="lesa">${grafik(safnid(x.slug))}<span>Lesefni</span></button>` : ""}${nrGlaeru(x) === undefined ? "" : `<button data-sk="geyma" aria-pressed="${erHjarta(x)}">${takn("geyma")}<span>${erHjarta(x) ? "Geymt" : "Geyma"}</span></button>`}<button data-sk="senda">${takn("senda")}<span>Deila</span></button>${!x.senur && safnid(x.slug)?.fjoldi ? `<button data-sk="lesa">${takn("lesa")}<span>Lesefni</span></button>` : ""}${fjoldiSp(x.slug) ? `<button data-spila="${h(x.slug)}">${takn("spyrja")}<span>Spurningar</span></button>` : ""}</div>`;
const myndin = (x, alt) => (x.g.image ? `<img src="${h(myndaslod(x.g.image))}" alt="${h(alt)}" decoding="async">` : grafik(safnid(x.slug)).replace('class="graf"', 'class="graf valid"'));
const texti = (x) => { const b = (x.g.body || "").trim(); return b ? `<div class="sktexti"><p>${h(b)}</p></div><button class="skmeira" data-sk="meira" hidden>Lesa meira</button>` : ""; };
const spjallheiti = (x) => (x.efni.includes("Goðafræði") ? (x.efni.includes("Súrt og sykurlaust") ? "Leikið spjall úr þjóðsögu" : "Leikið spjall úr goðsögu") : x.efni.includes("Dýr") ? "Leikið spjall, sannar staðreyndir" : "Leikið spjall, sönn saga");
const merkimidi = (x) => `<span class="skmidi">${h(safnid(x.slug)?.titill || "Hraðapakki")}</span>`;
function innihald(x) {
  if (x.teg === "pasa") return `<div class="skmidja"><h2>${PASA} spjöld búin</h2><p>${svorud ? `Þú fékkst ${rett} af ${svorud} rétt á leiðinni.` : "Vel gert. Taktu nokkrar spurningar eða haltu áfram."}</p><button class="takki" data-spila="hradapakki">Taka Hraðapakka</button><button class="lina-takki" data-sk="afram">Halda áfram</button>${falid("skrun") ? '<button class="textatakki" data-aftur="skrun">Setja Explore aftur á forsíðuna</button>' : ""}</div>`;
  if (x.teg === "lok") return `<div class="skmidja"><h2>Þetta var allt</h2><p>${h(leitnafn)}: ${leitfjoldi === 1 ? "eitt myndband" : `${leitfjoldi} myndbönd`}.</p><button class="takki" data-sk="leit">Leita að öðru</button><button class="lina-takki" data-skfl="">Halda áfram</button></div>`;
  if (x.teg === "yt") return `<div class="skyt"><div class="skytkassi"></div></div><div class="skytum"><button class="skytloka" data-slod="skrun" aria-label="Loka, aftur í reitina"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2 2 14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button><span><b>${h(x.titill)}</b><small>${h(x.ras)} á YouTube</small></span><button data-sk="upp" aria-label="Fyrra spjald">${takn("upp")}</button><button data-sk="nidur" aria-label="Næsta spjald">${takn("nidur")}</button></div>`;
  if (x.teg === "kross") {
    const { q, d } = x; return `<span class="skbak">${x.mynd ? `<img src="${h(myndaslod(x.mynd))}" alt="" style="object-position:${Math.max(0, midjur[x.mynd] ?? 50)}% 25%">` : ""}</span><div class="skkross"><span class="skmidi">Manstu?</span><h2>${h(q[1])}</h2><div class="skkostir">${x.kostir.map((k) => `<button data-sk="kross" data-e="${h(k)}" class="${!d ? "" : k === q[2] ? "rett" : k === d ? "rangt" : "dauft"}" ${d ? "disabled" : ""}>${h(k)}</button>`).join("")}</div><p role="status">${d ? (d === q[2] ? "Rétt!" : `Rétt svar: ${h(q[2])}`) : "Eða strjúktu upp"}</p></div>`;
  }
  if (x.senur) return `<button class="skvid" data-sk="stopp" aria-label="Stöðva eða halda áfram"><span class="skmyndir"></span><span class="skskuggi"></span>${x.format === "hlad" ? `<span class="skstudio">${studio(x.folk, h(x.thattur))}</span><span class="skkort"></span>` : ""}<span class="skspjall"></span><span class="skyfir"></span><span class="sktal"></span><span class="skum"><b>${x.format === "gettu" ? "???" : h(x.titill)}</b><span>${x.format === "spjall" ? spjallheiti(x) : h(safnid(x.slug).titill)} ${h(x.efni.slice(0, x.format === "spjall" ? 1 : 2).map((e) => "#" + e.toLowerCase().replace(/[ .]/g, "")).join(" "))}</span></span><span class="skspila">${takn("spila")}</span><span class="sklina"><i></i></span></button>${hlid(x)}<div class="sklok" hidden><button class="takki" data-sk="aftur">Horfa aftur</button><button class="lina-takki" data-sk="lesa">Lesa allt</button><button class="sknaest" data-sk="nidur">Næsta kemur</button></div>`;
  return `<div class="skmynd">${myndin(x, x.g.title)}</div>${hlid(x)}<div class="skblad">${merkimidi(x)}<h2>${h(x.g.title)}</h2>${texti(x)}</div>`;
}
const spjald = (x, nr) => { x.nr = nr; return `<section class="skspj sk-${x.teg} ${x.format ? `f-${x.format}` : ""}" data-nr="${nr}" style="--c:${x.slug ? litur(safnid(x.slug) || { slug: x.slug, flokkur: "" }) : "#1d1a16"}">${GEISLAR}<div class="skinni">${innihald(x)}</div></section>`; };
// „Lesa meira“ sést aðeins ef textinn kemst ekki fyrir
const maela = (e) => { const t = e?.querySelector(".sktexti"), m = t?.nextElementSibling; if (m && !e.classList.contains("opid")) m.hidden = t.scrollHeight <= t.clientHeight + 4; };
function baeta(x, nr) { const f = rot?.querySelector(".skflaedi"); if (!f) return; f.querySelector(".skbid")?.remove(); const naest = f.querySelector(`[data-nr="${nr + 1}"]`); naest ? naest.insertAdjacentHTML("beforebegin", spjald(x, nr)) : f.insertAdjacentHTML("beforeend", spjald(x, nr)); const e = naest ? naest.previousElementSibling : f.lastElementChild; sjar.observe(e); maela(e); forsyna(x, e); }
// Fyrsta myndin er komin á spjaldið áður en strokið er að því, svo það sé aldrei tómt á leiðinni inn
function forsyna(x, e) { if (!x.senur) return; x.sena ??= 0; yfirlag(e, x, x.senur[x.sena]); const s = x.senur?.[x.sena || 0]?.myndir?.[0], m = e.querySelector(".skmyndir"); if (!s || !m) return; const b = myndaspan(s, 0, 4000, m); b.classList.add("fyrst", "kyrr"); m.append(b); }
/* Strokið: á meðan spjald er á ferð er allt kyrrt á því (textinn, hreyfingin í myndunum), engu bætt við og engu flett sjálfkrafa.
   Breytist eitthvað á síðunni í miðju stroki smellir vafrinn spjaldinu til baka. Næsta myndband fer af stað þegar það er lent. */
let fingur = false, aferd = false, stopptimi = 0, bida = [], byrjun = null, mark = null, stefna = null, thaggad = false; // mark: spjaldið sem strokið átti að enda á. stefna: spjaldið sem síðan er sjálf að fletta að.
const kyrrt = () => (fingur || aferd ? new Promise((r) => bida.push(r)) : null), flaedi = () => rot?.querySelector(".skflaedi");
function kyrrdist() {
  clearTimeout(stopptimi); if (fingur) return; const f = flaedi(), nr = f ? Math.round(f.scrollTop / f.clientHeight) : 0, vildi = mark; mark = stefna = null;
  if (f && vildi !== null && vildi !== nr && spjold[vildi]) return flettaA(vildi); // vafrinn hætti við strokið
  aferd = false; rot?.classList.remove("strokid");
  if (f?.isConnected) lenda(nr); const l = bida; bida = []; l.forEach((r) => r()); skjotaInnKross();
}
function lenda(nr) {
  const s = spjold[nr]; if (!s) return; her = nr; if (nr === virkt) { if (s.senur && !stopp && !s.buid && (thaggad || !timi)) spilaSenu(true); } else virkja(nr);
  if (s.i !== undefined && !sed.has(lykillGlaeru(s.slug, s.i))) { sed.add(lykillGlaeru(s.slug, s.i)); skrifa(lykill("sed"), [...sed].slice(-3000)); } fylla(); saekjaUpplestur();
}
function hlustaAStrok(f) {
  let fyrri = 0; const komid = (nr) => stefna === null || nr === stefna, bidaKyrrdar = () => { clearTimeout(stopptimi); stopptimi = setTimeout(kyrrdist, 160); }, y = (e) => e.changedTouches[0].clientY;
  f.addEventListener("scroll", () => {
    if (!aferd) { aferd = true; rot.classList.add("strokid"); } bidaKyrrdar(); const nr = Math.round(f.scrollTop / f.clientHeight), fra = Math.abs(f.scrollTop / f.clientHeight - nr); if (nr !== virkt && !spilari.paused) { thaggad = true; spilari.pause(); } // hljóðið þagnar um leið og næsta spjald er komið meira en hálft inn
    const att = Math.sign(f.scrollTop - fyrri); fyrri = f.scrollTop; if (!fingur && mark !== null && stefna === null && spjold[mark] && att && att === -Math.sign(mark * f.clientHeight - f.scrollTop)) return flettaA(mark); // vafrinn er að hætta við: haldið áfram strax
    if (!fingur && fra < 0.01 && komid(nr) && (mark === null || nr === mark)) kyrrdist();
  }, { passive: true }); f.addEventListener("scrollend", () => komid(Math.round(f.scrollTop / f.clientHeight)) && kyrrdist(), { passive: true });
  // Músarhjól og snertiflötur: ein hreyfing er eitt spjald. Skriðþunginn á eftir telur ekki.
  let hjol = 0; f.addEventListener("wheel", (e) => { if (e.ctrlKey || e.target.closest?.(".opid .sktexti")) return; e.preventDefault(); const nu = e.timeStamp, ny = nu - hjol > 180; hjol = nu; if (ny && !aferd && Math.abs(e.deltaY) > 3) fletta(Math.sign(e.deltaY)); }, { passive: false });
  f.addEventListener("touchstart", (e) => { fingur = true; mark = stefna = null; if (e.touches.length === 1) byrjun = { y: y(e), t: e.timeStamp, nr: Math.round(f.scrollTop / f.clientHeight) }; for (const a of ["touchend", "touchcancel"]) e.target.addEventListener(a, sleppt, { once: true, passive: true }); }, { passive: true }); // hlustað á það sem var snert: hverfi það af síðunni á meðan berst sleppingin ekki upp
  f.addEventListener("touchmove", (e) => { if (byrjun) { const n = y(e); if (n !== byrjun.nu) byrjun.att = Math.sign((byrjun.nu ?? byrjun.y) - n); byrjun.nu = n; } }, { passive: true });
  const sleppt = (e) => { const a = e.type;
    fingur = e.touches.length > 0; if (fingur) return; if (!aferd) return kyrrdist(); const d = byrjun.y - y(e), hratt = Math.abs(d) / Math.max(1, e.timeStamp - byrjun.t) > 0.12; if (a === "touchend" && byrjun.att === Math.sign(d)) mark = Math.max(0, byrjun.nr + (Math.abs(d) > f.clientHeight * 0.14 || (hratt && Math.abs(d) > 24) ? Math.sign(d) : 0)); bidaKyrrdar();
  };
}
/* Krossinn fer á milli spjaldsins sem er á skjánum og þess næsta, þegar nokkur myndbönd eru liðin og eitthvert þeirra fékk meira en tíu sekúndur */
function skjotaInnKross() {
  const x = spjold[her], naest = spjold[her + 1]; if (flokkur === "geymt" || fingur || aferd || !rot?.isConnected || !x?.senur || fraKross < bilKross || !naest || naest.teg === "kross" || naest.teg === "pasa") return;
  const l = spjold.slice(0, her + 1).filter((y) => y.senur).slice(-10).map((y) => ({ x: y, lykill: y.lykill, horft: y.horft || 0, komst: y.komst || 0 })), val = hvadaKross(l, krossar, spurdar); if (!val) return;
  const q = krossar[val.lykill], nr = her + 1, m = val.x.senur.flatMap((s) => s.myndir || [])[0]; spurdar.add(val.lykill); fraKross = 0; bilKross = 3 + Math.floor(Math.random() * 3);
  [...rot.querySelectorAll(".skflaedi [data-nr]")].forEach((e) => { if (+e.dataset.nr >= nr) e.dataset.nr = +e.dataset.nr + 1; }); const nytt = { teg: "kross", slug: val.x.slug, q, kostir: blanda(q.slice(2)), mynd: m && kyrrmynd(m) }; spjold.splice(nr, 0, nytt); spjold.forEach((y, i) => (y.nr = i)); baeta(nytt, nr);
}
function svaraKrossi(x, k) { if (x.d) return; x.d = k; svorud++; const r = k === x.q[2]; if (r) rett++; hljod(r ? "rett" : "rangt"); endurteikna(x); setTimeout(() => spjold[her] === x && !fingur && !aferd && fletta(1), r ? 1300 : 2400); }
const endurteikna = (x) => { const e = rot?.querySelector(`[data-nr="${x.nr}"]`); if (e) { e.querySelector(".skinni").innerHTML = innihald(x); maela(e); } };

/* ---------- Myndband af YouTube ----------
   PRUFA: aðeins þjálfarinn sér það, alltaf sem spjald nr. 2. Spilari YouTube er óbreyttur og ekkert liggur ofan á honum, það er skilyrði hjá þeim.
   Hann er aðeins á síðunni á meðan spjaldið er á skjánum, svo ekkert er sótt frá YouTube fyrr. Það fyllir skjáinn: hausinn hverfur á meðan og takkarnir eru í línu neðst. */
const YT_PRUFA = { id: "LNaSsSbuWd4", titill: "Fall breska heimsveldisins", ras: "The Rest Is History" }, YT = "https://www.youtube-nocookie.com";
const iSimi = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); // iPhone leyfir ekki sjálfvirka spilun með hljóði
const ytRammi = () => rot?.querySelector(".skytkassi iframe"), ytSkipun = (func) => ytRammi()?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args: [] }), YT);
function ytSpila(e, x) {
  const f = document.createElement("iframe"); f.title = x.titill; f.allow = "autoplay; encrypted-media; picture-in-picture"; f.referrerPolicy = "strict-origin-when-cross-origin"; f.allowFullscreen = true;
  f.src = `${YT}/embed/${x.id}?autoplay=1&mute=${iSimi || erHljodlaust() ? 1 : 0}&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
  f.onload = () => f.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1 }), YT); e.querySelector(".skytkassi").replaceChildren(f);
}
// Þegar myndbandið er búið kemur næsta spjald, eins og í okkar myndböndum
addEventListener("message", (e) => { if (e.origin !== YT || e.source !== ytRammi()?.contentWindow) return; let d; try { d = JSON.parse(e.data); } catch { return; } const s = d.event === "onStateChange" ? d.info : d.info?.playerState; if (s === 0 && spjold[virkt]?.teg === "yt" && her === virkt && !fingur && !aferd) fletta(1); });

/* ---------- Myndböndin ----------
   Aðeins spjaldið sem er á skjánum spilast. Senan er mynd sem rennur hægt til hliðar og texti sem birtist orð fyrir orð. */
let virkt = -1, timi = 0, stopp = false;
/* Upplesturinn: ein skrá með öllu myndbandinu, og t segir hvenær hver sena byrjar. Einn og sami spilarinn er notaður alls staðar, því
   símar leyfa ekki hljóð fyrr en ýtt hefur verið á skjáinn, og leyfið fylgir spilaranum. */
const spilari = new Audio(), ROTIN = window.DEMO_PAKKI ? "" : new URL("../", import.meta.url).href; spilari.preload = "auto"; let lyst = "", bannad = false, reynt = "";
// iPhone: hljóðið heyrist þótt síminn sé stilltur á hljóðlaust, eins og á TikTok
try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { /* eldri símar */ }
const THOGN = "data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==";
function opnaHljod() { bannad = false; vekjaTakt(); if (!lyst) { spilari.src = THOGN; spilari.play().catch(() => {}); } }
addEventListener("click", () => { if (!lyst) opnaHljod(); }, { once: true, capture: true });
// Hvaða smellur sem er í Explore kveikir á hljóðinu ef vafrinn hafði bannað það. Smellur á myndbandið sjálft er afgreiddur í skrunsmellur.
addEventListener("click", (e) => { if (!bannad || erHljodlaust() || !e.target.closest?.("#skrun") || e.target.closest(".skvid, .skhljod, .muta")) return; opnaHljod(); spilaSenu(true); synaHljodtakka(); }, { capture: true });
const synaHljodtakka = () => { const b = rot?.querySelector(".skhljod"); if (b) b.hidden = !bannad || erHljodlaust() || !spjold[virkt]?.t; };
// Upplestur næstu tveggja myndbanda er sóttur fyrirfram í heilu lagi, svo þau byrji um leið og þau lenda á skjánum
const upptokur = new Map(), hljodslod = (k) => `${ROTIN}hljod/${k.replace("/", "-")}.mp3?v=${hljodin[k]?.h || ""}`;
function saekjaUpplestur() {
  if (erHljodlaust()) return; for (const { lykill: k } of spjold.slice(her + 1).filter((x) => x.t).slice(0, 2)) {
    if (upptokur.has(k)) continue; const u = {}; upptokur.set(k, u); fetch(hljodslod(k)).then((s) => (s.ok ? s.blob() : Promise.reject(s.status))).then((b) => { u.url = URL.createObjectURL(b); }).catch(() => upptokur.delete(k));
    for (const [g, v] of upptokur) { if (upptokur.size <= 6) break; if (g === lyst || g === k) continue; upptokur.delete(g); if (v.url) URL.revokeObjectURL(v.url); }
  }
}
// Skilar true ef upplesturinn ræður ferðinni, false ef tíminn er talinn, null ef hætt var við. p0: hve langt senan er komin.
// Leyfi vafrinn ekki hljóð fyrr en ýtt er á skjáinn spilast myndbandið samt, hljóðlaust þangað til.
async function lesaSenu(x, p0 = 0) {
  if (!x.t || erHljodlaust() || bannad) return false; const fra = x.t[x.sena], vil = fra + p0 * (x.t[x.sena + 1] - fra); try {
    if (lyst !== x.lykill) { lyst = x.lykill; spilari.src = upptokur.get(x.lykill)?.url || hljodslod(x.lykill); }
    if (Math.abs(spilari.currentTime - vil) > 0.35) spilari.currentTime = vil; if (spilari.paused) await spilari.play(); reynt = ""; return true;
  } catch (v) {
    if (v.name === "NotAllowedError") { bannad = true; return false; } if (v.name === "AbortError") return null; lyst = "";
    if (reynt !== x.lykill) { reynt = x.lykill; await new Promise((r) => setTimeout(r, 400)); return spjold[virkt] === x && x.t[x.sena] === fra ? lesaSenu(x, p0) : null; } return false; // skráin náðist ekki: ein tilraun enn áður en myndbandið heldur áfram hljóðlaust
  }
}
const spjaldid = () => rot?.isConnected && rot.querySelector(`[data-nr="${virkt}"]`);
const rolegar = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
// Hljóðlaust myndbrot sem spilast í hring. Kyrrmyndin sést á meðan það hleðst, og áfram ef síminn vill ekki spila það.
function myndbrot(s) { const v = document.createElement("video"); v.muted = v.loop = v.playsInline = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.preload = "auto"; v.poster = myndaslod(kyrrmynd(s)); v.disablePictureInPicture = true; v.setAttribute("aria-hidden", "true"); return v; }
const brotin = (e, spila) => e?.querySelectorAll(".skein video").forEach((v) => (spila && !rolegar() ? v.play().catch(() => {}) : v.pause()));
function stodva(burt) { clearTimeout(timi); timi = 0; spilari.pause(); takturAf(); ytSkipun("pauseVideo"); if (spjaldid()) { spjaldid().classList.add("stopp"); spjaldid().classList.toggle("burt", !!burt); brotin(spjaldid(), false); } }
function virkja(nr) {
  if (nr === virkt) return; stodva(true); ytRammi()?.remove(); rot?.classList.toggle("ytspj", spjold[nr]?.teg === "yt"); skraHorf(spjold[virkt]); virkt = nr; stopp = false; const x = spjold[nr], e = spjaldid(); if (!x || !e) return;
  if (x.titill) eg?.ferill("r", x.titill); // hvaða reel er á skjánum
  if (x.teg === "yt") ytSpila(e, x);
  if (x.senur) { if (!x.sest) { x.sest = true; fraKross++; } if (x.buid) { x.sena = 0; x.buid = false; } spilaSenu(); }
  synaHljodtakka();
}
const timi_ = (x, n) => (x.t && !erHljodlaust() ? Math.max(400, (x.t[n + 1] - x.t[n]) * 1000) : lengd(x.senur[n]));
// Ein samfelld lína neðst sýnir hve langt er komið í öllu myndbandinu, ekki eitt strik á hverja senu. p er hlutfallið í senunni sem er í gangi.
function lina(e, x, p) { const l = x.senur.map((s, n) => timi_(x, n)), b = e.querySelector(".sklina i"); if (b) b.style.transform = `scaleX(${((l.slice(0, x.sena).reduce((a, c) => a + c, 0) + Math.max(0, Math.min(1, p)) * l[x.sena]) / l.reduce((a, c) => a + c, 0)).toFixed(4)})`; }
// Hvert snið hefur sitt yfirlag: spjallþráður, númer á lista, vísbending, niðurtalning, aldur eða tafla
function yfirlag(e, x, s) {
  const y = e.querySelector(".skyfir"), sp = e.querySelector(".skspjall"), nafn = e.querySelector(".skum b"); y.className = "skyfir"; y.innerHTML = "";
  if (x.format === "spjall") {
    const l = x.senur.slice(0, x.sena + 1); sp.hidden = !s.fra; if (!s.fra) return;
    sp.innerHTML = `<span class="skspjhaus"><i>${h(x.hinn[0])}</i>${h(x.hinn)}</span><span class="skthradur">${l.map((q, i) => `${q.timi || !i ? `<small>${h(q.timi || x.krokur)}</small>` : ""}<span class="skbola ${q.fra === "G" ? "eg" : ""} ${i === x.sena ? "ny" : ""}">${q.vidhengi ? `<img src="${h(myndaslod(q.vidhengi))}" alt="">` : ""}${h(q.texti)}</span>`).join("")}</span>`; return;
  }
  // Hlaðvarp: hver talar, hvernig hinn bregst við og spjöldin sem safnast upp undir
  if (x.format === "hlad") {
    const st = e.querySelector(".skstudio"); st.dataset.t = s.hver || ""; st.dataset.s = s.svip || "bros"; st.dataset.m = s.eigin || ""; st.toggleAttribute("data-te", !!s.te);
    const l = []; for (const q of x.senur.slice(0, x.sena + 1)) if (q.kort) { const i = l.findIndex((z) => z[0] === q.kort[0]); const z = [q.kort[0], q.kort[1] || "", q === s]; if (i < 0) l.push(z); else l[i] = z; }
    const ollkort = new Set(x.senur.filter((q) => q.kort).map((q) => q.kort[0])).size; // mörg spjöld: aðeins þau nýjustu, svo myndin sjáist
    e.querySelector(".skkort").innerHTML = l.slice(ollkort > 6 ? -3 : 0).map(([n, u, ny]) => `<span class="${ny ? "ny" : ""}"><b>${h(n)}</b>${u ? `<i>${h(u)}</i>` : ""}</span>`).join("");
  }
  if (s.bid) { y.classList.add("bid"); y.innerHTML = `<b>Lock it in</b><span class="skteljari">${s.bid}</span>`; }
  else if (s.nr) { y.classList.add(x.format === "gettu" ? "visbending" : "numer"); y.innerHTML = x.format === "gettu" ? `<b>Clue ${s.nr}</b>` : `<b>${s.nr}</b>`; }
  // Taflan fyllist jafnóðum: hvert atriði fær sinn staf, frá S niður í F
  if (x.format === "tier" && x.sena) { const l = x.senur.slice(0, x.sena + 1).filter((q) => q.tier); y.classList.add("tier"); y.innerHTML = `<span class="sktafla">${[..."SABCF"].map((k) => `<span class="${s.tier === k ? "nu" : ""}"><b>${k}</b>${l.filter((q) => q.tier === k).map((q) => `<img src="${h(myndaslod(kyrrmynd(q.tierMynd)))}" alt="" ${q === s ? 'class="ny"' : ""}>`).join("")}</span>`).join("")}</span>${s.tier ? `<span class="skdomur t${s.tier}">${s.tier}</span>` : ""}`; }
  if (x.format === "aldur") { const q = x.senur.slice(0, x.sena + 1).findLast((z) => z.aldur !== undefined); if (q) { y.classList.add("aldur"); if (s.aldur !== undefined) y.classList.add("nytt"); y.innerHTML = `<small>AGE</small><b>${h(q.aldur)}</b>`; } }
  if (x.format === "gettu") { const komid = x.senur.slice(0, x.sena + 1).some((q) => q.svar); nafn.textContent = komid ? x.titill : "???"; if (!komid && !s.nr && !s.bid) { y.classList.add("spurn"); y.innerHTML = "<b>?</b>"; } }
}
// Ein mynd eða eitt myndbrot sem fyllir spjaldið. midjur segir hvað á að sjást af breiðri mynd, og hún rennur rétt til hliðar við það.
function myndaspan(mynd, nr, l, m) {
  const bro = erBrot(mynd), b = document.createElement("span"), i = bro ? myndbrot(mynd) : new Image(), flotur = m.closest(".skspj"); b.className = `skein ${nr % 2 ? "h" : "v"}`; b.dataset.m = mynd; b.style.setProperty("--l", l + "ms"); if (!bro) i.alt = ""; i.src = bro ? brotaslod(mynd) : myndaslod(mynd); b.append(i); if (bro) { b.classList.add("brot"); return b; }
  const laga = () => { const midja = midjur[mynd] ?? 50; if (midja < 0) return b.classList.add("teygd"); const hluti = Math.min(1, flotur.clientWidth / flotur.clientHeight / (i.naturalWidth / i.naturalHeight)), p = hluti > 0.98 ? 50 : Math.max(0, Math.min(100, ((midja / 100 - hluti / 2) / (1 - hluti)) * 100)), d = nr % 2 ? 7 : -7; b.style.setProperty("--a", Math.max(0, Math.min(100, p - d)) + "%"); b.style.setProperty("--b", Math.max(0, Math.min(100, p + d)) + "%"); }; i.complete && i.naturalWidth ? laga() : (i.onload = laga); return b;
}
// afram_: haldið áfram þar sem stoppað var, ekkert er teiknað upp á nýtt
function spilaSenu(afram_ = false) {
  clearTimeout(timi); const x = spjold[virkt], e = spjaldid(); if (!x?.senur || !e || stopp || document.hidden || leitopin()) return; x.sena ??= 0; afram_ &&= x.p?.[0] === x.sena && !!e.querySelector(".skmyndir").childElementCount; const p0 = afram_ ? x.p[1] : 0, s = x.senur[x.sena], ms = timi_(x, x.sena); x.buid = false;
  thaggad = false; e.classList.remove("stopp", "burt"); brotin(e, true); e.querySelector(".sklok").hidden = true; e.style.setProperty("--ms", ms + "ms");
  const m = e.querySelector(".skmyndir"), n = s.myndir?.length || 0; let mynd = -1; if (s.myndir && !n && !afram_) m.innerHTML = ""; // engin „myndir“: sú síðasta stendur áfram
  // Nokkrar myndir við hverja línu.
  // Sama mynd og síðast: hún rennur bara áfram, ekkert stökk. eftir_ er tíminn sem næstu senur nota af síðustu myndinni.
  const eftir_ = () => { let a = 0; for (let i = x.sena + 1; i < x.senur.length; i++) { const l = x.senur[i].myndir; if (l && l[0] !== s.myndir[n - 1]) break; a += timi_(x, i) / (l?.length || 1); if (l?.length > 1) break; } return a; };
  const synaMynd = (k) => {
    if (k === mynd || !n) return; mynd = k; const s0 = m.lastElementChild, l = ms / n + (k === n - 1 ? eftir_() : 0) + 400; if (s0?.dataset.m === s.myndir[k]) { if (s0.classList.contains("kyrr")) { s0.style.setProperty("--l", l + "ms"); s0.classList.remove("kyrr"); } return; }
    const b = myndaspan(s.myndir[k], x.sena * 2 + k, l, m); m.append(b); if (b.classList.contains("brot") && !rolegar()) b.firstChild.play().catch(() => {}); while (m.childElementCount > 2) m.firstChild.remove();
  }; if (!afram_) synaMynd(0);
  lina(e, x, p0); const tal = e.querySelector(".sktal"), bitar = s.fra ? [] : skjatexti(s); if (!bitar.length) tal.innerHTML = ""; if (!afram_) yfirlag(e, x, s); let biti = -1, ord = -1; synaHjarta(x); const ut_ = (x.utlit ??= utlit(x.lykill, x.format, x.efni || [], x.senur, x.folk));
  // Orðið sem er verið að lesa er gult, og ný mynd kemur um leið og nýr biti
  const skipti = myndaskipti(bitar, n);
  const fors = x.t && !erHljodlaust() ? +x.fors?.[x.sena] || 0 : 0, st = e.querySelector(".skstudio"); // hlátur eða andköf á undan orðunum: textinn bíður
  const synaOrd = (p) => {
    if (st) st.toggleAttribute("data-h", p < fors); if (fors) p = Math.max(0, (p - fors) / (1 - fors));
    if (n) synaMynd(skipti.findLastIndex((y) => y <= Math.max(0, p)));
    const tel = e.querySelector(".skteljari"); if (tel && s.bid) { const c = String(Math.max(1, Math.ceil((1 - p) * s.bid))); if (tel.textContent !== c) { tel.textContent = c; tel.style.animation = "none"; void tel.offsetWidth; tel.style.animation = ""; } }
    if (!bitar.length) return; let b = bitar.findLastIndex((y) => y.ord[0].fra <= p); if (b < 0) b = 0; const o = bitar[b].ord.findLastIndex((y) => y.fra <= p); if (b === biti && o === ord) return;
    if (b !== biti) { tal.className = `sktal l-${ut_.letur} s-${ut_.stadir[x.sena]} ${bitar[b].titill ? "titill" : ""}`; tal.innerHTML = `${!x.sena && x.format !== "spjall" ? `<span class="skkrokur">${h(x.krokur)}</span>` : ""}<span class="skbiti" style="--o:${Math.max(...bitar[b].ord.map((y) => y.o.length))}">${bitar[b].ord.map((y) => `<i>${h(y.o)}</i>`).join(" ")}</span>`; }
    biti = b; ord = o; tal.querySelectorAll(".skbiti i").forEach((y, k) => (y.className = k === o ? "nu" : k < o ? "a" : ""));
  }; synaOrd(p0);
  const afram = () => { if (spjold[virkt] !== x || stopp || !spjaldid()) return; x.komst = Math.max(x.komst || 0, x.sena + 1); if (x.sena + 1 < x.senur.length) { x.sena++; return spilaSenu(); } x.buid = true; lina(e, x, 1); e.querySelector(".sklok").hidden = false; takturAf(); { const flettaSjalf = () => { if (spjold[virkt] !== x || !x.buid) return; if (fingur || aferd) timi = setTimeout(flettaSjalf, 600); else fletta(1); }; timi = setTimeout(flettaSjalf, 1500); } };
  const sena = x.sena, sami = () => spjold[virkt] === x && x.sena === sena && !stopp && !x.buid;
  lesaSenu(x, p0).then((les) => {
    if (!sami()) return; synaHljodtakka(); if (les === null) return void setTimeout(() => sami() && spilari.paused && spilaSenu(true), 300); // hætt var við spilunina í miðju kafi: reynt aftur
    clearTimeout(timi); if (!erHljodlaust() && !bannad && lyst !== null && handrit[x.lykill]?.taktur !== false) takturA([...x.slug].reduce((a, c) => a + c.charCodeAt(0), 0)); const alls = timi_(x, sena), fra = performance.now() - p0 * alls;
    let sidast = performance.now(), dautt = 0; const vakta = () => { if (!sami()) return; const nu = performance.now(), adur = x.horft || 0; x.horft = adur + Math.min(300, nu - sidast) / 1000; sidast = nu; if (Math.floor(x.horft) !== Math.floor(adur) && x.horft > KROSS_SEK) skjotaInnKross(); const p = les ? (spilari.currentTime - x.t[sena]) / (x.t[sena + 1] - x.t[sena]) : (performance.now() - fra) / alls; if (aferd) return (timi = setTimeout(vakta, 50)); if (!les || !spilari.paused || spilari.ended) dautt = 0; else if ((dautt ||= nu) < nu - 500) return spilaSenu(true);
      /* síminn stöðvaði hljóðið (símtal, annað app): byrjað aftur */ x.p = [sena, Math.max(0, Math.min(0.99, p))]; synaOrd(p); lina(e, x, p); if (p >= 0.995 || (les && spilari.ended)) { if (sena + 1 >= x.senur.length) spilari.pause(); return afram(); } timi = setTimeout(vakta, 50); }; vakta();
  });
}
addEventListener("gb-hljod", () => { if (spjold[virkt]?.teg === "yt") return ytSkipun(erHljodlaust() ? "mute" : "unMute"); stodva(); if (rot?.isConnected && !stopp && !spjold[virkt]?.buid) spilaSenu(); synaHljodtakka(); });
document.addEventListener("visibilitychange", () => (document.hidden ? (stodva(), skraHorf(spjold[virkt])) : spjold[virkt]?.buid || spilaSenu(true))); addEventListener("hashchange", () => { if (location.hash !== "#skrun/horfa") { stodva(); skraHorf(spjold[virkt]); stika(false); } });
// Stikan efst í símanum verður svört eins og myndbandið, svo ekkert grænt standi út af
const stika = (a) => document.querySelector('meta[name="theme-color"]')?.setAttribute("content", a && innerWidth < 760 ? "#1d1a16" : "#12823f");

/* ---------- Haus: flokkar og dagurinn ---------- */
const dagur = () => { const r = runan(); return r ? (r.buid ? "Dagurinn er kominn" : `${r.idag} af ${MARK} svörum í dag`) : ""; };
const flokkar = () => [["", "Fyrir þig"], ["geymt", "Geymt"]];
export async function undirbuaSkrun() {
  await Promise.all([hladaYfirlit(), hlada()]); const a = eg?.uid || ""; if (eigandi !== a) { eigandi = a; geymt = lesa(lykill("geymt")); sed = new Set(lesa(lykill("sed"))); horft = lesa(lykill("horft")); if (Array.isArray(horft)) horft = {}; flokkur = ""; nyr(); }
  return a;
}
export async function skrunsida() {
  await undirbuaSkrun();
  return `<div id="skrun"><div class="skhaus"><button class="skloka" data-slod="skrun" aria-label="Loka, aftur í reitina"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 2l12 12M14 2 2 14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button><div class="skflokkar" role="group" aria-label="Hvað viltu sjá?">${flokkar().map(([i, n]) => `<button data-skfl="${h(i)}" aria-pressed="${i === flokkur}">${h(n)}</button>`).join("")}<button class="skleitb" data-sk="leit" aria-pressed="${flokkur === "leit"}" aria-label="Leita">${takn("leita")}<span>${flokkur === "leit" ? h(leitnafn) : "Leita"}</span></button></div>${mutatakki()}</div><div class="skdagur" role="status">${dagur()}</div><div class="skflaedi" tabindex="-1"></div><button class="skhljod" data-sk="hljod" hidden><span>${takn("rodd")}</span>Ýttu fyrir hljóð</button><div class="skorvar"><button data-sk="upp" aria-label="Fyrra spjald">${takn("upp")}</button><button data-sk="nidur" aria-label="Næsta spjald">${takn("nidur")}</button></div><div class="skleit" role="dialog" aria-modal="true" aria-label="Leita að myndbandi" hidden></div></div>`;
}
// Slóð með ?leit=orð opnar beint á myndböndunum sem finnast, í réttri röð. Aðeins í fyrsta sinn.
// ?m=lykill (úr Deila) byrjar á því myndbandi og svo heldur straumurinn áfram eins og venjulega.
let hlekkur = new URLSearchParams(location.search).get("leit") || "", deilt = new URLSearchParams(location.search).get("m") || "";
export const skrunhlekkur = () => !!(hlekkur || deilt);
/* Fyrir reitina: næstu n myndbönd eftir sömu vog og straumurinn, mynd og texti á reit, og að opna spilarann á einu þeirra */
export function veljaMyndbond(n, komin) { const l = [...komin]; for (let i = 0; i < n; i++) l.push(veljaNaesta(handrit, l, (vog ??= vogin()))); return l.slice(komin.length); }
export const fjoldiMyndbanda = () => Object.keys(handrit).length;
export function reitur(k) {
  const m = handrit[k], fela = m.format === "gettu", mynd = (!fela && m.mynd) || kyrrmynd(m.senur.flatMap((s) => s.myndir || []).find((y) => !erBrot(y)) || m.senur.find((s) => s.myndir?.length)?.myndir[0]); // í getraun er fyrsta myndin vísbending, ekki svarið
  return { fela, mynd, midja: Math.max(0, midjur[mynd] ?? 50), letur: utlit(k, m.format, m.efni || [], m.senur, m.folk).letur, krokur: fela ? m.krokur.replace(/^(Guess who).*/, "$1?") : m.krokur };
}
// Myndefnið sem reitur spilar sjálfur, í sömu röð og í myndbandinu. Getraun spilast ekki, þá sæist svarið.
export const reitaspil = (k) => (handrit[k].format === "gettu" ? [] : [...new Set(handrit[k].senur.flatMap((s) => s.myndir || []))].slice(0, 6).map((m) => ({ m, brot: erBrot(m), kyrr: kyrrmynd(m), midja: Math.max(0, midjur[m] ?? 50) })));
// Forskoðun: sama myndband og í spilaranum, eitt sér í spjaldi á meðan reit er haldið inni. Hún telst ekki sem áhorf.
export async function kikja(k, kassi) { skraHorf(spjold[virkt]); virkt = -1; flokkur = ""; nyr(); const min = lota, x = await myndband(k); if (min !== lota || !x || !kassi.isConnected) return null; spjold = [x]; kassi.innerHTML = spjald(x, 0); forsyna(x, kassi.firstElementChild); virkja(0); return x; }
export function haettaKikja() { stodva(); virkt = -1; nyr(); }
export const geymaKikk = (x) => { const a = !erHjarta(x); hjarta(x, a); skilabod(a ? "Geymt" : "Ekki lengur geymt"); }, erGeymdur = (x) => erHjarta(x), sendaKikk = (x) => senda(x);
export function opnaSkrun(k = "", flokk = "") { flokkur = flokk; nyr(); deilt = k; hljod("spil"); location.hash = "skrun/horfa"; }
export function tengjaReiti(e) { sjar?.disconnect(); virkt = -1; rot = e; stika(true); }
const hreinsaSlod = () => history.replaceState(history.state, "", location.pathname + location.hash);
// Kallað þegar síðan er komin á skjáinn. Sé komið til baka úr lesefni heldur straumurinn áfram þar sem frá var horfið.
export function raesaSkrun(sida) {
  rot = sida.querySelector("#skrun"); sjar?.disconnect(); if (!rot) return; const f = rot.querySelector(".skflaedi");
  sjar = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting && !aferd && !fingur) lenda(+x.target.dataset.nr); }), { root: f, threshold: 0.6 });
  hlustaAStrok(f); let haed = f.clientHeight; new ResizeObserver(() => { if (!f.isConnected || f.clientHeight === haed) return; haed = f.clientHeight; f.scrollTop = her * f.clientHeight; f.querySelectorAll(".skspj").forEach(maela); }).observe(f);
  stika(true); f.focus({ preventScroll: true }); const ord = hlekkur; hlekkur = ""; if (deilt) hreinsaSlod(); if (!ord) return teikna();
  saekjaSkra().then(() => { fannst = iRod(leita(skra, ord, []), (x) => x.rod); valin = []; leitord = ord; fannst.length ? horfa(fannst[0].k) : teikna(); }).catch(() => { skra = null; teikna(); });
}
async function teikna() {
  const f = rot.querySelector(".skflaedi"), min = lota; stodva(); virkt = -1; f.innerHTML = "";
  if (flokkur === "geymt" && !spjold.length) { for (const [slug, i] of [...geymt].reverse().slice(0, 100)) { try { const g = (await hladaStokk(slug)).slides[i]; if (min !== lota) return; const k = Object.keys(handrit).find((x) => { const [a, b] = kljufa(x); return a === slug && b === i; }); if (g && safnid(slug)) spjold.push(k ? await myndband(k) : { teg: "moli", slug, i, g }); } catch { /* safnið er ekki lengur til */ } } }
  if (flokkur === "geymt" && !spjold.length) { f.innerHTML = `<section class="skspj" style="--c:#0b7a4c">${GEISLAR}<div class="skmidja"><h2>Ekkert geymt enn</h2><p>Ýttu á Geyma á spjaldi sem þú vilt rifja upp seinna.</p><button class="takki" data-skfl="">Opna Explore</button></div></section>`; return; }
  const h0 = her; if (!spjold.length) f.innerHTML = '<section class="skspj skbid" style="--c:#12823f"></section>'; spjold.forEach(baeta); f.scrollTop = h0 * f.clientHeight; her = h0; fylla();
}
const fletta = (d) => { const nr = Math.max(0, Math.min(spjold.length - 1, her + d)); if (nr !== her) flettaA(nr); };
function flettaA(nr) { const f = flaedi(); stefna = nr; if (!aferd) { aferd = true; rot.classList.add("strokid"); } clearTimeout(stopptimi); stopptimi = setTimeout(kyrrdist, 400); f.scrollTo({ top: nr * f.clientHeight, behavior: rolegar() ? "auto" : "smooth" }); }

/* ---------- Leitin ---------- */
let leitrod = [], leitnafn = "", leitfjoldi = 0, leitord = "", valin = [], skra = null, fannst = [];
const saekjaSkra = async () => (skra ??= await Promise.all(Object.entries(handrit).map(async ([k, m]) => { const [slug, i] = kljufa(k), g = (await hladaStokk(slug)).slides[i]; return { k, rod: m.rod, nafn: m.titill || g?.title || "", leit: `${m.leit || ""} ${m.krokur}`, efni: [...(m.efni || []), SNID[m.format || "saga"]], format: m.format, krokur: m.krokur, mynd: m.mynd || (!m.titill && g?.image) || kyrrmynd(m.senur.flatMap((s) => s.myndir || []).find((y) => !erBrot(y)) || m.senur.find((s) => s.myndir?.length)?.myndir[0]), texti: m.senur.map((s) => s.texti).join(" ") }; })));
const leitopin = () => rot?.querySelector(".skleit")?.hidden === false;
async function opnaLeit() {
  const p = rot.querySelector(".skleit"); if (!p.hidden) return; stodva(); stopp = true; p.hidden = false; rot.querySelector(".skflaedi,.rtflaedi").inert = true;
  p.innerHTML = `<form class="skleitf" role="search" autocomplete="off"><label class="sr" for="skleit">Leita að einstaklingi eða efni</label>${takn("leita")}<input id="skleit" type="search" placeholder="Einstaklingur eða efni" enterkeyhint="search" autocapitalize="off" autocorrect="off" spellcheck="false" value="${h(leitord)}"><button type="button" class="skleitloka" data-sk="leitloka">Loka</button></form><div class="skleitskrun"><div class="skval">${EFNI.map(([n, l]) => `<div role="group" aria-label="${n}"><b>${n}</b>${l.map((e) => `<button data-sk="efni" data-e="${h(e)}" aria-pressed="${valin.includes(e)}">${h(e)}</button>`).join("")}</div>`).join("")}</div><p class="skfjoldi" role="status"></p><div class="sknet"></div></div>`;
  p.querySelector("input").addEventListener("input", (e) => { leitord = e.target.value; synaLeit(); }); if (matchMedia("(hover:hover)").matches) p.querySelector("input").focus();
  try { await saekjaSkra(); synaLeit(); } catch (e) { skra = null; console.error(e); p.querySelector(".skfjoldi").textContent = "Náði ekki í listann. Athugaðu netið og reyndu aftur."; }
}
function lokaLeit(afram = true) { const p = rot?.querySelector(".skleit"); if (!p || p.hidden) return; p.hidden = true; p.innerHTML = ""; rot.querySelector(".skflaedi,.rtflaedi").inert = false; stopp = false; if (afram) { rot.querySelector(".skleitb,.rtleit").focus(); if (spjold[virkt]?.senur && !spjold[virkt].buid) spilaSenu(true); } }
function synaLeit() {
  const p = rot?.querySelector(".skleit"); if (!p || p.hidden || !skra) return; fannst = iRod(leita(skra, leitord, valin), (x) => x.rod); const nafngreint = leitord.trim().length > 1;
  // Hnappur sem gæfi ekkert er daufur
  p.querySelectorAll("[data-sk=efni]").forEach((b) => { const a = valin.includes(b.dataset.e); b.setAttribute("aria-pressed", a); b.disabled = !a && !leita(skra, leitord, [...valin, b.dataset.e]).length; });
  p.querySelector(".skfjoldi").textContent = fannst.length ? (fannst.length === 1 ? "1 myndband" : `${fannst.length} myndbönd`) : "Ekkert fannst. Prófaðu annað orð eða færri hnappa.";
  // „Guess who“ segir ekki hver það er nema leitað hafi verið að nafninu
  p.querySelector(".sknet").innerHTML = fannst.map((x) => { const fela = x.format === "gettu" && !nafngreint; return `<button data-sk="horfa" data-k="${h(x.k)}">${fela ? '<i class="L">?</i>' : `<img src="${h(myndaslod(x.mynd))}" alt="" loading="lazy" decoding="async" style="object-position:${Math.max(0, midjur[x.mynd] ?? 50)}% 25%">`}<span><b>${fela ? h(x.krokur.replace(/^(Guess who).*/, "$1?")) : h(x.nafn.replace("Áhrifamestu bækurnar, topp 5: ", "Bækur: "))}</b><small>${h(fela ? "Fimm vísbendingar" : x.krokur)}</small></span></button>`; }).join("");
}
function horfa(k) {
  const l = fannst.map((x) => x.k), i = l.indexOf(k), eitt = fannst[i], ord = leitord.trim(), allt = !ord && !valin.length, einn = allt ? [k] : [...l.slice(i), ...l.slice(0, i)];
  leitnafn = [...valin, ...(ord ? [new Set(fannst.map((x) => x.nafn)).size === 1 ? eitt.nafn : ord] : [])].join(", ") || (eitt.format === "gettu" ? eitt.krokur.replace(/^(Guess who).*/, "$1?") : eitt.nafn); lokaLeit(false); flokkur = "leit"; nyr(); leitrod = einn; leitfjoldi = einn.length; hljod("spil"); if (!flaedi()) return void (location.hash = "skrun/horfa"); merkjaFlokk(); teikna();
}
const merkjaFlokk = () => rot.querySelectorAll(".skflokkar button").forEach((x) => { const leit = x.dataset.sk === "leit", a = leit ? flokkur === "leit" : x.dataset.skfl === flokkur; x.setAttribute("aria-pressed", a); if (leit) x.querySelector("span").textContent = a ? leitnafn : "Leita"; if (a) x.scrollIntoView({ block: "nearest", inline: "center" }); });

/* ---------- Smellir og lyklaborð ---------- */
let hogg = 0, hoggtimi = 0; // eitt högg bíður örstutta stund eftir því næsta, svo tvö högg stoppi ekki myndbandið
function hjarta(x, a) {
  const i = nrGlaeru(x), til = erHjarta(x); if (i === undefined || a === til) return; geymt = a ? [...geymt, [x.slug, i]] : geymt.filter(([s, n]) => s !== x.slug || n !== i); skrifa(lykill("geymt"), geymt); synaHjarta(x); if (!x.senur || !x.t) hljod(a ? "rett" : "spil");
}
function synaHjarta(x) { const b = rot?.querySelector(`[data-nr="${x.nr}"] [data-sk=geyma]`), a = erHjarta(x); if (!b) return; b.setAttribute("aria-pressed", a); b.lastChild.textContent = a ? "Geymt" : "Geyma"; }
function springa(e, ev) { const r = e.getBoundingClientRect(), s = document.createElement("span"); s.className = "skhjarta"; s.innerHTML = takn("geyma"); s.style.left = (ev?.clientX ? ev.clientX - r.left : r.width / 2) + "px"; s.style.top = (ev?.clientY ? ev.clientY - r.top : r.height / 2) + "px"; e.append(s); setTimeout(() => s.remove(), 800); }
// Hlekkurinn opnar þetta sama myndband, eða glærurnar ef þetta er lesefni
async function senda(x) {
  const sida = ROTIN || "https://steinim00.github.io/gettu-betur/", url = x.senur ? `${sida}?m=${encodeURIComponent(x.lykill)}#skrun` : `${sida}#glaerur/${x.slug}`, title = x.format === "gettu" ? x.krokur : x.titill || x.g?.title || safnid(x.slug).titill;
  try { if (navigator.share && !window.DEMO_PAKKI) return await navigator.share({ title, url }); await navigator.clipboard.writeText(url); skilabod("Hlekkurinn er afritaður"); } catch (v) { if (v.name !== "AbortError") skilabod("Náði ekki að afrita hlekkinn"); }
}
// Skilar true ef smellurinn átti við Skrunið
export function skrunsmellur(b, ev) {
  const d = b.dataset; if ("skfl" in d) { if (flokkur === d.skfl) return true; flokkur = d.skfl; nyr(); hljod("spil"); merkjaFlokk(); teikna(); return true; }
  if (!d.sk) return false; const e = b.closest(".skspj"), x = spjold[+e?.dataset.nr];
  if (d.sk === "upp") fletta(-1); if (d.sk === "nidur" || d.sk === "afram") fletta(1); if (d.sk === "reyna") { e.remove(); fylla(); }
  // Eitt högg stoppar eða heldur áfram, tvö eða fleiri í röð gefa hjarta og myndbandið spilast áfram án þess að hika
  // Fyrsta snertingin kveikir á hljóðinu
  if (d.sk === "stopp" && bannad && !erHljodlaust()) { opnaHljod(); stopp = false; spilaSenu(true); synaHljodtakka(); return true; }
  if (d.sk === "stopp") {
    const nu = performance.now(), tvo = nu - hogg < 300, skipta = () => { if (spjold[virkt] !== x) return; stopp = !stopp; stopp ? stodva() : spilaSenu(true); }; clearTimeout(hoggtimi); hogg = nu;
    if (tvo) { hjarta(x, true); springa(e, ev); } else if (ev?.detail) hoggtimi = setTimeout(skipta, 300); else skipta();
  }
  if (d.sk === "leit") opnaLeit(); if (d.sk === "leitloka") lokaLeit(); if (d.sk === "horfa") horfa(d.k);
  if (d.sk === "efni") { valin = valin.includes(d.e) ? valin.filter((e) => e !== d.e) : [...valin, d.e]; synaLeit(); }
  if (d.sk === "aftur") { x.sena = 0; stopp = false; spilaSenu(); }
  if (d.sk === "hljod") { opnaHljod(); stopp = false; spilaSenu(true); synaHljodtakka(); }
  if (d.sk === "kross") svaraKrossi(x, d.e);
  if (d.sk === "meira") { const o = e.classList.toggle("opid"); b.textContent = o ? "Lesa minna" : "Lesa meira"; if (!o) e.querySelector(".sktexti").scrollTop = 0; }
  if (d.sk === "geyma") hjarta(x, !erHjarta(x));
  if (d.sk === "senda") senda(x);
  if (d.sk === "lesa") { const i = nrGlaeru(x); opna = i === undefined ? null : { slug: x.slug, i }; hljod("spil"); location.hash = "glaerur/" + x.slug; }
  return true;
}
export const skrunsvar = (form) => { if (form.matches(".skleitf")) form.querySelector("input").blur(); };
export function skruntakki(e) {
  if (rot?.isConnected && leitopin()) { if (e.key === "Escape") lokaLeit(); return; } if (!rot?.isConnected || !flaedi() || e.target.matches("input,textarea")) return; const d = { ArrowDown: 1, PageDown: 1, j: 1, ArrowUp: -1, PageUp: -1, k: -1 }[e.key]; if (d) { e.preventDefault(); fletta(d); } if (e.key === " " && !e.target.closest("button,a") && spjold[virkt]?.senur) { e.preventDefault(); spjaldid().querySelector(".skvid").click(); }
}
// Lesefni úr Skruninu opnast á sömu glæru
export const takaSkrunglaeru = (slug) => { const o = opna; opna = null; return o?.slug === slug ? o.i : -1; };
