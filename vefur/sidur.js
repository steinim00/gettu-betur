// Síðurnar: Verkefni, Glærur, Glósur, Áhugavert, Bíólisti og Hver er. Slóðin (#glaerur/eldfjoll) ræður hvað sést,
// svo til baka-hnappurinn og hlekkir virka.
import { runan, tenging, varThjalfari, serSkrun, serLeiki, serLeik, stada, ferill, sem, eg, alvoru, opin, ROT, skraUt, fjoldiSp, framvinda, framvindaISafni, fjoldiNyrra, verkefnin, falid, skodadi, setjaAftur, erLesid, merkjaLesid, vista, nullstilla, hladaYfirlit, medSpurningum, fjoldiGlaera, safnid, hladaStokk, spurningar, biolisti, hverEr, myndaslod } from "./gogn.js";
import { ros } from "./teikningar.js";
import { hefjaOpnun, lokaOpnun } from "./opnun.js";
import { tilkinntak } from "./sending.js";
import { vaktaVirkni, synaSkref, stjornbord, stjornsmellur, stjornleit, teiknaUthlutun, endurnyjaVirkni } from "./stjorn.js";
import { raesaTog } from "./toga.js";
import { aefingSmellur, aefingInntak, nyttMinnis, lokaUpplestri } from "./aefing.js";
import { stillaHlid, synaHlid } from "./innskraning.js";
import { profsida, profInntak, profSkil, profTakki } from "./profid.js";
import { skrunsida, raesaSkrun, skrunsmellur, skrunsvar, skruntakki, takaSkrunglaeru, skrunhlekkur } from "./skrun.js";
import { reitasida, raesaReitir, reitasmellur, reitirEfst } from "./reitir.js";
import { uppsett, appsida, appsmellur, raesaAppid, bjodaTilkynningar, skiltiOskrad, tengjaOpnun } from "./app.js";
import { hljod, mutatakki, vixlaHljodi, rolegt, litur, framhlid, grafik, flokkspjald, spila, synaHeim, runutexti, rennsli, skilabod, laus, lokaSpurningu, pakkiBidur, afturISpurningar, haldaAfram, takaGlaeruUmSvar } from "./leikur.js";

const TAKN = {
  leikir: '<path fill-rule="evenodd" d="M7 5h10a6.500 6.500 0 0 1 6.300 5.200l.6 5.300a3.300 3.300 0 0 1-5.700 2.500L15.500 15h-7l-2.700 3A3.300 3.300 0 0 1 .1 15.500l.6-5.300A6.500 6.500 0 0 1 7 5zM6.500 7.500v2h-2v2h2v2h2v-2h2v-2h-2v-2zM17.500 7.300a1.400 1.400 0 1 0 .01 0zM15 10.300a1.400 1.400 0 1 0 .01 0z"/>',
  skrun: '<path fill-rule="evenodd" d="M10 1a9 9 0 0 1 7.200 14.400l6 6-2.300 2.300-6-6A9 9 0 1 1 10 1zm0 3.200a5.800 5.800 0 1 0 0 11.600 5.800 5.800 0 0 0 0-11.600z"/>',
  heim: '<path d="M12 2 1 12h3v10h6v-6h4v6h6V12h3z"/>', verkefni: '<path d="M3 5l9-3 2 5H9a2 2 0 0 0-2 2v9l-2 .7zM9 8h11a1.500 1.500 0 0 1 1.500 1.500v11A1.500 1.500 0 0 1 20 22H9z"/>', glaerur: '<path fill-rule="evenodd" d="M2 4h20v16H2zM5 17h14l-5-7-3 4-2-2zM8 7a1.800 1.800 0 1 0 .01 0z"/>',
  glosur: '<path d="M16 2l6 6L9 21l-7 1 1-7z"/>', ahugavert: '<path d="M12 1l3 7.500 8 .6-6 5.200 2 7.900L12 18l-7 4.200 2-7.900-6-5.200 8-.6z"/>', bio: '<path fill-rule="evenodd" d="M2 4h20v16H2zM4 6v2h2V6zM4 11v2h2v-2zM4 16v2h2v-2zM18 6v2h2V6zM18 11v2h2v-2zM18 16v2h2v-2zM10 8.500v7l6-3.500z"/>', hverer: '<path d="M12 2a5.500 5.500 0 1 1-.01 0zM1.500 23c0-6 4-9 10.500-9s10.500 3 10.500 9z"/>',
  app: '<path fill-rule="evenodd" d="M7 1h10a3 3 0 0 1 3 3v16a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V4a3 3 0 0 1 3-3zM6.500 5v12h11V5zM12 18.500a1.300 1.300 0 1 0 .01 0z"/>',
  stjorn: '<path d="M3 13h5v8H3zM10 3h5v18h-5zM17 8h5v13h-5z"/>', meira: '<path d="M3 3h7.500v7.500H3zM13.500 3H21v7.500h-7.500zM3 13.500h7.500V21H3zM13.500 13.500H21V21h-7.500z"/>', elding: '<path d="M14 0 3 14h7l-2 10L21 9h-8z"/>',
  sjonvarp: '<path fill-rule="evenodd" d="M8 1l4 4 4-4 1.500 1.500L14.500 5.500H22V20H2V5.500h7.500l-3-3zM4.500 8v9.500h11V8zM18 9v2h2V9zM18 13v2h2v-2z"/>', spila: '<path fill-rule="evenodd" d="M4 4h16a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zM10 8v8l6.500-4z"/>', hljodnemi: '<path d="M12 1a4 4 0 0 1 4 4v6a4 4 0 0 1-8 0V5a4 4 0 0 1 4-4zM5 10h2a5 5 0 0 0 10 0h2a7 7 0 0 1-6 6.900V20h4v2H7v-2h4v-3.100A7 7 0 0 1 5 10z"/>'
};
const MERKI = `<img src="${window.DEMO_PAKKI ? window.DEMO_PAKKI.myndir.merki || "" : new URL("ikon/merki.svg", import.meta.url).href}" alt="" width="40" height="40">`;
const takn = (n) => `<svg class="takn" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${TAKN[n]}</svg>`;
const SIDUR = [["heim", "Heim"], ["skrun", "Explore"], ["leikir", "Leikir"], ["verkefni", "Verkefni"], ["glaerur", "Glærur"], ["glosur", "Glósur"], ["ahugavert", "Áhugavert"], ["bio", "Bíólisti"], ["hverer", "Hver er"], ["stjorn", "Stjórnborð"]];
// [slóð, nafn, lýsing, í reitunum í Explore?]
const LEIKIR = [["uppbod", "Uppboðið", "Bjóddu hærra og stattu við það"], ["skuggabaldur", "Skuggabaldur", "Nefndu eins fáránlega staðreynd og þú getur"], ["milljon", "Viltu vinna milljón?", "Fimmtán spurningar upp í milljón"], ["timalina", "Timeline", "Raðaðu atburðunum í rétta tímaröð"]];
const sjaanlegar = () => SIDUR.filter(([i]) => (i !== "skrun" || serSkrun()) && (i !== "leikir" || serLeiki()) && (i !== "stjorn" || (opin() ? !eg : varThjalfari()))); // stjórnborðið er aðeins fyrir þjálfarann
// Stikan neðst í símanum: fjórar síður og „Meira“, Heim alltaf í miðjunni. Á breiðum skjá er valmyndin uppi (haus).
const flipar = () => { const til = sjaanlegar().map(([i]) => i), einn = (...l) => l.find((i) => til.includes(i)); return [einn("stjorn", "verkefni"), einn("skrun", "glosur"), "heim", "glaerur", "meira"]; };
const gamli = () => (window.DEMO_PAKKI ? "https://steinim00.github.io/gettu-betur/leikur.html" : ROT + "leikur.html");
const LITIR = ["#0b7a4c", "#2350d8", "#c62b24", "#7a2f9e", "#d22f6c", "#c4500a", "#0a7280"], lit = (i) => LITIR[i % LITIR.length];
const h = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const stadla = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
// Á síðunni sjálfri koma hlekkirnir úr gagnagrunninum. Hér er sama efni, með myndunum úr images/ahugavert.
// [flokkur, titill, mynd, slóð]
// Lógó í stað tákna í flokkafyrirsögnum, sömu og AHUGAVERT_LOGO í js/quiz.js
const LOGO = [`<img src="${myndaslod("images/ahugavert/ruv-logo.png")}" alt="">`, '<svg viewBox="0 0 36 26" role="img" aria-label="YouTube"><rect width="36" height="26" rx="7" fill="#ff0000"/><path d="M14.5 7.5l9 5.5-9 5.5z" fill="#fff"/></svg>', '<svg viewBox="0 0 26 26" role="img" aria-label="Spotify"><circle cx="13" cy="13" r="13" fill="#1db954"/><g fill="none" stroke="#161616" stroke-linecap="round"><path d="M6 9.2c4.4-1.3 9.8-.9 13.9 1.5" stroke-width="2.1"/><path d="M6.8 13.2c3.7-1.1 8.1-.7 11.5 1.2" stroke-width="1.8"/><path d="M7.6 16.9c3-.8 6.4-.5 9.1 1.1" stroke-width="1.5"/></g></svg>'];
const HLEKKIR = [
  ["Gamlar keppnir", "2025", "ruv-2025", "https://www.ruv.is/sjonvarp/spila/gettu-betur/37029/b14ban"],
  ["Gamlar keppnir", "2023", "ruv-2023", "https://www.ruv.is/sjonvarp/spila/gettu-betur-2023/34075/a4urlj"],
  ["Gamlar keppnir", "2022", "ruv-2022", "https://www.ruv.is/sjonvarp/spila/gettu-betur-2022/32260/9jkv21"],
  ["Gamlar keppnir", "2021", "ruv-2021", "https://www.ruv.is/sjonvarp/spila/gettu-betur-2021/30942/972nv1"],
  ["Gamlar keppnir", "2020", "ruv-2020", "https://www.ruv.is/sjonvarp/spila/gettu-betur-2020/29059/8l439h"],
  ["Gamlar keppnir", "2019", "ruv-2019", "https://www.ruv.is/sjonvarp/spila/gettu-betur-2019/27854/89kbn1"],
  ["Gamlar keppnir", "2018", "ruv-2018", "https://www.ruv.is/sjonvarp/spila/gettu-betur-2018/25763/7lm7ph"],
  ["Gamlar keppnir", "2017", "ruv-2017", "https://www.ruv.is/sjonvarp/spila/gettu-betur-2017/24061/75eqmh"],
  ["Gamlar keppnir", "2016", "ruv-2016", "https://www.ruv.is/sjonvarp/spila/gettu-betur-2016/21247/6ak27h"],
  ["Gamlar keppnir", "2015", "ruv-2015", "https://www.ruv.is/sjonvarp/spila/gettu-betur-2015/19766/5sg3b2"],
  ["Gamlar keppnir", "2003", "ruv-2003", "https://www.ruv.is/sjonvarp/spila/gettu-betur-2003/70344/kur943"],
  ["Gamlar keppnir", "2002", "ruv-2002", "https://www.ruv.is/sjonvarp/spila/gettu-betur-2002/88427/qb9oti"],
  ["Gamlar keppnir", "2000", "ruv-2000", "https://www.ruv.is/sjonvarp/spila/gettu-betur-2000/29849/8sl64h"],
  ["Gamlar keppnir", "1999", "ruv-1999", "https://www.ruv.is/sjonvarp/spila/gettu-betur-1999/29848/8sksc7"],
  ["YouTube", "Geography Now", "geography-now", "https://www.youtube.com/@GeographyNow"],
  ["YouTube", "OverSimplified", "oversimplified", "https://www.youtube.com/@OverSimplified"],
  ["YouTube", "Great Art Explained", "great-art-explained", "https://www.youtube.com/@GreatArtExplained"],
  ["YouTube", "Great Books Explained", "great-books-explained", "https://www.youtube.com/@greatbooksexplained371"],
  ["YouTube", "History Matters", "history-matters", "https://www.youtube.com/@HistoryMatters"],
  ["YouTube", "Horrible Histories", "horrible-histories", "https://www.youtube.com/@HorribleHistoriesOfficial"],
  ["Hlaðvörp", "Í ljósi sögunnar", "i-ljosi-sogunnar", "https://open.spotify.com/show/4z956m0MLbaecUeSjlJmw2"],
  ["Hlaðvörp", "The Rest Is History", "rest-is-history", "https://open.spotify.com/show/7Cvsbcjhtur7nplC148TWy"],
  ["Hlaðvörp", "In Our Time", "in-our-time", "https://open.spotify.com/show/17YfG23eMbfLBaDPqucgzZ"],
  ["Hlaðvörp", "The Infinite Monkey Cage", "infinite-monkey-cage", "https://open.spotify.com/show/6Ijz5uEUxN6FvJI49ZGJAJ"]
];

export function stillaSidur(app) {
  const heim = app.querySelector("#heim"), sida = app.querySelector("#sida"), q = (s, r = sida) => r.querySelector(s), valm = document.createElement("div");
  valm.id = "valmynd"; valm.hidden = true; app.append(valm); stillaHlid(app, MERKI);
  const nidri = app.querySelector("#nidri") || app.appendChild(Object.assign(document.createElement("nav"), { id: "nidri" })); let sidur5 = "";
  // Stikan er teiknuð einu sinni og síðan aðeins merkt, svo flipinn renni á milli. Þegar horft er í Explore eða leikur opnaður hverfur stikan.
  function stillaNidri(v, undir) {
    const syna = (opin() || tenging === "saeki") && !(v === "skrun" && undir === "horfa") && !(v === "leikir" && undir), l = flipar(), nr = valm.hidden && l.includes(v) ? l.indexOf(v) : 4; document.documentElement.classList.toggle("nidri", syna); nidri.hidden = !syna; if (!syna) return;
    if (sidur5 !== l.join()) { sidur5 = l.join(); nidri.innerHTML = `<i aria-hidden="true"></i>${l.map((i) => `<button ${i === "meira" ? 'data-meira="1" aria-controls="valmynd"' : `data-slod="${i}"`}>${takn(i)}<span>${{ stjorn: "Stjórn", meira: "Meira" }[i] || SIDUR.find((x) => x[0] === i)[1]}</span></button>`).join("")}`; }
    nidri.style.setProperty("--n", nr); nidri.querySelectorAll("button").forEach((b, i) => { b.classList.toggle("valinn", i === nr); i === nr && i < 4 ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"); if (i === 4) b.setAttribute("aria-expanded", !valm.hidden); });
  }
  const lokaMeira = () => { if (valm.hidden) return; valm.hidden = true; stillaNidri(app.dataset.sida, decodeURIComponent(location.hash).split("/")[1]); };
  q(".aukaval", heim).insertAdjacentHTML("beforeend", `<a class="textatakki gamli" href="${gamli()}" target="_top">Gamli vefurinn</a>`);
  const haus = (v) => `<button class="merki" data-slod="heim" aria-label="Gettu betur, á forsíðu">${MERKI}Gettu betur</button><nav aria-label="Síður">${sjaanlegar().map(([i, n]) => `<button data-slod="${i}" ${i === v ? 'aria-current="page"' : ""}>${n}</button>`).join("")}</nav>${v === "heim" ? '<button id="runa" class="runa" hidden></button>' : ""}${mutatakki()}`;

  const tvihlida = (c, fram, bak, k = "") => `<article class="sp snuanlegt ${k}" style="--c:${c}"><div class="si"><button class="fr" aria-label="Snúa við">${fram}</button><div class="ba" inert>${bak}<button class="snuabtn">Snúa aftur</button></div></div></article>`;
  const merki = (tegund, i, a, ja, nei) => `<button class="gera" data-${tegund}="${h(i)}" aria-pressed="${a}">${a ? ja : nei}</button>`;
  const stjornur = (t) => `<span class="stjornur" role="group" aria-label="Stjörnur">${[1, 2, 3, 4, 5].map((i) => `<button data-stjarna="${i}" data-mynd="${h(t)}" aria-label="${i} af 5" aria-pressed="${i <= (stada.stjornur[t] || 0)}">${takn("ahugavert")}</button>`).join("")}</span>`;
  let siad = { leit: "", flokkur: "Allt", fjoldi: 24, bio: "Allar" };

  let samdar = new Set();
  const glaeruspil = (s) => tvihlida(litur(s), `${samdar.has(s.slug) ? `<span class="spmerki">${fjoldiNyrra(s.slug) ? "Nýjar spurningar" : "Spurningar"}</span>` : ""}<span class="nafn L">${h(s.titill)}</span>${!stada.ljosmyndir ? grafik(s) : s.mynd && myndaslod(s.mynd) ? `<img src="${h(myndaslod(s.mynd))}" alt="" loading="lazy">` : `<span class="stafur"><svg viewBox="0 0 100 100" aria-hidden="true">${ros(50, 50, 46, "#ffcb1f")}</svg></span>`}<span class="smatt">${fjoldiGlaera(s)} glærur${erLesid(s.slug) ? ", lesið ✓" : ""}</span>`, `<span class="L nafn">${h(s.titill)}</span><p>${h(s.flokkur.replace("/", ", "))}</p><button class="gera" data-slod="glaerur/${h(s.slug)}">Skoða glærur</button>${merki("hond", s.slug, stada.hond.includes(s.slug), "Á forsíðu", "Setja á forsíðu")}${fjoldiSp(s.slug) ? merki("hradi", s.slug, stada.hradi.includes(s.slug), "Í hraðapakka", "Setja í hraðapakka") : ""}`);
  // Grafíkin í listanum hreyfist undir músinni, en á snertiskjá þegar spjaldið er um miðjan skjá
  let lif = null; function lifna() {
    lif?.disconnect(); lif = null; if (stada.ljosmyndir || !matchMedia("(hover:none)").matches) return;
    lif = new IntersectionObserver((l) => l.forEach((x) => x.target.classList.toggle("valid", x.isIntersecting)), { root: sida, rootMargin: "-22% 0px -30% 0px", threshold: 0.6 }); sida.querySelectorAll("#glnet .graf").forEach((e) => lif.observe(e));
  }
  if (matchMedia("(hover:hover)").matches) for (const [a, inn] of [["pointerover", true], ["pointerout", false]]) sida.addEventListener(a, (e) => { const s = e.target.closest?.("#glnet .sp"); if (s && !s.contains(e.relatedTarget)) s.querySelector(".graf")?.classList.toggle("valid", inn); });
  async function teiknaGlaerur(vidbot) { // vidbot: aðeins nýju spjöldin bætast aftan við
    samdar = await medSpurningum(); const l = stadla(siad.leit.trim()), v = (await hladaYfirlit()).filter((s) => (!stada.adeinsSp || samdar.has(s.slug)) && (siad.flokkur === "Allt" || s.flokkur.split("/")[0] === siad.flokkur) && (!l || stadla(s.titill + " " + s.flokkur).includes(l)));
    const net = q("#glnet"); if (!net) return; if (vidbot === true) net.insertAdjacentHTML("beforeend", v.slice(net.childElementCount, siad.fjoldi).map(glaeruspil).join("")); else net.innerHTML = v.slice(0, siad.fjoldi).map(glaeruspil).join(""); lifna(); q("#fundust").textContent = v.length ? `${v.length} ${v.length % 10 === 1 && v.length % 100 !== 11 ? "glærusafn" : "glærusöfn"}` : "Ekkert glærusafn fannst. Prófaðu styttra orð eða annan flokk."; q(".fleiri").hidden = v.length <= siad.fjoldi;
  }
  const S = {
    prof: (id) => profsida(id),
    async verkefni() {
      const { listi: min } = verkefnin(), eldri = eg ? eg.aukasofn.filter((s) => s.eldri) : [], sofn = min.map(safnid).filter(Boolean);
      const kort = async (s) => { const { nu, umferdir, alls } = framvinda(s.slug), p = alls ? Math.ceil((nu / alls) * 5) || (umferdir ? 5 : 0) : 0, buid = umferdir > 0 && !nu, mitt = stada.hond.includes(s.slug) || stada.valin.includes(s.slug);
        return `<article class="verk1 ${buid ? "buid" : ""}"><button class="stort" ${alls ? `data-spila="${h(s.slug)}" aria-label="Spurningar úr ${h(s.titill)}"` : `data-slod="glaerur/${h(s.slug)}" aria-label="Lesefni, ${h(s.titill)}"`}><span class="spil"><span class="i"><span class="h">${framhlid(s, true)}${fjoldiNyrra(s.slug) ? '<span class="spmerki">Nýjar spurningar</span>' : ""}</span></span></span></button>${alls ? `<div class="pinnar" aria-hidden="true">${[0, 1, 2, 3, 4].map((x) => `<i class="${x < p ? "a" : ""}"></i>`).join("")}</div>` : ""}<div class="stada">${alls ? framvindaISafni(s.slug) : "Lesefni"}</div>${s.fjoldi && alls ? `<button class="fjarl" data-slod="glaerur/${h(s.slug)}">Lesefni</button>` : ""}${mitt ? `<button class="fjarl" data-hond="${h(s.slug)}" data-ur="1">Taka af</button>` : ""}</article>`; };
      const prof = eg ? eg.prof() : [], n = fjoldiSp("hradapakki"), net = async (l) => `<div class="net verk">${(await Promise.all(l.map(kort))).join("")}</div>`;
      return `<h1>Verkefni</h1>${prof.length ? `<div class="bidur profl1">${prof.map((x) => `<article class="spj verkid"><div><b class="L">${h(x.titill)}</b><p>${x.skilad ? (x.yfirfarid ? `Niðurstaða: ${x.rett} af ${x.fjoldi} rétt` : "Skilað, þjálfarinn fer yfir") : `Próf, ${x.fjoldi} spurningar`}</p></div><button class="takki" data-slod="prof/${h(x.id)}">${x.skilad ? "Skoða" : "Byrja"}</button></article>`).join("")}</div>` : ""}${sofn.length ? await net(sofn) : `<p>Hér er ekkert enn.</p><button class="takki" data-slod="glaerur">Velja efni í Glærum</button>`}
      <h2>Hraðapakki</h2><article class="sp breitt"><div class="fr"><div class="stafli" aria-hidden="true"><i></i><i></i><i>${takn("elding")}</i></div><div><div class="L">Hraðapakki</div><div>25 spurningar í einu. ${eg || alvoru ? framvindaISafni("hradapakki") : `Úr ${stada.hradi.length} söfnum sem þú velur í Glærum`}</div></div><button class="takki" data-spila="hradapakki" ${eg ? (n ? "" : "disabled") : stada.hradi.length || alvoru ? "" : "disabled"}>Byrja</button>${falid("hradapakki") ? '<button class="lina-takki" data-aftur="hradapakki">Setja á forsíðuna</button>' : ""}</div></article>
      ${eldri.length ? `<details class="eldri"><summary>Eldri verkefni (${eldri.length})</summary>${await net(eldri)}</details>` : ""}
      <div class="fotur">${eg ? `<p>Þú ert ${h(eg.nafn)}. Þjálfarinn sér hvaða síður og efni þú opnar, að hverju þú leitar og hvernig þér gengur, svo hægt sé að bæta vefinn. Glósurnar þínar eru ekki skráðar.</p>` : ""}<a href="${gamli()}" target="_top">Gamli vefurinn</a><br><button class="lina-takki" data-slod="app">Appið og tilkynningar</button> ${eg || alvoru ? '<button class="lina-takki" data-utskra="1">Skrá út</button>' : '<button class="lina-takki" id="hreinsa">Byrja sýnishornið upp á nýtt</button>'}</div>`;
    },
    async glaerur(slug) {
      if (slug) return skodari(slug);
      const sofn = await hladaYfirlit(), sp = await medSpurningum(), fj = sofn.filter((s) => sp.has(s.slug)).length, fl = ["Allt", ...new Set((await hladaYfirlit()).map((s) => s.flokkur.split("/")[0]))];
      return `<h1>Glærur</h1><div class="leit"><label class="sr" for="leit">Leita í glærum</label><input id="leit" type="search" placeholder="Leita, t.d. eldfjöll" value="${h(siad.leit)}"><div class="flokkar" role="group" aria-label="Flokkar">${fl.map((f) => `<button aria-pressed="${f === siad.flokkur}" data-flokkur="${h(f)}" aria-label="${h(f)}">${flokkspjald(f)}</button>`).join("")}</div><div class="utlit" role="group" aria-label="Útlit spjaldanna">${[["", "Grafík"], ["1", "Myndir"]].map(([i, n]) => `<button data-utlit="${i}" aria-pressed="${!!stada.ljosmyndir === !!i}">${n}</button>`).join("")}</div><label class="hak"><input type="checkbox" id="adeinssp" ${stada.adeinsSp ? "checked" : ""}><span>Aðeins með spurningum (${fj})</span></label></div><p class="undir" id="fundust" aria-live="polite"></p><div class="net" id="glnet"></div><button class="takki fleiri">Sýna fleiri</button>`;
    },
    app: () => appsida(), skrun: (undir) => (undir === "horfa" ? skrunsida() : reitasida(LEIKIR.filter((x) => serLeik(x[0])))),
    // KVÓTI: leikirnir eru í eigin ramma og snerta gagnagrunninn aldrei. Aðeins er skráð hvaða leikur er opnaður (sjá leid).
    leikir: (undir) => { const l = LEIKIR.find((x) => x[0] === undir && serLeik(x[0])); return l ? `<iframe id="leikrammi" data-leikur="#leikir/${l[0]}" src="${ROT}${l[0]}/" title="${l[1]}" allow="autoplay; clipboard-write; web-share"></iframe>` : `<h1>Leikir</h1><div class="leikval">${LEIKIR.filter((x) => serLeik(x[0])).map(([i, n, t]) => `<button class="lv-${i}" data-slod="leikir/${i}"><img src="${ROT}vefur/ikon/leikur-${i}.${i === "skuggabaldur" ? "png" : "svg"}" alt=""><span class="L">${n}</span><span>${t}</span></button>`).join("")}</div>`; },
    stjorn: (undir) => stjornbord(undir),
    async glosur() { if (eg) [stada.glosur, stada.missti] = await Promise.all([eg.glosur(), eg.rangar()]); return `<h1>Glósur</h1><div class="glos"><article class="sp blokk" style="--c:#0b7a4c"><div class="fr"><label class="L" for="blokk">Minnisblaðið mitt</label><textarea id="blokk" placeholder="Skrifaðu glósurnar þínar hér"></textarea></div></article><div><h2>Þarf að rifja upp</h2>${stada.missti.length ? `<div class="net glnet">${stada.missti.map((m, i) => tvihlida(lit(i), `<span class="nafn L">${h(safnid(m.slug)?.titill || "Hraðapakki")}</span>${m.mynd ? `<img src="${h(myndaslod(m.mynd))}" alt="" loading="lazy">` : ""}<span class="smatt">${h(m.texti)}</span>`, `<span class="L nafn">${h(m.svar)}</span><p>${h(m.texti)}</p>`)).join("")}</div>` : "<p>Spurningar sem þú svarar rangt safnast hingað.</p>"}</div></div>`; },
    async ahugavert() {
      const l = eg ? (await eg.ahugavert()).map((x) => ({ id: x.id, f: x.flokkur || "Annað", n: x.titill, mynd: x.mynd || "", slod: x.slod, apple: x.slodApple })) : HLEKKIR.map(([f, n, m, slod]) => ({ id: n, f, n, mynd: `images/ahugavert/${m}.jpg`, slod }));
      return `<h1>Áhugavert efni</h1>${[...new Set(l.map((x) => x.f))].map((f) => { const j = ["Gamlar keppnir", "YouTube", "Hlaðvörp"].indexOf(f); return `<h2 class="logo">${LOGO[j] || ""}${h(f)}</h2><div class="net ah">${l.filter((x) => x.f === f && /^https?:/.test(x.slod || "")).map((x) => `<article class="sp" style="--c:${["#2350d8", "#c62b24", "#7a2f9e"][j] || "#0a7280"}"><div class="fr">${x.mynd ? `<img src="${h(myndaslod(x.mynd))}" alt="" loading="lazy">` : ""}<span class="nafn L">${h(x.n)}</span><div class="tveir"><a class="gera" href="${h(x.slod)}" target="_blank" rel="noopener" data-hlekkur="${h(x.id)}" aria-label="Opna ${h(x.n)}">Opna</a>${/^https?:/.test(x.apple || "") ? `<a class="gera" href="${h(x.apple)}" target="_blank" rel="noopener" data-hlekkur="${h(x.id)}_apple" aria-label="Opna ${h(x.n)} í Apple Podcasts">Apple</a>` : ""}${merki("tek", x.id, stada.tek.includes(x.id), "Tek þetta", "Tek þetta")}</div></div></article>`).join("")}</div>`; }).join("")}`;
    },
    async bio() {
      const l = await biolisti(), v = l.filter((m) => siad.bio === "Allar" || m.flokkar.includes(siad.bio));
      return `<h1>Bíólisti</h1><p class="undir"><b class="L" id="sedtala">${stada.sed.length}</b> af ${l.length} séðar</p><div class="leit"><div class="flisar" role="group" aria-label="Flokkar">${["Allar", ...new Set(l.flatMap((m) => m.flokkar))].map((f) => `<button aria-pressed="${f === siad.bio}" data-bio="${h(f)}">${h(f)}</button>`).join("")}</div></div><div class="net bio">${v.map((m, i) => { const p = m.plagat && myndaslod(m.plagat), id = m.imdb || m.titill, sed = stada.sed.includes(id); return tvihlida(lit(i + 1), `<span class="nafn L">${h(m.titill)}</span>${p ? `<img class="plakat" src="${h(p)}" alt="" loading="lazy">` : '<span class="filma" aria-hidden="true"></span>'}<span class="ar L">${m.ar}</span><span class="smatt">${h(m.islenskt)}</span><span class="einkunn">${takn("ahugavert")} ${String((+m.einkunn).toFixed(1)).replace(".", ",")}</span><span class="sedst L">Séð</span>`, `<span class="L nafn">${h(m.titill)}</span><p>${h(m.lysing)}</p><p>${Math.floor(m.minutur / 60)} klst ${m.minutur % 60} mín</p>${merki("sed", id, sed, "Búin(n) að sjá", "Merkja séða")}${stjornur(id)}`, sed ? "sed" : ""); }).join("")}</div>`;
    },
    async hverer() { return `<h1>Hver er?</h1><div class="net hv">${(await hverEr()).map((x, i) => tvihlida(lit(i + 3), `<span class="nafn L">${h(x.sp)}</span><span class="mynd spurt L">?</span>`, `<span class="L nafn">${h(x.sv)}</span>${x.mynd && myndaslod(x.mynd) ? `<img ${x.merki ? 'class="merkid"' : ""} src="${h(myndaslod(x.mynd))}" alt="" loading="lazy">` : `<span class="mynd">${takn("hverer")}</span>`}`)).join("")}</div>`; }
  };

  /* ---------- Glæruskoðarinn: ein glæra í einu eða allar á einni síðu, notandinn ræður ---------- */
  const OR = '<svg viewBox="0 0 12 16" width="12" height="16" aria-hidden="true"><path d="M10 2 3 8l7 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  let gl = null;
  const lesTexti = (slug) => (erLesid(slug) ? "✓ Búin(n) að lesa" : "Merkja sem lesið");
  // Nemandinn biður um spurningar úr safninu, eða fleiri ef einhverjar eru til. Ekki í verkefnum þjálfarans („v:“), þau eru ekki í glærusafninu.
  const osktexti = (slug) => (eg.oskad(slug) ? "✓ Ósk send" : fjoldiSp(slug) ? "Biðja um fleiri spurningar" : "Biðja um spurningar");
  const oskhnappur = (slug) => (eg && !slug.startsWith("v:") ? `<button class="lina-takki" data-oska="${h(slug)}" ${eg.oskad(slug) ? "disabled" : ""}>${osktexti(slug)}</button>` : "");
  async function skodari(slug) {
    const g = await hladaStokk(slug); gl = { g, i: 0, slug };
    if (!g.slides.length) return `<div class="skodari"><div class="adgerdir"><button class="lina-takki tilbaka" data-tilbaka="1">${OR}Til baka</button></div><h1>${h(g.titill)}</h1>${g.pptx ? `<p class="undir">Glærurnar opnast í sér glugga.</p><a class="takki tengt" target="_blank" rel="noopener" href="https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(new URL(g.pptx, ROT).href)}">Opna glærurnar</a>` : "<p>Hér eru engar glærur.</p>"}</div>`;
    // Komið úr svaraðri spurningu: opnast á glærunni þar sem svarið kemur fyrir
    const svar = stadla(takaGlaeruUmSvar(slug)); if (svar.length > 2) gl.i = Math.max(0, g.slides.findIndex((s) => stadla(`${s.title || ""} ${s.body || ""}`).includes(svar)));
    const ur = takaSkrunglaeru(slug); if (ur >= 0) gl.i = Math.min(ur, g.slides.length - 1);
    return `<div class="skodari"><div class="adgerdir">${pakkiBidur() ? `<button class="takki litill tilbaka" data-afram="1">${OR}Aftur í spurningar</button>` : `<button class="lina-takki tilbaka" data-tilbaka="1">${OR}Til baka</button>${fjoldiSp(slug) ? `<button class="takki litill" data-spila="${h(slug)}">${fjoldiNyrra(slug) ? "Nýjar spurningar" : "Spurningar"}</button>` : ""}`}${`<button class="lina-takki" data-hond="${h(slug)}" aria-pressed="${stada.hond.includes(slug)}">${stada.hond.includes(slug) ? "Á forsíðu" : "Setja á forsíðu"}</button>`}${oskhnappur(slug)}</div><h1>${h(g.titill)}</h1><div class="flisar lesval" role="group" aria-label="Hvernig viltu lesa?">${[["glaerur", "Ein glæra í einu"], ["sida", "Allt á einni síðu"]].map(([i, n]) => `<button data-lestur="${i}" aria-pressed="${stada.lestur === i}">${n}</button>`).join("")}</div><div id="glaeran"></div><button class="takki lesidtakki" data-lesid="${h(slug)}" aria-pressed="${erLesid(slug)}">${lesTexti(slug)}</button><div class="stikan"><button class="takki" data-fletta="-1">Fyrri</button><span id="glnr" aria-live="polite"></span><button class="takki" data-fletta="1">Næsta</button></div></div>`;
  }
  const glaera = (s, i, c, ein) => { const m = (s.images?.length ? s.images : s.image ? [s.image] : []).map(myndaslod).filter(Boolean); return `<article class="sp glaera" data-i="${i}" style="--c:${c}"><div class="fr"><h2 class="nafn L">${h(s.title)}</h2>${m.length ? `<div class="glmyndir">${m.map((x) => `<img src="${h(x)}" alt="${h(s.title)}" ${ein ? "" : 'loading="lazy"'}>`).join("")}</div>` : ""}${s.body?.trim() ? `<p>${h(s.body)}</p>` : ""}</div></article>`; };
  let sjar = null;
  function synaGlaeru(att) {
    if (!gl.g.slides.length) return;
    sjar?.disconnect(); sjar = null; const c = litur(safnid(gl.slug) || { slug: gl.slug, flokkur: "" }), l = gl.g.slides, allt = stada.lestur === "sida"; q(".skodari").classList.toggle("allt", allt);
    if (allt) {
      q("#glaeran").innerHTML = l.map((s, i) => glaera(s, i, c)).join(""); q("#glnr").textContent = "";
      // Telur glæru lesna þegar hún nær upp á efri hluta skjásins, sama regla og í js/quiz.js
      sjar = new IntersectionObserver((f) => { if (!gl) return; const n = Math.max(-1, ...f.filter((x) => x.isIntersecting).map((x) => +x.target.dataset.i)); if (n >= 0) skodadi(gl.slug, n + 1, l.length); }, { root: sida, rootMargin: "0px 0px -40% 0px" });
      q("#glaeran").querySelectorAll(".glaera").forEach((e) => sjar.observe(e));
      if (gl.i) q(`.glaera[data-i="${gl.i}"]`).scrollIntoView(); return;
    }
    skodadi(gl.slug, gl.i + 1, l.length); q("#glaeran").innerHTML = glaera(l[gl.i], gl.i, c, true);
    q("#glnr").textContent = `${gl.i + 1} af ${l.length}`; q('[data-fletta="-1"]').disabled = !gl.i; q('[data-fletta="1"]').disabled = gl.i + 1 >= l.length; const n = l[gl.i + 1]; if (n?.image) new Image().src = myndaslod(n.image);
    if (att && !rolegt.matches) q(".glaera").animate([{ transform: `translateX(${att * 60}%) rotate(${att * 9}deg)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300, easing: "cubic-bezier(.2,1,.4,1)" });
  }
  // Skipt um lestrarham: haldið er áfram á sömu glæru
  function skiptaLestri(ham) {
    if (stada.lestur === ham) return;
    if (stada.lestur === "sida") { const r = sida.getBoundingClientRect().top + 120; gl.i = sida.scrollTop < 200 ? 0 : Math.max(0, [...sida.querySelectorAll(".glaera")].findIndex((e) => e.getBoundingClientRect().bottom > r)); }
    stada.lestur = ham; vista(); sida.querySelectorAll("[data-lestur]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lestur === ham)); sida.scrollTop = 0; synaGlaeru(0); hljod("spil");
  }
  const fletta = (d) => { if (stada.lestur === "sida" || !gl.g.slides.length) return; const n = gl.i + d; if (n < 0 || n >= gl.g.slides.length) return; gl.i = n; hljod("spil"); synaGlaeru(d); sida.scrollTop = 0; };

  /* ---------- Leiðir ---------- */
  const gefa = () => { if (rolegt.matches) return; const r = sida.getBoundingClientRect(); [...sida.querySelectorAll(".net .sp,.verk1,.blokk")].slice(0, 12).forEach((e, i) => { const b = e.getBoundingClientRect(); if (b.top > r.bottom) return; e.animate([{ transform: `translate(${r.left + r.width / 2 - b.left - b.width / 2}px,${r.bottom - b.top + 60}px) rotate(${i % 2 ? 35 : -35}deg)` }, { transform: "none" }], { duration: 460, delay: i * 45, fill: "backwards", easing: "cubic-bezier(.2,1.15,.4,1)" }); }); };
  // Forsíðan og glærurnar renna saman upp eða niður, eins og þær séu hvor fyrir neðan aðra á sömu síðu
  let rennur = 0;
  async function renna(nidur) {
    const min = ++rennur, o = { duration: rolegt.matches ? 0 : 620, easing: "cubic-bezier(.6,0,.2,1)" }, y = (a, b) => [{ transform: `translateY(${a}%)` }, { transform: `translateY(${b}%)` }]; heim.hidden = sida.hidden = false; heim.inert = nidur; sida.inert = !nidur;
    queueMicrotask(() => { if (min === rennur) heim.hidden = sida.hidden = false; }); const h1 = heim.animate(nidur ? y(0, -100) : y(-100, 0), o), s1 = sida.animate(nidur ? y(100, 0) : y(0, 100), o);
    await Promise.allSettled([h1.finished, s1.finished]); heim.inert = sida.inert = false; if (min !== rennur) return; const a = app.dataset.sida === "heim"; heim.hidden = !a; sida.hidden = a; if (a) delete sida.dataset.renndi;
  }
  // Fleiri söfn birtast jafnóðum og flett er niður
  let botn = null; function fylgjast() { botn?.disconnect(); const b = q(".fleiri"); if (!b) return; botn = new IntersectionObserver((f) => { if (f[0].isIntersecting && !b.hidden) { siad.fjoldi += 24; teiknaGlaerur(true).then(fylgjast); } }, { root: sida, rootMargin: "0px 0px 600px 0px" }); botn.observe(b); }
  let beidni = 0, sidastiFerill = "", leitTimi = 0;
  let leikurUr = "", fyrri = "glaerur", nuna = ""; // síðan sem opnað var af, fyrir „Til baka“ í glærum
  const beinagrind = `<div class="beina" aria-hidden="true"><i class="t"></i><i class="l"></i><div class="net">${'<i class="k"></i>'.repeat(10)}</div></div>`;
  async function leid(kyrr) {
    if (location.hash === "#milljon") history.replaceState(null, "", "#leikir/milljon"); // eldri slóð
    if (location.hash === "#skrun" && opin() && skrunhlekkur()) history.replaceState(null, "", location.pathname + location.search + "#skrun/horfa"); // hlekkur úr Deila fer beint í myndbandið
    if (location.hash === "#leikir" && nuna.startsWith("leikir/") && leikurUr === "skrun") history.replaceState(null, "", "#skrun"); // leikur sem var opnaður úr Explore lokast þangað
    const rot = document.documentElement; heim.inert = !opin();
    if (!opin()) {
      if (tenging !== "saeki") { lokaOpnun(); delete rot.dataset.bid; heim.hidden = sida.hidden = true; valm.hidden = true; stillaNidri(); return; }
      hefjaOpnun(); const [n, undir] = decodeURIComponent(location.hash.slice(1) || "heim").split("/"), v = S[n] && (n !== "skrun" || serSkrun()) && (n !== "leikir" || serLeiki()) ? n : "heim"; rot.dataset.bid = v === "heim" ? "heim" : "sida"; valm.hidden = true; app.dataset.sida = v; stillaNidri(v, undir); heim.hidden = v !== "heim"; sida.hidden = !heim.hidden;
      if (v === "heim") q(".haus", heim).innerHTML = haus("heim"); else sida.innerHTML = `<div class="haus">${haus(v)}</div><main class="efni s-${v}">${beinagrind}</main>`; return;
    } delete rot.dataset.bid; q(".haus", heim).innerHTML = haus("heim"); // valmyndin ræðst af því hver er innskráður
    if (eg) tengjaOpnun(eg.tilkOpnud); kyrr = kyrr === true; const skrun = sida.scrollTop; if (kyrr && document.getElementById("leikrammi")?.dataset.leikur === location.hash && serLeiki()) return; // leikurinn má ekki byrja upp á nýtt
    const [n, undir] = decodeURIComponent(location.hash.slice(1) || "heim").split("/"), v = S[n] && !(n === "skrun" && !serSkrun()) && !(n === "leikir" && !serLeiki()) && !(n === "stjorn" && eg) && !(n === "prof" && !eg) ? n : "heim", min = ++beidni, her = undir ? `${v}/${undir}` : v, innan = v === "skrun" && nuna.startsWith("skrun"); if (her !== nuna) { if (v === "leikir" && undir) leikurUr = nuna; if (nuna && !nuna.startsWith("glaerur/")) fyrri = nuna; nuna = her; } valm.hidden = true; app.dataset.sida = v; stillaNidri(v, undir); vaktaVirkni(sida, v === "stjorn"); gl = null; if (eg) { if (v !== "glaerur" || !undir) eg.haettiAdLesa(); if (!kyrr) { if (v !== "leikir" && !innan) eg.flipi(v); if (her !== sidastiFerill) ferill("s", (sidastiFerill = her)); } } lokaSpurningu(); if (!kyrr) lokaUpplestri();
    const nidur = rennsli.nidur && v === "glaerur" && !undir, upp = v === "heim" && sida.dataset.renndi && !sida.hidden; rennsli.nidur = false; if (nidur) { siad = { ...siad, leit: "", flokkur: "Allt", fjoldi: 24 }; stada.adeinsSp = false; } else if (upp) { renna(false); }
    nidur ? (sida.dataset.renndi = 1) : v !== "glaerur" && delete sida.dataset.renndi;
    heim.hidden = v !== "heim"; sida.hidden = v === "heim" && !upp; if (v === "heim") { document.title = "Gettu betur"; synaHeim(); lokaOpnun(eg ? runan() : null, true); const maBjoda = () => app.dataset.sida === "heim" && opin() && laus() && valm.hidden; if (eg?.nafn === "Júlía" && !eg.skrad()) skiltiOskrad(maBjoda, skilabod); else bjodaTilkynningar(maBjoda, skilabod, !!eg?.medApp()); return haldaAfram(); }
    lokaOpnun(eg ? runan() : null); document.title = `${SIDUR.find((s) => s[0] === v)?.[1] || (v === "prof" ? "Próf" : "Appið")} – Gettu betur`; if (!kyrr) { sida.innerHTML = `<div class="haus">${haus(v)}</div><main class="efni s-${v}">${beinagrind}</main>`; sida.scrollTop = 0; } if (nidur) renna(true); let t;
    try { t = await S[v](undir); } catch (e) { console.error(e); t = `<h1>Náði ekki í síðuna</h1><p>Athugaðu netsambandið og reyndu aftur.</p><button class="takki" data-slod="heim">Heim</button>`; }
    if (min !== beidni) return; q("main").innerHTML = t; const rammi = q("#leikrammi"); rammi?.addEventListener("load", () => ["pointerdown", "touchstart", "keydown"].forEach((a) => rammi.contentWindow?.addEventListener(a, () => dispatchEvent(new Event("gb-virkni")), { passive: true, capture: true }))); if (v === "glaerur" && !undir) await teiknaGlaerur(); if (gl) synaGlaeru(0); if (v === "skrun") undir === "horfa" ? raesaSkrun(sida) : raesaReitir(sida); if (q("#nemhond")) teiknaUthlutun(sida); synaSkref(sida); { const f = q(".stfl"), v2 = f && q('[aria-pressed="true"]', f); if (v2) f.scrollLeft = v2.offsetLeft - f.offsetLeft - 60; } if (v === "glosur") q("#blokk").value = stada.glosur; if (v === "glaerur" && !undir) fylgjast(); kyrr ? (sida.scrollTop = skrun) : nidur || gefa();
  }
  addEventListener("hashchange", leid);
  const fara = (s) => { if (decodeURIComponent(location.hash.slice(1) || "heim") === s) leid(); else location.hash = s; };
  const snua = (e, bak) => { e.classList.toggle("snuid", bak); q(".ba", e).inert = !bak; q(".fr", e).inert = bak; hljod("spil"); q(bak ? ".snuabtn" : ".fr", e).focus({ preventScroll: true }); };
  const vixla = (listi, x) => { const i = listi.indexOf(x); i < 0 ? listi.push(x) : listi.splice(i, 1); vista(); return i < 0; };

  app.addEventListener("click", async (ev) => {
    const b = ev.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.muta) return vixlaHljodi(); if (d.utskra) return skraUt(); if (b.id === "runa") return skilabod(runutexti());
    if (skrunsmellur(b, ev) || reitasmellur(b)) return;
    if (d.slod === "skrun" && location.hash === "#skrun" && valm.hidden) return reitirEfst(); // eins og í Instagram: efst, og ef maður er þar þá nýtt efni
    if (d.slod && b.closest("#nidri") && d.slod === decodeURIComponent(location.hash.slice(1) || "heim")) { if (!valm.hidden) return lokaMeira(); return sida.scrollTo({ top: 0, behavior: rolegt.matches ? "auto" : "smooth" }); } // aftur á sama flipa: efst á síðuna
    if (d.slod) return fara(d.slod);
    if (d.afram) return afturISpurningar();
    if (d.tilbaka) return fara(fyrri);
    if (d.hattasem) { sem.id = ""; return fara("stjorn"); }
    if (b.closest("#upplestur")) return;
    if (d.ae) return aefingSmellur(b, { app, endurteikna: () => leid(true) });
    if (stjornsmellur(b, { fara, rot: sida, endurteikna: () => leid(true) })) return;
    if (d.meira) {
      if (!valm.hidden) return lokaMeira(); const l = flipar(), v = app.dataset.sida;
      valm.innerHTML = `<h2>Meira</h2><div class="valnet">${sjaanlegar().filter(([i]) => !l.includes(i)).map(([i, n], j) => `<button data-slod="${i}" style="--c:${lit(j)};--r:${j % 2 ? 1.5 : -1.5}deg" ${v === i ? 'aria-current="page"' : ""}>${takn(i)}<span class="L">${n}</span></button>`).join("")}</div><div class="valfotur">${eg ? '<button class="textatakki" data-slod="app">Appið</button>' : ""}<a class="textatakki" href="${gamli()}" target="_top">Gamli vefurinn</a>${eg || alvoru ? '<button class="textatakki" data-utskra="1">Skrá út</button>' : ""}</div>`;
      valm.hidden = false; stillaNidri(v); hljod("spil"); if (!rolegt.matches) valm.querySelectorAll("[data-slod]").forEach((e, i) => e.animate([{ transform: "translateY(60vh) rotate(12deg)" }, { transform: "rotate(var(--r))" }], { duration: 340, delay: i * 25, fill: "backwards", easing: "cubic-bezier(.2,1.2,.4,1)" })); return;
    }
    if (d.spila) { location.hash = "heim"; await new Promise((r) => setTimeout(r, 60)); if (laus()) spila([d.spila]); return; }
    if (b.classList.contains("fr")) return snua(b.closest(".sp"), true);
    if (b.classList.contains("snuabtn")) return snua(b.closest(".sp"), false);
    if (d.fletta) return fletta(+d.fletta);
    if (d.lestur) return skiptaLestri(d.lestur);
    if (d.app) return appsmellur(d.app, skilabod);
    if (d.lesid) { const a = merkjaLesid(d.lesid); b.setAttribute("aria-pressed", a); b.textContent = lesTexti(d.lesid); return hljod(a ? "rett" : "spil"); }
    if ("utlit" in d) { stada.ljosmyndir = !!d.utlit; vista(); ferill("t", d.utlit ? "Myndir í Glærum" : "Grafík í Glærum"); b.parentNode.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); return teiknaGlaerur(); }
    if (d.flokkur) { siad.flokkur = d.flokkur; siad.fjoldi = 24; b.parentNode.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); return teiknaGlaerur(); }
    if (d.bio) { siad.bio = d.bio; return leid(); }
    if (b.classList.contains("fleiri")) { siad.fjoldi += 24; return teiknaGlaerur(true); }
    if (b.id === "hreinsa") { if (!d.viss) { d.viss = 1; b.textContent = "Ýttu aftur til að eyða framvindunni"; return; } nullstilla(); skilabod("Sýnishornið er eins og nýtt"); return leid(); }
    if (d.hradi) { if (!stada.hradi.includes(d.hradi)) { if (!fjoldiSp(d.hradi)) return skilabod("Engar spurningar eru til úr þessu efni."); } const inn = vixla(stada.hradi, d.hradi); hljod(inn ? "rett" : "spil"); b.setAttribute("aria-pressed", inn); b.textContent = inn ? "Í hraðapakka" : "Setja í hraðapakka"; return; }
    if (d.oska) { b.disabled = true; try { await eg.oska(d.oska, safnid(d.oska)?.titill || d.oska); b.textContent = osktexti(d.oska); hljod("rett"); skilabod("Óskin er komin til þjálfarans"); } catch (e) { console.error(e); b.disabled = false; skilabod("Náði ekki að senda óskina. Reyndu aftur."); } return; }
    if (d.aftur) { setjaAftur(d.aftur); hljod("rett"); skilabod("Komið aftur á forsíðuna"); return leid(true); }
    if (d.hond) {
      if (d.ur) { for (const k of ["hond", "valin"]) stada[k] = stada[k].filter((s) => s !== d.hond); vista(); hljod("spil"); return leid(true); }
      const inn = vixla(stada.hond, d.hond); inn ? setjaAftur(d.hond) : 0; hljod(inn ? "rett" : "spil"); b.setAttribute("aria-pressed", inn); b.textContent = inn ? "Á forsíðu" : "Setja á forsíðu"; return;
    }
    if (d.stjarna) { const n = +d.stjarna; stada.stjornur[d.mynd] = stada.stjornur[d.mynd] === n ? 0 : n; const kort = b.closest(".sp"); if (!stada.sed.includes(d.mynd)) { stada.sed.push(d.mynd); kort.classList.add("sed"); const t = q("[data-sed]", kort); t.setAttribute("aria-pressed", true); t.textContent = "Búin(n) að sjá"; q("#sedtala").textContent = stada.sed.length; } vista(); hljod("spil"); b.parentNode.outerHTML = stjornur(d.mynd); return; }
    for (const [k, ja, nei] of [["tek", "Tek þetta", "Tek þetta"], ["sed", "Búin(n) að sjá", "Merkja séða"]]) if (d[k]) { const a = vixla(stada[k], d[k]); b.setAttribute("aria-pressed", a); b.textContent = a ? ja : nei; hljod(a ? "rett" : "spil"); if (k === "sed") { if (!a) { delete stada.stjornur[d.sed]; q(".stjornur", b.closest(".sp")).outerHTML = stjornur(d.sed); } b.closest(".sp").classList.toggle("sed", a); q("#sedtala").textContent = stada.sed.length; } }
  });
  app.addEventListener("click", (e) => { const a = e.target.closest("a[data-hlekkur]"); if (a) { eg?.smellur(a.dataset.hlekkur); ferill("t", `Opnaði hlekk: ${a.getAttribute("aria-label")?.replace("Opna ", "") || ""}`); } if (e.target.closest("a")?.textContent === "Gamli vefurinn") ferill("t", "Gamli vefurinn"); });
  app.addEventListener("keydown", profTakki);
  app.addEventListener("submit", (e) => { if (e.target.closest("#skrun")) { e.preventDefault(); return skrunsvar(e.target); } if (e.target.id === "profblad") { e.preventDefault(); profSkil(e.target, skilabod, () => leid()); } if (e.target.id === "aeminnis") { e.preventDefault(); nyttMinnis(q("#aenytt").value, () => leid(true)); } });
  app.addEventListener("input", (e) => { profInntak(e.target); if (e.target.id.startsWith("ae")) aefingInntak(e, sida); if (e.target.id === "leit") { siad.leit = e.target.value; siad.fjoldi = 24; teiknaGlaerur(); clearTimeout(leitTimi); if (siad.leit.trim().length > 1) leitTimi = setTimeout(() => ferill("f", siad.leit.trim(), parseInt(q("#fundust")?.textContent) || 0), 1500); } if (e.target.id === "adeinssp") { stada.adeinsSp = e.target.checked; vista(); siad.fjoldi = 24; teiknaGlaerur(); clearTimeout(leitTimi); if (siad.leit.trim().length > 1) leitTimi = setTimeout(() => ferill("f", siad.leit.trim(), parseInt(q("#fundust")?.textContent) || 0), 1500); } if (e.target.closest(".tkbod")) tilkinntak(e.target, sida); if (e.target.id === "stleit") stjornleit(e.target.value, sida); if (e.target.id === "blokk") { stada.glosur = e.target.value; eg ? eg.vistaGlosur(stada.glosur) : vista(); } });
  addEventListener("keydown", (e) => { skruntakki(e); if (e.key === "Escape") lokaMeira(); if (gl && !e.target.matches("input,textarea")) { if (e.key === "ArrowRight") fletta(1); if (e.key === "ArrowLeft") fletta(-1); } });
  raesaAppid(() => { if (["app", "heim"].includes(app.dataset.sida) && laus()) leid(true); }, fara, () => laus() && !(sida.contains(document.activeElement) && document.activeElement.matches("input,textarea")) && !(["prof", "skrun"].includes(app.dataset.sida) || document.getElementById("upplestur") || /^#stjorn\/(aefing|tilkynning)/.test(location.hash)));
  // Dregið niður til að endurhlaða. Stjórnborðið sækir aðeins stöðuna á nemendum. Annars er síðan opnuð upp á nýtt, mest einu sinni á mínútu (kvóti).
  if (uppsett()) raesaTog([heim, sida], { smellur: () => hljod("spil"),
    ma: () => opin() && laus() && valm.hidden && !document.getElementById("upplestur") && !["skrun", "prof"].includes(app.dataset.sida) && !(app.dataset.sida === "leikir" && location.hash.includes("/")) && !gl,
    gera: async () => {
      if (app.dataset.sida === "stjorn") { const t = await endurnyjaVirkni(); await leid(true); return skilabod(t); }
      let sidast = 0; try { sidast = +sessionStorage.getItem("gb-endurhladid") || 0; sessionStorage.setItem("gb-endurhladid", Date.now()); } catch { /* skiptir ekki máli */ }
      if (Date.now() - sidast < 60000) return leid(true); location.reload(); await new Promise((r) => setTimeout(r, 8000));
    } });
  leid();
  return () => leid();
}
