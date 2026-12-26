// Milljónin: sjálfstæður leikur í ramma á #milljon (vefur/sidur.js). KVÓTI: hér er engin tenging við gagnagrunninn, hvorki lestur né skrif.
// Met, hljóðstilling og hvaða spurningar hafa komið geymast aðeins í vafranum.
(() => {
if (top === self) return location.replace("../#milljon"); // aðeins til inni á síðunni, þar er athugað hver má sjá leikinn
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
function velja() {
  m = null; flokkur = ""; ljos("");
  syna(`<h1>Milljónin</h1><div class="flokkar">${FLOKKAR.map((f) => { const v = minni.get("milljon:" + f); return `<button class="flokkur${f === "Allt" ? " allt" : ""}" data-flokkur="${f}"><span>${f}</span><small>${v ? `Met: ${kr(v)}` : ""}</small></button>`; }).join("")}</div>`); scrollTo(0, 0);
}
function lok(fyrirsogn, upphaed, texti) {
  const adur = minni.get("milljon:" + m.f), nytt = upphaed > adur; if (nytt) minni.set("milljon:" + m.f, upphaed); ljos("");
  syna(`<div class="lok"><h1>${fyrirsogn}</h1><div class="tala">${kr(upphaed)}</div><p>${texti}${nytt ? " Nýtt met!" : ""}</p><button class="takki" data-aftur>Spila aftur</button><button class="lina" data-velja>Velja annan flokk</button></div>`); segja(`${fyrirsogn} ${kr(upphaed)} ${texti}`); scrollTo(0, 0);
}

const UPPH = [1000, 2000, 3000, 5000, 10000, 20000, 30000, 50000, 75000, 100000, 150000, 250000, 400000, 600000, 1000000], ORYGGI = [5, 10];
let m;
function byrjaMilljon(f) {
  const sott = [0, 1, 2].map((e) => nyjarSidast(flokkar(MILLJON, f).flatMap((k) => MILLJON[k].split("\n\n")[e].split("\n"))));
  m = { f, sott, nr: 0, hjalp: { helm: 1, skipta: 1, lid: 1 } }; naestaSpurning(); scrollTo(0, 0);
}
function naestaSpurning() { const [q, ...s] = m.sott[Math.floor(m.nr / 5)].pop().split("|"); Object.assign(m, { q, rett: s[0], svor: stokka(s), ut: [], valid: null, stada: "", lid: "", ny: true }); merkja(q); teiknaMilljon(); segja(q); }
const tryggt = () => { const o = ORYGGI.filter((x) => x <= m.nr).pop(); return o ? UPPH[o - 1] : 0; };
function teiknaMilljon() {
  ljos(m.stada);
  const h = (k, n) => `<button data-hjalp="${k}" ${m.hjalp[k] && !m.stada ? "" : "disabled"}>${n}</button>`;
  syna(`<div class="stada"><span>Spurning ${m.nr + 1} af 15</span><button class="hljodtakki" data-hljod aria-pressed="${!hljodAf()}">${hljodAf() ? "Hljóð af" : "Hljóð á"}</button><span class="upphaed">${kr(UPPH[m.nr])}</span></div>
<div class="threp" aria-hidden="true">${UPPH.map((_, i) => `<i class="${i < m.nr ? "b" : i === m.nr ? "n" : ""}${ORYGGI.includes(i + 1) ? " o" : ""}"></i>`).join("")}</div>
<div class="salur" aria-hidden="true"></div>
<div class="spurn${m.ny ? " ny" : ""}"><h2>${m.q}</h2></div>
<div class="svor">${m.svor.map((s, i) => `<button class="svar${m.ut.includes(s) ? " ut" : ""}${m.stada === "laest" ? (s === m.valid ? " laest" : "") : m.stada && s === m.rett ? " rett" : m.stada && s === m.valid ? " rangt" : ""}" data-svar="${i}" aria-pressed="${s === m.valid}" ${m.stada ? "disabled" : ""}><b>${"ABCD"[i]}</b>${s}</button>`).join("")}</div>
${m.lid ? `<div class="lid">${m.lid}</div>` : ""}
<div class="hjalp">${h("helm", "50:50")}${h("lid", "Spyrja liðið")}${h("skipta", "Ný spurning")}</div>
<div class="nedst">${m.stada === "laest" ? "" : m.stada ? `<button class="takki" data-afram>Áfram</button>` : m.valid ? `<button class="takki" data-laesa>Læsa svari</button>` : m.nr ? `<button class="lina" data-haetta>Hætta með ${kr(UPPH[m.nr - 1])}</button>` : ""}</div>`); m.ny = false;
}
function hjalpa(k) {
  if (!m.hjalp[k] || m.stada) return; m.hjalp[k] = 0;
  if (k === "skipta") return naestaSpurning();
  const eftir = () => m.svor.filter((s) => !m.ut.includes(s));
  if (k === "helm") { m.ut = stokka(m.svor.filter((s) => s !== m.rett)).slice(0, 2); if (m.ut.includes(m.valid)) m.valid = null; m.lid = ""; segja("Eftir standa " + eftir().join(" og ")); }
  // Liðið er tilbúningur: hver liðsmaður hefur rétt fyrir sér með líkum sem lækka eftir því sem spurningarnar þyngjast
  if (k === "lid") { const p = [0.9, 0.7, 0.5][Math.floor(m.nr / 5)], rong = eftir().filter((s) => s !== m.rett); m.lid = ["Fyrsti", "Annar", "Þriðji"].map((n) => `${n} liðsmaður segir <b>${Math.random() < p ? m.rett : stokka(rong)[0]}</b>.`).join("<br>"); segja(m.lid.replace(/<[^>]+>/g, " ")); }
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
  rett: () => [392, 494, 587, 784].forEach((x, i) => tonn(x, i * 0.09, 0.5)), rangt: () => { tonn(196, 0, 0.5, 0.14, "sawtooth", 110); tonn(139, 0.05, 0.9, 0.16, "sawtooth", 62); },
  threp: () => [523, 659, 784, 1047].forEach((x, i) => tonn(x, i * 0.13, i === 3 ? 1.1 : 0.3, 0.1)),
};
const ljos = (x) => { document.documentElement.dataset.s = x; };
// Eins og í sjónvarpssal: svarið læsist, spennan bíður í augnablik og svo kemur rétta svarið í ljós
function laesa() {
  m.stada = "laest"; HLJOD.laest(); teiknaMilljon(); segja("Svarið er læst."); const nu = m, q = m.q;
  setTimeout(() => { if (m !== nu || m.q !== q || !svid.querySelector(".svor")) return; m.stada = m.valid === m.rett ? "rett" : "rangt"; HLJOD[m.stada](); teiknaMilljon(); segja(m.stada === "rett" ? "Rétt!" : `Rangt. Rétt svar er ${m.rett}.`); svid.querySelector("[data-afram]").focus({ preventScroll: true }); }, 1600);
}
function stigi() {
  ljos(""); if (ORYGGI.includes(m.nr + 1)) HLJOD.threp();
  syna(`<h1 class="stigaheiti">${kr(UPPH[m.nr])}</h1><ol class="stigi">${UPPH.map((u, i) => `<li class="${i === m.nr ? "her" : i < m.nr ? "buid" : ""}${ORYGGI.includes(i + 1) ? " oruggt" : ""}"><span>${i + 1}</span>${kr(u)}</li>`).reverse().join("")}</ol><div class="nedst"><button class="takki" data-naesta>Næsta spurning</button></div>`);
  segja(`Þú ert með ${kr(UPPH[m.nr])}`); scrollTo(0, 0); svid.querySelector("[data-naesta]").focus({ preventScroll: true });
}
function afram() {
  if (m.stada === "rett") { if (m.nr < 14) return stigi(); return lok("Milljónin er þín!", 1000000, "Þú svaraðir öllum 15 spurningunum rétt."); }
  lok("Leik lokið", tryggt(), `Rétt svar var ${m.rett}.`);
}


document.getElementById("heim").onclick = () => { if (m) velja(); else parent.location.hash = "heim"; };
svid.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b || b.disabled) return; const d = b.dataset;
  if (d.flokkur) byrjaMilljon((flokkur = d.flokkur));
  else if ("aftur" in d) byrjaMilljon(flokkur);
  else if ("velja" in d) velja();
  else if (d.svar) { m.valid = m.svor[+d.svar]; teiknaMilljon(); svid.querySelector("[data-laesa]").scrollIntoView({ block: "nearest" }); svid.querySelector(`[data-svar="${d.svar}"]`).focus({ preventScroll: true }); }
  else if (d.hjalp) hjalpa(d.hjalp);
  else if ("hljod" in d) { minni.set("hljod:af", hljodAf() ? 0 : 1); teiknaMilljon(); }
  else if ("laesa" in d) laesa();
  else if ("naesta" in d) { m.nr++; naestaSpurning(); scrollTo(0, 0); }
  else if ("afram" in d) afram();
  else if ("haetta" in d) lok("Vel spilað", UPPH[m.nr - 1], `Rétt svar við síðustu spurningunni var ${m.rett}.`);
});
velja();
})();
