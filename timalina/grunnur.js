// Það sem leikurinn þarf af grindinni (GB). Met og hljóðstilling geymast aðeins í vafranum.
(() => {
if (top === self) return location.replace("../#leikir/timalina"); // aðeins til inni á síðunni, þar er athugað hver má sjá leikinn
const svid = document.getElementById("svid"), rodd = document.getElementById("rodd");
const FLOKKAR = [["Allt", "allt", "#1d1a16"], ["Saga", "saga", "#c62b24"], ["Landafræði", "landafraedi", "#2350d8"], ["Menning", "menning", "#7a2f9e"], ["Raunvísindi og Náttúrufræði", "raunvisindi", "#0b7a4c"], ["Íþróttir", "ithrottir", "#c4500a"], ["Ýmislegt", "ymislegt", "#d22f6c"]];
const minni = { get: (k) => { try { return +localStorage.getItem("gb-timalina:" + k) || 0; } catch { return 0; } }, set: (k, v) => { try { localStorage.setItem("gb-timalina:" + k, v); } catch { /* metið geymist þá ekki */ } } };
const stokka = (l) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const artal = (a) => (a < 0 ? -a + " f.Kr." : String(a));
const segja = (t) => { rodd.textContent = ""; requestAnimationFrame(() => (rodd.textContent = t)); };
const syna = (h) => { svid.innerHTML = h; };
const met = (leikur, f, v) => { const k = leikur + ":" + f, g = minni.get(k); if (v > g) minni.set(k, v); return v > g; };
let hljomur; const hljodAf = () => minni.get("hljod:af") === 1;
function tonn(tidni, byrjun, lengd, styrkur = 0.12, tegund = "triangle", endar = tidni) {
  if (hljodAf()) return; try { hljomur ??= new AudioContext(); hljomur.resume(); const o = hljomur.createOscillator(), g = hljomur.createGain(), t0 = hljomur.currentTime + byrjun;
    o.type = tegund; o.frequency.setValueAtTime(tidni, t0); o.frequency.exponentialRampToValueAtTime(endar, t0 + lengd); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(styrkur, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + lengd); o.connect(g).connect(hljomur.destination); o.start(t0); o.stop(t0 + lengd + 0.05); } catch { /* leikurinn gengur án hljóðs */ }
}
let leikur, flokkur;
const lok = (fyrirsogn, tala, texti, nytt) => { syna(`<div class="lok"><h1>${fyrirsogn}</h1><div class="tala">${tala}</div><p>${texti}${nytt ? " Nýtt met!" : ""}</p><button class="takki" data-aftur>Spila aftur</button><button class="lina" data-flokkaval>Velja annan flokk</button></div>`); segja(`${fyrirsogn} ${tala} ${texti}`); scrollTo(0, 0); };
const byrja = (f) => { flokkur = f; scrollTo(0, 0); leikur.byrja(f); }, valmynd = () => { leikur.haetta(); flokkur = null; scrollTo(0, 0); leikur.valmynd(); };
svid.addEventListener("click", (e) => {
  const b = e.target.closest("button, [data-spil]"); if (!b || b.disabled) return; const d = b.dataset;
  if (d.flokkur) byrja(d.flokkur); else if ("aftur" in d) byrja(flokkur); else if ("flokkaval" in d) valmynd(); else leikur.smellur(d, b);
});
document.getElementById("heim").onclick = () => { if (flokkur) valmynd(); else parent.location.hash = "leikir"; };
window.GB = { svid, syna, segja, stokka, met, lok, minni, artal, tonn, hljodAf, FLOKKAR, skra: (id, l) => { leikur = l; queueMicrotask(valmynd); } };
})();
