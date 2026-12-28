// Stjórnborðið. Alvöru nemendur þegar þjálfarinn er innskráður, sýnigögn í sýnishorninu.
// Tilkynningar fara aðeins út ef stillingar.js er útfyllt og þjálfarinn staðfestir.
import { reiknaRunu } from "./runa.js";
import { ROT, stada, vista, alvoru, tenging, sem, nemendur, nemandi, setjaUthlutun, hondFyrir, framvindaISafni, hladaYfirlit, safnid, maLeiki } from "./gogn.js";
import { framhlid, hljod, skilabod } from "./leikur.js";
import { senda, synaHer, hvadVantar, tilbuid } from "./app.js";
import { erInni, virknitexti } from "./virkni.js";
import { iAppinu } from "./ferill.js";
import { iLidinu, nemlitur, nemspil } from "./nemspil.js";
import { FYRSTA, TILBUIN, hnipp } from "./hnipp.js";
import { aefingSida } from "./aefing.js";
import { notkunSida, teiknaNotkun, nutexti, val as notval } from "./notkun.js";

const h = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const stadla = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const litur = (n) => nemlitur(n.nafn);
const lidid = () => { const l = nemendur().filter((n) => iLidinu(n.nafn)); return l.length ? l : nemendur(); }, adrir = () => { const l = new Set(lidid().map((n) => n.id)); return nemendur().filter((n) => !l.has(n.id)); };
const dagar = (n) => (n.sidast ? Math.floor((Date.now() - n.sidast) / 86400000) : Infinity);
const virktexti = (n) => (erInni(n) && iAppinu(n) ? "Í appinu núna" : virknitexti(n));
const virkni = (n) => `<span class="virk ${erInni(n) ? "inni" : ""}" data-virk="${h(n.id)}">${virktexti(n)}</span>`;
const inni = () => { const l = nemendur().filter((n) => erInni(n)); return l.length ? `<b>Á síðunni núna</b>${l.map((n) => `<button class="innispj" data-skref="${h(n.id)}"><span class="innimerki">${h(n.nafn)}${iAppinu(n) ? " í appinu" : ""}</span><span class="innihvad">${h(nutexti(n)) || "Nýkomin(n) inn"}</span><span class="innisja">Sjá allt</span></button>`).join("")}` : "Enginn nemandi er á síðunni núna."; };
// Tímarnir og merkin uppfærast á staðnum, án þess að síðan teiknist aftur (það myndi trufla það sem er verið að gera)
let haetta = null, klukka = 0;
export function vaktaVirkni(rot, a) {
  if (!a) { haetta?.(); haetta = null; clearInterval(klukka); klukka = 0; return; } if (klukka) return;
  const syna = () => { rot.querySelectorAll("[data-virk]").forEach((e) => { const n = nemandi(e.dataset.virk); if (!n) return; e.textContent = virktexti(n); e.classList.toggle("inni", erInni(n)); }); rot.querySelectorAll("[data-nuna]").forEach((e) => { const n = nemandi(e.dataset.nuna), t = n && nutexti(n); if (t && e.textContent !== t) e.textContent = t; }); const l = rot.querySelector("#innilisti"), t = inni(); if (l && l.dataset.t !== t) { l.dataset.t = t; l.innerHTML = t; } teiknaNotkun(rot); };
  klukka = setInterval(syna, 20000); hlusta(syna);
}
// Hver breyting hjá nemanda kostar lestur, svo hlustunin hættir þegar stjórnborðið hefur verið í bakgrunni í tvær mínútur og byrjar aftur þegar það sést
let sofna = 0; const hlusta = (syna) => { haetta ||= alvoru?.vaktaVirkni(syna) || null; hlusta.syna = syna; };
document.addEventListener("visibilitychange", () => { clearTimeout(sofna); if (!klukka) return; if (document.visibilityState === "hidden") sofna = setTimeout(() => { haetta?.(); haetta = null; }, 120000); else hlusta(hlusta.syna); });
const nakv = (n) => { const m = n.svarad - (n.pass || 0); return m > 0 ? Math.min(100, Math.round((n.rett / m) * 100)) : 0; };
const PROF = [
  { id: "p1", nem: "Sunna", heiti: "Fræg skip", svor: [["Hvaða skip rakst á ísjaka árið 1912?", "Titanic", "Titanic"], ["Hvaða sænska herskip sökk 1628?", "Vasa", "Vaasa"], ["Á hvaða skipi sigldi Darwin?", "Beagle", "Bounty"], ["Hvaða skip flutti pílagrímana 1620?", "Mayflower", "Mayflower"]] },
  { id: "p2", nem: "Birkir", heiti: "Norðurlönd", svor: [["Hver er höfuðborg Færeyja?", "Þórshöfn", "Þórshöfn"], ["Í hvaða landi er Tampere?", "Finnland", "Svíþjóð"], ["Hver er höfuðborg Svíþjóðar?", "Stokkhólmur", "Stokhólmur"]] }
];
const FLIPAR = [["", "Yfirlit"], ["uthluta", "Úthluta"], ["nemendur", "Nemendur"], ["notkun", "Notkun"], ["prof", "Próf"], ["aefing", "Æfing"], ["tilkynning", "Tilkynning"]];
let val = { nem: "", leit: "" };

const smaspil = (slugs, n = 5) => `<div class="smaspil" aria-hidden="true">${slugs.slice(0, n).map((s, i, l) => `<span style="--i:${i - (Math.min(n, l.length) - 1) / 2}">${framhlid(safnid(s))}</span>`).join("")}</div>`;
const til = { hverjir: [], ...FYRSTA, slod: "", viss: false };
// Hvaða hnipp hver nemandi hefur fengið, svo sami textinn komi ekki strax aftur. Aðeins geymt í þessum vafra.
const OPNAST = [["", "Forsíðan"], ["skrun", "Explore"], ["skrun/horfa", "Eitthvert reel"], ["leikir/skuggabaldur", "Skuggabaldur"], ["leikir/milljon", "Viltu finna milljón?"], ["verkefni", "Verkefni"], ["glaerur", "Glærur"], ["ahugavert", "Áhugavert"]];
// Leikirnir eru aðeins opnir sumum. Hjá hinum myndi tilkynningin bara opna forsíðuna.
const anLeikja = () => { const l = til.slod.startsWith("leikir") ? nemendur().filter((n) => til.hverjir.includes(n.id) && !maLeiki(n.id)) : []; return l.length ? `Sjá ekki leikina og lenda á forsíðunni: ${l.map((n) => n.nafn).join(", ")}` : ""; };
const synaSlod = (rot) => { rot.querySelectorAll("[data-tilslod]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.tilslod === til.slod)); const e = rot.querySelector("#anleikja"); if (e) e.textContent = anLeikja(); };
function nyttHnipp(n) {
  let m = {}; try { m = JSON.parse(localStorage.getItem("gb-hnipp") || "{}"); } catch { /* byrjað upp á nýtt */ }
  const [slug] = Object.entries(n.virkni || {}).filter(([s, v]) => s !== "hradapakki" && v?.sidast && safnid(s)).sort((a, b) => b[1].sidast - a[1].sidast)[0] || [];
  const { lykill, ...x } = hnipp({ nafn: n.nafn, dagar: dagar(n), runa: reiknaRunu(n.dagar), safn: slug ? safnid(slug).titill : "", lid: iLidinu(n.nafn), leikir: maLeiki(n.id), sed: m[n.id] || [] });
  m[n.id] = [...(m[n.id] || []).filter((k) => k !== lykill), lykill]; try { localStorage.setItem("gb-hnipp", JSON.stringify(m)); } catch { /* skiptir ekki máli */ } return x;
}
const skapmynd = (s) => (window.DEMO_PAKKI ? window.DEMO_PAKKI.myndir.ikon || "" : new URL(`ikon/skap-${s}.png`, import.meta.url).href);
export function stjorninntak(e) { const k = { tiltitill: "titill", tiltexti: "texti" }[e.id]; if (k) { til[k] = e.value; til.viss = false; } }
const domar = (p) => (stada.prof[p.id] ??= p.svor.map(([, r, s]) => (r === s ? 1 : null)));
const obuin = () => (alvoru ? [] : PROF).filter((p) => !stada.profBuin.includes(p.id));

// Óskir nemenda um spurningar. Daglega keyrslan semur þær og merkir afgreiddar.
const oskalisti = () => { const l = nemendur().flatMap((n) => (n.oskir || []).map((o) => ({ ...o, n }))).sort((a, b) => a.timi - b.timi); return l.length ? `<h2>Óskir um spurningar</h2><div class="spj"><ul class="astl">${l.map((o) => `<li><b>${h(o.titill)}</b> ${h(o.n.nafn)} ${o.fleiri ? "vill fleiri spurningar" : "vill spurningar"}</li>`).join("")}</ul></div>` : ""; };

const S = {
  "": () => {
    const latir = lidid().filter((n) => dagar(n) > 3 && dagar(n) < 60 && !stada.ytt.includes(n.id)).slice(0, 4), a = stada.aef?.listi || [], olesid = a.filter((s) => s.rett === null).length;
    return `<h2>Þetta bíður þín</h2><div class="bidur">${obuin().map((p) => `<article class="spj verkid"><div><b class="L">Próf frá ${p.nem === "Sunna" ? "Sunnu" : "Birki"}</b><p>${h(p.heiti)}, ${domar(p).filter((d) => d === null).length} svör án dóms</p></div><button class="takki" data-slod="stjorn/prof">Fara yfir</button></article>`).join("")}${latir.map((n) => `<article class="spj verkid"><div><b class="L">${h(n.nafn)}</b><p>Hefur ekki verið á síðunni í ${dagar(n)} daga</p></div><button class="takki" data-ytt="${h(n.id)}">Ýta við</button></article>`).join("")}<article class="spj verkid"><div><b class="L">Næsta æfing</b><p>${a.length ? `${olesid} spurningar ólesnar` : "Engir hraðapakkar sóttir"}</p></div><button class="takki" data-slod="stjorn/aefing">${a.length ? "Halda áfram" : "Undirbúa"}</button></article></div>${oskalisti()}
    <h2>Hver er með hvað á forsíðunni</h2><p class="skyring">Hve miklu er svarað og hve oft er búið að fara í gegnum spurningarnar.</p><div class="nemnet">${lidid().map((n) => { const l = hondFyrir(n.id); return `<article class="spj nemi" style="--c:${litur(n)}"><div class="nemh"><b class="L">${h(n.nafn)}</b><span>${virkni(n)}</span></div><p class="nuna" data-nuna="${h(n.id)}">${h(nutexti(n))}</p>${l.length ? smaspil(l.map((x) => x.slug)) : '<p class="autt">Engin virkni enn. Settu efni á forsíðuna.</p>'}<ul class="astl">${l.slice(0, 3).map((x) => `<li><b>${h(safnid(x.slug).titill)}</b> ${h(alvoru ? framvindaISafni(x.slug, n.id) || "Lesefni" : x.astaeda)}</li>`).join("")}</ul><div class="tvo"><button class="gera" data-nem="${h(n.id)}">Úthluta</button><button class="gera" data-sem="${h(n.id)}">Skoða síðuna</button></div><button class="gera skrefhn" data-skref="${h(n.id)}">Hvað var gert á síðunni?</button></article>`; }).join("")}</div>`;
  },
  uthluta: () => { if (val.nem !== "*" && !nemandi(val.nem)) val.nem = nemendur()[0]?.id || "*"; return `<h2>Hver á að fá efni?</h2><div class="flisar" role="group" aria-label="Nemandi">${[...lidid(), ...adrir(), { id: "*", nafn: "Allir" }].map((n) => `<button data-nem="${h(n.id)}" aria-pressed="${val.nem === n.id}">${h(n.nafn)}</button>`).join("")}</div>${alvoru ? '<p class="skyring">Það sem þú setur hér birtist á forsíðu nemandans, og hverfur þegar þú tekur það af.</p>' : ""}<h2 id="handheiti"></h2><div id="nemhond"></div><h2>Bæta við</h2><label class="sr" for="stleit">Leita í glærusöfnum</label><input id="stleit" class="leitin" type="search" placeholder="Leita í glærusöfnum" value="${h(val.leit)}"><div id="stval"></div>`; },
  nemendur: () => `${[["Liðið", lidid()], ["Aðrir", adrir()]].filter(([, l]) => l.length).map(([t, l]) => `<h2>${t}</h2><div class="spj toflan"><table><thead><tr><th>Nafn</th><th>Svarað</th><th>Rétt</th><th>Nákvæmni</th><th>Dagar í röð</th><th>Síðast virk/ur</th><th><span class="sr">Aðgerð</span></th></tr></thead><tbody>${l.map((n) => `<tr><th scope="row" class="L">${h(n.nafn)}</th><td data-h="Svarað">${n.svarad}</td><td data-h="Rétt">${n.rett}</td><td data-h="Nákvæmni"><span class="maelir"><i style="width:${nakv(n)}%"></i></span>${nakv(n)}%</td><td data-h="Dagar í röð">${reiknaRunu(n.dagar).lengd}</td><td data-h="Síðast virk/ur">${virkni(n)}</td><td><button class="gera" data-ytt="${h(n.id)}" ${stada.ytt.includes(n.id) ? "disabled" : ""}>${stada.ytt.includes(n.id) ? "Búið að ýta við" : "Ýta við"}</button></td></tr>`).join("")}</tbody></table></div>`).join("")}`,
  prof: () => alvoru ? `<h2>Próf</h2><p>Prófin sjálf eru enn á gamla stjórnborðinu.</p><p><a class="takki tengt" href="${ROT}stjornbord.html#yfirlit" target="_top">Opna prófin</a></p>` : `${obuin().map((p) => { const d = domar(p), r = d.filter((x) => x === 1).length; return `<h2>${h(p.heiti)}, ${h(p.nem)}</h2><article class="spj profid"><ol>${p.svor.map(([sp, re, sv], i) => `<li><div><b>${h(sp)}</b><p>Svar: <strong class="${d[i] === 1 ? "ok" : d[i] === 0 ? "ekki" : ""}">${h(sv)}</strong>${sv === re ? "" : `, rétt svar er ${h(re)}`}</p></div><div class="domur"><button data-dom="${p.id}/${i}/1" aria-pressed="${d[i] === 1}">Rétt</button><button data-dom="${p.id}/${i}/0" aria-pressed="${d[i] === 0}">Rangt</button></div></li>`).join("")}</ol><div class="profl"><span class="L">${r} af ${d.length} rétt</span><button class="takki" data-skila="${p.id}" ${d.includes(null) ? "disabled" : ""}>Birta fyrir nemanda</button></div></article>`; }).join("") || `<h2>Engin próf bíða</h2><p>Nemendur sjá niðurstöðurnar næst þegar þeir opna síðuna.</p>`}`,
  notkun: () => notkunSida(),
  aefing: () => aefingSida(),
  tilkynning: () => {
    til.hverjir = til.hverjir.filter(nemandi); const valdir = nemendur().filter((n) => til.hverjir.includes(n.id)), an = tilbuid && alvoru ? valdir.filter((n) => !n.taeki?.length) : [];
    return `<h2>Til hverra?</h2><div class="nemrod">${[...lidid(), ...adrir()].map((n) => nemspil(n.nafn, til.hverjir.includes(n.id), `data-til="${h(n.id)}"`, "Fær")).join("")}<button class="textatakki" data-til="*">${valdir.length === nemendur().length ? "Velja engan" : "Velja alla"}</button></div>${an.length ? `<p>Ekki með kveikt á tilkynningum: ${h(an.map((n) => n.nafn).join(", "))}</p>` : ""}
    <div class="tilkbord tilkform"><div class="siminn"><div class="skjar"><span class="hak1" aria-hidden="true"></span><b class="L klukkan" aria-hidden="true">${new Date().toTimeString().slice(0, 5)}</b><div class="tilk"><img src="${skapmynd(til.skap)}" alt=""><div><label class="sr" for="tiltitill">Fyrirsögn</label><input id="tiltitill" maxlength="60" value="${h(til.titill)}"><label class="sr" for="tiltexti">Skilaboð</label><textarea id="tiltexti" rows="3" maxlength="180">${h(til.texti)}</textarea></div></div><p class="smaletur">Skrifaðu beint í tilkynninguna</p></div></div>
    <div class="tilkval"><h2>Eða veldu tilbúna</h2><div class="hugm">${TILBUIN.map(([t, x, s], i) => `<button data-hugm="${i}" style="--c:${["#c62b24", "#2350d8", "#7a2f9e", "#c4500a"][(i + (i >> 2)) % 4]};--r:${[-2, 1.5, 1, -1.5][i % 4]}deg"><img src="${skapmynd(s)}" alt=""><b class="L">${t}</b><span>${x}</span></button>`).join("")}</div><h2>Hvað opnast?</h2><div class="flisar" role="group" aria-label="Hvað opnast">${OPNAST.map(([i, n]) => `<button data-tilslod="${i}" aria-pressed="${til.slod === i}">${n}</button>`).join("")}</div><p id="anleikja" role="status">${h(anLeikja())}</p>
    <div class="tilksenda">${tilbuid && alvoru ? `<button class="takki" data-senda="1" ${valdir.length > an.length ? "" : "disabled"}>${til.viss ? `Já, senda á ${valdir.length - an.length}` : "Senda"}</button>` : ""}<button class="${tilbuid ? "lina-takki" : "takki"}" data-senda="mer">Senda mér</button></div>${tilbuid ? "" : "<p>Sendingar til nemenda eru ekki tengdar enn.</p>"}</div></div>`;
  }
};

// Komið af nafni nemanda: beint niður í skrefin hans
export function synaSkref(rot) { if (!notval.nidur) return; notval.nidur = false; const e = rot.querySelector("#skrefin"); if (e) rot.scrollTop += e.getBoundingClientRect().top - 90; }
export async function stjornbord(undir = "") {
  await hladaYfirlit(); const u = S[undir] ? undir : "";
  if (tenging !== "syni" && !alvoru) return `<h1>Stjórnborð</h1>${{ saeki: '<p role="status">Sæki nemendur og spurningar …</p>', oinnskradur: "<p>Aðeins þjálfarinn sér stjórnborðið.</p>", villa: '<p>Náði ekki í gögnin. Athugaðu netsambandið og endurhlaðaðu síðuna.</p>' }[tenging]}`;
  return `<div class="sttopp"><h1>Stjórnborð</h1></div><div class="flisar stfl" role="group" aria-label="Hlutar stjórnborðsins">${FLIPAR.map(([i, n]) => `<button data-slod="stjorn${i ? "/" + i : ""}" aria-pressed="${i === u}">${n}${i === "prof" && obuin().length ? ` <span class="tala">${obuin().length}</span>` : ""}</button>`).join("")}</div>${["", "nemendur"].includes(u) ? `<div id="innilisti">${inni()}</div>` : ""}${await S[u]()}<footer class="stfotur"><span class="syni">${alvoru ? `Alvöru gögn, ${alvoru.fjoldi.toLocaleString("de-DE")} spurningar` : "Sýnigögn"}</span>${alvoru ? `<a class="textatakki" href="${ROT}stjornbord.html" target="_top">Gamla stjórnborðið</a>` : ""}</footer>`;
}
export async function teiknaUthlutun(rot) {
  const allir = val.nem === "*", l = stadla(val.leit.trim()), hond = allir ? nemendur().map((n) => n.uthlutad).reduce((a, b) => a.filter((s) => b.includes(s))).map((slug) => ({ slug, tegund: "uthlutad", astaeda: "Hjá öllum" })) : hondFyrir(val.nem);
  rot.querySelector("#handheiti").textContent = allir ? "Hjá öllum" : `Á forsíðunni: ${nemandi(val.nem).nafn}`;
  rot.querySelector("#nemhond").innerHTML = hond.length ? `<div class="valnetid">${hond.map((x) => { const s = safnid(x.slug), fra = allir || nemandi(val.nem).uthlutad.includes(x.slug); return `<button class="valspil" data-uth="${h(x.slug)}" aria-label="${fra ? "Taka af" : "Festa"}: ${h(s.titill)}">${framhlid(s)}<small>${h(x.astaeda)}</small><span>${fra ? "Taka af" : "Festa"}</span></button>`; }).join("")}</div>` : `<p>Ekkert enn. Veldu hér fyrir neðan.</p>`;
  const v = (await hladaYfirlit()).filter((s) => !hond.some((x) => x.slug === s.slug) && (!l || stadla(s.titill + " " + s.flokkur).includes(l))).slice(0, 12);
  rot.querySelector("#stval").innerHTML = v.length ? `<div class="valnetid">${v.map((s) => `<button class="valspil" data-uth="${h(s.slug)}" aria-label="Setja ${h(s.titill)} á forsíðu">${framhlid(s)}<span>Setja á forsíðu</span></button>`).join("")}</div>` : "<p>Ekkert safn fannst.</p>";
}

// Skilar true ef smellurinn átti heima hér
export function stjornsmellur(b, { fara, endurteikna, rot }) {
  const d = b.dataset;
  if (d.skref) { notval.nem = d.skref; notval.nidur = true; fara("stjorn/notkun"); return true; }
  if (d.notdagar || d.notnem) { if (d.notdagar) notval.dagar = +d.notdagar; else notval.nem = d.notnem; teiknaNotkun(rot); return true; }
  if (d.nem) { val.nem = d.nem; if (rot.querySelector("#nemhond")) { rot.querySelectorAll("[data-nem]").forEach((x) => x.setAttribute("aria-pressed", x === b)); teiknaUthlutun(rot); } else fara("stjorn/uthluta"); return true; }
  if (d.uth) { const inn = val.nem === "*" ? nemendur() : [nemandi(val.nem)], til = !inn.every((n) => n.uthlutad.includes(d.uth)); hljod(til ? "rett" : "spil"); b.disabled = true;
    Promise.all(inn.map((n) => setjaUthlutun(n.id, d.uth, til))).then(() => { if (!til && inn.some((n) => n.uthlutad?.includes(d.uth) && n.urVerkefni?.includes(d.uth))) skilabod("Þetta er úthlutað verkefni. Því er breytt á gamla stjórnborðinu."); }, (e) => { console.error(e); skilabod("Náði ekki að vista. Reyndu aftur."); }).then(() => rot.querySelector("#nemhond") && teiknaUthlutun(rot)); return true; }
  if (d.ytt) { const n = nemandi(d.ytt); Object.assign(til, { hverjir: [d.ytt], ...nyttHnipp(n), viss: false }); fara("stjorn/tilkynning"); return true; }
  if (d.til) { const allir = nemendur().map((n) => n.id); til.hverjir = d.til === "*" ? (til.hverjir.length === allir.length ? [] : allir) : til.hverjir.includes(d.til) ? til.hverjir.filter((x) => x !== d.til) : [...til.hverjir, d.til]; til.viss = false; hljod("spil"); endurteikna(); return true; }
  if (d.hugm) { const [t, x, s, o = ""] = TILBUIN[+d.hugm]; Object.assign(til, { titill: t, texti: x, skap: s, slod: o, viss: false }); synaSlod(rot); rot.querySelector(".tilk img").src = skapmynd(s); rot.querySelector("#tiltitill").value = t; rot.querySelector("#tiltexti").value = x; hljod("spil"); rot.querySelector(".tilk").animate([{ transform: "translateY(-40px) scale(.9)" }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(.2,1.6,.4,1)" }); return true; }
  if (d.tilslod !== undefined) { til.slod = d.tilslod; til.viss = false; synaSlod(rot); hljod("spil"); return true; }
  if (d.senda) { sendaTilkynningu(d.senda, b, endurteikna); return true; }
  if (d.dom) { const [p, i, r] = d.dom.split("/"); stada.prof[p][i] = +r; vista(); hljod(+r ? "rett" : "spil"); endurteikna(); return true; }
  if (d.skila) { stada.profBuin.push(d.skila); vista(); hljod("rett"); skilabod("Prófið er yfirfarið"); endurteikna(); return true; }
  if (d.sem) { sem.id = d.sem; fara("heim"); return true; }
  return false;
}
export const stjornleit = (t, rot) => { val.leit = t; teiknaUthlutun(rot); };

async function sendaTilkynningu(hvad, b, endurteikna) {
  if (!til.texti.trim()) return skilabod("Skrifaðu skilaboð fyrst");
  if (hvad === "mer") { // á öll tæki þjálfarans séu sendingar tengdar og tækin skráð, annars beint í þetta tæki
    if (tilbuid && alvoru?.minTaeki.length) try { const s = await senda({ taeki: alvoru.minTaeki, titill: til.titill, texti: til.texti, slod: til.slod, skap: til.skap }); return skilabod(s.sent === 1 ? "Sent í tækið þitt" : `Sent í ${s.sent} tæki hjá þér`); } catch (v) { console.error(v); }
    return skilabod((await synaHer(til.titill, til.texti, til.slod, til.skap)) ? "Sent. Tilkynningin er komin í þetta tæki." : hvadVantar());
  }
  if (!til.viss) { til.viss = true; return endurteikna(); }
  const valdir = nemendur().filter((n) => til.hverjir.includes(n.id) && n.taeki?.length); b.disabled = true; b.textContent = "Sendi …";
  try { const s = await senda({ taeki: valdir.flatMap((n) => n.taeki), titill: til.titill, texti: til.texti, slod: til.slod, skap: til.skap }); valdir.forEach((n) => stada.ytt.includes(n.id) || stada.ytt.push(n.id)); vista(); hljod("rett"); skilabod(s.mistokst ? `Sent á ${s.sent} tæki, ${s.mistokst} svöruðu ekki` : `Sent á ${s.sent} tæki`); }
  catch (v) { console.error(v); skilabod("Náði ekki að senda. " + v.message); }
  til.viss = false; endurteikna();
}
