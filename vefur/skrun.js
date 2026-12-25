// Skrun: endalaus straumur af lesefni og myndböndum úr glærunum, og spurning við og við. Eitt spjald fyllir skjáinn og strokið er upp í það næsta.
// Spurningarnar eru þær sömu og annars staðar og svörin telja eins (runan, tölurnar og upprifjunin). Hvað kemur næst ræðst í straumur.js.
// KVÓTI: spurning er ekki sótt fyrr en tvö spjöld eru í hana, og aðeins ein í einu.
import { eg, saekja, hladaYfirlit, hladaStokk, safnid, spurningar, umferd, svara, fjoldiSp, hondFyrir, runan, falid, myndaslod, blanda } from "./gogn.js";
import { litur, grafik, hljod, erHljodlaust, mutatakki, skilabod } from "./leikur.js";
import { saekjaMynd } from "./myndir.js";
import { geislar } from "./teikningar.js";
import { MARK } from "./runa.js";
import { takturA, takturAf } from "./taktur.js";
import { tegund, erMoli, erSaga, erSyrpa, sogusenur, syrpusenur, undirskrift, lengd, skjatexti, merki, draga, PASA } from "./straumur.js";

const h = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const TAKN = {
  geyma: '<path d="M12 21.500 3 12.500a5.800 5.800 0 0 1 9-7.200 5.800 5.800 0 0 1 9 7.200z"/>', senda: '<path d="M13 3l9 8.500-9 8.500v-5c-5 0-8 1.500-11 5 .5-7 4-11.500 11-12z"/>', lesa: '<path d="M2 4c4-1 7-.5 9 1.500V21c-2-1.800-5-2.300-9-1.500zM22 4c-4-1-7-.5-9 1.500V21c2-1.800 5-2.300 9-1.500z"/>', spyrja: '<path d="M14 0 3 14h7l-2 10L21 9h-8z"/>',
  spila: '<path d="M6 3l15 9-15 9z"/>', aftur: '<path d="M12 4a8 8 0 1 1-7.700 5.800l2.900.8A5 5 0 1 0 12 7v4L5.500 5.500 12 0z"/>', rodd: '<path d="M2 8h5l6-5v18l-6-5H2zM16 8a5 5 0 0 1 0 8zM18 4a9 9 0 0 1 0 16l-1-2a7 7 0 0 0 0-12z"/>',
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

// Myndbönd sem eru til með upplestri: { "safn/nr": { u, t } } og { safn: { u, t, nr } }. Búið til með scripts/skrun.
let upplesid = {}, upBid = null; const hladaUpplestri = () => (upBid ??= saekja("data/skrun-hljod.json").then((j) => (upplesid = j || {})).catch(() => {}));
const SIUR = { moli: erMoli, saga: erSaga, syrpa: erSyrpa };
async function glaera(teg) {
  const l = await sofnin(), oftar = hondFyrir().map((x) => x.slug), geymd = geymt.map(([s]) => s); let sidast = spjold.at(-1)?.slug || "";
  const medRodd = teg === "moli" ? [] : l.filter((s) => (teg === "syrpa" ? upplesid[s.slug] : Object.keys(upplesid).some((k) => k.startsWith(s.slug + "/"))));
  for (let n = 0; n < 14; n++) {
    const s = draga(n < 8 && medRodd.length ? medRodd : l, { oftar, geymd, sidast }); sidast = s.slug; let g; try { g = await hladaStokk(s.slug); } catch (e) { if (n > 2) throw e; continue; }
    const til = g.slides.map((x, i) => [x, i]).filter(([x, i]) => (n > 9 || !sed.has(lykillGlaeru(s.slug, i))) && !spjold.some((y) => y.slug === s.slug && y.i === i) && SIUR[teg](x) && (!x.image || myndaslod(x.image)));
    const lesid = Math.random() < 0.85 || window.DEMO_PAKKI ? upplesid[s.slug] : null; // tilbúin syrpa með upplestri
    if (teg === "syrpa" && lesid && !spjold.some((y) => y.lykill === s.slug) && lesid.nr.every((i) => g.slides[i])) { const senur = syrpusenur(s.titill, lesid.nr.map((i) => g.slides[i])); if (undirskrift(senur) === lesid.u) return { teg, slug: s.slug, nrin: lesid.nr, senur, lykill: s.slug, t: lesid.t }; }
    if (teg === "syrpa" && n < 8) continue; // helst myndbönd sem eru lesin upp
    if (teg === "syrpa") { if (til.length < 4) continue; const v = blanda(til).slice(0, 5).sort((a, b) => a[1] - b[1]); return { teg, slug: s.slug, nrin: v.map((x) => x[1]), senur: syrpusenur(s.titill, v.map((x) => x[0])) }; }
    if (teg === "saga") { const l2 = til.filter(([, i]) => upplesid[lykillGlaeru(s.slug, i)]), [v] = blanda(l2); if (v) { const senur = sogusenur(v[0]), k = lykillGlaeru(s.slug, v[1]), y = upplesid[k]; if (undirskrift(senur) === y.u) return { teg, slug: s.slug, i: v[1], g: v[0], senur, lykill: k, t: y.t }; } if (n < 8) continue; }
    const medMynd = til.filter(([x]) => x.image), [v] = blanda(medMynd.length && Math.random() < 0.9 ? medMynd : til); if (v) return { teg, slug: s.slug, i: v[1], g: v[0], senur: teg === "saga" ? sogusenur(v[0]) : null };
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
let myndbond = null; async function youtube() {
  myndbond ??= await saekja("data/myndbond.json"); const l = myndbond.filter((m) => !notadar.has(m.id) && (!flokkur || m.flokkur === flokkur)), ny = l.filter((m) => !sed.has("yt/" + m.id)), [m] = blanda(ny.length ? ny : l); if (!m) return null; notadar.add(m.id); return { teg: "youtube", m };
}
async function naesta() {
  const t = tegund(spjold.length); if (t === "pasa") return { teg: "pasa", svorud, rett };
  if (t === "spurning") { const s = await spurning().catch((e) => (console.error(e), null)); if (s) return s; }
  if (t === "youtube") { const y = await youtube().catch(() => null); if (y) return y; }
  return (await glaera(SIUR[t] ? t : "saga")) || glaera("moli");
}
// Alltaf tvö spjöld tilbúin fyrir neðan
async function fylla() {
  if (flokkur === "geymt" || bidur) return bidur; const min = lota;
  bidur = (async () => { while (min === lota && spjold.length < her + 3) { const x = await naesta(); if (min !== lota) return; if (!x) break; spjold.push(x); if (x.senur) [...new Set(x.senur.map((s) => s.mynd))].forEach((m) => saekjaMynd(m)); else if (x.g?.image) saekjaMynd(x.g.image); if (x.q) saekjaMynd(x.q.mynd || x.q.myndEftir); baeta(x, spjold.length - 1); } })();
  try { await bidur; rot?.querySelector(".skvilla")?.remove(); } catch (e) { console.error(e); if (min === lota) villa(); } finally { if (min === lota) bidur = null; }
}
function villa() { const f = rot?.querySelector(".skflaedi"); if (!f) return; f.querySelector(".skvilla")?.remove(); f.insertAdjacentHTML("beforeend", '<section class="skspj skvilla" style="--c:#4a5560"><div class="skmidja"><h2>Náði ekki í meira</h2><p>Athugaðu netið og reyndu aftur.</p><button class="takki" data-sk="reyna">Reyna aftur</button></div></section>'); }

/* ---------- Spjöldin ---------- */
// Glæran sem hnapparnir eiga við. Í syrpu er það sú sem er á skjánum.
const nrGlaeru = (x) => x.i ?? x.nrin?.[Math.max(0, Math.min(x.nrin.length - 1, (x.sena || 0) - 1))];
const erHjarta = (x) => erGeymt({ slug: x.slug, i: nrGlaeru(x) });
const hlid = (x) => `<div class="skhlid">${x.senur ? `<button class="skavatar" data-sk="lesa">${grafik(safnid(x.slug))}<span>Lesefni</span></button>` : ""}${nrGlaeru(x) === undefined ? "" : `<button data-sk="geyma" aria-pressed="${erHjarta(x)}">${takn("geyma")}<span>${erHjarta(x) ? "Geymt" : "Geyma"}</span></button>`}${!x.senur && safnid(x.slug)?.fjoldi ? `<button data-sk="lesa">${takn("lesa")}<span>Lesefni</span></button>` : ""}${x.teg !== "spurning" && fjoldiSp(x.slug) ? `<button data-spila="${h(x.slug)}">${takn("spyrja")}<span>Spurningar</span></button>` : ""}${x.senur ? `<button data-sk="senda">${takn("senda")}<span>Senda</span></button>` : ""}</div>`;
const myndin = (x, alt) => (x.g.image ? `<img src="${h(myndaslod(x.g.image))}" alt="${h(alt)}" decoding="async">` : grafik(safnid(x.slug)).replace('class="graf"', 'class="graf valid"'));
const texti = (x) => { const b = (x.g.body || "").trim(); return b ? `<div class="sktexti"><p>${h(b)}</p></div><button class="skmeira" data-sk="meira" hidden>Lesa meira</button>` : ""; };
const merkimidi = (x) => `<span class="skmidi">${h(safnid(x.slug)?.titill || "Hraðapakki")}</span>`;
function innihald(x) {
  if (x.teg === "pasa") return `<div class="skmidja"><h2>${PASA} spjöld búin</h2><p>${x.svorud ? `Þú fékkst ${x.rett} af ${x.svorud} rétt á leiðinni.` : "Prófaðu að svara spurningunum á leiðinni, þær telja í rununa."}</p><button class="takki" data-spila="hradapakki">Taka Hraðapakka</button><button class="lina-takki" data-sk="afram">Halda áfram að skruna</button>${falid("skrun") ? '<button class="textatakki" data-aftur="skrun">Setja Skrun aftur á forsíðuna</button>' : ""}</div>`;
  if (x.teg === "spurning") {
    const { q, d } = x, m = myndaslod(q.mynd || (d && q.myndEftir)); return `<div class="skmynd">${m ? `<img src="${h(m)}" alt="${q.mynd ? "Mynd með spurningunni" : ""}">` : grafik(safnid(x.slug))}</div>${hlid(x)}<div class="skblad skspurn">${merkimidi(x)}<h2>${h(q.texti)}</h2>${d ? `<div class="sksvar ${d.rett ? "rett" : ""}" role="status"><span>${d.rett ? "Rétt!" : d.pass ? "Rétt svar er" : "Rangt. Rétt svar er"}</span><b class="L">${h(d.svar)}</b></div>` : `<form autocomplete="off"><label class="sr" for="sk${x.nr}">Svarið þitt</label><input id="sk${x.nr}" placeholder="Svarið þitt" enterkeyhint="send" autocapitalize="off"><button class="takki">Svara</button></form><button class="skmeira" data-sk="pass">Veit ekki, sýna svarið</button>`}</div>`;
  }
  if (x.teg === "youtube") return `<div class="skyt"><div class="skytr"></div></div><div class="skblad"><span class="skmidi">${h(x.m.ras)}</span><h2>${h(x.m.titill)}</h2><a class="skmeira" href="https://www.youtube.com/watch?v=${x.m.id}" target="_blank" rel="noopener">Opna á YouTube</a></div>`;
  if (x.senur) return `<button class="skvid" data-sk="stopp" aria-label="Stöðva eða halda áfram"><span class="skmyndir"></span><span class="skskuggi"></span><span class="skstikur">${x.senur.map(() => "<i><b></b></i>").join("")}</span><span class="sktal"></span><span class="skum"><b>${h(x.teg === "saga" ? x.g.title : safnid(x.slug).titill)}</b><span>${x.teg === "saga" ? h(safnid(x.slug).titill) : ""} ${h(merki(safnid(x.slug).flokkur))}</span></span><span class="skspila">${takn("spila")}</span></button>${hlid(x)}<div class="sklok" hidden><button class="takki" data-sk="aftur">Horfa aftur</button><button class="lina-takki" data-sk="lesa">Lesa allt</button><button class="sknaest" data-sk="nidur">Næsta kemur</button></div>`;
  return `<div class="skmynd">${myndin(x, x.g.title)}</div>${hlid(x)}<div class="skblad">${merkimidi(x)}<h2>${h(x.g.title)}</h2>${texti(x)}</div>`;
}
const spjald = (x, nr) => { x.nr = nr; return `<section class="skspj sk-${x.teg}" data-nr="${nr}" style="--c:${x.slug ? litur(safnid(x.slug) || { slug: x.slug, flokkur: "" }) : x.m ? "#c62b24" : "#1d1a16"}">${GEISLAR}<div class="skinni">${innihald(x)}</div></section>`; };
// „Lesa meira“ sést aðeins ef textinn kemst ekki fyrir
const maela = (e) => { const t = e?.querySelector(".sktexti"), m = t?.nextElementSibling; if (m && !e.classList.contains("opid")) m.hidden = t.scrollHeight <= t.clientHeight + 4; };
function baeta(x, nr) { const f = rot?.querySelector(".skflaedi"); if (!f) return; f.querySelector(".skbid")?.remove(); f.insertAdjacentHTML("beforeend", spjald(x, nr)); const e = f.lastElementChild; sjar.observe(e); maela(e); }
const endurteikna = (x) => { const e = rot?.querySelector(`[data-nr="${x.nr}"]`); if (e) { e.querySelector(".skinni").innerHTML = innihald(x); maela(e); } };

/* ---------- Myndböndin ----------
   Aðeins spjaldið sem er á skjánum spilast. Senan er mynd sem rennur hægt til hliðar og texti sem birtist orð fyrir orð. */
let virkt = -1, timi = 0, stopp = false;
/* Upplesturinn: ein skrá með öllu myndbandinu, og t segir hvenær hver sena byrjar. Einn og sami spilarinn er notaður alls staðar, því
   símar leyfa ekki hljóð fyrr en ýtt hefur verið á skjáinn, og leyfið fylgir spilaranum. */
const spilari = new Audio(), ROTIN = window.DEMO_PAKKI ? "" : new URL("../", import.meta.url).href; spilari.preload = "auto"; let lyst = "", bannad = false;
const THOGN = "data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==";
function opnaHljod() { bannad = false; if (!lyst) { spilari.src = THOGN; spilari.play().catch(() => {}); } }
addEventListener("click", () => { if (!lyst) opnaHljod(); }, { once: true, capture: true });
const synaHljodtakka = () => { const b = rot?.querySelector(".skhljod"); if (b) b.hidden = !bannad || erHljodlaust() || !spjold[virkt]?.t; };
// Skilar true ef upplesturinn ræður ferðinni, annars er tíminn talinn eins og áður
async function lesaSenu(x) {
  if (!x.t || erHljodlaust() || bannad) return false; const fra = x.t[x.sena]; try {
    if (lyst !== x.lykill) { lyst = x.lykill; spilari.src = `${ROTIN}hljod/${x.lykill.replace("/", "-")}.mp3`; }
    if (Math.abs(spilari.currentTime - fra) > 0.35) spilari.currentTime = fra; if (spilari.paused) await spilari.play(); return true;
  } catch (v) { if (v.name === "NotAllowedError") bannad = true; if (v.name !== "AbortError") { lyst = ""; return false; } return null; }
}
const spjaldid = () => rot?.isConnected && rot.querySelector(`[data-nr="${virkt}"]`);
function stodva() { clearTimeout(timi); timi = 0; spilari.pause(); takturAf(); if (spjaldid()) spjaldid().classList.add("stopp"); }
function virkja(nr) {
  if (nr === virkt) return; stodva(); rot.querySelectorAll(".skytr iframe").forEach((y) => y.remove()); virkt = nr; stopp = false; const x = spjold[nr], e = spjaldid(); if (!x || !e) return;
  if (x.senur) { if (x.buid) { x.sena = 0; x.buid = false; } spilaSenu(); }
  synaHljodtakka();
  if (x.m) e.querySelector(".skytr").innerHTML = window.DEMO_PAKKI ? `<p>${takn("spila")}Hér spilast myndbandið á síðunni sjálfri. YouTube er lokað í prufunni.</p>` : `<iframe src="https://www.youtube-nocookie.com/embed/${x.m.id}?autoplay=1&mute=1&playsinline=1&rel=0" title="${h(x.m.titill)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
}
const timi_ = (x, n) => (x.t && !erHljodlaust() && !bannad ? Math.max(400, (x.t[n + 1] - x.t[n]) * 1000) : lengd(x.senur[n]));
function spilaSenu(afram_ = false) {
  clearTimeout(timi); const x = spjold[virkt], e = spjaldid(); if (!x?.senur || !e || stopp || document.hidden) return; x.sena ??= 0; const s = x.senur[x.sena], ms = timi_(x, x.sena); x.buid = false;
  e.classList.remove("stopp"); e.querySelector(".sklok").hidden = true; e.style.setProperty("--ms", ms + "ms");
  const m = e.querySelector(".skmyndir"), nu = m.lastElementChild; if (nu?.dataset.m !== s.mynd || (!x.sena && !afram_)) { const i = new Image(); i.src = myndaslod(s.mynd); i.alt = ""; i.dataset.m = s.mynd; i.className = x.sena % 2 ? "h" : "v"; const l = x.senur.slice(x.sena).findIndex((y) => y.mynd !== s.mynd), n = x.senur.slice(x.sena, l < 0 ? undefined : x.sena + l).reduce((a, y, k) => a + timi_(x, x.sena + k), 0); i.style.animationDuration = `.5s,${n}ms`; m.append(i); while (m.childElementCount > 2) m.firstChild.remove(); }
  e.querySelectorAll(".skstikur i").forEach((b, i) => (b.className = i < x.sena ? "a" : i === x.sena ? "n" : "")); const tal = e.querySelector(".sktal"), bitar = skjatexti(s); let biti = -1, ord = -1; synaHjarta(x);
  // Orðið sem er verið að lesa er gult, og myndin stekkur nær eða fjær við annan hvern bita
  const synaOrd = (p) => {
    let b = bitar.findLastIndex((y) => y.ord[0].fra <= p); if (b < 0) b = 0; const o = bitar[b].ord.findLastIndex((y) => y.fra <= p); if (b === biti && o === ord) return;
    if (b !== biti) { tal.className = `sktal ${bitar[b].titill ? "titill" : ""}`; tal.innerHTML = `${!x.sena ? `<span class="skkrokur">${x.teg === "syrpa" ? `${x.nrin.length} hlutir sem þú þarft að kunna` : "Vissirðu þetta?"}</span>` : ""}<span class="skbiti">${bitar[b].ord.map((y) => `<i>${h(y.o)}</i>`).join(" ")}</span>`; e.querySelector(".skmyndir").classList.toggle("naer", (x.sena * 3 + b) % 4 > 1); }
    biti = b; ord = o; tal.querySelectorAll(".skbiti i").forEach((y, k) => (y.className = k === o ? "nu" : k < o ? "a" : ""));
  }; synaOrd(0);
  const afram = () => { if (spjold[virkt] !== x || stopp || !spjaldid()) return; if (x.sena + 1 < x.senur.length) { x.sena++; return spilaSenu(); } x.buid = true; e.querySelectorAll(".skstikur i").forEach((b) => (b.className = "a")); e.querySelector(".sklok").hidden = false; takturAf(); if (!matchMedia("(prefers-reduced-motion: reduce)").matches) timi = setTimeout(() => spjold[virkt] === x && x.buid && fletta(1), 3500); };
  const sena = x.sena, sami = () => spjold[virkt] === x && x.sena === sena && !stopp && !x.buid;
  lesaSenu(x).then((les) => {
    if (!sami()) return; synaHljodtakka(); if (les === null) return; clearTimeout(timi); if (!erHljodlaust() && !bannad && lyst !== null) takturA([...x.slug].reduce((a, c) => a + c.charCodeAt(0), 0)); const fra = performance.now(), alls = timi_(x, sena);
    const vakta = () => { if (!sami()) return; const p = les ? (spilari.currentTime - x.t[sena]) / (x.t[sena + 1] - x.t[sena]) : (performance.now() - fra) / alls; synaOrd(p); if (p >= 0.995 || (les && spilari.ended)) { if (sena + 1 >= x.senur.length) spilari.pause(); return afram(); } timi = setTimeout(vakta, 50); }; vakta();
  });
}
addEventListener("gb-hljod", () => { stodva(); if (rot?.isConnected && !stopp && !spjold[virkt]?.buid) spilaSenu(); synaHljodtakka(); });
document.addEventListener("visibilitychange", () => (document.hidden ? stodva() : spjold[virkt]?.buid || spilaSenu())); addEventListener("hashchange", () => { if (location.hash !== "#skrun") stodva(); });

/* ---------- Haus: flokkar og dagurinn ---------- */
const dagur = () => { const r = runan(); return r ? (r.buid ? "Dagurinn er kominn" : `${r.idag} af ${MARK} svörum í dag`) : ""; };
const flokkar = (l) => [["", "Fyrir þig"], ["geymt", "Geymt"], ...[...new Set(l.map((s) => s.flokkur.split("/")[0]))].filter((f) => l.filter((s) => s.flokkur.startsWith(f)).length > 4).map((f) => [f, f.split(" og ")[0]])];
export async function skrunsida() {
  const [l] = await Promise.all([hladaYfirlit(), hladaUpplestri()]), a = eg?.uid || ""; if (eigandi !== a) { eigandi = a; geymt = lesa(lykill("geymt")); sed = new Set(lesa(lykill("sed"))); flokkur = ""; nyr(); }
  return `<div id="skrun"><div class="skhaus"><button class="skloka" data-slod="heim" aria-label="Loka, á forsíðu"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 2l12 12M14 2 2 14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button><div class="skflokkar" role="group" aria-label="Hvað viltu sjá?">${flokkar(l).map(([i, n]) => `<button data-skfl="${h(i)}" aria-pressed="${i === flokkur}">${h(n)}</button>`).join("")}</div>${mutatakki()}</div><div class="skdagur" role="status">${dagur()}</div><div class="skflaedi" tabindex="-1"></div><button class="skhljod" data-sk="hljod" hidden>${takn("rodd")}Kveikja á lestri</button><div class="skorvar"><button data-sk="upp" aria-label="Fyrra spjald">${takn("upp")}</button><button data-sk="nidur" aria-label="Næsta spjald">${takn("nidur")}</button></div></div>`;
}
// Kallað þegar síðan er komin á skjáinn. Sé komið til baka úr lesefni heldur straumurinn áfram þar sem frá var horfið.
export function raesaSkrun(sida) {
  rot = sida.querySelector("#skrun"); sjar?.disconnect(); if (!rot) return; const f = rot.querySelector(".skflaedi");
  sjar = new IntersectionObserver((l) => l.forEach((x) => { if (!x.isIntersecting) return; const nr = +x.target.dataset.nr; if (Number.isNaN(nr)) return; if (nr !== her) x.target.classList.contains("sk-spurning") || document.activeElement?.closest?.("#skrun form") && document.activeElement.blur(); her = nr; virkja(nr); const s = spjold[nr]; if (s?.i !== undefined && !sed.has(lykillGlaeru(s.slug, s.i))) { sed.add(lykillGlaeru(s.slug, s.i)); skrifa(lykill("sed"), [...sed].slice(-3000)); } if (s?.m) { sed.add("yt/" + s.m.id); skrifa(lykill("sed"), [...sed].slice(-3000)); } fylla(); }), { root: f, threshold: 0.6 });
  new ResizeObserver(() => { if (!f.isConnected) return; f.scrollTop = her * f.clientHeight; f.querySelectorAll(".skspj").forEach(maela); }).observe(f);
  teikna(); f.focus({ preventScroll: true });
}
async function teikna() {
  const f = rot.querySelector(".skflaedi"), min = lota; stodva(); virkt = -1; f.innerHTML = "";
  if (flokkur === "geymt" && !spjold.length) { for (const [slug, i] of [...geymt].reverse().slice(0, 100)) { try { const g = (await hladaStokk(slug)).slides[i]; if (min !== lota) return; if (g && safnid(slug)) spjold.push({ teg: "moli", slug, i, g }); } catch { /* safnið er ekki lengur til */ } } }
  if (flokkur === "geymt" && !spjold.length) { f.innerHTML = `<section class="skspj" style="--c:#0b7a4c">${GEISLAR}<div class="skmidja"><h2>Ekkert geymt enn</h2><p>Ýttu á Geyma á spjaldi sem þú vilt rifja upp seinna.</p><button class="takki" data-skfl="">Byrja að skruna</button></div></section>`; return; }
  const h0 = her; if (!spjold.length) f.innerHTML = '<section class="skspj skbid" style="--c:#12823f"></section>'; spjold.forEach(baeta); f.scrollTop = h0 * f.clientHeight; her = h0; fylla();
}
const fletta = (d) => { const f = rot.querySelector(".skflaedi"); f.scrollTo({ top: (her + d) * f.clientHeight, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };

/* ---------- Smellir og lyklaborð ---------- */
let hogg = 0;
function hjarta(x, a) {
  const i = nrGlaeru(x), til = erHjarta(x); if (i === undefined || a === til) return; geymt = a ? [...geymt, [x.slug, i]] : geymt.filter(([s, n]) => s !== x.slug || n !== i); skrifa(lykill("geymt"), geymt); synaHjarta(x); if (!x.senur || !x.t) hljod(a ? "rett" : "spil");
}
function synaHjarta(x) { const b = rot?.querySelector(`[data-nr="${x.nr}"] [data-sk=geyma]`), a = erHjarta(x); if (!b) return; b.setAttribute("aria-pressed", a); b.lastChild.textContent = a ? "Geymt" : "Geyma"; }
function springa(e, ev) { const r = e.getBoundingClientRect(), s = document.createElement("span"); s.className = "skhjarta"; s.innerHTML = takn("geyma"); s.style.left = (ev?.clientX ? ev.clientX - r.left : r.width / 2) + "px"; s.style.top = (ev?.clientY ? ev.clientY - r.top : r.height / 2) + "px"; e.append(s); setTimeout(() => s.remove(), 800); }
async function senda(x) {
  const url = `${ROTIN || "https://steinim00.github.io/gettu-betur/"}#glaerur/${x.slug}`, title = x.g?.title || safnid(x.slug).titill;
  try { if (navigator.share && !window.DEMO_PAKKI) return await navigator.share({ title, url }); await navigator.clipboard.writeText(url); skilabod("Hlekkurinn er afritaður"); } catch (v) { if (v.name !== "AbortError") skilabod("Náði ekki að afrita hlekkinn"); }
}
async function svaraSpjaldi(x, hratt) {
  if (x.d || x.bid) return; x.bid = true; const e = rot.querySelector(`[data-nr="${x.nr}"]`); e.querySelectorAll("button,input").forEach((b) => (b.disabled = true));
  try { const d = await svara(x.q, hratt); if (!d) throw new Error("tómt"); x.d = { ...d, pass: hratt === null }; svorud++; if (d.rett) rett++; hljod(d.rett ? "rett" : "rangt"); endurteikna(x); const t = rot?.querySelector(".skdagur"); if (t) t.textContent = dagur(); }
  catch (v) { console.error(v); e.querySelectorAll("button,input").forEach((b) => (b.disabled = false)); skilabod("Náði ekki að vista svarið. Athugaðu netið og reyndu aftur."); } finally { x.bid = false; }
}
// Skilar true ef smellurinn átti við Skrunið
export function skrunsmellur(b, ev) {
  const d = b.dataset; if ("skfl" in d) { if (flokkur === d.skfl) return true; flokkur = d.skfl; nyr(); hljod("spil"); rot.querySelectorAll(".skflokkar button").forEach((x) => { const a = x.dataset.skfl === flokkur; x.setAttribute("aria-pressed", a); if (a) x.scrollIntoView({ block: "nearest", inline: "center" }); }); teikna(); return true; }
  if (!d.sk) return false; const e = b.closest(".skspj"), x = spjold[+e?.dataset.nr];
  if (d.sk === "upp") fletta(-1); if (d.sk === "nidur" || d.sk === "afram") fletta(1); if (d.sk === "reyna") { e.remove(); fylla(); }
  // Eitt högg stoppar eða heldur áfram, tvö í röð gefa hjarta (og myndbandið heldur áfram)
  if (d.sk === "stopp") { const nu = performance.now(), tvo = nu - hogg < 320; hogg = tvo ? 0 : nu; stopp = !stopp; stopp ? stodva() : spilaSenu(true); if (tvo) { hjarta(x, true); springa(e, ev); } }
  if (d.sk === "aftur") { x.sena = 0; stopp = false; spilaSenu(); }
  if (d.sk === "hljod") { opnaHljod(); stopp = false; spilaSenu(); }
  if (d.sk === "pass") svaraSpjaldi(x, null);
  if (d.sk === "meira") { const o = e.classList.toggle("opid"); b.textContent = o ? "Lesa minna" : "Lesa meira"; if (!o) e.querySelector(".sktexti").scrollTop = 0; }
  if (d.sk === "geyma") hjarta(x, !erHjarta(x));
  if (d.sk === "senda") senda(x);
  if (d.sk === "lesa") { const i = nrGlaeru(x); opna = i === undefined ? null : { slug: x.slug, i }; hljod("spil"); location.hash = "glaerur/" + x.slug; }
  return true;
}
export const skrunsvar = (form) => { const x = spjold[+form.closest(".skspj").dataset.nr], s = form.querySelector("input").value; if (s.trim()) svaraSpjaldi(x, s); };
export function skruntakki(e) {
  if (!rot?.isConnected || e.target.matches("input,textarea")) return; const d = { ArrowDown: 1, PageDown: 1, j: 1, ArrowUp: -1, PageUp: -1, k: -1 }[e.key]; if (d) { e.preventDefault(); fletta(d); } if (e.key === " " && !e.target.closest("button,a") && spjold[virkt]?.senur) { e.preventDefault(); spjaldid().querySelector(".skvid").click(); }
}
// Lesefni úr Skruninu opnast á sömu glæru
export const takaSkrunglaeru = (slug) => { const o = opna; opna = null; return o?.slug === slug ? o.i : -1; };
