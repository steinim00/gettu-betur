// Skuggabaldur: sjálfstæður leikur í ramma á #leikir/skuggabaldur (vefur/sidur.js). KVÓTI: hér er engin tenging við gagnagrunninn, hvorki lestur né skrif.
// Leikurinn (skuggagogn, skuggaheimildir, pixlar, aldir, skuggahljod, skuggalok, skuggabaldur) er sá sami og í leikir/ í Kronan-verdsaga. Þessi skrá gefur honum það sem hann þarf.
// Dagsleikir, nöfn á stigatöflu og hljóðstilling geymast aðeins í vafranum.
(() => {
if (top === self) return location.replace("../#leikir/skuggabaldur"); // aðeins til inni á síðunni, þar er athugað hver má sjá leikinn
const svid = document.getElementById("svid"), rodd = document.getElementById("rodd"); let leikur;
const minni = { get: (k) => { try { return +localStorage.getItem("leikir:" + k) || 0; } catch { return 0; } }, set: (k, v) => { try { localStorage.setItem("leikir:" + k, v); } catch { /* geymist þá ekki */ } } };
const stokka = (l) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const segja = (t) => { rodd.textContent = ""; requestAnimationFrame(() => (rodd.textContent = t)); }, syna = (h) => { svid.innerHTML = h; };
const hljodAf = () => minni.get("hljod:af") === 1;
const met = (leikur, f, v) => { const k = leikur + ":" + f, g = minni.get(k); if (v > g) minni.set(k, v); return v > g; };
window.GB = { svid, syna, segja, stokka, minni, met, hljodAf, skra: (_, l) => { leikur = l; l.byrja(); } };
svid.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && !b.disabled) leikur.smellur(b.dataset, b); });
document.getElementById("heim").onclick = () => { leikur.haetta(); parent.location.hash = "leikir"; };
})();
