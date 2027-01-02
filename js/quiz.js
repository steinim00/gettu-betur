import { db } from "./firebase-config.js";
import { vaktaInnskraningu, skraUt } from "./auth.js";
import { samraema, erSvarRett } from "./yfirferd.js";
import { anGlaera, vekjaVerkefni, fjoldiGlaera, vantarGlaerur } from "./verkefnayfirlit.js";
import { nemapakkiFljott } from "./nemapakki.js";
import { samstillaSpurningasafn, spurningaSnap, merkjaBreyttar as _merkjaBreyttar } from "./spurningaGeymsla.js";
import {
  collection,
  query,
  where,
  documentId,
  getDocs,
  getCountFromServer,
  doc,
  getDoc,
  setDoc as _setDoc,
  updateDoc as _updateDoc,
  deleteDoc as _deleteDoc,
  writeBatch as _writeBatch,
  deleteField,
  increment,
  serverTimestamp,
  Timestamp,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

// --- "Sem nemandi" (stjórnborð → 👀 Sem nemandi): leikur.html?sem=<uid> ---
// Admin sér síðuna nákvæmlega eins og sá nemandi (hans verkefni, svör og staða) - í lesham: engin skrif í
// gagnagrunninn (admin hefur skrifaðgang að öllum notendum, svo öll skrif eru stöðvuð hér) og enginn tölvupóstur.
const SEM_UID = new URLSearchParams(window.location.search).get("sem") || "";
const lesHamur = !!SEM_UID;
const setDoc = (...a) => (lesHamur ? Promise.resolve() : _setDoc(...a));
const updateDoc = (...a) => (lesHamur ? Promise.resolve() : _updateDoc(...a));
const deleteDoc = (...a) => (lesHamur ? Promise.resolve() : _deleteDoc(...a));
const merkjaBreyttar = (...a) => (lesHamur ? Promise.resolve() : _merkjaBreyttar(...a));
const writeBatch = (...a) => {
  if (!lesHamur) return _writeBatch(...a);
  const gervi = { set: () => gervi, update: () => gervi, delete: () => gervi, commit: async () => {} };
  return gervi;
};

const notandaNafn = document.getElementById("notandaNafn");
const utskraBtn = document.getElementById("utskraBtn");

const minStadaBtn = document.getElementById("minStadaBtn");
const hverErBtn = document.getElementById("hverErBtn");
const hverErSvaedi = document.getElementById("hverErSvaedi");
const hverErFlokkar = document.getElementById("hverErFlokkar");
const tilbakaFraHverEr = document.getElementById("tilbakaFraHverEr");
const minStadaSvaedi = document.getElementById("minStadaSvaedi");
const tilbakaFraMinniStodu = document.getElementById("tilbakaFraMinniStodu");
const minarStodurSvarad = document.getElementById("minarStodurSvarad");
const minarStodurRett = document.getElementById("minarStodurRett");
const minarStodurNakvaemni = document.getElementById("minarStodurNakvaemni");
const minarStodurSkjatimi = document.getElementById("minarStodurSkjatimi");
const minarStodurListi = document.getElementById("minarStodurListi");
const rangarSpurningarBtn = document.getElementById("rangarSpurningarBtn");
const vikuAherslaSvaedi = document.getElementById("vikuAherslaSvaedi");

const glosurBtn = document.getElementById("glosurBtn");

// Nýja útlitið (beta) - sjá kveikjaBeta.
const betaHlid = document.getElementById("betaHlid");
const betaValmyndTakki = document.getElementById("betaValmyndTakki");
const betaNav = document.getElementById("betaNav");
const betaHaus = document.getElementById("betaHaus");
const betaFyrirsogn = document.getElementById("betaFyrirsogn");
const betaUndirtitill = document.getElementById("betaUndirtitill");
const betaNotandaNafn = document.getElementById("betaNotandaNafn");
const betaUtskraBtn = document.getElementById("betaUtskraBtn");
const ahugavertSvaedi = document.getElementById("ahugavertSvaedi");
const glaerusafnSvaedi = document.getElementById("glaerusafnSvaedi");
const biolistiSvaedi = document.getElementById("biolistiSvaedi");
const biolistiFlipar = document.getElementById("biolistiFlipar");
const biolistiRodaHnappur = document.getElementById("biolistiRodaHnappur");
const biolistiRodaGildi = document.getElementById("biolistiRodaGildi");
const biolistiRodaListi = document.getElementById("biolistiRodaListi");
const biolistiListi = document.getElementById("biolistiListi");
const biolistiSiur = document.getElementById("biolistiSiur");
const biolistiSiurTakki = document.getElementById("biolistiSiurTakki");
const biolistiSiurFjoldi = document.getElementById("biolistiSiurFjoldi");
const ahugavertListi = document.getElementById("ahugavertListi");
const mittEfniSvaedi = document.getElementById("mittEfniSvaedi");
const mittEfniListi = document.getElementById("mittEfniListi");
const mittEfniAllirBtn = document.getElementById("mittEfniAllirBtn");
let betaVirkt = false;
const glosurSvaedi = document.getElementById("glosurSvaedi");
const notepadTexti = document.getElementById("notepadTexti");
const notepadStada = document.getElementById("notepadStada");
const notepadLeit = document.getElementById("notepadLeit");
const notepadLeitBtn = document.getElementById("notepadLeitBtn");
const notepadLeitStada = document.getElementById("notepadLeitStada");
const tilbakaFraGlosum = document.getElementById("tilbakaFraGlosum");

const verkefnaSvaedi = document.getElementById("verkefnaSvaedi");
const verkefnaListi = document.getElementById("verkefnaListi");
const hradaspurningarSvaedi = document.getElementById("hradaspurningarSvaedi");
const hradaspurningarListi = document.getElementById("hradaspurningarListi");

const glaeruSvaedi = document.getElementById("glaeruSvaedi");
const verkefnaTitill = document.getElementById("verkefnaTitill");
const glaerurInnihald = document.getElementById("glaerurInnihald");
const afromISpurningar = document.getElementById("afromISpurningar");
const faraBeintISpurningarBtn = document.getElementById("faraBeintISpurningarBtn");
const tilbakaFraGlaerum = document.getElementById("tilbakaFraGlaerum");

const spurningaSvaedi = document.getElementById("spurningaSvaedi");
const spurningaTitill = document.getElementById("spurningaTitill");
const spurningaListi = document.getElementById("spurningaListi");
const heimsalfaSiur = document.getElementById("heimsalfaSiur");
const stodurNiðurstada = document.getElementById("stodurNiðurstada");
const tilbakaFraSpurningum = document.getElementById("tilbakaFraSpurningum");
const stokkaSpurningarBtn = document.getElementById("stokkaSpurningarBtn");
const byrjaAfturBtn = document.getElementById("byrjaAfturBtn");

const siduflettingarEfri = document.getElementById("siduflettingarEfri");
const fyrriSidaBtnEfri = document.getElementById("fyrriSidaBtnEfri");
const naestaSidaBtnEfri = document.getElementById("naestaSidaBtnEfri");
const siduTalningEfri = document.getElementById("siduTalningEfri");

const siduflettingar = document.getElementById("siduflettingar");
const fyrriSidaBtn = document.getElementById("fyrriSidaBtn");
const naestaSidaBtn = document.getElementById("naestaSidaBtn");
const siduTalning = document.getElementById("siduTalning");

const heilskjaBtn = document.getElementById("heilskjaBtn");
const heilskjaSvaedi = document.getElementById("heilskjaSvaedi");
const heilskjaMynd = document.getElementById("heilskjaMynd");
const heilskjaTitill = document.getElementById("heilskjaTitill");
const heilskjaTexti = document.getElementById("heilskjaTexti");
const heilskjaTalning = document.getElementById("heilskjaTalning");
const heilskjaAfturBtn = document.getElementById("heilskjaAfturBtn");
const heilskjaAframBtn = document.getElementById("heilskjaAframBtn");
const lokaHeilskjaBtn = document.getElementById("lokaHeilskjaBtn");

let notandi = null;
// Satt á meðan nemandi er að þreyta próf (sjá opnaVerkefni og svaraSpurningu) -
// stýrir viðvöruninni í beforeunload hér fyrir neðan sem reynir að letja fólk
// frá því að loka flipanum/fara af síðunni í miðju prófi. Vafrar leyfa EKKI
// sérsniðinn viðvörunartexta lengur (öryggisráðstöfun í þeirra hendi, ekki
// okkar) - þetta kveikir bara á stöðluðu "viltu fara af síðunni?" glugganum.
let profIVinnslu = false;
window.addEventListener("beforeunload", (e) => {
  if (!profIVinnslu) return;
  e.preventDefault();
  e.returnValue = "";
});

// Admin sér óvirk (lokuð) verkefni/spurningar líka - sjá hladaVerkefnaListi
// og hladaSpurningum - svo hægt sé að forskoða t.d. próf nákvæmlega eins og
// nemandi myndi sjá það, án þess að kveikja á því fyrir alla.
let erAdminNotandi = false;
let valdVerkefniId = null;
let valdVerkefniErHrada = false;
let valdVerkefniErHandvirkt = false; // próf sem þjálfarinn fer yfir (spurning.handvirk)
let valdHverErFlokkur = null;
let valdHeimsalfa = ""; // "" = allar heimsálfur (Höfuðborgir heimsins)
let heilskjaGlaerur = [];
let heilskjaIndex = 0;

// Sérstakt merki fyrir "sleppt" svar - geymt í sama "svar" strengjareitnum svo
// engin breyting þurfi á Firestore-reglunum. Passar aldrei við neitt rétt svar.
const SLEPPT_MERKI = "__sleppt__";

const SPURNINGAR_A_SIDU_VENJULEGT = 20;
const SPURNINGAR_A_SIDU_PROF = 5;
const SPURNINGAR_A_SIDU_PROF_SKRAD = 999; // próf merkt "tegund: prof" - allar spurningar saman á einni síðu
let spurningaBunkastaerd = SPURNINGAR_A_SIDU_VENJULEGT;
let allarSpurningaskjol = [];
let svaradIdSett = new Set();
let spurningaSida = 0;

// Verkefni geta verið sérstaklega merkt sem "próf" (tegund: "prof") í
// stjórnborðinu. Annars eru verkefni sem hafa enga alvöru glæruefni
// (eingöngu sjálfgerða lýsingarglæru úr t.d. upload-questions.js, og ekkert
// upprunalegt pptx) talin hrein spurningabanki - þau fara beint í spurningar
// í minni bútum, líkt og próf, í stað glæruflæðisins.
function erProfVerkefni(verkefni) {
  if (verkefni.tegund === "prof") return true;
  return !verkefni.pptxUrl && fjoldiGlaera(verkefni) <= 1;
}

// Verkefni geta verið takmörkuð við ákveðna notendur (leyfdirNotendur í
// stjórnborðinu, valið eftir netfangi) - tómt/ekkert svæði þýðir að allir
// innskráðir sjái verkefnið, sem er sjálfgefna hegðunin fyrir öll eldri
// verkefni.
// "Hraðaspurningar" (sama titilleit og viku-áherslan) fær líka spurningarnar úr
// flokkum sem notandinn hefur sérstaklega fengið úthlutað (leyfdirNotendur) -
// hann getur þá annað hvort æft sinn einbeitta flokk sér eða tekið spurningarnar
// með í hraðaspurningunum.
function erHradaVerkefni(verkefni) {
  return (verkefni.title || "").toLowerCase().includes("hraðaspurningar");
}

// Próf (profHopur) sem þjálfarinn hefur farið yfir að fullu: yfirferd hefur dóm á hverja spurningu.
function erProfYfirfarid(v) {
  return !!v.profHopur && !!v.fjoldiSpurninga && Object.keys(v.yfirferd || {}).length >= v.fjoldiSpurninga;
}
// spurningaID -> true/false (dómur þjálfara) fyrir yfirfarin próf nemandans.
const profDomar = new Map();

function uthlutadVerkefniFyrirNotanda(verkefniDocs) {
  if (!notandi || erAdminNotandi) return [];
  const iHradapakka = hradapakkaVerkefnaIds();
  return verkefniDocs.filter((d) => {
    const v = d.data();
    // Glærusöfn sem nemandinn (eða þjálfarinn fyrir hann) setti í hraðapakkann (⚡ Hraðapakki í Glærum)
    if (iHradapakka.has(d.id) || v.hradapakki) return v.active && !erHradaVerkefni(v) && v.tegund !== "prof" && !v.profHopur;
    if (!(v.active && !erHradaVerkefni(v) && !v.serverkefni && (v.leyfdirNotendur || []).includes(notandi.uid))) return false;
    // Próf blandast ekki inn í Hraðaspurningar fyrr en þjálfarinn hefur farið yfir það - þá fara spurningarnar
    // í persónulega hraðapakkann með dómi þjálfarans og réttu svari.
    if (v.profHopur) {
      if (!erProfYfirfarid(v)) return false;
      Object.entries(v.yfirferd).forEach(([qid, domur]) => profDomar.set(qid, domur));
    }
    return true;
  });
}

function synilegtNotanda(verkefni) {
  // Admin sér öll verkefni (líka þau sem eru takmörkuð við ákveðna nemendur) -
  // annars vantar flokka í "Sjá eins og nemandi".
  if (erAdminNotandi) return true;
  const leyfdir = verkefni.leyfdirNotendur;
  if (!leyfdir || leyfdir.length === 0) return true;
  return !!notandi && leyfdir.includes(notandi.uid);
}

// Próf sem eru sérstaklega skráð sem slík (tegund: "prof") birta allar
// spurningarnar saman á einni síðu, ólíkt öðrum spurningabönkum sem fara í
// gegnum litla bútinn (SPURNINGAR_A_SIDU_PROF) til að létta álagið.
function spurningaBunkastaerdFyrir(verkefni) {
  if (verkefni.tegund === "prof") return SPURNINGAR_A_SIDU_PROF_SKRAD;
  if (erProfVerkefni(verkefni)) return SPURNINGAR_A_SIDU_PROF;
  return SPURNINGAR_A_SIDU_VENJULEGT;
}

function formatSkjatimi(sekundur) {
  if (!sekundur) return "0 mín";
  // Sjá athugasemdina við sömu fall í js/admin.js: heildarmínútur eru
  // rúnnaðar einu sinni svo úrkoman getur aldrei orðið "X klst 60 mín".
  const heildarMin = Math.round(sekundur / 60);
  const klst = Math.floor(heildarMin / 60);
  const min = heildarMin % 60;
  return klst > 0 ? `${klst} klst ${min} mín` : `${min} mín`;
}

// --- Skjátímamæling ---
// Mælir hversu lengi notandinn er með flipann virkan (ekki falinn/í bakgrunni)
// og vistar uppsafnaðan tíma reglulega á users/{uid}.screenTimeSeconds með
// increment() svo ekkert tapist þó margir flipar/lotur skrifi samtímis.
let virkTimamaeling = null;
let ovistadurSkjatimi = 0;

// Admin er ekki mældur (hjartsláttur, skjátími, virkni) - sparar skrif og heldur tölunum hreinum.
function maelaNotanda() {
  return !!notandi && !erAdminNotandi;
}

function hefjaTimamaelingu() {
  if (maelaNotanda() && document.visibilityState === "visible" && !virkTimamaeling) {
    virkTimamaeling = Date.now();
  }
}

// Skjátími telst bara á meðan notandinn gerir eitthvað (smellur, snerting,
// áslátt, skrun, músarhreyfing) - opinn en ónotaður flipi telur ekki með,
// annars sýnist notandi "virkur" þó enginn sé við tölvuna.
const OVIRKUR_EFTIR_MS = 30000;
let sidastaSnerting = Date.now();
let hreyfingSidanVistun = true;
function skraSnertingu() {
  sidastaSnerting = Date.now();
  hreyfingSidanVistun = true;
}
["click", "touchstart", "keydown", "scroll", "mousemove"].forEach((heiti) => {
  window.addEventListener(heiti, skraSnertingu, { passive: true });
});

function stodvaTimamaelingu() {
  if (virkTimamaeling) {
    const nuna = Date.now();
    const lok = Math.min(nuna, sidastaSnerting + OVIRKUR_EFTIR_MS);
    ovistadurSkjatimi += Math.max(0, lok - virkTimamaeling) / 1000;
    virkTimamaeling = null;
  }
}

// Tæki notandans ("simi" eða "tolva") og reitur í virknikortinu (vikudagur 0-6
// með mánudag = 0, klukkustund 0-23, í UTC = íslenskur tími). Skjátíminn er
// talinn í sekúndum á hvern reit og birtist sem heatmap á Tölfræði-síðu
// stjórnborðsins (users/{uid}.virkni.{tæki}.d{dagur}h{klst}).
function taekiTegund() {
  const erSimi =
    /Android.+Mobile|iPhone|iPod|Mobile|Windows Phone/i.test(navigator.userAgent) ||
    (window.matchMedia("(pointer: coarse)").matches && !window.matchMedia("(hover: hover)").matches && window.innerWidth < 900);
  return erSimi ? "simi" : "tolva";
}

function virkniReitur(sekundur) {
  const nuna = new Date();
  const dagur = (nuna.getUTCDay() + 6) % 7;
  return { [`virkni.${taekiTegund()}.d${dagur}h${nuna.getUTCHours()}`]: increment(sekundur) };
}

// Tímasett áminning bíður þessa notanda: onlineStada/<uid> sýnir Apps Script hvenær hann var síðast virkur.
let bidAminning = false;
function skraOnlineStodu() {
  if (!notandi || !bidAminning) return;
  setDoc(doc(db, "onlineStada", notandi.uid), { t: serverTimestamp() }).catch(() => {});
}

function vistaSkjatima() {
  stodvaTimamaelingu();
  if (!maelaNotanda()) {
    hefjaTimamaelingu();
    return;
  }
  const sekundur = Math.round(ovistadurSkjatimi);
  ovistadurSkjatimi = 0;
  // lastActive fylgir með hér, sama skrif og skjátíminn - en aðeins ef
  // notandinn gerði eitthvað frá síðustu vistun (opinn, ónotaður flipi er ekki
  // "virkur").
  const breytingar = {};
  if (hreyfingSidanVistun || sekundur >= 1) {
    breytingar.lastActive = serverTimestamp();
    skraOnlineStodu();
  }
  hreyfingSidanVistun = false;
  if (sekundur >= 1) {
    breytingar.screenTimeSeconds = increment(sekundur);
    Object.assign(breytingar, virkniReitur(sekundur));
  }
  if (Object.keys(breytingar).length === 0) {
    hefjaTimamaelingu();
    return;
  }
  updateDoc(doc(db, "users", notandi.uid), breytingar).catch((villa) => {
    console.error(villa);
    ovistadurSkjatimi += sekundur;
  });
  hefjaTimamaelingu();
}

// Auka lastActive-skrif um leið og notandinn gerir eitthvað raunverulegt
// (smellur, snertir skjáinn, slær á lykilborð) - til viðbótar við skrifið í
// vistaSkjatima að ofan, svo "síðast virk/ur" uppfærist samstundis í stað
// þess að bíða eftir næstu 2 mín flautun. Takmarkað við eitt Firestore-skrif
// á 2 mínútna fresti svo tíðar smellir/áslættir skrifaflæði ekki yfir kvótann.
let sidastaVirkniSkrif = 0;
function skraVirkni() {
  if (!maelaNotanda()) return;
  const nuna = Date.now();
  if (nuna - sidastaVirkniSkrif < 120000) return;
  sidastaVirkniSkrif = nuna;
  updateDoc(doc(db, "users", notandi.uid), { lastActive: serverTimestamp() }).catch(() => {});
  skraOnlineStodu();
}
["click", "touchstart", "keydown"].forEach((heiti) => {
  document.addEventListener(heiti, skraVirkni, { passive: true });
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    vistaSkjatima();
  } else {
    hefjaTimamaelingu();
  }
});

window.addEventListener("beforeunload", () => {
  stodvaTimamaelingu();
  if (maelaNotanda() && ovistadurSkjatimi >= 1) {
    const sekundur = Math.round(ovistadurSkjatimi);
    const breytingar = {};
    if (sekundur >= 1) Object.assign(breytingar, { screenTimeSeconds: increment(sekundur) }, virkniReitur(sekundur));
    updateDoc(doc(db, "users", notandi.uid), breytingar).catch(() => {});
  }
});

setInterval(vistaSkjatima, 120000);

// Óinnskráðir eru sendir á innskráningarsíðuna - gestur sá aðeins Hraðaspurningar (verkefni sem eru takmörkuð
// við ákveðna nemendur sjást ekki) og hélt að eitthvað væri bilað.
vaktaInnskraningu({ requireAuth: true }, async (user, gogn) => {
  // "Sem nemandi": admin fær gögn og uid nemandans (sama aðferð og fyrir sameinaða aðganga í js/auth.js)
  if (SEM_UID) {
    if (gogn?.role === "admin") {
      const nemSnap = await getDoc(doc(db, "users", SEM_UID)).catch((villa) => {
        console.error("Tókst ekki að sækja nemandann", villa);
        return null;
      });
      if (nemSnap?.exists()) {
        gogn = nemSnap.data();
        const raunNotandi = user;
        user = new Proxy(raunNotandi, {
          get(skotmark, lykill) {
            if (lykill === "uid") return SEM_UID;
            if (lykill === "email") return gogn.email || "";
            if (lykill === "displayName") return gogn.nafn || "";
            const gildi = skotmark[lykill];
            return typeof gildi === "function" ? gildi.bind(skotmark) : gildi;
          }
        });
      }
    }
    document.body.classList.add("leshamur");
  }
  notandi = user;
  erAdminNotandi = gogn?.role === "admin";
  biolistiSed = gogn?.biolistiSed || {};
  Object.entries(gogn?.glaerurOpnad || {}).forEach(([vid, g]) => (glaeruLengstSkrad[vid] = g?.lengst || 0));
  spurningaOskir = { ...(gogn?.spurningaOskir || {}) };
  glaeruVal.verkefni = { ...(gogn?.glaeruVerkefni || {}) };
  glaeruVal.fest = { ...(gogn?.glaeruFest || {}) };
  glaeruVal.hrada = { ...(gogn?.glaeruHrada || {}) };
  glaeruLesid = { ...(gogn?.glaeruLesid || {}) };
  oskaNafn = gogn?.nafn || user?.displayName || "";
  notandaKyn = gogn?.kyn || kynNemandaUrNafni(gogn?.nafn);
  kveikjaBeta(gogn, user);
  konnunUpphaf(gogn, user);
  // Tímasett áminning bíður nemandans: skráum að hann er online svo hætt sé við sendinguna (sjá Ýta við í stjórnborðinu).
  bidAminning = !!gogn?.aaetladAminning && !!user && gogn.role !== "admin";
  if (bidAminning) skraOnlineStodu();
  // "Hver er" flipinn sést aðeins hjá admin (ekki í "Sjá eins og nemandi").
  hverErBtn.hidden = !erKennileitaYfirferd();

  if (user) {
    notandaNafn.textContent = gogn.nafn || user.email;
    utskraBtn.hidden = false;
    minStadaBtn.hidden = false;
    glosurBtn.hidden = false;
    hefjaTimamaelingu();
    if (!erAdminNotandi) updateDoc(doc(db, "users", user.uid), { lastActive: serverTimestamp() }).catch(() => {});

    // "Mín staða" er upphafspunktur innskráðra nemenda - þau sjá eigin
    // stöðu um leið og þau koma inn, frekar en að þurfa að smella á hnapp.
    synaSvaedi("minstada");
    hladaMinaStodu();
    byrjaProfVakt();
    // Nýja útlitið: farið á síðuna sem slóðin (#...) vísar á.
    if (betaVirkt) {
      if (betaUpphafsLeid !== "heim") betaFaraI(betaUpphafsLeid);
      else skraFlipa("heim");
      betaFyrstaHledsla = false;
    }

    // "?forskodun=1" (hlekkurinn "Sjá eins og nemandi" á stjórnborðinu) felur
    // stjórnborðs-sértæku snertifletina svo síðan birtist nákvæmlega eins og
    // venjulegur nemandi sér hana, jafnvel þó notandinn sé admin.
    const erForskodun = new URLSearchParams(window.location.search).get("forskodun") === "1";
    if (gogn.role === "admin" && !erForskodun) {
      notandaNafn.classList.add("nafn-stjornbord");
      notandaNafn.title = "Fara í stjórnborðið";
      notandaNafn.addEventListener("click", () => {
        window.location.href = "stjornbord.html";
      });
    }
  } else {
    notandaNafn.textContent = "Gestur (ekki skráð/ur inn)";
    utskraBtn.hidden = true;
    minStadaBtn.hidden = true;
    glosurBtn.hidden = true;
  }

  hladaVerkefnaListi();

  // "?prof=<id>" (sjá "Byrja" hnappinn í byggjaHradaspurningarKort, sem opnar
  // próf í nýjum flipa) - hoppar beint í spurningar þess prófs í stað
  // venjulega upphafsskjásins.
  const profIdUrSlod = new URLSearchParams(window.location.search).get("prof");
  if (profIdUrSlod) opnaProfUrSlod(profIdUrSlod);
});

async function opnaProfUrSlod(profId) {
  const snap = await getDoc(doc(db, "verkefni", profId));
  if (!snap.exists()) return;
  opnaVerkefni(snap.id, snap.data());
}

utskraBtn.addEventListener("click", () => !lesHamur && skraUt());

// Í lesham er útskráning falin (myndi skrá admin út úr stjórnborðinu líka), sjá body.leshamur í css/style.css

// --- Nýja útlitið (beta) ---
// Hliðarvalmynd á tölvu og þriggja lína valmynd í haus á síma, líkt og stjórnborðið.
function kveikjaBeta(gogn, user) {
  const params = new URLSearchParams(window.location.search);
  // Allir innskráðir fá nýja útlitið (admin líka). "?utlit=gamalt" sýnir gamla útlitið admin til samanburðar.
  const erAdmin = gogn?.role === "admin";
  if (!user || (erAdmin && params.get("utlit") === "gamalt")) return;
  betaVirkt = true;
  document.body.classList.add("beta");
  betaHlid.hidden = false;
  betaHaus.hidden = false;
  betaValmyndTakki.hidden = false;
  // "Hver er" og "Stjórnborð" sjást aðeins admin (ekki í "Sjá eins og nemandi").
  document.querySelectorAll(".beta-admin").forEach((e) => (e.hidden = !erKennileitaYfirferd()));
  betaNotandaNafn.textContent = gogn.nafn || user.email;
  const fornafn = (gogn.nafn || user.email || "").split(" ")[0];
  BETA_FYRIRSAGNIR.heim[0] = `Hæ, ${fornafn} 👋`;
  // Hver síða hefur sína slóð (#ahugavert o.s.frv.) svo endurhleðsla heldur nemandanum
  // á sömu síðu og bakkhnappurinn virkar. Upphafssíðan er munuð áður en nokkuð breytir slóðinni.
  const upphaf = location.hash.replace("#", "");
  betaUpphafsLeid = BETA_SIDUR.includes(upphaf) ? upphaf : "heim";
}

const BETA_FYRIRSAGNIR = {
  heim: ["Heim", ""],
  verkefni: ["Verkefni", ""],
  glosur: ["Glósur", ""],
  ahugavert: ["Áhugavert efni", ""],
  glaerusafn: ["Glærur", "Öll glærusöfn Gettu betur MS, flokkuð eftir efni."],
  biolisti: ["Bíólisti", ""],
  hverer: ["Hver er", ""],
  konnun: ["Könnun", ""]
};
const BETA_LEIDIR = {
  minstada: "heim",
  verkefni: "verkefni",
  glaerur: "verkefni",
  glaerusafn: "glaerusafn",
  spurningar: "verkefni",
  hverEr: "hverer",
  glosur: "glosur",
  ahugavert: "ahugavert",
  biolisti: "biolisti",
  konnun: "konnun"
};

const BETA_SIDUR = ["heim", "verkefni", "glaerusafn", "glosur", "ahugavert", "biolisti", "hverer", "konnun"];
let betaUpphafsLeid = "heim";
let betaFyrstaHledsla = true;

function betaSetjaHash(leid) {
  if (location.hash === `#${leid}`) return;
  // Fyrsta hleðslan skiptir um færslu (replace) svo bakkhnappurinn fari ekki í tóma stöðu.
  if (betaFyrstaHledsla) history.replaceState(null, "", `#${leid}`);
  else history.pushState(null, "", `#${leid}`);
}

window.addEventListener("hashchange", () => {
  if (!betaVirkt) return;
  const leid = location.hash.replace("#", "");
  if (BETA_SIDUR.includes(leid)) betaFaraI(leid);
});

function uppfaeraBetaNav(svaedi) {
  const leid = BETA_LEIDIR[svaedi] || "heim";
  betaSetjaHash(leid);
  betaNav.querySelectorAll("button[data-leid]").forEach((b) => b.classList.toggle("virkur", b.dataset.leid === leid));
  const fyrirsogn = BETA_FYRIRSAGNIR[svaedi === "minstada" ? "heim" : svaedi === "hverEr" ? "hverer" : svaedi];
  betaHaus.hidden = !fyrirsogn;
  if (fyrirsogn) {
    betaFyrirsogn.textContent = fyrirsogn[0];
    betaUndirtitill.textContent = fyrirsogn[1];
  }
}

// Skráir hvaða flipa nemendur opna: users/{uid}.flipar.{leid} = { fjoldi, sidast }.
// Í mesta lagi eitt skrif á flipa á 10 mín fresti (sami flipi opnaður oft í röð telst einu sinni).
const FLIPA_BIL_MS = 10 * 60 * 1000;
const flipiSidastSkrad = {};
function skraFlipa(leid) {
  if (!notandi || erAdminNotandi || !BETA_SIDUR.includes(leid)) return;
  if (Date.now() - (flipiSidastSkrad[leid] || 0) < FLIPA_BIL_MS) return;
  flipiSidastSkrad[leid] = Date.now();
  updateDoc(doc(db, "users", notandi.uid), {
    [`flipar.${leid}.fjoldi`]: increment(1),
    [`flipar.${leid}.sidast`]: serverTimestamp()
  }).catch((villa) => console.error(villa));
}

function betaFaraI(leid) {
  skraFlipa(leid);
  if (leid === "heim") minStadaBtn.click();
  else if (leid === "verkefni") synaSvaedi("verkefni");
  else if (leid === "glosur") glosurBtn.click();
  else if (leid === "glaerusafn") {
    synaSvaedi("glaerusafn");
    hladaGlaerusafni();
  }
  else if (leid === "ahugavert") {
    synaSvaedi("ahugavert");
    hladaAhugavertFyrirNemendur();
  } else if (leid === "biolisti") {
    synaSvaedi("biolisti");
    hladaBiolista();
  } else if (leid === "konnun") {
    if (konnunLokud()) {
      betaFaraI("heim");
      return;
    }
    synaSvaedi("konnun");
    hladaKonnun();
  } else if (leid === "hverer") {
    if (erKennileitaYfirferd()) hverErBtn.click();
  } else if (leid === "stjornbord") {
    if (erKennileitaYfirferd()) window.location.href = "stjornbord.html";
  } else if (leid === "utskra") utskraBtn.click();
}
// Á síma opnast valmyndin með þriggja lína takka í hausnum
function betaValmyndOpin(opin) {
  betaHlid.classList.toggle("opin", opin);
  betaValmyndTakki.classList.toggle("opin", opin);
  betaValmyndTakki.setAttribute("aria-expanded", String(opin));
  betaValmyndTakki.setAttribute("aria-label", opin ? "Loka valmynd" : "Opna valmynd");
  document.body.classList.toggle("beta-valmynd-opin", opin);
}
betaValmyndTakki.addEventListener("click", () => betaValmyndOpin(!betaHlid.classList.contains("opin")));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") betaValmyndOpin(false);
});
window.matchMedia("(min-width: 901px)").addEventListener("change", () => betaValmyndOpin(false));
betaNav.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-leid]");
  if (btn) {
    betaValmyndOpin(false);
    betaFaraI(btn.dataset.leid);
  }
});
document.querySelector(".beta-flytileidir").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-leid]");
  if (btn) betaFaraI(btn.dataset.leid);
});
betaUtskraBtn.addEventListener("click", () => utskraBtn.click());

// "Áhugavert efni": hlekkir sem admin skráir á stjórnborðinu (ahugavert safnið),
// birtir í flokkum (flokkur) með tákni (takn) - flokkarnir raðast eftir því
// hvaða hlekkur var skráður fyrst.
const AHUGAVERT_FLOKKAR = {
  "Gamlar keppnir": { takn: "📺", lysing: "", litur: "dokkt", logo: "ruv" },
  YouTube: { takn: "▶️", lysing: "", litur: "rautt", logo: "youtube" },
  "Hlaðvörp": { takn: "🎧", lysing: "", litur: "fjolublatt", logo: "spotify" }
};
// Lógó flokkanna (innbyggð SVG) í stað emoji-tákna í fyrirsögnum.
const AHUGAVERT_LOGO = {
  ruv: '<img src="images/ahugavert/ruv-logo.png" alt="RÚV">',
  youtube: '<svg viewBox="0 0 36 26" role="img" aria-label="YouTube"><rect width="36" height="26" rx="7" fill="#ff0000"/><path d="M14.5 7.5l9 5.5-9 5.5z" fill="#fff"/></svg>',
  apple: '<svg viewBox="0 0 26 26" role="img" aria-label="Apple Podcasts"><defs><linearGradient id="apGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f452ff"/><stop offset="1" stop-color="#832bc1"/></linearGradient></defs><rect width="26" height="26" rx="6" fill="url(#apGrad)"/><g fill="none" stroke="#fff" stroke-linecap="round" stroke-width="1.7"><path d="M8.2 15.6a5.6 5.6 0 1 1 9.6 0"/><path d="M5.6 17.2a8.6 8.6 0 1 1 14.8 0"/></g><circle cx="13" cy="11.2" r="2.1" fill="#fff"/><path d="M13 14.2c-1.5 0-2.2 1-2 2.3l.5 3.5c.1.8.7 1.4 1.5 1.4s1.4-.6 1.5-1.4l.5-3.5c.2-1.3-.5-2.3-2-2.3z" fill="#fff"/></svg>',
  spotify: '<svg viewBox="0 0 26 26" role="img" aria-label="Spotify"><circle cx="13" cy="13" r="13" fill="#1db954"/><g fill="none" stroke="#161616" stroke-linecap="round"><path d="M6 9.2c4.4-1.3 9.8-.9 13.9 1.5" stroke-width="2.1"/><path d="M6.8 13.2c3.7-1.1 8.1-.7 11.5 1.2" stroke-width="1.8"/><path d="M7.6 16.9c3-.8 6.4-.5 9.1 1.1" stroke-width="1.5"/></g></svg>'
};
const AHUGAVERT_LITIR = ["graent", "blatt", "appelsinugult"];
let ahugavertGogn = [];
let ahugavertHladid = false;

// "Tek þetta" er aðeins á hlekkjum í þessum flokkum - nemandinn merkir hvað hann
// ætlar að taka (geymt á users/{uid}.ahugavertTek.{hlekkjaID}).
const AHUGAVERT_TEK_FLOKKAR = ["Gamlar keppnir", "YouTube", "Hlaðvörp"];
let ahugavertTek = {};

function byggjaTekHnapp(g) {
  const tekBtn = document.createElement("button");
  tekBtn.type = "button";
  tekBtn.className = "ahugavert-tek";
  const uppfaera = () => {
    const tek = !!ahugavertTek[g.id];
    tekBtn.classList.toggle("tek", tek);
    tekBtn.setAttribute("aria-pressed", String(tek));
    tekBtn.textContent = tek ? "✅ Tek þetta" : "☐ Tek þetta";
  };
  uppfaera();
  tekBtn.addEventListener("click", async () => {
    const nyttGildi = !ahugavertTek[g.id];
    if (nyttGildi) ahugavertTek[g.id] = true;
    else delete ahugavertTek[g.id];
    uppfaera();
    try {
      await updateDoc(doc(db, "users", notandi.uid), {
        [`ahugavertTek.${g.id}`]: nyttGildi ? true : deleteField()
      });
    } catch (villa) {
      console.error(villa);
      if (nyttGildi) delete ahugavertTek[g.id];
      else ahugavertTek[g.id] = true;
      uppfaera();
      alert("Tókst ekki að vista - reyndu aftur.");
    }
  });
  return tekBtn;
}

function byggjaAhugavertKort(g, litur) {
  const kort = document.createElement("div");
  kort.className = `ahugavert-kort litur-${litur}`;

  const erKeppni = /^\d{4}$/.test(g.takn || "");
  let takn;
  if (g.mynd && erKeppni) {
    // Keppnir: borði með mynd úr þættinum og ártalið yfir (ekkert annað nafn).
    takn = document.createElement("div");
    takn.className = "ahugavert-bordi";
    const mynd = document.createElement("img");
    mynd.src = g.mynd;
    mynd.alt = "";
    mynd.loading = "lazy";
    const ar = document.createElement("span");
    ar.textContent = g.takn;
    takn.append(mynd, ar);
    kort.classList.add("ahugavert-med-borda");
  } else if (g.mynd) {
    takn = document.createElement("img");
    takn.className = "ahugavert-takn ahugavert-takn-mynd";
    takn.src = g.mynd;
    takn.alt = "";
    takn.loading = "lazy";
  } else {
    takn = document.createElement("div");
    takn.className = "ahugavert-takn";
    takn.textContent = g.takn || "🔗";
    if (erKeppni) takn.classList.add("ahugavert-ar");
  }

  // Telur smelli á hlekki (Apple-hlekkur hlaðvarps telst sér).
  const talaSmell = (e) => {
    const a = e.target.closest("a");
    if (a && g.id) skraSmell("ahugavertSmellir", a.dataset.veita === "apple" ? `${g.id}_apple` : g.id);
  };
  kort.addEventListener("click", talaSmell);
  kort.addEventListener("auxclick", talaSmell);

  const texti = document.createElement("div");
  texti.className = "ahugavert-texti";
  // Titillinn er hlekkurinn sjálfur og teygist yfir allt spjaldið (::after).
  const tengill = document.createElement("a");
  tengill.className = "ahugavert-nafn";
  tengill.href = g.slod;
  tengill.target = "_blank";
  tengill.rel = "noopener noreferrer";
  tengill.setAttribute("aria-label", g.titill || g.slod);
  if (erKeppni) {
    tengill.classList.add("ahugavert-nafn-falid");
  } else {
    const titill = document.createElement("strong");
    titill.textContent = g.titill || g.slod;
    tengill.appendChild(titill);
  }
  texti.appendChild(tengill);
  // Keppnir sýna aðeins myndina með ártalinu - engan texta undir.
  if (erKeppni && g.mynd) {
    kort.append(takn, tengill);
    if (g.id && AHUGAVERT_TEK_FLOKKAR.includes(g.flokkur)) {
      const tekBtn = byggjaTekHnapp(g);
      tekBtn.classList.add("ahugavert-tek-litill");
      kort.appendChild(tekBtn);
    }
    return kort;
  }
  if (g.lysing) {
    const lysing = document.createElement("span");
    lysing.textContent = g.lysing;
    texti.appendChild(lysing);
  }
  const host = document.createElement("span");
  host.className = "ahugavert-host";
  try {
    host.textContent = new URL(g.slod).hostname.replace(/^www\./, "");
  } catch (villa) {
    host.textContent = "Opna";
  }
  if (!g.slodApple) texti.appendChild(host);

  // Hlaðvörp sem eru bæði á Spotify og Apple Podcasts: tveir hlekkir, einn fyrir hvora veitu.
  if (g.slodApple && /^https?:\/\//i.test(g.slodApple)) {
    const veitur = document.createElement("div");
    veitur.className = "ahugavert-veitur";
    [
      ["spotify", "Spotify", g.slod],
      ["apple", "Apple", g.slodApple]
    ].forEach(([lykill, nafn, slod]) => {
      const a = document.createElement("a");
      a.className = "ahugavert-veita";
      a.dataset.veita = lykill;
      a.href = slod;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.innerHTML = `${AHUGAVERT_LOGO[lykill]}<span></span>`;
      a.querySelector("span").textContent = nafn;
      a.title = lykill === "apple" ? "Opna í Apple Podcasts" : "Opna á Spotify";
      a.setAttribute("aria-label", a.title);
      veitur.appendChild(a);
    });
    texti.appendChild(veitur);
  }

  if (g.id && AHUGAVERT_TEK_FLOKKAR.includes(g.flokkur)) texti.appendChild(byggjaTekHnapp(g));

  const orEl = document.createElement("div");
  orEl.className = "ahugavert-or";
  orEl.textContent = "↗";

  kort.append(takn, texti, orEl);
  return kort;
}

function birtaAhugavert(leit = "") {
  const q = leit.trim().toLowerCase();
  ahugavertListi.innerHTML = "";
  const flokkar = new Map();
  ahugavertGogn.forEach((g) => {
    const hluti = `${g.titill} ${g.lysing || ""} ${g.flokkur || ""}`.toLowerCase();
    if (q && !hluti.includes(q)) return;
    const f = g.flokkur || "Annað";
    if (!flokkar.has(f)) flokkar.set(f, []);
    flokkar.get(f).push(g);
  });
  if (flokkar.size === 0) {
    ahugavertListi.innerHTML = `<p class="ahugavert-tomt">${q ? "Ekkert fannst - prófaðu annað leitarorð." : "Ekkert áhugavert efni ennþá - kíktu aftur seinna."}</p>`;
    return;
  }
  let nr = 0;
  flokkar.forEach((hlekkir, nafn) => {
    const upplysingar = AHUGAVERT_FLOKKAR[nafn] || {};
    const litur = upplysingar.litur || AHUGAVERT_LITIR[nr % AHUGAVERT_LITIR.length];
    nr++;
    const kafli = document.createElement("section");
    kafli.className = "ahugavert-kafli";
    const haus = document.createElement("div");
    haus.className = "ahugavert-kafli-haus";
    const fyrirsogn = document.createElement("h2");
    if (upplysingar.logo) {
      const logo = document.createElement("span");
      logo.className = "ahugavert-logo";
      logo.innerHTML = AHUGAVERT_LOGO[upplysingar.logo];
      fyrirsogn.append(logo, nafn);
    } else {
      fyrirsogn.textContent = `${upplysingar.takn || "✨"} ${nafn}`;
    }
    const fjoldi = document.createElement("span");
    fjoldi.className = "ahugavert-fjoldi";
    fjoldi.textContent = hlekkir.length;
    haus.append(fyrirsogn, fjoldi);
    kafli.appendChild(haus);
    if (upplysingar.lysing) {
      const lysing = document.createElement("p");
      lysing.className = "ahugavert-kafli-lysing";
      lysing.textContent = upplysingar.lysing;
      kafli.appendChild(lysing);
    }
    // Keppnirnar eru raðaðar eftir ártali (nýjasta fyrst), óháð því í hvaða röð þær voru skráðar.
    if (nafn === "Gamlar keppnir") hlekkir.sort((a, b) => (Number(b.takn) || 0) - (Number(a.takn) || 0));
    const net = document.createElement("div");
    net.className = nafn === "Gamlar keppnir" ? "ahugavert-net ahugavert-net-litid" : "ahugavert-net";
    hlekkir.forEach((g) => net.appendChild(byggjaAhugavertKort(g, litur)));
    kafli.appendChild(net);
    ahugavertListi.appendChild(kafli);
  });
}

// Sækir hlekkina einu sinni (deilt milli Áhugavert efni flipans og "Efnið sem ég tek" á Heim).
async function sotaAhugavertGogn() {
  if (ahugavertHladid) return;
  const snap = await getDocs(collection(db, "ahugavert"));
  ahugavertGogn = snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((g) => /^https?:\/\//i.test(g.slod || ""))
    // birtistFra: tímasettur hlekkur (t.d. næsta keppni) sést nemendum ekki fyrr en á þeim tíma.
    .filter((g) => erAdminNotandi || !g.birtistFra?.toMillis || g.birtistFra.toMillis() <= Date.now())
    .sort((a, b) => (a.createdAt?.toMillis?.() ?? 0) - (b.createdAt?.toMillis?.() ?? 0));
  ahugavertHladid = true;
}

async function hladaAhugavertFyrirNemendur() {
  ahugavertListi.innerHTML = skeletonKort(3);
  try {
    if (notandi) {
      const uSnap = await getDoc(doc(db, "users", notandi.uid));
      ahugavertTek = uSnap.data()?.ahugavertTek || {};
    }
    await sotaAhugavertGogn();
    birtaAhugavert();
  } catch (villa) {
    console.error(villa);
    ahugavertListi.innerHTML = "<p>Tókst ekki að sækja efnið. Reyndu aftur síðar.</p>";
  }
}

// "Efnið sem ég tek" á Heim: það sem nemandinn hefur merkt "Tek þetta", með
// flýtileið á hlekkinn og möguleika á að taka það af.
async function birtaMittEfni(tek) {
  ahugavertTek = tek;
  try {
    await sotaAhugavertGogn();
  } catch (villa) {
    console.error(villa);
    mittEfniSvaedi.hidden = true;
    return;
  }
  const valin = ahugavertGogn.filter((g) => ahugavertTek[g.id]);
  mittEfniListi.innerHTML = "";
  // Hlutinn sést aðeins ef nemandinn hefur valið eitthvað.
  mittEfniSvaedi.hidden = valin.length === 0;
  if (valin.length === 0) return;
  valin.forEach((g) => {
    const kort = document.createElement("div");
    kort.className = `mitt-efni-kort litur-${(AHUGAVERT_FLOKKAR[g.flokkur] || {}).litur || "graent"}`;
    const mynd = document.createElement(g.mynd ? "img" : "div");
    mynd.className = "mitt-efni-mynd";
    if (g.mynd) {
      mynd.src = g.mynd;
      mynd.alt = "";
      mynd.loading = "lazy";
    } else {
      mynd.textContent = g.takn || "🔗";
    }
    const texti = document.createElement("div");
    texti.className = "mitt-efni-texti";
    const tengill = document.createElement("a");
    tengill.className = "ahugavert-nafn";
    tengill.href = g.slod;
    tengill.target = "_blank";
    tengill.rel = "noopener noreferrer";
    const titill = document.createElement("strong");
    titill.textContent = /^\d{4}$/.test(g.titill || "") ? `Gettu betur ${g.titill}` : g.titill;
    tengill.appendChild(titill);
    const undir = document.createElement("span");
    undir.className = "mitt-efni-undir";
    const logo = /spotify\.com/i.test(g.slod) ? AHUGAVERT_LOGO.spotify : /youtube\.com/i.test(g.slod) ? AHUGAVERT_LOGO.youtube : "";
    if (logo) {
      const l = document.createElement("span");
      l.className = "mitt-efni-logo";
      l.innerHTML = logo;
      undir.appendChild(l);
    }
    undir.append(g.flokkur || "");
    texti.append(tengill, undir);
    const takaAf = document.createElement("button");
    takaAf.type = "button";
    takaAf.className = "mitt-efni-takaaf";
    takaAf.title = "Taka af listanum";
    takaAf.setAttribute("aria-label", `Taka ${g.titill} af listanum`);
    takaAf.textContent = "✕";
    takaAf.addEventListener("click", async () => {
      delete ahugavertTek[g.id];
      kort.remove();
      if (mittEfniListi.children.length === 0) birtaMittEfni(ahugavertTek);
      try {
        await updateDoc(doc(db, "users", notandi.uid), { [`ahugavertTek.${g.id}`]: deleteField() });
      } catch (villa) {
        console.error(villa);
        ahugavertTek[g.id] = true;
        birtaMittEfni(ahugavertTek);
      }
    });
    kort.append(mynd, texti, takaAf);
    mittEfniListi.appendChild(kort);
  });
}
mittEfniAllirBtn.addEventListener("click", () => betaFaraI("ahugavert"));

// --- Bíólisti (beta): tveir flokkar mynda með lengd og IMDb einkunn ---
// Gögnin eru í data/biolisti.json (búin til með scripts/bua-til-biolista.py).
let biolistiGogn = null;
const BIOLISTI_ALLAR = "Allar myndirnar";
let biolistiFlokkur = BIOLISTI_ALLAR;
// Hvað nemandinn hefur séð og gefið stjörnur (users/{uid}.biolistiSed.{imdbID}.stjornur, 0-5 eða null).
let biolistiSed = {};
let notandaKyn;

// Kyn eftir fyrsta nafni (Hinrik og Sólon strákar, Hekla og Júlía stelpur) - sama og kynNemanda í admin.js.
function kynNemandaUrNafni(nafn) {
  const fyrsta = (nafn || "").trim().split(/\s+/)[0] || "";
  const n = fyrsta.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (["hinrik", "solon", "thorsteinn", "steini"].includes(n)) return "kk";
  if (["hekla", "julia"].includes(n)) return "kvk";
  return undefined;
}

function sedTexti() {
  return notandaKyn === "kk" ? "Búinn að sjá" : notandaKyn === "kvk" ? "Búin að sjá" : "Búin(n) að sjá";
}

// Talning á smellum (sést í stjórnborðinu): "Um" í Bíólista og hlekkir í Áhugavert efni.
// Geymt sem teljari á users/{uid}.<reitur>.<lykill>. Admin telst ekki með.
function skraSmell(reitur, lykill) {
  if (!notandi || erAdminNotandi || !lykill) return;
  updateDoc(doc(db, "users", notandi.uid), { [`${reitur}.${lykill}`]: increment(1) }).catch((villa) => console.error(villa));
}

async function vistaBiolistaSed(imdb, gildi) {
  try {
    await updateDoc(doc(db, "users", notandi.uid), { [`biolistiSed.${imdb}`]: gildi === null ? deleteField() : gildi });
  } catch (villa) {
    console.error(villa);
    alert("Tókst ekki að vista - reyndu aftur.");
  }
}

function byggjaSedHluta(m) {
  const kassi = document.createElement("div");
  kassi.className = "biolisti-sed";
  if (!m.imdb || !notandi) return kassi;

  const teikna = () => {
    kassi.innerHTML = "";
    const sed = biolistiSed[m.imdb];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "biolisti-sed-takki" + (sed ? " sed" : "");
    btn.setAttribute("aria-pressed", String(!!sed));
    btn.textContent = `${sed ? "✅" : "☐"} ${sedTexti()}`;
    btn.addEventListener("click", () => {
      if (biolistiSed[m.imdb]) {
        delete biolistiSed[m.imdb];
        vistaBiolistaSed(m.imdb, null);
      } else {
        biolistiSed[m.imdb] = { stjornur: null };
        vistaBiolistaSed(m.imdb, { stjornur: null });
      }
      teikna();
    });
    kassi.appendChild(btn);

    if (sed) {
      const stjornur = document.createElement("div");
      stjornur.className = "biolisti-stjornur";
      stjornur.setAttribute("role", "group");
      stjornur.setAttribute("aria-label", "Þín einkunn, 0 til 5 stjörnur");
      const nuna = typeof sed.stjornur === "number" ? sed.stjornur : null;
      const veldu = (n) => {
        biolistiSed[m.imdb] = { stjornur: n };
        vistaBiolistaSed(m.imdb, { stjornur: n });
        teikna();
      };
      const nullBtn = document.createElement("button");
      nullBtn.type = "button";
      nullBtn.className = "biolisti-stjarna-null" + (nuna === 0 ? " valin" : "");
      nullBtn.textContent = "0";
      nullBtn.title = "0 stjörnur";
      nullBtn.addEventListener("click", () => veldu(0));
      stjornur.appendChild(nullBtn);
      for (let i = 1; i <= 5; i++) {
        const st = document.createElement("button");
        st.type = "button";
        st.className = "biolisti-stjarna" + (nuna !== null && i <= nuna ? " full" : "");
        st.textContent = "★";
        st.title = `${i} ${i === 1 ? "stjarna" : "stjörnur"}`;
        st.setAttribute("aria-label", st.title);
        st.addEventListener("click", () => veldu(i));
        stjornur.appendChild(st);
      }
      const texti = document.createElement("span");
      texti.className = "biolisti-stjornur-texti";
      texti.textContent = nuna === null ? "Gefðu stjörnur" : `${nuna}/5`;
      stjornur.appendChild(texti);
      kassi.appendChild(stjornur);
    }
  };
  teikna();
  return kassi;
}

function formatLengd(minutur) {
  if (!minutur) return "";
  const klst = Math.floor(minutur / 60);
  const min = minutur % 60;
  return klst > 0 ? `${klst} klst ${min} mín` : `${min} mín`;
}

function birtaBiolista() {
  biolistiFlipar.innerHTML = "";
  // "Allar myndirnar": báðir flokkar saman. Sé mynd í báðum er sögufræga útgáfan (með "Um") notuð;
  // einkunn nemandans gildir samt í báðum því hún er geymd eftir IMDb-númeri.
  const sogu = biolistiGogn["Sögufrægustu"] || [];
  const soguIds = new Set(sogu.map((m) => m.imdb).filter(Boolean));
  const samsett = [...sogu, ...(biolistiGogn["Byggt á sönnum atburðum"] || []).filter((m) => !m.imdb || !soguIds.has(m.imdb))];
  const flokkar = { [BIOLISTI_ALLAR]: samsett, ...biolistiGogn };
  Object.entries(flokkar).forEach(([nafn, myndir]) => {
    const flipi = document.createElement("button");
    flipi.type = "button";
    flipi.setAttribute("role", "tab");
    flipi.className = "biolisti-flipi" + (nafn === biolistiFlokkur ? " virkur" : "");
    flipi.innerHTML = `<span></span><b>${myndir.length}</b>`;
    flipi.querySelector("span").textContent = nafn;
    flipi.addEventListener("click", () => {
      biolistiFlokkur = nafn;
      birtaBiolista();
    });
    biolistiFlipar.appendChild(flipi);
  });

  const iFlokki = flokkar[biolistiFlokkur] || [];

  // Síur: hnappur fyrir hverja tegund sem er til í flokknum (með fjölda).
  const talning = new Map();
  iFlokki.forEach((m) => (m.tegundir || []).forEach((t) => talning.set(t, (talning.get(t) || 0) + 1)));
  biolistiSiur.innerHTML = "";
  [...talning.entries()]
    .filter(([t]) => BIOLISTI_TEGUNDIR[t])
    .sort((a, b) => b[1] - a[1])
    .forEach(([t, fjoldi]) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "biolisti-sia" + (biolistiValdarTegundir.has(t) ? " valin" : "");
      btn.setAttribute("aria-pressed", String(biolistiValdarTegundir.has(t)));
      btn.innerHTML = "<span></span><b></b>";
      btn.querySelector("span").textContent = BIOLISTI_TEGUNDIR[t];
      btn.querySelector("b").textContent = fjoldi;
      btn.addEventListener("click", () => {
        if (biolistiValdarTegundir.has(t)) biolistiValdarTegundir.delete(t);
        else biolistiValdarTegundir.add(t);
        birtaBiolista();
      });
      biolistiSiur.appendChild(btn);
    });
  if (biolistiValdarTegundir.size > 0) {
    const hreinsa = document.createElement("button");
    hreinsa.type = "button";
    hreinsa.className = "biolisti-sia hreinsa";
    hreinsa.textContent = "✕ Hreinsa";
    hreinsa.addEventListener("click", () => {
      biolistiValdarTegundir.clear();
      birtaBiolista();
    });
    biolistiSiur.appendChild(hreinsa);
  }

  uppfaeraSiuTakka();
  const siadar = biolistiValdarTegundir.size
    ? iFlokki.filter((m) => (m.tegundir || []).some((t) => biolistiValdarTegundir.has(t)))
    : iFlokki;
  const radad = [...siadar].sort(BIOLISTI_RODUN[biolistiRodun].radar);
  biolistiListi.innerHTML = radad.length === 0 ? "<p>Engar myndir í þessum flokki passa við valdar tegundir.</p>" : "";
  radad.forEach((m) => {
    const kort = document.createElement("div");
    kort.className = "biolisti-kort";

    // Plakat (ef það er til) - annars IMDb-gula reitinn sjálfan.
    const plagat = document.createElement(m.plagat ? "img" : "div");
    plagat.className = "biolisti-plagat";
    if (m.plagat) {
      plagat.src = m.plagat;
      plagat.alt = `Plakat: ${m.titill}`;
      plagat.loading = "lazy";
    } else {
      plagat.textContent = "🎬";
    }

    const texti = document.createElement("div");
    texti.className = "biolisti-texti";
    const titill = document.createElement("a");
    titill.className = "ahugavert-nafn biolisti-titill";
    titill.target = "_blank";
    titill.rel = "noopener noreferrer";
    titill.href = m.imdb ? `https://www.imdb.com/title/${m.imdb}/` : `https://www.imdb.com/find/?q=${encodeURIComponent(m.titill)}`;
    const nafn = document.createElement("strong");
    nafn.textContent = m.titill;
    titill.appendChild(nafn);
    const undir = document.createElement("span");
    undir.className = "biolisti-undir";
    undir.textContent = [m.islenskt, m.ar].filter(Boolean).join(" · ");

    const merki = document.createElement("div");
    merki.className = "biolisti-merki";
    const einkunn = document.createElement("span");
    einkunn.className = "biolisti-einkunn";
    einkunn.title = m.atkvaedi ? `${m.atkvaedi.toLocaleString("is-IS")} atkvæði á IMDb` : "IMDb";
    einkunn.innerHTML = "<small>IMDb</small><b></b>";
    einkunn.querySelector("b").textContent = m.einkunn ? `★ ${m.einkunn.toFixed(1).replace(".", ",")}` : "-";
    const lengd = document.createElement("span");
    lengd.className = "biolisti-lengd";
    lengd.textContent = `⏱ ${formatLengd(m.minutur) || "-"}`;
    merki.append(einkunn, lengd);

    const lysing = document.createElement("span");
    lysing.className = "biolisti-lysing";
    lysing.textContent = m.lysing || "";
    const folk = document.createElement("span");
    folk.className = "biolisti-folk";
    folk.textContent = m.folk || "";
    // "Búinn að sjá" og "Um" eru í sömu línu (stjörnugjöfin fer í línuna fyrir neðan ef hún passar ekki).
    const adgerdir = document.createElement("div");
    adgerdir.className = "biolisti-adgerdir";
    adgerdir.appendChild(byggjaSedHluta(m));
    texti.append(titill, undir, merki, lysing, folk, adgerdir);

    // "Um": allur textinn úr glærunum um myndina (aðeins sögufrægustu).
    if (m.um) {
      const umBtn = document.createElement("button");
      umBtn.type = "button";
      umBtn.className = "biolisti-um-takki";
      umBtn.textContent = "Um";
      umBtn.setAttribute("aria-expanded", "false");
      const umTexti = document.createElement("div");
      umTexti.className = "biolisti-um";
      umTexti.hidden = true;
      m.um.split("\n\n").forEach((mgr) => {
        const pEl = document.createElement("p");
        pEl.textContent = mgr;
        umTexti.appendChild(pEl);
      });
      umBtn.addEventListener("click", () => {
        const opid = umTexti.hidden;
        umTexti.hidden = !opid;
        umBtn.setAttribute("aria-expanded", String(opid));
        umBtn.textContent = opid ? "Loka" : "Um";
        if (opid) skraSmell("biolistiUm", m.imdb);
        kort.classList.toggle("opid", opid);
      });
      adgerdir.appendChild(umBtn);
      kort.append(plagat, texti, umTexti);
    } else {
      kort.append(plagat, texti);
    }
    biolistiListi.appendChild(kort);
  });
}

async function hladaBiolista() {
  if (biolistiGogn) return birtaBiolista();
  biolistiListi.innerHTML = skeletonKort(4);
  try {
    const svar = await fetch("data/biolisti.json", { cache: "no-cache" });
    if (!svar.ok) throw new Error(svar.status);
    biolistiGogn = await svar.json();
    birtaBiolista();
  } catch (villa) {
    console.error(villa);
    biolistiListi.innerHTML = "<p>Tókst ekki að sækja bíólistann. Reyndu aftur síðar.</p>";
  }
}
// "Raða eftir" í sama stíl og á ntc.is: reitur með ramma, merkið á rammanum og listi sem opnast undir.
const BIOLISTI_RODUN = {
  "ar-elst": { texti: "Ár - elst fyrst", radar: (a, b) => a.ar - b.ar },
  "ar-nyjast": { texti: "Ár - nýjast fyrst", radar: (a, b) => b.ar - a.ar },
  "einkunn-haest": { texti: "Einkunn - hæst fyrst", radar: (a, b) => (b.einkunn || 0) - (a.einkunn || 0) },
  "einkunn-laegst": { texti: "Einkunn - lægst fyrst", radar: (a, b) => (a.einkunn || 99) - (b.einkunn || 99) },
  "lengd-lengst": { texti: "Lengd - lengst fyrst", radar: (a, b) => (b.minutur || 0) - (a.minutur || 0) },
  "lengd-styst": { texti: "Lengd - styst fyrst", radar: (a, b) => (a.minutur || 9999) - (b.minutur || 9999) },
  nafn: { texti: "Nafn - a til ö", radar: (a, b) => a.titill.localeCompare(b.titill, "is") }
};
let biolistiRodun = "ar-elst";

// Tegundir (IMDb genres) á íslensku - síur í Bíólista. Margar tegundir saman sýna myndir sem passa við einhverja þeirra.
const BIOLISTI_TEGUNDIR = {
  Animation: "Teiknimyndir",
  Action: "Hasarmyndir",
  Thriller: "Spennumyndir",
  Comedy: "Gamanmyndir",
  Drama: "Drama",
  Romance: "Rómantík",
  Horror: "Hrollvekjur",
  "Sci-Fi": "Vísindaskáldskapur",
  Fantasy: "Fantasía",
  Adventure: "Ævintýramyndir",
  Crime: "Glæpamyndir",
  Mystery: "Ráðgátur",
  War: "Stríðsmyndir",
  History: "Sögulegar",
  Biography: "Ævisögur",
  Western: "Vestrar",
  Music: "Tónlist",
  Musical: "Söngleikir",
  Family: "Fjölskyldumyndir",
  Sport: "Íþróttir",
  Documentary: "Heimildarmyndir",
  "Film-Noir": "Film noir"
};
const biolistiValdarTegundir = new Set();
let biolistiSiurOpnar = false; // síurnar eru faldar í upphafi - "Síur" hnappurinn opnar þær

function uppfaeraSiuTakka() {
  biolistiSiur.hidden = !biolistiSiurOpnar;
  biolistiSiurTakki.setAttribute("aria-expanded", String(biolistiSiurOpnar));
  biolistiSiurTakki.classList.toggle("opid", biolistiSiurOpnar);
  biolistiSiurFjoldi.hidden = biolistiValdarTegundir.size === 0;
  biolistiSiurFjoldi.textContent = biolistiValdarTegundir.size;
}
biolistiSiurTakki.addEventListener("click", () => {
  biolistiSiurOpnar = !biolistiSiurOpnar;
  uppfaeraSiuTakka();
});

function lokaRodunarLista() {
  biolistiRodaListi.hidden = true;
  biolistiRodaHnappur.setAttribute("aria-expanded", "false");
}

function byggjaRodunarLista() {
  biolistiRodaGildi.textContent = BIOLISTI_RODUN[biolistiRodun].texti;
  biolistiRodaListi.innerHTML = "";
  Object.entries(BIOLISTI_RODUN).forEach(([lykill, val]) => {
    const li = document.createElement("li");
    li.setAttribute("role", "option");
    li.tabIndex = -1;
    li.textContent = val.texti;
    if (lykill === biolistiRodun) {
      li.classList.add("valin");
      li.setAttribute("aria-selected", "true");
    }
    li.addEventListener("click", () => {
      biolistiRodun = lykill;
      lokaRodunarLista();
      byggjaRodunarLista();
      if (biolistiGogn) birtaBiolista();
    });
    biolistiRodaListi.appendChild(li);
  });
}
biolistiRodaHnappur.addEventListener("click", (e) => {
  e.stopPropagation();
  const opna = biolistiRodaListi.hidden;
  biolistiRodaListi.hidden = !opna;
  biolistiRodaHnappur.setAttribute("aria-expanded", String(opna));
});
document.addEventListener("click", lokaRodunarLista);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") lokaRodunarLista();
});
byggjaRodunarLista();

function synaSvaedi(svaedi) {
  if (notepadOvistad) vistaNotepad();
  if (svaedi !== "glaerur") ljukaGlaeruSkraningu();
  minStadaSvaedi.hidden = svaedi !== "minstada";
  glosurSvaedi.hidden = svaedi !== "glosur";
  ahugavertSvaedi.hidden = svaedi !== "ahugavert";
  glaerusafnSvaedi.hidden = svaedi !== "glaerusafn";
  biolistiSvaedi.hidden = svaedi !== "biolisti";
  konnunSvaedi.hidden = svaedi !== "konnun";
  if (betaVirkt) uppfaeraBetaNav(svaedi);
  hverErSvaedi.hidden = svaedi !== "hverEr";
  verkefnaSvaedi.hidden = svaedi !== "verkefni";
  glaeruSvaedi.hidden = svaedi !== "glaerur";
  spurningaSvaedi.hidden = svaedi !== "spurningar";
  if (svaedi === "spurningar") {
    // Skrollar beint á sjálfan spurningalistann (ekki bara efst á síðu) svo
    // "Byrja"/"Fara beint í spurningar" lendi á spurningunum sjálfum, í stað
    // fyrirsagnar/takka fyrir ofan þær.
    spurningaListi.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    // Án þessa getur t.d. "Fara beint í spurningar" virst ekkert gera, ef
    // notandinn var skrollaður niður þegar hann smellti.
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

tilbakaFraGlaerum.addEventListener("click", () => {
  if (glaerusafnOpid) {
    synaSvaedi("glaerusafn");
    hladaGlaerusafni();
  } else synaSvaedi("verkefni");
});
tilbakaFraSpurningum.addEventListener("click", () => {
  if (valdHverErFlokkur) {
    synaSvaedi("hverEr");
    hladaHverEr();
  } else {
    synaSvaedi("verkefni");
  }
});
tilbakaFraHverEr.addEventListener("click", () => synaSvaedi("verkefni"));
hverErBtn.addEventListener("click", () => {
  synaSvaedi("hverEr");
  hladaHverEr();
});
tilbakaFraMinniStodu.addEventListener("click", () => synaSvaedi("verkefni"));
tilbakaFraGlosum.addEventListener("click", () => synaSvaedi("verkefni"));

// "Hver er" flipinn: spurningarnar (með mynd) eru í verkefninu "Hver er" sem er
// falið fyrir nemendum á verkefnalistanum (active: false) - hér eru þær
// flokkaðar eftir spurningatexta og spilaðar flokk fyrir flokk.
// Aðeins kennileiti og listaverk eru birt í flipanum núna - hinir flokkarnir
// (fólk) eru til í gögnunum og birtast aftur ef "falid" er tekið af.
const HVER_ER_FLOKKAR = [
  { titill: "Rithöfundar", takn: "📚", textar: ["Hver er þessi rithöfundur?"], falid: true },
  { titill: "Íslenskir leikarar", takn: "🎭", textar: ["Hver er þessi íslenski leikari?"], falid: true },
  { titill: "Tennisleikarar", takn: "🎾", textar: ["Hver er þessi tennisleikari?"], falid: true },
  { titill: "Kylfingar", takn: "⛳", textar: ["Hver er þessi kylfingur?"], falid: true },
  { titill: "Knattspyrna", takn: "⚽", textar: ["Hver er þessi knattspyrnumaður?", "Hver er þessi knattspyrnukona?"], falid: true },
  { titill: "Formúla 1", takn: "🏎️", textar: ["Hver er þessi ökuþór?"], falid: true },
  { titill: "Kennileiti", takn: "🗺️", textar: ["Hvaða kennileiti er þetta?"], adminEingongu: true },
  { titill: "Listaverk", takn: "🖼️", textar: ["Hver gerði þetta listaverk?"] }
];
// "Í hvaða landi er þetta kennileiti?" er ekki lengur spilað í flipanum en
// myndin á samt að sjást strax ef spurningin kemur fyrir annars staðar.
const HVER_ER_TEXTAR = new Set([
  ...HVER_ER_FLOKKAR.flatMap((f) => f.textar),
  "Í hvaða landi er þetta kennileiti?",
  "Hvað heitir þetta listaverk?"
]);

// Kennileitin eru enn í yfirferð hjá admin - sést aðeins þar (ekki í
// "Sjá eins og nemandi"). Merkið "þarf nýja mynd" gildir aðeins til miðnættis
// (UTC = íslenskur tími), sjá erNyMyndMerkt.
function erKennileitaYfirferd() {
  const erForskodun = new URLSearchParams(window.location.search).get("forskodun") === "1";
  return erAdminNotandi && !erForskodun;
}

function upphafDagsMs() {
  const nu = new Date();
  return Date.UTC(nu.getUTCFullYear(), nu.getUTCMonth(), nu.getUTCDate());
}

function erNyMyndMerkt(spurning) {
  const t = spurning?.nyMyndMerktAt;
  const ms = typeof t?.toMillis === "function" ? t.toMillis() : typeof t === "number" ? t : 0;
  return !!spurning?.nyMyndMerkt && ms >= upphafDagsMs();
}

function erHverErSpurning(spurning) {
  return !!spurning?.image && HVER_ER_TEXTAR.has(spurning.text);
}

let hverErVerkefniIdCache = null;
async function saekjaHverErVerkefniId() {
  if (hverErVerkefniIdCache) return hverErVerkefniIdCache;
  const snap = await getDocs(query(collection(db, "verkefni"), where("title", "==", "Hver er")));
  hverErVerkefniIdCache = snap.empty ? null : snap.docs[0].id;
  return hverErVerkefniIdCache;
}

async function hladaHverEr() {
  hverErFlokkar.innerHTML = skeletonKort(4, 1);
  const verkefniId = await saekjaHverErVerkefniId();
  if (!verkefniId) {
    hverErFlokkar.innerHTML = "<p>Hver er er ekki tilbúið ennþá.</p>";
    return;
  }
  const [spurningarSnap, svaradIds] = await Promise.all([
    erAdminNotandi
      ? samstillaSpurningasafn().then((c) => spurningaSnap(c, (g) => g.verkefniId === verkefniId && g.active === true))
      : getDocs(query(collection(db, "questions"), where("verkefniId", "==", verkefniId), where("active", "==", true))),
    notandi
      ? getDocs(collection(db, "users", notandi.uid, "attempts")).then((s) => new Set(s.docs.map((d) => d.id)))
      : Promise.resolve(new Set())
  ]);

  hverErFlokkar.innerHTML = "";
  HVER_ER_FLOKKAR.filter((f) => !f.falid && (!f.adminEingongu || erKennileitaYfirferd())).forEach((flokkur) => {
    const ids = spurningarSnap.docs.filter((d) => flokkur.textar.includes(d.data().text)).map((d) => d.id);
    if (ids.length === 0) return;

    const kort = document.createElement("button");
    kort.type = "button";
    kort.className = "hver-er-flokkur";

    const takn = document.createElement("span");
    takn.className = "hver-er-takn";
    takn.textContent = flokkur.takn;
    const titill = document.createElement("h3");
    titill.textContent = flokkur.titill;
    const lysing = document.createElement("p");
    lysing.className = "verkefni-lysing";
    lysing.textContent = `${ids.length} myndir`;
    kort.append(takn, titill, lysing);
    if (notandi) kort.appendChild(byggjaFramvindukort(ids, svaradIds));

    kort.addEventListener("click", () => opnaHverErFlokk(flokkur, verkefniId));
    hverErFlokkar.appendChild(kort);
  });
}

// Fjarlægir merki sem runnu út á miðnætti (gildið er hvort eð er hunsað í
// erNyMyndMerkt - þetta heldur bara gagnagrunninum hreinum).
async function hreinsaUtrunninMerki(skjol) {
  const utrunnin = skjol.filter((d) => d.data().nyMyndMerkt && !erNyMyndMerkt(d.data()));
  for (let i = 0; i < utrunnin.length; i += 400) {
    const batch = writeBatch(db);
    utrunnin.slice(i, i + 400).forEach((d) => batch.update(d.ref, { nyMyndMerkt: deleteField(), nyMyndMerktAt: deleteField() }));
    await batch.commit().catch((villa) => console.error(villa));
  }
}

// Yfirferðarhnappur á kennileitaspurningu: merkir hvort kennileitið þarf nýja
// mynd. Sýnir líka rétta svarið svo hægt sé að meta myndina.
const virkStada = new Map(); // questionId -> virk? (til að halda stöðunni milli síðna)
const nyMyndStada = new Map(); // questionId -> merkt? (til að halda stöðunni milli síðna)
function byggjaKennileitaYfirferd(korti, questionId, spurning) {
  const stjorn = document.createElement("div");
  stjorn.className = "kennileiti-yfirferd";

  const svarTexti = document.createElement("span");
  svarTexti.className = "kennileiti-svar";
  svarTexti.textContent = "Svar: …";
  getDoc(doc(db, "answers", questionId))
    .then((snap) => {
      svarTexti.textContent = `Svar: ${(snap.data()?.correctAnswers || []).join(" / ") || "—"}`;
    })
    .catch(() => {
      svarTexti.textContent = "";
    });

  const merkiBtn = document.createElement("button");
  merkiBtn.type = "button";
  merkiBtn.className = "smabtn";
  const uppfaeraTakka = () => {
    const merkt = nyMyndStada.has(questionId) ? nyMyndStada.get(questionId) : erNyMyndMerkt(spurning);
    merkiBtn.textContent = merkt ? "🔄 Þarf nýja mynd" : "🔄 Merkja: ný mynd";
    merkiBtn.classList.toggle("merkt", merkt);
  };
  uppfaeraTakka();
  merkiBtn.addEventListener("click", async () => {
    const nyttGildi = !(nyMyndStada.has(questionId) ? nyMyndStada.get(questionId) : erNyMyndMerkt(spurning));
    merkiBtn.disabled = true;
    try {
      await updateDoc(
        doc(db, "questions", questionId),
        nyttGildi
          ? { nyMyndMerkt: true, nyMyndMerktAt: serverTimestamp() }
          : { nyMyndMerkt: deleteField(), nyMyndMerktAt: deleteField() }
      );
      nyMyndStada.set(questionId, nyttGildi);
      merkjaBreyttar([questionId]);
    } catch (villa) {
      console.error(villa);
      alert("Tókst ekki að vista merkið: " + villa.message);
    }
    merkiBtn.disabled = false;
    uppfaeraTakka();
  });

  // Slekkur/kveikir á spurningunni sjálfri (active) - t.d. ef kennileitið á ekki heima hér.
  const virkBtn = document.createElement("button");
  virkBtn.type = "button";
  virkBtn.className = "smabtn";
  const erVirk = () => (virkStada.has(questionId) ? virkStada.get(questionId) : spurning.active !== false);
  const uppfaeraVirkBtn = () => {
    virkBtn.textContent = erVirk() ? "⛔ Gera óvirkt" : "✅ Gera virkt";
    korti.classList.toggle("ovirkt-kort", !erVirk());
  };
  uppfaeraVirkBtn();
  virkBtn.addEventListener("click", async () => {
    const nyttGildi = !erVirk();
    virkBtn.disabled = true;
    try {
      await updateDoc(doc(db, "questions", questionId), { active: nyttGildi });
      virkStada.set(questionId, nyttGildi);
      merkjaBreyttar([questionId]); // aðrir vafrar admin sækja þessa spurningu aftur
    } catch (villa) {
      console.error(villa);
      alert("Tókst ekki að breyta stöðunni: " + villa.message);
    }
    virkBtn.disabled = false;
    uppfaeraVirkBtn();
  });

  const takkar = document.createElement("div");
  takkar.className = "kennileiti-takkar";
  takkar.append(merkiBtn, virkBtn);
  stjorn.append(svarTexti, takkar);
  korti.appendChild(stjorn);
}

function opnaHverErFlokk(flokkur, verkefniId) {
  stillaFormTengil(null);
  valdVerkefniId = verkefniId;
  valdVerkefniErHrada = false;
  valdHverErFlokkur = flokkur;
  spurningaBunkastaerd = 10;
  spurningaTitill.textContent = `Hver er? — ${flokkur.titill}`;
  synaSvaedi("spurningar");
  hladaSpurningum();
  hladaMinumStodum();
}

minStadaBtn.addEventListener("click", () => {
  synaSvaedi("minstada");
  hladaMinaStodu();
});

glosurBtn.addEventListener("click", () => {
  synaSvaedi("glosur");
  hladaGlosur();
});

// --- Könnun: stutt könnun fyrir liðið (svörin sér aðeins þjálfarinn í stjórnborðinu) ---
// konnun/{KONNUN_ID}/svor/{uid} = svörin; users/{uid}.konnunSvarad.{KONNUN_ID} = true þegar búið er að svara
// (svo borðinn á Heim hverfi án þess að lesa aukaskjal).
const KONNUN_ID = "nov2026";
const KONNUN_SPURNINGAR = [
  { id: "nafn", gerd: "texti", texti: "Nafn", skylda: true },
  {
    id: "vikudagar",
    gerd: "fjolval",
    texti: "Hvaða vikudagar henta þér til æfingar?",
    valkostir: ["Mánudagur", "Þriðjudagur", "Miðvikudagur", "Fimmtudagur", "Föstudagur", "Laugardagur", "Sunnudagur"],
    skylda: true
  },
  {
    id: "aefingar",
    gerd: "skali",
    texti: "Á skalanum 1-10, þar sem 1 er mjög leiðinlegt en 10 mjög skemmtilegt, hvernig finnst þér Gettu betur æfingarnar hafa verið hingað til?",
    skylda: true
  },
  {
    id: "thjalfariSkemmtilegur",
    gerd: "skali",
    texti: "Á skalanum 1-10, þar sem 1 er mjög leiðinlegt en 10 mjög skemmtilegt, hversu skemmtilegur finnst þér Gettu betur þjálfarinn?",
    skylda: true
  },
  {
    id: "thjalfariTiskuvit",
    gerd: "skali",
    texti: "Á skalanum 1-10, þar sem 1 er mjög lítið en 10 mjög mikið, hversu mikið tískuvit finnst þér Gettu betur þjálfarinn hafa?",
    skylda: true
  },
  {
    id: "orka",
    gerd: "skali",
    texti: "Á skalanum 1-10, þar sem 1 er mjög lítið en 10 mjög mikið, hversu mikla orku ertu með núna?",
    skylda: true
  },
  {
    id: "sebrahestar",
    gerd: "val",
    texti: "Hversu hlynnt/ur eða andvíg/ur ertu appelsínugulum sebrahestum?",
    valkostir: ["Mjög hlynnt/ur", "Frekar hlynnt/ur", "Hvorki né", "Frekar andvíg/ur", "Mjög andvíg/ur"],
    skylda: true
  },
  { id: "lokaord", gerd: "langtexti", texti: "Eitthvað sem þú vilt koma að að lokum í trúnaði?", skylda: false }
];

const konnunSvaedi = document.getElementById("konnunSvaedi");
const konnunForm = document.getElementById("konnunForm");
const konnunBordi = document.getElementById("konnunBordi");
let konnunSvarad = false;
let konnunNafn = "";
// Tímabundið: skráir hverjir opna könnunina (users/{uid}.konnunOpnad.{KONNUN_ID}) - aðeins í sólarhring.
const KONNUN_OPNUN_SKRAD_TIL = Date.parse("2026-11-14T17:12:00Z");
let konnunOpnunSkrad = false;

function skraKonnunOpnun() {
  if (!notandi || erAdminNotandi || konnunOpnunSkrad || Date.now() > KONNUN_OPNUN_SKRAD_TIL) return;
  konnunOpnunSkrad = true; // einu sinni á hverja síðuhleðslu
  const lykill = `konnunOpnad.${KONNUN_ID}`;
  updateDoc(doc(db, "users", notandi.uid), {
    [`${lykill}.sidast`]: serverTimestamp(),
    [`${lykill}.fjoldi`]: increment(1)
  }).catch((villa) => console.warn(villa));
}

function konnunRef() {
  return doc(db, "konnun", KONNUN_ID, "svor", notandi.uid);
}

// Könnuninni lokað 25. nóv kl. 16:20 (íslenskur tími = UTC): borðinn hverfur og ekki er hægt að opna hana.
// Svörin eru geymd áfram (konnun/{id}/svor) og sjást á stjórnborðinu.
const KONNUN_LOKAR = Date.parse("2026-11-25T16:20:00Z");
const konnunLokud = () => Date.now() >= KONNUN_LOKAR;
if (!konnunLokud()) {
  setTimeout(() => {
    konnunBordi.hidden = true;
    if (!konnunSvaedi.hidden) betaFaraI("heim");
  }, KONNUN_LOKAR - Date.now());
}

// Borðinn á Heim: sést þar til nemandinn hefur svarað (admin sér hann aðeins í "Sjá eins og nemandi").
function konnunUpphaf(gogn, user) {
  konnunSvarad = !!gogn?.konnunSvarad?.[KONNUN_ID];
  konnunNafn = gogn?.nafn || "";
  konnunBordi.innerHTML = "";
  konnunBordi.hidden = !user || konnunSvarad || erKennileitaYfirferd() || konnunLokud();
  if (konnunBordi.hidden) return;
  const takki = document.createElement("button");
  takki.type = "button";
  takki.className = "konnun-bordi";
  takki.innerHTML = "<strong>📋 Könnun</strong><span>Svaraðu stuttri könnun - tekur um eina mínútu →</span>";
  takki.addEventListener("click", () => {
    synaSvaedi("konnun");
    hladaKonnun();
  });
  konnunBordi.appendChild(takki);
}

function byggjaKonnunarForm(fyrriSvor) {
  konnunForm.innerHTML = "";
  const inngangur = document.createElement("p");
  inngangur.className = "heimild-tilvitnun";
  inngangur.textContent = "Aðeins þjálfarinn sér svörin.";
  konnunForm.appendChild(inngangur);

  KONNUN_SPURNINGAR.forEach((sp, nr) => {
    const hopur = document.createElement("fieldset");
    hopur.className = "konnun-spurning";
    hopur.dataset.id = sp.id;
    const titill = document.createElement("legend");
    titill.textContent = `${nr + 1}. ${sp.texti}${sp.skylda ? "" : " (valfrjálst)"}`;
    hopur.appendChild(titill);
    const fyrra = fyrriSvor?.[sp.id];

    if (sp.gerd === "texti") {
      const inn = document.createElement("input");
      inn.type = "text";
      inn.name = sp.id;
      inn.maxLength = 80;
      inn.value = fyrra ?? konnunNafn;
      inn.setAttribute("aria-label", sp.texti);
      hopur.appendChild(inn);
    } else if (sp.gerd === "langtexti") {
      const inn = document.createElement("textarea");
      inn.name = sp.id;
      inn.rows = 4;
      inn.maxLength = 2000;
      inn.value = fyrra ?? "";
      inn.setAttribute("aria-label", sp.texti);
      hopur.appendChild(inn);
    } else {
      const valkostir = sp.gerd === "skali" ? Array.from({ length: 10 }, (_, i) => String(i + 1)) : sp.valkostir;
      const rod = document.createElement("div");
      rod.className = "konnun-valkostir" + (sp.gerd === "skali" ? " konnun-skali" : "");
      valkostir.forEach((v) => {
        const merki = document.createElement("label");
        merki.className = "konnun-valkostur";
        const inn = document.createElement("input");
        inn.type = sp.gerd === "fjolval" ? "checkbox" : "radio";
        inn.name = sp.id;
        inn.value = v;
        inn.checked = sp.gerd === "fjolval" ? (fyrra || []).includes(v) : String(fyrra ?? "") === v;
        const texti = document.createElement("span");
        texti.textContent = v;
        merki.append(inn, texti);
        rod.appendChild(merki);
      });
      hopur.appendChild(rod);
    }
    const villa = document.createElement("p");
    villa.className = "konnun-villa";
    villa.hidden = true;
    villa.textContent = "Þessari spurningu þarf að svara.";
    hopur.appendChild(villa);
    konnunForm.appendChild(hopur);
  });

  const senda = document.createElement("button");
  senda.type = "submit";
  senda.className = "aðal-hnappur";
  senda.textContent = fyrriSvor ? "Uppfæra svör" : "Senda svör";
  const stada = document.createElement("p");
  stada.className = "heimild-tilvitnun";
  stada.id = "konnunStada";
  konnunForm.append(senda, stada);
}

async function hladaKonnun() {
  skraKonnunOpnun();
  if (!notandi) {
    konnunForm.innerHTML = "<p>Skráðu þig inn til að svara könnuninni.</p>";
    return;
  }
  konnunForm.innerHTML = skeletonKort(3, 1);
  let fyrri = null;
  // Aðeins lesið ef nemandinn hefur þegar svarað (þá getur hann breytt svörunum).
  if (konnunSvarad) {
    try {
      const snap = await getDoc(konnunRef());
      if (snap.exists()) fyrri = snap.data();
    } catch (villa) {
      console.error(villa);
    }
  }
  byggjaKonnunarForm(fyrri);
}

function lesaKonnunarSvor() {
  const svor = {};
  let fyrstaVilla = null;
  KONNUN_SPURNINGAR.forEach((sp) => {
    const hopur = konnunForm.querySelector(`fieldset[data-id="${sp.id}"]`);
    let gildi;
    if (sp.gerd === "texti" || sp.gerd === "langtexti") gildi = hopur.querySelector("input, textarea").value.trim();
    else if (sp.gerd === "fjolval") gildi = [...hopur.querySelectorAll("input:checked")].map((i) => i.value);
    else {
      const valid = hopur.querySelector("input:checked");
      gildi = valid ? (sp.gerd === "skali" ? Number(valid.value) : valid.value) : null;
    }
    const tomt = gildi === null || gildi === "" || (Array.isArray(gildi) && gildi.length === 0);
    const villa = sp.skylda && tomt;
    hopur.querySelector(".konnun-villa").hidden = !villa;
    hopur.classList.toggle("vantar", villa);
    if (villa && !fyrstaVilla) fyrstaVilla = hopur;
    svor[sp.id] = tomt ? (sp.gerd === "fjolval" ? [] : sp.gerd === "skali" ? null : "") : gildi;
  });
  return { svor, fyrstaVilla };
}

konnunForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!notandi) return;
  const { svor, fyrstaVilla } = lesaKonnunarSvor();
  const stada = document.getElementById("konnunStada");
  if (fyrstaVilla) {
    stada.textContent = "Það vantar svar við einni eða fleiri spurningum.";
    fyrstaVilla.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  const senda = konnunForm.querySelector('button[type="submit"]');
  senda.disabled = true;
  stada.textContent = "Sendi…";
  try {
    await setDoc(konnunRef(), { ...svor, updatedAt: serverTimestamp() });
    await updateDoc(doc(db, "users", notandi.uid), { [`konnunSvarad.${KONNUN_ID}`]: true });
    konnunSvarad = true;
    konnunBordi.hidden = true;
    konnunForm.innerHTML = "";
    const takk = document.createElement("div");
    takk.className = "spjald-lok";
    takk.innerHTML = "<h3>Takk fyrir! 🎉</h3><p>Svörin þín eru komin til þjálfarans.</p>";
    const heim = document.createElement("button");
    heim.type = "button";
    heim.className = "aðal-hnappur";
    heim.textContent = "Aftur á Heim";
    heim.addEventListener("click", () => betaFaraI("heim"));
    takk.appendChild(heim);
    konnunForm.appendChild(takk);
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (villa) {
    console.error(villa);
    stada.textContent = "Tókst ekki að senda - reyndu aftur.";
    senda.disabled = false;
  }
});

// --- Glósur: einn stór notepad (users/{uid}/glosur/notepad) sem vistast sjálfkrafa ---
// Fyrsta skipti sem notepadinn er opnaður eru eldri glósur (við verkefni og spurningar) fluttar inn í hann.
const NOTEPAD_ID = "notepad";
let notepadGildi = null; // síðasta hlaðna/vistaða gildi (null = ekki hlaðið)
let notepadSaekir = null;
let notepadTimi = null;
let notepadOvistad = false;

// Öryggisafrit í tækinu: ef netið dettur út eða síðunni er lokað áður en vistun klárast tapast ekkert -
// ovistað afritið er sótt aftur næst og vistað þegar netið er komið.
const notepadDrog = () => `gb_notepad_drog_${notandi?.uid}`;
function geymaDrog(texti) {
  try {
    localStorage.setItem(notepadDrog(), JSON.stringify({ texti, ovistad: true }));
  } catch (villa) {
    console.warn(villa);
  }
}
function hreinsaDrog() {
  try {
    localStorage.removeItem(notepadDrog());
  } catch (villa) {
    console.warn(villa);
  }
}
function lesaDrog() {
  try {
    const d = JSON.parse(localStorage.getItem(notepadDrog()) || "null");
    return d && d.ovistad && typeof d.texti === "string" ? d.texti : null;
  } catch (villa) {
    return null;
  }
}

// Leitarreiturinn birtist aðeins þegar glósurnar eru orðnar nógu langar til að leit borgi sig.
const NOTEPAD_LEIT_MIN_ORD = 200;

function notepadOrdaTalning() {
  const t = notepadTexti.value.trim();
  return t ? t.split(/\s+/).length : 0;
}

function uppfaeraLeitarsynileika() {
  const synilegt = notepadOrdaTalning() >= NOTEPAD_LEIT_MIN_ORD;
  notepadLeit.parentElement.hidden = !synilegt;
  if (!synilegt) {
    notepadLeit.value = "";
    notepadLeitStada.textContent = "";
  }
}

function notepadStadaTexti(texti) {
  notepadStada.textContent = `${texti} · ${notepadOrdaTalning()} orð`;
  uppfaeraLeitarsynileika();
}

function notepadRef() {
  return doc(db, "users", notandi.uid, "glosur", NOTEPAD_ID);
}

function saekjaNotepad() {
  if (notepadGildi !== null) return Promise.resolve(notepadGildi);
  if (!notepadSaekir) {
    notepadSaekir = (async () => {
      const snap = await getDoc(notepadRef());
      if (snap.exists()) return snap.data().texti || "";
      const [g, sg] = await Promise.all([
        getDocs(collection(db, "users", notandi.uid, "glosur")),
        getDocs(collection(db, "users", notandi.uid, "spurningaGlosur"))
      ]);
      const hlutar = [];
      g.docs
        .filter((d) => d.id !== NOTEPAD_ID && (d.data().texti || "").trim())
        .sort((a, b) => (a.data().verkefniTitill || "").localeCompare(b.data().verkefniTitill || "", "is"))
        .forEach((d) => hlutar.push(`📁 ${d.data().verkefniTitill || "Verkefni"}\n${d.data().texti.trim()}`));
      sg.docs
        .filter((d) => (d.data().texti || "").trim())
        .forEach((d) => hlutar.push(`❓ ${d.data().spurning || "Spurning"}\n${d.data().texti.trim()}`));
      const texti = hlutar.join("\n\n").slice(0, 49000);
      if (texti) await setDoc(notepadRef(), { texti, verkefniTitill: "Glósublokk", updatedAt: serverTimestamp() });
      return texti;
    })()
      .then((t) => (notepadGildi = t))
      .finally(() => (notepadSaekir = null));
  }
  return notepadSaekir;
}

async function vistaNotepad() {
  clearTimeout(notepadTimi);
  if (!notandi || !notepadOvistad) return;
  const texti = notepadTexti.value;
  if (navigator.onLine === false) {
    notepadStadaTexti("Ónettengt - vistað í tækinu, vistast þegar netið kemur aftur");
    return;
  }
  notepadOvistad = false;
  notepadStadaTexti("Vista…");
  try {
    await setDoc(notepadRef(), { texti, verkefniTitill: "Glósublokk", updatedAt: serverTimestamp() });
    notepadGildi = texti;
    if (!notepadOvistad) {
      hreinsaDrog();
      notepadStadaTexti("Vistað ✓ (aðeins þú sérð þetta)");
    }
  } catch (villa) {
    console.error(villa);
    notepadOvistad = true;
    notepadStadaTexti("Tókst ekki að vista - reynir aftur");
    notepadTimi = setTimeout(vistaNotepad, 5000);
  }
}

notepadTexti.addEventListener("input", () => {
  notepadOvistad = true;
  geymaDrog(notepadTexti.value);
  notepadStadaTexti("Breytt");
  clearTimeout(notepadTimi);
  notepadTimi = setTimeout(vistaNotepad, 1200);
});
window.addEventListener("online", () => vistaNotepad());
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") vistaNotepad();
});
window.addEventListener("pagehide", () => vistaNotepad());

// Leit: finnur næsta stað (hástafa- og broddstafaóháð) og velur textann; byrjar aftur efst í lokin.
let notepadLeitPos = 0;
let notepadLeitOrd = "";
function einfalda(s) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}
function leitaIGlosum() {
  const q = einfalda(notepadLeit.value.trim());
  if (!q) {
    notepadLeitStada.textContent = "";
    return;
  }
  const heild = einfalda(notepadTexti.value);
  if (q !== notepadLeitOrd) {
    notepadLeitOrd = q;
    notepadLeitPos = 0;
  }
  const samtals = heild.split(q).length - 1;
  if (!samtals) {
    notepadLeitStada.textContent = "Ekkert fannst";
    return;
  }
  let i = heild.indexOf(q, notepadLeitPos);
  if (i === -1) i = heild.indexOf(q, 0);
  notepadLeitPos = i + q.length;
  const nr = heild.slice(0, i).split(q).length;
  notepadLeitStada.textContent = `${nr} af ${samtals}`;
  notepadTexti.focus({ preventScroll: true });
  notepadTexti.setSelectionRange(i, i + q.length);
  // Skrunar textareitinn að valda textanum.
  const linur = notepadTexti.value.slice(0, i).split("\n").length;
  notepadTexti.scrollTop = Math.max(0, (linur - 3) * 26);
}
notepadLeitBtn.addEventListener("click", leitaIGlosum);
notepadLeit.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    leitaIGlosum();
  }
});
notepadLeit.addEventListener("input", () => {
  notepadLeitOrd = "";
  notepadLeitStada.textContent = "";
});

async function hladaGlosur() {
  if (!notandi) return;
  if (!spjaldSvaedi.hidden) lokaNamsstokkum();
  notepadTexti.disabled = true;
  notepadStada.textContent = "Sæki glósur…";
  try {
    if (!notepadOvistad) {
      const drog = lesaDrog();
      if (drog !== null) {
        // Ovistað afrit úr tækinu (t.d. netið datt út) - notum það og vistum.
        notepadTexti.value = drog;
        uppfaeraLeitarsynileika();
        notepadOvistad = true;
        notepadTexti.disabled = false;
        vistaNotepad();
        return;
      }
      notepadTexti.value = await saekjaNotepad();
    }
    uppfaeraLeitarsynileika();
    notepadTexti.disabled = false;
    notepadStadaTexti("Aðeins þú sérð þetta. Vistast sjálfkrafa");
  } catch (villa) {
    console.error(villa);
    notepadStada.textContent = "Tókst ekki að sækja glósur - reyndu aftur.";
  }
}

// --- Námsstokkar: mín útgáfa af Quizlet ---
// users/{uid}/spjaldtafla/{stokkurId} = { nafn, spjold: [{ t: hugtak, d: skilgreining }], updatedAt }.
// Nemandinn býr til eigin stokka og spjöld, flytur inn/út (Quizlet-snið) og æfir: spjöld, læra, próf, para saman.
const SPJOLD_MAX = 500;
const $ = (id) => document.getElementById(id);
const spjaldBtn = $("spjaldBtn");
const spjaldSvaedi = $("spjaldSvaedi");
const stokkaYfirlit = $("stokkaYfirlit");
const stokkurRitill = $("stokkurRitill");
const stokkurNam = $("stokkurNam");
const stokkaListiEl = $("stokkaListi");
const stokkaStada = $("stokkaStada");
const spjaldListi = $("spjaldListi");
const spjaldTalning = $("spjaldTalning");
const spjaldVistunStada = $("spjaldVistunStada");
const stokkurNafn = $("stokkurNafn");
const quizletBtn = $("quizletBtn");
const quizletTengill = $("quizletTengill");
const quizletStada = $("quizletStada");
const notepadHluti = $("notepadHluti");
const namInnihald = $("namInnihald");
const namTitill = $("namTitill");
const innflutningsSvaedi = $("innflutningsSvaedi");
const innflutningsTexti = $("innflutningsTexti");
const innflutningsStada = $("innflutningsStada");

let stokkar = null; // Map id -> { id, nafn, spjold }
let stokkarSaekir = null;
let valinnStokkur = null;
const stokkarOvistadir = new Set();
let stokkaTimi = null;

const stokkaRef = (id) => doc(db, "users", notandi.uid, "spjaldtafla", id);

function saekjaStokka() {
  if (stokkar) return Promise.resolve(stokkar);
  if (!stokkarSaekir) {
    stokkarSaekir = getDocs(collection(db, "users", notandi.uid, "spjaldtafla"))
      .then((snap) => {
        stokkar = new Map(
          snap.docs.map((d) => [
            d.id,
            { id: d.id, nafn: d.data().nafn || "Spjöldin mín", spjold: (d.data().spjold || []).map((s) => ({ t: s.t || "", d: s.d || "" })) }
          ])
        );
        return stokkar;
      })
      .finally(() => (stokkarSaekir = null));
  }
  return stokkarSaekir;
}

async function vistaStokka() {
  clearTimeout(stokkaTimi);
  if (!notandi || !stokkar || stokkarOvistadir.size === 0) return;
  if (navigator.onLine === false) {
    spjaldVistunStada.textContent = "Ónettengt - vistast þegar netið kemur aftur.";
    return;
  }
  const ids = [...stokkarOvistadir];
  stokkarOvistadir.clear();
  spjaldVistunStada.textContent = "Vista…";
  try {
    for (const id of ids) {
      const s = stokkar.get(id);
      if (!s) continue;
      const spjold = s.spjold.filter((x) => x.t.trim() || x.d.trim()).slice(0, SPJOLD_MAX);
      await setDoc(stokkaRef(id), { nafn: (s.nafn || "Stokkur").slice(0, 80), spjold, updatedAt: serverTimestamp() });
    }
    if (stokkarOvistadir.size === 0) spjaldVistunStada.textContent = "Vistað ✓ (aðeins þú sérð þetta)";
  } catch (villa) {
    console.error(villa);
    ids.forEach((id) => stokkarOvistadir.add(id));
    spjaldVistunStada.textContent = "Tókst ekki að vista - reynir aftur";
    stokkaTimi = setTimeout(vistaStokka, 5000);
  }
}

function stokkurBreyttur() {
  if (!valinnStokkur) return;
  stokkarOvistadir.add(valinnStokkur.id);
  spjaldVistunStada.textContent = "Breytt";
  clearTimeout(stokkaTimi);
  stokkaTimi = setTimeout(vistaStokka, 1200);
  uppfaeraSpjaldTalningu();
}

window.addEventListener("online", () => vistaStokka());
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") vistaStokka();
});
window.addEventListener("pagehide", () => vistaStokka());

const fullSpjold = (s) => (s?.spjold || []).filter((x) => x.t.trim() && x.d.trim());

function uppfaeraSpjaldTalningu() {
  const n = fullSpjold(valinnStokkur).length;
  spjaldTalning.textContent = `${n} ${n === 1 ? "spjald" : "spjöld"}`;
  stokkurRitill.querySelectorAll("[data-nam]").forEach((b) => (b.disabled = n === 0));
  quizletBtn.disabled = n === 0;
}

function synaStokkaUndirsidu(hver) {
  stokkaYfirlit.hidden = hver !== "yfirlit";
  stokkurRitill.hidden = hver !== "ritill";
  stokkurNam.hidden = hver !== "nam";
}

function byggjaStokkaYfirlit() {
  synaStokkaUndirsidu("yfirlit");
  valinnStokkur = null;
  stokkaListiEl.innerHTML = "";
  const listi = [...stokkar.values()].sort((a, b) => a.nafn.localeCompare(b.nafn, "is"));
  if (!listi.length) {
    stokkaListiEl.innerHTML = '<p class="heimild-tilvitnun">Engir stokkar ennþá - ýttu á „Nýr stokkur“.</p>';
    return;
  }
  listi.forEach((s) => {
    const kort = document.createElement("button");
    kort.type = "button";
    kort.className = "stokkur-kort";
    const n = fullSpjold(s).length;
    kort.innerHTML = "<strong></strong><span></span>";
    kort.firstChild.textContent = s.nafn;
    kort.lastChild.textContent = `${n} ${n === 1 ? "spjald" : "spjöld"}`;
    kort.addEventListener("click", () => opnaStokk(s.id));
    stokkaListiEl.appendChild(kort);
  });
}

function opnaStokk(id) {
  valinnStokkur = stokkar.get(id);
  if (!valinnStokkur) return;
  synaStokkaUndirsidu("ritill");
  stokkurNafn.value = valinnStokkur.nafn;
  quizletStada.hidden = true;
  quizletTengill.hidden = true;
  innflutningsSvaedi.hidden = true;
  spjaldVistunStada.textContent = "Aðeins þú sérð þetta. Vistast sjálfkrafa.";
  byggjaSpjaldaRitil();
}

function byggjaSpjaldaRitil() {
  const stokkur = valinnStokkur;
  spjaldListi.innerHTML = "";
  if (stokkur.spjold.length === 0) {
    const tomt = document.createElement("p");
    tomt.className = "heimild-tilvitnun";
    tomt.textContent = "Engin spjöld ennþá - ýttu á „Nýtt spjald“ eða „Flytja inn“.";
    spjaldListi.appendChild(tomt);
  }
  stokkur.spjold.forEach((s) => {
    const rod = document.createElement("div");
    rod.className = "spjald-rod";
    const t = document.createElement("input");
    t.type = "text";
    t.maxLength = 200;
    t.placeholder = "Hugtak";
    t.value = s.t;
    t.setAttribute("aria-label", "Hugtak");
    const d = document.createElement("textarea");
    d.rows = 2;
    d.maxLength = 600;
    d.placeholder = "Skilgreining";
    d.value = s.d;
    d.setAttribute("aria-label", "Skilgreining");
    const eyda = document.createElement("button");
    eyda.type = "button";
    eyda.className = "smabtn";
    eyda.textContent = "✕";
    eyda.title = "Eyða spjaldi";
    eyda.setAttribute("aria-label", "Eyða spjaldi");
    t.addEventListener("input", () => {
      s.t = t.value;
      stokkurBreyttur();
    });
    d.addEventListener("input", () => {
      s.d = d.value;
      stokkurBreyttur();
    });
    eyda.addEventListener("click", () => {
      stokkur.spjold.splice(stokkur.spjold.indexOf(s), 1);
      byggjaSpjaldaRitil();
      stokkurBreyttur();
    });
    rod.append(t, d, eyda);
    spjaldListi.appendChild(rod);
  });
  uppfaeraSpjaldTalningu();
}

async function opnaNamsstokka() {
  await vistaNotepad();
  notepadHluti.hidden = true;
  spjaldSvaedi.hidden = false;
  spjaldBtn.hidden = true;
  synaStokkaUndirsidu("yfirlit");
  stokkaStada.textContent = "Sæki stokka…";
  stokkaListiEl.innerHTML = "";
  try {
    await saekjaStokka();
    stokkaStada.textContent = "";
    byggjaStokkaYfirlit();
  } catch (villa) {
    console.error(villa);
    stokkaStada.textContent = "Tókst ekki að sækja stokkana - reyndu aftur.";
  }
}

function lokaNamsstokkum() {
  vistaStokka();
  spjaldSvaedi.hidden = true;
  notepadHluti.hidden = false;
  spjaldBtn.hidden = false;
}

spjaldBtn.addEventListener("click", opnaNamsstokka);
$("spjaldLokaBtn").addEventListener("click", lokaNamsstokkum);
$("stokkaTilbakaBtn").addEventListener("click", () => {
  vistaStokka();
  byggjaStokkaYfirlit();
});
$("namTilbakaBtn").addEventListener("click", () => {
  namInnihald.innerHTML = "";
  synaStokkaUndirsidu("ritill");
});

$("stokkurNyrBtn").addEventListener("click", async () => {
  const id = doc(collection(db, "users", notandi.uid, "spjaldtafla")).id;
  stokkar.set(id, { id, nafn: "Nýr stokkur", spjold: [] });
  valinnStokkur = stokkar.get(id);
  stokkarOvistadir.add(id);
  opnaStokk(id);
  vistaStokka();
  stokkurNafn.select();
});

stokkurNafn.addEventListener("input", () => {
  if (!valinnStokkur) return;
  valinnStokkur.nafn = stokkurNafn.value;
  stokkurBreyttur();
});

$("stokkurEydaBtn").addEventListener("click", async () => {
  if (!valinnStokkur || !confirm(`Eyða stokknum „${valinnStokkur.nafn}“ og öllum spjöldum hans?`)) return;
  const id = valinnStokkur.id;
  try {
    await deleteDoc(stokkaRef(id));
  } catch (villa) {
    console.error(villa);
  }
  stokkarOvistadir.delete(id);
  stokkar.delete(id);
  byggjaStokkaYfirlit();
});

$("spjaldNyttBtn").addEventListener("click", () => {
  if (!valinnStokkur) return;
  if (valinnStokkur.spjold.length >= SPJOLD_MAX) {
    spjaldVistunStada.textContent = `Hámark er ${SPJOLD_MAX} spjöld í stokk.`;
    return;
  }
  valinnStokkur.spjold.unshift({ t: "", d: "" });
  byggjaSpjaldaRitil();
  spjaldListi.querySelector("input")?.focus();
});

// Innflutningur: ein lína = eitt spjald (hugtak og skilgreining aðskilin með tab, " - ", " – ", " — " eða " = ").
function greinaInnflutning(texti) {
  const spjold = [];
  texti.split(/\r?\n/).forEach((lina) => {
    const m = lina.trim().match(/^(.{1,200}?)(?:\t|\s[-–—=]\s)(.+)$/);
    if (m && m[1].trim() && m[2].trim()) spjold.push({ t: m[1].trim().slice(0, 200), d: m[2].trim().slice(0, 600) });
  });
  return spjold;
}

$("innflutningsOpnaBtn").addEventListener("click", () => {
  innflutningsSvaedi.hidden = !innflutningsSvaedi.hidden;
  innflutningsStada.textContent = "";
  if (!innflutningsSvaedi.hidden) innflutningsTexti.focus();
});
$("innflutningsHaettaBtn").addEventListener("click", () => (innflutningsSvaedi.hidden = true));
$("innflutningsBtn").addEventListener("click", () => {
  if (!valinnStokkur) return;
  const ny = greinaInnflutning(innflutningsTexti.value);
  if (!ny.length) {
    innflutningsStada.textContent = "Engin spjöld fundust - eitt spjald á línu: hugtak - skilgreining.";
    return;
  }
  const pláss = SPJOLD_MAX - valinnStokkur.spjold.length;
  valinnStokkur.spjold.push(...ny.slice(0, Math.max(0, pláss)));
  innflutningsTexti.value = "";
  innflutningsSvaedi.hidden = true;
  byggjaSpjaldaRitil();
  stokkurBreyttur();
  spjaldVistunStada.textContent = `${Math.min(ny.length, Math.max(0, pláss))} spjöld flutt inn ✓`;
});

// Útflutningur: hugtak<TAB>skilgreining á hverri línu - Quizlet: Create → Import, límdu textann.
quizletBtn.addEventListener("click", async () => {
  const spjold = fullSpjold(valinnStokkur);
  if (!spjold.length) return;
  const clean = (s) => s.replace(/[\t\r\n]+/g, " ").trim();
  const utTexti = spjold.map((s) => `${clean(s.t)}\t${clean(s.d)}`).join("\n");
  quizletStada.hidden = false;
  try {
    await navigator.clipboard.writeText(utTexti);
    quizletStada.textContent = `Afritað: ${spjold.length} spjöld ✓ Í Quizlet: Create → Import → límdu textann (Ctrl+V / Líma).`;
  } catch (villa) {
    quizletStada.textContent = `${spjold.length} spjöld. Afritaðu textann hér að neðan og límdu hann í Quizlet (Create → Import):`;
    const reitur = document.createElement("textarea");
    reitur.readOnly = true;
    reitur.className = "notepad";
    reitur.style.minHeight = "30vh";
    reitur.value = utTexti;
    quizletStada.after(reitur);
    reitur.select();
  }
  quizletTengill.hidden = false;
});

// --- Æfingar ---
const NAM_HEITI = { spjold: "🗂 Spjöld", laera: "✍️ Læra", prof: "✅ Próf", para: "🧩 Para saman" };
const stokka = (arr) => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};
const einfaldaSvar = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[.,;:!?"'„“()]/g, "").replace(/\s+/g, " ").trim();

function nyHnappur(texti, klasi, onclick) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = klasi;
  b.textContent = texti;
  if (onclick) b.addEventListener("click", onclick);
  return b;
}

function lokaskjar(el, texti, endurtaka) {
  el.innerHTML = "";
  const h3 = document.createElement("h3");
  h3.textContent = "Búin! 🎉";
  const p = document.createElement("p");
  p.textContent = texti;
  const kassi = document.createElement("div");
  kassi.className = "spjald-lok";
  kassi.append(h3, p, nyHnappur("Byrja aftur", "aðal-hnappur", endurtaka));
  el.appendChild(kassi);
}

function byrjaNam(nam) {
  const spjold = fullSpjold(valinnStokkur);
  if (!spjold.length) return;
  if ((nam === "prof" || nam === "para") && spjold.length < 2) {
    quizletStada.hidden = false;
    quizletStada.textContent = "Þetta þarf að minnsta kosti 2 spjöld.";
    return;
  }
  synaStokkaUndirsidu("nam");
  namTitill.textContent = `${valinnStokkur.nafn} · ${NAM_HEITI[nam]}`;
  ({ spjold: namSpjold, laera: namLaera, prof: namProf, para: namPara })[nam](spjold);
}

stokkurRitill.querySelectorAll("[data-nam]").forEach((b) => b.addEventListener("click", () => byrjaNam(b.dataset.nam)));

// Spjöld: smella til að snúa; Kunni / Æfa aftur.
function namSpjold(spjold) {
  let bunki = stokka(spjold.slice());
  const alls = bunki.length;
  let snuid = false;
  let skilgrFyrst = false;
  const synd = () => {
    namInnihald.innerHTML = "";
    const haus = document.createElement("div");
    haus.className = "spjald-haus";
    const tal = document.createElement("span");
    tal.className = "glosa-stada";
    tal.textContent = `${bunki.length} eftir af ${alls}`;
    tal.style.marginRight = "auto";
    haus.append(
      tal,
      nyHnappur("🔀 Stokka", "smabtn", () => {
        stokka(bunki);
        snuid = false;
        synd();
      }),
      nyHnappur("⇄ Skipta um hlið", "smabtn", () => {
        skilgrFyrst = !skilgrFyrst;
        snuid = false;
        synd();
      })
    );
    namInnihald.appendChild(haus);
    const kort = bunki[0];
    if (!kort) return lokaskjar(namInnihald, `Þú fórst í gegnum öll ${alls} spjöldin.`, () => namSpjold(spjold));
    const fram = skilgrFyrst ? kort.d : kort.t;
    const bak = skilgrFyrst ? kort.t : kort.d;
    const k = nyHnappur("", "spjald-kort" + (snuid ? " snuid" : ""), () => {
      snuid = !snuid;
      synd();
    });
    k.setAttribute("aria-live", "polite");
    const t = document.createElement("span");
    t.textContent = snuid ? bak : fram;
    const sm = document.createElement("small");
    sm.textContent = snuid ? (skilgrFyrst ? "Hugtak" : "Skilgreining") : "Smelltu til að snúa spjaldinu";
    k.append(t, sm);
    namInnihald.appendChild(k);
    if (snuid) {
      const ad = document.createElement("div");
      ad.className = "spjald-adgerdir";
      ad.append(
        nyHnappur("🔁 Æfa aftur", "smabtn", () => {
          bunki.shift();
          bunki.splice(Math.min(3, bunki.length), 0, kort);
          snuid = false;
          synd();
        }),
        nyHnappur("✓ Kunni", "aðal-hnappur", () => {
          bunki.shift();
          snuid = false;
          synd();
        })
      );
      namInnihald.appendChild(ad);
    }
  };
  synd();
}

// Læra: skrifaðu skilgreininguna; rangt kemur aftur seinna.
function namLaera(spjold) {
  let bunki = stokka(spjold.slice());
  const alls = bunki.length;
  const fyrsta = new Map(); // spjald -> rétt í fyrstu tilraun?
  const tilraunir = new Map();
  const synd = () => {
    namInnihald.innerHTML = "";
    const kort = bunki[0];
    if (!kort) {
      const rettFyrsta = [...fyrsta.values()].filter(Boolean).length;
      return lokaskjar(namInnihald, `${rettFyrsta} af ${alls} rétt í fyrstu tilraun.`, () => namLaera(spjold));
    }
    const tal = document.createElement("p");
    tal.className = "glosa-stada";
    tal.textContent = `${bunki.length} eftir af ${alls}`;
    const k = document.createElement("div");
    k.className = "spjald-kort laera-kort";
    const t = document.createElement("span");
    t.textContent = kort.t;
    const sm = document.createElement("small");
    sm.textContent = "Hver er skilgreiningin?";
    k.append(t, sm);
    const form = document.createElement("form");
    form.className = "svar-form";
    const inn = document.createElement("input");
    inn.type = "text";
    inn.placeholder = "Skrifaðu svarið…";
    inn.autocomplete = "off";
    const senda = nyHnappur("Svara", "", null);
    senda.type = "submit";
    const nidurstada = document.createElement("p");
    nidurstada.className = "spurning-nidurstada";
    const urslit = (rett, passad = false) => {
      form.querySelectorAll("input,button").forEach((e) => (e.disabled = true));
      tilraunir.set(kort, (tilraunir.get(kort) || 0) + 1);
      if (!fyrsta.has(kort)) fyrsta.set(kort, rett);
      nidurstada.textContent = rett ? "Rétt! 🎉" : `${passad ? "Pass" : "Ekki rétt"}. Rétt svar: ${kort.d}`;
      nidurstada.className = "spurning-nidurstada " + (rett ? "rett" : "rangt");
      const ad = document.createElement("div");
      ad.className = "spjald-adgerdir";
      if (!rett && !passad) {
        ad.appendChild(
          nyHnappur("Ég hafði rétt", "smabtn", () => {
            if (tilraunir.get(kort) === 1) fyrsta.set(kort, true);
            bunki.shift();
            synd();
          })
        );
      }
      ad.appendChild(
        nyHnappur("Áfram →", "aðal-hnappur", () => {
          bunki.shift();
          if (!rett) bunki.splice(Math.min(3, bunki.length), 0, kort);
          synd();
        })
      );
      namInnihald.appendChild(ad);
      ad.lastChild.focus();
    };
    const pass = nyHnappur("Pass", "sleppa-btn", () => urslit(false, true));
    form.append(inn, senda, pass);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!inn.value.trim()) return;
      urslit(einfaldaSvar(inn.value) === einfaldaSvar(kort.d));
    });
    namInnihald.append(tal, k, form, nidurstada);
    inn.focus({ preventScroll: true });
  };
  synd();
}

// Próf: fjölvalsspurningar (hugtak → rétt skilgreining af allt að 4).
function namProf(spjold) {
  const spurn = stokka(spjold.slice()).slice(0, 15);
  let nr = 0;
  let rett = 0;
  const synd = () => {
    namInnihald.innerHTML = "";
    if (nr >= spurn.length) return lokaskjar(namInnihald, `${rett} af ${spurn.length} rétt.`, () => namProf(spjold));
    const kort = spurn[nr];
    const tal = document.createElement("p");
    tal.className = "glosa-stada";
    tal.textContent = `Spurning ${nr + 1} af ${spurn.length}`;
    const k = document.createElement("div");
    k.className = "spjald-kort laera-kort";
    const t = document.createElement("span");
    t.textContent = kort.t;
    k.appendChild(t);
    const valkostir = stokka([kort, ...stokka(spjold.filter((s) => s !== kort && s.d !== kort.d)).slice(0, 3)]);
    const listi = document.createElement("div");
    listi.className = "prof-valkostir";
    valkostir.forEach((v) => {
      const b = nyHnappur(v.d, "prof-valkostur", () => {
        listi.querySelectorAll("button").forEach((x) => {
          x.disabled = true;
          if (x.textContent === kort.d) x.classList.add("rett");
        });
        if (v === kort) rett++;
        else b.classList.add("rangt");
        listi.after(nyHnappur(nr + 1 >= spurn.length ? "Sjá niðurstöðu →" : "Næsta →", "aðal-hnappur", () => {
          nr++;
          synd();
        }));
      });
      listi.appendChild(b);
    });
    namInnihald.append(tal, k, listi);
  };
  synd();
}

// Para saman: pörum hugtök við skilgreiningar sem hraðast.
function namPara(spjold) {
  const hopur = stokka(spjold.slice()).slice(0, 6);
  const flisar = stokka(hopur.flatMap((s) => [{ s, gerd: "t", texti: s.t }, { s, gerd: "d", texti: s.d }]));
  let valin = null;
  let eftir = hopur.length;
  const upphaf = Date.now();
  namInnihald.innerHTML = "";
  const tal = document.createElement("p");
  tal.className = "glosa-stada";
  tal.textContent = `${eftir} pör eftir`;
  const net = document.createElement("div");
  net.className = "para-net";
  flisar.forEach((f) => {
    const b = nyHnappur(f.texti, "para-flis", () => {
      if (b.classList.contains("farid")) return;
      if (!valin) {
        valin = { f, b };
        b.classList.add("valin");
        return;
      }
      if (valin.b === b) {
        b.classList.remove("valin");
        valin = null;
        return;
      }
      const fyrri = valin;
      valin = null;
      if (fyrri.f.s === f.s && fyrri.f.gerd !== f.gerd) {
        [fyrri.b, b].forEach((x) => {
          x.classList.remove("valin");
          x.classList.add("farid");
          x.disabled = true;
        });
        eftir--;
        tal.textContent = `${eftir} pör eftir`;
        if (eftir === 0) {
          const sek = Math.round((Date.now() - upphaf) / 100) / 10;
          lokaskjar(namInnihald, `Allt parað á ${sek} sekúndum.`, () => namPara(spjold));
        }
      } else {
        [fyrri.b, b].forEach((x) => x.classList.add("vitlaust"));
        setTimeout(() => [fyrri.b, b].forEach((x) => x.classList.remove("valin", "vitlaust")), 500);
      }
    });
    net.appendChild(b);
  });
  namInnihald.append(tal, net);
}

// Les tölfræðina beint af users/{uid} (fjoldiSvarad/fjoldiRett/fjoldiPass/
// verkefnaStada) í stað þess að endurreikna úr öllum attempts- og
// answers-skjölum í hvert sinn - sjá uppfaeraSamtoluStodu, sem heldur þessu
// réttu jafnóðum (sama mynstur og admin.js notar fyrir stjórnborðið).
async function hladaMinaStodu() {
  if (!notandi) return;

  minarStodurListi.innerHTML = skeletonKort(3, 1);
  minarStodurSvarad.textContent = "—";
  minarStodurRett.textContent = "—";
  minarStodurNakvaemni.textContent = "—";
  minarStodurSkjatimi.textContent = "—";

  const [verkefnaSnap, notandiSnap] = await Promise.all([
    saekjaVerkefnayfirlit(),
    getDoc(doc(db, "users", notandi.uid))
  ]);

  const verkefnaTitlar = new Map(verkefnaSnap.docs.map((d) => [d.id, d.data().title]));
  const verkefnaGogn = new Map(verkefnaSnap.docs.map((d) => [d.id, d.data()]));
  const notandaGogn = notandiSnap.data() || {};

  birtaVikuAherslu(verkefnaSnap);
  birtaServerkefni(verkefnaSnap, notandaGogn);
  profBordiGogn.skilad = notandaGogn.profSkilad || {};
  birtaProfBorda();
  if (betaVirkt) birtaMittEfni(notandaGogn.ahugavertTek || {});
  birtaFestarGlaerur();

  // Núverandi óvistaður skjátími (síðan á síðustu skrifum) talinn með svo talan sé lifandi.
  const grunnSkjatimi = notandaGogn.screenTimeSeconds || 0;
  const birturSkjatimi = grunnSkjatimi + Math.round(ovistadurSkjatimi);
  minarStodurSkjatimi.textContent = formatSkjatimi(birturSkjatimi);

  const fjoldiSvarad = notandaGogn.fjoldiSvarad || 0;
  const fjoldiPass = notandaGogn.fjoldiPass || 0;
  const fjoldiRett = notandaGogn.fjoldiRett || 0;
  const fjoldiMetin = fjoldiSvarad - fjoldiPass;
  const nakvaemni = fjoldiMetin ? Math.round((fjoldiRett / fjoldiMetin) * 100) : 0;

  minarStodurSvarad.textContent = fjoldiSvarad;
  minarStodurRett.textContent = fjoldiRett;
  minarStodurNakvaemni.textContent = `${nakvaemni}%`;

  minarStodurListi.innerHTML = "";

  const perVerkefni = notandaGogn.verkefnaStada || {};
  const verkefniIds = Object.keys(perVerkefni);

  if (verkefniIds.length === 0) {
    minarStodurListi.innerHTML = "<p>Þú hefur ekki svarað neinum spurningum ennþá.</p>";
    return;
  }

  const rodud = verkefniIds
    .map((id) => [id, perVerkefni[id]])
    .sort((a, b) => (b[1].svarad || 0) - (a[1].svarad || 0));

  rodud.forEach(([verkefniId, bHra]) => {
    const b = { svarad: bHra.svarad || 0, pass: bHra.pass || 0, rett: bHra.rett || 0 };
    const metin = b.svarad - b.pass;
    const hlutfall = metin ? Math.round((b.rett / metin) * 100) : 0;

    const kort = document.createElement("article");
    kort.className = "spurning-kort";

    const haus = document.createElement("div");
    haus.style.display = "flex";
    haus.style.justifyContent = "space-between";
    haus.style.alignItems = "center";
    haus.style.marginBottom = "10px";

    const titill = document.createElement("strong");
    titill.textContent = verkefnaTitlar.get(verkefniId) || "Ótengdar spurningar";

    const lysing = document.createElement("span");
    lysing.className = "framvinda-lysing";
    lysing.style.margin = "0";
    lysing.textContent = `${b.rett}/${metin} rétt`;

    haus.appendChild(titill);
    haus.appendChild(lysing);
    kort.appendChild(haus);

    const bar = document.createElement("div");
    bar.className = "framvinda-bar";
    bar.style.marginBottom = "6px";
    const fylling = document.createElement("div");
    fylling.className = "framvinda-fylling";
    fylling.style.width = `${hlutfall}%`;
    bar.appendChild(fylling);
    kort.appendChild(bar);

    const smatexti = document.createElement("p");
    smatexti.className = "verkefni-lysing";
    smatexti.style.margin = "0";
    smatexti.style.fontSize = "0.82rem";
    smatexti.textContent = `${hlutfall}% nákvæmni${b.pass ? ` · ${b.pass} pass` : ""}`;
    kort.appendChild(smatexti);

    // Smellt á verkefnið: fara í spurningarnar og á síðustu ósvöruðu (hoppar
    // aðeins ef verkefnið er til og notandinn má sjá það).
    const verkefniGogn = verkefnaGogn.get(verkefniId);
    if (verkefniGogn && (erAdminNotandi || (verkefniGogn.active && synilegtNotanda(verkefniGogn)))) {
      kort.classList.add("smellanlegt-kort");
      kort.tabIndex = 0;
      kort.setAttribute("role", "button");
      kort.title = "Opna spurningarnar og halda áfram þar sem frá var horfið";
      const opna = () => opnaSpurningarBeint(verkefniId, verkefniGogn, true);
      kort.addEventListener("click", opna);
      kort.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          opna();
        }
      });
      smatexti.textContent += " · Halda áfram →";
    }

    minarStodurListi.appendChild(kort);
  });
}

rangarSpurningarBtn.addEventListener("click", () => {
  synaSvaedi("spurningar");
  hladaRangarSpurningar();
});

// Safnar saman spurningum úr ÖLLUM verkefnum sem notandinn hefur svarað
// rangt (ekki pass, ekki rétt) og birtir þær í sömu síðuflettu spurningalistu
// og venjulegt verkefni notar - svo "Reyna aftur"-æfingasvæðið á hverju korti
// virkar sjálfkrafa eins, án nokkurs auka kóða.
async function hladaRangarSpurningar() {
  skraVerkefniOpnad("_rangar");
  stillaFormTengil(null);
  valdVerkefniId = null;
  valdHverErFlokkur = null;
  heimsalfaSiur.hidden = true;
  spurningaTitill.textContent = "Rangt svaraðar spurningar";
  spurningaListi.innerHTML = skeletonKort(5, 1);
  siduflettingarEfri.hidden = true;
  siduflettingar.hidden = true;
  stodurNiðurstada.textContent = "";
  byrjaAfturBtn.hidden = true;

  const svorNotanda = await saekjaSvorNotanda();
  const rettSvorMap = await saekjaRettSvor([...svorNotanda].filter(([, svar]) => svar !== SLEPPT_MERKI).map(([id]) => id));
  const rangarIds = [];
  svorNotanda.forEach((svar, id) => {
    if (svar === SLEPPT_MERKI) return;
    if (!erSvarRett(svar, rettSvorMap.get(id) || [])) rangarIds.push(id);
  });

  if (rangarIds.length === 0) {
    allarSpurningaskjol = [];
    spurningaListi.innerHTML = "<p>Engar rangt svaraðar spurningar eins og er - vel gert! 🎉</p>";
    return;
  }

  // Firestore leyfir mest 30 gildi í "in" fyrirspurn - hólfað niður ef þörf krefur.
  const skjol = [];
  for (let i = 0; i < rangarIds.length; i += 30) {
    const biti = rangarIds.slice(i, i + 30);
    const snap = await getDocs(query(collection(db, "questions"), where(documentId(), "in", biti)));
    snap.forEach((d) => skjol.push(d));
  }

  // Próf sem þjálfarinn fer yfir handvirkt sjást ekki hér (annars sæist rétta svarið).
  for (let i = skjol.length - 1; i >= 0; i--) if (skjol[i].data().handvirk) skjol.splice(i, 1);
  svaradIdSett = new Set(rangarIds);
  spurningaBunkastaerd = SPURNINGAR_A_SIDU_VENJULEGT;
  allarSpurningaskjol = skjol;
  spurningaSida = 0;
  rangarOpnar = true;
  if (einnHamur()) {
    // Nemendur: ein í einu, eins og í verkefnunum. Allar röngu fara í endurtekningarbunkann (bara hér í vafranum).
    await hladaEndurtokuStodu();
    rangarIds.forEach((id) => endurtaka.has(id) || endurtaka.set(id, 0));
  }
  birtaSpurningar();
  stodurNiðurstada.textContent = `${skjol.length} spurning${skjol.length === 1 ? "" : "ar"} sem þú átt eftir að ná réttri.`;
}

function skeletonKort(fjoldi, linurPerKort = 2) {
  let html = "";
  for (let i = 0; i < fjoldi; i++) {
    html += '<div class="skeleton-kort"><div class="skeleton-lina" style="width:55%"></div>';
    for (let j = 0; j < linurPerKort; j++) html += '<div class="skeleton-lina stutt"></div>';
    html += "</div>";
  }
  return html;
}

function framvinda(spurningaIds, svaradIds) {
  const svaradFjoldi = spurningaIds.filter((id) => svaradIds.has(id)).length;
  const hlutfall = spurningaIds.length ? Math.round((svaradFjoldi / spurningaIds.length) * 100) : 0;
  return { svaradFjoldi, hlutfall };
}

function byggjaFramvindukort(spurningaIds, svaradIds) {
  const { svaradFjoldi, hlutfall } = framvinda(spurningaIds, svaradIds);

  const framvindaLysing = document.createElement("p");
  framvindaLysing.className = "framvinda-lysing";
  framvindaLysing.textContent = `Svarað ${svaradFjoldi} af ${spurningaIds.length} (${hlutfall}%)`;

  const bar = document.createElement("div");
  bar.className = "framvinda-bar";
  const fylling = document.createElement("div");
  fylling.className = "framvinda-fylling";
  fylling.style.width = `${hlutfall}%`;
  bar.appendChild(fylling);

  const brot = document.createDocumentFragment();
  brot.appendChild(framvindaLysing);
  brot.appendChild(bar);
  return brot;
}

// --- Verkefni-síða nemenda: "Í gangi" (virk glæruverkefni), "Spurningabankar" og "Eldri verkefni" ---
// (sjá hladaVerkefnaListi). Hvert spjald: titill, glærur · spurningar, framvinda og takkar.
function vsFramvinda(spurningaIds, svaradIds, flokkur = "vs-framvinda") {
  const { svaradFjoldi, hlutfall } = framvinda(spurningaIds, svaradIds);
  const holf = document.createElement("div");
  holf.className = flokkur;
  holf.innerHTML = `<div class="vs-stika"><span style="width:${hlutfall}%"></span></div><span class="vs-framvinda-texti"></span>`;
  holf.querySelector(".vs-framvinda-texti").textContent = `Svarað ${svaradFjoldi} af ${spurningaIds.length} (${hlutfall}%)`;
  return holf;
}
function vsTakki(texti, flokkur, smella) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = flokkur;
  b.textContent = texti;
  b.addEventListener("click", smella);
  return b;
}
function vsMeta(verkefni, spurningaIds) {
  const g = fjoldiGlaera(verkefni);
  return `${g} ${g === 1 ? "glæra" : "glærur"} · ${spurningaIds.length} ${spurningaIds.length === 1 ? "spurning" : "spurningar"}`;
}
function byggjaVerkefniKort(vDoc, verkefni, spurningaIds, svaradIds) {
  const { hlutfall } = framvinda(spurningaIds, svaradIds);
  const lokid = notandi && spurningaIds.length > 0 && hlutfall === 100;
  const kort = document.createElement("article");
  kort.className = "vs-kort" + (lokid ? " lokid" : "");
  const haus = document.createElement("div");
  haus.className = "vs-kort-haus";
  const titill = document.createElement("h3");
  titill.textContent = verkefni.title;
  haus.appendChild(titill);
  if (lokid) {
    const merki = document.createElement("span");
    merki.className = "vs-merki lokid";
    merki.textContent = "✓ Lokið";
    haus.appendChild(merki);
  } else if (glaeruLesid[vDoc.id]) haus.appendChild(lesidMerki(vDoc.id));
  kort.appendChild(haus);
  const meta = document.createElement("p");
  meta.className = "vs-meta";
  meta.textContent = vsMeta(verkefni, spurningaIds);
  kort.appendChild(meta);
  if (notandi && spurningaIds.length > 0) kort.appendChild(vsFramvinda(spurningaIds, svaradIds));
  const takkar = document.createElement("div");
  takkar.className = "vs-takkar";
  if (spurningaIds.length > 0) takkar.appendChild(vsTakki("Spurningar →", "vs-adal", () => opnaSpurningarBeint(vDoc.id, verkefni)));
  takkar.appendChild(vsTakki("📖 Glærur", "vs-auka", () => opnaVerkefniMedGlaerum(vDoc.id, verkefni)));
  kort.appendChild(takkar);
  return kort;
}
// Eldri verkefni (óvirk glæruverkefni nemandans): þétt röð, sömu upplýsingar og takkar
function byggjaEldraVerkefni(vDoc, verkefni, spurningaIds, svaradIds) {
  const rod = document.createElement("article");
  rod.className = "vs-eldri-rad";
  const texti = document.createElement("div");
  texti.className = "vs-eldri-texti";
  const titill = document.createElement("h3");
  titill.textContent = verkefni.title;
  const meta = document.createElement("p");
  meta.className = "vs-meta";
  meta.textContent = vsMeta(verkefni, spurningaIds) + (glaeruLesid[vDoc.id] ? " · ✓ Lesið" : "");
  texti.append(titill, meta);
  if (notandi && spurningaIds.length > 0) texti.appendChild(vsFramvinda(spurningaIds, svaradIds, "vs-framvinda smaa"));
  const takkar = document.createElement("div");
  takkar.className = "vs-takkar";
  if (spurningaIds.length > 0) takkar.appendChild(vsTakki("Spurningar →", "vs-auka", () => opnaSpurningarBeint(vDoc.id, verkefni)));
  takkar.appendChild(vsTakki("📖 Glærur", "vs-auka", () => opnaVerkefniMedGlaerum(vDoc.id, verkefni)));
  rod.append(texti, takkar);
  return rod;
}

// Hoppar beint í spurningalistu verkefnisins, án þess að fara í gegnum
// glærurnar fyrst - flýtileið fyrir nemendur sem vilja bara svara.
// Verkefni geta verið með tengil á Google Form (reiturinn formSlod á verkefninu,
// t.d. svarblað Mannkynssöguprófsins) - birtist sem hnappur í spurningasvæðinu.
function stillaFormTengil(verkefni) {
  const tengill = document.getElementById("verkefniFormTengill");
  if (!tengill) return;
  const slod = verkefni && verkefni.formSlod;
  tengill.hidden = !slod;
  if (slod) tengill.href = slod;
}

function opnaSpurningarBeint(verkefniId, verkefni, hoppaIOsvaradar = true) {
  stillaFormTengil(verkefni);
  valdVerkefniId = verkefniId;
  valdHeimsalfa = lesaHeimsalfu(verkefniId);
  valdVerkefniErHrada = erHradaVerkefni(verkefni);
  valdHverErFlokkur = null;
  spurningaBunkastaerd = spurningaBunkastaerdFyrir(verkefni);
  spurningaTitill.textContent = verkefni.title;
  synaSvaedi("spurningar");
  hladaMinumStodum();
  return hladaSpurningum(hoppaIOsvaradar);
}

// Áberandi borði efst á "Mín staða" sem bendir beint á verkefni vikunnar -
// núna "Hraðaspurningar". Finnur verkefnið með titilleit, svo ekkert
// harðkóðað skjal-ID þarf að uppfæra ef verkefnið er endurskapað.
const VIKU_AHERSLA_LEIT = "hraðaspurningar";
// --- Prófborði á Heim: opið próf nemandans birtist áberandi efst um leið og þjálfarinn opnar það ---
// Fylgst er með verkefnum nemandans í rauntíma (onSnapshot) svo borðinn birtist án þess að endurhlaða síðuna.
const profBordiSvaedi = document.getElementById("profBordiSvaedi");
const profBordiGogn = { prof: [], skilad: {} };
let profVakt = null;
function byrjaProfVakt() {
  if (profVakt || !notandi || erAdminNotandi) return;
  profVakt = onSnapshot(
    query(collection(db, "verkefni"), where("leyfdirNotendur", "array-contains", notandi.uid)),
    (snap) => {
      profBordiGogn.prof = snap.docs.filter((d) => d.data().tegund === "prof").map((d) => ({ id: d.id, v: d.data() }));
      birtaProfBorda();
    },
    (villa) => console.warn("Prófvakt", villa)
  );
}
const VIKA_MS = 7 * 24 * 3600 * 1000;
function birtaProfBorda() {
  profBordiSvaedi.innerHTML = "";
  // Lokað og yfirfarið próf: einkunnin birtist í viku eftir að þjálfarinn lokaði því.
  profBordiGogn.prof
    .filter(({ id, v }) => !v.active && v.profHopur && erProfYfirfarid(v) && profBordiGogn.skilad[id] !== undefined &&
      Date.now() - (v.lokadKl?.toMillis?.() || 0) < VIKA_MS)
    .forEach(({ id, v }) => profBordiSvaedi.appendChild(byggjaEinkunnaBorda(id, v)));
  profBordiGogn.prof
    .filter(({ v }) => v.active && v.profHopur)
    .forEach(({ id, v }) => {
      const skilad = !!profBordiGogn.skilad[id];
      const yfirfarid = skilad && erProfYfirfarid(v);
      const bordi = document.createElement("div");
      bordi.className = "prof-bordi" + (skilad ? " skilad" : "");
      const merki = document.createElement("span");
      merki.className = "prof-bordi-merki";
      merki.textContent = skilad ? "📝 Prófinu skilað ✓" : "📝 Prófið er opið";
      const titill = document.createElement("h3");
      titill.textContent = v.title;
      const lysing = document.createElement("p");
      lysing.textContent = yfirfarid
        ? "Þjálfarinn hefur farið yfir prófið."
        : skilad
          ? "Þjálfarinn fer yfir prófið - niðurstaðan birtist þegar yfirferð er lokið."
          : `${v.fjoldiSpurninga || 10} spurningar · svaraðu öllum og ýttu svo á Skila`;
      bordi.append(merki, titill, lysing);
      if (!skilad || yfirfarid) {
        const takki = document.createElement("button");
        takki.type = "button";
        takki.className = "prof-bordi-takki";
        takki.textContent = yfirfarid ? "Sjá niðurstöðuna →" : "Byrja prófið →";
        takki.addEventListener("click", () => window.open(`leikur.html?prof=${encodeURIComponent(id)}`, "gettu-betur-prof"));
        bordi.appendChild(takki);
      }
      profBordiSvaedi.appendChild(bordi);
    });
  profBordiSvaedi.hidden = !profBordiSvaedi.children.length;
}
function byggjaEinkunnaBorda(id, v) {
  const domar = Object.values(v.yfirferd || {});
  const rett = domar.filter((x) => x === true).length;
  const alls = v.fjoldiSpurninga || domar.length;
  const bordi = document.createElement("div");
  bordi.className = "prof-bordi einkunn";
  const merki = document.createElement("span");
  merki.className = "prof-bordi-merki";
  merki.textContent = "📝 Einkunn";
  const titill = document.createElement("h3");
  titill.textContent = v.title;
  const tala = document.createElement("p");
  tala.className = "prof-einkunn";
  tala.textContent = `${rett} af ${alls} rétt`;
  const takki = document.createElement("button");
  takki.type = "button";
  takki.className = "prof-bordi-takki";
  takki.textContent = rett === alls ? "Sjá spurningarnar ↓" : "Sjá röngu svörin og rétt svör ↓";
  const listi = document.createElement("ol");
  listi.className = "prof-einkunn-listi";
  listi.hidden = true;
  takki.addEventListener("click", async () => {
    listi.hidden = !listi.hidden;
    if (listi.hidden || listi.childElementCount) return;
    listi.innerHTML = "<li>Sæki…</li>";
    try {
      const qSnap = await getDocs(query(collection(db, "questions"), where("verkefniId", "==", id)));
      const skjol = qSnap.docs.sort((a, b) => (a.id < b.id ? -1 : 1));
      const svor = await Promise.all(
        skjol.map(async (d) => {
          const [a, t] = await Promise.all([
            getDoc(doc(db, "answers", d.id)).catch(() => null),
            getDoc(doc(db, "users", notandi.uid, "attempts", d.id)).catch(() => null)
          ]);
          return { rett: a?.data()?.correctAnswers?.[0] || "?", svar: t?.data()?.svar };
        })
      );
      listi.innerHTML = "";
      skjol.forEach((d, i) => {
        const domur = v.yfirferd?.[d.id] === true;
        const li = document.createElement("li");
        li.className = domur ? "rett" : "rangt";
        const sp = document.createElement("div");
        sp.className = "prof-einkunn-spurning";
        sp.textContent = `${domur ? "✓" : "✗"} ${d.data().text}`;
        const sv = document.createElement("div");
        sv.className = "prof-einkunn-svar";
        const thitt = svor[i].svar && svor[i].svar !== SLEPPT_MERKI ? svor[i].svar : "(autt)";
        sv.textContent = domur ? `Þitt svar: ${thitt}` : `Þitt svar: ${thitt} · Rétt svar: ${storUpphafsstafur(svor[i].rett)}`;
        li.append(sp, sv);
        listi.appendChild(li);
      });
    } catch (villa) {
      console.warn(villa);
      listi.innerHTML = "<li>Tókst ekki að sækja svörin.</li>";
    }
  });
  bordi.append(merki, titill, tala, takki, listi);
  return bordi;
}

// Þegar nemandinn kemur aftur í flipann (t.d. eftir að hafa skilað í prófflipanum) er skilastaðan uppfærð.
document.addEventListener("visibilitychange", async () => {
  if (document.visibilityState !== "visible" || !notandi || erAdminNotandi || profBordiSvaedi.hidden) return;
  try {
    const snap = await getDoc(doc(db, "users", notandi.uid));
    profBordiGogn.skilad = snap.data()?.profSkilad || {};
    birtaProfBorda();
  } catch (villa) {
    console.warn(villa);
  }
});

// Sérverkefni: glærur og 10 spurningar sem þjálfarinn hefur valið sérstaklega fyrir nemandann
// (verkefni með serverkefni: true, takmörkuð við hann - sjá scripts/serverkefni.js). Birtist á Heim undir
// könnuninni og helst þar þar til þjálfarinn tekur það út (active: false eða serverkefni tekið af).
const serverkefniSvaedi = document.getElementById("serverkefniSvaedi");
async function birtaServerkefni(verkefnaSnap, notandaGogn) {
  serverkefniSvaedi.innerHTML = "";
  serverkefniSvaedi.hidden = true;
  if (!notandi || erKennileitaYfirferd()) return;
  const minVerkefni = verkefnaSnap.docs.filter((d) => {
    const v = d.data();
    return v.serverkefni && v.active && (v.leyfdirNotendur || []).includes(notandi.uid);
  });
  if (!minVerkefni.length) return;
  let yfirlit = {};
  try {
    yfirlit = await saekjaSpurningaYfirlit();
  } catch (villa) {
    console.warn(villa);
  }
  minVerkefni.forEach((vDoc) => {
    const verkefni = vDoc.data();
    const alls = Object.values(yfirlit).filter((vid) => vid === vDoc.id).length || 10;
    const svarad = Math.min(notandaGogn?.verkefnaStada?.[vDoc.id]?.svarad || 0, alls);
    // Svartur borði efst á Heim með tveimur áberandi tökkum: lesefnið (glærurnar) og æfingaspurningarnar.
    const kort = document.createElement("div");
    kort.className = "serverkefni-bordi";
    const merki = document.createElement("span");
    merki.className = "serverkefni-merki";
    merki.textContent = "📌 Æfingin þín";
    const titill = document.createElement("h3");
    titill.textContent = verkefni.title;
    const lysing = document.createElement("p");
    const buid = svarad >= alls;
    lysing.textContent = `${fjoldiGlaera(verkefni)} glærur${glaeruLesid[vDoc.id] ? " (lesnar ✓)" : ""} · ${alls} æfingaspurningar${buid ? " · Allar svaraðar ✓" : svarad ? ` · ${svarad} af ${alls} svarað` : ""}`;
    const hnappar = document.createElement("div");
    hnappar.className = "serverkefni-hnappar";
    const glaerur = document.createElement("button");
    glaerur.type = "button";
    glaerur.className = "serverkefni-takki hvitur";
    glaerur.textContent = "📖 Lesefni";
    glaerur.addEventListener("click", () => opnaVerkefniMedGlaerum(vDoc.id, verkefni));
    const spurningar = document.createElement("button");
    spurningar.type = "button";
    spurningar.className = "serverkefni-takki";
    spurningar.textContent = buid ? "↺ Æfingaspurningar aftur" : svarad ? "✏️ Halda áfram í æfingaspurningum" : "✏️ Æfingaspurningar";
    // Búið: "Gera aftur" opnar spurningarnar og byrjar verkefnið aftur (eins og "Byrja aftur" í öðrum verkefnum).
    spurningar.addEventListener("click", async () => {
      await opnaSpurningarBeint(vDoc.id, verkefni);
      if (buid) byrjaVerkefniAftur();
    });
    hnappar.append(glaerur, spurningar);
    kort.append(merki, titill, lysing, hnappar);
    serverkefniSvaedi.appendChild(kort);
  });
  serverkefniSvaedi.hidden = !serverkefniSvaedi.children.length;
}

function birtaVikuAherslu(verkefnaSnap) {
  const vDoc = verkefnaSnap.docs.find((d) => (d.data().title || "").toLowerCase().includes(VIKU_AHERSLA_LEIT));
  vikuAherslaSvaedi.innerHTML = "";
  vikuAherslaSvaedi.hidden = true;
  if (!vDoc) return;

  const verkefni = vDoc.data();
  if (!verkefni.active) return;

  const borði = document.createElement("div");
  borði.className = "viku-ahersla";

  const titill = document.createElement("h3");
  titill.textContent = verkefni.title;

  const hnappar = document.createElement("div");
  hnappar.className = "viku-ahersla-hnappar";

  const spurningaBtn = document.createElement("button");
  spurningaBtn.type = "button";
  spurningaBtn.textContent = "Fara í spurningar →";
  spurningaBtn.addEventListener("click", () => opnaSpurningarBeint(vDoc.id, verkefni));

  const glaeruBtn = document.createElement("button");
  glaeruBtn.type = "button";
  glaeruBtn.className = "hvitur";
  glaeruBtn.textContent = "Fara í glærur";
  glaeruBtn.addEventListener("click", () => opnaVerkefniMedGlaerum(vDoc.id, verkefni));

  hnappar.appendChild(spurningaBtn);
  // Hraðaspurningar eru bara spurningar - "Fara í glærur" er aðeins sýnt ef
  // verkefnið er með raunverulegt glæruefni.
  if (!erProfVerkefni(verkefni)) hnappar.appendChild(glaeruBtn);

  borði.appendChild(titill);
  // Allur borðinn er takki - aðeins nafnið sést (hnapparnir sjást ekki í nýja útlitinu, sjá CSS).
  borði.appendChild(hnappar);

  // Allur borðinn er takki (ekki bara hnappurinn inni í honum): smellt hvar sem er opnar spurningarnar.
  borði.classList.add("smellanlegur");
  borði.tabIndex = 0;
  borði.setAttribute("role", "button");
  borði.setAttribute("aria-label", `${verkefni.title} - fara í spurningar`);
  const opnaBordann = (e) => {
    if (e.target.closest("button")) return;
    opnaSpurningarBeint(vDoc.id, verkefni);
  };
  borði.addEventListener("click", opnaBordann);
  borði.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target === borði) {
      e.preventDefault();
      opnaSpurningarBeint(vDoc.id, verkefni);
    }
  });
  vikuAherslaSvaedi.appendChild(borði);
  vikuAherslaSvaedi.hidden = false;
}

function byggjaHradaspurningarKort(vDoc, verkefni, spurningaIds, svaradIds) {
  const erProf = verkefni.tegund === "prof";
  const kort = document.createElement("article");
  kort.className = "vs-banki" + (erHradaVerkefni(verkefni) ? " hrada" : "") + (erProf ? " prof" : "");
  const texti = document.createElement("div");
  texti.className = "vs-banki-texti";
  const titill = document.createElement("h3");
  titill.textContent = (erProf ? "📝 " : "") + verkefni.title;
  texti.appendChild(titill);
  if (!verkefni.active && erAdminNotandi) {
    const ovirkt = document.createElement("span");
    ovirkt.className = "vs-ovirkt";
    ovirkt.textContent = "Lokað fyrir nemendur - bara þú sérð þetta";
    texti.appendChild(ovirkt);
  }
  const meta = document.createElement("p");
  meta.className = "vs-meta";
  // fjoldiSpurninga á prófinu sjálfu ef yfirlitið í vafranum er eldra en prófið (nýopnað próf).
  meta.textContent = `${spurningaIds.length || verkefni.fjoldiSpurninga || 0} spurningar`;
  texti.appendChild(meta);
  if (notandi && spurningaIds.length > 0) texti.appendChild(vsFramvinda(spurningaIds, svaradIds, "vs-framvinda smaa"));
  const takkar = document.createElement("div");
  takkar.className = "vs-takkar";
  const hnappur = vsTakki("Byrja", "vs-adal", () => {
    if (erProf) {
      // Alvöru próf (tegund: "prof") opnast í sérstökum flipa (sjá "?prof="-vöktunina) með viðvörun við að
      // fara út. Fastanafn á flipanum þýðir að endurteknir smellir endurnýta sama flipann.
      window.open(`leikur.html?prof=${encodeURIComponent(vDoc.id)}`, "gettu-betur-prof");
    } else {
      // Venjulegir spurningabankar (Hraðaspurningar, Höfuðborgir heimsins o.fl.) opnast í sama flipa.
      opnaVerkefniMedGlaerum(vDoc.id, verkefni);
    }
  });
  takkar.appendChild(hnappur);
  if (verkefni.formSlod) {
    const formTengill = document.createElement("a");
    formTengill.className = "vs-auka";
    formTengill.href = verkefni.formSlod;
    formTengill.target = "_blank";
    formTengill.rel = "noopener";
    formTengill.textContent = "📝 Skila svörum";
    takkar.appendChild(formTengill);
  }
  kort.append(texti, takkar);
  // Hraðaspurningar-spjaldið er allt takki, eins og borðinn á Heim.
  if (erHradaVerkefni(verkefni)) {
    kort.classList.add("smellanlegt-kort");
    kort.tabIndex = 0;
    kort.setAttribute("role", "button");
    kort.setAttribute("aria-label", `${verkefni.title} - byrja`);
    kort.addEventListener("click", (e) => {
      if (!e.target.closest("button, a")) hnappur.click();
    });
    kort.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && e.target === kort) {
        e.preventDefault();
        hnappur.click();
      }
    });
  }
  return kort;
}

const vsEldriHluti = document.getElementById("vsEldriHluti");
const vsEldriListi = document.getElementById("vsEldriListi");
const vsSamantekt = document.getElementById("vsSamantekt");
async function hladaVerkefnaListi() {
  verkefnaListi.innerHTML = skeletonKort(3);
  hradaspurningarSvaedi.hidden = true;
  vsEldriHluti.hidden = true;
  vsSamantekt.textContent = "";

  // Admin sér öll verkefni (forskoðun). Nemendur: virk verkefni + óvirk (eldri verkefni þeirra).
  // Nemendur lesa lítið yfirlitsskjal (meta/virkarSpurningar) í stað allra spurninganna - ódýrara og fljótara.
  // (glærusafnayfirlitið þarf að vera komið áður en hraðapakkinn er reiknaður - sjá uthlutadVerkefniFyrirNotanda)
  const [snap, yfirlit, svaradIds] = await Promise.all([
    saekjaVerkefnayfirlit(),
    saekjaSpurningaYfirlit().then(Object.entries),
    saekjaSvaradIds(),
    saekjaGlaerusafnYfirlit().catch(() => null)
  ]);

  const spurningaIdEftirVerkefni = new Map();
  yfirlit.forEach(([id, vid]) => {
    if (!spurningaIdEftirVerkefni.has(vid)) spurningaIdEftirVerkefni.set(vid, []);
    spurningaIdEftirVerkefni.get(vid).push(id);
  });
  const timi = (v) => v.createdAt?.toMillis?.() || 0;

  const virk = [];
  const bankar = [];
  const eldri = [];
  snap.docs.forEach((vDoc) => {
    const verkefni = vDoc.data();
    if (!synilegtNotanda(verkefni)) return;
    // Spurningar úr glærusöfnum (gs-<slug>) birtast aðeins ef nemandinn velur þær (Glærur sem ég valdi / hraðapakki)
    if (verkefni.glaerusafn) return;
    let spurningaIds = spurningaIdEftirVerkefni.get(vDoc.id) || [];
    if (erHradaVerkefni(verkefni)) {
      const aukaIds = uthlutadVerkefniFyrirNotanda(snap.docs).flatMap((d) => spurningaIdEftirVerkefni.get(d.id) || []);
      spurningaIds = spurningaIds.concat(aukaIds);
    }
    const faersla = { vDoc, verkefni, spurningaIds };
    if (erProfVerkefni(verkefni)) {
      // Óvirk próf og spurningabankar eru ekki "eldri verkefni" (próf sjást í Mín staða) - admin sér þau samt
      if (verkefni.active || erAdminNotandi) bankar.push(faersla);
    } else if (verkefni.active) virk.push(faersla);
    else eldri.push(faersla);
  });

  // Í gangi: ókláruð fyrst, nýjust efst; kláruð aftast
  const klarad = (f) => notandi && f.spurningaIds.length > 0 && framvinda(f.spurningaIds, svaradIds).hlutfall === 100;
  virk.sort((a, b) => klarad(a) - klarad(b) || timi(b.verkefni) - timi(a.verkefni));
  // Spurningabankar: opin próf og Hraðaspurningar efst
  const vaegi = (f) => (f.verkefni.tegund === "prof" && f.verkefni.active ? 0 : erHradaVerkefni(f.verkefni) ? 1 : f.verkefni.active ? 2 : 3);
  bankar.sort((a, b) => vaegi(a) - vaegi(b) || a.verkefni.title.localeCompare(b.verkefni.title, "is"));
  eldri.sort((a, b) => timi(b.verkefni) - timi(a.verkefni));

  verkefnaListi.innerHTML = "";
  hradaspurningarListi.innerHTML = "";
  vsEldriListi.innerHTML = "";
  virk.forEach((f) => verkefnaListi.appendChild(byggjaVerkefniKort(f.vDoc, f.verkefni, f.spurningaIds, svaradIds)));
  bankar.forEach((f) => hradaspurningarListi.appendChild(byggjaHradaspurningarKort(f.vDoc, f.verkefni, f.spurningaIds, svaradIds)));
  eldri.forEach((f) => vsEldriListi.appendChild(byggjaEldraVerkefni(f.vDoc, f.verkefni, f.spurningaIds, svaradIds)));

  document.getElementById("vsVirkHluti").hidden = !virk.length && (bankar.length > 0 || eldri.length > 0);
  if (!virk.length && !bankar.length && !eldri.length) verkefnaListi.innerHTML = "<p class='vs-tomt'>Engin verkefni eru virk eins og er.</p>";
  hradaspurningarSvaedi.hidden = !bankar.length;
  vsEldriHluti.hidden = !eldri.length;
  birtaMinarGlaerur();
  document.getElementById("vsEldriFjoldi").textContent = eldri.length;
  // Samantekt efst: verkefni í gangi og ósvaraðar spurningar í þeim
  if (notandi && virk.length) {
    const osvarad = virk.reduce((s, f) => s + f.spurningaIds.filter((id) => !svaradIds.has(id)).length, 0);
    vsSamantekt.textContent = `${virk.length} ${virk.length === 1 ? "verkefni" : "verkefni"} í gangi · ${osvarad} ${osvarad === 1 ? "spurning" : "spurningar"} ósvaraðar`;
  }
}

let pptxIframe = null;

// Öll verkefni án glærutexta, í einu litlu skjali (sjá js/verkefnayfirlit.js). Skilar { docs: [{ id, data() }] } svo
// kóðinn sem notar það sé eins og fyrir getDocs. Verkefni sem skriftur bjuggu til eftir síðustu heildarsamstillingu eru
// sótt sérstaklega. Köll innan 20 sek. (Heim og Verkefni hlaðast samtímis) deila einum lestri.
const VERKEFNAYFIRLIT_MS = 20 * 1000;
let verkefnayfirlitMinni = null;
function saekjaVerkefnayfirlit() {
  if (verkefnayfirlitMinni && Date.now() - verkefnayfirlitMinni.t < VERKEFNAYFIRLIT_MS) return verkefnayfirlitMinni.lofordi;
  const lofordi = lesaVerkefnayfirlit();
  verkefnayfirlitMinni = { t: Date.now(), lofordi };
  lofordi.catch(() => (verkefnayfirlitMinni = null));
  return lofordi;
}
async function lesaVerkefnayfirlit() {
  const skjol = new Map();
  try {
    const snap = await getDoc(doc(db, "meta", "verkefnayfirlit"));
    if (snap.exists()) {
      const { v, alltAt } = snap.data();
      Object.entries(v || {}).forEach(([id, texti]) => skjol.set(id, vekjaVerkefni(texti)));
      const fra = Timestamp.fromMillis((alltAt?.toMillis?.() || 0) - 10 * 60 * 1000);
      const ny = await getDocs(query(collection(db, "verkefni"), where("createdAt", ">", fra)));
      ny.forEach((d) => skjol.set(d.id, anGlaera(d.data())));
    }
  } catch (villa) {
    console.warn("Verkefnayfirlit", villa);
    skjol.clear();
  }
  // Yfirlitið er ekki til ennþá (eða óinnskráður gestur, sem má ekki lesa meta) - lesa verkefnin sjálf.
  if (!skjol.size) (await getDocs(collection(db, "verkefni"))).forEach((d) => skjol.set(d.id, anGlaera(d.data())));
  // Sama röð og getDocs skilar (eftir ID).
  const docs = [...skjol].sort(([a], [b]) => (a < b ? -1 : 1)).map(([id, gogn]) => ({ id, data: () => gogn }));
  return { docs };
}

// Verkefni úr yfirlitinu hafa ekki glærutextann - hann er sóttur þegar verkefnið er opnað.
let saekiGlaerur = false;
async function opnaVerkefniMedGlaerum(verkefniId, verkefni) {
  if (erProfVerkefni(verkefni) || !vantarGlaerur(verkefni)) return opnaVerkefni(verkefniId, verkefni);
  if (saekiGlaerur) return;
  saekiGlaerur = true;
  document.body.style.cursor = "progress";
  try {
    const snap = await getDoc(doc(db, "verkefni", verkefniId));
    if (!snap.exists()) throw new Error("Verkefni fannst ekki");
    opnaVerkefni(verkefniId, snap.data());
  } catch (villa) {
    console.error(villa);
    alert("Tókst ekki að sækja glærurnar. Reyndu aftur.");
  } finally {
    saekiGlaerur = false;
    document.body.style.cursor = "";
  }
}

function opnaVerkefni(verkefniId, verkefni) {
  glaerusafnOpid = null;
  synaOskaHnappa(null);
  tilbakaFraGlaerum.textContent = "← Öll verkefni";
  faraBeintISpurningarBtn.hidden = false;
  afromISpurningar.hidden = false;
  stillaFormTengil(verkefni);
  valdVerkefniId = verkefniId;
  valdHeimsalfa = lesaHeimsalfu(verkefniId);
  valdVerkefniErHrada = erHradaVerkefni(verkefni);
  valdHverErFlokkur = null;
  heilskjaGlaerur = verkefni.slides || [];
  spurningaBunkastaerd = spurningaBunkastaerdFyrir(verkefni);
  pptxIframe = null;

  if (erProfVerkefni(verkefni)) {
    // Ekkert alvöru glæruefni til að skoða - farið beint í spurningarnar.
    // beforeunload-viðvörunin á bara við alvöru próf (tegund: "prof"), ekki
    // hvern sem er spurningabanka sem vantar bara glærur (sjá "Byrja" í
    // byggjaHradaspurningarKort hér fyrir ofan).
    if (verkefni.tegund === "prof") profIVinnslu = true;
    spurningaTitill.textContent = verkefni.title;
    synaSvaedi("spurningar");
    hladaSpurningum();
    hladaMinumStodum();
    return;
  }


  verkefnaTitill.textContent = verkefni.title;
  glaerurInnihald.innerHTML = "";

  if (verkefni.pptxUrl) {
    // Upprunalega .pptx skjalið sjálft, birt með Office skjalaskoðaranum -
    // nákvæmlega eins og PowerPoint sýnir það, með þess eigin glæruflettingu.
    const fullSlod = new URL(verkefni.pptxUrl, window.location.href).href;
    pptxIframe = document.createElement("iframe");
    pptxIframe.className = "pptx-skodari";
    pptxIframe.src = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(fullSlod)}`;
    pptxIframe.allowFullscreen = true;
    glaerurInnihald.appendChild(pptxIframe);
  } else {
    (verkefni.slides || []).forEach((glaera) => {
      const kafli = document.createElement("article");
      kafli.className = "glaera-kort";
      // Titillinn kemur á undan myndinni svo strax sjáist um hvað glæran er (t.d. hvaða kvikmynd plakatið er af).
      const h = document.createElement("h3");
      h.textContent = glaera.title;
      kafli.appendChild(h);

      // Ein mynd (image) eða fleiri (images) - fleiri myndir birtast hlið við hlið.
      const myndir = glaera.images?.length ? glaera.images : glaera.image ? [glaera.image] : [];
      const myndaHolf = myndir.length > 1 ? document.createElement("div") : kafli;
      if (myndir.length > 1) myndaHolf.className = "glaera-myndir";
      myndir.forEach((slod) => {
        const mynd = document.createElement("img");
        mynd.src = slod;
        mynd.alt = glaera.title;
        mynd.loading = "lazy";
        // Standandi myndir (t.d. kvikmyndaplaköt) eru sýndar í heild í stað þess að vera skornar.
        mynd.addEventListener("load", () => {
          if (mynd.naturalHeight > mynd.naturalWidth) mynd.classList.add("glaera-standandi");
        });
        myndaHolf.appendChild(mynd);
      });
      if (myndaHolf !== kafli) kafli.appendChild(myndaHolf);

      const p = document.createElement("p");
      p.textContent = glaera.body;
      kafli.appendChild(p);
      glaerurInnihald.appendChild(kafli);
    });
  }

  lesefniOpid = verkefniId;
  stillaLesidHnappa();
  synaSvaedi("glaerur");
  byrjaGlaeruSkraningu(verkefniId, pptxIframe ? 0 : (verkefni.slides || []).length);
}


// --- Glærur: öll glærusöfn Gettu betur MS (data/glaerusafn/index.json + <slug>.json, myndir í glaerusafn/<slug>/) ---
// Flokkað eftir möppunum á Drive; leit í titlum (og texta glæranna þegar safnið hefur verið opnað).
let glaerusafnYfirlit = null;
let glaerusafnOpid = null; // slug þess safns sem er opið í glæruskoðaranum
let glaerusafnFlokkur = "";
// Glærusöfn sem spurningar hafa verið samdar úr: { slug: [titlar verkefna] } (scripts/glaerusafn-spurningar.js)
let glaerusafnSpurningar = {};
// { slug: [ID virkra verkefna með spurningum úr safninu] } - fyrir hraðapakkann og „Spurningar →“
let glaerusafnSpVerkefni = {};
const glaerusafnMedSpurningum = document.getElementById("glaerusafnMedSpurningum");
try {
  glaerusafnMedSpurningum.checked = localStorage.getItem("gb_glaerur_med_spurningum") === "1";
} catch (villa) {}
glaerusafnMedSpurningum.addEventListener("change", () => {
  try {
    localStorage.setItem("gb_glaerur_med_spurningum", glaerusafnMedSpurningum.checked ? "1" : "0");
  } catch (villa) {}
  if (glaerusafnYfirlit) teiknaGlaerusafn();
});
const glaerusafnStadla = (t) => (t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
let glaerusafnSokn = null;
function saekjaGlaerusafnYfirlit() {
  if (glaerusafnYfirlit) return Promise.resolve(glaerusafnYfirlit);
  if (!glaerusafnSokn) {
    glaerusafnSokn = Promise.all([
      fetch("data/glaerusafn/index.json", { cache: "no-cache" }).then((r) => r.json()),
      fetch("data/glaerusafn/spurningar.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
      fetch("data/glaerusafn/spurningaverkefni.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : {})).catch(() => ({}))
    ])
      .then(([yfirlit, sp, spv]) => {
        glaerusafnYfirlit = yfirlit;
        glaerusafnSpurningar = sp || {};
        glaerusafnSpVerkefni = spv || {};
        return yfirlit;
      })
      .catch((villa) => {
        glaerusafnSokn = null;
        throw villa;
      });
  }
  return glaerusafnSokn;
}
let glaerusafnFlokkarTeiknadir = false;
async function hladaGlaerusafni() {
  if (!glaerusafnFlokkarTeiknadir) {
    try {
      await saekjaGlaerusafnYfirlit();
    } catch (villa) {
      document.getElementById("glaerusafnListi").innerHTML = "<p>Tókst ekki að sækja glærusöfnin.</p>";
      return;
    }
    glaerusafnFlokkarTeiknadir = true;
    const fjSp = glaerusafnYfirlit.stokkar.filter((s) => glaerusafnSpurningar[s.slug]).length;
    document.getElementById("glaerusafnSpFjoldi").textContent = fjSp ? `(${fjSp})` : "";
    teiknaGlaerusafnFlokka();
  }
  teiknaGlaerusafn();
}
function teiknaGlaerusafnFlokka() {
  const flokkar = [...new Set(glaerusafnYfirlit.stokkar.map((s) => s.flokkur.split("/")[0]))];
  const holf = document.getElementById("glaerusafnFlokkar");
  holf.innerHTML = "";
  [["", "Allt"], [GLAERU_MITT, "⭐ Mitt val"], ...flokkar.map((f) => [f, f])].forEach(([gildi, texti]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "glaerusafn-flokkur" + (gildi === glaerusafnFlokkur ? " virkur" : "") + (gildi === GLAERU_MITT ? " mitt" : "");
    b.textContent = texti;
    b.addEventListener("click", () => {
      glaerusafnFlokkur = gildi;
      holf.querySelectorAll("button").forEach((x) => x.classList.toggle("virkur", x === b));
      teiknaGlaerusafn();
    });
    holf.appendChild(b);
  });
}
function teiknaGlaerusafn() {
  const listi = document.getElementById("glaerusafnListi");
  const leit = glaerusafnStadla(document.getElementById("glaerusafnLeit").value.trim());
  const valin = glaerusafnYfirlit.stokkar.filter(
    (s) =>
      (!glaerusafnFlokkur ||
        (glaerusafnFlokkur === GLAERU_MITT ? erGlaeraValin(s.slug) : s.flokkur.split("/")[0] === glaerusafnFlokkur)) &&
      (!leit || glaerusafnStadla(s.titill + " " + s.flokkur).includes(leit)) &&
      (!glaerusafnMedSpurningum.checked || glaerusafnSpurningar[s.slug])
  );
  listi.innerHTML = "";
  if (!valin.length) {
    listi.innerHTML =
      glaerusafnFlokkur === GLAERU_MITT
        ? "<p class='undirtitill-vinstri'>Þú hefur ekki valið neinar glærur enn. Smelltu á <b>＋ Verkefni</b> eða <b>📌 Festa</b> undir glærusafni til að setja það í Verkefnin þín eða á forsíðuna.</p>"
        : "<p class='undirtitill-vinstri'>Ekkert glærusafn fannst.</p>";
    return;
  }
  const hopar = new Map();
  valin.forEach((s) => {
    if (!hopar.has(s.flokkur)) hopar.set(s.flokkur, []);
    hopar.get(s.flokkur).push(s);
  });
  hopar.forEach((stokkar, flokkur) => {
    const h = document.createElement("h3");
    h.className = "glaerusafn-hopur";
    h.textContent = flokkur.replace("/", " · ");
    const net = document.createElement("div");
    net.className = "glaerusafn-net";
    stokkar.forEach((s) => {
      const kort = document.createElement("button");
      kort.type = "button";
      kort.className = "glaerusafn-kort";
      if (s.mynd) {
        const m = document.createElement("img");
        m.src = s.mynd;
        m.alt = "";
        m.loading = "lazy";
        kort.appendChild(m);
      } else {
        const t = document.createElement("span");
        t.className = "glaerusafn-tom";
        t.textContent = "🗂️";
        kort.appendChild(t);
      }
      const texti = document.createElement("span");
      texti.className = "glaerusafn-texti";
      const titill = document.createElement("strong");
      titill.textContent = s.titill;
      const fj = document.createElement("small");
      fj.textContent = `${s.fjoldi} glærur`;
      texti.append(titill, fj);
      if (glaerusafnSpurningar[s.slug]) {
        const sp = document.createElement("span");
        sp.className = "glaerusafn-sp-merki";
        sp.textContent = "❓ Spurningar";
        sp.title = `Spurningar úr: ${glaerusafnSpurningar[s.slug].join(", ")}`;
        texti.appendChild(sp);
      }
      const lesid = lesidMerki(`glaerusafn-${s.slug}`);
      if (lesid) texti.appendChild(lesid);
      kort.appendChild(texti);
      kort.addEventListener("click", () => opnaGlaerusafn(s));
      const holf = document.createElement("div");
      holf.className = "glaerusafn-holf";
      holf.append(kort, byggjaGlaeruValtakka(s));
      net.appendChild(holf);
    });
    listi.append(h, net);
  });
}
async function opnaGlaerusafn(s) {
  let gogn;
  try {
    gogn = await (await fetch(`data/glaerusafn/${s.slug}.json`)).json();
  } catch (villa) {
    alert("Tókst ekki að opna glærusafnið.");
    return;
  }
  try {
    opnaVerkefni(`glaerusafn-${s.slug}`, { title: gogn.titill, slides: gogn.slides });
  } catch (villa) {
    // Varaleið ef eitthvað bregst í glæruskoðaranum: sama glærusafn á sjálfstæðu síðunni.
    console.error(villa);
    window.location.href = `glaerur.html#${s.slug}`;
    return;
  }
  glaerusafnOpid = s.slug;
  tilbakaFraGlaerum.textContent = "← Öll glærusöfn";
  synaOskaHnappa(s);
  faraBeintISpurningarBtn.hidden = true;
  afromISpurningar.hidden = true;
}
// --- Mitt val úr Glærum: nemandinn setur glærusafn í Verkefnin sín og/eða festir það á forsíðuna (Heim). ---
// users/{uid}.glaeruVerkefni.{slug} = tími og users/{uid}.glaeruFest.{slug} = tími (deleteField til að taka af).
// Þannig sér hann aðeins það sem hann valdi á Verkefni-síðunni og Heim, ekki öll ~300 glærusöfnin.
const GLAERU_MITT = "__mitt";
const glaeruVal = { verkefni: {}, fest: {}, hrada: {} };
let glaeruLesid = {}; // sjá "Búin(n) að lesa" neðar
const GLAERU_SVID = { verkefni: "glaeruVerkefni", fest: "glaeruFest", hrada: "glaeruHrada" };
const erGlaeraValin = (slug) => !!(glaeruVal.verkefni[slug] || glaeruVal.fest[slug] || glaeruVal.hrada[slug]);
// Verkefni (ID) sem eru í hraðapakka notandans vegna glærusafna sem hann valdi
function hradapakkaVerkefnaIds() {
  return new Set(Object.keys(glaeruVal.hrada).flatMap((slug) => glaerusafnSpVerkefni[slug] || []));
}
const GLAERU_VAL_TEXTI = {
  verkefni: [["＋ Verkefni", "Setja í Verkefnin mín"], ["✓ Í verkefnum", "Taka úr Verkefnunum mínum"]],
  fest: [["📌 Festa", "Festa á forsíðuna"], ["📌 Fest", "Taka af forsíðunni"]],
  hrada: [["⚡ Setja í hraðapakka", "Bæta spurningunum í Hraðaspurningarnar mínar"], ["⚡ Í hraðapakkanum", "Taka spurningarnar úr Hraðaspurningunum mínum"]]
};
function stillaGlaeruValtakka(b, tegund, slug) {
  const a = !!glaeruVal[tegund][slug];
  const [texti, titill] = GLAERU_VAL_TEXTI[tegund][a ? 1 : 0];
  b.textContent = texti;
  b.title = titill;
  b.classList.toggle("valid", a);
  b.setAttribute("aria-pressed", a ? "true" : "false");
}
function byggjaGlaeruValtakka(s) {
  const rod = document.createElement("div");
  rod.className = "glaerusafn-val";
  const tegundir = glaerusafnSpVerkefni[s.slug]?.length ? ["verkefni", "fest", "hrada"] : ["verkefni", "fest"];
  tegundir.forEach((tegund) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "glaerusafn-val-takki" + (tegund === "hrada" ? " hrada" : "");
    b.dataset.slug = s.slug;
    b.dataset.tegund = tegund;
    stillaGlaeruValtakka(b, tegund, s.slug);
    b.addEventListener("click", () => vixlaGlaeruVali(tegund, s.slug));
    rod.appendChild(b);
  });
  return rod;
}
async function vixlaGlaeruVali(tegund, slug) {
  if (!notandi) return;
  const svid = GLAERU_SVID[tegund];
  const adur = glaeruVal[tegund][slug];
  if (adur) delete glaeruVal[tegund][slug];
  else glaeruVal[tegund][slug] = Date.now();
  uppfaeraGlaeruVal();
  // Fjöldi spurninga í Hraðaspurningum (Spurningabankar) breytist
  if (tegund === "hrada") hladaVerkefnaListi().catch((villa) => console.error(villa));
  try {
    await updateDoc(doc(db, "users", notandi.uid), { [`${svid}.${slug}`]: adur ? deleteField() : Date.now() });
  } catch (villa) {
    console.error(villa);
    if (adur) glaeruVal[tegund][slug] = adur;
    else delete glaeruVal[tegund][slug];
    uppfaeraGlaeruVal();
    alert("Tókst ekki að vista valið. Reyndu aftur.");
  }
}
// Uppfærir alla staði sem sýna valið: takkana í Glærum, "Mitt val" síuna, Verkefni-síðuna og Heim
function uppfaeraGlaeruVal() {
  document.querySelectorAll(".glaerusafn-val-takki").forEach((b) => stillaGlaeruValtakka(b, b.dataset.tegund, b.dataset.slug));
  if (glaerusafnFlokkur === GLAERU_MITT && glaerusafnYfirlit) teiknaGlaerusafn();
  birtaMinarGlaerur();
  birtaFestarGlaerur();
}
// Valin glærusöfn í röð (nýjast valið fyrst) með upplýsingum úr index.json
async function valinGlaerusofn(tegund) {
  const slugs = Object.entries(glaeruVal[tegund]).sort((a, b) => b[1] - a[1]).map(([slug]) => slug);
  if (!slugs.length) return [];
  const yfirlit = await saekjaGlaerusafnYfirlit();
  const eftirSlug = new Map(yfirlit.stokkar.map((s) => [s.slug, s]));
  return slugs.map((slug) => eftirSlug.get(slug)).filter(Boolean);
}
function glaeruMynd(s, flokkur) {
  const m = document.createElement(s.mynd ? "img" : "div");
  m.className = flokkur;
  if (s.mynd) {
    m.src = s.mynd;
    m.alt = "";
    m.loading = "lazy";
  } else m.textContent = "🗂️";
  return m;
}
function takaAfTakki(texti, smella) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "mitt-efni-takaaf";
  b.title = texti;
  b.setAttribute("aria-label", texti);
  b.textContent = "✕";
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    smella();
  });
  return b;
}
// Verkefni-síðan: "Glærur sem ég valdi"
async function birtaMinarGlaerur() {
  const hluti = document.getElementById("vsGlaeruHluti");
  const listi = document.getElementById("vsGlaeruListi");
  if (!hluti) return;
  let valin = [];
  try {
    valin = await valinGlaerusofn("verkefni");
  } catch (villa) {
    console.error(villa);
  }
  listi.innerHTML = "";
  hluti.hidden = !valin.length;
  valin.forEach((s) => {
    const kort = document.createElement("article");
    kort.className = "vs-kort vs-glaeru-kort";
    kort.appendChild(glaeruMynd(s, "vs-glaeru-mynd"));
    const haus = document.createElement("div");
    haus.className = "vs-kort-haus";
    const titill = document.createElement("h3");
    titill.textContent = s.titill;
    haus.append(titill, takaAfTakki(`Taka ${s.titill} úr Verkefnunum mínum`, () => vixlaGlaeruVali("verkefni", s.slug)));
    const meta = document.createElement("p");
    meta.className = "vs-meta";
    meta.textContent = `${s.fjoldi} glærur · ${s.flokkur.replace("/", " · ")}${glaeruLesid[`glaerusafn-${s.slug}`] ? " · ✓ Lesið" : ""}`;
    const takkar = document.createElement("div");
    takkar.className = "vs-takkar";
    const spVid = (glaerusafnSpVerkefni[s.slug] || [])[0];
    if (spVid) takkar.appendChild(vsTakki("Spurningar →", "vs-adal", () => opnaSpurningarGlaerusafns(spVid)));
    takkar.appendChild(vsTakki("📖 Glærur", spVid ? "vs-auka" : "vs-adal", () => opnaGlaerusafn(s)));
    if (glaeruVal.hrada[s.slug]) {
      const sp = document.createElement("span");
      sp.className = "glaerusafn-sp-merki";
      sp.textContent = "⚡ Í hraðapakka";
      takkar.appendChild(sp);
    }
    kort.append(haus, meta, takkar);
    listi.appendChild(kort);
  });
}
async function opnaSpurningarGlaerusafns(vid) {
  try {
    const snap = await getDoc(doc(db, "verkefni", vid));
    if (!snap.exists()) throw new Error("Verkefni fannst ekki");
    opnaSpurningarBeint(vid, snap.data());
  } catch (villa) {
    console.error(villa);
    alert("Tókst ekki að opna spurningarnar.");
  }
}
// Heim: "Festar glærur"
async function birtaFestarGlaerur() {
  const hluti = document.getElementById("festarGlaerurSvaedi");
  const listi = document.getElementById("festarGlaerurListi");
  if (!hluti) return;
  let valin = [];
  try {
    valin = await valinGlaerusofn("fest");
  } catch (villa) {
    console.error(villa);
  }
  listi.innerHTML = "";
  hluti.hidden = !valin.length;
  valin.forEach((s) => {
    const kort = document.createElement("div");
    kort.className = "mitt-efni-kort festar-glaerur-kort";
    kort.tabIndex = 0;
    kort.setAttribute("role", "button");
    const texti = document.createElement("div");
    texti.className = "mitt-efni-texti";
    const titill = document.createElement("strong");
    titill.textContent = s.titill;
    const undir = document.createElement("span");
    undir.className = "mitt-efni-undir";
    undir.textContent = `${s.fjoldi} glærur${glaeruLesid[`glaerusafn-${s.slug}`] ? " · ✓ Lesið" : ""}`;
    texti.append(titill, undir);
    kort.append(glaeruMynd(s, "mitt-efni-mynd"), texti, takaAfTakki(`Taka ${s.titill} af forsíðunni`, () => vixlaGlaeruVali("fest", s.slug)));
    kort.addEventListener("click", () => opnaGlaerusafn(s));
    kort.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        opnaGlaerusafn(s);
      }
    });
    listi.appendChild(kort);
  });
}
document.getElementById("festarGlaerurAllar")?.addEventListener("click", () => betaFaraI("glaerusafn"));

// "Óska eftir spurningum" á hverju glærusafni: users/{uid}.spurningaOskir.{slug} = { titill, timi, afgreitt }.
// Þjálfarinn sér óskirnar efst á Notendur-flipanum í stjórnborðinu og merkir þær afgreiddar.
let spurningaOskir = {};
let oskaNafn = "";
let oskaStokkur = null; // { slug, titill } glærusafnsins sem er opið
const oskaHnappar = [...document.querySelectorAll(".oska-spurninga")];
const oskaKassi = document.getElementById("oskaSpurningaKassi");
function synaOskaHnappa(s) {
  oskaStokkur = s && notandi && !erAdminNotandi ? { slug: s.slug, titill: s.titill } : null;
  oskaHnappar.forEach((b) => (b.hidden = !oskaStokkur));
  oskaKassi.hidden = !oskaStokkur;
  if (!oskaStokkur) return;
  const komin = spurningaOskir[oskaStokkur.slug] && !spurningaOskir[oskaStokkur.slug].afgreitt;
  oskaHnappar.forEach((b) => {
    b.disabled = !!komin;
    b.textContent = komin ? "✓ Ósk um spurningar send" : "🙋 Óska eftir spurningum";
  });
}
// Tölvupóstur til þjálfarans: Apps Script-slóðin (án lykilorðs) er í meta/oskaPostur, sem stjórnborðið skrifar
// þegar póststillingarnar eru vistaðar. Aðgerðin "oskSpurninga" í Apps Script sendir AÐEINS á netfang eigandans.
// Bregðist sendingin er óskin samt skráð og sést á stjórnborðinu.
async function tilkynnaOsk(slug, titill) {
  if (lesHamur) return;
  try {
    const url = (await getDoc(doc(db, "meta", "oskaPostur"))).data()?.url;
    if (!url) return;
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ adgerd: "oskSpurninga", nemandi: oskaNafn, titill, slug })
    });
  } catch (villa) {
    console.warn("Póstur um ósk um spurningar sendist ekki", villa);
  }
}
oskaHnappar.forEach((b) =>
  b.addEventListener("click", async () => {
    if (!oskaStokkur || !notandi) return;
    const { slug, titill } = oskaStokkur;
    oskaHnappar.forEach((x) => (x.disabled = true));
    try {
      await updateDoc(doc(db, "users", notandi.uid), {
        [`spurningaOskir.${slug}`]: { titill, timi: serverTimestamp(), afgreitt: false }
      });
      spurningaOskir[slug] = { titill, afgreitt: false };
      synaOskaHnappa({ slug, titill });
      tilkynnaOsk(slug, titill);
    } catch (villa) {
      console.error(villa);
      oskaHnappar.forEach((x) => (x.disabled = false));
      alert("Tókst ekki að senda óskina. Prófaðu aftur.");
    }
  })
);
document.getElementById("glaerusafnLeit").addEventListener("input", () => glaerusafnYfirlit && teiknaGlaerusafn());

// --- Búin(n) að lesa: nemandinn merkir sjálfur við lesefni sem hann hefur lesið. ---
// users/{uid}.glaeruLesid.{verkefniId} = tími (glærusöfn: "glaerusafn-<slug>"; deleteField til að taka af).
let lesefniOpid = null; // verkefniId lesefnisins sem er opið í glæruskoðaranum
const lesidHnappar = [...document.querySelectorAll(".lesid-takki")];
function stillaLesidHnappa() {
  const a = !!glaeruLesid[lesefniOpid];
  const lesinn = notandaKyn === "kk" ? "Búinn að lesa" : notandaKyn === "kvk" ? "Búin að lesa" : "Búin(n) að lesa";
  lesidHnappar.forEach((b) => {
    b.hidden = !notandi || !lesefniOpid;
    b.textContent = a ? `✓ ${lesinn}` : "Merkja sem lesið";
    b.title = a ? "Taka merkinguna af" : "";
    b.classList.toggle("lesid", a);
    b.setAttribute("aria-pressed", a ? "true" : "false");
  });
}
function lesidMerki(vid) {
  if (!glaeruLesid[vid]) return null;
  const m = document.createElement("span");
  m.className = "vs-merki lokid lesid-merki";
  m.textContent = "✓ Lesið";
  return m;
}
function endurteiknaLesid() {
  stillaLesidHnappa();
  if (glaerusafnYfirlit && glaerusafnFlokkarTeiknadir) teiknaGlaerusafn();
  birtaMinarGlaerur();
  birtaFestarGlaerur();
  hladaVerkefnaListi().catch((villa) => console.error(villa));
}
lesidHnappar.forEach((b) =>
  b.addEventListener("click", async () => {
    const vid = lesefniOpid;
    if (!notandi || !vid || lesHamur) return;
    const adur = glaeruLesid[vid];
    if (adur) delete glaeruLesid[vid];
    else glaeruLesid[vid] = Date.now();
    endurteiknaLesid();
    try {
      await updateDoc(doc(db, "users", notandi.uid), { [`glaeruLesid.${vid}`]: adur ? deleteField() : Date.now() });
    } catch (villa) {
      console.error(villa);
      if (adur) glaeruLesid[vid] = adur;
      else delete glaeruLesid[vid];
      endurteiknaLesid();
      alert("Tókst ekki að vista merkinguna. Reyndu aftur.");
    }
  })
);

// --- Skráning á glæruáhorfi: users/{uid}.glaerurOpnad.{verkefniId} = { fjoldi, sidast, af, lengst } ---
// fjoldi/sidast: 1 skrif við hverja opnun. lengst: lengsta glæra sem sást (meira en hálf á skjánum, eða á
// heilskjá) - skrifað einu sinni þegar farið er úr glærunum, og aðeins ef viðkomandi komst lengra en áður.
let glaeruSkraning = null; // { vid, lengst, af, athugari }
const glaeruLengstSkrad = {}; // verkefniId -> lengst skráð
function byrjaGlaeruSkraningu(vid, fjoldiGlaera) {
  ljukaGlaeruSkraningu();
  if (!notandi || erAdminNotandi || !vid) return;
  updateDoc(doc(db, "users", notandi.uid), {
    [`glaerurOpnad.${vid}.fjoldi`]: increment(1),
    [`glaerurOpnad.${vid}.sidast`]: serverTimestamp(),
    [`glaerurOpnad.${vid}.af`]: fjoldiGlaera
  }).catch((villa) => console.error(villa));
  // Hve langt er komið vistast líka jafnóðum (á 2 mín fresti, aðeins ef komið er lengra) svo það sjáist
  // á stjórnborðinu á meðan nemandinn er enn að lesa - ekki bara þegar hann fer úr glærunum.
  glaeruSkraning = { vid, lengst: 0, af: fjoldiGlaera, athugari: null, timi: setInterval(vistaGlaeruLengst, 2 * 60 * 1000) };
  if (!fjoldiGlaera || !("IntersectionObserver" in window)) return;
  const kort = [...glaerurInnihald.querySelectorAll(".glaera-kort")];
  // Glæra telst séð þegar hún nær upp í efri 60% skjásins - óháð hæð hennar. (Áður: helmingur glærunnar
  // sýnilegur, sem næst aldrei á síma þegar glæra með löngum texta er hærri en tveir skjáir.)
  const athugari = new IntersectionObserver(
    (faerslur) => faerslur.forEach((f) => { if (f.isIntersecting) merkjaGlaeruSed(kort.indexOf(f.target) + 1); }),
    { rootMargin: "0px 0px -40% 0px", threshold: 0 }
  );
  kort.forEach((k) => athugari.observe(k));
  glaeruSkraning.athugari = athugari;
}
function merkjaGlaeruSed(nr) {
  if (glaeruSkraning && nr > glaeruSkraning.lengst) glaeruSkraning.lengst = nr;
}
function vistaGlaeruLengst() {
  const sk = glaeruSkraning;
  if (!sk || !notandi || sk.lengst <= (glaeruLengstSkrad[sk.vid] || 0)) return;
  glaeruLengstSkrad[sk.vid] = sk.lengst;
  updateDoc(doc(db, "users", notandi.uid), { [`glaerurOpnad.${sk.vid}.lengst`]: sk.lengst }).catch((villa) => console.error(villa));
}
function ljukaGlaeruSkraningu() {
  if (!glaeruSkraning) return;
  vistaGlaeruLengst();
  glaeruSkraning.athugari?.disconnect();
  clearInterval(glaeruSkraning.timi);
  glaeruSkraning = null;
}
// Flipa lokað / farið í annað forrit: vista hve langt var komið (skráningin heldur áfram ef komið er aftur).
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") vistaGlaeruLengst();
});

function synaHeilskjaGlaeru() {
  const glaera = heilskjaGlaerur[heilskjaIndex];
  if (!glaera) return;
  merkjaGlaeruSed(heilskjaIndex + 1);

  if (glaera.image) {
    heilskjaMynd.src = glaera.image;
    heilskjaMynd.alt = glaera.title;
    heilskjaMynd.hidden = false;
  } else {
    heilskjaMynd.hidden = true;
  }

  heilskjaTitill.textContent = glaera.title;
  heilskjaTexti.textContent = glaera.body;
  heilskjaTalning.textContent = `${heilskjaIndex + 1} / ${heilskjaGlaerur.length}`;
  heilskjaAfturBtn.disabled = heilskjaIndex === 0;
  heilskjaAframBtn.disabled = heilskjaIndex === heilskjaGlaerur.length - 1;
}

heilskjaBtn.addEventListener("click", async () => {
  // Ef upprunalega .pptx skjalið er birt (sjá opnaVerkefni), heilskjáum við
  // sjálft iframe-ið í staðinn fyrir eigin skyggnuyfirlag.
  if (pptxIframe) {
    try {
      await pptxIframe.requestFullscreen?.();
    } catch {
      // Heilskjá ekki studd/leyfð.
    }
    return;
  }

  if (heilskjaGlaerur.length === 0) return;
  heilskjaIndex = 0;
  synaHeilskjaGlaeru();
  heilskjaSvaedi.hidden = false;
  try {
    await heilskjaSvaedi.requestFullscreen?.();
  } catch {
    // Heilskjá ekki studd/leyfð - skjárinn er samt sýnilegur sem yfirlag.
  }
});

function lokaHeilskja() {
  heilskjaSvaedi.hidden = true;
  if (document.fullscreenElement) document.exitFullscreen();
}

lokaHeilskjaBtn.addEventListener("click", lokaHeilskja);
document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement) heilskjaSvaedi.hidden = true;
});

heilskjaAfturBtn.addEventListener("click", () => {
  if (heilskjaIndex > 0) {
    heilskjaIndex--;
    synaHeilskjaGlaeru();
  }
});

heilskjaAframBtn.addEventListener("click", () => {
  if (heilskjaIndex < heilskjaGlaerur.length - 1) {
    heilskjaIndex++;
    synaHeilskjaGlaeru();
  }
});

document.addEventListener("keydown", (e) => {
  if (heilskjaSvaedi.hidden) return;
  if (e.key === "ArrowRight") heilskjaAframBtn.click();
  if (e.key === "ArrowLeft") heilskjaAfturBtn.click();
  if (e.key === "Escape") lokaHeilskja();
});

function faraISpurningarFraGlaerum() {
  spurningaTitill.textContent = verkefnaTitill.textContent;
  synaSvaedi("spurningar");
  hladaSpurningum();
  hladaMinumStodum();
}
afromISpurningar.addEventListener("click", faraISpurningarFraGlaerum);
faraBeintISpurningarBtn.addEventListener("click", faraISpurningarFraGlaerum);

// --- Lestrarsparnaður (Firestore rukkar fyrir hvern lesinn skjal) ---
// Allar virkar spurningar (um 1.200) eru geymdar í vafranum í hálftíma í stað
// þess að vera lesnar upp á nýtt við hverja innhleðslu og hvert verkefni. Admin
// sér alltaf ferskar spurningar. Svöruðu-spurninga-listinn er sóttur
// stigvaxandi: aðeins ný svör frá síðustu heimsókn eru lesin.
const SPURNINGA_GEYMSLA_LYKILL = "gb_virkar_spurningar_v1";
try {
  // Gamla geymslan (allar spurningar í einu) er ekki lengur notuð nema yfirlitsskjalið vanti - hún tók mikið pláss.
  if (!localStorage.getItem("gb_spurningayfirlit_v1")) localStorage.removeItem(SPURNINGA_GEYMSLA_LYKILL);
} catch (villa) {
  console.warn(villa);
}
const SPURNINGA_GEYMSLA_MS = 30 * 60 * 1000;
let virkarSpurningarMinni = null;

function thjappaSpurningu(gogn) {
  const ut = {};
  for (const [k, v] of Object.entries(gogn)) ut[k] = v && typeof v.toMillis === "function" ? { __ms: v.toMillis() } : v;
  return ut;
}

function endurlifgaSpurningu(gogn) {
  const ut = {};
  for (const [k, v] of Object.entries(gogn)) {
    ut[k] = v && typeof v === "object" && "__ms" in v ? { toMillis: () => v.__ms, toDate: () => new Date(v.__ms) } : v;
  }
  return ut;
}

async function saekjaVirkarSpurningar() {
  if (virkarSpurningarMinni && Date.now() - virkarSpurningarMinni.t < SPURNINGA_GEYMSLA_MS) return virkarSpurningarMinni.docs;
  try {
    const c = JSON.parse(localStorage.getItem(SPURNINGA_GEYMSLA_LYKILL) || "null");
    if (c && Date.now() - c.t < SPURNINGA_GEYMSLA_MS) {
      const docs = c.d.map(([id, g]) => {
        const gogn = endurlifgaSpurningu(g);
        return { id, data: () => gogn };
      });
      virkarSpurningarMinni = { t: c.t, docs };
      return docs;
    }
  } catch (villa) {
    console.warn(villa);
  }
  const snap = await getDocs(query(collection(db, "questions"), where("active", "==", true)));
  virkarSpurningarMinni = { t: Date.now(), docs: snap.docs };
  try {
    localStorage.setItem(
      SPURNINGA_GEYMSLA_LYKILL,
      JSON.stringify({ t: Date.now(), d: snap.docs.map((d) => [d.id, thjappaSpurningu(d.data())]) })
    );
  } catch (villa) {
    console.warn(villa);
  }
  return snap.docs;
}

// Yfirlit yfir virkar spurningar (spurningaID -> verkefniID) - eitt lítið skjal (meta/virkarSpurningar)
// sem admin heldur uppfærðu. Verkefnalistinn þarf bara fjöldann, svo nemendur sækja ekki allar
// spurningarnar fyrr en þeir opna verkefni (sjá saekjaVirkarVerkefnis).
const YFIRLIT_GEYMSLA_LYKILL = "gb_spurningayfirlit_v1";
let spurningaYfirlitMinni = null;
async function saekjaSpurningaYfirlit() {
  if (spurningaYfirlitMinni && Date.now() - spurningaYfirlitMinni.t < SPURNINGA_GEYMSLA_MS) return spurningaYfirlitMinni.map;
  try {
    const c = JSON.parse(localStorage.getItem(YFIRLIT_GEYMSLA_LYKILL) || "null");
    if (c && Date.now() - c.t < SPURNINGA_GEYMSLA_MS) {
      spurningaYfirlitMinni = { t: c.t, map: c.m };
      return c.m;
    }
  } catch (villa) {
    console.warn(villa);
  }
  let map;
  const snap = await getDoc(doc(db, "meta", "virkarSpurningar")).catch(() => null);
  if (snap && snap.exists()) {
    map = snap.data().spurningar || {};
  } else {
    // Yfirlitið er ekki til ennþá - reikna það úr öllum virkum spurningum (hægara).
    map = {};
    (await saekjaVirkarSpurningar()).forEach((d) => (map[d.id] = d.data().verkefniId));
  }
  spurningaYfirlitMinni = { t: Date.now(), map };
  try {
    localStorage.setItem(YFIRLIT_GEYMSLA_LYKILL, JSON.stringify({ t: Date.now(), m: map }));
  } catch (villa) {
    console.warn(villa);
  }
  return map;
}

// Virkar spurningar EINS verkefnis, geymdar í vafranum í 30 mín.
const verkefnaSpurningarMinni = new Map();
async function saekjaVirkarVerkefnis(verkefniId) {
  const minni = verkefnaSpurningarMinni.get(verkefniId);
  if (minni && Date.now() - minni.t < SPURNINGA_GEYMSLA_MS) return minni.docs;
  const lykill = `gb_vspurn_v1_${verkefniId}`;
  try {
    const c = JSON.parse(localStorage.getItem(lykill) || "null");
    if (c && Date.now() - c.t < SPURNINGA_GEYMSLA_MS) {
      const docs = c.d.map(([id, g]) => {
        const gogn = endurlifgaSpurningu(g);
        return { id, data: () => gogn };
      });
      verkefnaSpurningarMinni.set(verkefniId, { t: c.t, docs });
      return docs;
    }
  } catch (villa) {
    console.warn(villa);
  }
  // Pakkinn (js/nemapakki.js) geymir spurningarnar þegar. Aðeins það sem vantar í hann er sótt, í stað alls verkefnisins.
  const pakki = await nemapakkiFljott(6000);
  if (pakki) {
    const ids = Object.entries(await saekjaSpurningaYfirlit()).filter(([, v]) => v === verkefniId).map(([id]) => id);
    const vantar = ids.filter((id) => !pakki.has(id)), sott = new Map();
    for (let i = 0; i < vantar.length; i += 30) {
      const s = await getDocs(query(collection(db, "questions"), where(documentId(), "in", vantar.slice(i, i + 30))));
      s.forEach((d) => d.data().active === true && sott.set(d.id, d.data()));
    }
    const docs = ids.map((id) => [id, pakki.get(id) || sott.get(id)]).filter(([, g]) => g && g.verkefniId === verkefniId).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([id, g]) => ({ id, data: () => g }));
    if (docs.length) {
      verkefnaSpurningarMinni.set(verkefniId, { t: Date.now(), docs });
      return docs;
    }
  }
  const snap = await getDocs(
    query(collection(db, "questions"), where("verkefniId", "==", verkefniId), where("active", "==", true))
  );
  verkefnaSpurningarMinni.set(verkefniId, { t: Date.now(), docs: snap.docs });
  try {
    localStorage.setItem(lykill, JSON.stringify({ t: Date.now(), d: snap.docs.map((d) => [d.id, thjappaSpurningu(d.data())]) }));
  } catch (villa) {
    console.warn(villa);
  }
  return snap.docs;
}

// Spurningar eins verkefnis: virkar úr geymslunni fyrir nemendur, allar (líka
// óvirkar) beint úr gagnagrunninum fyrir admin.
async function saekjaSpurningarVerkefnis(verkefniId) {
  if (erAdminNotandi) {
    // Úr spurningasafninu í vafranum - aðeins breyttar spurningar sóttar (sjá js/spurningaGeymsla.js).
    return spurningaSnap(await samstillaSpurningasafn(), (g) => g.verkefniId === verkefniId).docs;
  }
  return saekjaVirkarVerkefnis(verkefniId);
}

let sidastiNotandaGogn = null;
// Heldur staðbundna afritinu af teljurunum réttu jafnóðum og svarað er, svo "Þú hefur svarað ..."
// textinn þurfi ekki að lesa notendaskjalið aftur eftir hvert svar.
function beitaStodu(verkefniId, { svarad = 0, pass = 0, rett = 0 }) {
  if (!sidastiNotandaGogn || !verkefniId) return;
  const g = sidastiNotandaGogn;
  g.fjoldiSvarad = (g.fjoldiSvarad || 0) + svarad;
  g.verkefnaStada = g.verkefnaStada || {};
  const b = (g.verkefnaStada[verkefniId] = g.verkefnaStada[verkefniId] || {});
  b.svarad = (b.svarad || 0) + svarad;
  b.pass = (b.pass || 0) + pass;
  b.rett = (b.rett || 0) + rett;
}
async function saekjaSvaradIds() {
  if (!notandi) return new Set();
  const lykill = `gb_svorud_${notandi.uid}`;
  const notandaSnap = await getDoc(doc(db, "users", notandi.uid));
  sidastiNotandaGogn = notandaSnap.data() || {};
  const vantar = sidastiNotandaGogn.fjoldiSvarad || 0;
  let geymt = null;
  try {
    geymt = JSON.parse(localStorage.getItem(lykill) || "null");
  } catch (villa) {
    console.warn(villa);
  }
  let ids;
  let sidast = 0;
  // fravik = (fjöldi vistaðra svara) - (teljarinn) við síðustu fullu lesningu. Teljarinn getur verið
  // varanlega einu frá (t.d. Júlía: 445 svör en teljari 444) - áður las þá hver hleðsla ÖLL svörin
  // aftur (~450 lestrar í hvert sinn). Nú er full lesning aðeins gerð þegar frávikið breytist.
  let fravik = 0;
  if (geymt && Array.isArray(geymt.ids)) {
    ids = new Set(geymt.ids);
    sidast = geymt.sidast || 0;
    const nytt = await getDocs(
      query(collection(db, "users", notandi.uid, "attempts"), where("answeredAt", ">", Timestamp.fromMillis(sidast)))
    );
    nytt.forEach((d) => {
      ids.add(d.id);
      sidast = Math.max(sidast, d.data().answeredAt?.toMillis?.() ?? 0);
    });
    // Fjöldinn stemmir ekki við teljarann (t.d. "byrja aftur" á öðru tæki) - sækja allt.
    // Svörin eru talin fyrst (1 lestur), því oftast er það teljarinn sem er á eftir en ekki svörin.
    fravik = geymt.fravik || 0;
    if (ids.size - vantar !== fravik) {
      const fjoldi = (await getCountFromServer(collection(db, "users", notandi.uid, "attempts"))).data().count;
      if (fjoldi === ids.size) fravik = ids.size - vantar;
      else ids = null;
    }
  }
  if (!ids) {
    const allt = await getDocs(collection(db, "users", notandi.uid, "attempts"));
    ids = new Set(allt.docs.map((d) => d.id));
    sidast = allt.docs.reduce((m, d) => Math.max(m, d.data().answeredAt?.toMillis?.() ?? 0), 0);
    fravik = ids.size - vantar;
  }
  try {
    localStorage.setItem(lykill, JSON.stringify({ ids: [...ids], sidast, fravik }));
  } catch (villa) {
    console.warn(villa);
  }
  return ids;
}

// Eftir "Gera aftur": fjarlægir eydd svör úr staðbundna afritinu svo næsta hleðsla þurfi ekki að lesa öll svörin.
function fjarlaegjaUrSvorudGeymslu(eyddIds, fjoldiEytt) {
  if (!notandi) return;
  const lykill = `gb_svorud_${notandi.uid}`;
  try {
    const geymt = JSON.parse(localStorage.getItem(lykill) || "null");
    if (!geymt || !Array.isArray(geymt.ids)) return;
    const eydd = new Set(eyddIds);
    const ids = geymt.ids.filter((id) => !eydd.has(id));
    // Teljarinn lækkar um fjoldiEytt og svörin um (geymt.ids.length - ids.length) - frávikið leiðréttist eftir því.
    const fravik = (geymt.fravik || 0) - (geymt.ids.length - ids.length) + fjoldiEytt;
    localStorage.setItem(lykill, JSON.stringify({ ids, sidast: geymt.sidast, fravik }));
  } catch (villa) {
    console.warn(villa);
  }
}

// Svör notandans (spurningaID -> svar) geymd í vafranum; aðeins ný svör eru sótt (answeredAt > síðast).
// Svör sem hafa verið tekin út ("Gera aftur") eru síuð burt með saekjaSvaradIds (sem er alltaf rétt).
async function saekjaSvorNotanda() {
  const lykill = `gb_svoratexti_${notandi.uid}`;
  let geymt = null;
  try {
    geymt = JSON.parse(localStorage.getItem(lykill) || "null");
  } catch (villa) {
    console.warn(villa);
  }
  const svor = new Map(Object.entries(geymt?.svor || {}));
  let sidast = geymt?.sidast || 0;
  const [nytt, gildIds] = await Promise.all([
    getDocs(query(collection(db, "users", notandi.uid, "attempts"), where("answeredAt", ">", Timestamp.fromMillis(sidast)))),
    saekjaSvaradIds()
  ]);
  nytt.forEach((d) => {
    svor.set(d.id, d.data().svar);
    sidast = Math.max(sidast, d.data().answeredAt?.toMillis?.() ?? 0);
  });
  [...svor.keys()].forEach((id) => { if (!gildIds.has(id)) svor.delete(id); });
  // Svar sem vantar (t.d. eldra en afritið en ekki í því) - sækja þau sérstaklega.
  const vantar = [...gildIds].filter((id) => !svor.has(id));
  for (let i = 0; i < vantar.length; i += 30) {
    const snap = await getDocs(query(collection(db, "users", notandi.uid, "attempts"), where(documentId(), "in", vantar.slice(i, i + 30))));
    snap.forEach((d) => svor.set(d.id, d.data().svar));
  }
  try {
    localStorage.setItem(lykill, JSON.stringify({ sidast, svor: Object.fromEntries(svor) }));
  } catch (villa) {
    console.warn(villa);
  }
  return svor;
}

// Rétt svör (answers/{id}) geymd í vafranum í sólarhring - þau breytast sjaldan (ný samþykkt svör frá
// admin skila sér innan sólarhrings). Aðeins þau sem vantar eru sótt. Eitt sameiginlegt minni svo
// samhliða köll (mörg spurningakort í einu) skrifi ekki yfir hvert annað.
const RETT_SVOR_LYKILL = "gb_rett_svor_v2";
const RETT_SVOR_MS = 24 * 3600 * 1000;
let rettSvorMinni = null;
function rettSvorGeymsla() {
  if (rettSvorMinni && Date.now() - rettSvorMinni.t < RETT_SVOR_MS) return rettSvorMinni;
  try {
    const c = JSON.parse(localStorage.getItem(RETT_SVOR_LYKILL) || "null");
    if (c && Date.now() - c.t < RETT_SVOR_MS) return (rettSvorMinni = c);
  } catch (villa) {
    console.warn(villa);
  }
  return (rettSvorMinni = { t: Date.now(), s: {} });
}
async function saekjaRettSvor(ids) {
  const geymt = rettSvorGeymsla();
  const vantar = [...new Set(ids)].filter((id) => !(id in geymt.s));
  for (let i = 0; i < vantar.length; i += 30) {
    // Stakar getDoc-beiðnir: reglurnar fyrir answers athuga hvert skjal fyrir sig (exists á attempts).
    const biti = vantar.slice(i, i + 30);
    const snaps = await Promise.all(biti.map((id) => getDoc(doc(db, "answers", id)).catch(() => null)));
    snaps.forEach((sn, k) => {
      if (sn && sn.exists()) geymt.s[biti[k]] = sn.data().correctAnswers || [];
    });
  }
  if (vantar.length) {
    try {
      localStorage.setItem(RETT_SVOR_LYKILL, JSON.stringify(geymt));
    } catch (villa) {
      console.warn(villa);
    }
  }
  return new Map(ids.map((id) => [id, geymt.s[id] || []]));
}

const HEIMSALFUR = ["Evrópa", "Asía", "Afríka", "Norður-Ameríka", "Suður-Ameríka", "Eyjaálfa"];
// Sama sía nýtist fleiri verkefnum: spurningar með reitinn "undirflokkur" (t.d. Grísku og rómversku guðirnir)
const UNDIRFLOKKAR = ["Grísku guðirnir", "Rómversku guðirnir", "Bæði saman"];
const SIU_GILDI = [...HEIMSALFUR, ...UNDIRFLOKKAR];
const siuGildi = (d) => d.data().undirflokkur || d.data().heimsalfa;
function lesaHeimsalfu(verkefniId) {
  try {
    const v = localStorage.getItem(`gb_heimsalfa_${verkefniId}`) || "";
    return SIU_GILDI.includes(v) ? v : "";
  } catch (villa) {
    return "";
  }
}

function byggjaHeimsalfuSiur(docs) {
  const talning = new Map();
  docs.forEach((d) => {
    const a = siuGildi(d);
    if (a) talning.set(a, (talning.get(a) || 0) + 1);
  });
  // Aðeins í verkefni þar sem spurningarnar hafa heimsálfu (ekki Hraðaspurningar eða "Hver er").
  heimsalfaSiur.hidden = talning.size === 0 || valdVerkefniErHrada || !!valdHverErFlokkur;
  heimsalfaSiur.innerHTML = "";
  if (heimsalfaSiur.hidden) return;
  if (valdHeimsalfa && !talning.has(valdHeimsalfa)) valdHeimsalfa = "";
  const val = [["", "Allar", docs.length], ...SIU_GILDI.filter((a) => talning.has(a)).map((a) => [a, a, talning.get(a)])];
  val.forEach(([gildi, nafn, fjoldi]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "heimsalfa-takki" + (gildi === valdHeimsalfa ? " virkur" : "");
    b.setAttribute("aria-pressed", String(gildi === valdHeimsalfa));
    b.innerHTML = `<span></span><b>${fjoldi}</b>`;
    b.firstChild.textContent = nafn;
    b.addEventListener("click", () => {
      if (gildi === valdHeimsalfa) return;
      valdHeimsalfa = gildi;
      try {
        localStorage.setItem(`gb_heimsalfa_${valdVerkefniId}`, gildi);
      } catch (villa) {
        console.warn(villa);
      }
      hladaSpurningum();
    });
    heimsalfaSiur.appendChild(b);
  });
}

// Skráir hvaða verkefni nemendur opna í spurningum: users/{uid}.verkefniOpnud.{verkefniId} = { fjoldi, sidast }.
// "_rangar" = "Rangt svaraðar spurningar". Sama verkefni telst mest einu sinni á 10 mín (1 skrif).
const verkefniSidastSkrad = {};
function skraVerkefniOpnad(vid) {
  if (!notandi || erAdminNotandi || !vid) return;
  if (Date.now() - (verkefniSidastSkrad[vid] || 0) < 10 * 60 * 1000) return;
  verkefniSidastSkrad[vid] = Date.now();
  updateDoc(doc(db, "users", notandi.uid), {
    [`verkefniOpnud.${vid}.fjoldi`]: increment(1),
    [`verkefniOpnud.${vid}.sidast`]: serverTimestamp()
  }).catch((villa) => console.error(villa));
}

async function hladaSpurningum(hoppaIOsvaradar = false) {
  skraVerkefniOpnad(valdVerkefniId);
  spurningaListi.innerHTML = skeletonKort(5, 1);
  siduflettingarEfri.hidden = true;
  siduflettingar.hidden = true;

  // Admin sér líka óvirkar spurningar (forskoðun) - allir aðrir bara virkar.
  let spurningaDocs = await saekjaSpurningarVerkefnis(valdVerkefniId);
  if (valdHverErFlokkur) {
    spurningaDocs = spurningaDocs.filter((d) => valdHverErFlokkur.textar.includes(d.data().text));
    if (valdHverErFlokkur.adminEingongu && erKennileitaYfirferd()) hreinsaUtrunninMerki(spurningaDocs);
  }
  if (valdVerkefniErHrada && notandi && !erAdminNotandi) {
    await saekjaGlaerusafnYfirlit().catch(() => null);
    const verkefnaSnap = await saekjaVerkefnayfirlit();
    const aukaVerkefniIds = uthlutadVerkefniFyrirNotanda(verkefnaSnap.docs).map((d) => d.id);
    if (aukaVerkefniIds.length > 0) {
      const aukaSpurningar = await Promise.all(aukaVerkefniIds.map((vid) => saekjaVirkarVerkefnis(vid)));
      spurningaDocs = spurningaDocs.concat(aukaSpurningar.flat());
    }
  }

  svaradIdSett = await saekjaSvaradIds();

  // Höfuðborgir heimsins: hægt að velja heimsálfu (reiturinn "heimsalfa" á spurningunum).
  byggjaHeimsalfuSiur(spurningaDocs);
  if (valdHeimsalfa && !heimsalfaSiur.hidden) spurningaDocs = spurningaDocs.filter((d) => siuGildi(d) === valdHeimsalfa);

  // Aðeins hægt að "byrja aftur" innan eins verkefnis - ekki á rangar-spurningar
  // yfirlitinu (valdVerkefniId er þá null), ekki fyrir gesti og aldrei í prófi sem þjálfarinn fer yfir
  // (það myndi eyða svörunum).
  const varHandvirkt = valdVerkefniErHandvirkt;
  valdVerkefniErHandvirkt = spurningaDocs.some((d) => d.data().handvirk);
  byrjaAfturBtn.hidden = !notandi || valdVerkefniId === null || valdVerkefniErHandvirkt;
  // Stöðulínan (hladaMinumStodum) gæti hafa keyrt áður en vitað var hvort þetta er próf - endurtaka hana.
  if (varHandvirkt !== valdVerkefniErHandvirkt) hladaMinumStodum();

  if (spurningaDocs.length === 0) {
    allarSpurningaskjol = [];
    spurningaListi.innerHTML = "<p>Engar virkar spurningar í þessu verkefni eins og er.</p>";
    return;
  }

  allarSpurningaskjol = spurningaDocs.slice().sort((a, b) => {
    const ta = a.data().createdAt?.toMillis?.() ?? 0;
    const tb = b.data().createdAt?.toMillis?.() ?? 0;
    return ta - tb;
  });

  // Próf sem þjálfarinn fer yfir: öll spurningin á einni síðu með einum "Skila prófi" takka neðst.
  if (valdVerkefniErHandvirkt) {
    allarSpurningaskjol.sort((a, b) => (a.id < b.id ? -1 : 1));
    birtaProfForm();
    return;
  }

  spurningaSida = 0;
  if (valdVerkefniErHrada) hladaMinumStodum();

  // Hver er: óséðar myndir fyrst, í tilviljunarkenndri röð.
  if (valdHverErFlokkur) {
    for (let i = allarSpurningaskjol.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allarSpurningaskjol[i], allarSpurningaskjol[j]] = [allarSpurningaskjol[j], allarSpurningaskjol[i]];
    }
    allarSpurningaskjol.sort((a, b) => svaradIdSett.has(a.id) - svaradIdSett.has(b.id));
  }

  // Nemendur fá eina spurningu í einu (sjá birtaEinaSpurningu).
  if (einnHamur()) {
    await hladaEndurtokuStodu();
    birtaEinaSpurningu();
    return;
  }

  // Verkefni opnast beint á fyrstu spurningunni sem
  // notandinn á eftir að svara - síðan sem hún er á og skrunað að henni.
  let hoppaIndex = -1;
  if (hoppaIOsvaradar) {
    hoppaIndex = allarSpurningaskjol.findIndex((d) => !svaradIdSett.has(d.id));
    if (hoppaIndex > 0) spurningaSida = Math.floor(hoppaIndex / spurningaBunkastaerd);
  }
  synaSpurningaSidu();
  if (hoppaIndex > 0) {
    const korti = spurningaListi.children[hoppaIndex % spurningaBunkastaerd];
    if (korti) {
      // synaSvaedi skrunar líka (á efst á listann) - bíðum aðeins svo þessi vinni.
      setTimeout(() => {
        korti.scrollIntoView({ behavior: "smooth", block: "center" });
        korti.classList.add("naest-osvarad");
        setTimeout(() => korti.classList.remove("naest-osvarad"), 2500);
      }, 350);
    }
  }
}

function fjoldiSidna() {
  return Math.max(1, Math.ceil(allarSpurningaskjol.length / spurningaBunkastaerd));
}

function synaSpurningaSidu() {
  const heild = fjoldiSidna();
  spurningaSida = Math.min(Math.max(spurningaSida, 0), heild - 1);

  const upphaf = spurningaSida * spurningaBunkastaerd;
  const siduskjol = allarSpurningaskjol.slice(upphaf, upphaf + spurningaBunkastaerd);

  spurningaListi.innerHTML = "";
  siduskjol.forEach((qDoc) => {
    const spurning = qDoc.data();
    const korti = byggjaSpurningaKort(qDoc.id, spurning, svaradIdSett.has(qDoc.id));
    spurningaListi.appendChild(korti);
  });

  const synaFlettingar = heild > 1;
  siduflettingarEfri.hidden = !synaFlettingar;
  siduflettingar.hidden = !synaFlettingar;

  if (synaFlettingar) {
    const texti = `Síða ${spurningaSida + 1} af ${heild}`;
    siduTalningEfri.textContent = texti;
    siduTalning.textContent = texti;

    const aFyrstuSidu = spurningaSida === 0;
    const aSidustuSidu = spurningaSida === heild - 1;
    fyrriSidaBtnEfri.disabled = aFyrstuSidu;
    fyrriSidaBtn.disabled = aFyrstuSidu;
    naestaSidaBtnEfri.disabled = aSidustuSidu;
    naestaSidaBtn.disabled = aSidustuSidu;
  }
}

function faraASidu(delta) {
  spurningaSida += delta;
  synaSpurningaSidu();
  spurningaListi.scrollIntoView({ behavior: "smooth", block: "start" });
}

fyrriSidaBtnEfri.addEventListener("click", () => faraASidu(-1));
naestaSidaBtnEfri.addEventListener("click", () => faraASidu(1));
fyrriSidaBtn.addEventListener("click", () => faraASidu(-1));
naestaSidaBtn.addEventListener("click", () => faraASidu(1));

// Stokkar röð spurninganna af handahófi (Fisher-Yates) og byrjar á fyrstu síðu
// aftur - hrein staðbundin umröðun, engin Firestore-skrif.
function stokkaSpurningar() {
  for (let i = allarSpurningaskjol.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [allarSpurningaskjol[i], allarSpurningaskjol[j]] = [allarSpurningaskjol[j], allarSpurningaskjol[i]];
  }
  spurningaSida = 0;
  birtaSpurningar();
}
stokkaSpurningarBtn.addEventListener("click", stokkaSpurningar);

// Eyðir öllum tilraunum notandans fyrir spurningarnar í núverandi verkefni
// (öllum í einu, ekki bara stökum röngum svörum - heldur upphaflega
// tilganginum með að svör séu óbreytanleg eftir á) svo hægt sé að svara
// þeim aftur, og dregur frá samtölunum á users/{uid} til samræmis.
// Ver gegn tvísmelli: aðgerðin les margar tilraunir eitt og eitt og tekur
// nokkrar sekúndur - önnur keyrsla á meðan hefði dregið sömu svör tvisvar frá
// samtölunum (svo fjöldi svara varð neikvæður).
let byrjaAftur_ikeyrslu = false;
async function byrjaVerkefniAftur() {
  if (!notandi || valdVerkefniId === null || byrjaAftur_ikeyrslu) return;
  if (
    !confirm(
      valdHeimsalfa && !heimsalfaSiur.hidden
        ? `Byrja spurningarnar í „${valdHeimsalfa}“ aftur? Þetta eyðir svarasögu þinni fyrir þær og þú getur svarað þeim aftur.`
        : "Byrja þetta verkefni aftur? Þetta eyðir svarasögu þinni fyrir allar spurningarnar hér og þú getur svarað þeim aftur."
    )
  ) {
    return;
  }
  byrjaAftur_ikeyrslu = true;
  byrjaAfturBtn.disabled = true;
  try {
    await keyraByrjaVerkefniAftur();
  } finally {
    byrjaAftur_ikeyrslu = false;
    byrjaAfturBtn.disabled = false;
  }
}

async function keyraByrjaVerkefniAftur() {
  if (valdVerkefniErHandvirkt) return;

  // Les aðeins svör við spurningum þessa verkefnis (30 í hverri "in"-fyrirspurn - skjöl sem eru ekki til
  // kosta ekkert) í stað allra svara notandans.
  const spurningaIds = [...new Set(allarSpurningaskjol.map((d) => d.id))];
  const tilEydingar = [];
  for (let i = 0; i < spurningaIds.length; i += 30) {
    const biti = spurningaIds.slice(i, i + 30);
    const snap = await getDocs(query(collection(db, "users", notandi.uid, "attempts"), where(documentId(), "in", biti)));
    snap.forEach((d) => tilEydingar.push(d));
  }
  if (tilEydingar.length === 0) return;

  // Svör teljast á verkefnið sem spurningin tilheyrir (í Hraðaspurningum geta
  // verið spurningar úr úthlutuðum flokkum), svo dregið er frá þar.
  const verkefniEftirSpurningu = new Map(allarSpurningaskjol.map((d) => [d.id, d.data().verkefniId]));
  const stadaBreytingar = new Map();
  const breytingFyrir = (vid) => {
    if (!stadaBreytingar.has(vid)) stadaBreytingar.set(vid, { svarad: 0, pass: 0, rett: 0 });
    return stadaBreytingar.get(vid);
  };
  let svaradBreyting = 0;
  let passBreyting = 0;
  let rettBreyting = 0;

  const rettSvorMap = await saekjaRettSvor(tilEydingar.filter((a) => a.data().svar !== SLEPPT_MERKI).map((a) => a.id));
  const batch = writeBatch(db);
  const endurtokuBreytingar = {};
  for (const attemptDoc of tilEydingar) {
    const svar = attemptDoc.data().svar;
    const stada = breytingFyrir(verkefniEftirSpurningu.get(attemptDoc.id) || valdVerkefniId);
    svaradBreyting--;
    stada.svarad--;
    if (svar === SLEPPT_MERKI) {
      passBreyting--;
      stada.pass--;
    } else {
      const rettSvor = rettSvorMap.get(attemptDoc.id) || [];
      if (erSvarRett(svar, rettSvor)) {
        rettBreyting--;
        stada.rett--;
      }
    }
    batch.delete(attemptDoc.ref);
    endurtokuBreytingar[`endurtaka.${attemptDoc.id}`] = deleteField();
    endurtaka.delete(attemptDoc.id);
  }

  const breytingar = {
    ...endurtokuBreytingar,
    fjoldiSvarad: increment(svaradBreyting),
    // Telur hversu oft notandinn byrjar verkefni aftur (sést í stjórnborðinu).
    fjoldiByrjadAftur: increment(1),
    [`verkefnaStada.${valdVerkefniId}.byrjadAftur`]: increment(1),
    [`verkefnaStada.${valdVerkefniId}.sidastByrjadAftur`]: serverTimestamp()
  };
  stadaBreytingar.forEach((st, vid) => {
    if (st.svarad) breytingar[`verkefnaStada.${vid}.svarad`] = increment(st.svarad);
    if (st.pass) breytingar[`verkefnaStada.${vid}.pass`] = increment(st.pass);
    if (st.rett) breytingar[`verkefnaStada.${vid}.rett`] = increment(st.rett);
  });
  if (passBreyting) breytingar.fjoldiPass = increment(passBreyting);
  if (rettBreyting) breytingar.fjoldiRett = increment(rettBreyting);
  batch.update(doc(db, "users", notandi.uid), breytingar);

  await batch.commit();
  fjarlaegjaUrSvorudGeymslu(tilEydingar.map((d) => d.id), tilEydingar.length);
  sidastiNotandaGogn = null; // teljararnir breyttust mikið - lesa notendaskjalið ferskt næst

  svaradIdSett.clear();
  spurningaSida = 0;
  birtaSpurningar();
  hladaMinumStodum();
}
byrjaAfturBtn.addEventListener("click", byrjaVerkefniAftur);

// --- Ein spurning í einu (nemendur) ---
// Nemandi sér eina spurningu í einu með framvindustiku; eftir svar kemur
// "Næsta" takki (Enter virkar líka) og fókusinn fer á svarreitinn í næstu
// spurningu. Rangt svar er sýnt strax með réttu svari og spurningin kemur aftur
// 15-20 spurningum seinna (endurtaka, geymt á users/{uid}.endurtaka). Ef hún er
// þá svöruð rétt kemur nýtt svar í stað þess ranga og hún telst rétt.
const ENDURTAKA_LAGMARK = 15;
const ENDURTAKA_HAMARK = 20;
let endurtaka = new Map(); // spurningaID -> "fjoldiSvarad" þegar hún á að koma aftur
let rangarOpnar = false; // "Rangt svaraðar spurningar" hafa verið opnaðar (skiptir aðeins máli þegar valdVerkefniId er null)
let svaradTalning = 0; // fjöldi svarða spurninga hjá notandanum (users/{uid}.fjoldiSvarad)

function einnHamur() {
  return (
    !!notandi &&
    !erAdminNotandi &&
    (valdVerkefniId !== null || rangarOpnar) &&
    !valdHverErFlokkur &&
    spurningaBunkastaerd !== SPURNINGAR_A_SIDU_PROF_SKRAD
  );
}

function birtaSpurningar() {
  if (einnHamur()) birtaEinaSpurningu();
  else synaSpurningaSidu();
}

async function hladaEndurtokuStodu() {
  try {
    const gogn = sidastiNotandaGogn || (await getDoc(doc(db, "users", notandi.uid))).data() || {};
    svaradTalning = gogn.fjoldiSvarad || 0;
    endurtaka = new Map(Object.entries(gogn.endurtaka || {}));
  } catch (villa) {
    console.error(villa);
    svaradTalning = 0;
    endurtaka = new Map();
  }
}

function naestiEndurtekningardagur() {
  return svaradTalning + ENDURTAKA_LAGMARK + Math.floor(Math.random() * (ENDURTAKA_HAMARK - ENDURTAKA_LAGMARK + 1));
}

function skraEndurtekningu(questionId) {
  const dagur = naestiEndurtekningardagur();
  endurtaka.set(questionId, dagur);
  updateDoc(doc(db, "users", notandi.uid), { [`endurtaka.${questionId}`]: dagur }).catch((villa) => console.error(villa));
}

function afskraEndurtekningu(questionId) {
  if (!endurtaka.has(questionId)) return;
  endurtaka.delete(questionId);
  updateDoc(doc(db, "users", notandi.uid), { [`endurtaka.${questionId}`]: deleteField() }).catch((villa) => console.error(villa));
}

// Næsta spurning: fyrst endurtekin spurning sem er komin á tíma, annars fyrsta
// ósvaraða. Þegar engin er ósvöruð eru endurtekningar sýndar þó þær séu ekki
// komnar á tíma.
function veljaNaestuSpurningu() {
  const iBodi = allarSpurningaskjol
    .filter((d) => svaradIdSett.has(d.id) && endurtaka.has(d.id))
    .sort((a, b) => endurtaka.get(a.id) - endurtaka.get(b.id));
  const komin = iBodi.find((d) => endurtaka.get(d.id) <= svaradTalning);
  if (komin) return { qDoc: komin, endurtekning: true };
  const osvarad = allarSpurningaskjol.find((d) => !svaradIdSett.has(d.id));
  if (osvarad) return { qDoc: osvarad, endurtekning: false };
  if (iBodi.length > 0) return { qDoc: iBodi[0], endurtekning: true };
  return null;
}

function birtaEinaSpurningu(fokus = false) {
  siduflettingarEfri.hidden = true;
  siduflettingar.hidden = true;
  spurningaListi.innerHTML = "";

  const svaradAlls = allarSpurningaskjol.filter((d) => svaradIdSett.has(d.id)).length;
  const heild = allarSpurningaskjol.length;

  const framvinda = document.createElement("div");
  framvinda.className = "ein-framvinda";
  const framvindaTexti = document.createElement("span");
  const rangarNuna = valdVerkefniId === null;
  const rangarEftir = rangarNuna ? allarSpurningaskjol.filter((d) => endurtaka.has(d.id)).length : 0;
  framvindaTexti.textContent = rangarNuna ? `${heild - rangarEftir} af ${heild} orðnar réttar` : `Svarað ${svaradAlls} af ${heild}`;
  const stika = document.createElement("div");
  stika.className = "ein-stika";
  const stikaFyllt = document.createElement("div");
  stikaFyllt.style.width = `${heild ? Math.round(((rangarNuna ? heild - rangarEftir : svaradAlls) / heild) * 100) : 0}%`;
  stika.appendChild(stikaFyllt);
  framvinda.append(framvindaTexti, stika);
  spurningaListi.appendChild(framvinda);

  const naest = veljaNaestuSpurningu();
  if (!naest) {
    const lok = document.createElement("div");
    lok.className = "spurning-kort";
    lok.innerHTML = rangarNuna
      ? "<h3>Engar rangt svaraðar eftir 🎉</h3><p>Þú hefur náð þeim öllum réttum.</p>"
      : valdVerkefniErHandvirkt
      ? "<h3>Prófinu er lokið 🎉</h3><p>Öll svörin eru skráð. Þjálfarinn fer yfir prófið.</p>"
      : "<h3>Þú hefur svarað öllum spurningunum hér 🎉</h3><p>Þú getur stokkað eða byrjað verkefnið aftur hér fyrir ofan.</p>";
    spurningaListi.appendChild(lok);
    return;
  }

  const { qDoc, endurtekning } = naest;
  const spurning = qDoc.data();
  forhladaMyndir(spurning);
  allarSpurningaskjol.filter((d) => d.id !== qDoc.id && !svaradIdSett.has(d.id)).slice(0, 4).forEach((d) => forhladaMyndir(d.data()));
  const naestaBtn = document.createElement("button");
  naestaBtn.type = "button";
  naestaBtn.className = "aðal-hnappur ein-naesta";
  naestaBtn.textContent = "Næsta →";
  naestaBtn.hidden = true;
  naestaBtn.addEventListener("click", () => birtaEinaSpurningu(true));

  const klaradi = () => {
    naestaBtn.hidden = false;
    naestaBtn.focus({ preventScroll: true });
    naestaBtn.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const korti = byggjaSpurningaKort(qDoc.id, spurning, false, {
    einn: true,
    endurtekning,
    eftirLokid: klaradi,
    eftirSvar: (nidurstodur) => {
      svaradTalning++;
      const nyttSvarad = allarSpurningaskjol.filter((d) => svaradIdSett.has(d.id)).length;
      framvindaTexti.textContent = `Svarað ${nyttSvarad} af ${heild}`;
      stikaFyllt.style.width = `${heild ? Math.round((nyttSvarad / heild) * 100) : 0}%`;
      if (nidurstodur && !nidurstodur.pass && !nidurstodur.rett && !nidurstodur.handvirk) skraEndurtekningu(qDoc.id);
      else afskraEndurtekningu(qDoc.id);
      klaradi();
    }
  });
  spurningaListi.appendChild(korti);
  spurningaListi.appendChild(naestaBtn);

  if (fokus) {
    const reitur = korti.querySelector(".svar-form input");
    if (reitur) reitur.focus({ preventScroll: true });
    korti.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

// Rangt svar skipt út fyrir rétt: gamla svarinu er eytt og nýtt skráð (attempts eru óbreytanlegar).
async function skraRettEftirRangt(questionId, svar, spurning) {
  try {
    const attemptRef = doc(db, "users", notandi.uid, "attempts", questionId);
    await deleteDoc(attemptRef);
    await setDoc(attemptRef, { svar, answeredAt: serverTimestamp() });
    const breytingar = { fjoldiRett: increment(1), [`endurtaka.${questionId}`]: deleteField() };
    if (spurning?.verkefniId) breytingar[`verkefnaStada.${spurning.verkefniId}.rett`] = increment(1);
    await updateDoc(doc(db, "users", notandi.uid), breytingar);
    beitaStodu(spurning?.verkefniId, { rett: 1 });
    endurtaka.delete(questionId);
  } catch (villa) {
    console.error(villa);
  }
}

// Endurtekin spurning: svarið skráist ekki sem nýtt svar nema það sé rétt - þá
// kemur það í stað ranga svarsins (attempts eru óbreytanlegar svo því gamla er
// eytt og nýtt skráð) og telst rétt í samtölunum.
async function svaraEndurtekningu(questionId, hraSvar, form, nidurstada, spurning, valkostir) {
  const svar = hraSvar === SLEPPT_MERKI ? SLEPPT_MERKI : samraema(hraSvar);
  if (!svar) return;
  form.querySelector("input").disabled = true;
  form.querySelectorAll("button").forEach((b) => (b.disabled = true));

  const svarSnap = await getDoc(doc(db, "answers", questionId));
  const rettSvor = svarSnap.exists() ? svarSnap.data().correctAnswers || [] : [];
  const rett = svar !== SLEPPT_MERKI && erSvarRett(svar, rettSvor);

  if (rett) {
    try {
      const attemptRef = doc(db, "users", notandi.uid, "attempts", questionId);
      await deleteDoc(attemptRef);
      await setDoc(attemptRef, { svar, answeredAt: serverTimestamp() });
      const breytingar = { fjoldiRett: increment(1), [`endurtaka.${questionId}`]: deleteField() };
      if (spurning?.verkefniId) breytingar[`verkefnaStada.${spurning.verkefniId}.rett`] = increment(1);
      await updateDoc(doc(db, "users", notandi.uid), breytingar);
      beitaStodu(spurning?.verkefniId, { rett: 1 });
      endurtaka.delete(questionId);
    } catch (villa) {
      console.error(villa);
      alert("Tókst ekki að skrá svarið. Reyndu aftur.");
      form.querySelector("input").disabled = false;
      form.querySelectorAll("button").forEach((b) => (b.disabled = false));
      return;
    }
    nidurstada.textContent = "Rétt núna! 🎉 Þetta telst nú rétt.";
    nidurstada.classList.add("rett");
  } else {
    nidurstada.textContent = `${svar === SLEPPT_MERKI ? "Pass" : "Rangt aftur"}. Rétt svar: ${rettSvor[0] ?? "—"} - hún kemur aftur seinna.`;
    nidurstada.classList.add("rangt");
    skraEndurtekningu(questionId);
  }
  form.classList.add("svarad");
  birtaSpurningamynd(form.closest(".spurning-kort"), spurning);
  hladaMinumStodum();
  valkostir.eftirLokid?.();
}

// --- Glósa við spurningu: bætist neðst í notepadinn (Glósur-flipann) ---
function byggjaSpurningaGlosu(questionId, spurning) {
  const kassi = document.createElement("div");
  kassi.className = "spurning-glosa";

  const takki = document.createElement("button");
  takki.type = "button";
  takki.className = "smabtn glosa-takki";
  takki.textContent = "📝 Glósa";
  takki.setAttribute("aria-expanded", "false");

  const svaedi = document.createElement("div");
  svaedi.className = "glosa-svaedi";
  svaedi.hidden = true;
  const texti = document.createElement("textarea");
  texti.rows = 3;
  texti.maxLength = 1900;
  texti.placeholder = "Glósa um þessa spurningu - bætist neðst í Glósur…";
  const adgerdir = document.createElement("div");
  adgerdir.className = "glosa-adgerdir";
  const vistaBtn = document.createElement("button");
  vistaBtn.type = "button";
  vistaBtn.className = "smabtn";
  vistaBtn.textContent = "Bæta í glósur";
  const stada = document.createElement("span");
  stada.className = "glosa-stada";
  adgerdir.append(vistaBtn, stada);
  svaedi.append(texti, adgerdir);
  kassi.append(takki, svaedi);

  takki.addEventListener("click", () => {
    const opna = svaedi.hidden;
    svaedi.hidden = !opna;
    takki.setAttribute("aria-expanded", String(opna));
    if (opna) {
      stada.textContent = "";
      texti.focus({ preventScroll: true });
    }
  });

  vistaBtn.addEventListener("click", async () => {
    const t = texti.value.trim();
    if (!t) {
      stada.textContent = "Skrifaðu eitthvað fyrst.";
      return;
    }
    vistaBtn.disabled = true;
    stada.textContent = "Bæti við…";
    try {
      await vistaNotepad(); // ekki missa breytingar sem bíða
      const nuv = await saekjaNotepad();
      const ny = (nuv ? nuv.replace(/\s+$/, "") + "\n\n" : "") + `❓ ${spurning?.text || "Spurning"}\n${t}`;
      if (ny.length > 49000) {
        stada.textContent = "Glósurnar eru orðnar of langar.";
      } else {
        await setDoc(notepadRef(), { texti: ny, verkefniTitill: "Glósublokk", updatedAt: serverTimestamp() });
        notepadGildi = ny;
        notepadTexti.value = ny;
        uppfaeraLeitarsynileika();
        hreinsaDrog();
        texti.value = "";
        stada.textContent = "Bætt við í Glósur ✓";
      }
    } catch (villa) {
      console.error(villa);
      stada.textContent = "Tókst ekki að vista - reyndu aftur.";
    }
    vistaBtn.disabled = false;
  });

  return kassi;
}

function byggjaSpurningaKort(questionId, spurning, buidSvarad, valkostir = {}) {
  const korti = document.createElement("article");
  korti.className = "spurning-kort" + (buidSvarad ? " svarad" : "");

  if (valkostir.endurtekning) {
    const merki = document.createElement("p");
    merki.className = "endurtekning-merki";
    merki.textContent = "🔁 Endurtekin spurning - svaraðu núna rétt og hún telst rétt";
    korti.appendChild(merki);
  }

  const titill = document.createElement("h3");
  titill.textContent = spurning.text;
  korti.appendChild(titill);

  // "Hver er": myndin ER spurningin, svo hún er sýnd strax (annars birtist
  // mynd bara eftir svar, sjá synaNidurstodu).
  if (erHverErSpurning(spurning)) birtaSpurningamynd(korti, spurning);
  else korti.addEventListener("focusin", () => forhladaMyndir(spurning), { once: true }); // listar: sótt þegar byrjað er að svara
  if (valdHverErFlokkur?.adminEingongu && erKennileitaYfirferd()) byggjaKennileitaYfirferd(korti, questionId, spurning);

  if (!notandi) {
    const abending = document.createElement("p");
    abending.className = "spurning-nidurstada";
    abending.innerHTML = 'Þú þarft að <a class="tengill" href="index.html">skrá þig inn</a> til að svara.';
    korti.appendChild(abending);
    return korti;
  }

  const form = document.createElement("form");
  form.className = "svar-form" + (buidSvarad ? " svarad" : "");

  const innslattur = document.createElement("input");
  innslattur.type = "text";
  innslattur.placeholder = "Svarið þitt…";
  innslattur.setAttribute("aria-label", "Svarið þitt");
  innslattur.autocomplete = "off";
  innslattur.disabled = buidSvarad;
  innslattur.required = true;

  const sendaBtn = document.createElement("button");
  sendaBtn.type = "submit";
  sendaBtn.textContent = "Svara";
  sendaBtn.disabled = buidSvarad;

  const sleppaBtn = document.createElement("button");
  sleppaBtn.type = "button";
  sleppaBtn.className = "sleppa-btn";
  // Í prófum sem þjálfarinn fer yfir er hægt að skila auðu (skráð eins og pass).
  sleppaBtn.textContent = spurning?.handvirk ? "Skila auðu / pass" : "Pass";
  sleppaBtn.disabled = buidSvarad;

  form.appendChild(innslattur);
  form.appendChild(sendaBtn);
  form.appendChild(sleppaBtn);
  korti.appendChild(form);

  const nidurstada = document.createElement("p");
  nidurstada.className = "spurning-nidurstada";
  korti.appendChild(nidurstada);

  const aefingaSvaedi = document.createElement("div");
  aefingaSvaedi.hidden = true;
  korti.appendChild(aefingaSvaedi);

  if (notandi) korti.appendChild(byggjaSpurningaGlosu(questionId, spurning));

  // Ein spurning í einu: engin "reyndu aftur" æfing (svarið er sýnt strax og
  // spurningin kemur aftur eftir nokkrar spurningar, sjá endurtaka).
  const aefing = valkostir.einn ? null : aefingaSvaedi;
  const sendaSvar = (svarTexti) => {
    if (valkostir.endurtekning) {
      svaraEndurtekningu(questionId, svarTexti, form, nidurstada, spurning, valkostir);
    } else {
      svaraSpurningu(questionId, svarTexti, korti, form, nidurstada, aefing, spurning, valkostir);
    }
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    sendaSvar(innslattur.value);
  });

  sleppaBtn.addEventListener("click", () => {
    sendaSvar(SLEPPT_MERKI);
  });

  if (buidSvarad) {
    synaNidurstodu(questionId, korti, nidurstada, undefined, aefingaSvaedi, spurning);
  }

  return korti;
}

// "Reyndu aftur" reiturinn: ef nemandinn svarar núna rétt kemur nýja svarið í
// stað ranga svarsins (eins og í svaraEndurtekningu) og spurningin telst rétt.
function birtaAeftinguEftirRangt(svaedi, rettSvor, questionId, spurning, korti) {
  svaedi.innerHTML = "";
  svaedi.hidden = false;
  svaedi.style.marginTop = "10px";

  const form = document.createElement("form");
  form.className = "svar-form";

  const innslattur = document.createElement("input");
  innslattur.type = "text";
  innslattur.placeholder = "Reyndu aftur (æfing)…";
  innslattur.autocomplete = "off";

  const btn = document.createElement("button");
  btn.type = "submit";
  btn.textContent = "Athuga";

  form.appendChild(innslattur);
  form.appendChild(btn);

  const aefingaNidurstada = document.createElement("p");
  aefingaNidurstada.className = "spurning-nidurstada";
  let skradRett = false;

  // Svarið er ekki ljóstrað upp fyrr en nemandinn biður sjálfur um það - annars
  // væri "reyndu aftur" tilgangslaust (svarið stæði þegar fyrir ofan).
  const synaSvarBtn = document.createElement("button");
  synaSvarBtn.type = "button";
  synaSvarBtn.className = "smabtn";
  synaSvarBtn.style.marginTop = "8px";
  synaSvarBtn.textContent = "Sýna rétt svar";
  synaSvarBtn.addEventListener("click", () => {
    aefingaNidurstada.className = "spurning-nidurstada";
    aefingaNidurstada.textContent = `Rétt svar: ${rettSvor[0] ?? "—"}`;
    synaSvarBtn.remove();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const svar = samraema(innslattur.value);
    if (!svar) return;
    aefingaNidurstada.className = "spurning-nidurstada";
    if (erSvarRett(svar, rettSvor)) {
      aefingaNidurstada.textContent = "Rétt núna! 🎉 Þetta telst nú rétt.";
      aefingaNidurstada.classList.add("rett");
      synaSvarBtn.remove();
      form.querySelectorAll("input, button").forEach((e) => (e.disabled = true));
      if (questionId && notandi && !skradRett) {
        skradRett = true;
        skraRettEftirRangt(questionId, svar, spurning).then(() => {
          korti?.classList.add("svarad");
          hladaMinumStodum();
        });
      }
    } else {
      aefingaNidurstada.textContent = "Ennþá ekki rétt - prófaðu aftur.";
      aefingaNidurstada.classList.add("rangt");
    }
  });

  svaedi.appendChild(form);
  svaedi.appendChild(synaSvarBtn);
  svaedi.appendChild(aefingaNidurstada);
}

async function svaraSpurningu(questionId, hraSvar, korti, form, nidurstada, aefingaSvaedi, spurning, valkostir = {}) {
  const svar = hraSvar === SLEPPT_MERKI ? SLEPPT_MERKI : samraema(hraSvar);
  if (!svar) return;

  form.querySelector("input").disabled = true;
  form.querySelectorAll("button").forEach((b) => (b.disabled = true));

  try {
    await setDoc(doc(db, "users", notandi.uid, "attempts", questionId), {
      svar,
      answeredAt: serverTimestamp()
    });
  } catch (villa) {
    console.error(villa);
    alert("Tókst ekki að skrá svarið. Reyndu aftur.");
    form.querySelector("input").disabled = false;
    form.querySelectorAll("button").forEach((b) => (b.disabled = false));
    return;
  }

  korti.classList.add("svarad");
  form.classList.add("svarad"); // felur "Svara"/"Pass" (sjá css) svo "Næsta" færist ofar
  svaradIdSett.add(questionId);

  // Allar spurningar prófsins svaraðar - viðvörunin í beforeunload á ekki
  // lengur við, prófinu er lokið.
  if (profIVinnslu && allarSpurningaskjol.length > 0 && allarSpurningaskjol.every((d) => svaradIdSett.has(d.id))) {
    profIVinnslu = false;
  }

  const nidurstodur = await synaNidurstodu(questionId, korti, nidurstada, svar, aefingaSvaedi, spurning);
  uppfaeraSamtoluStodu(spurning?.verkefniId, nidurstodur);
  hladaMinumStodum();
  if (valkostir.eftirSvar) valkostir.eftirSvar(nidurstodur);
}

// --- Próf sem þjálfarinn fer yfir (spurning.handvirk) ---
// Allar spurningar með reit, enginn "Svara" takki á hverri; einn "Skila prófi" neðst. Autt = skilað auðu.
// Á meðan nemandinn skrifar vistast drög á users/{uid}.profDrog.{prófID}.{spurningaID} (svo stjórnborðið sjái
// hve mörgu er svarað og ekkert tapist ef flipinn lokast). Við skil verða þau að svörum (attempts) - ekki hægt
// að breyta eftir það.
let profDrogBreytt = new Map();
let profDrogTimi = null;
function vistaProfDrog() {
  clearTimeout(profDrogTimi);
  if (!notandi || erAdminNotandi || profDrogBreytt.size === 0) return;
  const breytingar = {};
  profDrogBreytt.forEach((gildi, lykill) => (breytingar[`profDrog.${lykill}`] = gildi));
  profDrogBreytt = new Map();
  updateDoc(doc(db, "users", notandi.uid), breytingar).catch((villa) => console.error(villa));
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") vistaProfDrog();
});

function birtaProfForm() {
  const vid = valdVerkefniId;
  const skjol = allarSpurningaskjol;
  const skilad = skjol.length > 0 && skjol.every((d) => svaradIdSett.has(d.id));
  const drog = { ...(sidastiNotandaGogn?.profDrog?.[vid] || {}) };
  stokkaSpurningarBtn.hidden = true;
  siduflettingarEfri.hidden = true;
  siduflettingar.hidden = true;
  if (skilad) profIVinnslu = false;
  spurningaListi.innerHTML = "";

  const form = document.createElement("form");
  form.className = "prof-form";
  form.noValidate = true;
  const stada = document.createElement("p");
  stada.className = "prof-stada-nemanda";
  const uppfaeraStodu = () => {
    stada.textContent = skilad ? `Prófi skilað ✓ – þjálfarinn fer yfir það.` : "";
  };

  skjol.forEach((d, i) => {
    const kort = document.createElement("div");
    kort.className = "spurning-kort prof-spurning";
    const h = document.createElement("h3");
    h.textContent = `${i + 1}. ${d.data().text}`;
    const inn = document.createElement("input");
    inn.type = "text";
    inn.autocomplete = "off";
    inn.placeholder = skilad ? "" : "Svar";
    inn.value = drog[d.id] || "";
    inn.disabled = skilad;
    inn.setAttribute("aria-label", `Svar við spurningu ${i + 1}`);
    inn.addEventListener("input", () => {
      drog[d.id] = inn.value;
      profDrogBreytt.set(`${vid}.${d.id}`, inn.value);
      uppfaeraStodu();
      clearTimeout(profDrogTimi);
      profDrogTimi = setTimeout(vistaProfDrog, 1500);
    });
    inn.addEventListener("blur", vistaProfDrog);
    inn.addEventListener("keydown", (e) => {
      // Enter fer í næsta reit í stað þess að skila prófinu
      if (e.key !== "Enter") return;
      e.preventDefault();
      const allir = [...form.querySelectorAll("input")];
      allir[allir.indexOf(inn) + 1]?.focus();
    });
    kort.append(h, inn);
    form.appendChild(kort);
  });

  const lok = document.createElement("div");
  lok.className = "prof-lok";
  if (skilad) synaProfNidurstodu(vid, skjol, drog, form, stada);
  if (!skilad) {
    const skila = document.createElement("button");
    skila.type = "submit";
    skila.className = "aðal-hnappur";
    skila.textContent = "Skila";
    lok.append(skila);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!confirm("Skila prófinu?")) return;
      skila.disabled = true;
      skila.textContent = "Skila…";
      try {
        await skilaProfi(vid, skjol, drog);
        skjol.forEach((d) => svaradIdSett.add(d.id));
        birtaProfForm();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (villa) {
        console.error(villa);
        alert("Tókst ekki að skila prófinu - athugaðu nettenginguna og reyndu aftur.");
        skila.disabled = false;
        skila.textContent = "Skila";
      }
    });
  } else {
    lok.append(stada);
  }
  form.appendChild(lok);
  uppfaeraStodu();
  spurningaListi.appendChild(form);
}

const storUpphafsstafur = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t);

// Eftir skil: ef þjálfarinn hefur farið yfir allt prófið sér nemandinn niðurstöðuna og rétt svör.
async function synaProfNidurstodu(vid, skjol, drog, form, stada) {
  let v = null;
  try {
    v = (await getDoc(doc(db, "verkefni", vid))).data();
  } catch (villa) {
    console.warn(villa);
  }
  if (!v || !erProfYfirfarid(v)) return;
  const [rettSvor, svorNemanda] = await Promise.all([saekjaRettSvor(skjol.map((d) => d.id)), saekjaSvorNotanda()]);
  let rett = 0;
  form.querySelectorAll(".prof-spurning").forEach((kort, i) => {
    const d = skjol[i];
    const domur = v.yfirferd[d.id] === true;
    if (domur) rett++;
    kort.classList.add(domur ? "prof-rett" : "prof-rangt");
    const sv = svorNemanda.get(d.id);
    const inn = kort.querySelector("input");
    if (inn && !inn.value) inn.value = sv && sv !== SLEPPT_MERKI ? sv : "(autt)";
    const nid = document.createElement("p");
    nid.className = "prof-nidurstada " + (domur ? "rett" : "rangt");
    nid.textContent = domur ? "✓ Rétt" : `✗ Rétt svar: ${storUpphafsstafur((rettSvor.get(d.id) || [])[0] || "?")}`;
    kort.appendChild(nid);
  });
  stada.textContent = `Niðurstaða: ${rett} af ${skjol.length} rétt`;
}

async function skilaProfi(vid, skjol, drog) {
  const batch = writeBatch(db);
  let fjoldi = 0;
  let autt = 0;
  skjol.forEach((d) => {
    if (svaradIdSett.has(d.id)) return;
    const svar = samraema(drog[d.id] || "").slice(0, 199) || SLEPPT_MERKI;
    batch.set(doc(db, "users", notandi.uid, "attempts", d.id), { svar, answeredAt: serverTimestamp() });
    fjoldi++;
    if (svar === SLEPPT_MERKI) autt++;
  });
  const breytingar = {
    fjoldiSvarad: increment(fjoldi),
    sidastSvaradAt: serverTimestamp(),
    [`verkefnaStada.${vid}.svarad`]: increment(fjoldi),
    [`profSkilad.${vid}`]: serverTimestamp()
  };
  if (autt) {
    breytingar.fjoldiPass = increment(autt);
    breytingar[`verkefnaStada.${vid}.pass`] = increment(autt);
  }
  skjol.forEach((d) => (breytingar[`profDrog.${vid}.${d.id}`] = drog[d.id] || ""));
  batch.update(doc(db, "users", notandi.uid), breytingar);
  profDrogBreytt = new Map();
  clearTimeout(profDrogTimi);
  await batch.commit();
  beitaStodu(vid, { svarad: fjoldi, pass: autt });
  profIVinnslu = false;
}

// Heldur fjoldiSvarad/fjoldiRett/fjoldiPass/verkefnaStada/sidastSvaradAt á
// users/{uid} réttum jafnóðum þegar svarað er - stjórnborðið les þessar tölur
// beint í stað þess að endurreikna úr öllum attempts-skjölum hvers notanda í
// hvert sinn sem stjórnborðið hleður (sjá hladaNotendayfirlit í js/admin.js),
// sem var að klára daglega Firestore-lestrarkvótann.
function uppfaeraSamtoluStodu(verkefniId, nidurstodur) {
  if (!notandi || !nidurstodur) return;
  const { pass, rett } = nidurstodur;
  beitaStodu(verkefniId, { svarad: 1, pass: pass ? 1 : 0, rett: !pass && rett ? 1 : 0 });
  const breytingar = {
    fjoldiSvarad: increment(1),
    sidastSvaradAt: serverTimestamp()
  };
  if (pass) breytingar.fjoldiPass = increment(1);
  else if (rett) breytingar.fjoldiRett = increment(1);
  if (verkefniId) {
    breytingar[`verkefnaStada.${verkefniId}.svarad`] = increment(1);
    if (pass) breytingar[`verkefnaStada.${verkefniId}.pass`] = increment(1);
    else if (rett) breytingar[`verkefnaStada.${verkefniId}.rett`] = increment(1);
  }
  updateDoc(doc(db, "users", notandi.uid), breytingar).catch((villa) => console.error(villa));
}

// Frummyndir á Wikimedia geta verið margir MB. Kortið þarf mest 960 punkta (ein af staðalstærðum Wikimedia).
function smamynd(s) {
  if (/^https:\/\/commons\.wikimedia\.org\/wiki\/Special:(FilePath|Redirect\/file)\/[^?]+$/i.test(s)) return `${s}?width=960`;
  const m = /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/[0-9a-f]\/[0-9a-f]{2}\/([^/?#]+)$/i.exec(s);
  return m ? `https://commons.wikimedia.org/wiki/Special:FilePath/${m[1]}?width=960` : s;
}
// Sækir svarmyndir fyrirfram svo þær séu komnar þegar svarað er. Tilvísuninni er haldið svo vafrinn hendi þeim ekki.
const forhladnar = new Map(); // slóð -> Image
function forhladaMyndir(spurning) {
  [spurning?.image, ...(Array.isArray(spurning?.aukaMyndir) ? spurning.aukaMyndir : [])].filter(Boolean).forEach((slod) => {
    if (forhladnar.has(slod)) return;
    const mynd = new Image();
    mynd.onerror = () => { mynd.onerror = null; if (smamynd(slod) !== slod) mynd.src = slod; };
    mynd.src = smamynd(slod);
    forhladnar.set(slod, mynd);
    if (forhladnar.size > 40) forhladnar.delete(forhladnar.keys().next().value);
  });
}

// Birtir mynd sem lýsir svarinu við spurningunni, þegar hún er til (sjá
// scripts/add-hrifamiklir-question-images.js) - aðeins eftir að spurningin
// er metin (rétt/rangt), aldrei fyrirfram.
function birtaSpurningamynd(korti, spurning) {
  if (!spurning?.image || korti.querySelector(".spurning-mynd")) return;
  const glosa = korti.querySelector(".spurning-glosa"); // myndin kemur á undan glósuhnappnum
  const nyMynd = (slod, alt) => {
    const mynd = document.createElement("img");
    mynd.className = "spurning-mynd";
    mynd.onerror = () => { mynd.onerror = null; if (smamynd(slod) !== slod) mynd.src = slod; };
    mynd.src = smamynd(slod);
    mynd.alt = alt || "";
    return mynd;
  };
  // aukaMyndir: fleiri myndir hlið við hlið (t.d. kápur tveggja bóka í sömu bókaröð).
  const aukaMyndir = Array.isArray(spurning.aukaMyndir) ? spurning.aukaMyndir.filter(Boolean) : [];
  if (aukaMyndir.length) {
    const hopur = document.createElement("div");
    hopur.className = "spurning-myndir";
    hopur.append(nyMynd(spurning.image, spurning.imageAlt), ...aukaMyndir.map((slod) => nyMynd(slod, spurning.imageAlt)));
    korti.insertBefore(hopur, glosa);
  } else {
    korti.insertBefore(nyMynd(spurning.image, spurning.imageAlt), glosa);
  }
  if (spurning.imageCredit) {
    const heimild = document.createElement("p");
    heimild.className = "heimild-tilvitnun";
    heimild.textContent = `Mynd: ${spurning.imageCredit}`;
    korti.insertBefore(heimild, glosa);
  }
}

async function synaNidurstodu(questionId, korti, nidurstada, gefidSvar, aefingaSvaedi, spurning) {
  let mittSvar = gefidSvar;
  if (mittSvar === undefined) {
    const attemptSnap = await getDoc(doc(db, "users", notandi.uid, "attempts", questionId));
    mittSvar = attemptSnap.data()?.svar;
  }

  // Próf sem þjálfarinn fer yfir handvirkt (spurning.handvirk): ekkert rétt/rangt, ekkert rétt svar,
  // engin mynd og engin endurtekning - bara staðfesting á að svarið sé skráð.
  if (spurning?.handvirk) {
    const sleppt = mittSvar === SLEPPT_MERKI;
    if (profDomar.has(questionId)) {
      // Yfirfarið próf (í hraðapakkanum): dómur þjálfarans og rétt svar.
      const domur = profDomar.get(questionId);
      const rettSvar = storUpphafsstafur((await saekjaRettSvor([questionId])).get(questionId)[0] || "");
      nidurstada.textContent = domur ? "Rétt ✓ (þjálfarinn fór yfir)" : `${sleppt ? "Autt" : "Rangt"} ✗ – rétt svar: ${rettSvar}`;
      nidurstada.classList.add(domur ? "rett" : "rangt");
      birtaSpurningamynd(korti, spurning);
      return { pass: sleppt, rett: domur, handvirk: true };
    }
    nidurstada.textContent = sleppt ? "Sleppt ⏭ – þjálfarinn fer yfir prófið." : "Svar skráð ✓ – þjálfarinn fer yfir prófið.";
    nidurstada.classList.add("handvirk-skrad");
    return { pass: sleppt, rett: false, handvirk: true };
  }

  if (mittSvar === SLEPPT_MERKI) {
    // Pass sýnir rétta svarið svo nemandinn læri það.
    const passRettSvar = (await saekjaRettSvor([questionId])).get(questionId)[0] || null;
    nidurstada.textContent = passRettSvar ? `Pass ⏭ Rétt svar: ${passRettSvar}` : "Pass ⏭";
    nidurstada.classList.add("sleppt");
    birtaSpurningamynd(korti, spurning);
    return { pass: true, rett: false };
  }

  const rettSvor = (await saekjaRettSvor([questionId])).get(questionId);
  if (rettSvor.length === 0) return { pass: false, rett: false };
  const rett = erSvarRett(mittSvar, rettSvor);

  if (rett) {
    nidurstada.textContent = "Rétt svar! 🎉";
    nidurstada.classList.add("rett");
  } else if (aefingaSvaedi) {
    // Svarið er ekki birt strax - þá væri "reyndu aftur" hér fyrir neðan
    // tilgangslaust. Nemandinn getur sjálfur beðið um að sjá það (sjá
    // birtaAeftinguEftirRangt).
    nidurstada.textContent = "Rangt svar. Reyndu aftur hér fyrir neðan!";
    nidurstada.classList.add("rangt");
    birtaAeftinguEftirRangt(aefingaSvaedi, rettSvor, questionId, spurning, korti);
  } else {
    nidurstada.textContent = `Rangt svar. Rétt svar: ${rettSvor[0] ?? "—"}`;
    nidurstada.classList.add("rangt");
  }
  birtaSpurningamynd(korti, spurning);
  return { pass: false, rett };
}

async function hladaMinumStodum() {
  if (!notandi) {
    stodurNiðurstada.textContent = "";
    return;
  }
  // Á rangar-spurningar yfirlitinu er valdVerkefniId null (spurningar koma úr
  // mörgum verkefnum) - þar setur hladaRangarSpurningar sinn eigin stöðutexta.
  if (valdVerkefniId === null) return;

  // Les beint af users/{uid}.verkefnaStada í stað þess að endursækja spurningar
  // + attempts + hvert answers-skjal í hvert sinn sem spurningu er svarað.
  if (!sidastiNotandaGogn) sidastiNotandaGogn = (await getDoc(doc(db, "users", notandi.uid))).data() || {};
  const stodur = sidastiNotandaGogn.verkefnaStada || {};
  // Í Hraðaspurningum teljast líka spurningar úr úthlutuðum flokkum.
  const verkefniIds = new Set([valdVerkefniId]);
  if (valdVerkefniErHrada) allarSpurningaskjol.forEach((d) => verkefniIds.add(d.data().verkefniId));
  const b = { svarad: 0, pass: 0, rett: 0 };
  verkefniIds.forEach((vid) => {
    b.svarad += stodur[vid]?.svarad || 0;
    b.pass += stodur[vid]?.pass || 0;
    b.rett += stodur[vid]?.rett || 0;
  });
  const fjoldiSvarad = b.svarad || 0;
  const fjoldiSleppt = b.pass || 0;
  const fjoldiRett = b.rett || 0;
  const fjoldiMetin = fjoldiSvarad - fjoldiSleppt;
  const nakvaemni = fjoldiMetin ? Math.round((fjoldiRett / fjoldiMetin) * 100) : 0;
  const sleppTexti = fjoldiSleppt ? `, ${fjoldiSleppt} pass` : "";
  if (valdVerkefniErHandvirkt) {
    // Próf: staðan birtist í prófforminu sjálfu (birtaProfForm).
    stodurNiðurstada.textContent = "";
    return;
  }
  stodurNiðurstada.textContent =
    `Þú hefur svarað ${fjoldiSvarad} spurningum í þessu verkefni${sleppTexti}, ${fjoldiRett} réttum (${nakvaemni}% nákvæmni).`;
}

// --- Ný útgáfa: ef síðan hefur verið uppfærð síðan flipinn var opnaður birtist borði með "Endurhlaða". ---
// Án þessa getur flipi sem stendur opinn dögum saman keyrt gamla útgáfu af síðunni (hash-leiðir hlaða ekki síðuna aftur).
// Ber saman ETag/Last-Modified á js/quiz.js (HEAD-beiðni, ekkert Firebase) við það sem var þegar síðan opnaðist.
let utgafaMerki = null;
let utgafaSidastAthugud = 0;
async function athugaUtgafu() {
  utgafaSidastAthugud = Date.now();
  try {
    const svar = await fetch("js/quiz.js", { method: "HEAD", cache: "no-store" });
    const merki = svar.headers.get("etag") || svar.headers.get("last-modified");
    if (!svar.ok || !merki) return;
    if (utgafaMerki === null) utgafaMerki = merki;
    else if (merki !== utgafaMerki) synaUppfaersluBorda();
  } catch (villa) {
    // ekkert net - reynt aftur seinna
  }
}

function synaUppfaersluBorda() {
  if (document.getElementById("uppfaerslaBordi")) return;
  const bordi = document.createElement("div");
  bordi.id = "uppfaerslaBordi";
  bordi.className = "uppfaersla-bordi";
  bordi.setAttribute("role", "status");
  const texti = document.createElement("span");
  texti.textContent = "Ný útgáfa af síðunni er komin.";
  const takki = document.createElement("button");
  takki.type = "button";
  takki.textContent = "Endurhlaða";
  takki.addEventListener("click", async () => {
    try {
      if (typeof vistaNotepad === "function") await vistaNotepad();
      if (typeof vistaStokka === "function") await vistaStokka();
    } catch (villa) {
      console.warn(villa);
    }
    location.reload();
  });
  bordi.append(texti, takki);
  document.body.appendChild(bordi);
}

athugaUtgafu();
setInterval(athugaUtgafu, 15 * 60 * 1000);
// Þegar síminn/flipinn er opnaður aftur eftir hlé og ný útgáfa er komin er síðan endurhlaðin sjálfkrafa
// (glósur og stokkar vistast fyrst) - annars bara borðinn.
let utgafaFaliðSidan = 0;
document.addEventListener("visibilitychange", async () => {
  if (document.visibilityState === "hidden") {
    utgafaFaliðSidan = Date.now();
    return;
  }
  const hle = utgafaFaliðSidan ? Date.now() - utgafaFaliðSidan : 0;
  if (Date.now() - utgafaSidastAthugud > 60 * 1000) await athugaUtgafu();
  if (hle > 60 * 1000 && document.getElementById("uppfaerslaBordi")) document.querySelector("#uppfaerslaBordi button").click();
});
