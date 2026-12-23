// Æfing, eins og á stjórnborðinu: draga hraðapakka, lesa langan lista upp, ýta á „Síðasta“ og fara svo yfir.
import { stada, vista, alvoru, SYNI, biolisti, hverEr } from "./gogn.js";
import { nemspil } from "./nemspil.js";
import { hljod, skilabod } from "./leikur.js";
import { draga, lesaSogu, PAKKI, SEK } from "./aefingaval.js";

const h = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const idag = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const dagur = (s) => { const [, m, d] = (s || "").split("-"); return d ? `${+d}. ${["jan", "feb", "mars", "apríl", "maí", "júní", "júlí", "ágúst", "sept", "okt", "nóv", "des"][m - 1]}` : ""; };
const minsek = (s) => `${Math.floor(Math.abs(s) / 60)}:${String(Math.abs(s) % 60).padStart(2, "0")}`;
const ae = () => (stada.aef ??= { dags: idag(), maettir: [], pakkar: 10, listi: [], umferd: 1, minnis: [] });
const lidid = () => alvoru?.lidsmenn || [{ id: "s1", nafn: "Anna" }, { id: "s2", nafn: "Birkir" }, { id: "s3", nafn: "Sunna" }];
const saga = () => [...(alvoru?.saga || []), ...stada.aefSaga];
let syni, leit = "", stadan = "";
export async function banki() {
  if (alvoru?.hradi.length) return alvoru.hradi;
  return (syni ??= [...Object.values(SYNI).flat().map(([t, s]) => [t, s]), ...(await hverEr()).map((x) => [x.sp, x.sv]), ...(await biolisti()).map((m) => [`Hvaða ár kom kvikmyndin ${m.titill} út?`, String(m.ar)])].map(([texti, svar], i) => ({ id: "syni" + i, texti, svar })));
}
const omerktar = () => ae().listi.filter((s) => s.rett === null).length;

// Stafli af hraðapakkaspilum, eitt á hvern pakka
const stafli = (n) => Array.from({ length: n }, (_, i) => `<i style="--i:${i - (n - 1) / 2};--n:${n}"><svg viewBox="0 0 24 24"><path d="M14 0 3 14h7l-2 10L21 9h-8z"/></svg></i>`).join("");
export async function aefingSida() {
  const a = ae(), b = await banki(), sg = lesaSogu(saga()), merkt = a.listi.length - omerktar();
  return `<section class="aefbord"><div class="aefefst"><h2>Hverjir mættu?</h2><label class="aedagur"><span class="sr">Dagsetning</span><b class="L" id="aedagur">${h(dagur(a.dags))}</b><input type="date" id="aedags" value="${h(a.dags)}"></label></div>
      <div class="nemrod">${lidid().map((l) => nemspil(l.nafn, a.maettir.includes(l.id), `data-ae="maett" data-id="${h(l.id)}"`, "Mætt")).join("")}</div>
      <h2>Hvað marga hraðapakka?</h2>
      <div class="pakkaval"><button class="hringur" data-ae="pakkar" data-d="-1" aria-label="Einum færri">–</button><div class="pakkar" id="pakkastafli" aria-hidden="true">${stafli(a.pakkar)}</div><button class="hringur" data-ae="pakkar" data-d="1" aria-label="Einum fleiri">+</button><p><b class="L" id="aepakkar" aria-live="polite">${a.pakkar}</b><span id="aefjoldi">${a.pakkar * PAKKI} spurningar</span></p></div></section>
    <div class="aefbar"><p role="status">${h(stadan) || `${b.length} spurningar í bankanum.${sg.missir.length ? ` ${sg.missir.length} náðust ekki síðast og koma sjálfkrafa með.` : ""}`}</p><div>${omerktar() ? `<button class="takki" data-ae="byrja">${merkt ? "Halda áfram að lesa" : "Byrja æfingu"}</button>` : ""}<button class="${omerktar() ? "lina-takki" : "takki"}" data-ae="draga">${a.listi.length ? "Sækja fleiri" : "Sækja pakka"}</button>${merkt ? '<button class="lina-takki" data-ae="vista">Vista æfingu</button>' : ""}<button class="textatakki" data-ae="missir">Bæta við þeim sem náðust ekki</button>${a.listi.length ? '<button class="textatakki" data-ae="hreinsa">Hreinsa</button>' : ""}</div></div>
    <h2>Minnisblað</h2><article class="gulmidi"><ul class="minnisl">${a.minnis.map((m, i) => `<li><button data-ae="minnis" data-id="${i}" aria-pressed="${m.b}">${h(m.t)}</button></li>`).join("")}</ul><form id="aeminnis"><label class="sr" for="aenytt">Nýtt atriði</label><input id="aenytt" placeholder="Skrifaðu og ýttu á Enter" autocomplete="off" enterkeyhint="done"></form></article>
    <h2>Spurningar á æfingunni${a.listi.length ? `, ${a.listi.length}` : ""}</h2><label class="sr" for="aeleit">Leita að spurningu</label><input id="aeleit" class="leitin" type="search" placeholder="Leita að spurningu til að bæta við" value="${h(leit)}"><div id="aefundid"></div>
    ${a.listi.length ? `<article class="spj aelisti"><ol>${a.listi.slice(0, 30).map((s, i) => `<li class="${s.rett === null ? "" : s.rett ? "ja" : "nei"}"><span>${h(s.texti)} <b>${h(s.svar)}</b></span><button data-ae="taka" data-id="${i}" aria-label="Taka spurninguna af listanum">Taka af</button></li>`).join("")}</ol>${a.listi.length > 30 ? `<p>og ${a.listi.length - 30} í viðbót</p>` : ""}</article>` : "<p>Engar enn. Sæktu hraðapakka.</p>"}
    <h2>Fyrri æfingar</h2>${saga().length ? `<div class="spj toflan"><table><thead><tr><th>Dagur</th><th>Mættu</th><th>Spurningar</th><th>Réttar</th></tr></thead><tbody>${saga().slice(-12).reverse().map((x) => { const r = x.spurningar.filter((s) => s.rett).length; return `<tr><th scope="row" class="L">${h(dagur(x.dags))}</th><td data-h="Mættu">${h(x.maettir.map((id) => lidid().find((l) => l.id === id)?.nafn).filter(Boolean).join(", ")) || "–"}</td><td data-h="Spurningar">${x.spurningar.length}</td><td data-h="Réttar">${r} (${Math.round((r / Math.max(1, x.spurningar.length)) * 100)}%)</td></tr>`; }).join("")}</tbody></table></div>` : "<p>Æfingar sem þú vistar hér birtast á þessum lista.</p>"}`;
}

/* ---------- Upplestur og yfirferð ---------- */
let el, byrjun = 0, lok = 0, t0 = 0, notad = 0, klukka = null;
const L = () => ae().listi;
const stodva = () => { if (klukka) notad = Math.round((Date.now() - t0) / 1000); clearInterval(klukka); klukka = null; };
function tif() { const b = el?.querySelector("#uptimi"); if (!b) return; if (!t0) { b.textContent = minsek(SEK); b.className = ""; return; } const e = Math.ceil(SEK - (Date.now() - t0) / 1000); b.textContent = (e < 0 ? "+" : "") + minsek(e); b.className = e <= 0 ? "buid" : e <= 10 ? "lagt" : "gengur"; }
const rod = (s, nr, hnappar, k = "") => `<li class="${k}"><span class="nr">${nr}</span><div><p class="sp1">${h(s.texti)}</p><p class="sv1">${h(s.svar) || "(ekkert svar skráð)"}</p></div>${hnappar}</li>`;
function lestur() {
  lok = 0; const l = L().slice(byrjun);
  el.innerHTML = `<header><b class="L">Hraðapakki ${ae().umferd}</b><button id="uptimi" data-up="klukka" aria-label="Klukka"></button><button data-up="loka">Loka</button></header><div class="upefni"><p class="uphjalp">Lestu niður listann. Ýttu á „Síðasta“ við síðustu spurninguna sem þú last.</p><ol>${l.map((s, i) => rod(s, i + 1, `<button class="sidasta" data-up="sidasta" data-i="${i}">Síðasta</button>`) + ((i + 1) % PAKKI === 0 && i + 1 < l.length ? `<li class="skil">${i + 1} spurningar</li>` : "")).join("")}</ol></div>`; tif();
}
function yfirferd() {
  const l = L().slice(byrjun, lok), eftir = l.filter((s) => s.rett === null).length, fleiri = L().length - lok, skrun = el.querySelector(".upefni")?.dataset.yfir ? el.querySelector(".upefni").scrollTop : 0;
  el.innerHTML = `<header><b class="L">Yfirferð, pakki ${ae().umferd}</b><span class="upstig">${eftir ? `${eftir} eftir` : `${l.filter((s) => s.rett).length} af ${l.length} rétt`}</span><button data-up="loka">Loka</button></header><div class="upefni" data-yfir="1"><div class="upyfir"><h2>${l.length} spurningar lesnar${notad ? ` á ${minsek(notad)}` : ""}</h2><div><button class="gera" data-up="allar" data-r="1" ${eftir ? "" : "disabled"}>Allar ómerktar rétt</button><button class="gera" data-up="allar" data-r="0" ${eftir ? "" : "disabled"}>Allar ómerktar náðust ekki</button></div></div><ol>${l.map((s, i) => rod(s, i + 1, `<span class="merkja"><button data-up="merkja" data-i="${i}" data-r="1" aria-pressed="${s.rett === true}">Kom</button><button data-up="merkja" data-i="${i}" data-r="0" aria-pressed="${s.rett === false}">Náðist ekki</button></span>`, s.rett === null ? "" : s.rett ? "ja" : "nei")).join("")}</ol><footer><button class="gera" data-up="aftur">Aftur í lesturinn</button><button class="takki" data-up="afram" ${eftir ? "disabled" : ""}>${eftir ? `Merktu ${eftir} í viðbót` : fleiri ? "Næsti pakki" : "Klára"}</button>${fleiri ? '<button class="gera" data-up="loka">Hætta hér</button>' : ""}</footer></div>`;
  el.querySelector(".upefni").scrollTop = skrun;
}
let endur = () => {};
function loka() { stodva(); el.remove(); el = null; vista(); stadan = omerktar() ? `${omerktar()} spurningar eru ólesnar. Haltu áfram að lesa eða vistaðu án þeirra.` : "Farðu yfir listann og vistaðu æfinguna."; endur(); }
function opnaLestur(app) {
  const a = ae(), m = a.listi.filter((s) => s.rett !== null), o = a.listi.filter((s) => s.rett === null); if (!o.length) return; a.listi = [...m, ...o]; byrjun = m.length; if (!m.length) a.umferd = 1; t0 = notad = 0;
  el = document.createElement("div"); el.id = "upplestur"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Upplestur"); app.append(el); lestur();
  el.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset, i = byrjun + +d.i;
    if (d.up === "klukka") { if (klukka) { stodva(); t0 = notad = 0; } else { t0 = Date.now(); klukka = setInterval(tif, 250); } tif(); }
    else if (d.up === "sidasta") { lok = i + 1; stodva(); hljod("spil"); yfirferd(); }
    else if (d.up === "merkja") { const r = d.r === "1"; L()[i].rett = L()[i].rett === r ? null : r; vista(); yfirferd(); el.querySelector(`[data-up=merkja][data-i="${d.i}"][data-r="${d.r}"]`).focus({ preventScroll: true }); }
    else if (d.up === "allar") { L().slice(byrjun, lok).forEach((s) => { if (s.rett === null) s.rett = d.r === "1"; }); vista(); yfirferd(); }
    else if (d.up === "aftur") lestur();
    else if (d.up === "afram") { if (lok < L().length) { byrjun = lok; ae().umferd++; t0 = notad = 0; vista(); hljod("rett"); lestur(); } else { hljod("rett"); loka(); } }
    else if (d.up === "loka") loka();
  });
}
export const lokaUpplestri = () => { if (el) { stodva(); el.remove(); el = null; vista(); } };

export async function aefingSmellur(b, { app, endurteikna }) {
  endur = endurteikna; const d = b.dataset, a = ae();
  if (d.ae === "maett") { a.maettir = a.maettir.includes(d.id) ? a.maettir.filter((x) => x !== d.id) : [...a.maettir, d.id]; b.setAttribute("aria-pressed", a.maettir.includes(d.id)); hljod(a.maettir.includes(d.id) ? "rett" : "spil"); vista(); return; }
  if (d.ae === "pakkar") { a.pakkar = Math.max(1, Math.min(20, a.pakkar + +d.d)); vista(); hljod("spil"); const q = (i) => app.querySelector("#" + i); q("pakkastafli").innerHTML = stafli(a.pakkar); q("aepakkar").textContent = a.pakkar; q("aefjoldi").textContent = `${a.pakkar * PAKKI} spurningar`; return; }
  if (d.ae === "byrja") return opnaLestur(app);
  if (d.ae === "minnis") { a.minnis[+d.id].b = !a.minnis[+d.id].b; b.setAttribute("aria-pressed", a.minnis[+d.id].b); vista(); return; }
  if (d.ae === "draga") {
    b.disabled = true; let prof = []; try { prof = (await alvoru?.profVillur(a.maettir)) || []; } catch (e) { console.error(e); }
    const s = lesaSogu(saga()), r = draga({ banki: await banki(), listi: a.listi, saga: s, prof: prof.filter((x) => s.sidast.get(x.id)?.rett !== true), pakkar: a.pakkar }); a.listi = r.listi; hljod("spil");
    stadan = `${r.dregnar} spurningar sóttar. ${r.missir ? `${r.missir} náðust ekki áður og koma frá 6. spurningu. ` : ""}${r.nyjar} hafa aldrei komið á æfingu.${s.pasa.size ? ` ${s.pasa.size} í pásu.` : ""}`;
  }
  if (d.ae === "missir") { const m = lesaSogu(saga()).nadustEkki.filter((x) => !a.listi.some((y) => y.id === x.id)); a.listi.push(...m.map((x) => ({ id: x.id, texti: x.texti, svar: x.svar, rett: null }))); stadan = m.length ? `${m.length} spurningum bætt við sem náðust ekki áður.` : "Engar nýjar spurningar sem náðust ekki áður."; }
  if (d.ae === "hreinsa") { if (!d.viss) { d.viss = 1; b.textContent = "Ýttu aftur til að hreinsa"; return; } a.listi = []; stadan = ""; }
  if (d.ae === "taka") a.listi.splice(+d.id, 1);
  if (d.ae === "baeta") { const x = (await banki()).find((s) => s.id === d.id); a.listi.push({ id: x.id, texti: x.texti, svar: x.svar, rett: null }); leit = ""; }
  if (d.ae === "vista") {
    const l = a.listi.filter((s) => s.rett !== null), ny = { dags: a.dags || idag(), maettir: [...a.maettir], spurningar: l };
    if (alvoru) {
      const nr = new Map((await banki()).map((s) => [s.id, s.grNr])); b.disabled = true; b.textContent = "Vista …";
      try { await (await import("./thjalfari.js")).vistaAefingu({ ...ny, spurningar: l.map((s) => ({ ...s, grNr: nr.get(s.id) })), minnis: a.minnis.map((m) => ({ texti: m.t, buid: !!m.b })) }); } catch (e) { console.error(e); skilabod("Náði ekki að vista æfinguna. Reyndu aftur."); return endurteikna(); }
      alvoru.saga.push(ny);
    } else stada.aefSaga.push(ny);
    a.listi = a.listi.filter((s) => s.rett === null); a.umferd = 1; a.dags = idag(); a.minnis = a.minnis.filter((m) => !m.b); hljod("rett");
    stadan = a.listi.length ? `Æfingin er vistuð. ${a.listi.length} ólesnar bíða næstu æfingar.` : "Æfingin er vistuð."; skilabod(`Æfing vistuð: ${l.filter((s) => s.rett).length} af ${l.length} rétt`);
  }
  vista(); endurteikna();
}
export async function aefingInntak(e, rot) {
  const a = ae(), t = e.target;
  if (t.id === "aedags") { a.dags = t.value || idag(); rot.querySelector("#aedagur").textContent = dagur(a.dags); vista(); }
  if (t.id === "aeleit") { leit = t.value; const l = leit.trim().toLowerCase(), v = l.length < 2 ? [] : (await banki()).filter((s) => s.texti.toLowerCase().includes(l) && !a.listi.some((x) => x.id === s.id)).slice(0, 8); rot.querySelector("#aefundid").innerHTML = v.map((s) => `<button data-ae="baeta" data-id="${h(s.id)}">${h(s.texti)}</button>`).join("") || (l.length < 2 ? "" : "<p>Engin spurning fannst.</p>"); }
}
export function nyttMinnis(t, endurteikna) { if (!t.trim()) return; ae().minnis.push({ t: t.trim(), b: false }); vista(); endurteikna(); }
