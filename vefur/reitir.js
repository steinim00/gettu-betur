// Reitirnir í Explore: myndbönd og leikir hlið við hlið, eins og leitarsíðan í Instagram. Ýtt er á reit til að opna hann í fullum skjá,
// og dregið er niður til að fá nýja. KVÓTI: allt kemur úr opnum skrám og ekkert er lesið úr gagnagrunninum eða skrifað í hann.
import { myndaslod, ROT } from "./gogn.js";
import { hljod } from "./leikur.js";
import { saekjaMynd, saekjaBrot, brotaslod } from "./myndir.js";
import { ros } from "./teikningar.js";
import { undirbuaSkrun, veljaMyndbond, fjoldiMyndbanda, reitur, reitaspil, opnaSkrun, tengjaReiti, kikja, haettaKikja, geymaKikk, erGeymdur, sendaKikk } from "./skrun.js";

const h = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const TAKN = { leita: '<path fill-rule="evenodd" d="M10 1a9 9 0 0 1 7.200 14.400l6 6-2.300 2.300-6-6A9 9 0 1 1 10 1zm0 3.200a5.800 5.800 0 1 0 0 11.600 5.800 5.800 0 0 0 0-11.600z"/>', geymt: '<path d="M12 21.500 3 12.500a5.800 5.800 0 0 1 9-7.200 5.800 5.800 0 0 1 9 7.200z"/>', senda: '<path d="M13 3l9 8.500-9 8.500v-5c-5 0-8 1.500-11 5 .5-7 4-11.500 11-12z"/>', opna: '<path d="M3 3h8v3.500H6.500V11H3zM13 3h8v8h-3.500V6.500H13zM3 13h3.500v4.500H11V21H3zM17.500 13H21v8h-8v-3.500h4.500z"/>', nytt: '<path d="M12 4a8 8 0 1 1-7.700 5.800l2.900.8A5 5 0 1 0 12 7v4L5.500 5.500 12 0z"/>' };
const takn = (n) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${TAKN[n]}</svg>`;
const MARK = 84, rolegt = () => matchMedia("(prefers-reduced-motion: reduce)").matches, bida = (ms) => new Promise((r) => setTimeout(r, ms));

let rot = null, leikir = [], uid = null, lotur = [], adur = [], hlid = 0, efst = 0, upptekinn = false; // lotur og efst lifa á milli heimsókna, svo maður lendi á sama stað þegar spilaranum er lokað
const f = () => rot?.querySelector(".rtflaedi"), net = () => rot?.querySelector(".rtnet");
// Hver lota er sjö heilar raðir: einn stór reitur með tveimur við hliðina og svo sex raðir. Í fyrstu lotunni fær hver leikur háan reit, til skiptis vinstra og hægra megin, svo þeir sjáist allir fljótt.
const lyklar = () => lotur.flat(), naestaLota = (komin) => veljaMyndbond(lotur.length || !leikir.length ? 21 : leikir.length * 10, komin);
const nyttVal = () => { adur = [...adur, ...lyklar()].slice(-120); lotur = []; lotur = [naestaLota(adur)]; hlid = Math.random() < 0.5 ? 0 : 1; efst = 0; };
// Textinn er í sama letri og í myndbandinu sjálfu og situr á svipuðum stað, svo reiturinn lítur út eins og rammi úr því
function myndreitur(k, fljott, stor = false) {
  const r = reitur(k), sess = [...k].reduce((a, c) => a + c.charCodeAt(0), 0) % 3; return `<button data-reitur="${h(k)}" class="${stor ? "stor" : ""} ${r.fela ? "fela" : ""}"><img class="m" src="${h(myndaslod(r.mynd))}" alt="" ${fljott ? "" : 'loading="lazy"'} decoding="async" style="object-position:${r.midja}% 25%">${r.fela ? '<i class="L">?</i>' : ""}<span class="t s${sess} r-${r.letur}"><span>${h(r.krokur)}</span></span></button>`;
}
// Leikirnir eru háir reitir eins og reels í Instagram, með stuttri hljóðlausri kitlu úr leiknum (vefur/kitlur, tekin upp úr leiknum sjálfum)
const leikreitur = ([slod, nafn]) => `<button class="rtleikur" data-slod="leikir/${slod}"><video src="${ROT}vefur/kitlur/${slod}.mp4" poster="${ROT}vefur/kitlur/${slod}.jpg" muted loop playsinline preload="none"></video><span class="L">${h(nafn)}</span></button>`;
function lotan(nr) {
  const m = (k) => myndreitur(k, !nr), allir = (k) => k.map(m).join(""), rod = (stor, a, b, hinum) => (hinum % 2 ? m(a) + stor + m(b) : stor + m(a) + m(b));
  if (!nr && leikir.length) return leikir.map((l, i) => { const k = lotur[0].slice(i * 10, i * 10 + 10), til = (hlid + i) % 2 ? 2 : 0; return allir(k.slice(0, til)) + leikreitur(l) + allir(k.slice(til)); }).join("");
  const [stor, a, b, ...rest] = lotur[nr]; return rod(myndreitur(stor, !nr, true), a, b, hlid + nr) + rest.map(m).join("");
}

export async function reitasida(l) {
  const u = await undirbuaSkrun(); leikir = l; if (uid !== u || !lotur.length) { uid = u; adur = []; lotur = []; nyttVal(); }
  return `<div id="skreitir"><h1 class="sr">Explore</h1><div class="rthaus"><button class="rtleit" data-sk="leit">${takn("leita")}Leita</button><button data-reitur="*geymt" aria-label="Geymt">${takn("geymt")}</button><button class="rtnytt" data-reitur="*nytt">${takn("nytt")}Nýtt efni</button></div><div class="rtflaedi" tabindex="-1"><div class="rttog" aria-hidden="true"><b><svg viewBox="0 0 100 100">${ros(50, 50, 48, "#ffcb1f")}</svg></b></div><div class="rtinni"><div class="rtnet">${lotur.map((x, i) => lotan(i)).join("")}</div><div class="rtfotur"></div></div></div><div class="skleit" role="dialog" aria-modal="true" aria-label="Leita að myndbandi" hidden></div></div>`;
}
// Fleiri reitir bætast við áður en komið er neðst. Vörðurinn er endurræstur í hvert sinn, annars þegir hann ef botninn er enn í færi.
let vord = null; const vakta = () => { const b = rot?.querySelector(".rtfotur"); if (vord && b) { vord.unobserve(b); vord.observe(b); } };
function baetaVid() { const komin = lyklar(); if (upptekinn || komin.length > fjoldiMyndbanda() - 21) return; lotur.push(naestaLota(komin)); net().insertAdjacentHTML("beforeend", lotan(lotur.length - 1)); vakta(); }
export function raesaReitir(sida) {
  rot = sida.querySelector("#skreitir"); if (!rot) return; upptekinn = false; tengjaReiti(rot); const e = f(); e.scrollTop = efst; e.addEventListener("scroll", () => { if (e.isConnected) efst = e.scrollTop; }, { passive: true }); hlustaATog(e); hlustaAHald(e); byrjaSpil();
  vord?.disconnect(); vord = new IntersectionObserver((l) => l.at(-1).isIntersecting && baetaVid(), { root: e, rootMargin: "0px 0px 1400px 0px" }); vakta();
}

/* ---------- Dregið niður: stjarnan vindur upp á sig, smellur þegar nóg er komið og nýju reitirnir skoppa inn ---------- */
const toga = (d) => { rot.style.setProperty("--d", d + "px"); rot.style.setProperty("--p", (d / MARK).toFixed(3)); };
function hlustaATog(e) {
  let y0 = null, d = 0;
  e.addEventListener("touchstart", (ev) => { y0 = !upptekinn && ev.touches.length === 1 && e.scrollTop <= 0 ? ev.touches[0].clientY : null; d = 0; }, { passive: true });
  e.addEventListener("touchmove", (ev) => {
    if (hald?.opid) { y0 = null; return; } if (y0 === null) return; const dy = ev.touches[0].clientY - y0; if (!d && (dy <= 0 || !ev.cancelable)) { if (dy < 0) y0 = null; return; } if (ev.cancelable) ev.preventDefault();
    rot.classList.remove("sleppt", "buid"); d = Math.max(0.01, 170 * (1 - Math.exp(-Math.max(0, dy) / 210))); toga(d); // teygjan stífnar eftir því sem togað er lengra
    const nog = d >= MARK; if (nog !== rot.classList.contains("nog")) { rot.classList.toggle("nog", nog); if (nog) { navigator.vibrate?.(14); hljod("spil"); } }
  }, { passive: false });
  const sleppa = () => { if (y0 === null || !d) return; y0 = null; d = 0; if (rot.classList.contains("nog")) return endurhlada(); rot.classList.add("sleppt"); toga(0); };
  e.addEventListener("touchend", sleppa); e.addEventListener("touchcancel", sleppa);
}
export async function endurhlada() {
  if (upptekinn || !rot?.isConnected) return; upptekinn = true; haettaSpili(); const e = f(), her = rot, ro = rolegt(); her.classList.remove("nog", "buid"); her.classList.add("sleppt", "hledur"); toga(MARK); her.setAttribute("aria-busy", "true");
  if (!ro) [...net().children].slice(0, 18).forEach((b) => b.animate([{}, { transform: "scale(.82)", opacity: 0.25 }], { duration: 260, delay: Math.random() * 160, fill: "both", easing: "ease-in" }));
  nyttVal(); const myndir = lotur[0].slice(0, 9).map((k) => reitur(k).mynd).filter(Boolean).map((m) => { const i = new Image(); i.src = myndaslod(m); return i.decode().catch(() => {}); });
  await Promise.all([bida(ro ? 150 : 700), Promise.race([Promise.all(myndir), bida(1800)])]); if (!her.isConnected) { upptekinn = false; return; }
  net().innerHTML = lotan(0); e.scrollTop = 0; her.classList.remove("hledur"); her.classList.add("buid"); her.removeAttribute("aria-busy"); toga(0); her.style.setProperty("--p", 1); hljod("nytt"); navigator.vibrate?.([8, 40, 18]);
  if (!ro) { const r0 = net().getBoundingClientRect(); [...net().children].slice(0, 18).forEach((b) => { const r = b.getBoundingClientRect(); b.animate([{ transform: "translateY(46px) scale(.55)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 460, delay: ((r.top - r0.top) / 260 + (r.left - r0.left) / 200) * 55, fill: "backwards", easing: "cubic-bezier(.25,1.55,.45,1)" }); }); }
  setTimeout(() => { upptekinn = false; vakta(); if (her.classList.contains("buid")) { her.classList.remove("buid", "sleppt"); toga(0); } }, 520);
}

/* ---------- Tveir reitir á skjánum spilast sjálfir, valdir af handahófi: myndirnar úr myndbandinu renna hjá án hljóðs og svo taka aðrir við ---------- */
let spil = new Set(), spiltimi = 0, sidast = [];
const maSpila = () => rot?.isConnected && !document.hidden && !upptekinn && !hald?.opid && !rolegt() && !navigator.connection?.saveData && rot.querySelector(".skleit").hidden;
function byrjaSpil() { clearInterval(spiltimi); spil.clear(); spiltimi = setInterval(() => { if (!rot?.isConnected) return clearInterval(spiltimi); kitlur(); if (maSpila()) { if (spil.size < 2) velja(); } else haettaSpili(); }, 700); }
// Kitlurnar á leikjareitunum spilast á meðan þeir sjást
function kitlur() { rot.querySelectorAll(".rtleikur video").forEach((v) => { if (maSpila() && sest(v.parentElement)) { v.muted = true; if (v.paused) v.play().catch(() => {}); } else v.pause(); }); }
function haettaSpili() { for (const s of spil) s.haett = true; spil.clear(); rot?.querySelectorAll(".rtlif").forEach((e) => e.remove()); }
const sest = (b) => { const r = b.getBoundingClientRect(), k = f().getBoundingClientRect(), y = Math.min(r.bottom, k.bottom) - Math.max(r.top, k.top); return y > r.height * 0.7; };
function velja() {
  const l = [...net().querySelectorAll("[data-reitur]")].filter((b) => !b.querySelector(".rtlif") && !sidast.includes(b.dataset.reitur) && sest(b) && reitaspil(b.dataset.reitur).length > 2); if (!l.length) { sidast = []; return; }
  const b = l[Math.floor(Math.random() * l.length)]; sidast = [...sidast, b.dataset.reitur].slice(-6); spila(b);
}
async function spila(b) {
  const s = { haett: false }, lag = document.createElement("span"), efni = reitaspil(b.dataset.reitur); lag.className = "rtlif"; spil.add(s); b.querySelector("img.m").after(lag);
  const lifir = () => !s.haett && b.isConnected && maSpila() && sest(b);
  for (const [i, x] of [...efni.slice(1), efni[0]].entries()) { // forsíðumyndin sést þegar, svo byrjað er á þeirri næstu
    if (x.brot) saekjaBrot(x.m); await Promise.race([saekjaMynd(x.kyrr)?.klar.catch(() => {}), bida(2500)]); if (!lifir()) break;
    const e = document.createElement(x.brot ? "video" : "img"); if (x.brot) { e.muted = e.loop = e.playsInline = true; e.setAttribute("muted", ""); e.setAttribute("playsinline", ""); e.poster = myndaslod(x.kyrr); } else e.alt = "";
    e.src = x.brot ? brotaslod(x.m) : myndaslod(x.m); e.style.objectPosition = `${x.midja}% 25%`; e.className = i % 2 ? "ut" : "inn"; lag.append(e); if (x.brot) e.play().catch(() => {}); await bida(x.brot ? 3200 : 1500); while (lag.childElementCount > 1) lag.firstChild.remove(); if (!lifir()) break;
  }
  if (lag.isConnected && !rolegt()) await lag.animate([{ opacity: 1 }, { opacity: 0 }], 300).finished.catch(() => {}); lag.remove(); spil.delete(s);
}

/* ---------- Haldið inni: myndbandið spilast í spjaldi á meðan. Rennt er á hnapp og sleppt til að velja hann, annars lokast spjaldið ---------- */
let hald = null, gleypa = false;
function hlustaAHald(e) {
  const byrja = (b, x, y) => { haettaHaldi(); if (!b || upptekinn) return; const k = b.dataset.reitur; hald = { b, k, x, y, opid: false }; b.classList.add("haldid"); hald.t = setTimeout(opna, 330); };
  const hreyfa = (x, y) => { if (!hald) return; if (!hald.opid) { if (Math.hypot(x - hald.x, y - hald.y) > 9) haettaHaldi(); return; } const t = document.elementFromPoint(x, y)?.closest?.("[data-kikk]") || null; if (t !== hald.val) { hald.val?.classList.remove("a"); t?.classList.add("a"); hald.val = t; if (t) { navigator.vibrate?.(8); hljod("spil"); } } };
  const sleppa = (ev) => { if (!hald) return; if (!hald.opid) return haettaHaldi(); ev.cancelable && ev.preventDefault(); gleypa = true; setTimeout(() => (gleypa = false), 350); const { val, x_, k } = hald, g = val?.dataset.kikk; if (g === "geyma" && x_) geymaKikk(x_); if (g === "senda" && x_) sendaKikk(x_); loka(g === "opna"); if (g === "opna") opnaSkrun(k); };
  const reit = (ev) => ev.target.closest?.(".rtnet [data-reitur]");
  e.addEventListener("touchstart", (ev) => (ev.touches.length === 1 ? byrja(reit(ev), ev.touches[0].clientX, ev.touches[0].clientY) : hald?.opid || haettaHaldi()), { passive: true });
  e.addEventListener("touchmove", (ev) => { if (hald?.opid && ev.cancelable) ev.preventDefault(); hreyfa(ev.touches[0].clientX, ev.touches[0].clientY); }, { passive: false });
  e.addEventListener("touchend", sleppa); e.addEventListener("touchcancel", () => (hald?.opid ? loka() : haettaHaldi())); e.addEventListener("scroll", () => hald && !hald.opid && haettaHaldi(), { passive: true });
  e.addEventListener("mousedown", (ev) => { if (ev.button || !matchMedia("(hover:hover)").matches || !reit(ev)) return; byrja(reit(ev), ev.clientX, ev.clientY); const m = (z) => hreyfa(z.clientX, z.clientY), u = (z) => { removeEventListener("mousemove", m); removeEventListener("mouseup", u); sleppa(z); }; addEventListener("mousemove", m); addEventListener("mouseup", u); });
  rot.addEventListener("contextmenu", (ev) => { if (ev.target.closest(".rtnet, .kikk")) ev.preventDefault(); }); rot.addEventListener("dragstart", (ev) => ev.preventDefault());
}
function haettaHaldi() { if (!hald || hald.opid) return; clearTimeout(hald.t); hald.b.classList.remove("haldid"); hald = null; }
addEventListener("click", (e) => { if (gleypa) { gleypa = false; e.preventDefault(); e.stopPropagation(); } }, true); // smellurinn sem fylgir sleppingunni opnar ekki reitinn
addEventListener("hashchange", () => { if (hald) { clearTimeout(hald.t); hald = null; } });
// Spjaldið stækkar út úr reitnum og fer aftur ofan í hann
function hreyfing(b, s) { const r = b.getBoundingClientRect(), q = s.getBoundingClientRect(); return `translate(${r.left + r.width / 2 - q.left - q.width / 2}px,${r.top + r.height / 2 - q.top - q.height / 2}px) scale(${r.width / q.width},${r.height / q.height})`; }
async function opna() {
  const o = hald; if (!o || !rot?.isConnected) return; o.opid = true; haettaSpili(); o.b.classList.remove("haldid"); navigator.vibrate?.(18); hljod("spil"); const r = reitur(o.k);
  o.e = document.createElement("div"); o.e.className = "kikk"; o.e.innerHTML = `<div class="kspjald"><div class="kinni">${r.mynd ? `<img src="${h(myndaslod(r.mynd))}" alt="" style="object-position:${r.midja}% 25%">` : ""}</div></div><div class="kval">${[["geyma", "geymt", "Geyma"], ["senda", "senda", "Deila"], ["opna", "opna", "Opna"]].map(([i, t, n]) => `<span data-kikk="${i}">${takn(t)}<b>${n}</b></span>`).join("")}</div>`; rot.append(o.e);
  const s = o.e.querySelector(".kspjald"); if (!rolegt()) { s.animate([{ transform: hreyfing(o.b, s) }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(.25,1.4,.45,1)" }); }
  try { o.x_ = await kikja(o.k, o.e.querySelector(".kinni")); if (o.x_ && erGeymdur(o.x_)) o.e.querySelector("[data-kikk=geyma]").classList.add("er"); } catch (v) { console.error(v); }
}
function loka(strax = false) {
  const o = hald; hald = null; if (!o?.e) return; haettaKikja(); const s = o.e.querySelector(".kspjald"); o.e.classList.add("lokar"); if (strax || rolegt() || !o.b.isConnected) return o.e.remove();
  s.animate([{ transform: "none", opacity: 1 }, { transform: hreyfing(o.b, s), opacity: 0.4 }], { duration: 200, easing: "cubic-bezier(.5,0,.8,.4)", fill: "forwards" }).finished.catch(() => {}).then(() => o.e.remove());
}
document.addEventListener("visibilitychange", () => document.hidden && hald?.opid && loka(true));

export function reitirEfst() { const e = f(); if (!e) return; e.scrollTop > 40 ? e.scrollTo({ top: 0, behavior: rolegt() ? "auto" : "smooth" }) : endurhlada(); }
export function reitasmellur(b) { const k = b.dataset.reitur; if (!k) return false; k === "*geymt" ? opnaSkrun("", "geymt") : k === "*nytt" ? endurhlada() : opnaSkrun(k); return true; }
