// Leikurinn sjálfur: hönd með spilum á fjöðrum, spil sem verður að spurningu, stimpill og skraut.
import { LIST, ros, geislar } from "./teikningar.js";
import { saekjaMynd } from "./myndir.js";
import { uppsett, saekjaApp } from "./app.js";
import { stada, sem, alvoru, takaAf, hondFyrir, nemandi, tengjaAlvoru, hladaYfirlit, safnid, spurningar, umferd, blanda, erRett, skra, unninAlls, myndaslod } from "./gogn.js";
import { stillaSidur } from "./sidur.js";

const $ = (id) => document.getElementById(id), app = $("app"), hond = $("hond"), blad = $("blad");
export const rolegt = matchMedia("(prefers-reduced-motion: reduce)");
const hrein = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/* ---------- Hljóð (aðeins eftir smell) ---------- */
let hl;
const tonn = (f, t, d, k, g = "triangle") => { const o = hl.createOscillator(), v = hl.createGain(); o.type = g; o.frequency.setValueAtTime(f, t); v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(k, t + 0.012); v.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(v).connect(hl.destination); o.start(t); o.stop(t + d + 0.02); };
// Hljóð af eða á. Geymt sér í vafranum svo það haldist þó demóið sé núllstillt.
let hljodlaust = false; try { hljodlaust = localStorage.getItem("gb-hljod") === "af"; } catch { /* þá er hljóðið á */ }
export const mutatakki = () => `<button class="muta" data-muta="1" aria-pressed="${hljodlaust}" aria-label="Slökkva á hljóði" title="${hljodlaust ? "Kveikja á hljóði" : "Slökkva á hljóði"}"><svg viewBox="0 0 28 24" aria-hidden="true"><path d="M2 8h5l7-6v20l-7-6H2z" fill="currentColor"/><path class="bylgjur" d="M18 8a6 6 0 0 1 0 8M21.500 4.500a11 11 0 0 1 0 15"/><path class="kross" d="M18 8.500l7 7M25 8.500l-7 7"/></svg></button>`;
export function vixlaHljodi() {
  hljodlaust = !hljodlaust; try { localStorage.setItem("gb-hljod", hljodlaust ? "af" : "a"); } catch { /* gildir þá bara núna */ }
  document.querySelectorAll("[data-muta]").forEach((b) => { b.setAttribute("aria-pressed", hljodlaust); b.title = hljodlaust ? "Kveikja á hljóði" : "Slökkva á hljóði"; }); hljod("rett");
}
export const hljod = (teg) => { if (hljodlaust) return; try { hl = hl || new (window.AudioContext || window.webkitAudioContext)(); const t = hl.currentTime;
  if (teg === "rett") [523, 659, 784, 1047].forEach((f, i) => tonn(f, t + i * 0.075, 0.3, 0.12)); else if (teg === "rangt") [196, 147].forEach((f, i) => tonn(f, t + i * 0.14, 0.24, 0.12, "square"));
  else { const b = hl.createBuffer(1, hl.sampleRate * 0.06, hl.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / x.length, 3); const s = hl.createBufferSource(), f = hl.createBiquadFilter(), g = hl.createGain(); s.buffer = b; f.type = "bandpass"; f.frequency.value = 2400; g.gain.value = 0.25; s.connect(f).connect(g).connect(hl.destination); s.start(); }
} catch (e) { /* án hljóðs */ } };


/* ---------- Útlit spilanna ---------- */
document.body.insertAdjacentHTML("beforeend", `<svg class="sr" aria-hidden="true"><defs><clipPath id="inni"><rect x="9" y="9" width="182" height="268" rx="16"/></clipPath><clipPath id="gluggi"><rect x="-10" y="30" width="220" height="188" rx="20"/></clipPath></defs></svg>`);
$("geislar").innerHTML = geislar(0, 0, 140, 22, "#0f7437");
document.documentElement.style.setProperty("--geisli", `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice"><path d="M0 0h1000v1000H0z" fill="#12823f"/>${geislar(500, 300, 1400, 22, "#107a3b")}</svg>`)}")`);
const TEIKNING = { hradapakki: "hradi", app: "app", eldfjoll: "eld", "borgir-a-nordurlondum": "nor", "fraeg-skip": "ski", "fraegar-bryr": "bry", "fraegir-bilar": "bil" };
const FLOKKALITIR = { "Raunvísindi og Náttúrufræði": "#0b7a4c", "Landafræði": "#2350d8", "Saga": "#c62b24", "Menning": "#7a2f9e", "Íþróttir": "#c4500a", "Ýmislegt": "#d22f6c", "Hver er": "#0a7280", "Annað": "#4a5560", "Verkefni": "#8a3b12" };
const EIGIN = { hradapakki: "#1d1a16", app: "#0a7280", "fraeg-skip": "#c62b24", "fraegar-bryr": "#7a2f9e", "fraegir-bilar": "#e5407f" };
export const litur = (s) => EIGIN[s.slug] || FLOKKALITIR[s.flokkur.split("/")[0]] || "#4a5560";
const ramminn = `<rect y="6" width="200" height="286" rx="24" fill="#1d1a16"/><rect width="200" height="286" rx="24" fill="#fff"/>`;
// Nafnið fer í tvær línur ef það er langt, og minnkar aðeins ef það dugar ekki
function nafnlinur(t) {
  if (t.length <= 12) return [t]; const o = t.split(" "); let best = [t], b = t.length;
  for (let i = 1; i < o.length; i++) { const x = [o.slice(0, i).join(" "), o.slice(i).join(" ")], l = Math.max(...x.map((y) => y.length)); if (l < b) { b = l; best = x; } } return best;
}
export function framhlid(s) {
  const c = litur(s), l = LIST[TEIKNING[s.slug]], n = nafnlinur(s.titill), st = Math.min(n.length > 1 ? 24 : 34, 290 / Math.max(...n.map((x) => x.length))), mynd = l ? `<g clip-path="url(#inni)">${l.bak}</g><g class="ut">${l.ut}</g><g clip-path="url(#inni)">${l.fram || ""}</g>` : !s.mynd ? `<g clip-path="url(#inni)">${geislar(100, 112, 240, 16, "rgb(0 0 0/.16)")}</g>${ros(100, 112, 74, "#ffcb1f")}` : `<g clip-path="url(#inni)"><image class="ljosm" href="${hrein(myndaslod(s.mynd))}" x="9" y="9" width="182" height="207" preserveAspectRatio="xMidYMid slice"/></g>`;
  return `<svg viewBox="0 0 200 286" aria-hidden="true">${ramminn}<rect x="9" y="9" width="182" height="268" rx="16" fill="${c}"/>${mynd}<g clip-path="url(#inni)"><path d="M9 214h182v70H9z" fill="${c}"/><path d="M9 214h182v5H9z" fill="#fff"/></g>${n.map((x, i) => `<text class="heiti" x="100" y="${(248 + (i - (n.length - 1) / 2) * st * 1.04 + st * 0.34).toFixed(1)}" text-anchor="middle" fill="#fff" style="font-size:${st.toFixed(1)}px">${hrein(x)}</text>`).join("")}</svg>`;
}
const bakhlid = (() => { let s = ""; for (let r = 0; r < 8; r++) for (let d = 0; d < 5; d++) s += ros(24 + d * 38 + (r % 2 ? 19 : 0), 22 + r * 35, 16, r % 2 ? "#ffcb1f" : "#fff"); return `<svg viewBox="0 0 200 286" aria-hidden="true">${ramminn}<rect x="9" y="9" width="182" height="268" rx="16" fill="#c62b24"/><g clip-path="url(#inni)">${s}</g><circle cx="100" cy="143" r="44" fill="#1d1a16"/>${ros(100, 143, 36, "#ffcb1f")}</svg>`; })();

/* ---------- Höndin ---------- */
let spil = [], valid = 1, flot = 1, ham = "hond", B0 = 0, H0 = 0, haldid = null, bendill = { x: 0, y: 0 };
export function fyllaHond() {
  hond.innerHTML = ""; $("sembordi").hidden = !sem.id; $("semnafn").textContent = nemandi(sem.id)?.nafn || "";
  B0 = hond.clientWidth; H0 = hond.clientHeight;
  if (sem.id && !nemandi(sem.id)) sem.id = ""; const rodin = hondFyrir(sem.id);
  if (sem.id || !stada.falin.hradapakki) rodin.splice(Math.min(1, rodin.length), 0, { slug: "hradapakki", astaeda: "Blandaðar spurningar" });
  if (!sem.id && !stada.falin.app && !uppsett()) rodin.push({ slug: "app", astaeda: "Beint á heimaskjáinn" });
  spil = rodin.map((x) => ({ ...x, s: safnid(x.slug) })).filter((x) => x.s).map(({ s, astaeda }, i) => { const e = document.createElement("button"); e.className = "spil " + (TEIKNING[s.slug] || ""); e.setAttribute("aria-label", s.titill); e.innerHTML = `<div class="i"><div class="h">${framhlid(s)}</div><div class="h b">${bakhlid}</div></div>`; hond.append(e);
    return { s, astaeda, e, i: e.firstChild, x: B0 / 2, y: H0 + 300 + i * 90, r: 0, k: 0.9, f: 180, hx: 0, hy: 0, v: { x: 0, y: 0, r: 0, k: 0, f: 0, hx: 0, hy: 0 }, m: { x: 0, y: 0, r: 0, k: 1, f: 0, hx: 0, hy: 0 } }; });
  eftirBreytingu();
  valid = Math.min(valid, Math.max(0, spil.length - 1)); velja(valid, true);
}
const spilanleg = () => spil.map((p, i) => i).filter((i) => spil[i].s.slug !== "app");
const FAUM = 4; // með svona fá spil þarf ekki að „skoða öll“, þá býðst að bæta við í staðinn
const ollTexti = () => (spil.length > FAUM ? "Skoða öll spilin" : "Bæta við spilum");
function eftirBreytingu() {
  $("stokka").disabled = !spilanleg().length; $("oll").textContent = ollTexti(); hond.querySelector(".tomur")?.remove();
  if (!spil.length) hond.insertAdjacentHTML("beforeend", '<div class="tomur"><p>Engin spil á forsíðunni.</p></div>');
}
// Í tölvu sjást öll spilin í einu ef þau komast fyrir, annars er flett eins og í síma
const ollSjast = () => innerWidth >= 760 && spil.length <= 9;
function rada() {
  B0 = hond.clientWidth; H0 = hond.clientHeight; if (!spil.length || !B0) return; const breitt = innerWidth >= 760, n = spil.length;
  if (ham === "oll") {
    const d = breitt ? Math.max(4, Math.min(8, Math.ceil(n / 2))) : n > 6 ? 3 : 2, radir = Math.ceil(n / d), k = Math.min(1.2, (B0 - 40 - (d - 1) * 14) / d / 200, (H0 - 34 - (radir - 1) * 14) / radir / 292), w = 200 * k + 14, h = 292 * k + 14;
    spil.forEach((p, i) => { const r = Math.floor(i / d), iRod = Math.min(d, n - r * d); Object.assign(p.m, { x: B0 / 2 + ((i % d) - (iRod - 1) / 2) * w, y: H0 / 2 + 4 + (r - (radir - 1) / 2) * h, r: 0, k, f: 0 }); p.e.style.zIndex = 5; }); return;
  }
  const oll = ollSjast(), m = (n - 1) / 2, k = Math.min((H0 - (breitt ? 74 : 92)) / 292 / 1.12, breitt ? 1.12 : (B0 / 390) * 1.02), bil = oll ? Math.min(188 * k, (B0 - 310 * k) / Math.max(1, n - 1)) : breitt ? 150 * k : 100 * k;
  spil.forEach((p, i) => { const d = i - flot, a = Math.abs(d), naer = Math.max(0, 1 - a), t = m ? (i - m) / m : 0, til = Math.sign(d) * Math.min(1, a) * 16; Object.assign(p.m, { x: B0 / 2 + (oll ? (i - m) * bil : d * bil) + til, y: H0 * 0.555 + (oll ? t * t * 42 : Math.min(9, a * a) * 13) - naer * (oll ? 18 : 8), r: (oll ? t * 13 : Math.max(-26, Math.min(26, d * 8.5))) * (1 - naer * (oll ? 0.75 : 1)), k: k * (0.9 + 0.22 * naer), f: 0 }); p.e.style.zIndex = Math.round(40 - a * 3); });
}
const fyrirsogn = () => (sem.id ? `Dragðu spil, ${nemandi(sem.id)?.nafn}` : "Dragðu spil");
const titill = (t) => ($("fyrirsogn").textContent = t);
const merkja = () => { spil.forEach((p, i) => p.e.classList.toggle("valid", i === valid && ham === "hond")); app.classList.toggle("oll", ham === "oll"); $("astaeda").textContent = (ham === "hond" && spil[valid]?.astaeda) || "\u00a0"; };
const velja = (i, hljott) => { i = Math.max(0, Math.min(spil.length - 1, i)); if (i !== valid && !hljott) hljod("spil"); valid = flot = i; merkja(); rada(); };
const tolur = () => { $("unnin").textContent = $("unninq").textContent = unninAlls(); $("prosent").textContent = stada.svorud ? Math.round((stada.rett / stada.svorud) * 100) + "%" : "–"; };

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
hond.addEventListener("click", (e) => { if (hond.dataset.faert) return; const i = spil.findIndex((p) => p.e === e.target.closest(".spil")); if (i < 0) return; if (ham === "oll") { valid = i; spila([spil[i].s.slug]); } else if (ham === "hond") i === valid ? spila([spil[i].s.slug]) : velja(i); });
hond.addEventListener("focusin", (e) => { if (ham !== "hond" || !e.target.matches(".spil:focus-visible")) return; velja(spil.findIndex((p) => p.e === e.target), true); });

/* ---------- Hægrismellur á spil (eða haldið inni á síma): taka það af forsíðunni ---------- */
const spilval = document.createElement("div"); spilval.id = "spilval"; spilval.hidden = true; spilval.setAttribute("role", "menu"); app.append(spilval);
let halda = 0, valspil = null;
const lokaVali = () => { spilval.hidden = true; valspil = null; };
function opnaVal(p, x, y) {
  if (ham !== "hond" && ham !== "oll") return; if (sem.id) return skilabod("Nemandinn ræður sinni forsíðu. Þú festir og tekur af í Úthluta.");
  clearTimeout(halda); if (haldid) hond.dataset.faert = 1; haldid = null; if (ham === "hond") velja(spil.indexOf(p), true); valspil = p;
  spilval.innerHTML = `<button role="menuitem" data-val="opna">${p.s.slug === "app" ? "Sækja appið" : "Spila"}</button><button role="menuitem" data-val="af">Taka af forsíðunni</button>`; spilval.hidden = false; hljod("spil");
  const r = app.getBoundingClientRect(), b = spilval.getBoundingClientRect(); spilval.style.left = Math.max(10, Math.min(r.width - b.width - 10, x - r.left)) + "px"; spilval.style.top = Math.max(10, Math.min(r.height - b.height - 10, y - r.top)) + "px"; spilval.querySelector("[data-val=af]").focus({ preventScroll: true });
}
async function takaSpilAf(p) {
  const i = spil.indexOf(p); if (i < 0) return; const aftur = takaAf(p.s.slug); hljod("spil"); spil.splice(i, 1); p.e.inert = true; p.e.style.zIndex = 60;
  valid = Math.min(valid, Math.max(0, spil.length - 1)); flot = valid; merkja(); rada(); eftirBreytingu();
  skilabod(`Tekið af: ${p.s.titill}`, "Hætta við", () => { aftur(); if (!$("heim").hidden && laus()) fyllaHond(); });
  await hreyfa(p.e, [{ transform: p.e.style.transform, opacity: 1 }, { transform: `translate(${p.x + 60}px,${H0 + 380}px) rotate(38deg) scale(${p.k})`, opacity: 1 }], { duration: 420, easing: "cubic-bezier(.5,-.3,.8,.6)", fill: "forwards" }); p.e.remove();
}
spilval.addEventListener("click", (e) => { const v = e.target.dataset.val, p = valspil; if (!v || !p) return; e.stopPropagation(); lokaVali(); v === "af" ? takaSpilAf(p) : spila([p.s.slug]); });
hond.addEventListener("contextmenu", (e) => { const p = spil.find((x) => x.e === e.target.closest(".spil")); if (!p) return; e.preventDefault(); if (!spilval.hidden) return; const r = p.e.getBoundingClientRect(); opnaVal(p, e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2); });
// iPhone sendir engan „contextmenu“ atburð, svo þar er talið hve lengi er haldið inni
hond.addEventListener("pointerdown", (e) => { clearTimeout(halda); if (e.pointerType === "mouse") return; const p = spil.find((x) => x.e === e.target.closest(".spil")), { clientX: x, clientY: y } = e; if (p) halda = setTimeout(() => { if (haldid && !haldid.faert && spilval.hidden) opnaVal(p, x, y); }, 480); });
for (const a of ["pointerup", "pointercancel"]) addEventListener(a, () => { clearTimeout(halda); if (!spilval.hidden) setTimeout(() => delete hond.dataset.faert, 60); });
addEventListener("pointerdown", (e) => { if (!spilval.hidden && !spilval.contains(e.target)) lokaVali(); }, true);
addEventListener("keydown", (e) => {
  if (!spilval.hidden) { const l = [...spilval.children], i = l.indexOf(document.activeElement); if (e.key === "Escape") { const p = valspil; lokaVali(); p?.e.focus(); } if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); l[(i + 1) % l.length].focus(); } return; }
  if (e.key === "Delete" && !sem.id && laus() && e.target.matches?.(".spil")) { const p = spil.find((x) => x.e === e.target); if (p) takaSpilAf(p); }
});
const lokaOllum = () => { if (ham === "oll") ham = "hond"; $("oll").textContent = ollTexti(); titill(fyrirsogn()); };
$("oll").onclick = () => { if (ham === "hond" && spil.length <= FAUM) { location.hash = "glaerur"; return; } if (ham === "oll") lokaOllum(); else if (ham === "hond") { ham = "oll"; $("oll").textContent = "Aftur á hendi"; titill("Spilin á hendi"); } else return; hljod("spil"); merkja(); rada(); };

const bida = (ms) => new Promise((r) => setTimeout(r, rolegt.matches ? 0 : ms));
const hreyfa = (e, rammar, o) => (rolegt.matches ? Promise.resolve() : e.animate(rammar, { easing: "cubic-bezier(.2,.9,.3,1)", ...o }).finished);
$("stokka").onclick = async () => {
  if (ham !== "hond" && ham !== "oll") return; lokaOllum(); ham = "stokka"; merkja(); titill("Stokka …");
  spil.forEach((p) => Object.assign(p.m, { x: B0 / 2, y: H0 * 0.45, r: (Math.random() - 0.5) * 9, f: 180, k: 1 })); hljod("spil"); await bida(480);
  for (let u = 0; u < 3; u++) { spil.forEach((p, i) => { p.m.x = B0 / 2 + (i % 2 ? 1 : -1) * Math.min(105, B0 * 0.25); p.m.r = (i % 2 ? 1 : -1) * 9; }); hljod("spil"); await bida(170); blanda([...spil.keys()]).forEach((j, i) => { const p = spil[j]; p.e.style.zIndex = 5 + i; p.m.x = B0 / 2; p.m.r = (Math.random() - 0.5) * 6; }); hljod("spil"); await bida(170); }
  ham = "hond"; titill(fyrirsogn()); { const s = spilanleg(), l = s.length > 1 ? s.filter((i) => spil[i].s.slug !== "hradapakki") : s; velja(l[Math.floor(Math.random() * l.length)], true); } await bida(800); if (ham === "hond") spila([spil[valid].s.slug]);
};

/* ---------- Spurningin ---------- */
$("aftur").insertAdjacentHTML("afterend", mutatakki());
let rod = [], nr = 0, fyrst = 0, fjoldi = 0, heiti = "", sed = new Set(), rettNuna = false, lit = "#0b7a4c";
function fylla() {
  const q = rod[nr], s = safnid(q.slug), l = LIST[TEIKNING[q.slug]]; lit = litur(s); $("spurning").style.setProperty("--lit", lit);
  $("flokkur").textContent = s.titill; $("numer").textContent = `${nr + 1} af ${rod.length}`; $("spurn").textContent = q.texti;
  const m = saekjaMynd(q.mynd); $("mynd").innerHTML = m ? "" : l ? `<svg viewBox="-10 -14 220 236" aria-hidden="true"><g class="valid"><rect x="-10" y="30" width="220" height="188" rx="20" fill="${lit}"/><g clip-path="url(#gluggi)"><g transform="translate(-10 0) scale(1.1 1)">${l.bak}</g></g><g>${l.ut}</g><g clip-path="url(#gluggi)">${l.fram || ""}</g></g></svg>` : "";
  if (m) { m.el.alt = "Mynd með spurningunni"; $("mynd").append(m.el); }
  blad.classList.toggle("an", !$("mynd").firstChild);
  for (const x of rod.slice(nr, nr + 5)) saekjaMynd(x.mynd || x.myndEftir); // myndin í þessari spurningu og næstu fjórum
  $("stimpill").hidden = true; $("form").hidden = false; $("urslit").hidden = true; $("svar").value = ""; const o = ["#c62b24", "#ffcb1f", "#2350d8", "#7a2f9e"].filter((c) => c !== lit); $("spurning").style.setProperty("--l1", o[nr % o.length]); $("spurning").style.setProperty("--l2", o[(nr + 1) % o.length]);
}
const fokus = () => { if (matchMedia("(pointer:fine)").matches) $("svar").focus(); };
export async function spila(slugs, nafn) {
  if (ham !== "hond" && ham !== "oll") return; if (slugs[0] === "app") return saekjaApp((s) => (location.hash = s)); lokaOllum(); ham = "flug"; hljod("spil"); let allar; const hradi = slugs[0] === "hradapakki", spilid = slugs[0];
  if (hradi) { slugs = [...new Set([...(alvoru ? ["hradapakki"] : []), ...(sem.id ? nemandi(sem.id).hradi : alvoru ? [] : stada.hradi)])]; if (!slugs.length) slugs = hondFyrir(sem.id).map((x) => x.slug); nafn = "Hraðapakki"; }
  try { allar = (await Promise.all(slugs.map(spurningar))).flat(); } catch { ham = "hond"; rada(); return skilabod("Náði ekki í spurningarnar. Athugaðu netið og reyndu aftur."); }
  if (!allar.length) { ham = "hond"; rada(); return skilabod(hradi ? "Hraðapakkinn er tómur. Settu söfn í hann í Glærum." : "Þetta safn hefur engar myndir til að spyrja um."); }
  rod = umferd(allar, hradi ? 25 : 10); nr = 0; fyrst = 0; sed = new Set(); fjoldi = rod.length; heiti = nafn || safnid(slugs[0]).titill; const p = spil.find((x) => x.s.slug === spilid);
  if (p) { p.e.style.zIndex = 40; p.e.classList.add("valid"); spil.forEach((o) => { if (o !== p) o.m.y = H0 + 260; }); Object.assign(p.m, { x: B0 / 2, y: H0 * 0.42, r: 0, k: p.m.k * 1.16 }); await bida(380); }
  const s = $("spurning"), r = p ? p.e.getBoundingClientRect() : { left: innerWidth / 2 - 60, top: innerHeight * 0.6, width: 120, height: 170 }, cx = r.left + r.width / 2, cy = r.top + r.height / 2; fylla(); tolur(); s.hidden = false; const ny = blad.getBoundingClientRect();
  hreyfa(s, [{ clipPath: `circle(${r.width * 0.4}px at ${cx}px ${cy}px)` }, { clipPath: `circle(150vmax at ${cx}px ${cy}px)` }], { duration: 620, easing: "cubic-bezier(.5,0,.3,1)" });
  hreyfa(blad, [{ transform: `translate(${cx - ny.left - ny.width / 2}px,${cy - ny.top - ny.height / 2}px) scale(${r.width / ny.width},${r.height / ny.height}) rotateY(-90deg)` }, { transform: "rotateY(12deg) scale(1.03)", offset: 0.7 }, { transform: "none" }], { duration: 680 });
  ham = "spurning"; await bida(640); fokus();
}
function skraut() {
  if (rolegt.matches) return; const r = blad.getBoundingClientRect(), L = (["#ffcb1f", "#fff", "#f04a23", "#2350d8", "#19b37a", "#e5407f"]).filter((c) => c !== lit), form = [(c) => ros(13, 13, 13, c), (c) => `<rect x="5" y="2" width="16" height="22" rx="4" fill="${c}"/>`, (c) => `<circle cx="13" cy="13" r="9" fill="${c}"/>`];
  for (let i = 0; i < 46; i++) { const e = document.createElementNS("http://www.w3.org/2000/svg", "svg"); e.setAttribute("viewBox", "0 0 26 26"); e.innerHTML = form[i % 3](L[i % L.length]); $("skraut").append(e); const a = Math.random() * 6.283, d = 130 + Math.random() * 230, x = r.left + r.width / 2, y = r.top + r.height * 0.42, dx = Math.cos(a) * d, dy = Math.sin(a) * d - 80, sn = (Math.random() - 0.5) * 900, k = 0.7 + Math.random() * 0.9;
    e.animate([{ transform: `translate(${x}px,${y}px) scale(0)` }, { transform: `translate(${x + dx}px,${y + dy}px) rotate(${sn * 0.6}deg) scale(${k})`, offset: 0.35, easing: "cubic-bezier(.5,0,.9,.6)" }, { transform: `translate(${x + dx * 1.25}px,${innerHeight + 60}px) rotate(${sn}deg) scale(${k})` }], { duration: 1500 + Math.random() * 700, easing: "cubic-bezier(.1,.8,.3,1)" }).onfinish = () => e.remove(); }
}
function dama(rett, pass) {
  if ($("form").hidden) return; const q = rod[nr]; rettNuna = rett; $("svar").blur(); $("form").hidden = true; const u = $("urslit"), st = $("stimpill"); u.hidden = false; u.className = rett ? "rett" : "rangt"; $("dom").textContent = rett ? "Rétt svar" : pass ? "Rétt svar er" : "Rangt. Rétt svar er"; $("rettsvar").textContent = q.svar;
  st.hidden = false; st.textContent = rett ? "Rétt!" : pass ? "Pass" : "Rangt"; st.style.color = rett ? "#0b7a4c" : pass ? "#1d1a16" : "#c62b24"; hreyfa(st, [{ transform: "scale(3.4)", opacity: 0 }, { transform: "scale(.88)", opacity: 1, offset: 0.6 }, { transform: "scale(1)" }], { duration: 330, easing: "ease-in" });
  // Teikningin stendur þangað til myndin er komin að fullu, svo spilið verði aldrei autt
  if (q.myndEftir && !q.mynd) saekjaMynd(q.myndEftir)?.klar.then((el) => { if (rod[nr] !== q || !$("form").hidden) return; el.alt = ""; $("mynd").innerHTML = q.heimild ? `<small>Mynd: ${hrein(q.heimild)}</small>` : ""; $("mynd").prepend(el); blad.classList.remove("an"); }, () => {});
  if (rett && !sed.has(q.id)) fyrst++; sed.add(q.id); skra(q, rett);
  if (rett) { setTimeout(skraut, 170); navigator.vibrate?.(20); hreyfa(blad, [{ transform: "none" }, { transform: "scale(.94) rotate(-1.5deg)", offset: 0.45 }, { transform: "scale(1.04) rotate(1deg)", offset: 0.7 }, { transform: "none" }], { duration: 520 }); }
  else { rod.splice(Math.min(rod.length, nr + 16 + Math.floor(Math.random() * 6)), 0, q); hreyfa(blad, [0, -12, 11, -8, 6, 0].map((x) => ({ transform: `translateX(${x}px) rotate(${x / 5}deg)` })), { duration: 420, delay: 160 }); }
  hljod(rett ? "rett" : "rangt"); $("naesta").textContent = nr + 1 >= rod.length ? "Klára" : "Næsta"; $("naesta").focus({ preventScroll: true });
}
async function naesta() {
  if (ham !== "spurning") return; ham = "milli"; hljod("spil");
  if (rettNuna) { const r = blad.getBoundingClientRect(), t = $("unninq").getBoundingClientRect(); await hreyfa(blad, [{ transform: "none" }, { transform: "translateY(24px) scale(.96) rotate(-3deg)", offset: 0.25 }, { transform: `translate(${t.left + t.width / 2 - r.left - r.width / 2}px,${t.top + t.height / 2 - r.top - r.height / 2}px) scale(.05) rotate(40deg)` }], { duration: 520, easing: "cubic-bezier(.5,0,.6,1)" }); tolur(); hreyfa($("unninq"), [{ transform: "scale(1)" }, { transform: "scale(1.7)" }, { transform: "scale(1)" }], { duration: 380 }); }
  else { await hreyfa(blad, [{ transform: "none" }, { transform: "translateX(96%) rotate(12deg)" }], { duration: 300 }); blad.style.zIndex = -1; await hreyfa(blad, [{ transform: "translateX(96%) rotate(12deg)" }, { transform: "rotate(4deg) scale(.97)" }], { duration: 280 }); blad.style.zIndex = ""; }
  if (++nr >= rod.length) return heimAftur(true);
  fylla(); hreyfa(blad, [{ transform: "rotate(-4deg) rotateY(-88deg)" }, { transform: "rotateY(10deg) scale(1.03)", offset: 0.65 }, { transform: "none" }], { duration: 480 }); ham = "spurning"; fokus();
}
async function heimAftur(buid) {
  ham = "milli"; tolur(); spil.forEach((p) => Object.assign(p, { x: B0 / 2, y: H0 + 260, f: 180 })); await hreyfa($("spurning"), [{ transform: "none" }, { transform: "translateY(100%)" }], { duration: 380, easing: "cubic-bezier(.6,0,.8,.4)" }); $("spurning").hidden = true; ham = "hond"; velja(valid, true); titill(fyrirsogn());
  if (buid) skilabod(`${heiti}: ${fyrst} af ${fjoldi} rétt í fyrstu tilraun`);
}
$("form").onsubmit = (e) => { e.preventDefault(); const s = $("svar").value; if (s.trim()) dama(erRett(s, rod[nr])); };
$("pass").onclick = () => dama(false, true); $("naesta").onclick = naesta; $("aftur").onclick = () => ham === "spurning" && heimAftur();

let skilaTimi; export function skilabod(t, hnappur, gera) { const s = $("skilabod"); s.textContent = t; if (hnappur) { const b = document.createElement("button"); b.textContent = hnappur; b.onclick = () => { s.hidden = true; gera(); }; s.append(b); } s.hidden = false; clearTimeout(skilaTimi); skilaTimi = setTimeout(() => (s.hidden = true), 4200); }
const staerd = () => { const v = window.visualViewport; document.documentElement.style.setProperty("--h", Math.round(v ? v.height : innerHeight) + "px"); rada(); };
addEventListener("resize", staerd); window.visualViewport?.addEventListener("resize", staerd);
export function synaHeim() { lokaVali(); fyllaHond(); titill(fyrirsogn()); staerd(); tolur(); }
export const laus = () => ham === "hond" || ham === "oll";
export const lokaSpurningu = () => { if (!$("spurning").hidden) { $("spurning").hidden = true; ham = "hond"; } };

staerd();
try { await hladaYfirlit(); const endurhlada = stillaSidur(app); requestAnimationFrame(lykkja); tengjaAlvoru().then((ja) => { if (ja && laus() && !$("upplestur")) endurhlada(); }); } catch (e) { console.error(e); titill("Náði ekki í spilin"); hond.innerHTML = '<div class="tomur"><p>Athugaðu netsambandið og endurhlaðaðu síðuna.</p></div>'; }
