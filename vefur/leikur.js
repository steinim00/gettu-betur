// Leikurinn sjálfur: hönd með spilum á fjöðrum, og spurningar. Forsíðan hreyfist, en engar hreyfingar eru á meðan spurningum er svarað.
import { LIST, ros, geislar } from "./teikningar.js";
import { FLOKKAR, flokksmynd } from "./flokkateikningar.js";
import { SAFNAMYNDIR, SOFN } from "./safnateikningar.js";
import { EINSTAKAR } from "./einstakar.js";
import { saekjaMynd } from "./myndir.js";
import { uppsett, saekjaApp } from "./app.js";
import { serSkrun, stada, ferill, sem, alvoru, eg, opin, takaAf, hondFyrir, nemandi, tengja, hladaYfirlit, safnid, spurningar, fjoldiSp, umferd, blanda, svara, tolurnar, uppbodFast, uppbodSaeti, runan, framvindaISafni, fjoldiNyrra, profspil, myndaslod } from "./gogn.js";
import { stillaSidur } from "./sidur.js";
import { synaHlid } from "./innskraning.js";
import { geymaRunu } from "./opnun.js";
import { MARK, AFANGAR, reiknaRunu } from "./runa.js";
import { appid } from "./ferill.js";

const $ = (id) => document.getElementById(id), app = $("app"), hond = $("hond"), blad = $("blad");
export const rolegt = matchMedia("(prefers-reduced-motion: reduce)");
const hrein = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/* ---------- Hljóð (aðeins eftir smell) ---------- */
let hl;
const tonn = (f, t, d, k, g = "triangle") => { const o = hl.createOscillator(), v = hl.createGain(); o.type = g; o.frequency.setValueAtTime(f, t); v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(k, t + 0.012); v.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(v).connect(hl.destination); o.start(t); o.stop(t + d + 0.02); };
// Hljóð af eða á. Geymt sér í vafranum svo það haldist þó demóið sé núllstillt.
let hljodlaust = false; try { hljodlaust = localStorage.getItem("gb-hljod") === "af"; } catch { /* þá er hljóðið á */ }
export const erHljodlaust = () => hljodlaust;
export const mutatakki = () => `<button class="muta" data-muta="1" aria-pressed="${hljodlaust}" aria-label="Slökkva á hljóði" title="${hljodlaust ? "Kveikja á hljóði" : "Slökkva á hljóði"}"><svg viewBox="0 0 28 24" aria-hidden="true"><path d="M2 8h5l7-6v20l-7-6H2z" fill="currentColor"/><path class="bylgjur" d="M18 8a6 6 0 0 1 0 8M21.500 4.500a11 11 0 0 1 0 15"/><path class="kross" d="M18 8.500l7 7M25 8.500l-7 7"/></svg></button>`;
export function vixlaHljodi() {
  hljodlaust = !hljodlaust; try { localStorage.setItem("gb-hljod", hljodlaust ? "af" : "a"); } catch { /* gildir þá bara núna */ }
  document.querySelectorAll("[data-muta]").forEach((b) => { b.setAttribute("aria-pressed", hljodlaust); b.title = hljodlaust ? "Kveikja á hljóði" : "Slökkva á hljóði"; }); hljod("rett"); dispatchEvent(new Event("gb-hljod")); // Skrunið þagnar eða byrjar að lesa
}
export const hljod = (teg) => { if (hljodlaust) return; try { hl = hl || new (window.AudioContext || window.webkitAudioContext)(); const t = hl.currentTime;
  if (teg === "rett") [523, 659, 784, 1047].forEach((f, i) => tonn(f, t + i * 0.075, 0.3, 0.12)); else if (teg === "nytt") [392, 587, 784, 1175].forEach((f, i) => tonn(f, t + i * 0.055, 0.24, 0.07)); else if (teg === "rangt") [196, 147].forEach((f, i) => tonn(f, t + i * 0.14, 0.24, 0.12, "square"));
  else { const b = hl.createBuffer(1, hl.sampleRate * 0.06, hl.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / x.length, 3); const s = hl.createBufferSource(), f = hl.createBiquadFilter(), g = hl.createGain(); s.buffer = b; f.type = "bandpass"; f.frequency.value = 2400; g.gain.value = 0.25; s.connect(f).connect(g).connect(hl.destination); s.start(); }
} catch (e) { /* án hljóðs */ } };


/* ---------- Útlit spilanna ---------- */
document.body.insertAdjacentHTML("beforeend", `<svg class="sr" aria-hidden="true"><defs><clipPath id="inni"><rect x="9" y="9" width="182" height="268" rx="16"/></clipPath><clipPath id="grafn"><path d="M-30-60h260v274H-30z"/></clipPath><clipPath id="hnottur"><circle cx="100" cy="96" r="64"/></clipPath><clipPath id="gluggi"><rect x="-10" y="30" width="220" height="188" rx="20"/></clipPath></defs></svg>`);
$("geislar").innerHTML = geislar(0, 0, 140, 22, "#0f7437");
document.documentElement.style.setProperty("--geisli", `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice"><path d="M0 0h1000v1000H0z" fill="#12823f"/>${geislar(500, 300, 1400, 22, "#107a3b")}</svg>`)}")`);
const TEIKNING = { ...SOFN, hradapakki: "hradi", app: "app", skrun: "skrun", uppbod: "uppbod", eldfjoll: "eld", "borgir-a-nordurlondum": "nor", "fraeg-skip": "ski", "fraegar-bryr": "bry", "fraegir-bilar": "bil", "forsetar-bandarikjanna": "bna", "forsaetisradherrar-bretlands": "bre", "20-oldin-i-myndum": "old", "20-old-i-mali-og-myndum-9-aratugurinn": "old", "islandssaga-20-old": "old", ...Object.fromEntries(Object.keys(EINSTAKAR).map((x) => [x, x])) };
const MYNDIR = { ...LIST, ...FLOKKAR, ...SAFNAMYNDIR, ...EINSTAKAR };
const FLOKKALITIR = { "Raunvísindi og Náttúrufræði": "#0b7a4c", "Landafræði": "#2350d8", "Saga": "#c62b24", "Menning": "#7a2f9e", "Íþróttir": "#c4500a", "Ýmislegt": "#d22f6c", "Hver er": "#0a7280", "Annað": "#4a5560", "Verkefni": "#8a3b12", "Próf": "#c62b24" };
const EIGIN = { uppbod: "#7d1339", skrun: "#d22f6c", hradapakki: "#1d1a16", app: "#0a7280", "fraeg-skip": "#c62b24", "fraegar-bryr": "#7a2f9e", "fraegir-bilar": "#e5407f" };
export const litur = (s) => EIGIN[s.slug] || FLOKKALITIR[s.flokkur.split("/")[0]] || "#4a5560";
const ramminn = `<rect y="6" width="200" height="286" rx="24" fill="#1d1a16"/><rect width="200" height="286" rx="24" fill="#fff"/>`;
// Nafnið fer í tvær línur ef það er langt, og minnkar aðeins ef það dugar ekki
function nafnlinur(t) {
  if (t.length <= 12) return [t]; const o = t.split(" "); let best = [t], b = t.length;
  for (let i = 1; i < o.length; i++) { const x = [o.slice(0, i).join(" "), o.slice(i).join(" ")], l = Math.max(...x.map((y) => y.length)); if (l < b) { b = l; best = x; } } return best;
}
const teiknad = (l) => `<g clip-path="url(#inni)">${l.bak}</g><g class="ut">${l.ut}</g><g clip-path="url(#inni)">${l.fram || ""}</g>`;
function spjald(titill, c, mynd) {
  const n = nafnlinur(titill), st = Math.min(n.length > 1 ? 24 : 34, 290 / Math.max(...n.map((x) => x.length)));
  return `<svg viewBox="0 0 200 286" aria-hidden="true">${ramminn}<rect x="9" y="9" width="182" height="268" rx="16" fill="${c}"/>${mynd}<g clip-path="url(#inni)"><path d="M9 214h182v70H9z" fill="${c}"/><path d="M9 214h182v5H9z" fill="#fff"/></g>${n.map((x, i) => `<text class="heiti" x="100" y="${(248 + (i - (n.length - 1) / 2) * st * 1.04 + st * 0.34).toFixed(1)}" text-anchor="middle" fill="#fff" style="font-size:${st.toFixed(1)}px">${hrein(x)}</text>`).join("")}</svg>`;
}
// Efni á sér eigin teikningu, annars teikningu flokksins. Með ljosmynd = true er mynd úr glærunum notuð þar sem mörg söfn úr sama flokki standa saman.
export function framhlid(s, ljosmynd = false) {
  const eigin = MYNDIR[TEIKNING[s.slug]]; return spjald(s.titill, litur(s), eigin || !ljosmynd || !s.mynd ? teiknad(eigin || flokksmynd(s.flokkur, s.titill)) : `<g clip-path="url(#inni)"><image class="ljosm" href="${hrein(myndaslod(s.mynd))}" x="9" y="9" width="182" height="207" preserveAspectRatio="xMidYMid slice"/></g>`);
}
// Teikningin ein og sér, án rammans, fyrir listann í Glærum
export const grafik = (s) => `<span class="graf"><svg viewBox="9 9 182 205" aria-hidden="true"><g clip-path="url(#grafn)">${teiknad(MYNDIR[TEIKNING[s.slug]] || flokksmynd(s.flokkur, s.titill))}</g></svg></span>`;
export const flokkspjald = (f) => (f === "Allt" ? spjald(f, "#1d1a16", `<g class="ut"><g class="sol" style="transform-origin:100px 108px">${ros(100, 108, 92, "#ffcb1f")}</g></g>`) : spjald(f, FLOKKALITIR[f] || "#4a5560", teiknad(flokksmynd(f))));
const bakhlid = (() => { let s = ""; for (let r = 0; r < 8; r++) for (let d = 0; d < 5; d++) s += ros(24 + d * 38 + (r % 2 ? 19 : 0), 22 + r * 35, 16, r % 2 ? "#ffcb1f" : "#fff"); return `<svg viewBox="0 0 200 286" aria-hidden="true">${ramminn}<rect x="9" y="9" width="182" height="268" rx="16" fill="#c62b24"/><g clip-path="url(#inni)">${s}</g><circle cx="100" cy="143" r="44" fill="#1d1a16"/>${ros(100, 143, 36, "#ffcb1f")}</svg>`; })();

/* ---------- Höndin ---------- */
const erProf = (s) => s.slug.startsWith("p:"), barLesefni = (s) => s.fjoldi > 0 && !fjoldiSp(s.slug); // glærur sem engar spurningar eru til úr
let spil = [], valid = -1, flot = 0, ham = "hond", B0 = 0, H0 = 0, haldid = null, bendill = { x: 0, y: 0 };
export function fyllaHond() {
  if (!opin()) return (spil = []); hond.innerHTML = ""; $("sembordi").hidden = !sem.id; $("semnafn").textContent = nemandi(sem.id)?.nafn || "";
  B0 = hond.clientWidth; H0 = hond.clientHeight;
  if (sem.id && !nemandi(sem.id)) sem.id = ""; const rodin = hondFyrir(sem.id), n = nemandi(sem.id), falin = n ? n.falin || {} : stada.falin;
  if (!falin.hradapakki) rodin.splice(Math.min(1, rodin.length), 0, { slug: "hradapakki", astaeda: "Blandaðar spurningar" });
  if (!falin.skrun && serSkrun(sem.id)) rodin.splice(Math.min(2, rodin.length), 0, { slug: "skrun", astaeda: "Endalaus fróðleikur" });
  // Á síðu nemanda sést spilið eins og hjá honum: ekki ef hann tók það af eða er þegar með appið í eins tæki
  if (!falin.app && !(n ? appid(n)[innerWidth < 760 ? "simi" : "tolva"] : uppsett())) rodin.unshift({ slug: "app", astaeda: "Beint á heimaskjáinn" }); // fremst, og það fyrsta sem sést í síma
  if (!sem.id) rodin.unshift(...profspil().map((s) => ({ slug: s.slug, astaeda: "Prófið er opið" }))); // opið próf er á undan öllu
  if (uppbodFast() || !falin.uppbod) rodin.splice(Math.min(uppbodSaeti(), rodin.length), 0, { slug: "uppbod", astaeda: "Partýleikur fyrir tvö lið" }); // fast fremst um áramótin
  spil = rodin.map((x) => ({ ...x, s: safnid(x.slug) })).filter((x) => x.s).map(({ s, astaeda: a }, i) => { const ny = fjoldiNyrra(s.slug), astaeda = ["app", "skrun", "uppbod"].includes(s.slug) || erProf(s) ? a : ny ? `${ny === 1 ? "1 ný spurning" : `${ny} nýjar spurningar`}` : framvindaISafni(s.slug, sem.id) || (s.fjoldi ? "Lesefni" : a), e = document.createElement("button"); e.className = "spil " + (TEIKNING[s.slug] || ""); e.setAttribute("aria-label", s.titill); e.innerHTML = `<div class="i"><div class="h">${framhlid(s)}${ny ? '<span class="spmerki">Nýjar spurningar</span>' : ""}</div><div class="h b">${bakhlid}</div></div>`; hond.append(e);
    return { s, astaeda, e, i: e.firstChild, x: B0 / 2, y: H0 + 300 + i * 90, r: 0, k: 0.9, f: 180, hx: 0, hy: 0, v: { x: 0, y: 0, r: 0, k: 0, f: 0, hx: 0, hy: 0 }, m: { x: 0, y: 0, r: 0, k: 1, f: 0, hx: 0, hy: 0 } }; });
  // Í fyrsta sinn: í síma er „Sækja appið“ í miðjunni, annars Hraðapakkinn
  if (valid < 0) { const a = spil.findIndex((p) => p.s.slug === "app"), hr = spil.findIndex((p) => p.s.slug === "hradapakki"); valid = flot = spil[0] && (erProf(spil[0].s) || spil[0].s.slug === "uppbod") ? 0 : Math.max(0, a >= 0 && innerWidth < 760 ? a : hr); }
  eftirBreytingu();
  valid = Math.min(valid, Math.max(0, spil.length - 1)); velja(valid, true);
}
const spilanleg = () => spil.map((p, i) => i).filter((i) => !["app", "skrun", "uppbod"].includes(spil[i].s.slug) && !erProf(spil[i].s) && !barLesefni(spil[i].s));
function eftirBreytingu() {
  $("stokka").disabled = !spilanleg().length; hond.querySelector(".tomur")?.remove();
  if (!spil.length) hond.insertAdjacentHTML("beforeend", '<div class="tomur"><p>Ekkert á forsíðunni.</p></div>');
}
// Í tölvu sjást öll spilin í einu ef þau komast fyrir, annars er flett eins og í síma
const ollSjast = () => innerWidth >= 760 && spil.length <= 9;
function rada() {
  B0 = hond.clientWidth; H0 = hond.clientHeight; if (!spil.length || !B0) return; const breitt = innerWidth >= 760, n = spil.length;
  const oll = ollSjast(), m = (n - 1) / 2, k = Math.min((H0 - (breitt ? 74 : 92)) / 292 / 1.12, breitt ? 1.12 : (B0 / 390) * 1.02), bil = oll ? Math.min(188 * k, (B0 - 310 * k) / Math.max(1, n - 1)) : breitt ? 150 * k : 100 * k;
  spil.forEach((p, i) => { const d = i - flot, a = Math.abs(d), naer = Math.max(0, 1 - a), t = m ? (i - m) / m : 0, til = Math.sign(d) * Math.min(1, a) * 16; Object.assign(p.m, { x: B0 / 2 + (oll ? (i - m) * bil : d * bil) + til, y: H0 * 0.555 + (oll ? t * t * 42 : Math.min(9, a * a) * 13) - naer * (oll ? 18 : 8), r: (oll ? t * 13 : Math.max(-26, Math.min(26, d * 8.5))) * (1 - naer * (oll ? 0.75 : 1)), k: k * (0.9 + 0.22 * naer), f: 0 }); p.e.style.zIndex = Math.round(40 - a * 3); });
}
const fyrirsogn = () => (sem.id ? `Forsíða: ${nemandi(sem.id)?.nafn}` : "Veldu efni");
const titill = (t) => ($("fyrirsogn").textContent = t);
// Takkarnir neðst eiga við spilið sem er valið: svara spurningum eða lesa glærurnar
const barval = () => { const s = spil[valid]?.s; $("heim").querySelector(".val").hidden = !s; if (!s) return; $("opna").textContent = s.slug === "app" ? "Sækja appið" : s.slug === "skrun" ? "Opna Explore" : s.slug === "uppbod" ? "Spila" : erProf(s) ? "Byrja prófið" : "Spurningar"; $("opna").hidden = barLesefni(s); $("lesa").hidden = !s.fjoldi; $("lesa").classList.toggle("ljos", !barLesefni(s)); };
const lesaSpil = (p) => { hljod("spil"); location.hash = "glaerur/" + p.s.slug; };
const merkja = () => { spil.forEach((p, i) => p.e.classList.toggle("valid", i === valid && ham === "hond")); $("astaeda").textContent = (ham === "hond" && spil[valid]?.astaeda) || "\u00a0"; barval(); };
const velja = (i, hljott) => { i = Math.max(0, Math.min(spil.length - 1, i)); if (i !== valid && !hljott) hljod("spil"); valid = flot = i; merkja(); rada(); };
const tolur = () => { const t = tolurnar(); $("unnin").textContent = $("unninq").textContent = t.unnin; $("prosent").textContent = t.metin ? Math.min(100, Math.round(((t.rett ?? t.unnin) / t.metin) * 100)) + "%" : "–"; synaRunu(); };

/* ---------- Runan: dagar í röð ---------- */
const LOGAFORM = "M15 1c1 6 11 10 11 20a12 12 0 0 1-24 0c0-5 3-8 5-11 1 3 2 4 3 5 1-5 1-9 5-14z";
// Alltaf fylltur. Áður en dagurinn er kominn er hann dekkri og fyllist neðan frá eftir því sem svörunum fjölgar.
const LOGI = (r, id = "logaform") => { const y = r.buid ? 0 : (33 - 32 * Math.min(1, r.idag / MARK)).toFixed(1); return `<svg class="logi" viewBox="0 0 28 34" aria-hidden="true"><clipPath id="${id}"><path d="${LOGAFORM}"/></clipPath><path class="grunnlogi" d="${LOGAFORM}"/><rect class="ytri" clip-path="url(#${id})" y="${y}" width="28" height="34"/><path class="innri" d="M14 17c1 3 5 5 5 9a5 5 0 0 1-10 0c0-4 4-5 5-9z"/></svg>`; };
function synaRunu() { const r = runan(), b = $("runa"); if (eg) geymaRunu(r); else if (alvoru) geymaRunu(null); if (!b) return; b.hidden = !r || !!sem.id; if (!r) return; b.className = `runa ${r.buid ? "logar" : ""} a${r.afangi}`; b.innerHTML = `${LOGI(r)}<b>${r.lengd}</b>`; b.setAttribute("aria-label", runutexti(r)); b.title = runutexti(r); }
const dagafj = (n) => (n % 10 === 1 && n % 100 !== 11 ? `${n} dagur` : `${n} dagar`);
// Sami loginn hjá þjálfaranum, fyrir nemendur sem eru með runu (tvo daga eða fleiri). Hann logar sé dagurinn kominn, annars fyllist hann eftir svörum dagsins.
let logar = 0; export function nemaruna(n) { const r = reiknaRunu(n.dagar); if (r.lengd < 2) return ""; const t = runutexti(r); return `<span class="runa nruna ${r.buid ? "logar" : ""} a${r.afangi}" role="img" aria-label="${t}" title="${t}">${LOGI(r, "logi" + ++logar)}<b>${r.lengd}</b></span>`; }
export const runutexti = (r = runan()) => `${r.lengd ? `${dagafj(r.lengd)} í röð. ` : ""}${!r.svorTelja ? "Frá og með morgundeginum þarf 10 svör á dag." : r.buid ? "Dagurinn í dag er kominn." : `${r.idag} af ${MARK} svörum í dag.`}`;

let sidast = performance.now();
function lykkja(nu) {
  requestAnimationFrame(lykkja); const dt = Math.min(0.032, (nu - sidast) / 1000); sidast = nu; if (ham === "spurning" || $("heim").hidden) return;
  spil.forEach((p, i) => {
    const min = i === valid && ham === "hond"; p.m.hy = min ? bendill.x * 14 : 0; p.m.hx = min ? -bendill.y * 8 : 0;
    for (const e of ["x", "y", "r", "k", "f", "hx", "hy"]) { if (rolegt.matches) { p[e] = p.m[e]; continue; } for (let u = 0; u < 2; u++) { p.v[e] += ((p.m[e] - p[e]) * 170 - p.v[e] * 17) * dt / 2; p[e] += p.v[e] * dt / 2; } }
    p.e.style.transform = `translate(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px) rotate(${(p.r + p.v.x * 0.006).toFixed(2)}deg) scale(${p.k.toFixed(4)})`; p.i.style.transform = `rotateX(${p.hx.toFixed(2)}deg) rotateY(${(p.f + p.hy).toFixed(2)}deg)`;
  });
}

/* ---------- Fingur, mús og lyklaborð ---------- */
hond.addEventListener("pointerdown", (e) => { haldid = { x: e.clientX, flot, faert: false }; });
addEventListener("pointermove", (e) => {
  const r = hond.getBoundingClientRect(); if (!r.width) return; bendill = { x: Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)), y: Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1)) };
  if (ham !== "hond") return;
  if (ollSjast()) { if (e.pointerType === "mouse") { const i = spil.findIndex((p) => p.e === e.target.closest?.(".spil")); if (i >= 0 && i !== valid) velja(i, true); } return; }
  if (!haldid) return; const d = e.clientX - haldid.x; if (Math.abs(d) > 8) haldid.faert = true; if (!haldid.faert) return;
  flot = Math.max(0, Math.min(spil.length - 1, haldid.flot - d / 105)); const n = Math.round(flot); if (n !== valid) { valid = n; hljod("spil"); merkja(); } rada();
});
const sleppa = () => { if (!haldid) return; const f = haldid.faert; haldid = null; if (f) { velja(valid, true); hond.dataset.faert = 1; setTimeout(() => delete hond.dataset.faert, 60); } };
addEventListener("pointerup", sleppa); addEventListener("pointercancel", sleppa);
let hjolad = 0; hond.addEventListener("wheel", (e) => { if (ham !== "hond" || e.timeStamp - hjolad < 90 || Math.abs(e.deltaX + e.deltaY) < 4) return; hjolad = e.timeStamp; velja(valid + Math.sign(e.deltaX + e.deltaY)); }, { passive: true });
hond.addEventListener("click", (e) => { if (hond.dataset.faert) return; const i = spil.findIndex((p) => p.e === e.target.closest(".spil")); if (i < 0) return; if (ham === "hond") i === valid ? spila([spil[i].s.slug]) : velja(i); });
hond.addEventListener("focusin", (e) => { if (ham !== "hond" || !e.target.matches(".spil:focus-visible")) return; velja(spil.findIndex((p) => p.e === e.target), true); });

/* ---------- Hægrismellur á spil (eða haldið inni á síma): taka það af forsíðunni ---------- */
const spilval = document.createElement("div"); spilval.id = "spilval"; spilval.hidden = true; spilval.setAttribute("role", "menu"); app.append(spilval);
let halda = 0, valspil = null;
const lokaVali = () => { spilval.hidden = true; valspil = null; };
function opnaVal(p, x, y) {
  if (ham !== "hond") return; if (sem.id) return skilabod("Nemandinn ræður sinni forsíðu. Þú festir og tekur af í Úthluta.");
  if (p.s.slug === "uppbod" && uppbodFast()) return; // fast
  if (erProf(p.s)) return skilabod("Prófið hverfur af forsíðunni þegar þú hefur skilað því."); clearTimeout(halda); if (haldid) hond.dataset.faert = 1; haldid = null; if (ham === "hond") velja(spil.indexOf(p), true); valspil = p;
  spilval.innerHTML = `${barLesefni(p.s) ? "" : `<button role="menuitem" data-val="opna">${p.s.slug === "app" ? "Sækja appið" : p.s.slug === "skrun" ? "Opna Explore" : "Spurningar"}</button>`}${!p.s.fjoldi ? "" : '<button role="menuitem" data-val="lesa">Lesefni</button>'}<button role="menuitem" data-val="af">Taka af forsíðunni</button>`; spilval.hidden = false; hljod("spil");
  const r = app.getBoundingClientRect(), b = spilval.getBoundingClientRect(); spilval.style.left = Math.max(10, Math.min(r.width - b.width - 10, x - r.left)) + "px"; spilval.style.top = Math.max(10, Math.min(r.height - b.height - 10, y - r.top)) + "px"; spilval.querySelector("[data-val=af]").focus({ preventScroll: true });
}
async function takaSpilAf(p) {
  ferill("t", `Tók af forsíðu: ${p.s.titill}`);
  const i = spil.indexOf(p); if (i < 0) return; const aftur = takaAf(p.s.slug); hljod("spil"); spil.splice(i, 1); p.e.inert = true; p.e.style.zIndex = 60;
  valid = Math.min(valid, Math.max(0, spil.length - 1)); flot = valid; merkja(); rada(); eftirBreytingu();
  skilabod(`Tekið af: ${p.s.titill}`, "Hætta við", () => { aftur(); if (!$("heim").hidden && laus()) fyllaHond(); });
  await hreyfa(p.e, [{ transform: p.e.style.transform, opacity: 1 }, { transform: `translate(${p.x + 60}px,${H0 + 380}px) rotate(38deg) scale(${p.k})`, opacity: 1 }], { duration: 420, easing: "cubic-bezier(.5,-.3,.8,.6)", fill: "forwards" }); p.e.remove();
}
spilval.addEventListener("click", (e) => { const v = e.target.dataset.val, p = valspil; if (!v || !p) return; e.stopPropagation(); lokaVali(); v === "af" ? takaSpilAf(p) : v === "lesa" ? lesaSpil(p) : spila([p.s.slug]); });
hond.addEventListener("contextmenu", (e) => { const p = spil.find((x) => x.e === e.target.closest(".spil")); if (!p) return; e.preventDefault(); if (!spilval.hidden) return; const r = p.e.getBoundingClientRect(); opnaVal(p, e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2); });
// iPhone sendir engan „contextmenu“ atburð, svo þar er talið hve lengi er haldið inni
hond.addEventListener("pointerdown", (e) => { clearTimeout(halda); if (e.pointerType === "mouse") return; const p = spil.find((x) => x.e === e.target.closest(".spil")), { clientX: x, clientY: y } = e; if (p) halda = setTimeout(() => { if (haldid && !haldid.faert && spilval.hidden) opnaVal(p, x, y); }, 480); });
let haldY = 0; hond.addEventListener("pointerdown", (e) => { haldY = e.clientY; }); addEventListener("pointermove", (e) => { if (halda && Math.abs(e.clientY - haldY) > 10) clearTimeout(halda); }); // dregið niður til að endurhlaða er ekki að halda inni
for (const a of ["pointerup", "pointercancel"]) addEventListener(a, () => { clearTimeout(halda); if (!spilval.hidden) setTimeout(() => delete hond.dataset.faert, 60); });
addEventListener("pointerdown", (e) => { if (!spilval.hidden && !spilval.contains(e.target)) lokaVali(); }, true);
addEventListener("keydown", (e) => {
  if (!spilval.hidden) { const l = [...spilval.children], i = l.indexOf(document.activeElement); if (e.key === "Escape") { const p = valspil; lokaVali(); p?.e.focus(); } if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); l[(i + 1) % l.length].focus(); } return; }
  if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && ham === "hond" && !$("heim").hidden && $("valmynd")?.hidden !== false) { velja(valid + (e.key === "ArrowLeft" ? -1 : 1)); if (document.activeElement?.matches(".spil")) spil[valid]?.e.focus({ preventScroll: true }); return; }
  if (e.key === "Delete" && !sem.id && laus() && e.target.matches?.(".spil")) { const p = spil.find((x) => x.e === e.target); if (p && !erProf(p.s) && !(p.s.slug === "uppbod" && uppbodFast())) takaSpilAf(p); }
});
// Öll glærusöfnin: ný síða sem rennur upp að neðan, eins og flett sé niður forsíðuna (sjá leid í sidur.js)
// Nemendum er sagt einu sinni frá því að notkunin sé skráð (nánar neðst á Verkefni)
function latavita() { const k = "gb-notkun-sagt"; try { if (localStorage.getItem(k)) return; localStorage.setItem(k, "1"); } catch { return; } skilabod("Þjálfarinn sér núna hvað þú opnar á síðunni, svo hægt sé að bæta hana.", "Nánar", () => (location.hash = "verkefni")); }
export const rennsli = { nidur: false };
$("oll").onclick = () => { if (ham !== "hond") return; rennsli.nidur = true; ferill("t", "Skoða allt"); hljod("spil"); location.hash = "glaerur"; };

const bida = (ms) => new Promise((r) => setTimeout(r, rolegt.matches ? 0 : ms));
const hreyfa = (e, rammar, o) => (rolegt.matches ? Promise.resolve() : e.animate(rammar, { easing: "cubic-bezier(.2,.9,.3,1)", ...o }).finished);
$("opna").onclick = () => ham === "hond" && spil[valid] && spila([spil[valid].s.slug]);
$("lesa").onclick = () => ham === "hond" && spil[valid] && lesaSpil(spil[valid]);
$("stokka").onclick = async () => {
  if (ham !== "hond") return; ferill("t", "Velja fyrir mig"); ham = "stokka"; merkja(); titill("Vel fyrir þig …");
  spil.forEach((p) => Object.assign(p.m, { x: B0 / 2, y: H0 * 0.45, r: (Math.random() - 0.5) * 9, f: 180, k: 1 })); hljod("spil"); await bida(480);
  for (let u = 0; u < 3; u++) { spil.forEach((p, i) => { p.m.x = B0 / 2 + (i % 2 ? 1 : -1) * Math.min(105, B0 * 0.25); p.m.r = (i % 2 ? 1 : -1) * 9; }); hljod("spil"); await bida(170); blanda([...spil.keys()]).forEach((j, i) => { const p = spil[j]; p.e.style.zIndex = 5 + i; p.m.x = B0 / 2; p.m.r = (Math.random() - 0.5) * 6; }); hljod("spil"); await bida(170); }
  ham = "hond"; titill(fyrirsogn()); { const s = spilanleg(), l = s.length > 1 ? s.filter((i) => spil[i].s.slug !== "hradapakki") : s; velja(l[Math.floor(Math.random() * l.length)], true); } await bida(800); if (ham === "hond") spila([spil[valid].s.slug]);
};

/* ---------- Spurningin ---------- */
$("lesaur").insertAdjacentHTML("afterend", mutatakki());
let rod = [], nr = 0, fyrst = 0, fjoldi = 0, heiti = "", sed = new Set(), lit = "#0b7a4c";
function fylla() {
  const q = rod[nr], s = safnid(q.slug), l = MYNDIR[TEIKNING[q.slug]]; lit = litur(s); $("spurning").style.setProperty("--lit", lit);
  $("flokkur").textContent = s.titill; $("numer").textContent = `${nr + 1} af ${rod.length}`; $("spurn").textContent = q.texti;
  const m = saekjaMynd(q.mynd); $("mynd").innerHTML = m ? "" : l ? `<svg viewBox="-10 -14 220 236" aria-hidden="true"><g class="valid"><rect x="-10" y="30" width="220" height="188" rx="20" fill="${lit}"/><g clip-path="url(#gluggi)"><g transform="translate(-10 0) scale(1.1 1)">${l.bak}</g></g><g>${l.ut}</g><g clip-path="url(#gluggi)">${l.fram || ""}</g></g></svg>` : "";
  if (m) { m.el.alt = "Mynd með spurningunni"; $("mynd").append(m.el); }
  blad.classList.toggle("an", !$("mynd").firstChild);
  for (const x of rod.slice(nr, nr + 5)) saekjaMynd(x.mynd || x.myndEftir); // myndin í þessari spurningu og næstu fjórum
  $("lesaur").hidden = !s.fjoldi; // Hraðaspurningar og sérverkefni eiga engar glærur
  $("stimpill").hidden = true; $("form").hidden = false; $("urslit").hidden = true; $("svar").value = ""; const o = ["#c62b24", "#ffcb1f", "#2350d8", "#7a2f9e"].filter((c) => c !== lit); $("spurning").style.setProperty("--l1", o[nr % o.length]); $("spurning").style.setProperty("--l2", o[(nr + 1) % o.length]);
}
const fokus = () => { if (matchMedia("(pointer:fine)").matches) $("svar").focus(); };
export async function spila(slugs, nafn) {
  if (ham !== "hond") return; if (slugs[0] === "app") return sem.id ? skilabod(`Hér sækir ${nemandi(sem.id).nafn} appið.`) : saekjaApp((s) => (location.hash = s)); if (slugs[0] === "skrun") return (location.hash = "skrun"); if (slugs[0] === "uppbod") return (location.hash = "leikir/uppbod"); if (slugs[0].startsWith("p:")) return (location.hash = "prof/" + slugs[0].slice(2)); if (slugs.length === 1 && slugs[0] !== "hradapakki" && barLesefni(safnid(slugs[0]))) return (location.hash = "glaerur/" + slugs[0]); ham = "flug"; hljod("spil"); let allar; const hradi = slugs[0] === "hradapakki";
  if (hradi && eg) nafn = "Hraðapakki"; else if (hradi) { slugs = [...new Set([...(alvoru ? ["hradapakki"] : []), ...(sem.id ? nemandi(sem.id).hradi : stada.hradi)])]; if (!slugs.length) slugs = hondFyrir(sem.id).map((x) => x.slug); nafn = "Hraðapakki"; }
  let valdar = []; try { allar = (await Promise.all(slugs.map(spurningar))).flat(); if (allar.length) valdar = await umferd(allar, hradi ? 25 : 10); } catch { ham = "hond"; rada(); return skilabod("Náði ekki í spurningarnar. Athugaðu netið og reyndu aftur."); }
  if (!valdar.length) { ham = "hond"; rada(); return skilabod(hradi ? "Hraðapakkinn er tómur. Settu söfn í hann í Glærum." : "Engar spurningar eru til úr þessu efni."); }
  rod = valdar; nr = 0; fyrst = 0; sed = new Set(); fjoldi = rod.length; heiti = nafn || safnid(slugs[0]).titill; bidur = false; fylla(); tolur(); $("spurning").hidden = false; ham = "spurning";
  ferill("b", slugs[0]); lotan = slugs[0]; eg?.opnadi(slugs[0]); adurBuid = runan()?.buid;
  try { history.pushState({ spurning: 1 }, ""); } catch { /* þá virkar bara Hætta-takkinn */ } // svo „til baka“ í símanum loki spurningunum en ekki síðunni
  fokus();
}
// Svarið er fyrst vistað og svo dæmt, því gagnagrunnurinn sýnir ekki rétta svarið fyrr. Það tekur oftast brot úr sekúndu.
let lotan = "", demur = false, adurBuid = false;
async function svaraNu(hratt) {
  if ($("form").hidden || demur) return; const q = rod[nr], takkar = $("form").querySelectorAll("button"); demur = true; takkar.forEach((b) => (b.disabled = true)); $("svar").readOnly = true; let d = null;
  const bid = setTimeout(() => skilabod("Vista svarið … Er netið í lagi?"), 3500);
  try { d = await svara(q, hratt); } catch (e) { console.error(e); skilabod("Náði ekki að vista svarið. Athugaðu netið og reyndu aftur."); }
  clearTimeout(bid); demur = false; takkar.forEach((b) => (b.disabled = false)); $("svar").readOnly = false; if (d && rod[nr] === q) dama(q, d.rett, hratt === null, d.svar);
}
function dama(q, rett, pass, svar) {
  q.svar = svar; $("svar").blur(); $("form").hidden = true; const u = $("urslit"), st = $("stimpill"); u.hidden = false; u.className = rett ? "rett" : "rangt"; $("dom").textContent = rett ? "Rétt svar" : pass ? "Rétt svar er" : "Rangt. Rétt svar er"; $("rettsvar").textContent = q.svar;
  st.hidden = false; st.textContent = rett ? "Rétt!" : pass ? "Pass" : "Rangt"; st.style.color = rett ? "#0b7a4c" : pass ? "#1d1a16" : "#c62b24";
  // Teikningin stendur þangað til myndin er komin að fullu, svo spilið verði aldrei autt
  if (q.myndEftir && !q.mynd) saekjaMynd(q.myndEftir)?.klar.then((el) => { if (rod[nr] !== q || !$("form").hidden) return; el.alt = ""; $("mynd").innerHTML = q.heimild ? `<small>Mynd: ${hrein(q.heimild)}</small>` : ""; $("mynd").prepend(el); blad.classList.remove("an"); }, () => {});
  if (rett && !sed.has(q.id)) fyrst++; sed.add(q.id);
  if (!rett) rod.splice(Math.min(rod.length, nr + 16 + Math.floor(Math.random() * 6)), 0, q);
  if (ham === "spurning") hljod(rett ? "rett" : "rangt"); $("naesta").textContent = nr + 1 >= rod.length ? "Klára" : "Næsta"; $("naesta").focus({ preventScroll: true });
}
function naesta() {
  if (ham !== "spurning") return; hljod("spil"); tolur();
  if (++nr >= rod.length) return heimAftur(true);
  fylla(); fokus();
}
// Lesefni úr miðri spurningu: pakkinn bíður óhreyfður, líka hálfskrifað svar. Til baka-takki símans virkar eins og „Aftur í spurningar“.
let bidur = false, aframNu = false, glaeraUmSvar = null;
export const pakkiBidur = () => bidur;
export const takaGlaeruUmSvar = (slug) => { const g = glaeraUmSvar; glaeraUmSvar = null; return g?.slug === slug ? g.svar : ""; };
$("lesaur").onclick = () => { if (ham !== "spurning") return; const q = rod[nr]; bidur = true; glaeraUmSvar = $("form").hidden ? { slug: q.slug, svar: q.svar } : null; $("svar").blur(); $("spurning").hidden = true; ham = "hond"; hljod("spil"); location.hash = "glaerur/" + q.slug; };
export const afturISpurningar = () => { aframNu = true; location.hash = "heim"; };
export function haldaAfram() {
  const vill = aframNu || history.state?.spurning; aframNu = false; if (!bidur || !vill) return;
  bidur = false; if (!history.state?.spurning) try { history.pushState({ spurning: 1 }, ""); } catch { /* sjá spila */ }
  ham = "spurning"; $("spurning").hidden = false; $("form").hidden ? $("naesta").focus({ preventScroll: true }) : fokus();
}
function heimAftur(buid) {
  buid ? ferill("k", lotan, fyrst, fjoldi) : ferill("h", lotan, sed.size, fjoldi); ferill("s", "heim");
  tolur(); $("svar").blur(); $("spurning").hidden = true; ham = "hond"; velja(valid, true); titill(fyrirsogn());
  if (history.state?.spurning) history.back();
  const ru = runan(), runa = ru?.buid && !adurBuid ? ` ${AFANGAR.includes(ru.lengd) ? `${ru.lengd} dagar í röð! Loginn fær nýjan lit.` : `${dagafj(ru.lengd)} í röð!`}` : "";
  if (buid) skilabod(`${heiti}: ${fyrst} af ${fjoldi} rétt í fyrstu tilraun.${runa}`); else if (sed.size) skilabod(`${heiti}: svörin þín eru geymd.${runa}`);
}
addEventListener("popstate", () => { if (ham === "spurning" && !history.state?.spurning) heimAftur(); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && ham === "spurning") heimAftur(); });
$("form").onsubmit = (e) => { e.preventDefault(); const s = $("svar").value; if (s.trim()) svaraNu(s); };
$("pass").onclick = () => svaraNu(null); $("naesta").onclick = naesta; $("aftur").onclick = () => ham === "spurning" && heimAftur();

let skilaTimi; export function skilabod(t, hnappur, gera) { if (/^Náði ekki|^Engar spurningar|^Vista svarið/.test(t)) ferill("v", t); const s = $("skilabod"); s.textContent = t; if (hnappur) { const b = document.createElement("button"); b.textContent = hnappur; b.onclick = () => { s.hidden = true; gera(); }; s.append(b); } s.hidden = false; clearTimeout(skilaTimi); skilaTimi = setTimeout(() => (s.hidden = true), t.length > 60 ? 9000 : 4200); }
// Sýnilega hæðin minnkar líka þegar þysjað er inn með fingrum. Margfaldað með scale svo aðeins lyklaborð og gluggastærð breyti henni.
// Þegar lyklaborðið er uppi víkur stikan neðst (html.lyklabord), annars sæti hún ofan á því.
const haest = {}; const staerd = () => { const v = window.visualViewport, h = Math.round(v ? v.height * v.scale : innerHeight), rot = document.documentElement; haest[innerWidth] = Math.max(haest[innerWidth] || 0, h); rot.style.setProperty("--h", h + "px"); rot.classList.toggle("lyklabord", h < haest[innerWidth] * 0.78 && !!document.activeElement?.matches("input,textarea")); rada(); };
addEventListener("resize", staerd); window.visualViewport?.addEventListener("resize", staerd);
export function synaHeim() { lokaVali(); fyllaHond(); titill(fyrirsogn()); staerd(); tolur(); }
export const laus = () => ham === "hond";
export const lokaSpurningu = () => { if (!$("spurning").hidden) { $("spurning").hidden = true; ham = "hond"; } };

staerd();
try {
  const efni = hladaYfirlit(); efni.catch(() => {}); if (opin()) await efni; const endurhlada = stillaSidur(app); requestAnimationFrame(lykkja);
  tengja({ breytt: () => { synaHlid(); if (laus() && !$("upplestur")) endurhlada(); if (eg) latavita(); }, endurnyja: () => { if (laus() && !$("heim").hidden) synaHeim(); }, villa: (t) => skilabod(t) });
} catch (e) { console.error(e); titill("Náði ekki í efnið"); hond.innerHTML = '<div class="tomur"><p>Athugaðu netsambandið og endurhlaðaðu síðuna.</p></div>'; }
