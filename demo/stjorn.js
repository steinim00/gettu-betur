// Stjórnborðið í demóinu. Nemendur, próf og tölur eru sýnigögn og ekkert er sent neitt: allt gerist í vafranum.
import { stada, vista, hladaYfirlit, safnid, SYNI, blanda } from "./gogn.js";
import { framhlid, hljod, skilabod } from "./leikur.js";

const h = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const stadla = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const NEM = { Anna: { litur: "#c62b24", svarad: 412, rett: 326, dagar: 0 }, Birkir: { litur: "#2350d8", svarad: 187, rett: 131, dagar: 6 }, Sunna: { litur: "#7a2f9e", svarad: 298, rett: 251, dagar: 1 } };
const virkni = (d) => (d === 0 ? "Virk í dag" : d === 1 ? "Virk í gær" : `Óvirkur í ${d} daga`);
const PROF = [
  { id: "p1", nem: "Sunna", heiti: "Fræg skip", svor: [["Hvaða skip rakst á ísjaka árið 1912?", "Titanic", "Titanic"], ["Hvaða sænska herskip sökk 1628?", "Vasa", "Vaasa"], ["Á hvaða skipi sigldi Darwin?", "Beagle", "Bounty"], ["Hvaða skip flutti pílagrímana 1620?", "Mayflower", "Mayflower"]] },
  { id: "p2", nem: "Birkir", heiti: "Norðurlönd", svor: [["Hver er höfuðborg Færeyja?", "Þórshöfn", "Þórshöfn"], ["Í hvaða landi er Tampere?", "Finnland", "Svíþjóð"], ["Hver er höfuðborg Svíþjóðar?", "Stokkhólmur", "Stokhólmur"]] }
];
const FLIPAR = [["", "Yfirlit"], ["uthluta", "Úthluta"], ["nemendur", "Nemendur"], ["prof", "Próf"], ["aefing", "Æfing"]];
let val = { nem: "Anna", leit: "" }, aefing = null;

const smaspil = (slugs, n = 5) => `<div class="smaspil" aria-hidden="true">${slugs.slice(0, n).map((s, i, l) => `<span style="--i:${i - (Math.min(n, l.length) - 1) / 2}">${framhlid(safnid(s))}</span>`).join("")}</div>`;
const domar = (p) => (stada.prof[p.id] ??= p.svor.map(([, r, s]) => (r === s ? 1 : null)));
const obuin = () => PROF.filter((p) => !stada.profBuin.includes(p.id));

const S = {
  "": () => {
    const o = obuin(), latir = Object.entries(NEM).filter(([n, x]) => x.dagar > 3 && !stada.ytt.includes(n));
    return `<h2>Þetta bíður þín</h2><div class="bidur">${o.map((p) => `<article class="spj verkid"><div><b class="L">Próf frá ${p.nem === "Sunna" ? "Sunnu" : "Birki"}</b><p>${h(p.heiti)}, ${domar(p).filter((d) => d === null).length} svör án dóms</p></div><button class="takki" data-slod="stjorn/prof">Fara yfir</button></article>`).join("")}${latir.map(([n, x]) => `<article class="spj verkid"><div><b class="L">${n}</b><p>Hefur ekki svarað í ${x.dagar} daga</p></div><button class="takki" data-ytt="${n}">Ýta við</button></article>`).join("")}<article class="spj verkid"><div><b class="L">Næsta æfing</b><p>${aefing ? `${aefing.spurn.length} spurningar tilbúnar` : "Engir hraðapakkar dregnir"}</p></div><button class="takki" data-slod="stjorn/aefing">${aefing ? "Halda áfram" : "Draga pakka"}</button></article></div>
    <h2>Hver er með hvað á hendi</h2><div class="nemnet">${Object.entries(NEM).map(([n, x]) => `<article class="spj nemi" style="--c:${x.litur}"><div class="nemh"><b class="L">${n}</b><span>${virkni(x.dagar)}</span></div>${smaspil(stada.nem[n])}<p><b>${stada.nem[n].length}</b> spil á hendi, <b>${Math.round((x.rett / x.svarad) * 100)}%</b> rétt</p><div class="tvo"><button class="gera" data-nem="${n}">Úthluta</button><button class="gera" data-sem="${n}">Skoða sem ${n}</button></div></article>`).join("")}</div>`;
  },
  uthluta: () => `<h2>Hver á að fá spil?</h2><div class="flisar" role="group" aria-label="Nemandi">${[...Object.keys(NEM), "Allir"].map((n) => `<button data-nem="${n}" aria-pressed="${val.nem === n}">${n}</button>`).join("")}</div><h2 id="handheiti"></h2><div id="nemhond"></div><h2>Bæta við</h2><label class="sr" for="stleit">Leita í glærusöfnum</label><input id="stleit" class="leitin" type="search" placeholder="Leita í glærusöfnum" value="${h(val.leit)}"><div id="stval"></div>`,
  nemendur: () => `<h2>Liðið</h2><div class="spj toflan"><table><thead><tr><th>Nafn</th><th>Svarað</th><th>Rétt</th><th>Nákvæmni</th><th>Virkni</th><th><span class="sr">Aðgerð</span></th></tr></thead><tbody>${Object.entries(NEM).map(([n, x]) => `<tr><th scope="row" class="L">${n}</th><td data-h="Svarað">${x.svarad}</td><td data-h="Rétt">${x.rett}</td><td data-h="Nákvæmni"><span class="maelir"><i style="width:${(x.rett / x.svarad) * 100}%"></i></span>${Math.round((x.rett / x.svarad) * 100)}%</td><td data-h="Virkni">${virkni(x.dagar)}</td><td><button class="gera" data-ytt="${n}" ${stada.ytt.includes(n) ? "disabled" : ""}>${stada.ytt.includes(n) ? "Búið að ýta við" : "Ýta við"}</button></td></tr>`).join("")}</tbody></table></div>`,
  prof: () => `${obuin().map((p) => { const d = domar(p), r = d.filter((x) => x === 1).length; return `<h2>${h(p.heiti)}, ${h(p.nem)}</h2><article class="spj profid"><ol>${p.svor.map(([sp, re, sv], i) => `<li><div><b>${h(sp)}</b><p>Svar: <strong class="${d[i] === 1 ? "ok" : d[i] === 0 ? "ekki" : ""}">${h(sv)}</strong>${sv === re ? "" : `, rétt svar er ${h(re)}`}</p></div><div class="domur"><button data-dom="${p.id}/${i}/1" aria-pressed="${d[i] === 1}">Rétt</button><button data-dom="${p.id}/${i}/0" aria-pressed="${d[i] === 0}">Rangt</button></div></li>`).join("")}</ol><div class="profl"><span class="L">${r} af ${d.length} rétt</span><button class="takki" data-skila="${p.id}" ${d.includes(null) ? "disabled" : ""}>Birta fyrir nemanda</button></div></article>`; }).join("") || `<h2>Engin próf bíða</h2><p>Nemendur sjá niðurstöðurnar næst þegar þeir opna síðuna.</p>`}`,
  aefing: () => {
    if (!aefing) return `<h2>Draga hraðapakka</h2><article class="spj dragid"><p>Spurningarnar eru dregnar úr spilunum og lesnar upp á æfingunni, ein í einu.</p><button class="takki" data-aef="draga">Draga pakka</button></article>`;
    if (aefing.nr >= aefing.spurn.length) return `<h2>Pakkinn er búinn</h2><article class="spj dragid"><p class="stig L">${aefing.stig[0]} : ${aefing.stig[1]}</p><button class="takki" data-aef="draga">Draga nýjan pakka</button></article>`;
    const [t, s] = aefing.spurn[aefing.nr];
    return `<div class="upples"><div class="stigin"><button data-aef="stig0"><span>Lið A</span><b class="L">${aefing.stig[0]}</b></button><span>${aefing.nr + 1} af ${aefing.spurn.length}</span><button data-aef="stig1"><span>Lið B</span><b class="L">${aefing.stig[1]}</b></button></div><article class="spj spurnin"><p class="L">${h(t)}</p>${aefing.synt ? `<p class="svarid L">${h(s)}</p>` : `<button class="gera" data-aef="syna">Sýna svar</button>`}</article><button class="takki" data-aef="naest">Næsta spurning</button><p class="abending">Smelltu á lið til að gefa stig</p></div>`;
  }
};

export async function stjornbord(undir = "") {
  await hladaYfirlit(); const u = S[undir] ? undir : "";
  return `<div class="sttopp"><h1>Stjórnborð</h1><span class="syni">Sýnigögn</span></div><div class="flisar stfl" role="group" aria-label="Hlutar stjórnborðsins">${FLIPAR.map(([i, n]) => `<button data-slod="stjorn${i ? "/" + i : ""}" aria-pressed="${i === u}">${n}${i === "prof" && obuin().length ? ` <span class="tala">${obuin().length}</span>` : ""}</button>`).join("")}</div>${S[u]()}`;
}
const ordid = { Anna: "Önnu", Birkir: "Birkis", Sunna: "Sunnu", Allir: "allra" };
export async function teiknaUthlutun(rot) {
  const sameig = Object.values(stada.nem).reduce((a, l) => a.filter((s) => l.includes(s))), hond = val.nem === "Allir" ? sameig : stada.nem[val.nem], l = stadla(val.leit.trim());
  rot.querySelector("#handheiti").textContent = val.nem === "Allir" ? "Á hendi hjá öllum" : `Höndin hennar ${ordid[val.nem]}`.replace("hennar Birkis", "hans Birkis");
  rot.querySelector("#nemhond").innerHTML = hond.length ? `<div class="valnetid">${hond.map((s) => `<button class="valspil" data-uth="${h(s)}" aria-label="Taka ${h(safnid(s).titill)} af hendi">${framhlid(safnid(s))}<span>Taka af</span></button>`).join("")}</div>` : `<p>Engin spil enn. Veldu hér fyrir neðan.</p>`;
  const v = (await hladaYfirlit()).filter((s) => !hond.includes(s.slug) && (!l || stadla(s.titill + " " + s.flokkur).includes(l))).slice(0, 12);
  rot.querySelector("#stval").innerHTML = v.length ? `<div class="valnetid">${v.map((s) => `<button class="valspil" data-uth="${h(s.slug)}" aria-label="Setja ${h(s.titill)} á hendi">${framhlid(s)}<span>Setja á hendi</span></button>`).join("")}</div>` : "<p>Ekkert safn fannst.</p>";
}

// Skilar true ef smellurinn átti heima hér
export function stjornsmellur(b, { fara, endurteikna, rot }) {
  const d = b.dataset;
  if (d.nem) { val.nem = d.nem; if (rot.querySelector("#nemhond")) { rot.querySelectorAll("[data-nem]").forEach((x) => x.setAttribute("aria-pressed", x === b)); teiknaUthlutun(rot); } else fara("stjorn/uthluta"); return true; }
  if (d.uth) { const inn = val.nem === "Allir" ? Object.keys(NEM) : [val.nem], til = !inn.every((n) => stada.nem[n].includes(d.uth)); for (const n of inn) stada.nem[n] = til ? [...new Set([...stada.nem[n], d.uth])] : stada.nem[n].filter((s) => s !== d.uth); vista(); hljod(til ? "rett" : "spil"); teiknaUthlutun(rot); return true; }
  if (d.ytt) { stada.ytt.push(d.ytt); vista(); hljod("rett"); skilabod(`Hér færi áminning til ${ordid[d.ytt]}. Ekkert var sent.`); endurteikna(); return true; }
  if (d.dom) { const [p, i, r] = d.dom.split("/"); stada.prof[p][i] = +r; vista(); hljod(+r ? "rett" : "spil"); endurteikna(); return true; }
  if (d.skila) { stada.profBuin.push(d.skila); vista(); hljod("rett"); skilabod("Prófið er yfirfarið"); endurteikna(); return true; }
  if (d.sem) { stada.sem = d.sem; vista(); fara("heim"); return true; }
  if (d.aef) {
    if (d.aef === "draga") aefing = { spurn: blanda(Object.values(SYNI).flat()), nr: 0, stig: [0, 0], synt: false };
    else if (d.aef === "syna") aefing.synt = true; else if (d.aef === "naest") { aefing.nr++; aefing.synt = false; } else aefing.stig[+d.aef.slice(4)]++;
    hljod(d.aef.startsWith("stig") ? "rett" : "spil"); endurteikna(); return true;
  }
  return false;
}
export const stjornleit = (t, rot) => { val.leit = t; teiknaUthlutun(rot); };
