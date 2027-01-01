// Flipinn Tilkynning á stjórnborðinu: hverjir fá, hvað stendur, hvað opnast, og hvað kom út úr því sem var sent.
// {nafn} í textanum verður að nafni hvers og eins. KVÓTI: sagan er eitt skjal, lesið einu sinni í hverri heimsókn, og hver sending er eitt skrif.
import { alvoru, nemendur, nemandi, maLeiki, maSkugga, stada, vista } from "./gogn.js";
import { hljod, skilabod, nemaruna } from "./leikur.js";
import { senda, timasett, synaHer, hvadVantar, tilbuid } from "./app.js";
import { FYRSTA, SNID, sjalfvirktSafn, faerOutfit } from "./hnipp.js";
import { iLidinu, nemlitur } from "./nemspil.js";
import { tillogur, iReit, urReit, gildur, upplesinn } from "./timasetning.js";
import { runulina, reiknaRunu } from "./runa.js";
import { svorun, bidtimi, tilHverra, medNafni } from "./tilksaga.js";

const h = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const LEID = "https://github.com/Steinim00/gettu-betur/blob/main/scripts/tilkynningar/LESTU-MIG.md";
const skapmynd = (s) => (window.DEMO_PAKKI ? window.DEMO_PAKKI.myndir.ikon || "" : new URL(`ikon/skap-${s}.png`, import.meta.url).href);
const OPNAST = [["", "Forsíðan"], ["skrun/horfa", "Random reel á fyp"], ["skrun", "Explore"], ["leikir/skuggabaldur", "Skuggabaldur"], ["leikir/milljon", "Viltu vinna milljón?"], ["leikir/timalina", "Timeline"], ["verkefni", "Verkefni"], ["glaerur", "Glærur"], ["ahugavert", "Áhugavert"]];
const til = { hverjir: null, ...FYRSTA, slod: "", lykill: "fyrsta", viss: false, t: 0, runa: true }; let snid = 0, saga = null, sent = false, bidur = null, gomul = false, eldri = false, sjalf = null, utg = 0, kveiki = false;
const GEYMT = "gb-tilk-til", geyma = () => { try { localStorage.setItem(GEYMT, JSON.stringify(til.hverjir)); } catch { /* skiptir ekki máli */ } };
// Fyrst sama val og síðast. Í allra fyrsta sinn Júlía og Hekla.
function hverjir() { if (!til.hverjir) { try { til.hverjir = JSON.parse(localStorage.getItem(GEYMT)); } catch { /* sjálfgefið */ } if (!til.hverjir?.length) til.hverjir = nemendur().filter((n) => ["Júlía", "Hekla"].includes(n.nafn)).map((n) => n.id); } return (til.hverjir = til.hverjir.filter(nemandi)); }
const rodud = () => { const l = nemendur(); return [...l.filter((n) => iLidinu(n.nafn)), ...l.filter((n) => !iLidinu(n.nafn))]; };
const valdir = () => { const v = new Set(hverjir()); return rodud().filter((n) => v.has(n.id)); }, faer = (n) => !!n.taeki?.length;
const daeminafn = () => valdir()[0]?.nafn || "Júlía";
export function setjaTilkynningu(o) { Object.assign(til, { slod: "", viss: false, t: 0, ...o }); sent = false; }

// Runulínan er reiknuð fyrir hvern og einn og bætist aftan við textann. Tímasettar reikna hana sjálfar þegar þær fara.
const medRunu = (texti, n) => [texti, til.runa && n ? runulina(n.dagar, til.t || undefined) : ""].filter(Boolean).join("\n");
const runustada = () => valdir().map((n) => { const r = reiknaRunu(n.dagar); return `${h(n.nafn)}: ${!r.lengd ? "engin runa" : r.buid ? "búin(n) í dag" : `vantar ${Math.max(0, 10 - r.idag)}`}`; }).join(", ") + (til.t ? (eldri ? ". Uppfærðu skriftuna svo þetta fylgi tímasettum" : "") : "");
const runuval = () => `<button data-runuval="1" aria-pressed="${til.runa}">${til.runa ? "✓ " : ""}Sýna hvað vantar í rununa</button>`;

/* ---------- Skjárinn ---------- */
const spil = ([t, x, s], i) => `<button data-hugm="${i}" aria-pressed="${til.lykill === lykillinn(i)}"><img src="${skapmynd(s)}" alt=""><b>${h(medNafni(t, daeminafn()))}</b><span>${h(medNafni(x, daeminafn()))}</span></button>`;
const lykillinn = (i) => `${SNID[snid][0]}/${i}`;
function forskodun() { const n = daeminafn(); return `<img src="${skapmynd(til.skap)}" alt=""><div><small>GB <i>núna</i></small><b>${h(medNafni(til.titill, n)) || "Fyrirsögn"}</b><span>${h(medRunu(medNafni(til.texti, n), valdir()[0]))}</span></div>`; }
function stadan() {
  const v = valdir(), an = v.filter((n) => !faer(n)), leik = til.slod.startsWith("leikir") ? v.filter((n) => !maLeiki(n.id) || (til.slod === "leikir/skuggabaldur" && !maSkugga(n.id))) : [], nofn = (l) => h(l.map((n) => n.nafn).join(" og "));
  if (til.t && !gildur(til.t)) return "Veldu tíma sem er fram undan";
  return [an.length && tilbuid && til.t ? `${nofn(an)} ${an.length > 1 ? "eru ekki skráð" : "er óskráð"} og fær hana aðeins ef kveikt er á tilkynningum í GB á símanum fyrir þann tíma` : an.length && tilbuid ? `${nofn(an)} ${an.length > 1 ? "þurfa" : "þarf"} að opna GB af heimaskjánum einu sinni svo síminn skráist` : "", leik.length ? `${nofn(leik)} sjá ekki leikinn og lenda á forsíðunni` : ""].filter(Boolean).join(". ");
}
function takkar() {
  if (til.t) { // þá má líka velja þá sem eru óskráðir, þeir gætu skráð sig í millitíðinni
    const v = valdir(), hv = tilHverra(v.map((n) => n.nafn)) || `${v.length} nemendur`, get = tilbuid && alvoru, ma = get && v.length && gildur(til.t) && !sent && !gomul;
    return `<button class="takki" data-senda="1" ${ma ? "" : "disabled"}>${!get ? "Sendingar ekki tengdar" : gomul ? "Vantar uppfærslu" : !v.length ? "Veldu hver á að fá" : sent ? "Tímasett" : til.viss ? `Já, ${h(upplesinn(til.t))}` : `Tímasetja á ${h(hv)}`}</button><button class="lina-takki" data-senda="mer">Senda mér</button>`;
  }
  const v = valdir().filter(faer), hv = tilHverra(v.map((n) => n.nafn)) || `${v.length} nemendur`, get = tilbuid && alvoru;
  return `<button class="takki" data-senda="1" ${get && v.length && !sent ? "" : "disabled"}>${!get ? "Sendingar ekki tengdar" : !valdir().length ? "Veldu hver á að fá" : !v.length ? "Enginn getur fengið enn" : sent ? "Sent" : til.viss ? `Já, senda á ${h(hv)}` : `Senda á ${h(hv)}`}</button><button class="lina-takki" data-senda="mer">Senda mér</button>`;
}
export const tilkynningasida = () => {
  const v = new Set(hverjir()); queueMicrotask(saekjaSogu); queueMicrotask(saekjaBid);
  return `<div class="tk"><section><h2>Til hverra?</h2><div class="tkhver" role="group" aria-label="Til hverra">${rodud().map((n) => `<button data-til="${h(n.id)}" aria-pressed="${v.has(n.id)}" style="--c:${nemlitur(n.nafn)}"><i class="L" aria-hidden="true">${h([...n.nafn][0])}</i>${nemaruna(n)}<b>${h(n.nafn)}</b>${tilbuid ? `<small>${faer(n) ? "Tilbúin(n)" : "Óskráð"}</small>` : ""}</button>`).join("")}</div></section>
  <section class="tkskil"><h2>Svona lítur hún út</h2><div class="tilk tkfor" id="tkfor">${forskodun()}</div><div class="flisar" id="tkruna">${runuval()}</div><p class="smaletur" id="tkrunust">${til.runa ? runustada() : ""}</p></section>
  <section class="tktil"><h2>Tilbúnir textar</h2><div class="flisar" role="group" aria-label="Flokkur texta">${SNID.map(([n], i) => `<button data-snid="${i}" aria-pressed="${i === snid}">${h(n)}</button>`).join("")}</div><div class="tksnid" id="tksnid">${SNID[snid][1].map(spil).join("")}</div>
</section>
  <section class="tkbod"><h2>Breyta textanum</h2><label for="tiltitill">Fyrirsögn</label><input id="tiltitill" maxlength="60" value="${h(til.titill)}" autocomplete="off"><label for="tiltexti">Texti</label><textarea id="tiltexti" rows="3" maxlength="180">${h(til.texti)}</textarea><p class="smaletur">{nafn} verður að nafni hvers og eins.</p>
  <h2>Hvað opnast?</h2><div class="flisar" role="group" aria-label="Hvað opnast">${OPNAST.map(([i, n]) => `<button data-tilslod="${i}" aria-pressed="${til.slod === i}">${n}</button>`).join("")}</div></section>
  <section class="tkhven"><h2>Hvenær?</h2><div id="tkhven">${hvenaerval()}</div></section>
  <section class="tksent"><h2>Sjálfvirkt</h2><div id="tksjalf">${sjalfvirktval()}</div></section>
  <section class="tksent" id="tkbidur" ${bidur?.length || gomul ? "" : "hidden"}>${bidlistinn()}</section>
  <section class="tksent"><h2>Sent áður</h2><div id="tksaga">${sagan()}</div></section>
  <div class="tkbarinn"><p id="tkstada" role="status">${tilbuid ? stadan() : `Það á eftir að <a href="${LEID}" target="_blank" rel="noopener">tengja sendingarnar</a>.`}</p><div id="tktakkar">${takkar()}</div></div></div>`;
};
/* ---------- Sjálfvirkt: skriftan sendir 1 til 3 á dag eftir virkni (Code.gs) ---------- */
function sjalfvirktval() {
  if (!alvoru || !tilbuid) return ""; if (gomul || (utg && utg < 3)) return `<p><a href="${LEID}" target="_blank" rel="noopener">Uppfærðu skriptuna</a></p>`;
  if (!utg) return "<p>Sæki …</p>";
  const v = valdir(), nofn = (l) => h(tilHverra(l.map((n) => n.nafn)) || `${l.length} nemendur`), dis = kveiki ? "disabled" : "";
  if (!sjalf) return `<p>1–3 á dag eftir virkni</p><button class="takki" data-sjalf="a" ${dis || (v.length ? "" : "disabled")}>${v.length ? `Kveikja fyrir ${nofn(v)}` : "Veldu hver á að fá"}</button>`;
  const inni = sjalf.til.map(nemandi).filter(Boolean), breytt = v.length && v.map((n) => n.id).sort().join() !== [...sjalf.til].sort().join();
  return `<p>Kveikt fyrir ${nofn(inni)}</p>${breytt ? `<button class="takki" data-sjalf="a" ${dis}>Breyta í ${nofn(v)}</button>` : ""}<button class="lina-takki" data-sjalf="af" ${dis}>Slökkva</button>`;
}
const synaSjalf = (rot = document) => { const e = rot.querySelector("#tksjalf"); if (e) e.innerHTML = sjalfvirktval(); };
async function sjalfvirkt(a, rot) {
  const l = valdir().map((n) => ({ id: n.id, nafn: n.nafn, lid: iLidinu(n.nafn), outfit: faerOutfit(n.nafn), leikir: maLeiki(n.id) }));
  kveiki = true; synaSjalf(rot);
  try { sjalf = (await timasett("sjalfvirkt", a ? { a: true, til: l, textar: sjalfvirktSafn() } : { a: false })).sjalfvirkt; hljod("rett"); skilabod(a ? "Kveikt á sjálfvirkum tilkynningum" : "Slökkt á sjálfvirkum tilkynningum"); } catch (v) { console.error(v); skilabod(`Það tókst ekki. ${v.message}`); }
  kveiki = false; synaSjalf(rot);
}
/* ---------- Tímasetning ---------- */
const hvenaerval = () => `<div class="flisar" role="group" aria-label="Hvenær">${[["Núna", 0], ...tillogur()].map(([n, t]) => `<button data-tilt="${t}" aria-pressed="${til.t === t}">${n}</button>`).join("")}</div><label for="tiltimi">Eða veldu tíma</label><input type="datetime-local" id="tiltimi" min="${iReit(Date.now())}" value="${til.t ? iReit(til.t) : ""}">`;
// Hvað stendur í þeim sem bíða og hvað hver á eftir, reiknað fyrir daginn sem hún fer. Talan er reiknuð aftur við sendingu.
const biddulina = (x, n) => { const e = nemandi(n.id); if (!x.runa || !e) return ""; return runulina(e.dagar, x.t) || (reiknaRunu(e.dagar, x.t).buid ? "búin(n) í dag" : "engin runa"); };
const bidlistinn = () => gomul ? `<h2>Bíða sendingar</h2><p>Það á eftir að <a href="${LEID}" target="_blank" rel="noopener">uppfæra skriptuna</a> svo hægt sé að tímasetja.</p>` : `<h2>Bíða sendingar</h2><ul>${(bidur || []).map((x) => `<li><img src="${skapmynd(x.skap || "gladur")}" alt=""><div><b>${h(medNafni(x.titill, x.til[0].nafn))}</b><small>Fer ${h(upplesinn(x.t))}</small><small>${h(medNafni(x.texti, x.til[0].nafn))}</small><p>${x.til.map((n) => `<span>${h(n.nafn)}${nemandi(n.id) && !faer(nemandi(n.id)) ? ": óskráð" : ""}</span>`).join("")}</p>${x.til.map((n) => [n, biddulina(x, n)]).filter(([, l]) => l).map(([n, l]) => `<small>${h(n.nafn)}: ${h(l)}</small>`).join("")}<button class="lina-takki" data-haetta="${h(x.id)}">Hætta við</button></div></li>`).join("")}</ul>`;
function synaBid(rot = document) { const e = rot.querySelector("#tkbidur"); if (e) { e.innerHTML = bidlistinn(); e.hidden = !bidur?.length && !gomul; } }
let saekiBid = false;
async function saekjaBid() {
  if (!alvoru || !tilbuid || saekiBid) return; saekiBid = true;
  try { const s = await timasett("bidlisti"); bidur = s.bidur; gomul = false; utg = s.utgafa || 1; sjalf = s.sjalfvirkt || null; eldri = !(utg >= 2); } catch (v) { gomul = v.message === "Ekkert tæki valið"; if (!gomul) console.error(v); } finally { saekiBid = false; } // eldri útgáfa skriftunnar þekkir ekki bidlisti og svarar þessu
  synaBid(); synaSjalf(); const e = document.getElementById("tktakkar"); if (e && !til.viss) e.innerHTML = takkar(); const r = document.getElementById("tkrunust"); if (r) r.innerHTML = til.runa ? runustada() : "";
}
async function haettaVid(b, rot) {
  b.disabled = true; try { bidur = (await timasett("haetta", { id: b.dataset.haetta })).bidur; skilabod("Hætt við. Hún verður ekki send."); } catch (v) { console.error(v); if (v.bidur) bidur = v.bidur; skilabod(`Náði ekki að hætta við. ${v.message}`); } synaBid(rot);
}
async function timasetjaNemendum(b, rot) {
  if (!gildur(til.t)) { til.viss = false; uppfaera(rot); return skilabod("Veldu tíma sem er fram undan"); }
  const l = valdir(), t = til.t; b.disabled = true; b.textContent = "Tímaset …"; til.viss = false;
  try { bidur = (await timasett("timasetja", { id: "t" + Date.now().toString(36), t, titill: til.titill, texti: til.texti, slod: til.slod, skap: til.skap, lykill: til.lykill, runa: til.runa, til: l.map((n) => ({ id: n.id, nafn: n.nafn })) })).bidur; sent = true; hljod("rett"); synaBid(rot); skilabod(`Fer á ${tilHverra(l.map((n) => n.nafn)) || `${l.length} nemendur`} ${upplesinn(t)}`); } catch (v) { console.error(v); skilabod(`Náði ekki að tímasetja. ${v.message}`); }
  uppfaera(rot);
}

const uppfaera = (rot) => { const s = (id, t) => { const e = rot.querySelector(id); if (e) e.innerHTML = t; }; s("#tkfor", forskodun()); s("#tkruna", runuval()); s("#tkrunust", til.runa ? runustada() : ""); if (tilbuid) s("#tkstada", stadan()); s("#tktakkar", takkar()); s("#tksjalf", sjalfvirktval()); rot.querySelectorAll("[data-tilslod]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.tilslod === til.slod)); rot.querySelectorAll("[data-hugm]").forEach((x) => x.setAttribute("aria-pressed", til.lykill === lykillinn(+x.dataset.hugm))); };

// Nemandi getur skráð símann á meðan flipinn er opinn: merkin og sendihnappurinn uppfærast þá strax. Enginn aukalestur.
export function synaTaeki(rot = document) {
  let breytt = false;
  rot.querySelectorAll(".tkhver [data-til]").forEach((b) => { const n = nemandi(b.dataset.til), e = b.querySelector("small"), t = n && (faer(n) ? "Tilbúin(n)" : "Óskráð"); if (e && t && e.textContent !== t) { e.textContent = t; breytt = true; } });
  if (!breytt || til.viss) return; const s = rot.querySelector("#tkstada"), k = rot.querySelector("#tktakkar"); if (s) s.innerHTML = stadan(); if (k) k.innerHTML = takkar();
}

/* ---------- Það sem var sent ---------- */
const DAGAR = ["sun", "mán", "þri", "mið", "fim", "fös", "lau"], hvenaer = (t) => { const d = new Date(t), i = new Date(); return `${d.toDateString() === i.toDateString() ? "Í dag" : `${DAGAR[d.getDay()]} ${d.getDate()}.${d.getMonth() + 1}.`} kl. ${d.toTimeString().slice(0, 5)}`; };
function sagan() {
  if (!alvoru) return "<p>Hér sést hver opnaði hverja tilkynningu og hve fljótt.</p>"; if (!saga) return "<p>Sæki …</p>";
  const l = Object.entries(saga).sort((a, b) => b[1].t - a[1].t).slice(0, 20); if (!l.length) return "<p>Ekkert enn</p>";
  return `<ul>${l.map(([id, s]) => `<li><img src="${skapmynd(s.skap || "gladur")}" alt=""><div><b>${h(s.titill)}</b><small>${hvenaer(s.t)}</small><p>${(s.ekki || []).map((u) => (nemandi(u) ? `<span>${h(nemandi(u).nafn)}: náðist ekki</span>` : "")).join("")}${(s.til || []).map((u) => { const n = nemandi(u); if (!n) return ""; const r = svorun(id, s, n); return `<span class="${r.hvad}">${h(n.nafn)}: ${r.hvad === "opnadi" ? `opnaði ${bidtimi(r.eftir)}` : r.hvad === "inn" ? `kom sjálf(ur) inn ${bidtimi(r.eftir)}` : "ekki enn"}</span>`; }).join("")}</p></div></li>`).join("")}</ul>`;
}
let saeki = null; export const gleymaSogu = () => { saga = saeki = null; };
function saekjaSogu() { if (!alvoru || saga) return; saeki ||= alvoru.tilkynningasaga().then((s) => { saga = { ...s, ...saga }; synaSogu(); }, (e) => { console.error(e); saeki = null; const x = document.getElementById("tksaga"); if (x) x.innerHTML = "<p>Náði ekki í söguna. Opnaðu flipann aftur.</p>"; }); }
export const synaSogu = (rot = document) => { const e = rot.querySelector("#tksaga"), t = sagan(); if (e && e.dataset.t !== t) { e.dataset.t = t; e.innerHTML = t; } };

/* ---------- Smellir og innsláttur ---------- */
export function tilkinntak(e, rot) { if (e.id === "tiltimi") { til.t = urReit(e.value); til.viss = sent = false; rot.querySelectorAll("[data-tilt]").forEach((x) => x.setAttribute("aria-pressed", +x.dataset.tilt === til.t)); return uppfaera(rot); } const k = { tiltitill: "titill", tiltexti: "texti" }[e.id]; if (!k) return; til[k] = e.value; til.lykill = "eigin"; til.viss = sent = false; uppfaera(rot); }
export function tilksmellur(b, rot) {
  const d = b.dataset;
  if (d.til) { til.hverjir = hverjir().includes(d.til) ? til.hverjir.filter((x) => x !== d.til) : [...til.hverjir, d.til]; geyma(); til.viss = sent = false; b.setAttribute("aria-pressed", til.hverjir.includes(d.til)); hljod("spil"); uppfaera(rot); rot.querySelector("#tksnid").innerHTML = SNID[snid][1].map(spil).join(""); return true; }
  if (d.snid) { snid = +d.snid; hljod("spil"); rot.querySelectorAll("[data-snid]").forEach((x) => x.setAttribute("aria-pressed", x === b)); const e = rot.querySelector("#tksnid"); e.innerHTML = SNID[snid][1].map(spil).join(""); e.scrollLeft = 0; return true; }
  if (d.hugm) { const [titill, texti, skap, slod = ""] = SNID[snid][1][+d.hugm]; Object.assign(til, { titill, texti, skap, slod, lykill: lykillinn(+d.hugm), viss: false }); sent = false; rot.querySelector("#tiltitill").value = titill; rot.querySelector("#tiltexti").value = texti; hljod("spil"); uppfaera(rot); const f = rot.querySelector("#tkfor"); if (!matchMedia("(prefers-reduced-motion:reduce)").matches) f.animate([{ transform: "translateY(-18px) scale(.95)" }, { transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,1.6,.4,1)" }); return true; }
  if (d.tilslod !== undefined) { til.slod = d.tilslod; til.viss = sent = false; hljod("spil"); uppfaera(rot); return true; }
  if (d.tilt !== undefined) { til.t = +d.tilt; til.viss = sent = false; hljod("spil"); rot.querySelector("#tkhven").innerHTML = hvenaerval(); uppfaera(rot); return true; }
  if (d.runuval) { til.runa = !til.runa; til.viss = sent = false; hljod("spil"); uppfaera(rot); return true; }
  if (d.haetta) { haettaVid(b, rot); return true; }
  if (d.sjalf) { sjalfvirkt(d.sjalf === "a", rot); return true; }
  if (d.senda) { (d.senda === "mer" ? sendaMer() : sendaNemendum(b, rot)); return true; }
  return false;
}
async function sendaMer() { // á öll tæki þjálfarans séu sendingar tengdar og tækin skráð, annars beint í þetta tæki
  if (!til.texti.trim()) return skilabod("Skrifaðu skilaboð fyrst"); const x = { titill: medNafni(til.titill, "Steini"), texti: medRunu(medNafni(til.texti, "Steini"), valdir()[0]), slod: til.slod, skap: til.skap };
  if (tilbuid && alvoru?.minTaeki.length) try { const s = await senda({ taeki: alvoru.minTaeki, ...x }); return skilabod(s.sent === 1 ? "Sent í tækið þitt" : `Sent í ${s.sent} tæki hjá þér`); } catch (v) { console.error(v); }
  skilabod((await synaHer(x.titill, x.texti, x.slod, x.skap)) ? "Sent. Tilkynningin er komin í þetta tæki." : hvadVantar());
}
async function sendaNemendum(b, rot) {
  if (!til.texti.trim()) return skilabod("Skrifaðu skilaboð fyrst"); if (!til.viss) { til.viss = true; return uppfaera(rot); }
  if (til.t) return timasetjaNemendum(b, rot);
  const l = valdir().filter(faer), t = Date.now(), id = "t" + t.toString(36), x = { titill: til.titill, texti: til.texti, slod: til.slod, skap: til.skap }; b.disabled = true; b.textContent = "Sendi …"; til.viss = false;
  const r = await Promise.allSettled(l.map((n) => senda({ taeki: n.taeki, ...x, titill: medNafni(x.titill, n.nafn), texti: medRunu(medNafni(x.texti, n.nafn), n), id }))), ok = l.filter((_, i) => r[i].status === "fulfilled"), ekki = l.filter((n) => !ok.includes(n));
  r.forEach((y) => y.reason && console.error(y.reason));
  if (ok.length) {
    const s = { t, ...x, lykill: til.lykill, runa: til.runa, til: ok.map((n) => n.id) }; saga = { ...saga, [id]: s }; sent = true; ok.forEach((n) => stada.ytt.includes(n.id) || stada.ytt.push(n.id)); vista(); hljod("rett"); synaSogu(rot);
    try { await (await import("./thjalfari.js")).skraTilkynningu(id, s); } catch (e) { console.error(e); uppfaera(rot); return skilabod("Sent, en náði ekki að skrá sendinguna í söguna"); }
  }
  skilabod(ekki.length ? `Náði ekki að senda á ${tilHverra(ekki.map((n) => n.nafn)) || ekki.length}. ${r.find((y) => y.reason).reason.message}` : `Sent á ${tilHverra(ok.map((n) => n.nafn)) || ok.length}`); uppfaera(rot);
}
