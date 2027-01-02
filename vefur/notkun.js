// Notkun á stjórnborðinu: hvað nemendur gera á síðunni og hvar þeir detta út, svo hægt sé að bæta hana. Reikningurinn er í ferill.js.
import { nemendur, nemandi, safnid } from "./gogn.js";
import { lesaFeril, heimsoknir, samantekt, appid, sidastGert, DAGUR } from "./ferill.js";
import { erInni } from "./virkni.js";
import { daglykill } from "./runa.js";
import { iLidinu } from "./nemspil.js";
const h = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const HEITI = { heim: "Forsíða", skrun: "Explore", verkefni: "Verkefni", glaerur: "Glærur", glosur: "Glósur", ahugavert: "Áhugavert", bio: "Bíó", hverer: "Hver er?", app: "Appið", prof: "Próf", leikir: "Leikir" };
const LEIKHEITI = { uppbod: "Uppboðið", skuggabaldur: "Skuggabaldur", milljon: "Viltu vinna milljón?", timalina: "Timeline" };
const SVARAD = { 1: "rétt", 0: "rangt", p: "pass" };
export const val = { dagar: 7, nem: "" };
const safn = (slug) => (slug === "hradapakki" ? "Hraðapakki" : safnid(slug)?.titill || slug);
const eitt = (n) => n % 10 === 1 && n % 100 !== 11, sinnum = (n) => (n === 1 ? "einu sinni" : `${n} ${eitt(n) ? "sinni" : "sinnum"}`);
const lengd = (s) => (s < 60 ? `${Math.round(s)} sek.` : s < 3600 ? `${Math.round(s / 60)} mín.` : `${Math.floor(s / 3600)} klst. ${Math.round((s % 3600) / 60)} mín.`);
const kl = (t) => new Date(t).toISOString().slice(11, 16), MAN = ["jan.", "feb.", "mars", "apríl", "maí", "júní", "júlí", "ágúst", "sept.", "okt.", "nóv.", "des."];
const dags = (t) => { const n = Math.floor(Date.now() / DAGUR) - Math.floor(t / DAGUR), d = new Date(t); return n === 0 ? "Í dag" : n === 1 ? "Í gær" : `${d.getUTCDate()}. ${MAN[d.getUTCMonth()]}`; };
const nofn = (m) => [...m].map((id) => nemandi(id)?.nafn).filter(Boolean).join(", ");

// Ein lína um það sem nemandinn er að gera núna eða gerði síðast. Notað á Yfirliti, Nemendum og í Notkun.
const HVAR = { heim: "Á forsíðunni", skrun: "Í Explore", verkefni: "Í Verkefnum", glaerur: "Að leita í Glærum", glosur: "Í Glósum", ahugavert: "Í Áhugaverðu", bio: "Í Bíólista", hverer: "Í Hver er?", app: "Að skoða appið", prof: "Í prófi" };
export function nutexti(n) {
  const x = sidastGert(n); if (!x) return ""; const [a, b, c] = x.a, [v, u] = String(a || "").split("/"), svor = n.dagar?.svor?.[daglykill()] || 0;
  const t = x.k === "s" ? (u && v === "glaerur" ? `Að lesa ${safn(u)}` : v === "leikir" ? (u ? `🎮 Að spila ${LEIKHEITI[u] || u}` : "Að velja leik") : v === "skrun" && u === "horfa" ? "🎬 Að horfa á reels" : HVAR[v] || v) : x.k === "r" ? `🎬 Að horfa á reel: ${a}` : x.k === "q" ? `Að svara ${safn(a)}: „${c}“ (${SVARAD[b]})` : x.k === "b" ? `Að svara: ${safn(a)}` : x.k === "k" ? `Kláraði ${safn(a)}, ${b} af ${c} rétt` : x.k === "h" ? `Hætti í ${safn(a)} eftir ${b} af ${c}` : x.k === "l" ? `Var að lesa ${safn(a)}` : "";
  const inni = erInni(n), hve = dags(x.t).toLowerCase(); return [t && `${inni ? "" : "Síðast: "}${inni ? t : t[0].toLowerCase() + t.slice(1)}${x.t ? `, ${hve === "í dag" ? "" : hve + " "}kl. ${kl(x.t)}` : ""}`, svor ? `${svor} ${eitt(svor) ? "svar" : "svör"} í dag` : "", x.slitrott && inni ? "Er á gamla vefnum eða með eldri útgáfu opna" : ""].filter(Boolean).join(". ");
}
// Það sem helst bendir til að eitthvað megi laga, mikilvægast fyrst
function abendingar(s) {
  const ut = []; Object.entries(s.villur).sort((a, b) => b[1].fjoldi - a[1].fjoldi).slice(0, 4).forEach(([t, x]) => ut.push(["Villa", `„${t}“ kom upp ${sinnum(x.fjoldi)} (${nofn(x.hverjir)})`]));
  Object.entries(s.sofn).filter(([, x]) => x.haett >= 2 && x.haett / x.byrjad >= 0.5).sort((a, b) => b[1].haett - a[1].haett).slice(0, 4).forEach(([slug, x]) => ut.push(["Hætt í miðju", `${safn(slug)}: hætt í ${x.haett} af ${x.byrjad} skiptum, að jafnaði eftir ${Math.round(x.svarad / x.haett)} spurningar`]));
  Object.entries(s.leit).sort((a, b) => b[1].fjoldi - a[1].fjoldi).slice(0, 5).forEach(([t, x]) => ut.push(["Fannst ekki", `Leitað að „${t}“ í glærum ${sinnum(x.fjoldi)} (${nofn(x.hverjir)})`]));
  const g = s.takkar["Gamli vefurinn"]; if (g) ut.push(["Gamli vefurinn", `${nofn(g.hverjir)} fór þangað ${sinnum(g.fjoldi)}`]);
  if (s.bid > 4000) ut.push(["Hægt", `Síðan er að jafnaði ${(s.bid / 1000).toFixed(1).replace(".", ",")} sek. að opnast`]);
  if (s.heims >= 10) { const o = ["glosur", "ahugavert", "bio", "hverer"].filter((k) => !s.sidur[k].fjoldi).map((k) => HEITI[k]); if (o.length) ut.push(["Ónotað", `Enginn opnaði ${o.join(", ")}`]); }
  return ut;
}
function setning({ k, a, sek }) {
  const e = sek >= 5 ? ` <small>${lengd(sek)}</small>` : ""; if (k === "s") { const [v, u] = a[0].split("/"); if (v === "leikir") return u ? `<b>Opnaði leikinn ${h(LEIKHEITI[u] || u)}</b>${e}` : `Fór í Leiki${e}`; if (v === "skrun" && u === "horfa") return `Fór að horfa á reels${e}`; return u && v === "glaerur" ? `Opnaði glærurnar ${h(safn(u))}${e}` : v === "prof" ? `Opnaði próf${e}` : `Fór á ${{ heim: "forsíðuna", skrun: "Explore", verkefni: "Verkefni", glaerur: "Glærur", glosur: "Glósur", ahugavert: "Áhugavert", bio: "Bíó", hverer: "Hver er?", app: "Appið" }[v] || h(v)}${e}`; }
  if (k === "q") return `${a[1] === "1" ? "✅" : a[1] === "0" ? "❌" : "⏭️"} ${h(a[2])} <small>${a[1] === "1" ? "" : a[1] === "0" ? "rangt, " : "pass, "}svar: ${h(a[3])}</small>`;
  if (k === "r") return `Horfði á reel: ${h(a[0])}${e}`; if (k === "b") return `Byrjaði á spurningum: ${h(safn(a[0]))}${e}`; if (k === "k") return `<b>Kláraði ${h(safn(a[0]))}, ${h(a[1])} af ${h(a[2])} rétt</b>`; if (k === "h") return `<b class="ekki1">Hætti í ${h(safn(a[0]))} eftir ${h(a[1])} af ${h(a[2])}</b>`;
  if (k === "l") return `Las ${h(safn(a[0]))}, komst á glæru ${h(a[1])} af ${h(a[2])}`; if (k === "f") return `Leitaði að „${h(a[0])}“, ${a[1] === "0" ? '<b class="ekki1">ekkert fannst</b>' : `fann ${h(a[1])}`}`;
  if (k === "t") return a[0].includes(":") ? h(a[0]) : `Ýtti á „${h(a[0])}“`; if (k === "v") return `<b class="ekki1">${h(a[0])}</b>`; if (k === "inn") return `Opnaði síðuna í ${a[0] === "simi" ? "síma" : "tölvu"}${a[1] === "app" ? ", sem app" : ""}`; return k === "aftur" ? "Kom aftur" : k === "ut" ? "Fór af síðunni" : "";
}
function einn(n) {
  const l = heimsoknir(lesaFeril(n.ferill)).filter((x) => x.til >= Date.now() - val.dagar * DAGUR).reverse(), t = n.talid, o = (n.opnun || []).filter((x) => x.t >= Date.now() - val.dagar * DAGUR), vantar = sidastGert(n)?.slitrott, nuna = erInni(n) && nutexti(n);
  return `${nuna ? `<div class="spj abend"><ul><li><b>Núna</b><span>${h(nuna)}</span></li></ul></div>` : ""}${o.length && (vantar || !l.length) ? `<div class="spj abend"><p><b>${h(n.nafn)} ${erInni(n) ? "er" : "var"} á gamla vefnum eða með eldri útgáfu opna, svo hvert skref ${erInni(n) ? "skráist" : "skráðist"} ekki.</b> Þetta sést samt, nýjast efst:</p><ul>${o.slice(0, 12).map((x) => `<li><b>${dags(x.t)} kl. ${kl(x.t)}</b><span>${setning({ ...x, sek: 0 })}</span></li>`).join("")}</ul></div>` : ""}${l.length ? l.slice(0, 30).map((x, i) => `<details class="spj heims" ${i ? "" : "open"}><summary><b class="L">${dags(x.fra)} kl. ${kl(x.fra)}</b><span>${lengd(x.sek)}${x.taeki ? `, ${x.taeki === "simi" ? "sími" : "tölva"}` : ""}</span></summary><ol>${x.atburdir.map((y) => [y, setning(y)]).filter(([, s]) => s).map(([y, s]) => `<li><time>${kl(y.t)}</time><span>${s}</span></li>`).join("")}</ol></details>`).join("") : o.length ? "" : `<p>Ekkert skráð á þessu tímabili</p>`}
  ${t ? `<h2>Frá upphafi, ${h(n.nafn)}</h2><div class="notnet"><article class="spj notsp"><b class="L">Tími á síðunni</b><p>${lengd(t.sek)}</p><p>Sími ${lengd(t.simi)}, tölva ${lengd(t.tolva)}</p></article><article class="spj notsp"><b class="L">Síður</b>${listi(t.sidur.map((x) => [x.nafn, `${x.fjoldi} sinnum`]))}</article><article class="spj notsp"><b class="L">Nýjustu glærur</b>${listi(t.glaerur.slice(0, 8).map((x) => [x.slug ? safn(x.slug) : x.titill, x.af ? `glæra ${x.lengst} af ${x.af}` : ""]))}</article><article class="spj notsp"><b class="L">Spurningar opnaðar</b>${listi(t.verkefni.slice(0, 8).map((x) => [x.nafn, `${x.fjoldi} sinnum`]))}</article></div>` : ""}`;
}
const listi = (l) => { const v = l.filter(([a]) => a); return v.length ? `<ul>${v.map(([a, b]) => `<li><span>${h(a)}</span><span>${h(b).replace(/^1 sinnum/, "1 sinni")}</span></li>`).join("")}</ul>` : "<p>Ekkert skráð</p>"; };
function appidHjaHverjum(l) {
  const x = l.map((n) => [n, appid(n)]), med = x.filter(([, a]) => a.simi || a.tolva), an = x.filter(([, a]) => !a.simi && !a.tolva);
  return `<h2>Hver er með appið?</h2><div class="spj abend"><ul>${med.map(([n, a]) => `<li><b>${h(n.nafn)}</b><span>${[["Sími", a.simi], ["Tölva", a.tolva]].filter(([, t]) => t).map(([d, t]) => `${d}, síðast opnað ${dags(t).toLowerCase()} kl. ${kl(t)}`).join(". ")}</span></li>`).join("") || "<li><b>Enginn enn</b></li>"}${med.length && an.length ? `<li><b>Ekki enn</b><span>${h(an.map(([n]) => n.nafn).join(", "))}</span></li>` : ""}</ul></div>`;
}
function innihald() {
  const allir = nemendur(), lid = allir.filter((n) => iLidinu(n.nafn)), l = lid.length ? [...lid, ...allir.filter((n) => !lid.includes(n))] : allir, s = samantekt(l, Date.now() - val.dagar * DAGUR), a = abendingar(s); if (!nemandi(val.nem)) val.nem = (l.find((n) => erInni(n)) || l[0])?.id || ""; const n = nemandi(val.nem), mest = Math.max(1, ...Object.values(s.sidur).map((x) => x.sek));
  const spurt = Object.entries(s.sofn).filter(([, x]) => x.byrjad).sort((x, y) => y[1].byrjad - x[1].byrjad).slice(0, 12);
  return `<div class="flisar" role="group" aria-label="Tímabil">${[[1, "Síðasti sólarhringur"], [7, "7 dagar"], [14, "14 dagar"]].map(([d, t]) => `<button data-notdagar="${d}" aria-pressed="${val.dagar === d}">${t}</button>`).join("")}</div>
  ${s.heims ? `<p class="notyfir"><b>${s.heims}</b> ${eitt(s.heims) ? "heimsókn" : "heimsóknir"}, <b>${lengd(s.sek)}</b> samtals. Sími ${s.taeki.simi}, tölva ${s.taeki.tolva}.</p>
  ${a.length ? `<h2>Hvað má skoða</h2><div class="spj abend"><ul>${a.map(([t, x]) => `<li><b>${t}</b><span>${h(x)}</span></li>`).join("")}</ul></div>` : ""}
  <div class="nottvo"><section><h2>Síðurnar</h2><div class="spj abend"><ul>${Object.entries(s.sidur).sort((x, y) => y[1].sek - x[1].sek).map(([k, x]) => `<li class="sul"><b>${HEITI[k]}</b><span class="maelir"><i style="width:${(x.sek / mest) * 100}%"></i></span><span>${x.fjoldi ? `${sinnum(x.fjoldi)}, ${lengd(x.sek)}` : "ekki opnuð"}</span></li>`).join("")}</ul></div></section>
  <section><h2>Spurningarnar</h2><div class="spj abend"><ul>${spurt.length ? spurt.map(([k, x]) => `<li class="sul"><b>${h(safn(k))}</b><span>${x.klarad} af ${x.byrjad} klárað</span></li>`).join("") : "<li>Engar lotur á tímabilinu</li>"}</ul></div></section></div>` : `<p class="notyfir">Engin notkun á þessu tímabili</p>`}
  ${appidHjaHverjum(l)}
  <h2 id="skrefin">Skref fyrir skref</h2><div class="flisar" role="group" aria-label="Nemandi">${l.map((x) => `<button data-notnem="${h(x.id)}" aria-pressed="${x.id === val.nem}">${h(x.nafn)}</button>`).join("")}</div>${n ? einn(n) : ""}`;
}
export const notkunSida = () => `<div id="notkun">${innihald()}</div>`;
// Teiknað aftur á staðnum þegar ný virkni berst. Það sem er opið helst opið.
export function teiknaNotkun(rot) { const e = rot.querySelector("#notkun"); if (!e) return; const op = new Set([...e.querySelectorAll("details[open] summary b")].map((b) => b.textContent)), nem = e.dataset.nem; const t = innihald(); if (e.dataset.t === t) return; e.innerHTML = t; e.dataset.t = t; if (nem === val.nem) e.querySelectorAll("details").forEach((d) => (d.open = op.has(d.querySelector("b").textContent))); e.dataset.nem = val.nem; }
