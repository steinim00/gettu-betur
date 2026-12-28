// Opnunin á appinu: skjárinn sem sést á meðan gögnin eru sótt (merkingin er í index.html svo hann birtist strax).
// Nemandi með runu, tvo daga eða fleiri, sér logann sinn og fjöldann. Hinir sjá aðeins teikninguna og stikuna. Birtist einu sinni í hverri heimsókn.
const MIN = 1500, LOGINN = 900, GEYMD = "gb-runa", hann = () => document.getElementById("opnun");
let buin = false;
const dagur = () => Math.floor(Date.now() / 86400000), dagaheiti = (n) => (n % 10 === 1 && n % 100 !== 11 ? "dagur í röð" : "dagar í röð");
export function geymaRunu(r) { try { r ? localStorage.setItem(GEYMD, JSON.stringify({ lengd: r.lengd, buid: r.buid, afangi: r.afangi, vika: r.vika, dag: dagur() })) : localStorage.removeItem(GEYMD); } catch { /* þá sést bikarinn */ } }
// Skráð var inn án þess að síðan væri opnuð upp á nýtt
export function hefjaOpnun() { const e = hann(); if (buin || !e || e.classList.contains("synd")) return; e.dataset.t = Date.now(); e.classList.add("synd"); }
function synaLoga(e, r) {
  const adur = e.querySelector("b").textContent; if (adur !== String(r.lengd)) e.classList.add("haekkar"); // talan skoppar þegar hún breytist
  e.querySelectorAll("li").forEach((x, i) => (x.className = r.vika[i]));
  e.classList.remove("a0", "a7", "a30", "a100"); e.classList.add("medloga", "a" + r.afangi); e.classList.toggle("logar", r.buid); e.querySelector("b").textContent = r.lengd; e.querySelector("span").textContent = dagaheiti(r.lengd);
  if (r.buid || r.svorTelja) e.querySelector("p").textContent = r.buid ? "Dagurinn er kominn. Loginn er sáttur." : r.idag ? `${r.idag} af 10 svörum komin. Áfram!` : "Tíu svör í dag og loginn blossar upp";
}
// Gögnin eru komin. r er runa nemandans (null hjá þjálfaranum). bida = staldrað aðeins við svo loginn sjáist, annars strax burt (t.d. úr tilkynningu í reel).
export function lokaOpnun(r = null, bida = false) {
  const e = hann(); if (buin || !e) return; buin = true; if (!e.classList.contains("synd")) return e.remove();
  const loginn = r?.lengd > 1, nyr = loginn && !e.classList.contains("medloga"), lidid = Date.now() - (+e.dataset.t || 0); if (loginn && (bida || !nyr)) synaLoga(e, r); else if (!loginn) e.classList.remove("medloga");
  const fylla = () => { e.dataset.p = 1; e.style.setProperty("--p", "100%"); e.querySelector("em").textContent = "100%"; };
  const burt = () => { if (e.classList.contains("burt")) return; e.classList.add("burt"); setTimeout(() => e.remove(), 450); }; e.addEventListener("pointerdown", burt);
  const bid = bida ? Math.max(MIN - lidid, nyr ? LOGINN + 300 : loginn ? LOGINN : 300) : 0; setTimeout(fylla, Math.max(0, bid - 350)); setTimeout(burt, bid);
}
