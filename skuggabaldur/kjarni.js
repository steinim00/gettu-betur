// Skuggabaldur: sjálfstæður leikur í ramma á #leikir/skuggabaldur (vefur/sidur.js). KVÓTI: hér er engin tenging við gagnagrunninn, hvorki lestur né skrif.
// Leikurinn (skuggagogn, pixlar, aldir, skuggalok, skuggabaldur) er sá sami og í leikir/ í Kronan-verdsaga. Þessi skrá gefur honum það sem hann þarf.
// Dagsleikir, nöfn á stigatöflu og hljóðstilling geymast aðeins í vafranum.
(() => {
if (top === self) return location.replace("../#leikir/skuggabaldur"); // aðeins til inni á síðunni, þar er athugað hver má sjá leikinn
const svid = document.getElementById("svid"), rodd = document.getElementById("rodd"); let leikur;
const minni = { get: (k) => { try { return +localStorage.getItem("leikir:" + k) || 0; } catch { return 0; } }, set: (k, v) => { try { localStorage.setItem("leikir:" + k, v); } catch { /* geymist þá ekki */ } } };
const stokka = (l) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const segja = (t) => { rodd.textContent = ""; requestAnimationFrame(() => (rodd.textContent = t)); }, syna = (h) => { svid.innerHTML = h; };
let hljomur; const hljodAf = () => minni.get("hljod:af") === 1;
function tonn(tidni, byrjun, lengd, styrkur = 0.12, tegund = "triangle", endar = tidni) {
  if (hljodAf()) return; try { hljomur ??= new AudioContext(); hljomur.resume(); const o = hljomur.createOscillator(), g = hljomur.createGain(), t0 = hljomur.currentTime + byrjun;
    o.type = tegund; o.frequency.setValueAtTime(tidni, t0); o.frequency.exponentialRampToValueAtTime(endar, t0 + lengd); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(styrkur, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + lengd); o.connect(g).connect(hljomur.destination); o.start(t0); o.stop(t0 + lengd + 0.05); } catch { /* leikurinn gengur án hljóðs */ }
}
window.GB = { svid, syna, segja, stokka, minni, tonn, hljodAf, skra: (_, l) => { leikur = l; l.byrja(); } };
svid.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && !b.disabled) leikur.smellur(b.dataset, b); });
document.getElementById("heim").onclick = () => { leikur.haetta(); parent.location.hash = "leikir"; };
})();
