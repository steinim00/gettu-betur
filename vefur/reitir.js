// Reitirnir í Explore: myndbönd og leikir hlið við hlið, eins og leitarsíðan í Instagram. Ýtt er á reit til að opna hann í fullum skjá,
// og dregið er niður til að fá nýja. KVÓTI: allt kemur úr opnum skrám og ekkert er lesið úr gagnagrunninum eða skrifað í hann.
import { myndaslod, ROT } from "./gogn.js";
import { hljod } from "./leikur.js";
import { ros } from "./teikningar.js";
import { undirbuaSkrun, veljaMyndbond, fjoldiMyndbanda, reitur, opnaSkrun, tengjaReiti } from "./skrun.js";

const h = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const TAKN = { leita: '<path fill-rule="evenodd" d="M10 1a9 9 0 0 1 7.200 14.400l6 6-2.300 2.300-6-6A9 9 0 1 1 10 1zm0 3.200a5.800 5.800 0 1 0 0 11.600 5.800 5.800 0 0 0 0-11.600z"/>', geymt: '<path d="M12 21.500 3 12.500a5.800 5.800 0 0 1 9-7.200 5.800 5.800 0 0 1 9 7.200z"/>', nytt: '<path d="M12 4a8 8 0 1 1-7.700 5.800l2.900.8A5 5 0 1 0 12 7v4L5.500 5.500 12 0z"/>' };
const takn = (n) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${TAKN[n]}</svg>`;
const LOTA = 20, MARK = 84, rolegt = () => matchMedia("(prefers-reduced-motion: reduce)").matches, bida = (ms) => new Promise((r) => setTimeout(r, ms));

let rot = null, leikir = [], uid = null, lyklar = [], adur = [], hlid = 0, efst = 0, upptekinn = false; // lyklar og efst lifa á milli heimsókna, svo maður lendi á sama stað þegar spilaranum er lokað
const f = () => rot?.querySelector(".rtflaedi"), net = () => rot?.querySelector(".rtnet");
const nyttVal = () => { adur = [...adur, ...lyklar].slice(-120); lyklar = veljaMyndbond(LOTA, adur); hlid = Math.random() < 0.5 ? 0 : 1; efst = 0; };

// Mynstrið endurtekur sig á tíu reita fresti: hár reitur til hægri, svo hár reitur til vinstri
function myndreitur(k, i, har = false) {
  const r = reitur(k); return `<button data-reitur="${h(k)}" class="${har ? "har" : ""}">${r.mynd ? `<img class="m" src="${h(myndaslod(r.mynd))}" alt="" ${i < 12 ? "" : 'loading="lazy"'} decoding="async" style="object-position:${r.midja}% 25%">` : '<i class="L">?</i>'}${r.saga ? "" : `<span class="s">${h(r.snid)}</span>`}<span class="t"><span>${h(r.krokur)}</span></span></button>`;
}
// Leikirnir eru tvöfaldir á breidd og hæð: sá fyrsti efst, sá næsti tveimur tugum neðar og svo koll af kolli
const leikreitur = ([slod, nafn]) => `<button class="stor rtleikur lv-${slod}" data-slod="leikir/${slod}"><img src="${ROT}vefur/ikon/leikur-${slod}.${slod === "milljon" ? "svg" : "png"}" alt=""><span class="L">${h(nafn)}</span><span class="spila">Spila</span></button>`;
function reitirnir(fra) {
  let ut = ""; for (let i = fra; i < lyklar.length; i += 10) {
    const tiu = lyklar.slice(i, i + 10), l = leikir[i / 20]; if (!l) { ut += tiu.map((k, j) => myndreitur(k, i + j, j === 2 || j === 5)).join(""); continue; }
    // Tveir stakir reitir við hlið leiksins og átta fyrir neðan: tvær raðir með einum háum og ein með þremur stökum
    const [a, b, ...rest] = tiu, m = (k) => myndreitur(k, i); ut += (hlid ? m(a) + leikreitur(l) + m(b) : leikreitur(l) + m(a) + m(b)) + rest.map((k, j) => myndreitur(k, i + j + 2, j === (hlid ? 0 : 2))).join("");
  } return ut;
}

export async function reitasida(l) {
  const u = await undirbuaSkrun(); leikir = l; if (uid !== u || !lyklar.length) { uid = u; adur = []; lyklar = []; nyttVal(); }
  return `<div id="skreitir"><h1 class="sr">Explore</h1><div class="rthaus"><button class="rtleit" data-sk="leit">${takn("leita")}Leita</button><button data-reitur="*geymt" aria-label="Geymt">${takn("geymt")}</button><button class="rtnytt" data-reitur="*nytt">${takn("nytt")}Nýtt efni</button></div><div class="rtflaedi" tabindex="-1"><div class="rttog" aria-hidden="true"><b><svg viewBox="0 0 100 100">${ros(50, 50, 48, "#ffcb1f")}</svg></b></div><div class="rtinni"><div class="rtnet">${reitirnir(0)}</div><div class="rtfotur"></div></div></div><div class="skleit" role="dialog" aria-modal="true" aria-label="Leita að myndbandi" hidden></div></div>`;
}
// Fleiri reitir bætast við áður en komið er neðst. Vörðurinn er endurræstur í hvert sinn, annars þegir hann ef botninn er enn í færi.
let vord = null; const vakta = () => { const b = rot?.querySelector(".rtfotur"); if (vord && b) { vord.unobserve(b); vord.observe(b); } };
function baetaVid() { if (upptekinn || lyklar.length > fjoldiMyndbanda() - LOTA) return; const fra = lyklar.length; lyklar.push(...veljaMyndbond(LOTA, lyklar)); net().insertAdjacentHTML("beforeend", reitirnir(fra)); vakta(); }
export function raesaReitir(sida) {
  rot = sida.querySelector("#skreitir"); if (!rot) return; upptekinn = false; tengjaReiti(rot); const e = f(); e.scrollTop = efst; e.addEventListener("scroll", () => { if (e.isConnected) efst = e.scrollTop; }, { passive: true }); hlustaATog(e);
  vord?.disconnect(); vord = new IntersectionObserver((l) => l.at(-1).isIntersecting && baetaVid(), { root: e, rootMargin: "0px 0px 1400px 0px" }); vakta();
}

/* ---------- Dregið niður: stjarnan vindur upp á sig, smellur þegar nóg er komið og nýju reitirnir skoppa inn ---------- */
const toga = (d) => { rot.style.setProperty("--d", d + "px"); rot.style.setProperty("--p", (d / MARK).toFixed(3)); };
function hlustaATog(e) {
  let y0 = null, d = 0;
  e.addEventListener("touchstart", (ev) => { y0 = !upptekinn && ev.touches.length === 1 && e.scrollTop <= 0 ? ev.touches[0].clientY : null; d = 0; }, { passive: true });
  e.addEventListener("touchmove", (ev) => {
    if (y0 === null) return; const dy = ev.touches[0].clientY - y0; if (!d && (dy <= 0 || !ev.cancelable)) { if (dy < 0) y0 = null; return; } if (ev.cancelable) ev.preventDefault();
    rot.classList.remove("sleppt", "buid"); d = Math.max(0.01, 170 * (1 - Math.exp(-Math.max(0, dy) / 210))); toga(d); // teygjan stífnar eftir því sem togað er lengra
    const nog = d >= MARK; if (nog !== rot.classList.contains("nog")) { rot.classList.toggle("nog", nog); if (nog) { navigator.vibrate?.(14); hljod("spil"); } }
  }, { passive: false });
  const sleppa = () => { if (y0 === null || !d) return; y0 = null; d = 0; if (rot.classList.contains("nog")) return endurhlada(); rot.classList.add("sleppt"); toga(0); };
  e.addEventListener("touchend", sleppa); e.addEventListener("touchcancel", sleppa);
}
export async function endurhlada() {
  if (upptekinn || !rot?.isConnected) return; upptekinn = true; const e = f(), her = rot, ro = rolegt(); her.classList.remove("nog", "buid"); her.classList.add("sleppt", "hledur"); toga(MARK); her.setAttribute("aria-busy", "true");
  if (!ro) [...net().children].slice(0, 18).forEach((b) => b.animate([{}, { transform: "scale(.82)", opacity: 0.25 }], { duration: 260, delay: Math.random() * 160, fill: "both", easing: "ease-in" }));
  nyttVal(); const myndir = lyklar.slice(0, 9).map((k) => reitur(k).mynd).filter(Boolean).map((m) => { const i = new Image(); i.src = myndaslod(m); return i.decode().catch(() => {}); });
  await Promise.all([bida(ro ? 150 : 700), Promise.race([Promise.all(myndir), bida(1800)])]); if (!her.isConnected) { upptekinn = false; return; }
  net().innerHTML = reitirnir(0); e.scrollTop = 0; her.classList.remove("hledur"); her.classList.add("buid"); her.removeAttribute("aria-busy"); toga(0); her.style.setProperty("--p", 1); hljod("nytt"); navigator.vibrate?.([8, 40, 18]);
  if (!ro) { const r0 = net().getBoundingClientRect(); [...net().children].slice(0, 18).forEach((b) => { const r = b.getBoundingClientRect(); b.animate([{ transform: "translateY(46px) scale(.55)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 460, delay: ((r.top - r0.top) / 260 + (r.left - r0.left) / 200) * 55, fill: "backwards", easing: "cubic-bezier(.25,1.55,.45,1)" }); }); }
  setTimeout(() => { upptekinn = false; vakta(); if (her.classList.contains("buid")) { her.classList.remove("buid", "sleppt"); toga(0); } }, 520);
}
export function reitirEfst() { const e = f(); if (!e) return; e.scrollTop > 40 ? e.scrollTo({ top: 0, behavior: rolegt() ? "auto" : "smooth" }) : endurhlada(); }
export function reitasmellur(b) { const k = b.dataset.reitur; if (!k) return false; k === "*geymt" ? opnaSkrun("", "geymt") : k === "*nytt" ? endurhlada() : opnaSkrun(k); return true; }
