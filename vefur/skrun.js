// Skrun: endalaus straumur af lesefni og myndböndum úr glærunum, og spurning við og við. Eitt spjald fyllir skjáinn og strokið er upp í það næsta.
// Spurningarnar eru þær sömu og annars staðar og svörin telja eins (runan, tölurnar og upprifjunin). Hvað kemur næst ræðst í straumur.js.
// KVÓTI: spurning er ekki sótt fyrr en tvö spjöld eru í hana, og aðeins ein í einu.
import { eg, saekja, hladaYfirlit, hladaStokk, safnid, spurningar, umferd, svara, fjoldiSp, runan, falid, myndaslod, blanda } from "./gogn.js";
import { litur, grafik, hljod, erHljodlaust, mutatakki, skilabod } from "./leikur.js";
import { saekjaMynd, saekjaBrot, brotaslod, erBrot, kyrrmynd } from "./myndir.js";
import { geislar } from "./teikningar.js";
import { MARK } from "./runa.js";
import { takturA, takturAf, vekjaTakt } from "./taktur.js"; import { studio } from "./hladvarp.js";
import { tegund, erMoli, lengd, skjatexti, myndaskipti, merki, dreifa, iRod, leita, utlit, LETUR, EFNI, SNID, PASA } from "./straumur.js";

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
let geymt = [], sed = new Set(), eigandi = null;
const erGeymt = (x) => geymt.some(([s, i]) => s === x.slug && i === x.i);

/* ---------- Straumurinn ---------- */
let flokkur = "", spjold = [], her = 0, bidur = null, lota = 0, svorud = 0, rett = 0, rot = null, sjar = null, opna = null, notadar = new Set();
const nyr = () => { spjold = []; her = 0; svorud = rett = 0; bidur = null; lota++; notadar = new Set(); rod = []; };
// Byrjað er á einu safni og fáum myndböndum með eigin handriti, svo hægt sé að slípa þau áður en fleiri bætast við.
// data/skrun-handrit.json: { "safn/nr": { krokur, rodd, senur: [{ texti, myndir }] } }, data/skrun-hljod.json: { "safn/nr": { t } } (scripts/skrun/lesa.py)
let handrit = {}, hljodin = {}, midjur = {}, sotti = null; const FYRST = "50-ahrifamiklir-einstakliingar-i-sogunni/39-list-en";
const hlada = () => (sotti ??= Promise.all([saekja("data/skrun-handrit.json"), saekja("data/skrun-hljod.json").catch(() => ({})), saekja("data/skrun-myndir.json").catch(() => ({}))]).then(([a, b, c]) => { handrit = a; hljodin = b; midjur = c || {}; Object.values(LETUR).forEach((l) => document.fonts?.load(`800 40px "${l}"`).catch(() => {})); }).catch((e) => { sotti = null; throw e; }));
const lykillGlaeru = (slug, i) => `${slug}/${i}`, kljufa = (k) => { const n = k.lastIndexOf("/"); return [k.slice(0, n), parseInt(k.slice(n + 1), 10)]; }; // „39-en“ er sama glæra á ensku
async function myndband(k) {
  const [slug, i] = kljufa(k), m = handrit[k], g = (await hladaStokk(slug)).slides[i], t = hljodin[k]?.t; if (!g) return null;
  return { teg: "saga", slug, i, g, lykill: k, krokur: m.krokur, format: m.format || "saga", hinn: m.hinn, titill: m.titill || g.title, efni: m.efni, folk: m.folk, thattur: m.thattur, senur: m.senur, t: t?.length === m.senur.length + 1 ? t : null, fors: hljodin[k]?.f };
}
// Öll myndböndin í handahófskenndri röð áður en það sama kemur aftur, og aldrei sama sniðið tvisvar í röð. Í fyrsta sinn er FYRST fremst.
let rod = [];
function naestaMyndband() {
  if (!rod.length) {
    const sidasta = spjold.findLast((x) => x.lykill), fremst = !sidasta && handrit[FYRST] ? [FYRST] : [], snid = (k) => handrit[k].format || "saga", hin = blanda(Object.keys(handrit).filter((k) => !fremst.includes(k)));
    if (hin.length > 1 && hin[0] === sidasta?.lykill) hin.push(hin.shift());
    rod = [...fremst, ...iRod(dreifa(hin, snid, fremst.length ? snid(FYRST) : sidasta?.format), (k) => handrit[k].rod)];
  }
  return myndband(rod.shift());
}
// Lesefnið er um þá sem nýbúið er að sjá
async function moli() {
  const sidasti = spjold.findLastIndex((x) => x.teg === "moli"), ny = spjold.slice(sidasti + 1).filter((x) => x.lykill), [x] = blanda(ny); return x && erMoli(x.g) ? { teg: "moli", slug: x.slug, i: x.i, g: x.g } : null;
}
async function spurning() {
  const slug = spjold.findLast((x) => x.lykill)?.slug || kljufa(FYRST)[0]; if (!fjoldiSp(slug)) return null; const l = (await spurningar(slug)).filter((q) => !notadar.has(q.id)); if (!l.length) return null;
  const [q] = await umferd(l, 1); if (!q) return null; notadar.add(q.id); return { teg: "spurning", slug: q.slug, q };
}
async function naesta() {
  // Valið úr leitinni: aðeins það sem fannst, og svo spjald sem segir að þetta sé allt
  if (flokkur === "leit") return leitrod.length ? myndband(leitrod.shift()) : spjold.at(-1)?.teg === "lok" ? null : { teg: "lok" };
  const t = tegund(spjold.length); if (t === "pasa") return { teg: "pasa", svorud, rett };
  if (t === "spurning") { const s = await spurning().catch((e) => (console.error(e), null)); if (s) return s; }
  return (t === "moli" && (await moli())) || naestaMyndband();
}
// Alltaf tvö spjöld tilbúin fyrir neðan
async function fylla() {
  if (flokkur === "geymt" || bidur) return bidur; const min = lota;
  bidur = (async () => { while (min === lota && spjold.length < her + 3) { const x = await naesta(); if (min !== lota) return; if (!x) break; spjold.push(x); if (x.senur) [...new Set(x.senur.flatMap((s) => s.myndir || []))].slice(0, 12).forEach((m) => { saekjaMynd(kyrrmynd(m)); if (erBrot(m)) saekjaBrot(m); }); else if (x.g?.image) saekjaMynd(x.g.image); if (x.q) saekjaMynd(x.q.mynd || x.q.myndEftir); baeta(x, spjold.length - 1); } })();
  try { await bidur; rot?.querySelector(".skvilla")?.remove(); } catch (e) { console.error(e); if (min === lota) villa(); } finally { if (min === lota) bidur = null; }
}
function villa() { const f = rot?.querySelector(".skflaedi"); if (!f) return; f.querySelector(".skvilla")?.remove(); f.insertAdjacentHTML("beforeend", '<section class="skspj skvilla" style="--c:#4a5560"><div class="skmidja"><h2>Náði ekki í meira</h2><p>Athugaðu netið og reyndu aftur.</p><button class="takki" data-sk="reyna">Reyna aftur</button></div></section>'); }

/* ---------- Spjöldin ---------- */
const nrGlaeru = (x) => x.i;
const erHjarta = (x) => erGeymt({ slug: x.slug, i: nrGlaeru(x) });
const hlid = (x) => `<div class="skhlid">${x.senur ? `<button class="skavatar" data-sk="lesa">${grafik(safnid(x.slug))}<span>Lesefni</span></button>` : ""}${nrGlaeru(x) === undefined ? "" : `<button data-sk="geyma" aria-pressed="${erHjarta(x)}">${takn("geyma")}<span>${erHjarta(x) ? "Geymt" : "Geyma"}</span></button>`}${!x.senur && safnid(x.slug)?.fjoldi ? `<button data-sk="lesa">${takn("lesa")}<span>Lesefni</span></button>` : ""}${x.teg !== "spurning" && fjoldiSp(x.slug) ? `<button data-spila="${h(x.slug)}">${takn("spyrja")}<span>Spurningar</span></button>` : ""}${x.senur ? `<button data-sk="senda">${takn("senda")}<span>Senda</span></button>` : ""}</div>`;
const myndin = (x, alt) => (x.g.image ? `<img src="${h(myndaslod(x.g.image))}" alt="${h(alt)}" decoding="async">` : grafik(safnid(x.slug)).replace('class="graf"', 'class="graf valid"'));
const texti = (x) => { const b = (x.g.body || "").trim(); return b ? `<div class="sktexti"><p>${h(b)}</p></div><button class="skmeira" data-sk="meira" hidden>Lesa meira</button>` : ""; };
const spjallheiti = (x) => (x.efni.includes("Goðafræði") ? (x.efni.includes("Súrt og sykurlaust") ? "Leikið spjall úr þjóðsögu" : "Leikið spjall úr goðsögu") : x.efni.includes("Dýr") ? "Leikið spjall, sannar staðreyndir" : "Leikið spjall, sönn saga");
const merkimidi = (x) => `<span class="skmidi">${h(safnid(x.slug)?.titill || "Hraðapakki")}</span>`;
function innihald(x) {
  if (x.teg === "pasa") return `<div class="skmidja"><h2>${PASA} spjöld búin</h2><p>${x.svorud ? `Þú fékkst ${x.rett} af ${x.svorud} rétt á leiðinni.` : "Prófaðu að svara spurningunum á leiðinni, þær telja í rununa."}</p><button class="takki" data-spila="hradapakki">Taka Hraðapakka</button><button class="lina-takki" data-sk="afram">Halda áfram að skruna</button>${falid("skrun") ? '<button class="textatakki" data-aftur="skrun">Setja Skrun aftur á forsíðuna</button>' : ""}</div>`;
  if (x.teg === "lok") return `<div class="skmidja"><h2>Þetta var allt</h2><p>${h(leitnafn)}: ${leitfjoldi === 1 ? "eitt myndband" : `${leitfjoldi} myndbönd`}.</p><button class="takki" data-sk="leit">Leita að öðru</button><button class="lina-takki" data-skfl="">Halda áfram að skruna</button></div>`;
  if (x.teg === "spurning") {
    const { q, d } = x, m = myndaslod(q.mynd || (d && q.myndEftir)); return `<div class="skmynd">${m ? `<img src="${h(m)}" alt="${q.mynd ? "Mynd með spurningunni" : ""}">` : grafik(safnid(x.slug))}</div>${hlid(x)}<div class="skblad skspurn">${merkimidi(x)}<h2>${h(q.texti)}</h2>${d ? `<div class="sksvar ${d.rett ? "rett" : ""}" role="status"><span>${d.rett ? "Rétt!" : d.pass ? "Rétt svar er" : "Rangt. Rétt svar er"}</span><b class="L">${h(d.svar)}</b></div>` : `<form autocomplete="off"><label class="sr" for="sk${x.nr}">Svarið þitt</label><input id="sk${x.nr}" placeholder="Svarið þitt" enterkeyhint="send" autocapitalize="off"><button class="takki">Svara</button></form><button class="skmeira" data-sk="pass">Veit ekki, sýna svarið</button>`}</div>`;
  }
  if (x.senur) return `<button class="skvid" data-sk="stopp" aria-label="Stöðva eða halda áfram"><span class="skmyndir"></span><span class="skskuggi"></span>${x.format === "hlad" ? `<span class="skstudio">${studio(x.folk, h(x.thattur))}</span><span class="skkort"></span>` : ""}<span class="skstikur">${x.senur.map(() => "<i><b></b></i>").join("")}</span><span class="skspjall"></span><span class="skyfir"></span><span class="sktal"></span><span class="skum"><b>${x.format === "gettu" ? "???" : h(x.titill)}</b><span>${x.format === "spjall" ? spjallheiti(x) : h(safnid(x.slug).titill)} ${h(x.efni.slice(0, x.format === "spjall" ? 1 : 2).map((e) => "#" + e.toLowerCase().replace(/[ .]/g, "")).join(" "))}</span></span><span class="skspila">${takn("spila")}</span></button>${hlid(x)}<div class="sklok" hidden><button class="takki" data-sk="aftur">Horfa aftur</button><button class="lina-takki" data-sk="lesa">Lesa allt</button><button class="sknaest" data-sk="nidur">Næsta kemur</button></div>`;
  return `<div class="skmynd">${myndin(x, x.g.title)}</div>${hlid(x)}<div class="skblad">${merkimidi(x)}<h2>${h(x.g.title)}</h2>${texti(x)}</div>`;
}
const spjald = (x, nr) => { x.nr = nr; return `<section class="skspj sk-${x.teg} ${x.format ? `f-${x.format}` : ""}" data-nr="${nr}" style="--c:${x.slug ? litur(safnid(x.slug) || { slug: x.slug, flokkur: "" }) : "#1d1a16"}">${GEISLAR}<div class="skinni">${innihald(x)}</div></section>`; };
// „Lesa meira“ sést aðeins ef textinn kemst ekki fyrir
const maela = (e) => { const t = e?.querySelector(".sktexti"), m = t?.nextElementSibling; if (m && !e.classList.contains("opid")) m.hidden = t.scrollHeight <= t.clientHeight + 4; };
function baeta(x, nr) { const f = rot?.querySelector(".skflaedi"); if (!f) return; f.querySelector(".skbid")?.remove(); f.insertAdjacentHTML("beforeend", spjald(x, nr)); const e = f.lastElementChild; sjar.observe(e); maela(e); }
const endurteikna = (x) => { const e = rot?.querySelector(`[data-nr="${x.nr}"]`); if (e) { e.querySelector(".skinni").innerHTML = innihald(x); maela(e); } };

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
const synaHljodtakka = () => { const b = rot?.querySelector(".skhljod"); if (b) b.hidden = !bannad || erHljodlaust() || !spjold[virkt]?.t; };
// Skilar true ef upplesturinn ræður ferðinni, annars er tíminn talinn eins og áður
async function lesaSenu(x) {
  if (!x.t || erHljodlaust()) return false; if (bannad) return null; const fra = x.t[x.sena]; try {
    if (lyst !== x.lykill) { lyst = x.lykill; spilari.src = `${ROTIN}hljod/${x.lykill.replace("/", "-")}.mp3?v=${hljodin[x.lykill]?.h || ""}`; }
    if (Math.abs(spilari.currentTime - fra) > 0.35) spilari.currentTime = fra; if (spilari.paused) await spilari.play(); reynt = ""; return true;
  } catch (v) {
    if (v.name === "NotAllowedError") { bannad = true; return null; } if (v.name === "AbortError") return null; lyst = "";
    if (reynt !== x.lykill) { reynt = x.lykill; await new Promise((r) => setTimeout(r, 400)); return spjold[virkt] === x && x.t[x.sena] === fra ? lesaSenu(x) : null; } return false; // skráin náðist ekki: ein tilraun enn áður en myndbandið heldur áfram hljóðlaust
  }
}
const spjaldid = () => rot?.isConnected && rot.querySelector(`[data-nr="${virkt}"]`);
const rolegar = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
// Hljóðlaust myndbrot sem spilast í hring. Kyrrmyndin sést á meðan það hleðst, og áfram ef síminn vill ekki spila það.
function myndbrot(s) { const v = document.createElement("video"); v.muted = v.loop = v.playsInline = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.preload = "auto"; v.poster = myndaslod(kyrrmynd(s)); v.disablePictureInPicture = true; v.setAttribute("aria-hidden", "true"); return v; }
const brotin = (e, spila) => e?.querySelectorAll(".skein video").forEach((v) => (spila && !rolegar() ? v.play().catch(() => {}) : v.pause()));
function stodva() { clearTimeout(timi); timi = 0; spilari.pause(); takturAf(); if (spjaldid()) { spjaldid().classList.add("stopp"); brotin(spjaldid(), false); } }
function virkja(nr) {
  if (nr === virkt) return; stodva(); virkt = nr; stopp = false; const x = spjold[nr], e = spjaldid(); if (!x || !e) return;
  if (x.senur) { if (x.buid) { x.sena = 0; x.buid = false; } spilaSenu(); }
  synaHljodtakka();
}
const timi_ = (x, n) => (x.t && !erHljodlaust() ? Math.max(400, (x.t[n + 1] - x.t[n]) * 1000) : lengd(x.senur[n]));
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
function spilaSenu(afram_ = false) {
  clearTimeout(timi); const x = spjold[virkt], e = spjaldid(); if (!x?.senur || !e || stopp || document.hidden || leitopin()) return; x.sena ??= 0; const s = x.senur[x.sena], ms = timi_(x, x.sena); x.buid = false;
  e.classList.remove("stopp"); brotin(e, true); e.querySelector(".sklok").hidden = true; e.style.setProperty("--ms", ms + "ms");
  const m = e.querySelector(".skmyndir"), n = s.myndir?.length || 0; let mynd = -1; if (s.myndir && !n) m.innerHTML = ""; // engin „myndir“: sú síðasta stendur áfram
  // Nokkrar myndir við hverja línu.
  // Sama mynd og síðast: hún rennur bara áfram, ekkert stökk. eftir_ er tíminn sem næstu senur nota af síðustu myndinni.
  const eftir_ = () => { let a = 0; for (let i = x.sena + 1; i < x.senur.length; i++) { const l = x.senur[i].myndir; if (l && l[0] !== s.myndir[n - 1]) break; a += timi_(x, i) / (l?.length || 1); if (l?.length > 1) break; } return a; };
  const synaMynd = (k) => {
    if (k === mynd || !n) return; mynd = k; if (m.lastElementChild?.dataset.m === s.myndir[k]) return; const mynd_ = s.myndir[k], bro = erBrot(mynd_), slod = bro ? brotaslod(mynd_) : myndaslod(mynd_), b = document.createElement("span"), i = bro ? myndbrot(mynd_) : new Image(), nr = x.sena * 2 + k; b.className = `skein ${nr % 2 ? "h" : "v"}`; b.dataset.m = s.myndir[k]; b.style.setProperty("--l", ms / n + (k === n - 1 ? eftir_() : 0) + 400 + "ms"); if (!bro) i.alt = ""; i.src = slod;
    // Myndin fyllir skjáinn. midjur segir hvað á að sjást af breiðri mynd, og hún rennur rétt til hliðar við það.
    if (bro) { b.classList.add("brot"); b.append(i); m.append(b); if (!rolegar()) i.play().catch(() => {}); while (m.childElementCount > 2) m.firstChild.remove(); return; }
    const laga = () => { const midja = midjur[s.myndir[k]] ?? 50; if (midja < 0) return b.classList.add("teygd"); const hluti = Math.min(1, m.clientWidth / m.clientHeight / (i.naturalWidth / i.naturalHeight)), p = hluti > 0.98 ? 50 : Math.max(0, Math.min(100, ((midja / 100 - hluti / 2) / (1 - hluti)) * 100)), d = nr % 2 ? 7 : -7; b.style.setProperty("--a", Math.max(0, Math.min(100, p - d)) + "%"); b.style.setProperty("--b", Math.max(0, Math.min(100, p + d)) + "%"); }; i.complete && i.naturalWidth ? laga() : (i.onload = laga);
    b.append(i); m.append(b); while (m.childElementCount > 2) m.firstChild.remove();
  }; synaMynd(0);
  e.querySelectorAll(".skstikur i").forEach((b, i) => (b.className = i < x.sena ? "a" : i === x.sena ? "n" : "")); const tal = e.querySelector(".sktal"), bitar = s.fra ? [] : skjatexti(s); if (!bitar.length) tal.innerHTML = ""; yfirlag(e, x, s); let biti = -1, ord = -1; synaHjarta(x); const ut_ = (x.utlit ??= utlit(x.lykill, x.format, x.efni || [], x.senur, x.folk));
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
  }; synaOrd(0);
  const afram = () => { if (spjold[virkt] !== x || stopp || !spjaldid()) return; if (x.sena + 1 < x.senur.length) { x.sena++; return spilaSenu(); } x.buid = true; e.querySelectorAll(".skstikur i").forEach((b) => (b.className = "a")); e.querySelector(".sklok").hidden = false; takturAf(); if (!matchMedia("(prefers-reduced-motion: reduce)").matches) timi = setTimeout(() => spjold[virkt] === x && x.buid && fletta(1), 2500); };
  const sena = x.sena, sami = () => spjold[virkt] === x && x.sena === sena && !stopp && !x.buid;
  lesaSenu(x).then((les) => {
    if (!sami()) return; synaHljodtakka(); if (les === null) return bannad && spjaldid().classList.add("stopp"); // bíður eftir fyrstu snertingu
    clearTimeout(timi); if (!erHljodlaust() && !bannad && lyst !== null && handrit[x.lykill]?.taktur !== false) takturA([...x.slug].reduce((a, c) => a + c.charCodeAt(0), 0)); const fra = performance.now(), alls = timi_(x, sena);
    const vakta = () => { if (!sami()) return; const p = les ? (spilari.currentTime - x.t[sena]) / (x.t[sena + 1] - x.t[sena]) : (performance.now() - fra) / alls; synaOrd(p); if (p >= 0.995 || (les && spilari.ended)) { if (sena + 1 >= x.senur.length) spilari.pause(); return afram(); } timi = setTimeout(vakta, 50); }; vakta();
  });
}
addEventListener("gb-hljod", () => { stodva(); if (rot?.isConnected && !stopp && !spjold[virkt]?.buid) spilaSenu(); synaHljodtakka(); });
document.addEventListener("visibilitychange", () => (document.hidden ? stodva() : spjold[virkt]?.buid || spilaSenu())); addEventListener("hashchange", () => { if (location.hash !== "#skrun") { stodva(); stika(false); } });
// Stikan efst í símanum verður svört eins og myndbandið, svo ekkert grænt standi út af
const stika = (a) => document.querySelector('meta[name="theme-color"]')?.setAttribute("content", a && innerWidth < 760 ? "#1d1a16" : "#12823f");

/* ---------- Haus: flokkar og dagurinn ---------- */
const dagur = () => { const r = runan(); return r ? (r.buid ? "Dagurinn er kominn" : `${r.idag} af ${MARK} svörum í dag`) : ""; };
const flokkar = () => [["", "Fyrir þig"], ["geymt", "Geymt"]];
export async function skrunsida() {
  await Promise.all([hladaYfirlit(), hlada()]); const a = eg?.uid || ""; if (eigandi !== a) { eigandi = a; geymt = lesa(lykill("geymt")); sed = new Set(lesa(lykill("sed"))); flokkur = ""; nyr(); }
  return `<div id="skrun"><div class="skhaus"><button class="skloka" data-slod="heim" aria-label="Loka, á forsíðu"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 2l12 12M14 2 2 14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button><div class="skflokkar" role="group" aria-label="Hvað viltu sjá?">${flokkar().map(([i, n]) => `<button data-skfl="${h(i)}" aria-pressed="${i === flokkur}">${h(n)}</button>`).join("")}<button class="skleitb" data-sk="leit" aria-pressed="${flokkur === "leit"}" aria-label="Leita">${takn("leita")}<span>${flokkur === "leit" ? h(leitnafn) : "Leita"}</span></button></div>${mutatakki()}</div><div class="skdagur" role="status">${dagur()}</div><div class="skflaedi" tabindex="-1"></div><button class="skhljod" data-sk="hljod" hidden><span>${takn("spila")}</span>Ýttu til að horfa</button><div class="skorvar"><button data-sk="upp" aria-label="Fyrra spjald">${takn("upp")}</button><button data-sk="nidur" aria-label="Næsta spjald">${takn("nidur")}</button></div><div class="skleit" role="dialog" aria-modal="true" aria-label="Leita að myndbandi" hidden></div></div>`;
}
// Slóð með ?leit=orð opnar beint á myndböndunum sem finnast, í réttri röð. Aðeins í fyrsta sinn.
let hlekkur = new URLSearchParams(location.search).get("leit") || "";
// Kallað þegar síðan er komin á skjáinn. Sé komið til baka úr lesefni heldur straumurinn áfram þar sem frá var horfið.
export function raesaSkrun(sida) {
  rot = sida.querySelector("#skrun"); sjar?.disconnect(); if (!rot) return; const f = rot.querySelector(".skflaedi");
  sjar = new IntersectionObserver((l) => l.forEach((x) => { if (!x.isIntersecting) return; const nr = +x.target.dataset.nr; if (Number.isNaN(nr)) return; if (nr !== her) x.target.classList.contains("sk-spurning") || document.activeElement?.closest?.("#skrun form") && document.activeElement.blur(); her = nr; virkja(nr); const s = spjold[nr]; if (s?.i !== undefined && !sed.has(lykillGlaeru(s.slug, s.i))) { sed.add(lykillGlaeru(s.slug, s.i)); skrifa(lykill("sed"), [...sed].slice(-3000)); } fylla(); }), { root: f, threshold: 0.6 });
  new ResizeObserver(() => { if (!f.isConnected) return; f.scrollTop = her * f.clientHeight; f.querySelectorAll(".skspj").forEach(maela); }).observe(f);
  stika(true); f.focus({ preventScroll: true }); const ord = hlekkur; hlekkur = ""; if (!ord) return teikna();
  saekjaSkra().then(() => { fannst = iRod(leita(skra, ord, []), (x) => x.rod); valin = []; leitord = ord; fannst.length ? horfa(fannst[0].k) : teikna(); }).catch(() => { skra = null; teikna(); });
}
async function teikna() {
  const f = rot.querySelector(".skflaedi"), min = lota; stodva(); virkt = -1; f.innerHTML = "";
  if (flokkur === "geymt" && !spjold.length) { for (const [slug, i] of [...geymt].reverse().slice(0, 100)) { try { const g = (await hladaStokk(slug)).slides[i]; if (min !== lota) return; const k = Object.keys(handrit).find((x) => { const [a, b] = kljufa(x); return a === slug && b === i; }); if (g && safnid(slug)) spjold.push(k ? await myndband(k) : { teg: "moli", slug, i, g }); } catch { /* safnið er ekki lengur til */ } } }
  if (flokkur === "geymt" && !spjold.length) { f.innerHTML = `<section class="skspj" style="--c:#0b7a4c">${GEISLAR}<div class="skmidja"><h2>Ekkert geymt enn</h2><p>Ýttu á Geyma á spjaldi sem þú vilt rifja upp seinna.</p><button class="takki" data-skfl="">Byrja að skruna</button></div></section>`; return; }
  const h0 = her; if (!spjold.length) f.innerHTML = '<section class="skspj skbid" style="--c:#12823f"></section>'; spjold.forEach(baeta); f.scrollTop = h0 * f.clientHeight; her = h0; fylla();
}
const fletta = (d) => { const f = rot.querySelector(".skflaedi"); f.scrollTo({ top: (her + d) * f.clientHeight, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };

/* ---------- Leitin ---------- */
let leitrod = [], leitnafn = "", leitfjoldi = 0, leitord = "", valin = [], skra = null, fannst = [];
const saekjaSkra = async () => (skra ??= await Promise.all(Object.entries(handrit).map(async ([k, m]) => { const [slug, i] = kljufa(k), g = (await hladaStokk(slug)).slides[i]; return { k, rod: m.rod, nafn: m.titill || g?.title || "", leit: `${m.leit || ""} ${m.krokur}`, efni: [...(m.efni || []), SNID[m.format || "saga"]], format: m.format, krokur: m.krokur, mynd: m.mynd || (!m.titill && g?.image) || kyrrmynd(m.senur.flatMap((s) => s.myndir || []).find((y) => !erBrot(y)) || m.senur.find((s) => s.myndir?.length)?.myndir[0]), texti: m.senur.map((s) => s.texti).join(" ") }; })));
const leitopin = () => rot?.querySelector(".skleit")?.hidden === false;
async function opnaLeit() {
  const p = rot.querySelector(".skleit"); if (!p.hidden) return; stodva(); stopp = true; p.hidden = false; rot.querySelector(".skflaedi").inert = true;
  p.innerHTML = `<form class="skleitf" role="search" autocomplete="off"><label class="sr" for="skleit">Leita að einstaklingi eða efni</label>${takn("leita")}<input id="skleit" type="search" placeholder="Einstaklingur eða efni" enterkeyhint="search" autocapitalize="off" autocorrect="off" spellcheck="false" value="${h(leitord)}"><button type="button" class="skleitloka" data-sk="leitloka">Loka</button></form><div class="skleitskrun"><div class="skval">${EFNI.map(([n, l]) => `<div role="group" aria-label="${n}"><b>${n}</b>${l.map((e) => `<button data-sk="efni" data-e="${h(e)}" aria-pressed="${valin.includes(e)}">${h(e)}</button>`).join("")}</div>`).join("")}</div><p class="skfjoldi" role="status"></p><div class="sknet"></div></div>`;
  p.querySelector("input").addEventListener("input", (e) => { leitord = e.target.value; synaLeit(); }); if (matchMedia("(hover:hover)").matches) p.querySelector("input").focus();
  try { await saekjaSkra(); synaLeit(); } catch (e) { skra = null; console.error(e); p.querySelector(".skfjoldi").textContent = "Náði ekki í listann. Athugaðu netið og reyndu aftur."; }
}
function lokaLeit(afram = true) { const p = rot?.querySelector(".skleit"); if (!p || p.hidden) return; p.hidden = true; p.innerHTML = ""; rot.querySelector(".skflaedi").inert = false; stopp = false; if (afram) { rot.querySelector(".skleitb").focus(); if (spjold[virkt]?.senur && !spjold[virkt].buid) spilaSenu(); } }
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
  leitnafn = [...valin, ...(ord ? [new Set(fannst.map((x) => x.nafn)).size === 1 ? eitt.nafn : ord] : [])].join(", ") || (eitt.format === "gettu" ? eitt.krokur.replace(/^(Guess who).*/, "$1?") : eitt.nafn); lokaLeit(false); flokkur = "leit"; nyr(); leitrod = einn; leitfjoldi = einn.length; merkjaFlokk(); hljod("spil"); teikna();
}
const merkjaFlokk = () => rot.querySelectorAll(".skflokkar button").forEach((x) => { const leit = x.dataset.sk === "leit", a = leit ? flokkur === "leit" : x.dataset.skfl === flokkur; x.setAttribute("aria-pressed", a); if (leit) x.querySelector("span").textContent = a ? leitnafn : "Leita"; if (a) x.scrollIntoView({ block: "nearest", inline: "center" }); });

/* ---------- Smellir og lyklaborð ---------- */
let hogg = 0;
function hjarta(x, a) {
  const i = nrGlaeru(x), til = erHjarta(x); if (i === undefined || a === til) return; geymt = a ? [...geymt, [x.slug, i]] : geymt.filter(([s, n]) => s !== x.slug || n !== i); skrifa(lykill("geymt"), geymt); synaHjarta(x); if (!x.senur || !x.t) hljod(a ? "rett" : "spil");
}
function synaHjarta(x) { const b = rot?.querySelector(`[data-nr="${x.nr}"] [data-sk=geyma]`), a = erHjarta(x); if (!b) return; b.setAttribute("aria-pressed", a); b.lastChild.textContent = a ? "Geymt" : "Geyma"; }
function springa(e, ev) { const r = e.getBoundingClientRect(), s = document.createElement("span"); s.className = "skhjarta"; s.innerHTML = takn("geyma"); s.style.left = (ev?.clientX ? ev.clientX - r.left : r.width / 2) + "px"; s.style.top = (ev?.clientY ? ev.clientY - r.top : r.height / 2) + "px"; e.append(s); setTimeout(() => s.remove(), 800); }
async function senda(x) {
  const url = `${ROTIN || "https://steinim00.github.io/gettu-betur/"}#glaerur/${x.slug}`, title = x.g?.title || safnid(x.slug).titill;
  try { if (navigator.share && !window.DEMO_PAKKI) return await navigator.share({ title, url }); await navigator.clipboard.writeText(url); skilabod("Hlekkurinn er afritaður"); } catch (v) { if (v.name !== "AbortError") skilabod("Náði ekki að afrita hlekkinn"); }
}
async function svaraSpjaldi(x, hratt) {
  if (x.d || x.bid) return; x.bid = true; const e = rot.querySelector(`[data-nr="${x.nr}"]`); e.querySelectorAll("button,input").forEach((b) => (b.disabled = true));
  try { const d = await svara(x.q, hratt); if (!d) throw new Error("tómt"); x.d = { ...d, pass: hratt === null }; svorud++; if (d.rett) rett++; hljod(d.rett ? "rett" : "rangt"); endurteikna(x); const t = rot?.querySelector(".skdagur"); if (t) t.textContent = dagur(); }
  catch (v) { console.error(v); e.querySelectorAll("button,input").forEach((b) => (b.disabled = false)); skilabod("Náði ekki að vista svarið. Athugaðu netið og reyndu aftur."); } finally { x.bid = false; }
}
// Skilar true ef smellurinn átti við Skrunið
export function skrunsmellur(b, ev) {
  const d = b.dataset; if ("skfl" in d) { if (flokkur === d.skfl) return true; flokkur = d.skfl; nyr(); hljod("spil"); merkjaFlokk(); teikna(); return true; }
  if (!d.sk) return false; const e = b.closest(".skspj"), x = spjold[+e?.dataset.nr];
  if (d.sk === "upp") fletta(-1); if (d.sk === "nidur" || d.sk === "afram") fletta(1); if (d.sk === "reyna") { e.remove(); fylla(); }
  // Eitt högg stoppar eða heldur áfram, tvö í röð gefa hjarta (og myndbandið heldur áfram)
  if (d.sk === "stopp") { const nu = performance.now(), tvo = nu - hogg < 320; hogg = tvo ? 0 : nu; stopp = !stopp; stopp ? stodva() : spilaSenu(true); if (tvo) { hjarta(x, true); springa(e, ev); } }
  if (d.sk === "leit") opnaLeit(); if (d.sk === "leitloka") lokaLeit(); if (d.sk === "horfa") horfa(d.k);
  if (d.sk === "efni") { valin = valin.includes(d.e) ? valin.filter((e) => e !== d.e) : [...valin, d.e]; synaLeit(); }
  if (d.sk === "aftur") { x.sena = 0; stopp = false; spilaSenu(); }
  if (d.sk === "hljod") { opnaHljod(); stopp = false; spilaSenu(); }
  if (d.sk === "pass") svaraSpjaldi(x, null);
  if (d.sk === "meira") { const o = e.classList.toggle("opid"); b.textContent = o ? "Lesa minna" : "Lesa meira"; if (!o) e.querySelector(".sktexti").scrollTop = 0; }
  if (d.sk === "geyma") hjarta(x, !erHjarta(x));
  if (d.sk === "senda") senda(x);
  if (d.sk === "lesa") { const i = nrGlaeru(x); opna = i === undefined ? null : { slug: x.slug, i }; hljod("spil"); location.hash = "glaerur/" + x.slug; }
  return true;
}
export const skrunsvar = (form) => { if (form.matches(".skleitf")) return form.querySelector("input").blur(); const x = spjold[+form.closest(".skspj").dataset.nr], s = form.querySelector("input").value; if (s.trim()) svaraSpjaldi(x, s); };
export function skruntakki(e) {
  if (rot?.isConnected && leitopin()) { if (e.key === "Escape") lokaLeit(); return; } if (!rot?.isConnected || e.target.matches("input,textarea")) return; const d = { ArrowDown: 1, PageDown: 1, j: 1, ArrowUp: -1, PageUp: -1, k: -1 }[e.key]; if (d) { e.preventDefault(); fletta(d); } if (e.key === " " && !e.target.closest("button,a") && spjold[virkt]?.senur) { e.preventDefault(); spjaldid().querySelector(".skvid").click(); }
}
// Lesefni úr Skruninu opnast á sömu glæru
export const takaSkrunglaeru = (slug) => { const o = opna; opna = null; return o?.slug === slug ? o.i : -1; };
