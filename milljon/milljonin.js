// Milljónin: sjálfstæður leikur í ramma á #leikir/milljon (vefur/sidur.js). KVÓTI: hér er engin tenging við gagnagrunninn, hvorki lestur né skrif.
// Met, hljóðstilling og hvaða spurningar hafa komið geymast aðeins í vafranum.
(() => {
if (top === self) return location.replace("../#leikir/milljon"); // aðeins til inni á síðunni, þar er athugað hver má sjá leikinn
const svid = document.getElementById("svid"), rodd = document.getElementById("rodd"), FLOKKAR = ["Allt", ...Object.keys(MILLJON)];
const minni = { get: (k) => { try { return +localStorage.getItem("gb-milljon:" + k) || 0; } catch { return 0; } }, set: (k, v) => { try { localStorage.setItem("gb-milljon:" + k, v); } catch { /* metið geymist þá ekki */ } } };
const stokka = (l) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const kr = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".") + " kr.";
const segja = (t) => { rodd.textContent = ""; requestAnimationFrame(() => (rodd.textContent = t)); };
const syna = (h) => { svid.innerHTML = h; };
// Spurningar sem hafa komið áður fara neðst í bunkann, þær elstu þó fyrst. Tekið er aftast af bunkanum.
const sed = () => { try { return JSON.parse(localStorage.getItem("gb-milljon:sed")) || []; } catch { return []; } };
const merkja = (q) => { try { localStorage.setItem("gb-milljon:sed", JSON.stringify([...sed().filter((x) => x !== q), q])); } catch { /* þá getur hún endurtekið sig */ } };
const nyjarSidast = (l) => { const s = new Map(sed().map((q, i) => [q, i])), n = (x) => s.get(x.split("|")[0]) ?? -1; return stokka(l).sort((a, b) => n(b) - n(a)); };
const flokkar = (gogn, f) => (f === "Allt" ? Object.keys(gogn) : [f]);
let flokkur = "";
const hreinsa = () => document.querySelector(".kosning")?.remove();
function velja() {
  hreinsa();
  m = null; flokkur = ""; ljos("");
  syna(`<h1>Viltu finna milljón?</h1><div class="flokkar">${FLOKKAR.map((f) => { const v = minni.get("milljon:" + f); return `<button class="flokkur${f === "Allt" ? " allt" : ""}" data-flokkur="${f}"><span>${f}</span><small>${v ? `Met: ${kr(v)}` : ""}</small></button>`; }).join("")}</div>`); scrollTo(0, 0);
}
// Sigurvegarinn velur verðlaun, þó ekki peninga. „Nefndin“ er grín: óskin er hvorki send né geymd
const PENINGAR = /pening|mill?jon|mill?jar[ðd]|\bmill?(a|u|ur|jar[ðd].*)?\b|\bmilla?r?\b|\bkron(a|u|ur|um)\b|\bkr\b|\bkall(inn|ar|a)?\b|cash|money|monn?[iy]|\bevr(a|u|ur|um)\b|\beuro|dollar|\bpund\b|se[ðd]l|\baur|\bfe\b|storfe|fjarmagn|\blaun\b|bitcoin|rafmynt|million|þusund|\d{3}/;
function verdlaun() {
  const p = svid.querySelector(".lok p"), e = document.createElement("form"); e.className = "verdlaun"; e.noValidate = true;
  e.innerHTML = `<label for="osk">Vel gert! Hvað viltu í verðlaun?</label><div><input id="osk" maxlength="80" autocomplete="off" enterkeyhint="send" aria-describedby="oskbod"><button class="takki">Senda</button></div><p id="oskbod" role="alert"></p>`; p.after(e);
  e.addEventListener("submit", (a) => {
    a.preventDefault(); const i = e.querySelector("input"), b = e.querySelector("#oskbod"), t = i.value.trim(); if (!t) return i.focus();
    if (PENINGAR.test(t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/(\d)[. ](?=\d)/g, "$1"))) { b.textContent = "Villa! Peningar eru ekki í boði. Reyndu aftur."; e.classList.remove("villa"); void e.offsetWidth; e.classList.add("villa"); tonn(120, 0, 0.45, 0.2, "sawtooth", 80); return i.select(); }
    const s = document.createElement("p"); s.className = "nefnd"; s.setAttribute("role", "status"); s.textContent = `Ósk þín um verðlaun, „${t}“, hefur verið send til nefndar.`; e.replaceWith(s); [523, 659, 784].forEach((x, n) => tonn(x, n * 0.12, 0.5, 0.1));
  });
}
function lok(fyrirsogn, upphaed, texti) {
  const adur = minni.get("milljon:" + m.f), nytt = upphaed > adur; if (nytt) minni.set("milljon:" + m.f, upphaed); ljos("");
  syna(`<div class="lok"><h1>${fyrirsogn}</h1><div class="tala">${kr(upphaed)}</div><p>${texti}${nytt ? " Nýtt met!" : ""}</p><button class="takki" data-aftur>Spila aftur</button><button class="lina" data-velja>Velja annan flokk</button></div>`); segja(`${fyrirsogn} ${kr(upphaed)} ${texti}`); scrollTo(0, 0);
}

const UPPH = [1000, 2000, 3000, 5000, 10000, 20000, 30000, 50000, 75000, 100000, 150000, 250000, 400000, 600000, 1000000], ORYGGI = [5, 10];
let m;
function byrjaMilljon(f) {
  const sott = [0, 1, 2].map((e) => nyjarSidast(flokkar(MILLJON, f).flatMap((k) => MILLJON[k].split("\n\n")[e].split("\n"))));
  m = { f, sott, nr: 0, hjalp: { helm: 1, skipta: 1, salur: 1 } }; naestaSpurning(); scrollTo(0, 0);
}
// Klukkan gengur á fyrstu fimm spurningunum. Hún stoppar þegar svarið er læst og meðan síðan er falin.
const TIMI = 30; let tif = 0;
function klukka() {
  clearInterval(tif); if (!m || m.nr > 4) return; m.eftir = TIMI + 1.5; const nu = m, q = m.q; let t = performance.now();
  tif = setInterval(() => { const n = performance.now(), d = (n - t) / 1000; t = n; if (m !== nu || m.q !== q || m.stada) return clearInterval(tif); if (document.hidden || d > 2 || m.kosid) return;
    const adur = Math.ceil(m.eftir); m.eftir -= d; const s = Math.max(0, Math.ceil(m.eftir)), k = document.getElementById("klukka"); if (k) { k.textContent = Math.min(TIMI, s); k.style.setProperty("--e", Math.min(1, m.eftir / TIMI)); k.classList.toggle("naumt", s <= 10); }
    if (s < adur && s && s <= TIMI) HLJOD.takt(s); if (m.eftir <= 0) { clearInterval(tif); HLJOD.timinn(); lok("Tíminn rann út", tryggt(), `Rétt svar var ${m.rett}.`); } }, 200);
}
// Gyllt pappírsregn, meira eftir því sem áfanginn er stærri
function regn(n) { if (matchMedia("(prefers-reduced-motion:reduce)").matches) return; const r = document.createElement("div"); r.className = "regn"; r.innerHTML = Array.from({ length: n }, () => `<i style="left:${Math.random() * 100}%;--t:${2.4 + Math.random() * 2.2}s;--b:${Math.random() * 1.4}s;--s:${Math.random() * 900 - 450}deg;--x:${Math.random() * 120 - 60}px;--l:${["#ffc53d", "#fff", "#6f8cff", "#a77bff"][Math.floor(Math.random() * 4)]}"></i>`).join(""); document.body.append(r); setTimeout(() => r.remove(), 6200); }
// Ljósin kvikna eitt af öðru áður en leikurinn byrjar. Ýtt á skjáinn til að sleppa
function kynning(f) {
  flokkur = f; ljos("kynning"); m = null; clearInterval(tif);
  syna(`<button class="kynning" data-sleppa><span class="kl k1"></span><span class="kl k2"></span><span class="kl k3"></span><small>${f === "Allt" ? "Allir flokkar" : f}</small><strong>15 spurningar</strong><strong>1.000.000 kr.</strong><em>Ýttu til að byrja strax</em></button>`); scrollTo(0, 0); HLJOD.kynning(); segja(`${f}. Leikurinn byrjar.`);
  clearTimeout(kynning.t); kynning.t = setTimeout(() => svid.querySelector(".kynning") && byrjaMilljon(f), 3600);
}
function naestaSpurning() { const [q, ...s] = m.sott[Math.floor(m.nr / 5)].pop().split("|"); Object.assign(m, { q, rett: s[0], svor: stokka(s), ut: [], valid: null, stada: "", salur: null, kosid: false, ny: true }); merkja(q); teiknaMilljon(); klukka(); segja(q); }
const tryggt = () => { const o = ORYGGI.filter((x) => x <= m.nr).pop(); return o ? UPPH[o - 1] : 0; };
function teiknaMilljon() {
  ljos(m.stada);
  const h = (k, n) => `<button data-hjalp="${k}" ${m.hjalp[k] && !m.stada ? "" : "disabled"}>${n}</button>`;
  syna(`<div class="stada"><span>Spurning ${m.nr + 1} af 15</span><button class="hljodtakki" data-hljod aria-pressed="${!hljodAf()}">${hljodAf() ? "Hljóð af" : "Hljóð á"}</button><span class="upphaed">${kr(UPPH[m.nr])}</span></div>
<div class="threp" aria-hidden="true">${UPPH.map((_, i) => `<i class="${i < m.nr ? "b" : i === m.nr ? "n" : ""}${ORYGGI.includes(i + 1) ? " o" : ""}"></i>`).join("")}</div>
<div class="salur" aria-hidden="true">${m.nr < 5 && !m.stada ? `<b id="klukka" style="--e:${Math.min(1, (m.eftir ?? TIMI) / TIMI)}">${Math.min(TIMI, Math.ceil(m.eftir ?? TIMI))}</b>` : ""}</div>
<div class="spurn${m.ny ? " ny" : ""}"><h2>${m.q}</h2></div>
<div class="svor${m.ny ? " nyju" : ""}">${m.svor.map((s, i) => `<button class="svar${m.ut.includes(s) ? " ut" : ""}${m.stada === "laest" ? (s === m.valid ? " laest" : "") : m.stada && s === m.rett ? " rett" : m.stada && s === m.valid ? " rangt" : ""}" data-svar="${i}" aria-pressed="${s === m.valid}" ${m.stada ? "disabled" : ""}><b>${"ABCD"[i]}</b><span>${s}</span>${m.salur && !m.kosid ? `<em>${m.salur[i]}%</em>` : ""}</button>`).join("")}</div>
<div class="hjalp">${h("helm", "50:50")}${h("salur", "Spyrja salinn")}${h("skipta", "Ný spurning")}</div>
<div class="nedst">${m.stada === "laest" ? "" : m.stada ? `<button class="takki" data-afram>Áfram</button>` : m.valid ? `<button class="takki" data-laesa>Læsa svari<small>eða tvísmelltu á svarið</small></button>` : ""}</div>`); m.ny = false;
}
function hjalpa(k) {
  if (!m.hjalp[k] || m.stada) return; m.hjalp[k] = 0;
  if (k === "skipta") return naestaSpurning();
  const eftir = () => m.svor.filter((s) => !m.ut.includes(s));
  if (k === "helm") { m.ut = stokka(m.svor.filter((s) => s !== m.rett)).slice(0, 2); if (m.ut.includes(m.valid)) m.valid = null; m.salur = null; segja("Eftir standa " + eftir().join(" og ")); }
  if (k === "salur") return spyrjaSalinn();
  teiknaMilljon();
}
// Hljóðin eru búin til í vafranum, engar hljóðskrár. Stillingin geymist í símanum.
let hljomur; const hljodAf = () => minni.get("hljod:af") === 1;
function tonn(tidni, byrjun, lengd, styrkur = 0.12, tegund = "triangle", endar = tidni) {
  if (hljodAf()) return; try { hljomur ??= new AudioContext(); hljomur.resume(); const o = hljomur.createOscillator(), g = hljomur.createGain(), t0 = hljomur.currentTime + byrjun;
    o.type = tegund; o.frequency.setValueAtTime(tidni, t0); o.frequency.exponentialRampToValueAtTime(endar, t0 + lengd); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(styrkur, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + lengd); o.connect(g).connect(hljomur.destination); o.start(t0); o.stop(t0 + lengd + 0.05); } catch { /* leikurinn gengur án hljóðs */ }
}
const HLJOD = {
  laest: () => { for (let i = 0; i < 4; i++) { tonn(62, i * 0.42, 0.16, 0.5, "sine", 44); tonn(58, i * 0.42 + 0.15, 0.14, 0.35, "sine", 42); } tonn(147, 0, 1.7, 0.05, "sawtooth", 165); },
  kjosa: () => { for (let i = 0; i < 13; i++) { tonn([330, 392, 440, 494][i % 4], i * 0.21, 0.12, 0.05, "square"); if (i % 2 === 0) tonn(73, i * 0.21, 0.3, 0.3, "sine", 60); } },
  kosid: () => [294, 370, 440, 587].forEach((x) => tonn(x, 0, 1.1, 0.09)),
  rett: () => [392, 494, 587, 784].forEach((x, i) => tonn(x, i * 0.09, 0.5)), rangt: () => { tonn(196, 0, 0.5, 0.14, "sawtooth", 110); tonn(139, 0.05, 0.9, 0.16, "sawtooth", 62); },
  // Spennustefið undir klukkunni, eitt slag á sekúndu: bassi og tif í byrjun, hraðari púls síðustu 20 og hækkandi tónn síðustu 10
  takt: (s) => {
    const n = 30 - s, b = [55, 55, 65.4, 61.7][(n >> 2) % 4], a = [1, 1.2, 1.5, 1.2][n % 4]; tonn(b, 0, 0.42, 0.34, "triangle", b * 0.97); tonn(b * 4 * a, 0, 0.3, 0.05); tonn(1900, 0, 0.03, 0.03, "square");
    if (s <= 20) { tonn(b * 2, 0.5, 0.2, 0.14); tonn(b * 6 * a, 0.5, 0.18, 0.035); tonn(1400, 0.5, 0.03, 0.022, "square"); }
    if (s <= 10) { const h = 330 * 2 ** ((10 - s) / 12); tonn(h, 0, 0.9, 0.045, "sawtooth", h * 1.05); [0.25, 0.75].forEach((x) => tonn(2200, x, 0.03, 0.03, "square")); }
    if (s <= 3) tonn(880, 0, 0.35, 0.12, "triangle");
  },
  timinn: () => { [98, 147, 233].forEach((x) => tonn(x, 0, 2.6, 0.2, "triangle", x * 0.96)); tonn(740, 0, 0.5, 0.06, "sawtooth", 180); },
  kynning: () => { [[110, 0], [139, 0.7], [165, 1.4]].forEach(([x, b]) => { tonn(x, b, 2.6 - b * 0.6, 0.09, "sawtooth"); tonn(x * 4, b, 0.5, 0.06); }); [440, 554, 659, 880].forEach((x) => tonn(x, 2.3, 1.3, 0.05)); },
  sigur: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((x, i) => { tonn(x, i * 0.16, i === 6 ? 2 : 0.35, 0.1); tonn(x / 2, i * 0.16, 0.4, 0.07, "sawtooth"); }),
  threp: () => [523, 659, 784, 1047].forEach((x, i) => tonn(x, i * 0.13, i === 3 ? 1.1 : 0.3, 0.1)),
};
const ljos = (x) => { document.documentElement.dataset.s = x; };
// Salurinn er tilbúningur: á léttum spurningum veit meirihlutinn svarið, á þungum er hann oft klofinn og stundum rangur. Klukkan bíður á meðan.
function spyrjaSalinn() {
  const e = Math.floor(m.nr / 5), v = m.svor.map((s) => (m.ut.includes(s) ? 0 : s === m.rett ? [5, 2.2, 1.1][e] * (0.7 + Math.random() * 0.6) : 0.3 + Math.random())), alls = v.reduce((a, b) => a + b, 0), pr = v.map((x) => Math.round(x / alls * 100));
  pr[pr.indexOf(Math.max(...pr))] += 100 - pr.reduce((a, b) => a + b, 0); // námundun, svo summan sé alltaf 100
  const nu = m, q = m.q, lifir = () => m === nu && m.q === q && k.isConnected; m.kosid = true; m.salur = pr; teiknaMilljon();
  const k = document.createElement("div"); k.className = "kosning"; k.setAttribute("role", "dialog"); k.setAttribute("aria-label", "Salurinn kýs");
  k.innerHTML = `<div class="kjorbord"><h2>Salurinn kýs</h2><div class="sulur">${m.svor.map((s, i) => `<div class="sula${m.ut.includes(s) ? " ut" : ""}"><strong></strong><div><i></i></div><b>${"ABCD"[i]}</b></div>`).join("")}</div><button class="takki" hidden>Loka</button></div>`; document.body.append(k);
  const i = [...k.querySelectorAll("i")], t = [...k.querySelectorAll("strong")], loka = k.querySelector("button"); let n = 0; HLJOD.kjosa(); segja("Salurinn kýs.");
  const flokt = setInterval(() => { if (!lifir()) return clearInterval(flokt); i.forEach((x, j) => (x.style.height = m.ut.includes(m.svor[j]) ? 0 : 8 + Math.random() * 62 + "%")); if (++n < 13) return; clearInterval(flokt);
    k.classList.add("buin"); k.querySelector("h2").textContent = "Salurinn hefur kosið"; i.forEach((x, j) => (x.style.height = pr[j] + "%")); t.forEach((x, j) => { if (!m.ut.includes(m.svor[j])) x.textContent = pr[j] + "%"; });
    HLJOD.kosid(); loka.hidden = false; loka.focus({ preventScroll: true }); segja("Salurinn: " + m.svor.filter((s) => !m.ut.includes(s)).map((s) => `${s} ${pr[m.svor.indexOf(s)]} prósent`).join(", ")); }, 210);
  loka.onclick = () => { k.remove(); if (m === nu) { m.kosid = false; teiknaMilljon(); } };
}
// Eins og í sjónvarpssal: svarið læsist, spennan bíður í augnablik og svo kemur rétta svarið í ljós
function laesa() {
  m.stada = "laest"; HLJOD.laest(); teiknaMilljon(); segja("Svarið er læst."); const nu = m, q = m.q;
  setTimeout(() => { if (m !== nu || m.q !== q || !svid.querySelector(".svor")) return; m.stada = m.valid === m.rett ? "rett" : "rangt"; HLJOD[m.stada](); teiknaMilljon(); segja(m.stada === "rett" ? "Rétt!" : `Rangt. Rétt svar er ${m.rett}.`); svid.querySelector("[data-afram]").focus({ preventScroll: true }); }, 1600);
}
function stigi() {
  const afangi = ORYGGI.includes(m.nr + 1); ljos(afangi ? "afangi" : ""); if (afangi) { HLJOD.threp(); regn(70); }
  syna(`<h1 class="stigaheiti">${kr(UPPH[m.nr])}${afangi ? "<small>Þessi upphæð er örugg</small>" : ""}</h1><ol class="stigi">${UPPH.map((u, i) => `<li class="${i === m.nr ? "her" : i < m.nr ? "buid" : ""}${ORYGGI.includes(i + 1) ? " oruggt" : ""}"><span>${i + 1}</span>${kr(u)}</li>`).reverse().join("")}</ol><div class="nedst"><button class="takki" data-naesta>Næsta spurning</button></div>`);
  segja(`Þú ert með ${kr(UPPH[m.nr])}`); scrollTo(0, 0); svid.querySelector("[data-naesta]").focus({ preventScroll: true });
}
function afram() {
  if (m.stada === "rett") { if (m.nr < 14) return stigi(); { lok("Milljónin er þín!", 1000000, "Þú svaraðir öllum 15 spurningunum rétt."); verdlaun(); ljos("afangi"); HLJOD.sigur(); regn(160); setTimeout(() => regn(120), 2600); return; } }
  lok("Leik lokið", tryggt(), `Rétt svar var ${m.rett}.`);
}


document.getElementById("heim").onclick = () => { clearInterval(tif); clearTimeout(kynning.t); if (m || svid.querySelector(".kynning")) velja(); else parent.location.hash = "leikir"; };
let tvi = {};
svid.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b || b.disabled) return; const d = b.dataset;
  if (d.flokkur) kynning(d.flokkur);
  else if ("sleppa" in d) { clearTimeout(kynning.t); byrjaMilljon(flokkur); }
  else if ("aftur" in d) byrjaMilljon(flokkur);
  else if ("velja" in d) velja();
  else if (d.svar) {
    // Tvísmellur á sama svar er lokasvar. Skrunað er ekki fyrr en ljóst er að seinni smellurinn kom ekki, annars lenti hann á öðru svari
    const nu = performance.now(), s = m.svor[+d.svar]; clearTimeout(tvi.t); if (tvi.s === s && tvi.q === m.q && nu - tvi.n < 450) { tvi = {}; m.valid = s; return laesa(); }
    m.valid = s; tvi = { s, q: m.q, n: nu, t: setTimeout(() => svid.querySelector("[data-laesa]")?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 480) }; teiknaMilljon(); svid.querySelector(`[data-svar="${d.svar}"]`).focus({ preventScroll: true }); }
  else if (d.hjalp) hjalpa(d.hjalp);
  else if ("hljod" in d) { minni.set("hljod:af", hljodAf() ? 0 : 1); teiknaMilljon(); }
  else if ("laesa" in d) laesa();
  else if ("naesta" in d) { m.nr++; naestaSpurning(); scrollTo(0, 0); }
  else if ("afram" in d) afram();
});
velja();
})();
