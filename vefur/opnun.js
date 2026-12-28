// Opnunin á appinu: skjárinn sem sést á meðan gögnin eru sótt (merkingin er í index.html svo hann birtist strax).
// Nemandi með runu, tvo daga eða fleiri, sér logann sinn og fjöldann. Hinir sjá bikarinn. Birtist einu sinni í hverri heimsókn.
const MIN = 1100, LOGINN = 900, GEYMD = "gb-runa", hann = () => document.getElementById("opnun");
let buin = false;
const dagur = () => Math.floor(Date.now() / 86400000), dagaheiti = (n) => (n % 10 === 1 && n % 100 !== 11 ? "dagur í röð" : "dagar í röð");
export function geymaRunu(r) { try { r ? localStorage.setItem(GEYMD, JSON.stringify({ lengd: r.lengd, buid: r.buid, afangi: r.afangi, dag: dagur() })) : localStorage.removeItem(GEYMD); } catch { /* þá sést bikarinn */ } }
// Skráð var inn án þess að síðan væri opnuð upp á nýtt
export function hefjaOpnun() { const e = hann(); if (buin || !e || e.classList.contains("synd")) return; e.dataset.t = Date.now(); e.classList.add("synd"); }
function synaLoga(e, r) {
  e.classList.remove("a0", "a7", "a30", "a100"); e.classList.add("medloga", "a" + r.afangi); e.classList.toggle("logar", r.buid); e.querySelector("b").textContent = r.lengd; e.querySelector("p").textContent = dagaheiti(r.lengd);
  e.querySelector("small").textContent = r.buid ? "Dagurinn er kominn" : r.svorTelja ? (r.idag ? `${r.idag} af 10 svörum í dag` : "Tíu svör í dag og hann lifir") : "";
}
// Gögnin eru komin. r er runa nemandans (null hjá þjálfaranum). bida = staldrað aðeins við svo loginn sjáist, annars strax burt (t.d. úr tilkynningu í reel).
export function lokaOpnun(r = null, bida = false) {
  const e = hann(); if (buin || !e) return; buin = true; if (!e.classList.contains("synd")) return e.remove();
  const loginn = r?.lengd > 1, nyr = loginn && !e.classList.contains("medloga"), lidid = Date.now() - (+e.dataset.t || 0); if (loginn && (bida || !nyr)) synaLoga(e, r); else if (!loginn) e.classList.remove("medloga"), e.querySelector("p").textContent = "";
  const burt = () => { if (e.classList.contains("burt")) return; e.classList.add("burt"); setTimeout(() => e.remove(), 450); }; e.addEventListener("pointerdown", burt);
  setTimeout(burt, bida ? Math.max(MIN - lidid, nyr ? LOGINN + 300 : loginn ? LOGINN : 0, 0) : 0);
}
