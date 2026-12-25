// Skrun: endalaus straumur af fróðleik úr glærunum, ágiskunum og spurningum. Eitt spjald fyllir skjáinn og strokið er upp í það næsta.
// Spurningarnar eru þær sömu og annars staðar og svörin telja eins (runan, tölurnar og upprifjunin). Hvað kemur næst ræðst í straumur.js.
// KVÓTI: spurning er ekki sótt fyrr en tvö spjöld eru í hana, og aðeins ein í einu.
import { stada, eg, hladaYfirlit, hladaStokk, safnid, spurningar, umferd, svara, fjoldiSp, hondFyrir, runan, falid, myndaslod, blanda } from "./gogn.js";
import { litur, grafik, hljod, mutatakki, skilabod } from "./leikur.js";
import { saekjaMynd } from "./myndir.js";
import { geislar } from "./teikningar.js";
import { MARK } from "./runa.js";
import { tegund, erMoli, erGiska, draga, PASA } from "./straumur.js";

const h = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const TAKN = {
  geyma: '<path d="M5 2h14v20l-7-5.500L5 22z"/>', lesa: '<path d="M2 4c4-1 7-.5 9 1.500V21c-2-1.800-5-2.300-9-1.500zM22 4c-4-1-7-.5-9 1.500V21c2-1.800 5-2.300 9-1.500z"/>', spyrja: '<path d="M14 0 3 14h7l-2 10L21 9h-8z"/>',
  upp: '<path d="M12 5l9 10-3 3-6-7-6 7-3-3z"/>', nidur: '<path d="M12 19 3 9l3-3 6 7 6-7 3 3z"/>'
};
const takn = (n) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${TAKN[n]}</svg>`;
const GEISLAR = `<svg class="skgeislar" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${geislar(195, 300, 900, 22, "rgb(0 0 0/.09)")}</svg>`;

/* ---------- Geymt á tækinu: það sem nemandinn geymir og það sem hann hefur séð ---------- */
const lesa = (k) => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } }, skrifa = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* gildir þá bara núna */ } };
const lykill = (n) => `gb-skrun-${n}${eg ? "-" + eg.uid : ""}`;
let geymt = [], sed = new Set(), eigandi = null;
const erGeymt = (x) => geymt.some(([s, i]) => s === x.slug && i === x.i);

/* ---------- Straumurinn ---------- */
let flokkur = "", spjold = [], her = 0, bidur = null, lota = 0, svorud = 0, rett = 0, rot = null, sjar = null, opna = null, notadar = new Set();
const nyr = () => { spjold = []; her = 0; svorud = rett = 0; bidur = null; lota++; notadar = new Set(); };
const sofnin = async () => (await hladaYfirlit()).filter((s) => s.fjoldi > 3 && (!flokkur || s.flokkur.split("/")[0] === flokkur));
const lykillGlaeru = (slug, i) => `${slug}/${i}`;

async function glaera(giska) {
  const l = await sofnin(), oftar = hondFyrir().map((x) => x.slug), geymd = geymt.map(([s]) => s); let sidast = spjold.at(-1)?.slug || "";
  for (let n = 0; n < 14; n++) {
    const s = draga(l, { oftar, geymd, sidast }); sidast = s.slug; let g; try { g = await hladaStokk(s.slug); } catch (e) { if (n > 2) throw e; continue; }
    const til = g.slides.map((x, i) => [x, i]).filter(([x, i]) => (n > 9 || !sed.has(lykillGlaeru(s.slug, i))) && !spjold.some((y) => y.slug === s.slug && y.i === i) && (giska ? erGiska(x, g.slides, s.titill) : erMoli(x)) && (!x.image || myndaslod(x.image)));
    const medMynd = til.filter(([x]) => x.image), [v] = blanda(medMynd.length && Math.random() < 0.9 ? medMynd : til); if (v) return { teg: giska ? "giska" : "moli", slug: s.slug, i: v[1], g: v[0] };
  }
  return null;
}
// Spurt er helst úr einhverju sem var rétt í þessu á skjánum
async function spurning() {
  const nyleg = [...new Set(spjold.slice(-9).map((x) => x.slug).filter(Boolean))].reverse(), hond = flokkur ? [] : blanda(hondFyrir().map((x) => x.slug));
  for (const slug of [...nyleg, ...hond].filter((s) => fjoldiSp(s)).slice(0, 6)) {
    const l = (await spurningar(slug)).filter((q) => !notadar.has(q.id)); if (!l.length) continue; const [q] = await umferd(l, 1); if (q) { notadar.add(q.id); return { teg: "spurning", slug: q.slug, q, sast: nyleg.includes(slug) }; }
  } return null;
}
async function naesta() {
  const t = tegund(spjold.length); if (t === "pasa") return { teg: "pasa", svorud, rett };
  if (t === "spurning") { const s = await spurning().catch((e) => (console.error(e), null)); if (s) return s; }
  return (await glaera(t === "giska")) || glaera(false);
}
// Alltaf tvö spjöld tilbúin fyrir neðan
async function fylla() {
  if (flokkur === "geymt" || bidur) return bidur; const min = lota;
  bidur = (async () => { while (min === lota && spjold.length < her + 3) { const x = await naesta(); if (min !== lota) return; if (!x) break; spjold.push(x); if (x.g?.image) saekjaMynd(x.g.image); if (x.q) saekjaMynd(x.q.mynd || x.q.myndEftir); baeta(x, spjold.length - 1); } })();
  try { await bidur; rot?.querySelector(".skvilla")?.remove(); } catch (e) { console.error(e); if (min === lota) villa(); } finally { if (min === lota) bidur = null; }
}
function villa() { const f = rot?.querySelector(".skflaedi"); if (!f) return; f.querySelector(".skvilla")?.remove(); f.insertAdjacentHTML("beforeend", '<section class="skspj skvilla" style="--c:#4a5560"><div class="skmidja"><h2>Náði ekki í meira</h2><p>Athugaðu netið og reyndu aftur.</p><button class="takki" data-sk="reyna">Reyna aftur</button></div></section>'); }

/* ---------- Spjöldin ---------- */
const hlid = (x) => `<div class="skhlid">${x.i === undefined ? "" : `<button data-sk="geyma" aria-pressed="${erGeymt(x)}">${takn("geyma")}<span>${erGeymt(x) ? "Geymt" : "Geyma"}</span></button>`}${safnid(x.slug)?.fjoldi ? `<button data-sk="lesa">${takn("lesa")}<span>Lesefni</span></button>` : ""}${x.teg !== "spurning" && fjoldiSp(x.slug) ? `<button data-spila="${h(x.slug)}">${takn("spyrja")}<span>Spurningar</span></button>` : ""}</div>`;
const myndin = (x, alt) => (x.g.image ? `<img src="${h(myndaslod(x.g.image))}" alt="${h(alt)}" decoding="async">` : grafik(safnid(x.slug)).replace('class="graf"', 'class="graf valid"'));
const texti = (x) => { const b = (x.g.body || "").trim(); return b ? `<div class="sktexti"><p>${h(b)}</p></div><button class="skmeira" data-sk="meira" hidden>Lesa meira</button>` : ""; };
const merkimidi = (x) => `<span class="skmidi">${h(safnid(x.slug)?.titill || "Hraðapakki")}</span>`;
function innihald(x) {
  if (x.teg === "pasa") return `<div class="skmidja"><h2>${PASA} spjöld búin</h2><p>${x.svorud ? `Þú fékkst ${x.rett} af ${x.svorud} rétt á leiðinni.` : "Prófaðu að svara spurningunum á leiðinni, þær telja í rununa."}</p><button class="takki" data-spila="hradapakki">Taka Hraðapakka</button><button class="lina-takki" data-sk="afram">Halda áfram að skruna</button>${falid("skrun") ? '<button class="textatakki" data-aftur="skrun">Setja Skrun aftur á forsíðuna</button>' : ""}</div>`;
  if (x.teg === "spurning") {
    const { q, d } = x, m = myndaslod(q.mynd || (d && q.myndEftir)); return `<div class="skmynd">${m ? `<img src="${h(m)}" alt="${q.mynd ? "Mynd með spurningunni" : ""}">` : grafik(safnid(x.slug))}</div>${hlid(x)}<div class="skblad skspurn">${merkimidi(x)}<h2>${h(q.texti)}</h2>${d ? `<div class="sksvar ${d.rett ? "rett" : ""}" role="status"><span>${d.rett ? "Rétt!" : d.pass ? "Rétt svar er" : "Rangt. Rétt svar er"}</span><b class="L">${h(d.svar)}</b></div>` : `<form autocomplete="off"><label class="sr" for="sk${x.nr}">Svarið þitt</label><input id="sk${x.nr}" placeholder="Svarið þitt" enterkeyhint="send" autocapitalize="off"><button class="takki">Svara</button></form><button class="skmeira" data-sk="pass">Veit ekki, sýna svarið</button>`}</div>`;
  }
  if (x.teg === "giska" && !x.synt) return `<div class="skmynd">${myndin(x, "Mynd til að giska á")}</div>${hlid(x)}<div class="skblad"><span class="skmidi">${h(safnid(x.slug).titill)}</span><h2>${/^(Saga|Menning|Íþróttir|Hver er)/.test(safnid(x.slug).flokkur) ? "Hver eða hvað er þetta?" : "Hvað er þetta?"}</h2><button class="takki" data-sk="syna">Sýna svarið</button></div>`;
  return `<div class="skmynd">${myndin(x, x.g.title)}</div>${hlid(x)}<div class="skblad">${merkimidi(x)}<h2>${h(x.g.title)}</h2>${texti(x)}</div>`;
}
const spjald = (x, nr) => { x.nr = nr; return `<section class="skspj sk-${x.teg}" data-nr="${nr}" style="--c:${x.slug ? litur(safnid(x.slug) || { slug: x.slug, flokkur: "" }) : "#1d1a16"}">${GEISLAR}<div class="skinni">${innihald(x)}</div></section>`; };
// „Lesa meira“ sést aðeins ef textinn kemst ekki fyrir
const maela = (e) => { const t = e?.querySelector(".sktexti"), m = t?.nextElementSibling; if (m && !e.classList.contains("opid")) m.hidden = t.scrollHeight <= t.clientHeight + 4; };
function baeta(x, nr) { const f = rot?.querySelector(".skflaedi"); if (!f) return; f.querySelector(".skbid")?.remove(); f.insertAdjacentHTML("beforeend", spjald(x, nr)); const e = f.lastElementChild; sjar.observe(e); maela(e); }
const endurteikna = (x) => { const e = rot?.querySelector(`[data-nr="${x.nr}"]`); if (e) { e.querySelector(".skinni").innerHTML = innihald(x); maela(e); } };

/* ---------- Haus: flokkar og dagurinn ---------- */
const dagur = () => { const r = runan(); return r ? (r.buid ? "Dagurinn er kominn" : `${r.idag} af ${MARK} svörum í dag`) : ""; };
const flokkar = (l) => [["", "Fyrir þig"], ["geymt", "Geymt"], ...[...new Set(l.map((s) => s.flokkur.split("/")[0]))].filter((f) => l.filter((s) => s.flokkur.startsWith(f)).length > 4).map((f) => [f, f.split(" og ")[0]])];
export async function skrunsida() {
  const l = await hladaYfirlit(), a = eg?.uid || ""; if (eigandi !== a) { eigandi = a; geymt = lesa(lykill("geymt")); sed = new Set(lesa(lykill("sed"))); flokkur = ""; nyr(); }
  return `<div id="skrun"><div class="skhaus"><button class="skloka" data-slod="heim" aria-label="Loka, á forsíðu"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 2l12 12M14 2 2 14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button><div class="skflokkar" role="group" aria-label="Hvað viltu sjá?">${flokkar(l).map(([i, n]) => `<button data-skfl="${h(i)}" aria-pressed="${i === flokkur}">${h(n)}</button>`).join("")}</div>${mutatakki()}</div><div class="skdagur" role="status">${dagur()}</div><div class="skflaedi" tabindex="-1"></div><div class="skorvar"><button data-sk="upp" aria-label="Fyrra spjald">${takn("upp")}</button><button data-sk="nidur" aria-label="Næsta spjald">${takn("nidur")}</button></div></div>`;
}
// Kallað þegar síðan er komin á skjáinn. Sé komið til baka úr lesefni heldur straumurinn áfram þar sem frá var horfið.
export function raesaSkrun(sida) {
  rot = sida.querySelector("#skrun"); sjar?.disconnect(); if (!rot) return; const f = rot.querySelector(".skflaedi");
  sjar = new IntersectionObserver((l) => l.forEach((x) => { if (!x.isIntersecting) return; const nr = +x.target.dataset.nr; if (Number.isNaN(nr)) return; if (nr !== her) x.target.classList.contains("sk-spurning") || document.activeElement?.closest?.("#skrun form") && document.activeElement.blur(); her = nr; const s = spjold[nr]; if (s?.i !== undefined && !sed.has(lykillGlaeru(s.slug, s.i))) { sed.add(lykillGlaeru(s.slug, s.i)); skrifa(lykill("sed"), [...sed].slice(-3000)); } fylla(); }), { root: f, threshold: 0.6 });
  new ResizeObserver(() => { if (!f.isConnected) return; f.scrollTop = her * f.clientHeight; f.querySelectorAll(".skspj").forEach(maela); }).observe(f);
  teikna(); f.focus({ preventScroll: true });
}
async function teikna() {
  const f = rot.querySelector(".skflaedi"), min = lota; f.innerHTML = "";
  if (flokkur === "geymt" && !spjold.length) { for (const [slug, i] of [...geymt].reverse().slice(0, 100)) { try { const g = (await hladaStokk(slug)).slides[i]; if (min !== lota) return; if (g && safnid(slug)) spjold.push({ teg: "moli", slug, i, g }); } catch { /* safnið er ekki lengur til */ } } }
  if (flokkur === "geymt" && !spjold.length) { f.innerHTML = `<section class="skspj" style="--c:#0b7a4c">${GEISLAR}<div class="skmidja"><h2>Ekkert geymt enn</h2><p>Ýttu á Geyma á spjaldi sem þú vilt rifja upp seinna.</p><button class="takki" data-skfl="">Byrja að skruna</button></div></section>`; return; }
  const h0 = her; if (!spjold.length) f.innerHTML = '<section class="skspj skbid" style="--c:#12823f"></section>'; spjold.forEach(baeta); f.scrollTop = h0 * f.clientHeight; her = h0; fylla();
}
const fletta = (d) => { const f = rot.querySelector(".skflaedi"); f.scrollTo({ top: (her + d) * f.clientHeight, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };

/* ---------- Smellir og lyklaborð ---------- */
async function svaraSpjaldi(x, hratt) {
  if (x.d || x.bid) return; x.bid = true; const e = rot.querySelector(`[data-nr="${x.nr}"]`); e.querySelectorAll("button,input").forEach((b) => (b.disabled = true));
  try { const d = await svara(x.q, hratt); if (!d) throw new Error("tómt"); x.d = { ...d, pass: hratt === null }; svorud++; if (d.rett) rett++; hljod(d.rett ? "rett" : "rangt"); endurteikna(x); const t = rot?.querySelector(".skdagur"); if (t) t.textContent = dagur(); }
  catch (v) { console.error(v); e.querySelectorAll("button,input").forEach((b) => (b.disabled = false)); skilabod("Náði ekki að vista svarið. Athugaðu netið og reyndu aftur."); } finally { x.bid = false; }
}
// Skilar true ef smellurinn átti við Skrunið
export function skrunsmellur(b) {
  const d = b.dataset; if ("skfl" in d) { if (flokkur === d.skfl) return true; flokkur = d.skfl; nyr(); hljod("spil"); rot.querySelectorAll(".skflokkar button").forEach((x) => { const a = x.dataset.skfl === flokkur; x.setAttribute("aria-pressed", a); if (a) x.scrollIntoView({ block: "nearest", inline: "center" }); }); teikna(); return true; }
  if (!d.sk) return false; const e = b.closest(".skspj"), x = spjold[+e?.dataset.nr];
  if (d.sk === "upp") fletta(-1); if (d.sk === "nidur" || d.sk === "afram") fletta(1); if (d.sk === "reyna") { e.remove(); fylla(); }
  if (d.sk === "syna") { x.synt = true; hljod("spil"); endurteikna(x); }
  if (d.sk === "pass") svaraSpjaldi(x, null);
  if (d.sk === "meira") { const o = e.classList.toggle("opid"); b.textContent = o ? "Lesa minna" : "Lesa meira"; if (!o) e.querySelector(".sktexti").scrollTop = 0; }
  if (d.sk === "geyma") { const a = !erGeymt(x); geymt = a ? [...geymt, [x.slug, x.i]] : geymt.filter(([s, i]) => s !== x.slug || i !== x.i); skrifa(lykill("geymt"), geymt); b.setAttribute("aria-pressed", a); b.lastChild.textContent = a ? "Geymt" : "Geyma"; hljod(a ? "rett" : "spil"); }
  if (d.sk === "lesa") { opna = x.i === undefined ? null : { slug: x.slug, i: x.i }; hljod("spil"); location.hash = "glaerur/" + x.slug; }
  return true;
}
export const skrunsvar = (form) => { const x = spjold[+form.closest(".skspj").dataset.nr], s = form.querySelector("input").value; if (s.trim()) svaraSpjaldi(x, s); };
export function skruntakki(e) {
  if (!rot?.isConnected || e.target.matches("input,textarea")) return; const d = { ArrowDown: 1, PageDown: 1, j: 1, ArrowUp: -1, PageUp: -1, k: -1 }[e.key]; if (d) { e.preventDefault(); fletta(d); }
}
// Lesefni úr Skruninu opnast á sömu glæru
export const takaSkrunglaeru = (slug) => { const o = opna; opna = null; return o?.slug === slug ? o.i : -1; };
