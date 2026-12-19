import { db } from "./firebase-config.js";
import { vaktaInnskraningu, skraUt } from "./auth.js";
import { samstillaSpurningasafn, spurningaSnap, svaraSnap, merkjaBreyttar, spurningaIdUrSlod, hreinsaSpurningasafn } from "./spurningaGeymsla.js";
import {
  collection,
  doc,
  addDoc as _addDoc,
  deleteDoc as _deleteDoc,
  getDoc,
  getDocs,
  setDoc as _setDoc,
  query,
  where,
  documentId,
  orderBy,
  limit,
  startAfter,
  updateDoc as _updateDoc,
  arrayUnion,
  arrayRemove,
  deleteField,
  increment,
  serverTimestamp,
  Timestamp,
  writeBatch as _writeBatch
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

// --- Spurningasafnið geymt í vafranum: aðeins breyttar spurningar sóttar (sjá js/spurningaGeymsla.js) ---
// Skrifhjúpar: hver skrifaðgerð á questions/ID eða answers/ID er skráð í meta/spurningaBreytingar svo
// allir vafrar admin (líka á öðrum tækjum) sæki þá spurningu aftur - og ekkert annað.
function merkjaEf(ref) {
  const id = spurningaIdUrSlod(ref?.path);
  return id ? merkjaBreyttar([id]) : undefined;
}
const setDoc = async (ref, ...r) => {
  const x = await _setDoc(ref, ...r);
  await merkjaEf(ref);
  return x;
};
const updateDoc = async (ref, ...r) => {
  const x = await _updateDoc(ref, ...r);
  await merkjaEf(ref);
  return x;
};
const deleteDoc = async (ref, ...r) => {
  const x = await _deleteDoc(ref, ...r);
  await merkjaEf(ref);
  return x;
};
const addDoc = async (safn, ...r) => {
  const ref = await _addDoc(safn, ...r);
  await merkjaEf(ref);
  return ref;
};
function writeBatch(...a) {
  const b = _writeBatch(...a);
  const ids = [];
  ["set", "update", "delete"].forEach((adferd) => {
    const upphafleg = b[adferd].bind(b);
    b[adferd] = (ref, ...r) => {
      const id = spurningaIdUrSlod(ref?.path);
      if (id) ids.push(id);
      upphafleg(ref, ...r);
      return b;
    };
  });
  const commit = b.commit.bind(b);
  b.commit = async () => {
    const x = await commit();
    await merkjaBreyttar(ids);
    return x;
  };
  return b;
}

import {
  hladaAminningar,
  vistaAminningu,
  nullstillaAminningu,
  lesaPostStillingar,
  vistaPostStillingar,
  postStillt,
  lesaSkriptuStillingar,
  vistaSkriptuStillingar,
  APPS_SCRIPT_KODI,
  fyllaInn,
  byggjaPostHtml,
  myndaForskodun,
  mailtoSlod,
  sendaPost,
  timasetjaPost,
  afturkallaTimasetta,
  saekjaTimasettar,
  hreinsaTimasettar,
  skriptaStillt
} from "./aminningar.js";

let adminNetfang = ""; // netfang innskráða admin (prufupóstar)
let adminUid = "";
let adminNafn = "";
const notandaNafn = document.getElementById("notandaNafn");
const yfirlitVerkefni = document.getElementById("yfirlitVerkefni");
const yfirlitSpurningar = document.getElementById("yfirlitSpurningar");
const yfirlitVirkar = document.getElementById("yfirlitVirkar");
const yfirlitNotendur = document.getElementById("yfirlitNotendur");
const utskraBtn = document.getElementById("utskraBtn");
const notendaTafla = document.getElementById("notendaTafla").querySelector("tbody");
const spurningaFlokkar = document.getElementById("spurningaFlokkar");
const nySpurningForm = document.getElementById("nySpurningForm");
const verkefniValiö = document.getElementById("verkefniValiö");
const endurhladaBtn = document.getElementById("endurhladaBtn");
const innflutningsSkra = document.getElementById("innflutningsSkra");
const verkefnaTitillInnsl = document.getElementById("verkefnaTitillInnsl");
const vinnaUrSkraBtn = document.getElementById("vinnaUrSkraBtn");
const innflutningsStada = document.getElementById("innflutningsStada");
const drafListi = document.getElementById("drafListi");
const vistaValdarBtn = document.getElementById("vistaValdarBtn");
const drafGatlistaHnappar = document.getElementById("drafGatlistaHnappar");
const veljaAllarBtn = document.getElementById("veljaAllarBtn");
const afveljaAllarBtn = document.getElementById("afveljaAllarBtn");
const githubTeiknInnsl = document.getElementById("githubTeiknInnsl");
const vistaTeiknBtn = document.getElementById("vistaTeiknBtn");
const teiknStada = document.getElementById("teiknStada");
const nyttVerkefniForm = document.getElementById("nyttVerkefniForm");
const anthropicTeiknInnsl = document.getElementById("anthropicTeiknInnsl");
const vistaAnthropicTeiknBtn = document.getElementById("vistaAnthropicTeiknBtn");
const anthropicTeiknStada = document.getElementById("anthropicTeiknStada");
const aiVerkefniValiö = document.getElementById("aiVerkefniValiö");
const aiFjoldiInnsl = document.getElementById("aiFjoldiInnsl");
const generaSpurningarBtn = document.getElementById("generaSpurningarBtn");
const generaStada = document.getElementById("generaStada");
const aiDrafListi = document.getElementById("aiDrafListi");
const aiGatlistaHnappar = document.getElementById("aiGatlistaHnappar");
const aiVeljaAllarBtn = document.getElementById("aiVeljaAllarBtn");
const aiAfveljaAllarBtn = document.getElementById("aiAfveljaAllarBtn");
const aiVistaValdarBtn = document.getElementById("aiVistaValdarBtn");

const lidsmannaTafla = document.getElementById("lidsmannaTafla").querySelector("tbody");
const nyttLidsmadurInnsl = document.getElementById("nyttLidsmadurInnsl");
const bataLidsmadurBtn = document.getElementById("bataLidsmadurBtn");
const aefingDagsetning = document.getElementById("aefingDagsetning");
const maettirGatlisti = document.getElementById("maettirGatlisti");
const aefingSpurningaLeit = document.getElementById("aefingSpurningaLeit");
const aefingLeitarNidurstodur = document.getElementById("aefingLeitarNidurstodur");
const aefingValdarSpurningar = document.getElementById("aefingValdarSpurningar");
const vistaAefinguBtn = document.getElementById("vistaAefinguBtn");
const aefingStada = document.getElementById("aefingStada");
const aefingaTafla = document.getElementById("aefingaTafla").querySelector("tbody");
const aefingFjoldi = document.getElementById("aefingFjoldi");
const aefingDragaStada = document.getElementById("aefingDragaStada");
const byrjaAefinguBtn = document.getElementById("byrjaAefinguBtn");

const embaettismadurForm = document.getElementById("embaettismadurForm");
const embNafn = document.getElementById("embNafn");
const embEmbaetti = document.getElementById("embEmbaetti");
const embMyndSlod = document.getElementById("embMyndSlod");
const embLogoSlod = document.getElementById("embLogoSlod");
const embStada = document.getElementById("embStada");
const embaettismannaTafla = document.getElementById("embaettismannaTafla").querySelector("tbody");

const bokForm = document.getElementById("bokForm");
const bokHofundur = document.getElementById("bokHofundur");
const bokTitill = document.getElementById("bokTitill");
const bokKapaSlod = document.getElementById("bokKapaSlod");
const bokStada = document.getElementById("bokStada");
const bokalistaTafla = document.getElementById("bokalistaTafla").querySelector("tbody");

const notendaValPanell = document.getElementById("notendaValPanell");
const notendaValTitill = document.getElementById("notendaValTitill");
const notendaValGatlisti = document.getElementById("notendaValGatlisti");
const vistaNotendaValBtn = document.getElementById("vistaNotendaValBtn");
const kveikjaAllarCheckbox = document.getElementById("kveikjaAllarCheckbox");
const hættaVidNotendaValBtn = document.getElementById("hættaVidNotendaValBtn");

// Breyttu þessu ef repoið er einhvern tímann flutt/endurnefnt.
const GITHUB_REPO = "steinim00/gettu-betur";
const GITHUB_TEIKN_LYKILL = "gettubetur_github_token";
const ANTHROPIC_TEIKN_LYKILL = "gettubetur_anthropic_key";
const ANTHROPIC_MODEL = "claude-haiku-4-5-20251001";

let sidustuBlokkir = [];
let sidastaSkra = null;
const opnirSpurningaflokkar = new Set();

githubTeiknInnsl.value = localStorage.getItem(GITHUB_TEIKN_LYKILL) || "";
anthropicTeiknInnsl.value = localStorage.getItem(ANTHROPIC_TEIKN_LYKILL) || "";

vistaTeiknBtn.addEventListener("click", () => {
  const teikn = githubTeiknInnsl.value.trim();
  if (teikn) {
    localStorage.setItem(GITHUB_TEIKN_LYKILL, teikn);
    teiknStada.textContent = "Teikn vistað í þessum vafra.";
  } else {
    localStorage.removeItem(GITHUB_TEIKN_LYKILL);
    teiknStada.textContent = "Teikn fjarlægt.";
  }
});

vistaAnthropicTeiknBtn.addEventListener("click", () => {
  const teikn = anthropicTeiknInnsl.value.trim();
  if (teikn) {
    localStorage.setItem(ANTHROPIC_TEIKN_LYKILL, teikn);
    anthropicTeiknStada.textContent = "Lykill vistaður í þessum vafra.";
  } else {
    localStorage.removeItem(ANTHROPIC_TEIKN_LYKILL);
    anthropicTeiknStada.textContent = "Lykill fjarlægður.";
  }
});

vaktaInnskraningu({ requireAuth: true, requireAdmin: true }, (user, gogn) => {
  notandaNafn.textContent = gogn.nafn || user.email;
  adminNetfang = user.email;
  adminUid = user.uid;
  adminNafn = gogn.nafn || "";
  saekjaPostStillingarUrGagnagrunni();
  hladaAllt();

  // Endurhleður allt á 5 mín fresti í stað 30 sek - stjórnborðið gerir fulla
  // yfirferð á öllum spurningum/svörum/notendum í hvert sinn, svo tíðari
  // sjálfvirk endurhleðsla getur klárað daglegan lestrarkvóta Firestore
  // (Spark-áætlun) á örfáum mínútum eftir því sem spurningabankinn stækkar.
  // Sleppir líka endurhleðslu alveg á meðan flipinn er ekki í fókus.
  // Núna aðeins á 30 mín fresti og aðeins ef admin hefur gert eitthvað á síðunni
  // síðasta stundarfjórðunginn - annars las gleymdur opinn flipi þúsundir skjala
  // á klukkustund.
  let sidastaSnertingAdmin = Date.now();
  ["click", "keydown", "touchstart", "scroll", "mousemove"].forEach((heiti) => {
    window.addEventListener(heiti, () => (sidastaSnertingAdmin = Date.now()), { passive: true });
  });
  setInterval(() => {
    if (document.visibilityState === "visible" && Date.now() - sidastaSnertingAdmin < 15 * 60 * 1000) hladaAllt(true);
  }, 5 * 60 * 1000); // á 5 mín fresti: aðeins notendalistinn (~25 lestrar), og bara ef admin er að nota síðuna
});

utskraBtn.addEventListener("click", () => skraUt());
endurhladaBtn.addEventListener("click", () => hladaAllt());
document.getElementById("saekjaAlltBtn").addEventListener("click", async () => {
  const stada = document.getElementById("saekjaAlltStada");
  stada.textContent = "Sæki…";
  hreinsaSpurningasafn();
  await samstillaSpurningasafn({ alltFerskt: true, medSvorum: spurningayfirlitHladid });
  await hladaAllt();
  stada.textContent = "Allt sótt upp á nýtt.";
});

// Fullt yfirlit sækir sömu söfnin (notendur, verkefni, spurningar) í mörgum
// föllum - þau deila hér einni lesningu hvert á meðan hladaAllt er í gangi
// (Firestore rukkar fyrir hvern lesinn skjal). Önnur köll (t.d. eftir breytingu)
// lesa alltaf ferskt.
let deiltLestur = null;
// Spurningasafnið er stærsta safnið (þúsundir skjala) - sjálfvirka endurhleðslan notar síðasta lestur
// í stað þess að sækja það allt aftur. Allir ferskir lestrar (hnappurinn "Endurhlaða", breytingar) uppfæra hann.
function lesaSafn(nafn) {
  // Spurningar: úr geymslunni í vafranum, aðeins breyttar sóttar (~4 lestrar í stað ~2.400).
  if (nafn === "questions") {
    if (deiltLestur && deiltLestur.questions) return deiltLestur.questions;
    const lofordi = samstillaSpurningasafn().then((c) => spurningaSnap(c));
    if (deiltLestur) deiltLestur.questions = lofordi;
    return lofordi;
  }
  if (!deiltLestur) return getDocs(collection(db, nafn));
  if (!deiltLestur[nafn]) deiltLestur[nafn] = getDocs(collection(db, nafn));
  return deiltLestur[nafn];
}

// Sjálfvirk endurhleðsla (sjalfvirkt = true) sækir aðeins notendur (stöðu og "online") -
// spurningar og rétt svör breytast bara þegar admin breytir þeim sjálfur.
async function hladaAllt(sjalfvirkt = false) {
  deiltLestur = {};
  try {
    if (sjalfvirkt) {
      await hladaNotendayfirlit();
      return;
    }
    athugaKonnunOpnun(); // könnunarflipinn var opinn við hleðslu (#konnun)
    await Promise.all([
      hladaNotendayfirlit(),
      hladaVerkefnayfirlit(),
      sidaVerkefniOpin() || spurningayfirlitHladid ? hladaSpurningayfirlit() : Promise.resolve(),
      hladaGraenadeildarAefingar(),
      hladaSerflokkar(),
      samstillaSpurningayfirlit()
    ]);
  } finally {
    deiltLestur = null;
  }
}

// Spurningayfirlitið (allar spurningar + rétt svör, tvö stór söfn) hleðst aðeins þegar Verkefni-flipinn er opnaður.
let spurningayfirlitHladid = false;
function sidaVerkefniOpin() {
  return document.getElementById("sida-verkefni").classList.contains("virk");
}
function athugaSpurningayfirlitOpnun() {
  if (!spurningayfirlitHladid && sidaVerkefniOpin()) hladaSpurningayfirlit();
}
document.getElementById("stjornNav").addEventListener("click", () => setTimeout(athugaSpurningayfirlitOpnun, 0));
document.querySelectorAll(".tolu-kort[data-malsvaedi]").forEach((k) => k.addEventListener("click", () => setTimeout(athugaSpurningayfirlitOpnun, 0)));

// Nemendur sækja ekki allar spurningarnar til að sjá verkefnalistann - þeir lesa eitt lítið
// skjal (meta/virkarSpurningar) með spurningaID -> verkefniID fyrir virkar spurningar.
// Hér er það uppfært þegar það er orðið úrelt (borið saman við síðustu samstillingu í þessum vafra).
async function samstillaSpurningayfirlit() {
  try {
    const snap = await lesaSafn("questions");
    const spurningar = {};
    snap.docs
      .filter((d) => d.data().active === true && d.data().verkefniId)
      .sort((x, y) => (x.id < y.id ? -1 : 1))
      .forEach((d) => (spurningar[d.id] = d.data().verkefniId));
    const innihald = JSON.stringify(spurningar);
    let sidast = null;
    try {
      sidast = localStorage.getItem("gb_spurningayfirlit_samstillt");
    } catch (villa) {
      console.warn(villa);
    }
    if (sidast === innihald) return;
    await _setDoc(doc(db, "meta", "virkarSpurningar"), { spurningar, updatedAt: serverTimestamp() }); // breytir engum spurningum
    try {
      localStorage.setItem("gb_spurningayfirlit_samstillt", innihald);
    } catch (villa) {
      console.warn(villa);
    }
  } catch (villa) {
    console.error("Tókst ekki að samstilla spurningayfirlit", villa);
  }
}

let graenadeildarVerkefniId = "";
let graenadeildarSpurningar = [];
let lidsmenn = [];
let valdarAefingSpurningar = [];

async function hladaGraenadeildarAefingar() {
  hladaMinnisblad();
  await finnaGraenadeildarVerkefni();
  await hladaLidsmenn();
  await endurheimtaAefingarDrog();
  await hladaAefingasogu();
}

// --- Óvistuð æfing: vistast sjálfkrafa svo ekkert tapist ef farið er út úr síðunni ---
// Í vafranum strax við hverja breytingu (gb_aefing_drog_v1) og í gagnagrunninum (graenadeildinAefingar/_drog)
// innan 10 sek / með "💾 Vista". Endurheimt sjálfkrafa við opnun; hreinsað þegar æfingin er vistuð.
const AEFING_DROG_LYKILL = "gb_aefing_drog_v1";
const AEFING_DROG_ID = "_drog";
let aefingDrogVirk = false; // ekki vista fyrr en reynt hefur verið að endurheimta (annars yfirskrifast drögin með tómum lista)
let aefingDrogTimi = null;
function aefingDrogGogn() {
  return {
    t: Date.now(),
    dagsetning: aefingDagsetning.value || "",
    maettir: [...maettirGatlisti.querySelectorAll("input:checked")].map((i) => i.value),
    spurningar: valdarAefingSpurningar.map(({ questionId, texti, grNr, rett, profNemi }) => ({
      questionId, texti, grNr: grNr || null, rett: rett ?? null, ...(profNemi ? { profNemi } : {})
    }))
  };
}
function merkjaAefingBreytta() {
  if (!aefingDrogVirk) return;
  const g = aefingDrogGogn();
  try {
    if (g.spurningar.length) localStorage.setItem(AEFING_DROG_LYKILL, JSON.stringify(g));
    else localStorage.removeItem(AEFING_DROG_LYKILL);
  } catch (villa) {
    console.warn(villa);
  }
  clearTimeout(aefingDrogTimi);
  aefingDrogTimi = setTimeout(vistaAefingarDrogIGrunn, 10000);
}
async function vistaAefingarDrogIGrunn() {
  clearTimeout(aefingDrogTimi);
  if (!aefingDrogVirk) return;
  const g = aefingDrogGogn();
  const ref = doc(db, "graenadeildinAefingar", AEFING_DROG_ID);
  // Tóm drög: tímamerki í stað þess að eyða skjalinu - þá vinnur það gömul afrit í vafra annars tækis.
  await setDoc(ref, g.spurningar.length ? g : { t: g.t, spurningar: [] });
}
async function hreinsaAefingarDrog() {
  clearTimeout(aefingDrogTimi);
  try {
    localStorage.removeItem(AEFING_DROG_LYKILL);
  } catch (villa) {
    console.warn(villa);
  }
  await setDoc(doc(db, "graenadeildinAefingar", AEFING_DROG_ID), { t: Date.now(), spurningar: [] }).catch(() => {});
}
async function endurheimtaAefingarDrog() {
  if (aefingDrogVirk) return;
  let stadbundid = null;
  try {
    stadbundid = JSON.parse(localStorage.getItem(AEFING_DROG_LYKILL) || "null");
  } catch (villa) {
    console.warn(villa);
  }
  let ur = null;
  try {
    const snap = await getDoc(doc(db, "graenadeildinAefingar", AEFING_DROG_ID));
    if (snap.exists()) ur = snap.data();
  } catch (villa) {
    console.warn(villa);
  }
  // Nýjustu drögin ráða (líka tóm drög í gagnagrunninum = æfingin var vistuð/hreinsuð í öðru tæki).
  const nyjust = [stadbundid, ur].filter((x) => x && Array.isArray(x.spurningar)).sort((a, b) => (b.t || 0) - (a.t || 0))[0];
  const drog = nyjust && nyjust.spurningar.length ? nyjust : null;
  if (!drog && stadbundid) {
    try {
      localStorage.removeItem(AEFING_DROG_LYKILL);
    } catch (villa) {
      console.warn(villa);
    }
  }
  if (drog && valdarAefingSpurningar.length === 0) {
    valdarAefingSpurningar = drog.spurningar.map((x) => ({ ...x }));
    // Dagsetningin fylgir aðeins drögum sem eru byrjuð (merktar spurningar) - annars er æfingin í dag.
    if (drog.dagsetning && drog.spurningar.some((x) => x.rett !== null)) aefingDagsetning.value = drog.dagsetning;
    const maettir = new Set(drog.maettir || []);
    maettirGatlisti.querySelectorAll("input").forEach((i) => (i.checked = maettir.has(i.value)));
    const merktar = valdarAefingSpurningar.filter((x) => x.rett !== null).length;
    const kl = new Date(drog.t);
    aefingStada.textContent = `↺ Óvistuð æfing endurheimt (${valdarAefingSpurningar.length} spurningar, ${merktar} merktar, síðast breytt kl. ${String(kl.getHours()).padStart(2, "0")}:${String(kl.getMinutes()).padStart(2, "0")}).`;
    if (merktar && drog.dagsetning && drog.dagsetning < dagsIso(new Date())) {
      const [, m, d] = drog.dagsetning.split("-");
      aefingStada.textContent = `⚠️ Æfingin frá ${Number(d)}.${Number(m)}. hefur ekki verið vistuð (${merktar} merktar spurningar) - ýttu á "Vista æfingu" svo hún komi í söguna.`;
    }
    aefingDrogVirk = true;
    renderValdarAefingSpurningar();
    saekjaAefingaSvor();
  }
  aefingDrogVirk = true;
}
maettirGatlisti.addEventListener("change", merkjaAefingBreytta);
// Hakað við liðsmann: röngu svörin úr prófunum hans bætast í upplesturinn (af handahófi frá 6. ólesnu spurningu).
// Hak tekið af: þær sem bættust við vegna hans og hafa ekki verið lesnar fara aftur út.
maettirGatlisti.addEventListener("change", async (e) => {
  const reitur = e.target.closest("input[type=checkbox]");
  if (!reitur || !aefingDrogVirk) return;
  const nafn = lidsmenn.find((m) => m.id === reitur.value)?.nafn || "";
  if (!reitur.checked) {
    const fyrir = valdarAefingSpurningar.length;
    valdarAefingSpurningar = valdarAefingSpurningar.filter((s) => !(s.rett === null && s.profNemi === reitur.value));
    if (valdarAefingSpurningar.length !== fyrir) {
      aefingDragaStada.textContent = `${fyrir - valdarAefingSpurningar.length} röng svör úr prófum ${nafn} tekin út af listanum.`;
      renderValdarAefingSpurningar();
      merkjaAefingBreytta();
    }
    return;
  }
  try {
    const listi = (await profVillurLidsmanna([reitur.value])).get(reitur.value) || [];
    const fjoldi = await baetaIAefingu(listi);
    aefingDragaStada.textContent = listi.length
      ? `${fjoldi} röng svör úr prófum ${nafn} bættust í upplesturinn` + (fjoldi < listi.length ? ` (${listi.length - fjoldi} voru þegar á listanum).` : ".")
      : `Engin ólærð röng svör úr prófum hjá ${nafn}.`;
  } catch (villa) {
    console.error(villa);
    aefingDragaStada.textContent = "Tókst ekki að sækja röng svör úr prófum: " + villa.message;
  }
});
window.addEventListener("beforeunload", () => {
  if (aefingDrogVirk && valdarAefingSpurningar.length) merkjaAefingBreytta();
});

// --- Minnisblað (to-do) fyrir næstu æfingu ---
// Geymt sem graenadeildinAefingar/_minnisblad (sama admin-safn og æfingarnar - engar nýjar reglur).
// Þegar æfing er vistuð fylgja atriðin henni og ókláruð atriði haldast fyrir næstu æfingu.
const MINNISBLAD_ID = "_minnisblad";
const minnisbladRef = doc(db, "graenadeildinAefingar", MINNISBLAD_ID);
let minnisblad = { dagsetning: "", atridi: [] };
const minnisbladListi = document.getElementById("minnisbladListi");
const minnisbladInnsl = document.getElementById("minnisbladInnsl");
const minnisbladDags = document.getElementById("minnisbladDags");
const minnisbladHreinsaBtn = document.getElementById("minnisbladHreinsaBtn");
const minnisbladStada = document.getElementById("minnisbladStada");
const VIKUDAGAR_THF = ["sunnudaginn", "mánudaginn", "þriðjudaginn", "miðvikudaginn", "fimmtudaginn", "föstudaginn", "laugardaginn"];
const MANUDIR_LANG = ["janúar", "febrúar", "mars", "apríl", "maí", "júní", "júlí", "ágúst", "september", "október", "nóvember", "desember"];

function dagsIso(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function aefingarDagsTexti(iso) {
  if (!iso) return "";
  const [a, m, d] = iso.split("-").map(Number);
  const dags = new Date(a, m - 1, d);
  return `Fyrir æfinguna ${VIKUDAGAR_THF[dags.getDay()]} ${d}. ${MANUDIR_LANG[m - 1]}`;
}

// Æfing-kortið á Yfirliti: næsta æfing (dagsetning minnisblaðsins), staða minnisblaðs og síðasta æfing.
let sidastaAefing = null;
const VIKUDAGAR_STUTT = ["sun.", "mán.", "þri.", "mið.", "fim.", "fös.", "lau."];
function stuttDags(iso) {
  const [a, m, d] = iso.split("-").map(Number);
  return `${VIKUDAGAR_STUTT[new Date(a, m - 1, d).getDay()]} ${d}. ${MANADARHEITI_STUTT[m - 1]}`;
}
function uppfaeraAefingarKort() {
  const gildi = document.getElementById("yfirlitAefing");
  const undir = document.getElementById("yfirlitAefingUndir");
  if (!gildi) return;
  const iDag = dagsIso(new Date());
  const naest = minnisblad.dagsetning && minnisblad.dagsetning >= iDag ? minnisblad.dagsetning : "";
  gildi.textContent = naest ? (naest === iDag ? "Í dag" : stuttDags(naest)) : "Engin skráð";
  gildi.classList.toggle("tala-litil", !naest || naest !== iDag);
  const linur = [];
  const fjoldi = minnisblad.atridi.length;
  if (fjoldi) {
    const eftir = minnisblad.atridi.filter((x) => !x.buid).length;
    linur.push(`📝 ${eftir} af ${fjoldi} atriðum eftir`);
  } else {
    linur.push("📝 Minnisblaðið er tómt");
  }
  if (sidastaAefing) {
    const sp = sidastaAefing.spurningar || [];
    const rett = sp.filter((x) => x.rett).length;
    linur.push(`Síðast ${sidastaAefing.dagsetning ? stuttDags(sidastaAefing.dagsetning) : ""}: ${rett}/${sp.length} rétt`);
  }
  undir.textContent = linur.join(" · ");
}

function birtaMinnisblad() {
  uppfaeraAefingarKort();
  minnisbladDags.textContent = aefingarDagsTexti(aefingDagsetning.value);
  minnisbladListi.innerHTML = "";
  if (minnisblad.atridi.length === 0) {
    const li = document.createElement("li");
    li.className = "minnisblad-tomt";
    li.textContent = "Ekkert á listanum ennþá.";
    minnisbladListi.appendChild(li);
  }
  minnisblad.atridi.forEach((atridi) => {
    const li = document.createElement("li");
    li.classList.toggle("buid", !!atridi.buid);
    const label = document.createElement("label");
    const hak = document.createElement("input");
    hak.type = "checkbox";
    hak.checked = !!atridi.buid;
    hak.addEventListener("change", () => {
      atridi.buid = hak.checked;
      birtaMinnisblad();
      vistaMinnisblad();
    });
    const texti = document.createElement("span");
    texti.textContent = atridi.texti;
    label.append(hak, texti);
    const eyda = document.createElement("button");
    eyda.type = "button";
    eyda.className = "minnisblad-eyda";
    eyda.textContent = "✕";
    eyda.title = "Eyða";
    eyda.setAttribute("aria-label", `Eyða: ${atridi.texti}`);
    eyda.addEventListener("click", () => {
      minnisblad.atridi = minnisblad.atridi.filter((x) => x !== atridi);
      birtaMinnisblad();
      vistaMinnisblad();
    });
    li.append(label, eyda);
    minnisbladListi.appendChild(li);
  });
  minnisbladHreinsaBtn.hidden = !minnisblad.atridi.some((x) => x.buid);
}

async function vistaMinnisblad() {
  minnisblad.dagsetning = aefingDagsetning.value || "";
  uppfaeraAefingarKort();
  minnisbladStada.textContent = "Vista…";
  try {
    await setDoc(minnisbladRef, {
      dagsetning: minnisblad.dagsetning,
      atridi: minnisblad.atridi.map(({ id, texti, buid }) => ({ id, texti, buid: !!buid })),
      updatedAt: serverTimestamp()
    });
    minnisbladStada.textContent = "Vistað ✓";
  } catch (villa) {
    console.error(villa);
    minnisbladStada.textContent = `Tókst ekki að vista (${villa.code || villa.message})`;
  }
}

async function hladaMinnisblad() {
  try {
    const snap = await getDoc(minnisbladRef);
    if (snap.exists()) {
      const g = snap.data();
      minnisblad = { dagsetning: g.dagsetning || "", atridi: Array.isArray(g.atridi) ? g.atridi : [] };
      // Minnisblaðið er fyrir ákveðna æfingu (t.d. á miðvikudaginn) - sú dagsetning er valin ef hún er ekki liðin.
      if (minnisblad.dagsetning && minnisblad.dagsetning >= dagsIso(new Date())) aefingDagsetning.value = minnisblad.dagsetning;
    }
  } catch (villa) {
    console.error("Tókst ekki að sækja minnisblaðið", villa);
  }
  birtaMinnisblad();
}

document.getElementById("minnisbladForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const texti = minnisbladInnsl.value.trim();
  if (!texti) return;
  minnisblad.atridi.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), texti, buid: false });
  minnisbladInnsl.value = "";
  birtaMinnisblad();
  vistaMinnisblad();
});
minnisbladHreinsaBtn.addEventListener("click", () => {
  minnisblad.atridi = minnisblad.atridi.filter((x) => !x.buid);
  birtaMinnisblad();
  vistaMinnisblad();
});
aefingDagsetning.addEventListener("change", merkjaAefingBreytta);
aefingDagsetning.addEventListener("change", () => {
  birtaMinnisblad();
  vistaMinnisblad();
});

// Grænadeildar-verkefnið (spurningabankinn, birtur sem "Hraðaspurningar" í
// leiknum) er stofnað handvirkt (sjá scripts/upload-questions.js) og titillinn
// getur verið ólíkur milli keyrslna - því er leitað að undirstreng frekar en
// að treysta á fast Firestore-ID. Passar bæði gamla og nýja titilinn.
async function finnaGraenadeildarVerkefni() {
  if (graenadeildarVerkefniId && graenadeildarSpurningar.length > 0) return;

  const verkefnaSnap = await lesaSafn("verkefni");
  const fundid = verkefnaSnap.docs.find((d) => {
    const titill = (d.data().title || "").toLowerCase();
    return titill.includes("grænadeildin") || titill.includes("hraðaspurningar");
  });

  if (!fundid) {
    graenadeildarVerkefniId = "";
    graenadeildarSpurningar = [];
    return;
  }

  graenadeildarVerkefniId = fundid.id;

  const spurningarSnap = await lesaSafn("questions");
  graenadeildarSpurningar = spurningarSnap.docs
    .filter((d) => d.data().verkefniId === graenadeildarVerkefniId && d.data().active !== false)
    .map((d) => ({ id: d.id, text: d.data().text, grNr: d.data().grNr || null, forgangur: !!d.data().aefingForgangur }));
}

async function hladaLidsmenn() {
  const snap = await getDocs(collection(db, "graenadeildinLidsmenn"));
  lidsmenn = snap.docs
    .map((d) => ({ id: d.id, nafn: d.data().nafn }))
    .sort((a, b) => a.nafn.localeCompare(b.nafn, "is"));

  renderLidsmannaTafla();
  renderMaettirGatlisti();
}

function renderLidsmannaTafla() {
  lidsmannaTafla.innerHTML = "";
  if (lidsmenn.length === 0) {
    lidsmannaTafla.innerHTML = `<tr><td colspan="2">Enginn liðsmaður skráður ennþá.</td></tr>`;
    return;
  }

  lidsmenn.forEach((madur) => {
    const tr = document.createElement("tr");
    const nafnTd = document.createElement("td");
    nafnTd.textContent = madur.nafn;

    const adgerdTd = document.createElement("td");

    const breytaBtn = document.createElement("button");
    breytaBtn.type = "button";
    breytaBtn.className = "smabtn";
    breytaBtn.textContent = "Breyta nafni";
    breytaBtn.addEventListener("click", async () => {
      const nyttNafn = prompt("Nýtt nafn:", madur.nafn);
      if (!nyttNafn || !nyttNafn.trim()) return;
      await updateDoc(doc(db, "graenadeildinLidsmenn", madur.id), { nafn: nyttNafn.trim() });
      hladaLidsmenn();
    });

    const eydaBtn = document.createElement("button");
    eydaBtn.type = "button";
    eydaBtn.className = "smabtn";
    eydaBtn.textContent = "Eyða";
    eydaBtn.addEventListener("click", async () => {
      if (!confirm(`Eyða ${madur.nafn}? Fyrri æfingar halda samt nafninu sem er skráð hjá þeim.`)) return;
      await deleteDoc(doc(db, "graenadeildinLidsmenn", madur.id));
      hladaLidsmenn();
    });

    adgerdTd.appendChild(breytaBtn);
    adgerdTd.appendChild(eydaBtn);

    tr.appendChild(nafnTd);
    tr.appendChild(adgerdTd);
    lidsmannaTafla.appendChild(tr);
  });
}

function renderMaettirGatlisti() {
  const valdirIdar = new Set(
    [...maettirGatlisti.querySelectorAll("input:checked")].map((i) => i.value)
  );

  maettirGatlisti.innerHTML = "";

  if (lidsmenn.length === 0) {
    maettirGatlisti.innerHTML = "<p>Bættu fyrst við liðsmönnum hér fyrir ofan.</p>";
    return;
  }

  lidsmenn.forEach((madur) => {
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.value = madur.id;
    checkbox.checked = valdirIdar.has(madur.id);
    label.appendChild(checkbox);
    label.appendChild(document.createTextNode(madur.nafn));
    maettirGatlisti.appendChild(label);
  });
}

bataLidsmadurBtn.addEventListener("click", async () => {
  const nafn = nyttLidsmadurInnsl.value.trim();
  if (!nafn) return;
  await addDoc(collection(db, "graenadeildinLidsmenn"), { nafn, createdAt: serverTimestamp() });
  nyttLidsmadurInnsl.value = "";
  hladaLidsmenn();
});

nyttLidsmadurInnsl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    bataLidsmadurBtn.click();
  }
});

aefingSpurningaLeit.addEventListener("input", () => {
  const leit = samraema(aefingSpurningaLeit.value);
  aefingLeitarNidurstodur.innerHTML = "";
  if (!leit || leit.length < 2) return;

  const valdirIdar = new Set(valdarAefingSpurningar.map((s) => s.questionId));
  const nidurstodur = graenadeildarSpurningar
    .filter((s) => !valdirIdar.has(s.id) && s.text.toLowerCase().includes(leit))
    .slice(0, 8);

  nidurstodur.forEach((s) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = s.text;
    btn.addEventListener("click", () => {
      valdarAefingSpurningar.push({ questionId: s.id, texti: s.text, grNr: s.grNr, rett: null });
      aefingSpurningaLeit.value = "";
      aefingLeitarNidurstodur.innerHTML = "";
      renderValdarAefingSpurningar();
      saekjaAefingaSvor();
    });
    aefingLeitarNidurstodur.appendChild(btn);
  });
});

function renderValdarAefingSpurningar() {
  merkjaAefingBreytta();
  aefingValdarSpurningar.innerHTML = "";

  if (valdarAefingSpurningar.length === 0) {
    aefingValdarSpurningar.innerHTML =
      "<p>Engar spurningar valdar ennþá — leitaðu að þeim hér fyrir ofan.</p>";
    return;
  }

  valdarAefingSpurningar.forEach((s, index) => {
    const rad = document.createElement("div");
    rad.className = "aefing-spurning-rad";

    const texti = document.createElement("span");
    texti.className = "texti";
    texti.textContent = `${index + 1}. ${s.grNr ? `[nr. ${s.grNr}] ` : ""}${s.texti}`;
    const svar = aefingaSvar.get(s.questionId);
    if (svar) {
      const svarEl = document.createElement("span");
      svarEl.className = "aefing-svar";
      svarEl.textContent = svar;
      texti.appendChild(svarEl);
    }
    rad.appendChild(texti);

    const togglar = document.createElement("div");
    togglar.className = "rett-rangt-togglar";

    const rettBtn = document.createElement("button");
    rettBtn.type = "button";
    rettBtn.textContent = "Rétt";
    rettBtn.className = "rett" + (s.rett === true ? " virkur" : "");
    rettBtn.addEventListener("click", () => {
      s.rett = s.rett === true ? null : true;
      renderValdarAefingSpurningar();
    });

    const rangtBtn = document.createElement("button");
    rangtBtn.type = "button";
    rangtBtn.textContent = "Náðist ekki";
    rangtBtn.className = "rangt" + (s.rett === false ? " virkur" : "");
    rangtBtn.addEventListener("click", () => {
      s.rett = s.rett === false ? null : false;
      renderValdarAefingSpurningar();
    });

    togglar.appendChild(rettBtn);
    togglar.appendChild(rangtBtn);
    rad.appendChild(togglar);

    const fjarlaegjaBtn = document.createElement("button");
    fjarlaegjaBtn.type = "button";
    fjarlaegjaBtn.className = "fjarlaegja-btn";
    fjarlaegjaBtn.title = "Fjarlægja";
    fjarlaegjaBtn.textContent = "✕";
    fjarlaegjaBtn.addEventListener("click", () => {
      valdarAefingSpurningar.splice(index, 1);
      renderValdarAefingSpurningar();
    });
    rad.appendChild(fjarlaegjaBtn);

    aefingValdarSpurningar.appendChild(rad);
  });
}

renderValdarAefingSpurningar();

// --- Hraðaspurninga-æfing: draga spurningar af handahófi og lesa þær upp ---
// Rétt svör (answers/{id}) eru sótt aðeins fyrir valdar spurningar (30 í hverju "in"-kalli).
const aefingaSvar = new Map(); // spurningaID -> svar til að sýna upplesara
let notadarAefingaSpurningar = new Set(); // hafa komið á fyrri æfingu
let nadustEkkiAdur = []; // [{ questionId, texti }] sem náðust ekki á fyrri æfingum (nýjasta fyrst)
let nadustEkkiSidustuTvaer = []; // náðust ekki á síðustu tveimur æfingum (og ekki náð seinna) - fara með í næstu
let aefingarIPasu = new Set(); // náðust ekki tvær æfingar í röð - í pásu á næstu æfingu
let sidastaAefingaStada = new Map(); // spurningaID -> síðasta niðurstaða á vistaðri æfingu

// Röng svör úr prófum hjá liðsmönnum sem er hakað við (Mættir): liðsmaður -> nemandi eftir fornafni.
// Spurning sem hefur síðan náðst á æfingu telst lærð og kemur ekki aftur; spurning í pásu kemur ekki heldur.
const fornafnLykill = (n) => (n || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().split(/\s+/)[0];
async function profVillurLidsmanna(lidsmadurIds) {
  const ut = new Map();
  if (!lidsmadurIds.length) return ut;
  const [uSnap, pSnap, qSnap] = await Promise.all([
    getDocs(collection(db, "users")),
    getDocs(query(collection(db, "verkefni"), where("tegund", "==", "prof"))),
    lesaSafn("questions")
  ]);
  const textar = new Map(qSnap.docs.map((d) => [d.id, d.data().text]));
  lidsmadurIds.forEach((lid) => {
    const madur = lidsmenn.find((m) => m.id === lid);
    if (!madur) return;
    const lykill = fornafnLykill(madur.nafn);
    const uids = new Set(uSnap.docs.filter((u) => u.data().role !== "admin" && fornafnLykill(u.data().nafn) === lykill).map((u) => u.id));
    const listi = [];
    pSnap.docs.forEach((p) => {
      const x = p.data();
      if (x.active !== false || !uids.has((x.leyfdirNotendur || [])[0])) return;
      Object.entries(x.yfirferd || {}).forEach(([qid, rett]) => {
        if (rett === false && textar.has(qid) && sidastaAefingaStada.get(qid)?.rett !== true && !aefingarIPasu.has(qid)) listi.push({ questionId: qid, texti: textar.get(qid), profNemi: lid });
      });
    });
    ut.set(lid, listi);
  });
  return ut;
}

function synilegtSvar(svor) {
  const s = (svor || [])[0] || "";
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
}

async function saekjaAefingaSvor() {
  const vantar = [...new Set(valdarAefingSpurningar.map((s) => s.questionId))].filter((id) => !aefingaSvar.has(id));
  if (vantar.length === 0) return;
  try {
    for (let i = 0; i < vantar.length; i += 30) {
      const hluti = vantar.slice(i, i + 30);
      const snap = await getDocs(query(collection(db, "answers"), where(documentId(), "in", hluti)));
      snap.forEach((d) => aefingaSvar.set(d.id, synilegtSvar(d.data().correctAnswers)));
      hluti.forEach((id) => { if (!aefingaSvar.has(id)) aefingaSvar.set(id, ""); });
    }
  } catch (villa) {
    console.error("Tókst ekki að sækja svör", villa);
  }
  renderValdarAefingSpurningar();
}

function stokka(fylki) {
  for (let i = fylki.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [fylki[i], fylki[j]] = [fylki[j], fylki[i]];
  }
  return fylki;
}

// Draga hraðapakka: ~25 spurningar í pakka (sjá UMFERD_STAERD). Spurningar sem náðust ekki á síðustu tveimur
// æfingum fara alltaf með (nema þær hafi náðst seinna skiptið) og dreifast af handahófi frá 6. spurningu (fyrstu 5
// eru aðrar spurningar) um fremri hluta listans svo þær komi örugglega upp. Spurningar í pásu (náðust ekki tvær
// æfingar í röð) koma ekki. Ólesnar spurningar sem eru þegar á listanum ganga svo fyrir, síðan nýjar, síðan notaðar.
const AEFING_PAKKI = 25;
const AEFING_FYRSTU_ANNARS = 5;
const AEFING_FORGANGS_SVID = 100; // forgangsspurningar (t.d. "Fyrsti hraði") dreifast af handahófi yfir fyrstu 100
document.getElementById("aefingDragaBtn").addEventListener("click", async () => {
  await finnaGraenadeildarVerkefni();
  const pakkar = Math.max(1, Math.min(20, parseInt(aefingFjoldi.value, 10) || 10));
  const mark = pakkar * AEFING_PAKKI;
  const merktar = valdarAefingSpurningar.filter((s) => s.rett !== null);
  const olesnar = valdarAefingSpurningar.filter((s) => s.rett === null);
  const iNotkun = new Set([...merktar.map((s) => s.questionId), ...aefingarIPasu]);
  const missir = nadustEkkiSidustuTvaer
    .filter((s) => !iNotkun.has(s.questionId))
    .map((s) => ({ questionId: s.questionId, texti: s.texti, grNr: s.grNr || null, rett: null }));
  missir.forEach((s) => iNotkun.add(s.questionId));
  let fjProf = 0;
  try {
    const profV = await profVillurLidsmanna([...maettirGatlisti.querySelectorAll("input:checked")].map((i) => i.value));
    profV.forEach((l) => l.forEach((s) => {
      if (iNotkun.has(s.questionId)) return;
      iNotkun.add(s.questionId);
      missir.push({ questionId: s.questionId, texti: s.texti, grNr: null, rett: null, profNemi: s.profNemi });
      fjProf++;
    }));
  } catch (villa) {
    console.error("Tókst ekki að sækja röng svör úr prófum", villa);
  }
  const adurOlesnar = olesnar.filter((s) => !iNotkun.has(s.questionId));
  adurOlesnar.forEach((s) => iNotkun.add(s.questionId));
  const lausar = graenadeildarSpurningar.filter((s) => !iNotkun.has(s.id));
  const sem = (s) => ({ questionId: s.id, texti: s.text, grNr: s.grNr, rett: null });
  const nyjar = stokka(lausar.filter((s) => !notadarAefingaSpurningar.has(s.id))).map(sem);
  const notadar = stokka(lausar.filter((s) => notadarAefingaSpurningar.has(s.id))).map(sem);
  const adrar = [...adurOlesnar, ...nyjar, ...notadar];
  const fyrstu = missir.length ? adrar.slice(0, AEFING_FYRSTU_ANNARS) : [];
  const restin = adrar.slice(fyrstu.length);
  const blanda = stokka([...missir, ...restin.slice(0, missir.length)]);
  const listi = [...fyrstu, ...blanda, ...restin.slice(missir.length)].slice(0, Math.max(mark, fyrstu.length + blanda.length));
  // Forgangsspurningar (aefingForgangur, t.d. "Fyrsti hraði") sem hafa ekki komið á æfingu: af handahófi í fyrstu 100.
  const forgangsIds = new Set(
    graenadeildarSpurningar.filter((s) => s.forgangur && !notadarAefingaSpurningar.has(s.id) && !aefingarIPasu.has(s.id)).map((s) => s.id)
  );
  if (forgangsIds.size) {
    const forgangs = [...forgangsIds].map((id) => listi.find((s) => s.questionId === id) || sem(graenadeildarSpurningar.find((s) => s.id === id)));
    const adrir = listi.filter((s) => !forgangsIds.has(s.questionId));
    const pottur = stokka([...forgangs, ...adrir.slice(0, Math.max(0, AEFING_FORGANGS_SVID - forgangs.length))]);
    // Fyrstu 5 eru áfram ekki spurningar sem náðust ekki (þær koma frá 6. spurningu).
    const missirIds = new Set(missir.map((s) => s.questionId));
    const upphaf = pottur.filter((s) => !missirIds.has(s.questionId)).slice(0, AEFING_FYRSTU_ANNARS);
    const fremstar = [...upphaf, ...pottur.filter((s) => !upphaf.includes(s))];
    listi.splice(0, listi.length, ...fremstar, ...adrir.slice(Math.max(0, AEFING_FORGANGS_SVID - forgangs.length)));
    listi.length = Math.min(listi.length, Math.max(mark, fremstar.length));
  }
  valdarAefingSpurningar = [...merktar, ...listi];
  const fjNyjar = listi.filter((s) => !notadarAefingaSpurningar.has(s.questionId)).length;
  const fjPasa = [...aefingarIPasu].filter((id) => graenadeildarSpurningar.some((s) => s.id === id)).length;
  aefingDragaStada.textContent =
    `${listi.length} spurningar í ${pakkar} hraðapökkum: ${missir.length - fjProf} sem náðust ekki á síðustu tveimur æfingum` +
    (fjProf ? ` og ${fjProf} röng svör úr prófum þeirra sem mæta` : "") +
    ` (af handahófi frá ${AEFING_FYRSTU_ANNARS + 1}. spurningu) + ${listi.length - missir.length} aðrar (${fjNyjar} hafa aldrei komið á æfingu).` +
    (fjPasa ? ` ${fjPasa} í pásu (náðust ekki tvær æfingar í röð).` : "") +
    ` ${graenadeildarSpurningar.filter((s) => !notadarAefingaSpurningar.has(s.id) && !valdarAefingSpurningar.some((v) => v.questionId === s.id)).length} ónotaðar eftir af ${graenadeildarSpurningar.length}.`;
  renderValdarAefingSpurningar();
  merkjaAefingBreytta();
  saekjaAefingaSvor();
});

document.getElementById("aefingNadustEkkiBtn").addEventListener("click", () => {
  const valdir = new Set(valdarAefingSpurningar.map((s) => s.questionId));
  const baeta = nadustEkkiAdur.filter((s) => !valdir.has(s.questionId));
  if (baeta.length === 0) {
    aefingDragaStada.textContent = "Engar spurningar sem náðust ekki á fyrri æfingum (eða þær eru þegar á listanum).";
    return;
  }
  baeta.forEach((s) => valdarAefingSpurningar.push({ questionId: s.questionId, texti: s.texti, grNr: s.grNr || null, rett: null }));
  aefingDragaStada.textContent = `${baeta.length} spurningum bætt við sem náðust ekki áður.`;
  renderValdarAefingSpurningar();
  saekjaAefingaSvor();
});

// Í röð eftir númerunum úr "Grænadeildin (3)" skjalinu (reiturinn grNr, sjá scripts/numera-graenadeildina.js).
const aefingFraNr = document.getElementById("aefingFraNr");
document.getElementById("aefingIRodBtn").addEventListener("click", async () => {
  await finnaGraenadeildarVerkefni();
  const fra = parseInt(aefingFraNr.value, 10) || 1;
  const valdir = new Set(valdarAefingSpurningar.map((s) => s.questionId));
  const iRod = graenadeildarSpurningar
    .filter((s) => s.grNr && s.grNr >= fra && !valdir.has(s.id))
    .sort((a, b) => a.grNr - b.grNr);
  if (iRod.length === 0) {
    aefingDragaStada.textContent = `Engar spurningar frá nr. ${fra}.`;
    return;
  }
  iRod.forEach((s) => valdarAefingSpurningar.push({ questionId: s.id, texti: s.text, grNr: s.grNr, rett: null }));
  aefingDragaStada.textContent = `${iRod.length} spurningum bætt við í röð (nr. ${iRod[0].grNr}–${iRod[iRod.length - 1].grNr}).`;
  renderValdarAefingSpurningar();
  saekjaAefingaSvor();
});

document.getElementById("aefingHreinsaBtn").addEventListener("click", () => {
  if (valdarAefingSpurningar.length && !confirm("Fjarlægja allar spurningarnar af listanum?")) return;
  valdarAefingSpurningar = [];
  aefingDragaStada.textContent = "Spurningar sem hafa ekki komið á æfingu áður ganga fyrir.";
  renderValdarAefingSpurningar();
  hreinsaAefingarDrog();
});

if (!aefingDagsetning.value) {
  const i = new Date();
  aefingDagsetning.value = `${i.getFullYear()}-${String(i.getMonth() + 1).padStart(2, "0")}-${String(i.getDate()).padStart(2, "0")}`;
}

// Upplestur: spurningarnar birtast sem eitt skjal sem er skrollað í gegnum (spurning + svar).
// Ýtt er á "Síðasta" við síðustu spurninguna sem var lesin - þá er farið yfir þær lesnu
// (rétt / náðist ekki) og næsta umferð byrjar á spurningunni þar á eftir.
const UMFERD_STAERD = 25; // viðmið: ~25 spurningar á 90 sek
const UMFERD_SEK = 90;
const upplestur = {
  el: document.getElementById("upplestur"),
  stada: document.getElementById("upplesturStada"),
  timi: document.getElementById("upplesturTimi"),
  efni: document.getElementById("upplesturEfni"),
  umferdByrjun: 0,
  umferdEnd: 0, // fyrsta nr sem tilheyrir ekki umferðinni (sett þegar ýtt er á "Síðasta")
  umferd: 1,
  timiByrjadi: 0,
  timiNotadur: 0,
  klukka: null
};

function nyrTakki(texti, klasi, smellur) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = klasi;
  b.textContent = texti;
  b.addEventListener("click", smellur);
  return b;
}

function formatMinSek(sek) {
  const a = Math.abs(sek);
  return `${Math.floor(a / 60)}:${String(a % 60).padStart(2, "0")}`;
}

function birtaKlukku() {
  const t = upplestur.timi;
  if (!upplestur.timiByrjadi) {
    t.textContent = `▶ ${formatMinSek(UMFERD_SEK)}`;
    t.classList.remove("buinn", "lagur", "gangi");
    return;
  }
  const eftir = Math.ceil(UMFERD_SEK - (Date.now() - upplestur.timiByrjadi) / 1000);
  t.textContent = `${eftir < 0 ? "+" : ""}${formatMinSek(eftir)}`;
  t.classList.add("gangi");
  t.classList.toggle("buinn", eftir <= 0);
  t.classList.toggle("lagur", eftir > 0 && eftir <= 10);
}

function stodvaKlukku() {
  if (upplestur.timiByrjadi && upplestur.klukka) {
    upplestur.timiNotadur = Math.round((Date.now() - upplestur.timiByrjadi) / 1000);
  }
  clearInterval(upplestur.klukka);
  upplestur.klukka = null;
}

function nullstillaKlukku() {
  stodvaKlukku();
  upplestur.timiByrjadi = 0;
  upplestur.timiNotadur = 0;
  birtaKlukku();
}

upplestur.timi.addEventListener("click", () => {
  if (upplestur.klukka) {
    nullstillaKlukku(); // ýtt aftur = byrja upp á nýtt
    return;
  }
  upplestur.timiByrjadi = Date.now();
  upplestur.klukka = setInterval(birtaKlukku, 250);
  birtaKlukku();
});

function byrjaUmferd(byrjun, umferd) {
  upplestur.umferdByrjun = byrjun;
  upplestur.umferdEnd = 0;
  upplestur.umferd = umferd;
  nullstillaKlukku();
}

// 1) Lestur: allar ólesnar spurningar í einu skjali.
function birtaLestur() {
  const byrjun = upplestur.umferdByrjun;
  const fjoldi = valdarAefingSpurningar.length;
  upplestur.stada.textContent = `Hraðapakki ${upplestur.umferd}`;
  upplestur.timi.hidden = false;
  upplestur.efni.innerHTML = "";
  upplestur.efni.scrollTop = 0;
  const skjal = document.createElement("ol");
  skjal.className = "upplestur-skjal";
  for (let i = byrjun; i < fjoldi; i++) {
    const s = valdarAefingSpurningar[i];
    const nr = i - byrjun + 1;
    const li = document.createElement("li");
    const nrEl = document.createElement("span");
    nrEl.className = "skjal-nr";
    nrEl.textContent = `${nr}.`;
    if (s.grNr) {
      const g = document.createElement("small");
      g.textContent = `#${s.grNr}`;
      nrEl.appendChild(g);
    }
    const texti = document.createElement("div");
    texti.className = "skjal-texti";
    const sp = document.createElement("div");
    sp.className = "skjal-spurning";
    sp.textContent = s.texti;
    const sv = document.createElement("div");
    sv.className = "skjal-svar";
    const svar = aefingaSvar.get(s.questionId);
    sv.textContent = svar === undefined ? "…" : svar || "(ekkert svar skráð)";
    texti.append(sp, sv);
    li.append(nrEl, texti, nyrTakki("Síðasta", "skjal-sidasta", () => {
      upplestur.umferdEnd = i + 1;
      stodvaKlukku();
      birtaMerkingu();
    }));
    skjal.appendChild(li);
    if (nr % UMFERD_STAERD === 0 && i < fjoldi - 1) {
      const skil = document.createElement("li");
      skil.className = "skjal-skil";
      skil.textContent = `${nr} spurningar`;
      skjal.appendChild(skil);
    }
  }
  upplestur.efni.appendChild(skjal);
}

// 2) Yfirferð: lesnu spurningarnar merktar rétt / náðist ekki.
function birtaMerkingu() {
  merkjaAefingBreytta();
  const byrjun = upplestur.umferdByrjun;
  const lok = upplestur.umferdEnd;
  const umf = valdarAefingSpurningar.slice(byrjun, lok);
  const omerktar = umf.filter((s) => s.rett === null).length;
  upplestur.stada.textContent = `Hraðapakki ${upplestur.umferd} · yfirferð`;
  upplestur.timi.hidden = true;
  const skrun = upplestur.efni.scrollTop;
  upplestur.efni.innerHTML = "";

  const haus = document.createElement("div");
  haus.className = "upplestur-yfirhaus";
  const h = document.createElement("h2");
  h.textContent = `${umf.length} spurningar lesnar` + (upplestur.timiNotadur ? ` á ${formatMinSek(upplestur.timiNotadur)}` : "");
  const p = document.createElement("p");
  p.textContent = omerktar ? `Merktu hvað kom og hvað ekki (${omerktar} eftir).` : `${umf.filter((s) => s.rett).length}/${umf.length} rétt`;
  const flyti = document.createElement("div");
  flyti.className = "merking-flyti";
  flyti.append(
    nyrTakki("✓ Allar ómerktar rétt", "smabtn", () => {
      umf.forEach((s) => { if (s.rett === null) s.rett = true; });
      birtaMerkingu();
    }),
    nyrTakki("✗ Allar ómerktar náðust ekki", "smabtn", () => {
      umf.forEach((s) => { if (s.rett === null) s.rett = false; });
      birtaMerkingu();
    })
  );
  flyti.querySelectorAll("button").forEach((b) => (b.disabled = omerktar === 0));
  haus.append(h, p, flyti);
  upplestur.efni.appendChild(haus);

  const listi = document.createElement("ol");
  listi.className = "upplestur-skjal merking";
  umf.forEach((s, k) => {
    const li = document.createElement("li");
    li.className = s.rett === true ? "er-rett" : s.rett === false ? "er-rangt" : "";
    const nrEl = document.createElement("span");
    nrEl.className = "skjal-nr";
    nrEl.textContent = `${k + 1}.`;
    if (s.grNr) {
      const g = document.createElement("small");
      g.textContent = `#${s.grNr}`;
      nrEl.appendChild(g);
    }
    const texti = document.createElement("div");
    texti.className = "skjal-texti";
    const sp = document.createElement("div");
    sp.className = "skjal-spurning";
    sp.textContent = s.texti;
    const sv = document.createElement("div");
    sv.className = "skjal-svar";
    sv.textContent = aefingaSvar.get(s.questionId) || "";
    texti.append(sp, sv);
    const takkar = document.createElement("span");
    takkar.className = "merking-takkar";
    [["✓", true, "rett", "Kom"], ["✗", false, "rangt", "Náðist ekki"]].forEach(([t, gildi, kl, titill]) => {
      const b = nyrTakki(t, kl + (s.rett === gildi ? " virkur" : ""), () => {
        s.rett = s.rett === gildi ? null : gildi;
        birtaMerkingu();
      });
      b.title = titill;
      b.setAttribute("aria-label", titill);
      takkar.appendChild(b);
    });
    li.append(nrEl, texti, takkar);
    listi.appendChild(li);
  });
  upplestur.efni.appendChild(listi);

  const fotur = document.createElement("div");
  fotur.className = "upplestur-yfirfotur";
  fotur.appendChild(nyrTakki("← Aftur í lesturinn", "smabtn", () => {
    upplestur.umferdEnd = 0;
    birtaLestur();
  }));
  const fjoldi = valdarAefingSpurningar.length;
  const afram = nyrTakki(
    omerktar ? `Merktu ${omerktar} í viðbót` : lok < fjoldi ? `Næsta umferð (${fjoldi - lok} spurningar eftir) →` : "Klára",
    "aðal-hnappur",
    () => {
      if (lok < fjoldi) {
        byrjaUmferd(lok, upplestur.umferd + 1);
        birtaLestur();
      } else {
        lokaUpplestri();
      }
    }
  );
  afram.disabled = omerktar > 0;
  fotur.appendChild(afram);
  if (lok < fjoldi) fotur.appendChild(nyrTakki("Hætta hér", "smabtn", lokaUpplestri));
  upplestur.efni.appendChild(fotur);
  upplestur.efni.scrollTop = skrun;
}

// Merktar spurningar frá fyrri degi sem voru aldrei vistaðar sem æfing (t.d. gleymdist að ýta á "Vista æfingu"):
// vistaðar sem æfing þess dags; ólesnu spurningarnar haldast í listanum fyrir nýju æfinguna.
// Er nákvæmlega þessi æfing (sömu spurningar og niðurstöður) þegar vistuð? Kemur í veg fyrir tvítekningar.
async function erAefingThegarVistud(spurningar) {
  const lykill = (l) => JSON.stringify(l.map((x) => [x.questionId, x.rett]));
  const snap = await getDocs(collection(db, "graenadeildinAefingar"));
  return snap.docs.some((d) => !d.id.startsWith("_") && lykill(d.data().spurningar || []) === lykill(spurningar));
}

async function vistaGamlaAefingu() {
  const merktar = valdarAefingSpurningar.filter((x) => x.rett !== null);
  if (await erAefingThegarVistud(merktar)) {
    valdarAefingSpurningar = valdarAefingSpurningar.filter((x) => x.rett === null);
    aefingDagsetning.value = dagsIso(new Date());
    renderValdarAefingSpurningar();
    merkjaAefingBreytta();
    return;
  }
  await saekjaAefingaSvor();
  await addDoc(collection(db, "graenadeildinAefingar"), {
    dagsetning: aefingDagsetning.value,
    maettir: [...maettirGatlisti.querySelectorAll("input:checked")].map((i) => i.value),
    spurningar: merktar.map((x) => ({
      questionId: x.questionId,
      texti: x.texti,
      svar: aefingaSvar.get(x.questionId) || "",
      grNr: x.grNr || null,
      rett: x.rett
    })),
    minnisblad: [],
    createdAt: serverTimestamp()
  });
  valdarAefingSpurningar = valdarAefingSpurningar.filter((x) => x.rett === null);
  aefingDagsetning.value = dagsIso(new Date());
  renderValdarAefingSpurningar();
  merkjaAefingBreytta();
  hladaAefingasogu();
}

async function opnaUpplestur() {
  if (valdarAefingSpurningar.length === 0) {
    aefingStada.textContent = "Dragðu fyrst spurningar (eða bættu þeim við).";
    return;
  }
  const merktarAdur = valdarAefingSpurningar.filter((x) => x.rett !== null).length;
  const dags = aefingDagsetning.value;
  if (merktarAdur && dags && dags < dagsIso(new Date())) {
    const [, m, d] = dags.split("-");
    if (
      confirm(
        `${merktarAdur} merktar spurningar eru frá æfingunni ${Number(d)}.${Number(m)}. sem hefur ekki verið vistuð.\n\n` +
          "OK = vista hana sem æfingu þess dags og byrja nýja æfingu í dag (ólesnu spurningarnar fylgja með).\n" +
          "Hætta við = halda áfram í sama lista."
      )
    ) {
      try {
        await vistaGamlaAefingu();
      } catch (villa) {
        console.error(villa);
        aefingStada.textContent = `Villa við að vista fyrri æfingu (${villa.code || villa.message}).`;
        return;
      }
      if (valdarAefingSpurningar.length === 0) {
        aefingStada.textContent = "Fyrri æfingin var vistuð. Dragðu spurningar fyrir nýju æfinguna.";
        return;
      }
    }
  }
  aefingStada.textContent = "";
  // Byrjar á fyrstu ómerktu spurningunni
  const fyrstaOmerkt = valdarAefingSpurningar.findIndex((s) => s.rett === null);
  if (fyrstaOmerkt === -1) {
    aefingStada.textContent = "Allar spurningarnar eru merktar - ýttu á \"Vista æfingu\".";
    return;
  }
  // Ómerktar á eftir fyrstu ómerktu færast saman svo skjalið sé samfellt
  const merktar = valdarAefingSpurningar.filter((s) => s.rett !== null);
  const omerktar = valdarAefingSpurningar.filter((s) => s.rett === null);
  valdarAefingSpurningar = [...merktar, ...omerktar];
  byrjaUmferd(merktar.length, merktar.length ? upplestur.umferd + 1 : 1);
  upplestur.el.hidden = false;
  document.body.classList.add("upplestur-opinn");
  birtaLestur();
  saekjaAefingaSvor().then(() => {
    if (!upplestur.el.hidden && !upplestur.umferdEnd) birtaLestur();
  });
}

function lokaUpplestri() {
  stodvaKlukku();
  upplestur.el.hidden = true;
  document.body.classList.remove("upplestur-opinn");
  renderValdarAefingSpurningar();
  const omerktar = valdarAefingSpurningar.filter((s) => s.rett === null).length;
  aefingStada.textContent = omerktar
    ? `${omerktar} spurningar eru ólesnar - ýttu á "Byrja æfingu" til að halda áfram, eða "Vista æfingu" til að vista án þeirra.`
    : "Farðu yfir listann og ýttu á \"Vista æfingu\".";
  vistaAefinguBtn.scrollIntoView({ behavior: "smooth", block: "center" });
}

byrjaAefinguBtn.addEventListener("click", opnaUpplestur);
document.getElementById("upplesturVista").addEventListener("click", async (e) => {
  const takki = e.currentTarget;
  takki.disabled = true;
  takki.textContent = "Vista…";
  try {
    merkjaAefingBreytta();
    await vistaAefingarDrogIGrunn();
    takki.textContent = "Vistað ✓";
  } catch (villa) {
    console.error(villa);
    takki.textContent = "Villa – reyndu aftur";
  }
  setTimeout(() => {
    takki.disabled = false;
    takki.textContent = "💾 Vista";
  }, 2000);
});
document.getElementById("upplesturLoka").addEventListener("click", lokaUpplestri);
document.addEventListener("keydown", (e) => {
  if (!upplestur.el.hidden && e.key === "Escape") lokaUpplestri();
});

vistaAefinguBtn.addEventListener("click", async () => {
  const dagsetning = aefingDagsetning.value;
  if (!dagsetning) {
    aefingStada.textContent = "Veldu dagsetningu.";
    return;
  }

  if (valdarAefingSpurningar.length === 0) {
    aefingStada.textContent = "Bættu við að minnsta kosti einni spurningu.";
    return;
  }

  const olesnar = valdarAefingSpurningar.filter((s) => s.rett === null).length;
  if (olesnar === valdarAefingSpurningar.length) {
    aefingStada.textContent = "Engin spurning er merkt ennþá - ýttu á \"Byrja æfingu\".";
    return;
  }
  if (olesnar > 0) {
    if (!confirm(`${olesnar} spurningar eru ómerktar (ólesnar). Vista æfinguna án þeirra?`)) return;
    valdarAefingSpurningar = valdarAefingSpurningar.filter((s) => s.rett !== null);
  }

  const maettir = [...maettirGatlisti.querySelectorAll("input:checked")].map((i) => i.value);

  vistaAefinguBtn.disabled = true;
  aefingStada.textContent = "Vista…";

  try {
    if (await erAefingThegarVistud(valdarAefingSpurningar)) {
      aefingStada.textContent = "Þessi æfing var þegar vistuð - ekki vistuð aftur.";
      valdarAefingSpurningar = [];
      hreinsaAefingarDrog();
      renderValdarAefingSpurningar();
      return;
    }
    await addDoc(collection(db, "graenadeildinAefingar"), {
      dagsetning,
      maettir,
      spurningar: valdarAefingSpurningar.map((s) => ({
        questionId: s.questionId,
        texti: s.texti,
        svar: aefingaSvar.get(s.questionId) || "",
        grNr: s.grNr || null,
        rett: s.rett
      })),
      minnisblad: minnisblad.atridi.map(({ texti, buid }) => ({ texti, buid: !!buid })),
      createdAt: serverTimestamp()
    });
    // Kláruð atriði fylgja æfingunni; ókláruð haldast á minnisblaðinu fyrir næstu æfingu.
    if (minnisblad.atridi.length) {
      minnisblad.atridi = minnisblad.atridi.filter((x) => !x.buid);
      birtaMinnisblad();
      vistaMinnisblad();
    }

    aefingStada.textContent = "Æfing vistuð.";
    valdarAefingSpurningar = [];
    hreinsaAefingarDrog();
    renderValdarAefingSpurningar();
    aefingDragaStada.textContent = "Spurningar sem hafa ekki komið á æfingu áður ganga fyrir.";
    renderMaettirGatlisti();
    hladaAefingasogu();
  } catch (villa) {
    console.error(villa);
    aefingStada.textContent = `Villa við að vista (${villa.code || villa.message}).`;
  } finally {
    vistaAefinguBtn.disabled = false;
  }
});

async function hladaAefingasogu() {
  aefingaTafla.innerHTML = `<tr><td colspan="6">Sæki æfingar…</td></tr>`;

  const snap = await getDocs(collection(db, "graenadeildinAefingar"));
  if (snap.empty) {
    aefingaTafla.innerHTML = `<tr><td colspan="6">Engar æfingar skráðar ennþá.</td></tr>`;
    return;
  }

  const lidsmannaNofn = new Map(lidsmenn.map((m) => [m.id, m.nafn]));

  const aefingar = snap.docs
    .filter((d) => !d.id.startsWith("_")) // _minnisblad, _drog
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort(
      (a, b) =>
        (a.dagsetning || "").localeCompare(b.dagsetning || "") ||
        (a.createdAt?.toMillis?.() || 0) - (b.createdAt?.toMillis?.() || 0)
    );

  // Fyrir "Draga spurningar" (ónotaðar ganga fyrir) og "Bæta við þeim sem náðust ekki áður".
  // Spurning sem náðist seinna telst ekki lengur "náðist ekki".
  sidastaAefing = aefingar.length ? aefingar[aefingar.length - 1] : null;
  uppfaeraAefingarKort();
  if (aefingar.length === 0) {
    aefingaTafla.innerHTML = `<tr><td colspan="6">Engar æfingar skráðar ennþá.</td></tr>`;
    return;
  }
  notadarAefingaSpurningar = new Set();
  const sidastaStada = new Map();
  aefingar.forEach((a) => (a.spurningar || []).forEach((sp) => {
    notadarAefingaSpurningar.add(sp.questionId);
    sidastaStada.set(sp.questionId, sp);
  }));
  nadustEkkiAdur = [...sidastaStada.values()].filter((sp) => sp.rett === false).reverse();
  sidastaAefingaStada = sidastaStada;
  // Síðustu tvær æfingar: nýjasta niðurstaða hverrar spurningar ræður (náðist hún seinna skiptið er henni sleppt).
  // Spurning sem náðist ekki á BÁÐUM síðustu æfingum fer í pásu (kemur ekki á næstu æfingu); eftir pásuna
  // telst hún aftur "náðist ekki" á síðustu tveimur og kemur þá sjálfkrafa aftur.
  const [eldri, nyrri] = aefingar.length >= 2 ? aefingar.slice(-2) : [null, aefingar[aefingar.length - 1]];
  const iEldri = new Map((eldri?.spurningar || []).map((sp) => [sp.questionId, sp]));
  const iNyrri = new Map((nyrri?.spurningar || []).map((sp) => [sp.questionId, sp]));
  nadustEkkiSidustuTvaer = [];
  aefingarIPasu = new Set();
  new Set([...iEldri.keys(), ...iNyrri.keys()]).forEach((id) => {
    const a = iEldri.get(id);
    const b = iNyrri.get(id);
    if (a?.rett === false && b?.rett === false) aefingarIPasu.add(id);
    else if (b ? b.rett === false : a?.rett === false) nadustEkkiSidustuTvaer.push(b || a);
  });
  const haestaNr = Math.max(0, ...[...sidastaStada.values()].map((sp) => sp.grNr || 0));
  if (haestaNr) {
    aefingFraNr.value = haestaNr + 1;
    aefingFraNr.title = `Síðast lesið á æfingu: nr. ${haestaNr}`;
  }

  aefingaTafla.innerHTML = "";
  aefingar.forEach((aefing) => {
    const spurningar = aefing.spurningar || [];
    const fjoldiRett = spurningar.filter((s) => s.rett).length;
    const hlutfall = spurningar.length ? Math.round((fjoldiRett / spurningar.length) * 100) : 0;
    const maettirNofn =
      (aefing.maettir || []).map((id) => lidsmannaNofn.get(id) || "Óþekktur").join(", ") || "—";

    const tr = document.createElement("tr");

    const dagsTd = document.createElement("td");
    dagsTd.textContent = aefing.dagsetning || "—";

    const maettirTd = document.createElement("td");
    maettirTd.textContent = maettirNofn;

    const fjoldiTd = document.createElement("td");
    fjoldiTd.textContent = spurningar.length;

    const rettTd = document.createElement("td");
    rettTd.textContent = fjoldiRett;

    const hlutfallTd = document.createElement("td");
    hlutfallTd.textContent = `${hlutfall}%`;

    const adgerdTd = document.createElement("td");
    const missti = spurningar.filter((sp) => sp.rett === false);
    let nanarTr = null;
    if (missti.length) {
      const sjaBtn = document.createElement("button");
      sjaBtn.type = "button";
      sjaBtn.className = "smabtn";
      sjaBtn.textContent = `Náðust ekki (${missti.length})`;
      sjaBtn.addEventListener("click", () => {
        if (nanarTr) {
          nanarTr.remove();
          nanarTr = null;
          return;
        }
        nanarTr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 6;
        const ol = document.createElement("ol");
        ol.className = "aefing-missti";
        missti.forEach((sp) => {
          const li = document.createElement("li");
          li.textContent = sp.svar ? `${sp.texti} — ${sp.svar}` : sp.texti;
          ol.appendChild(li);
        });
        td.appendChild(ol);
        nanarTr.appendChild(td);
        tr.after(nanarTr);
      });
      adgerdTd.appendChild(sjaBtn);
    }
    const minnis = aefing.minnisblad || [];
    if (minnis.length) {
      let minnisTr = null;
      const minnisBtn = document.createElement("button");
      minnisBtn.type = "button";
      minnisBtn.className = "smabtn";
      minnisBtn.textContent = `📝 ${minnis.length}`;
      minnisBtn.title = "Minnisblað æfingarinnar";
      minnisBtn.addEventListener("click", () => {
        if (minnisTr) {
          minnisTr.remove();
          minnisTr = null;
          return;
        }
        minnisTr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 6;
        const ul = document.createElement("ul");
        ul.className = "aefing-missti";
        minnis.forEach((m) => {
          const li = document.createElement("li");
          li.textContent = `${m.buid ? "✓" : "○"} ${m.texti}`;
          ul.appendChild(li);
        });
        td.appendChild(ul);
        minnisTr.appendChild(td);
        tr.after(minnisTr);
      });
      adgerdTd.appendChild(minnisBtn);
    }
    const eydaBtn = document.createElement("button");
    eydaBtn.type = "button";
    eydaBtn.className = "smabtn";
    eydaBtn.textContent = "Eyða";
    eydaBtn.addEventListener("click", async () => {
      if (!confirm("Eyða þessari æfingu?")) return;
      await deleteDoc(doc(db, "graenadeildinAefingar", aefing.id));
      hladaAefingasogu();
    });
    adgerdTd.appendChild(eydaBtn);

    tr.appendChild(dagsTd);
    tr.appendChild(maettirTd);
    tr.appendChild(fjoldiTd);
    tr.appendChild(rettTd);
    tr.appendChild(hlutfallTd);
    tr.appendChild(adgerdTd);
    aefingaTafla.appendChild(tr);
  });
}

function formatSkjatimi(sekundur) {
  if (!sekundur) return "0 mín";
  // Heildarfjöldi mínútna er rúnnaður EINU SINNI, svo úrkoman getur aldrei
  // orðið "X klst 60 mín" (sem gerðist þegar klst/mín voru rúnnuð hvort í
  // sínu lagi - t.d. 59 mín 59 sek rúnnaðist upp í 60 mín án þess að bera sig
  // upp í næstu klukkustund).
  const heildarMin = Math.round(sekundur / 60);
  const klst = Math.floor(heildarMin / 60);
  const min = heildarMin % 60;
  return klst > 0 ? `${klst} klst ${min} mín` : `${min} mín`;
}

// "Online" = hefur skrifað lastActive (sjá vistaSkjatima/innskráning í
// quiz.js) á síðustu 2 mínútum - sama glugga og skjátímamælingin flæðir á.
const ONLINE_THOLMORK_MS = 4 * 60 * 1000; // hjartslátturinn skrifast á 2 mín fresti
function erOnline(lastActive) {
  return !!lastActive && Date.now() - lastActive < ONLINE_THOLMORK_MS;
}

function samaDagur(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

// Dagsetning og tími á íslensku sniði óháð tungumálastillingu vafrans (24 klst, "29. okt").
const MANADARHEITI_STUTT = ["jan.", "feb.", "mar.", "apr.", "maí", "jún.", "júl.", "ágú.", "sep.", "okt.", "nóv.", "des."];
function formatKlukka(d) {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function formatDagsStutt(ms) {
  if (!ms) return "—";
  const d = new Date(ms);
  const nuna = new Date();
  const timi = formatKlukka(d);
  if (samaDagur(d, nuna)) return `í dag kl. ${timi}`;
  const igaer = new Date(nuna);
  igaer.setDate(igaer.getDate() - 1);
  if (samaDagur(d, igaer)) return `í gær kl. ${timi}`;
  return `${d.getDate()}. ${MANADARHEITI_STUTT[d.getMonth()]} kl. ${timi}`;
}

// Litar röð verkefnis í Verkefni-töflunni eftir þeim notendum sem það er
// takmarkað við (leyfdirNotendur, sjá "Velja notendur") - svo sjáist í fljótu
// bragði hvers "einkaverkefni" hvert er. Séu notendurnir fleiri en einn
// blandast litir þeirra. Handvirkur listi sem bætt er við eftir þörfum, engin
// tengsl við gögnin sjálf.
// Lykill = fornafn án broddstafa/hástafa, svo liturinn haldist þó nafninu sé breytt (t.d. "julia sigurdard" ->
// "Júlía Dís Sigurðardóttir").
const NOTENDA_LITIR = {
  hekla: "#cffafe",
  hinrik: "#dcfce7",
  julia: "#fae8ff"
};
function notendaLitur(nafn) {
  const fyrsta = (nafn || "").trim().split(/\s+/)[0] || "";
  return NOTENDA_LITIR[fyrsta.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()];
}


// Hrá gildi (ekki birt strengi) fyrir hvern raðanlegan dálk, notað bæði til
// að raða og til að varðveita röðunina þegar taflan er endurbyggð.
const RODUNAR_LYKLAR = {
  nafn: (r) => (r.nafn || "").toLowerCase(),
  fjoldiSvarad: (r) => r.fjoldiSvarad,
  fjoldiPass: (r) => r.fjoldiPass,
  fjoldiRett: (r) => r.fjoldiRett,
  nakvaemni: (r) => r.nakvaemni,
  skjatimi: (r) => r.skjatimi,
  nyskraning: (r) => r.nyskraning ?? -Infinity,
  sidastSvarad: (r) => r.sidastSvarad ?? -Infinity
};

let notendaRadir = [];
let notendaVerkefnaTitlar = new Map();
let notendaRodunarDalkur = "sidastSvarad"; // nývirkasti notandinn efst
let notendaRodunarStefna = -1; // 1 = vaxandi, -1 = minnkandi

// "Liðið" = Júlía, Hinrik og Hekla (fyrsta nafn, án hástafa/broddstafa); allir hinir eru í "Aðrir".
const LID_FYRSTU_NOFN = ["julia", "hinrik", "hekla"];
function erLidsmadur(nafn) {
  const fyrsta = (nafn || "").trim().split(/\s+/)[0] || "";
  return LID_FYRSTU_NOFN.includes(fyrsta.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase());
}
// Kyn nemenda (Hinrik og Sólon eru strákar, Hekla og Júlía stelpur; hin óviss) - notað til að sleppa "virk/ur" o.þ.h.
function kynNemanda(nafn) {
  const fyrsta = (nafn || "").trim().split(/\s+/)[0] || "";
  const n = fyrsta.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (n === "hinrik" || n === "solon") return "kk";
  if (n === "hekla" || n === "julia") return "kvk";
  return undefined;
}
function kynsord(kyn, kk, kvk, hvort) {
  return kyn === "kk" ? kk : kyn === "kvk" ? kvk : hvort;
}
let notendaHopur = "lid"; // "lid" | "adrir"
document.querySelectorAll("#notendaHopar [data-hopur]").forEach((btn) => {
  btn.addEventListener("click", () => {
    notendaHopur = btn.dataset.hopur;
    document.querySelectorAll("#notendaHopar [data-hopur]").forEach((b) => b.classList.toggle("virkur", b === btn));
    ytaVidPanell.hidden = true;
    birtaNotendaRadir();
  });
});

// Skjáskotssnið: falið nöfn (í staðinn "Nemandi N"), engin Aðgerð-dálkur og
// sleppir notendum í flokki "aðrir" (t.d. prufuaðgangar, ekki alvöru
// nemendur) - svo kennarinn geti tekið skjáskot af töflunni og deilt án
// þess að persónugreina neinn eða sýna stjórnunarhnappa.
let skjaskotsSnid = false;
const skjaskotsSnidBtn = document.getElementById("skjaskotsSnidBtn");
const takaSkjaskotBtn = document.getElementById("takaSkjaskotBtn");
const adgerdHaus = document.getElementById("adgerdHaus");
const nyskraningHaus = document.getElementById("nyskraningHaus");
skjaskotsSnidBtn.addEventListener("click", () => {
  skjaskotsSnid = !skjaskotsSnid;
  skjaskotsSnidBtn.textContent = skjaskotsSnid ? "Birta aftur" : "Skjáskotssnið";
  skjaskotsSnidBtn.classList.toggle("virkur", skjaskotsSnid);
  adgerdHaus.hidden = skjaskotsSnid;
  takaSkjaskotBtn.hidden = !skjaskotsSnid;
  birtaNotendaRadir();
});

// html2canvas (sjá script-merki í stjornbord.html) teiknar #notendaTafla
// upp í myndflöt og vistar hann sem PNG - svo kennarinn þurfi ekki að taka
// skjáskot handvirkt með stýrikerfinu sínu.
takaSkjaskotBtn.addEventListener("click", async () => {
  takaSkjaskotBtn.disabled = true;
  takaSkjaskotBtn.textContent = "Tek skjáskot…";
  try {
    const myndflotur = await html2canvas(notendaTafla.closest("table"), {
      backgroundColor: "#ffffff",
      scale: 2
    });
    const tengill = document.createElement("a");
    tengill.href = myndflotur.toDataURL("image/png");
    tengill.download = `frammistada-nemenda-${new Date().toISOString().slice(0, 10)}.png`;
    tengill.click();
  } catch (villa) {
    console.error(villa);
    alert("Tókst ekki að taka skjáskot. Reyndu aftur.");
  } finally {
    takaSkjaskotBtn.disabled = false;
    takaSkjaskotBtn.textContent = "Taka skjáskot";
  }
});

document.querySelectorAll("#notendaTafla thead th[data-rada]").forEach((th) => {
  th.addEventListener("click", () => {
    const dalkur = th.dataset.rada;
    if (notendaRodunarDalkur === dalkur) {
      notendaRodunarStefna *= -1;
    } else {
      notendaRodunarDalkur = dalkur;
      notendaRodunarStefna = 1;
    }
    birtaNotendaRadir();
  });
});

// ---- Ýta við (áminningarpóstur) ----
const ytaVidPanell = document.getElementById("ytaVidPanell");
const ytaVidTitill = document.getElementById("ytaVidTitill");
const ytaVidUpplysingar = document.getElementById("ytaVidUpplysingar");
const ytaVidValkostir = document.getElementById("ytaVidValkostir");
const ytaVidSendaBtn = document.getElementById("ytaVidSendaBtn");
const ytaVidMailtoTengill = document.getElementById("ytaVidMailtoTengill");
const ytaVidHaettaBtn = document.getElementById("ytaVidHaettaBtn");
const ytaVidStada = document.getElementById("ytaVidStada");
const ytaVidMyndahamur = document.getElementById("ytaVidMyndahamur");

function dagarSidanVirk(r) {
  if (!r.lastActive) return null;
  return Math.floor((Date.now() - r.lastActive) / (24 * 60 * 60 * 1000));
}

let ytaVidNotandi = null;
let ytaVidValinId = null;

function ytaVidCtx() {
  return { nafn: ytaVidNotandi.nafn, dagar: dagarSidanVirk(ytaVidNotandi), kyn: ytaVidNotandi.kyn };
}

function ytaVidUppfaeraMailto() {
  const a = hladaAminningar().find((x) => x.id === ytaVidValinId);
  ytaVidMailtoTengill.href = a && ytaVidNotandi?.email ? mailtoSlod(ytaVidNotandi.email, a, ytaVidCtx()) : "#";
}

function opnaYtaVid(r) {
  ytaVidNotandi = r;
  ytaVidStada.textContent = "";
  ytaVidTitill.textContent = `Ýta við: ${r.nafn}`;
  const dagar = dagarSidanVirk(r);
  ytaVidUpplysingar.textContent =
    `${r.email || "Ekkert netfang skráð"} · síðast ${kynsord(r.kyn, "virkur", "virk", "virk/ur")} ${r.lastActive ? formatDagsStutt(r.lastActive) : "aldrei"}` +
    (dagar !== null ? ` (${dagar === 1 ? "1 dagur" : dagar + " dagar"})` : "") +
    (r.sidastYttVid ? ` · síðast ýtt við ${formatDagsStutt(r.sidastYttVid)} (${r.fjoldiYttVid} sinnum samtals)` : "") +
    (postStillt() ? "" : " · Póstsending ekki stillt (Stillingar → Áminningar) - \"Senda póst\" opnar þá póstforritið.");

  const aminningar = hladaAminningar();
  ytaVidValinId = aminningar[Math.floor(Math.random() * aminningar.length)].id;
  ytaVidValkostir.innerHTML = "";
  aminningar.forEach((a) => {
    const kort = document.createElement("label");
    kort.className = "aminning-kort valkostur";
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "ytaVidAminning";
    radio.value = a.id;
    radio.checked = a.id === ytaVidValinId;
    radio.addEventListener("change", () => {
      ytaVidValinId = a.id;
      ytaVidUppfaeraMailto();
    });
    const mynd = document.createElement("img");
    mynd.src = myndaForskodun(a);
    mynd.alt = "";
    mynd.loading = "lazy";
    const titill = document.createElement("strong");
    titill.textContent = fyllaInn(a.titill, ytaVidCtx());
    const texti = document.createElement("span");
    texti.textContent = fyllaInn(a.texti, ytaVidCtx());
    kort.append(radio, mynd, titill, texti);
    ytaVidValkostir.appendChild(kort);
  });
  ytaVidUppfaeraMailto();
  ytaVidTimi.value = "";
  ytaVidUppfaeraTimasetningu();
  ytaVidPanell.hidden = false;
  ytaVidPanell.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

ytaVidHaettaBtn.addEventListener("click", () => {
  ytaVidPanell.hidden = true;
});

// ---- Tímasettar áminningar (stakar sendingar, Apps Script sér um sendinguna) ----
const ytaVidTimi = document.getElementById("ytaVidTimi");
const ytaVidTimasetjaBtn = document.getElementById("ytaVidTimasetjaBtn");
const ytaVidAfturkallaBtn = document.getElementById("ytaVidAfturkallaBtn");
const ytaVidTimasettStada = document.getElementById("ytaVidTimasettStada");

function formatTimaKl(ms) {
  return new Date(ms).toLocaleString("is-IS", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

function timiSemInnslattur(ms) {
  return new Date(ms - new Date(ms).getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

const FELLD_ASTAEDUR = { online: "nemandinn var online", of_sein: "sendingin varð of sein", villa: "villa við sendingu" };

function ytaVidUppfaeraTimasetningu() {
  const r = ytaVidNotandi;
  const bid = r?.aaetladAminning;
  ytaVidAfturkallaBtn.hidden = !bid;
  ytaVidTimasettStada.textContent = bid
    ? `⏰ Áminning áætluð ${formatTimaKl(bid.kl)}`
    : r?.aminningFelld
      ? `Síðasta tímasetta áminning (${formatTimaKl(r.aminningFelld.kl)}) var ekki send: ${FELLD_ASTAEDUR[r.aminningFelld.astaeda] || r.aminningFelld.astaeda}.`
      : "";
  if (!ytaVidTimi.value || bid) {
    const sjalfgefid = bid ? bid.kl : (() => { const d = new Date(Date.now() + 24 * 3600000); d.setHours(17, 0, 0, 0); return d.getTime(); })();
    ytaVidTimi.value = timiSemInnslattur(sjalfgefid);
  }
}

ytaVidTimasetjaBtn.addEventListener("click", async () => {
  const r = ytaVidNotandi;
  const a = hladaAminningar().find((x) => x.id === ytaVidValinId);
  if (!r || !a) return;
  if (!r.email) {
    ytaVidTimasettStada.textContent = "Notandinn hefur ekkert netfang skráð.";
    return;
  }
  if (!skriptaStillt()) {
    ytaVidTimasettStada.textContent = "Tímasetning krefst Apps Script (Stillingar → Áminningar).";
    return;
  }
  const kl = new Date(ytaVidTimi.value).getTime();
  if (!kl || kl < Date.now() + 10 * 60000) {
    ytaVidTimasettStada.textContent = "Veldu tíma sem er að minnsta kosti 10 mínútum fram í tímann.";
    return;
  }
  ytaVidTimasetjaBtn.disabled = true;
  ytaVidTimasettStada.textContent = "Tímasetja…";
  try {
    await timasetjaPost({
      id: r.uid,
      uid: r.uid,
      sendaKl: kl,
      til: r.email,
      nafn: r.nafn,
      aminning: a,
      dagar: dagarSidanVirk(r),
      kyn: r.kyn,
      myndahamur: ytaVidMyndahamur.value
    });
    r.aaetladAminning = { id: a.id, kl };
    r.aminningFelld = null;
    await updateDoc(doc(db, "users", r.uid), { aaetladAminning: r.aaetladAminning, aminningFelld: deleteField() });
    ytaVidUppfaeraTimasetningu();
    birtaNotendaRadir();
  } catch (villa) {
    console.error(villa);
    ytaVidTimasettStada.textContent = "Tókst ekki að tímasetja: " + villa.message;
  }
  ytaVidTimasetjaBtn.disabled = false;
});

ytaVidAfturkallaBtn.addEventListener("click", async () => {
  const r = ytaVidNotandi;
  if (!r?.aaetladAminning) return;
  ytaVidAfturkallaBtn.disabled = true;
  try {
    await afturkallaTimasetta(r.uid);
    await updateDoc(doc(db, "users", r.uid), { aaetladAminning: deleteField() });
    r.aaetladAminning = null;
    ytaVidTimasettStada.textContent = "Hætt við tímasettu áminninguna.";
    ytaVidAfturkallaBtn.hidden = true;
    birtaNotendaRadir();
  } catch (villa) {
    console.error(villa);
    ytaVidTimasettStada.textContent = "Tókst ekki að hætta við: " + villa.message;
  }
  ytaVidAfturkallaBtn.disabled = false;
});

// Sækir niðurstöður tímasettra áminninga frá Apps Script (sent / hætt við) og skráir þær á notendurna.
let timasettarSamstillast = false;
async function samstillaTimasettar() {
  if (timasettarSamstillast || !skriptaStillt()) return;
  const nu = Date.now();
  const bidandi = notendaRadir.filter((r) => r.aaetladAminning && r.aaetladAminning.kl <= nu);
  if (bidandi.length === 0) return;
  timasettarSamstillast = true;
  try {
    const listi = await saekjaTimasettar();
    const hreinsa = [];
    for (const r of bidandi) {
      const h = listi.find((x) => x.id === r.uid);
      if (h && h.stada === "bid") continue; // enn í bið
      const breytingar = { aaetladAminning: deleteField() };
      if (h && h.stada === "sent") {
        Object.assign(breytingar, { sidastYttVid: Timestamp.fromMillis(h.timi), fjoldiYttVid: increment(1), aminningFelld: deleteField() });
        r.sidastYttVid = h.timi;
        r.fjoldiYttVid += 1;
        r.aminningFelld = null;
      } else if (h) {
        breytingar.aminningFelld = { kl: h.timi || r.aaetladAminning.kl, astaeda: h.stada, villa: h.villa || null };
        r.aminningFelld = breytingar.aminningFelld;
      } else if (nu - r.aaetladAminning.kl < 24 * 3600000) {
        continue; // Apps Script hefur ekki skráð neitt ennþá - reyna aftur seinna
      }
      await updateDoc(doc(db, "users", r.uid), breytingar);
      r.aaetladAminning = null;
      if (h) hreinsa.push(r.uid);
    }
    if (hreinsa.length) await hreinsaTimasettar(hreinsa);
    birtaNotendaRadir();
  } catch (villa) {
    console.warn("Tókst ekki að samstilla tímasettar áminningar", villa);
  } finally {
    timasettarSamstillast = false;
  }
}

async function skraYttVid(r) {
  await updateDoc(doc(db, "users", r.uid), { sidastYttVid: serverTimestamp(), fjoldiYttVid: increment(1) });
  r.sidastYttVid = Date.now();
  r.fjoldiYttVid += 1;
  birtaNotendaRadir();
}

ytaVidMailtoTengill.addEventListener("click", (e) => {
  if (!ytaVidNotandi || !ytaVidNotandi.email) {
    e.preventDefault();
    return;
  }
  // Póstforritið opnast - skráum áminninguna svo sjáist að ýtt var við.
  skraYttVid(ytaVidNotandi).catch((v) => console.error(v));
});

ytaVidSendaBtn.addEventListener("click", async () => {
  const r = ytaVidNotandi;
  const a = hladaAminningar().find((x) => x.id === ytaVidValinId);
  if (!r || !a) return;
  if (!r.email) {
    ytaVidStada.textContent = "Notandinn hefur ekkert netfang skráð.";
    return;
  }
  if (r.sidastYttVid && Date.now() - r.sidastYttVid < 12 * 60 * 60 * 1000) {
    if (!confirm(`${r.nafn} fékk áminningu fyrir minna en 12 tímum síðan. Senda aftur?`)) return;
  }
  if (!postStillt()) {
    ytaVidStada.textContent = "Póstsending er ekki stillt í þessum vafra (Stillingar → Áminningar) - opna póstforritið í staðinn…";
    skraYttVid(r).catch((v) => console.error(v));
    window.location.href = ytaVidMailtoTengill.href;
    return;
  }
  ytaVidSendaBtn.disabled = true;
  ytaVidStada.textContent = "Sendi…";
  try {
    await sendaPost({ til: r.email, nafn: r.nafn, aminning: a, dagar: dagarSidanVirk(r), kyn: r.kyn, myndahamur: ytaVidMyndahamur.value });
    await skraYttVid(r);
    ytaVidStada.textContent = `Póstur sendur á ${r.email} ✅`;
  } catch (villa) {
    console.error(villa);
    ytaVidStada.textContent = "Tókst ekki að senda: " + villa.message;
  }
  ytaVidSendaBtn.disabled = false;
});

// ---- Stillingar: póststillingar og áminningasniðmát ----
const emailjsService = document.getElementById("emailjsService");
const emailjsTemplate = document.getElementById("emailjsTemplate");
const emailjsKey = document.getElementById("emailjsKey");
const vistaPostBtn = document.getElementById("vistaPostBtn");
const profaPostBtn = document.getElementById("profaPostBtn");
const skriptaUrl = document.getElementById("skriptaUrl");
const skriptaLykilord = document.getElementById("skriptaLykilord");
const vistaSkriptuBtn = document.getElementById("vistaSkriptuBtn");
const afritaKodaBtn = document.getElementById("afritaKodaBtn");
const appsScriptKodiEl = document.getElementById("appsScriptKodi");
const postStada = document.getElementById("postStada");
const aminningaListi = document.getElementById("aminningaListi");

appsScriptKodiEl.textContent = APPS_SCRIPT_KODI;
afritaKodaBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(APPS_SCRIPT_KODI);
    afritaKodaBtn.textContent = "Afritað ✓";
  } catch {
    const r = document.createRange();
    r.selectNodeContents(appsScriptKodiEl);
    getSelection().removeAllRanges();
    getSelection().addRange(r);
    afritaKodaBtn.textContent = "Valið - ýttu á Ctrl/Cmd+C";
  }
  setTimeout(() => (afritaKodaBtn.textContent = "Afrita kóða"), 2500);
});
{
  const sk = lesaSkriptuStillingar();
  skriptaUrl.value = sk.url;
  skriptaLykilord.value = sk.lykilord;
}
// Póststillingarnar eru líka geymdar á notandaskjali admin (users/{uid}.postStillingar,
// aðeins hann sjálfur má lesa það) svo þær týnist ekki þegar vafragögnum er eytt
// eða stjórnborðið er opnað í öðrum vafra/tæki.
async function saekjaPostStillingarUrGagnagrunni() {
  try {
    const snap = await getDoc(doc(db, "users", adminUid));
    const st = snap.data()?.postStillingar;
    if (!st?.url || !st?.lykilord) return;
    const nuna = lesaSkriptuStillingar();
    if (nuna.url && nuna.lykilord) return; // vafrinn er þegar stilltur
    vistaSkriptuStillingar({ url: st.url, lykilord: st.lykilord });
    skriptaUrl.value = st.url;
    skriptaLykilord.value = st.lykilord;
    postStada.textContent = "Póststillingar sóttar úr gagnagrunninum (vistaðar áður).";
  } catch (villa) {
    console.error(villa);
  }
}

vistaSkriptuBtn.addEventListener("click", () => {
  vistaSkriptuStillingar({ url: skriptaUrl.value, lykilord: skriptaLykilord.value });
  if (adminUid) {
    updateDoc(doc(db, "users", adminUid), {
      postStillingar: { url: skriptaUrl.value.trim(), lykilord: skriptaLykilord.value.trim() }
    }).catch((villa) => console.error(villa));
    // Slóðin (án lykilorðs) svo síða nemenda geti látið vita af "Óska eftir spurningum" (sjá tilkynnaOsk í js/quiz.js).
    setDoc(doc(db, "meta", "oskaPostur"), { url: skriptaUrl.value.trim() }).catch((villa) => console.error(villa));
  }
  postStada.textContent = postStillt() ? "Vistað - póstsending er stillt í þessum vafra." : "Vistað, en bæði URL og lykilorð þurfa að vera til staðar.";
});
{
  const st = lesaPostStillingar();
  emailjsService.value = st.service;
  emailjsTemplate.value = st.template;
  emailjsKey.value = st.key;
}

vistaPostBtn.addEventListener("click", () => {
  vistaPostStillingar({ service: emailjsService.value, template: emailjsTemplate.value, key: emailjsKey.value });
  postStada.textContent = postStillt() ? "Vistað - póstsending er stillt í þessum vafra." : "Vistað, en vantar eitthvað af þremur reitum - þá opnast póstforritið í staðinn.";
});

profaPostBtn.addEventListener("click", async () => {
  if (!postStillt()) {
    postStada.textContent = "Fylltu út og vistaðu Web app URL og lykilorð fyrst.";
    return;
  }
  const aminningar = hladaAminningar();
  const a = aminningar[Math.floor(Math.random() * aminningar.length)];
  profaPostBtn.disabled = true;
  postStada.textContent = "Sendi prufupóst…";
  try {
    await sendaPost({ til: adminNetfang, nafn: "Prufa", aminning: a, dagar: 3 });
    postStada.textContent = `Prufupóstur sendur á ${adminNetfang} ✅`;
  } catch (villa) {
    console.error(villa);
    postStada.textContent = "Tókst ekki að senda: " + villa.message;
  }
  profaPostBtn.disabled = false;
});

function byggjaAminningaLista() {
  aminningaListi.innerHTML = "";
  hladaAminningar().forEach((a) => {
    const kort = document.createElement("div");
    kort.className = "aminning-kort";
    const mynd = document.createElement("img");
    mynd.src = myndaForskodun(a);
    mynd.alt = "";
    const titill = document.createElement("input");
    titill.type = "text";
    titill.value = a.titill;
    titill.setAttribute("aria-label", "Efnislína");
    const fyrirsogn = document.createElement("input");
    fyrirsogn.type = "text";
    fyrirsogn.value = a.fyrirsogn;
    fyrirsogn.setAttribute("aria-label", "Fyrirsögn");
    const texti = document.createElement("textarea");
    texti.rows = 4;
    texti.value = a.texti;
    texti.setAttribute("aria-label", "Texti");
    const hjalp = document.createElement("small");
    hjalp.textContent = "Má nota {nafn}, {dagar} (3 dagar), {dogum} (fyrir 3 dögum) og {okominn} (ókominn/ókomin eftir kyni).";
    const takkar = document.createElement("div");
    takkar.style.cssText = "display:flex;gap:8px;";
    const vista = document.createElement("button");
    vista.type = "button";
    vista.className = "smabtn";
    vista.textContent = "Vista";
    vista.addEventListener("click", () => {
      vistaAminningu(a.id, { titill: titill.value, fyrirsogn: fyrirsogn.value, texti: texti.value });
      vista.textContent = "Vistað ✓";
      setTimeout(() => (vista.textContent = "Vista"), 1500);
    });
    const nullstilla = document.createElement("button");
    nullstilla.type = "button";
    nullstilla.className = "smabtn";
    nullstilla.textContent = "Núllstilla";
    nullstilla.addEventListener("click", () => {
      nullstillaAminningu(a.id);
      byggjaAminningaLista();
    });
    takkar.append(vista, nullstilla);
    kort.append(mynd, titill, fyrirsogn, texti, hjalp, takkar);
    aminningaListi.appendChild(kort);
  });
}
byggjaAminningaLista();

async function hladaNotendayfirlit() {
  notendaTafla.innerHTML = `<tr><td colspan="9">Sæki gögn…</td></tr>`;

  const [notendurSnap, spurningarSnap, verkefnaSnap] = await Promise.all([
    lesaSafn("users"),
    lesaSafn("questions"),
    lesaSafn("verkefni")
  ]);

  const verkefnaTitlar = new Map(verkefnaSnap.docs.map((d) => [d.id, d.data().title]));
  notendaVerkefnaTitlar = verkefnaTitlar;

  // Yfirlits-tölukortin eru fyllt út frá sömu gögnum og þegar voru sótt hér
  // að ofan - engar aukafyrirspurnir.
  yfirlitVerkefni.textContent = verkefnaSnap.size;
  yfirlitSpurningar.textContent = spurningarSnap.size;
  yfirlitVirkar.textContent = spurningarSnap.docs.filter((d) => d.data().active).length;
  yfirlitNotendur.textContent = notendurSnap.docs.filter((d) => d.data().role !== "admin" && !d.data().sameinadVid).length;

  // Tölfræði hvers notanda er lesin beint af users/{uid} (fjoldiSvarad,
  // fjoldiRett, fjoldiPass, verkefnaStada, sidastSvaradAt) í stað þess að
  // endursækja og endurreikna úr attempts-undirsafni hvers notanda í hvert
  // sinn sem stjórnborðið hleður - sjá uppfaeraSamtoluStodu í js/quiz.js,
  // sem heldur þessum tölum réttum jafnóðum þegar spurningu er svarað. Þetta
  // breytir lestrarkostnaði þessarar aðgerðar úr O(fjöldi svaraðra spurninga
  // samanlagt) í O(fjöldi notenda) - var að klára daglega Firestore-kvótann.
  const rows = [];
  for (const notandiDoc of notendurSnap.docs) {
    const notandi = notandiDoc.data();
    if (notandi.role === "admin" || notandi.sameinadVid) continue;

    const fjoldiSvarad = notandi.fjoldiSvarad || 0;
    const fjoldiPass = notandi.fjoldiPass || 0;
    const fjoldiRett = notandi.fjoldiRett || 0;
    const fjoldiMetin = fjoldiSvarad - fjoldiPass;
    const nakvaemni = fjoldiMetin ? Math.round((fjoldiRett / fjoldiMetin) * 100) : 0;

    const verkefnaSundurlidun = Object.entries(notandi.verkefnaStada || {})
      .map(([verkefniId, b]) => {
        const svarad = b.svarad || 0;
        const pass = b.pass || 0;
        const rett = b.rett || 0;
        const metin = svarad - pass;
        return {
          titill: verkefnaTitlar.get(verkefniId) || "Ótengdar spurningar",
          svarad,
          pass,
          rett,
          nakvaemni: metin ? Math.round((rett / metin) * 100) : 0,
          byrjadAftur: b.byrjadAftur || 0,
          sidastByrjadAftur: b.sidastByrjadAftur?.toMillis?.() ?? null
        };
      })
      .sort((a, b) => b.svarad - a.svarad);

    rows.push({
      uid: notandiDoc.id,
      nafn: notandi.nafn || notandi.email,
      email: notandi.email,
      // "aðrir" = ekki alvöru nemandi (t.d. prufuaðgangur) - sleppt úr
      // skjáskotssniði. Vantar reitinn -> gengið út frá "MS" (sjá
      // scripts/flokka-notendur.js fyrir upprunalegu flokkunina).
      flokkur: notandi.flokkur || "MS",
      fjoldiByrjadAftur: Object.values(notandi.verkefnaStada || {}).reduce((a, b) => a + (b.byrjadAftur || 0), 0),
      fjoldiSvarad,
      fjoldiPass,
      fjoldiRett,
      nakvaemni,
      skjatimi: notandi.screenTimeSeconds || 0,
      nyskraning: notandi.createdAt?.toMillis?.() ?? null,
      lid: erLidsmadur(notandi.nafn || notandi.email),
      kyn: kynNemanda(notandi.nafn || notandi.email),
      sidastYttVid: notandi.sidastYttVid?.toMillis?.() ?? null,
      fjoldiYttVid: notandi.fjoldiYttVid || 0,
      // "Síðast virk/ur" á að þýða hvenær notandinn sást síðast á síðunni
      // (lastActive-hjartslátturinn, skrifaður á 60 sek fresti á meðan
      // flipinn er opinn - sjá vistaSkjatima í js/quiz.js), ekki hvenær
      // hann svaraði síðustu spurningu - þær tvær stundir geta verið mjög
      // ólíkar (einhver getur verið á síðunni lengi án þess að svara).
      sidastSvarad: notandi.lastActive?.toMillis?.() ?? null,
      lastActive: notandi.lastActive?.toMillis?.() ?? null,
      verkefnaSundurlidun,
      biolistiSed: notandi.biolistiSed || {},
      biolistiUm: notandi.biolistiUm || {},
      aaetladAminning: notandi.aaetladAminning || null,
      konnunOpnad: notandi.konnunOpnad || {},
      aminningFelld: notandi.aminningFelld || null,
      ahugavertSmellir: notandi.ahugavertSmellir || {},
      glaerurOpnad: notandi.glaerurOpnad || {},
      flipar: notandi.flipar || {},
      verkefniOpnud: notandi.verkefniOpnud || {},
      spurningaOskir: notandi.spurningaOskir || {}
    });
  }

  notendaRadir = rows;
  birtaNotendaRadir();
  birtaSpurningaOskir();
  samstillaTimasettar();
  if (typeof konnunHladin !== "undefined" && konnunHladin) hladaKonnun(); // uppfæra "opnuðu"/"eiga eftir" listana
}

// Óskir nemenda um spurningar úr glærusöfnum (users/{uid}.spurningaOskir.{slug}, skráð með
// "Óska eftir spurningum" í Glærur-flipanum í js/quiz.js). Óafgreiddar óskir sjást efst á Notendur-flipanum.
function birtaSpurningaOskir() {
  const kassi = document.getElementById("spurningaOskirKassi");
  if (!kassi) return;
  const oskir = [];
  notendaRadir.forEach((r) =>
    Object.entries(r.spurningaOskir || {}).forEach(([slug, o]) => {
      if (!o?.afgreitt) oskir.push({ r, slug, titill: o?.titill || slug, timi: o?.timi?.toMillis?.() ?? 0 });
    })
  );
  kassi.hidden = !oskir.length;
  kassi.innerHTML = "";
  if (!oskir.length) return;
  const h = document.createElement("h3");
  h.textContent = `🙋 Óskir um spurningar (${oskir.length})`;
  kassi.appendChild(h);
  oskir.sort((a, b) => b.timi - a.timi).forEach((o) => {
    const lina = document.createElement("div");
    lina.className = "spurningaoskir-lina";
    const texti = document.createElement("span");
    const tengill = document.createElement("a");
    tengill.href = `glaerur.html#${o.slug}`;
    tengill.target = "_blank";
    tengill.rel = "noopener";
    tengill.textContent = o.titill;
    texti.append(`${o.r.nafn} vill spurningar úr `, tengill, ` · ${o.timi ? formatDagsStutt(o.timi) : ""}`);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "smabtn";
    btn.textContent = "✓ Afgreitt";
    btn.addEventListener("click", async () => {
      btn.disabled = true;
      try {
        await updateDoc(doc(db, "users", o.r.uid), { [`spurningaOskir.${o.slug}.afgreitt`]: true });
        o.r.spurningaOskir[o.slug] = { ...o.r.spurningaOskir[o.slug], afgreitt: true };
        birtaSpurningaOskir();
      } catch (villa) {
        console.error(villa);
        btn.disabled = false;
        alert("Tókst ekki að merkja afgreitt.");
      }
    });
    lina.append(texti, btn);
    kassi.appendChild(lina);
  });
}

// "Nýjustu svör": 15 nýjustu spurningarnar sem nemandi hefur svarað, sóttar í bútum
// (orderBy answeredAt + limit - aðeins 15 lestrar í hvert sinn, ekki öll svörin).
// "Sjá meira" sækir 15 til viðbótar.
// Titlar bíómynda (data/biolisti.json) sóttir einu sinni, til að sýna hvað notendur hafa séð.
let biolistiTitlarLofordi = null;
function saekjaBiolistaTitla() {
  if (!biolistiTitlarLofordi) {
    biolistiTitlarLofordi = fetch("data/biolisti.json", { cache: "no-cache" })
      .then((svar) => svar.json())
      .then((gogn) => {
        const titlar = new Map();
        Object.values(gogn).flat().forEach((m) => {
          if (m.imdb) titlar.set(m.imdb, `${m.titill} (${m.ar})`);
        });
        return titlar;
      })
      .catch(() => new Map());
  }
  return biolistiTitlarLofordi;
}

function byggjaBiolistaYfirlit(sed) {
  const kassi = document.createElement("div");
  kassi.className = "biolisti-admin";
  const fjoldi = Object.keys(sed).length;
  kassi.innerHTML = `<h4>🎬 Séð í Bíólista (${fjoldi})</h4><div class="biolisti-admin-listi"></div>`;
  const listi = kassi.querySelector(".biolisti-admin-listi");
  saekjaBiolistaTitla().then((titlar) => {
    Object.entries(sed)
      .sort((a, b) => (b[1]?.stjornur ?? -1) - (a[1]?.stjornur ?? -1))
      .forEach(([imdb, gildi]) => {
        const flis = document.createElement("span");
        flis.className = "biolisti-admin-flis";
        const stjornur = typeof gildi?.stjornur === "number" ? `★ ${gildi.stjornur}/5` : "óeinkunnuð";
        flis.textContent = `${titlar.get(imdb) || imdb} · ${stjornur}`;
        listi.appendChild(flis);
      });
  });
  return kassi;
}

// Smellir notanda á "Um" í Bíólista og á hlekki í Áhugavert efni.
let ahugavertTitlarLofordi = null;
function saekjaAhugavertTitla() {
  if (!ahugavertTitlarLofordi) {
    ahugavertTitlarLofordi = getDocs(collection(db, "ahugavert"))
      .then((snap) => new Map(snap.docs.map((d) => [d.id, `${d.data().flokkur === "Gamlar keppnir" ? "Gettu betur " : ""}${d.data().titill}`])))
      .catch(() => new Map());
    setTimeout(() => (ahugavertTitlarLofordi = null), 5 * 60 * 1000);
  }
  return ahugavertTitlarLofordi;
}

function byggjaSmellaYfirlit(biolistiUm, ahugavertSmellir) {
  const kassi = document.createElement("div");
  kassi.className = "biolisti-admin";
  kassi.innerHTML = `<h4>🖱 Smellir</h4><div class="biolisti-admin-listi"></div>`;
  const listi = kassi.querySelector(".biolisti-admin-listi");
  Promise.all([saekjaBiolistaTitla(), saekjaAhugavertTitla()]).then(([bioTitlar, ahuTitlar]) => {
    const flis = (texti) => {
      const el = document.createElement("span");
      el.className = "biolisti-admin-flis";
      el.textContent = texti;
      listi.appendChild(el);
    };
    Object.entries(ahugavertSmellir).forEach(([lykill, fjoldi]) => {
      const erApple = lykill.endsWith("_apple");
      const id = erApple ? lykill.slice(0, -6) : lykill;
      flis(`Hlekkur: ${ahuTitlar.get(id) || id}${erApple ? " (Apple)" : ""} ×${fjoldi}`);
    });
    Object.entries(biolistiUm).forEach(([imdb, fjoldi]) => flis(`Um: ${bioTitlar.get(imdb) || imdb} ×${fjoldi}`));
  });
  return kassi;
}

// Flipar sem nemandinn hefur opnað (users/{uid}.flipar, skráð í js/quiz.js - mest einu sinni á 10 mín á flipa).
const FLIPA_HEITI = { heim: "Heim", verkefni: "Verkefni", glosur: "Glósur", ahugavert: "Áhugavert efni", biolisti: "Bíólisti", konnun: "Könnun", hverer: "Hver er" };
function byggjaFlipaYfirlit(flipar) {
  const kassi = document.createElement("div");
  kassi.className = "biolisti-admin";
  kassi.innerHTML = `<h4>🧭 Flipar opnaðir</h4><div class="biolisti-admin-listi"></div>`;
  const listi = kassi.querySelector(".biolisti-admin-listi");
  Object.entries(flipar)
    .sort(([, a], [, b]) => (b?.sidast?.toMillis?.() ?? 0) - (a?.sidast?.toMillis?.() ?? 0))
    .forEach(([leid, g]) => {
      const el = document.createElement("span");
      el.className = "biolisti-admin-flis";
      el.textContent = `${FLIPA_HEITI[leid] || leid} ×${g?.fjoldi || 0} · síðast ${formatDagsStutt(g?.sidast?.toMillis?.() ?? null)}`;
      listi.appendChild(el);
    });
  return kassi;
}

// Verkefni sem nemandinn hefur opnað í spurningum (users/{uid}.verkefniOpnud, skráð í js/quiz.js).
function byggjaVerkefnaOpnunYfirlit(verkefniOpnud) {
  const kassi = document.createElement("div");
  kassi.className = "biolisti-admin";
  kassi.innerHTML = `<h4>📂 Verkefni opnuð (spurningar)</h4><div class="biolisti-admin-listi"></div>`;
  const listi = kassi.querySelector(".biolisti-admin-listi");
  Object.entries(verkefniOpnud)
    .sort(([, a], [, b]) => (b?.sidast?.toMillis?.() ?? 0) - (a?.sidast?.toMillis?.() ?? 0))
    .forEach(([vid, g]) => {
      const el = document.createElement("span");
      el.className = "biolisti-admin-flis";
      const titill = vid === "_rangar" ? "Rangt svaraðar spurningar" : notendaVerkefnaTitlar?.get?.(vid) || vid;
      el.textContent = `${titill} ×${g?.fjoldi || 0} · síðast ${formatDagsStutt(g?.sidast?.toMillis?.() ?? null)}`;
      listi.appendChild(el);
    });
  return kassi;
}

// Glærur sem nemandinn hefur opnað (users/{uid}.glaerurOpnad, skráð í js/quiz.js): hve oft, hvenær síðast
// og hve langt hann komst (lengsta glæra sem sást).
function byggjaGlaeruYfirlit(glaerurOpnad) {
  const kassi = document.createElement("div");
  kassi.className = "biolisti-admin";
  kassi.innerHTML = `<h4>📽 Glærur opnaðar</h4><div class="biolisti-admin-listi"></div>`;
  const listi = kassi.querySelector(".biolisti-admin-listi");
  Object.entries(glaerurOpnad)
    .sort(([, a], [, b]) => (b?.sidast?.toMillis?.() ?? 0) - (a?.sidast?.toMillis?.() ?? 0))
    .forEach(([vid, g]) => {
      const el = document.createElement("span");
      el.className = "biolisti-admin-flis";
      const titill = notendaVerkefnaTitlar?.get?.(vid) || vid;
      const langt = g?.af ? ` · komst á glæru ${g.lengst || 0}/${g.af}` : "";
      el.textContent = `${titill}: ×${g?.fjoldi || 0}${langt} · síðast ${formatDagsStutt(g?.sidast?.toMillis?.() ?? null)}`;
      listi.appendChild(el);
    });
  return kassi;
}

const NYJUSTU_SVOR_BITI = 15;
function byggjaNyjustuSvor(uid) {
  const vefja = document.createElement("div");
  vefja.className = "nyjustu-svor";
  const titill = document.createElement("h4");
  titill.textContent = "Nýjustu svör";
  titill.style.margin = "14px 0 6px";
  const tafla = document.createElement("table");
  tafla.className = "sundurlidun-tafla";
  tafla.innerHTML = "<thead><tr><th>Spurning</th><th>Verkefni</th><th>Svar</th><th>Niðurstaða</th><th>Hvenær</th></tr></thead>";
  const biti = document.createElement("tbody");
  tafla.appendChild(biti);
  const stada = document.createElement("p");
  stada.className = "undirtitill-vinstri";
  const sjaMeiraBtn = document.createElement("button");
  sjaMeiraBtn.type = "button";
  sjaMeiraBtn.className = "smabtn";
  sjaMeiraBtn.textContent = "Sjá meira";
  sjaMeiraBtn.hidden = true;
  const taflaSkrun = document.createElement("div");
  taflaSkrun.className = "tafla-skrun";
  taflaSkrun.appendChild(tafla);
  vefja.append(titill, taflaSkrun, stada, sjaMeiraBtn);
  tafla.hidden = true;

  let sidasta = null;
  let faerslurSamtals = 0;
  let saekir = false;

  async function saekja() {
    if (saekir) return;
    saekir = true;
    sjaMeiraBtn.disabled = true;
    stada.textContent = "Sæki gögn…";
    try {
      const skilyrdi = [orderBy("answeredAt", "desc"), limit(NYJUSTU_SVOR_BITI)];
      if (sidasta) skilyrdi.splice(1, 0, startAfter(sidasta));
      const snap = await getDocs(query(collection(db, "users", uid, "attempts"), ...skilyrdi));
      if (snap.empty && faerslurSamtals === 0) {
        stada.textContent = "Engar spurningar svaraðar ennþá.";
        return;
      }
      const ids = snap.docs.map((d) => d.id);
      const spurningar = new Map();
      const svor = new Map();
      for (let i = 0; i < ids.length; i += 30) {
        const hluti = ids.slice(i, i + 30);
        const [qs, as] = await Promise.all([
          getDocs(query(collection(db, "questions"), where(documentId(), "in", hluti))),
          getDocs(query(collection(db, "answers"), where(documentId(), "in", hluti)))
        ]);
        qs.forEach((d) => spurningar.set(d.id, d.data()));
        as.forEach((d) => svor.set(d.id, d.data().correctAnswers || []));
      }
      snap.docs.forEach((d) => {
        const { svar, answeredAt } = d.data();
        const spurning = spurningar.get(d.id);
        const pass = svar === SLEPPT_MERKI;
        const rett = !pass && erSvarRett(svar, svor.get(d.id) || []);
        const tr = document.createElement("tr");
        const reitir = [
          spurning?.text || "(spurning fannst ekki - hefur verið eytt)",
          notendaVerkefnaTitlar.get(spurning?.verkefniId) || "Ótengdar spurningar",
          pass ? "—" : svar,
          pass ? "⏭ Pass" : rett ? "✅ Rétt" : "❌ Rangt",
          formatDagsStutt(answeredAt?.toMillis?.() ?? null)
        ];
        reitir.forEach((texti) => {
          const td = document.createElement("td");
          td.textContent = texti;
          tr.appendChild(td);
        });
        biti.appendChild(tr);
      });
      faerslurSamtals += snap.size;
      sidasta = snap.docs[snap.docs.length - 1] || sidasta;
      tafla.hidden = false;
      sjaMeiraBtn.hidden = snap.size < NYJUSTU_SVOR_BITI;
      stada.textContent = snap.size < NYJUSTU_SVOR_BITI ? `Öll ${faerslurSamtals} svörin sýnd.` : `Sýni ${faerslurSamtals} nýjustu svörin.`;
    } catch (villa) {
      console.error(villa);
      stada.textContent = "Tókst ekki að sækja svörin: " + villa.message;
    } finally {
      saekir = false;
      sjaMeiraBtn.disabled = false;
    }
  }
  sjaMeiraBtn.addEventListener("click", saekja);
  return { vefja, hlada: saekja };
}

function birtaNotendaRadir() {
  const lykill = RODUNAR_LYKLAR[notendaRodunarDalkur];
  const iHopnum = notendaRadir.filter((r) => (notendaHopur === "lid") === r.lid);
  const rows = (skjaskotsSnid ? iHopnum.filter((r) => r.flokkur !== "aðrir") : [...iHopnum]).sort((a, b) => {
    const va = lykill(a);
    const vb = lykill(b);
    if (va < vb) return -1 * notendaRodunarStefna;
    if (va > vb) return 1 * notendaRodunarStefna;
    return 0;
  });

  document.querySelectorAll("#notendaTafla thead th[data-rada]").forEach((th) => {
    const ord = th.querySelector(".rodunarord");
    if (!ord) return;
    ord.textContent = th.dataset.rada !== notendaRodunarDalkur ? "" : notendaRodunarStefna === 1 ? "▲" : "▼";
  });

  // "Nýskráð/ur" er bara áhugavert fyrsta sólarhringinn eftir nýskráningu -
  // ef enginn MS-nemandi hefur skráð sig á þeim tíma er dálkurinn bara
  // ómerkilegt skraut, svo við sleppum honum alveg.
  const SOLARHRINGUR_MS = 24 * 60 * 60 * 1000;
  const nyskradurNylega = notendaRadir.some(
    (r) => r.flokkur === "MS" && r.nyskraning && Date.now() - r.nyskraning < SOLARHRINGUR_MS
  );
  nyskraningHaus.hidden = !nyskradurNylega;

  notendaTafla.innerHTML = "";
  if (rows.length === 0) {
    notendaTafla.innerHTML = `<tr><td colspan="9">${notendaHopur === "lid" ? "Enginn í liðinu hefur skráð sig inn ennþá." : "Engir aðrir notendur."}</td></tr>`;
    return;
  }

  rows.forEach((r, vIndex) => {
    const tr = document.createElement("tr");

    const nafnTd = document.createElement("td");
    // Skjáskotssnið felur nöfnin - segir ekkert hver er virkur hverju sinni.
    if (!skjaskotsSnid && erOnline(r.lastActive)) {
      const punktur = document.createElement("span");
      punktur.className = "online-punktur";
      punktur.title = "Online núna";
      nafnTd.appendChild(punktur);
    }
    nafnTd.appendChild(document.createTextNode(skjaskotsSnid ? `Nemandi ${vIndex + 1}` : r.nafn));
    if (!skjaskotsSnid) {
      const dagar = dagarSidanVirk(r);
      if (dagar !== null && dagar >= 2) {
        const merki = document.createElement("span");
        merki.className = "ovirk-merki";
        merki.textContent = `${kynsord(r.kyn, "óvirkur", "óvirk", "óvirk/ur")} í ${dagar} daga`;
        nafnTd.appendChild(merki);
      }
      if (r.sidastYttVid) {
        const yttSmatt = document.createElement("small");
        yttSmatt.className = "ytt-vid-smatt";
        yttSmatt.textContent = `Ýtt við ${formatDagsStutt(r.sidastYttVid)}`;
        nafnTd.appendChild(yttSmatt);
      }
    }
    const svaradTd = document.createElement("td");
    svaradTd.textContent = r.fjoldiSvarad;
    const passTd = document.createElement("td");
    passTd.textContent = r.fjoldiPass;
    const rettTd = document.createElement("td");
    rettTd.textContent = r.fjoldiRett;
    const nakvaemniTd = document.createElement("td");
    nakvaemniTd.textContent = `${r.nakvaemni}%`;
    const skjatimiTd = document.createElement("td");
    skjatimiTd.textContent = formatSkjatimi(r.skjatimi);
    const sidastTd = document.createElement("td");
    sidastTd.textContent = formatDagsStutt(r.sidastSvarad);

    tr.appendChild(nafnTd);
    tr.appendChild(svaradTd);
    tr.appendChild(passTd);
    tr.appendChild(rettTd);
    tr.appendChild(nakvaemniTd);
    tr.appendChild(skjatimiTd);
    if (nyskradurNylega) {
      const nyskraningTd = document.createElement("td");
      nyskraningTd.textContent = formatDagsStutt(r.nyskraning);
      tr.appendChild(nyskraningTd);
    }
    tr.appendChild(sidastTd);
    // Merki fyrir spjaldasniðið á símum (sjá "@media (max-width: 700px)" í css/style.css)
    [...tr.children].forEach((td) => {
      td.dataset.label = td === nafnTd ? "" : td === svaradTd ? "Svarað" : td === passTd ? "Pass" : td === rettTd ? "Rétt" : td === nakvaemniTd ? "Nákvæmni" : td === skjatimiTd ? "Skjátími" : td === sidastTd ? "Síðast virk/ur" : "Nýskráð/ur";
    });

    // Skjáskotssnið: engin Aðgerð-dálkur, og þar með ekkert "Nánar"-spjald
    // (það er bara opnað gegnum þann hnapp) - sleppa restinni af þessari röð.
    if (skjaskotsSnid) {
      notendaTafla.appendChild(tr);
      return;
    }

    const adgerdTd = document.createElement("td");
    adgerdTd.dataset.label = "";
    adgerdTd.className = "adgerd-hluti";
    {
      const ytaBtn = document.createElement("button");
      ytaBtn.type = "button";
      ytaBtn.className = "smabtn yta-vid-btn";
      ytaBtn.textContent = r.aaetladAminning ? "👋 Ýta við ⏰" : "👋 Ýta við";
      if (r.aaetladAminning) ytaBtn.title = `Áminning áætluð ${formatTimaKl(r.aaetladAminning.kl)}`;
      ytaBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        opnaYtaVid(r);
      });
      adgerdTd.appendChild(ytaBtn);
    }
    tr.appendChild(adgerdTd);
    notendaTafla.appendChild(tr);

    const sundurlidunTr = document.createElement("tr");
    sundurlidunTr.hidden = true;
    const sundurlidunTd = document.createElement("td");
    sundurlidunTd.colSpan = 9;

    const smatolur = document.createElement("div");
    smatolur.className = "sundurlidun-smatolur";
    [
      ["Svarað samtals", r.fjoldiSvarad],
      ["Rétt", r.fjoldiRett],
      ["Pass", r.fjoldiPass],
      ["Nákvæmni", `${r.nakvaemni}%`],
      ["Skjátími", formatSkjatimi(r.skjatimi)],
      ["Byrjað aftur", r.fjoldiByrjadAftur ? `${r.fjoldiByrjadAftur} sinnum` : "aldrei"]
    ].forEach(([haus, gildi]) => {
      const kort = document.createElement("div");
      kort.className = "smatala-kort";
      const hausDiv = document.createElement("div");
      hausDiv.className = "smatala-haus";
      hausDiv.textContent = haus;
      const gildiDiv = document.createElement("div");
      gildiDiv.className = "smatala-gildi";
      gildiDiv.textContent = gildi;
      kort.appendChild(hausDiv);
      kort.appendChild(gildiDiv);
      smatolur.appendChild(kort);
    });
    sundurlidunTd.appendChild(smatolur);

    if (r.verkefnaSundurlidun.length === 0) {
      const tomtP = document.createElement("p");
      tomtP.textContent = "Engar spurningar svaraðar ennþá.";
      sundurlidunTd.appendChild(tomtP);
    } else {
      const kortNet = document.createElement("div");
      kortNet.className = "sundurlidun-kort-net";
      r.verkefnaSundurlidun.forEach((v) => {
        const kort = document.createElement("div");
        kort.className = "sundurlidun-kort";

        const titillDiv = document.createElement("div");
        titillDiv.className = "sundurlidun-kort-titill";
        titillDiv.textContent = v.titill;

        const tolurDiv = document.createElement("div");
        tolurDiv.className = "sundurlidun-kort-tolur";
        tolurDiv.innerHTML = `<span>📝 ${v.svarad} svarað</span><span>✅ ${v.rett} rétt</span><span>⏭ ${v.pass} pass</span>`;

        const barDiv = document.createElement("div");
        barDiv.className = "framvinda-bar";
        const fyllingDiv = document.createElement("div");
        fyllingDiv.className = "framvinda-fylling";
        fyllingDiv.style.width = `${v.nakvaemni}%`;
        barDiv.appendChild(fyllingDiv);

        const nakvaemniSpan = document.createElement("div");
        nakvaemniSpan.className = "sundurlidun-kort-tolur";
        nakvaemniSpan.style.marginTop = "6px";
        nakvaemniSpan.style.marginBottom = "0";
        nakvaemniSpan.innerHTML = `<span>🎯 ${v.nakvaemni}% nákvæmni</span>`;
        if (v.byrjadAftur) {
          const sidast = v.sidastByrjadAftur ? ` (síðast ${formatDagsStutt(v.sidastByrjadAftur)})` : "";
          nakvaemniSpan.innerHTML += `<span>↺ byrjað aftur ${v.byrjadAftur} ${v.byrjadAftur === 1 ? "sinni" : "sinnum"}${sidast}</span>`;
        }

        kort.appendChild(titillDiv);
        kort.appendChild(tolurDiv);
        kort.appendChild(barDiv);
        kort.appendChild(nakvaemniSpan);
        kortNet.appendChild(kort);
      });
      sundurlidunTd.appendChild(kortNet);
    }

    // Bíómyndir sem notandinn hefur merkt "séð" (með stjörnum) - sést aðeins ef hann hefur valið einhverja.
    if (Object.keys(r.biolistiSed || {}).length > 0) sundurlidunTd.appendChild(byggjaBiolistaYfirlit(r.biolistiSed));

    if (Object.keys(r.biolistiUm || {}).length > 0 || Object.keys(r.ahugavertSmellir || {}).length > 0) {
      sundurlidunTd.appendChild(byggjaSmellaYfirlit(r.biolistiUm || {}, r.ahugavertSmellir || {}));
    }
    if (Object.keys(r.flipar || {}).length > 0) sundurlidunTd.appendChild(byggjaFlipaYfirlit(r.flipar));
    if (Object.keys(r.verkefniOpnud || {}).length > 0) sundurlidunTd.appendChild(byggjaVerkefnaOpnunYfirlit(r.verkefniOpnud));
    if (Object.keys(r.glaerurOpnad || {}).length > 0) sundurlidunTd.appendChild(byggjaGlaeruYfirlit(r.glaerurOpnad));

    const nyjustuSvor = byggjaNyjustuSvor(r.uid);
    sundurlidunTd.appendChild(nyjustuSvor.vefja);

    const svaraListaBtn = document.createElement("button");
    svaraListaBtn.type = "button";
    svaraListaBtn.className = "smabtn";
    svaraListaBtn.style.marginTop = "12px";
    svaraListaBtn.textContent = "Sýna spurningar og svör";

    const svaraListaSvaedi = document.createElement("div");
    svaraListaSvaedi.className = "svaralisti-svaedi";
    svaraListaSvaedi.hidden = true;

    let svaralistiHladinn = false;
    svaraListaBtn.addEventListener("click", async () => {
      svaraListaSvaedi.hidden = !svaraListaSvaedi.hidden;
      svaraListaBtn.textContent = svaraListaSvaedi.hidden ? "Sýna spurningar og svör" : "Loka spurningum og svörum";
      if (svaraListaSvaedi.hidden || svaralistiHladinn) return;
      svaralistiHladinn = true;
      await hladaSvaralista(r.uid, svaraListaSvaedi);
    });

    sundurlidunTd.appendChild(svaraListaBtn);
    sundurlidunTd.appendChild(svaraListaSvaedi);

    sundurlidunTr.appendChild(sundurlidunTd);
    notendaTafla.appendChild(sundurlidunTr);

    // Smellt á notandann (röðina) opnar/lokar sundurliðuninni.
    tr.classList.add("smellanleg-rod");
    tr.tabIndex = 0;
    tr.setAttribute("role", "button");
    tr.title = "Smelltu til að sjá nánari tölfræði og nýjustu svör";
    let nyjustuHladin = false;
    const skiptaSundurlidun = () => {
      sundurlidunTr.hidden = !sundurlidunTr.hidden;
      if (!sundurlidunTr.hidden && !nyjustuHladin) {
        nyjustuHladin = true;
        nyjustuSvor.hlada();
      }
    };
    tr.addEventListener("click", (e) => {
      if (e.target.closest("button, a")) return;
      skiptaSundurlidun();
    });
    tr.addEventListener("keydown", (e) => {
      if (e.target !== tr) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        skiptaSundurlidun();
      }
    });
  });
}

// Sækir attempts-undirsafn EINS notanda (ekki allra - sjá athugasemdina við
// hladaNotendayfirlit um hvers vegna) og birtir hverja spurningu sem hann
// hefur svarað ásamt svarinu hans, svo kennarinn sjái nákvæmlega hvað
// nemandinn er að þreyta sig á núna, ekki bara samtölurnar. Sótt í fyrsta
// skipti sem "Sýna spurningar og svör" er opnað fyrir þennan notanda -
// ekki sjálfkrafa með restinni af yfirlitinu.
async function hladaSvaralista(uid, svaedi) {
  svaedi.innerHTML = "<p>Sæki gögn…</p>";

  const [attemptsSnap, verkefnaSnap] = await Promise.all([
    getDocs(collection(db, "users", uid, "attempts")),
    getDocs(collection(db, "verkefni"))
  ]);

  if (attemptsSnap.empty) {
    svaedi.innerHTML = "<p>Engar spurningar svaraðar ennþá.</p>";
    return;
  }

  const verkefnaTitlar = new Map(verkefnaSnap.docs.map((d) => [d.id, d.data().title]));
  const questionIds = attemptsSnap.docs.map((d) => d.id);

  const spurningaKort = new Map();
  const svaraKort = new Map();
  for (let i = 0; i < questionIds.length; i += 30) {
    const biti = questionIds.slice(i, i + 30);
    const [spurningarBiti, svorBiti] = await Promise.all([
      getDocs(query(collection(db, "questions"), where(documentId(), "in", biti))),
      getDocs(query(collection(db, "answers"), where(documentId(), "in", biti)))
    ]);
    spurningarBiti.forEach((d) => spurningaKort.set(d.id, d.data()));
    svorBiti.forEach((d) => svaraKort.set(d.id, d.data()));
  }

  const radir = attemptsSnap.docs
    .map((d) => {
      const { svar, answeredAt } = d.data();
      const spurning = spurningaKort.get(d.id);
      const rettSvor = [...(svaraKort.get(d.id)?.correctAnswers || [])];
      return {
        qid: d.id,
        verkefniId: spurning?.verkefniId || null,
        texti: spurning?.text || "(spurning fannst ekki - hefur verið eytt)",
        verkefni: verkefnaTitlar.get(spurning?.verkefniId) || "Ótengdar spurningar",
        svar,
        pass: svar === SLEPPT_MERKI,
        rett: svar !== SLEPPT_MERKI && erSvarRett(svar, rettSvor),
        rettSvor,
        hvenaer: answeredAt?.toMillis?.() ?? null
      };
    })
    .sort((a, b) => (b.hvenaer ?? 0) - (a.hvenaer ?? 0));

  // --- Síur: niðurstaða (rétt/rangt/pass), flokkur (verkefni) og leit ---
  const sia = { nidurstada: "allt", verkefni: "allt", leit: "" };

  const siaVefja = document.createElement("div");
  siaVefja.className = "svaralisti-siur";

  const nidurstadaVal = document.createElement("select");
  nidurstadaVal.setAttribute("aria-label", "Sía eftir niðurstöðu");
  [
    ["allt", "Öll svör"],
    ["rett", "Rétt ✅"],
    ["rangt", "Rangt ❌"],
    ["pass", "Pass ⏭"]
  ].forEach(([gildi, texti]) => nidurstadaVal.appendChild(new Option(texti, gildi)));

  const verkefniVal = document.createElement("select");
  verkefniVal.setAttribute("aria-label", "Sía eftir flokki");
  verkefniVal.appendChild(new Option("Allir flokkar", "allt"));
  [...new Set(radir.map((r) => r.verkefni))]
    .sort((a, b) => a.localeCompare(b, "is"))
    .forEach((titill) => verkefniVal.appendChild(new Option(titill, titill)));

  const leitInntak = document.createElement("input");
  leitInntak.type = "search";
  leitInntak.placeholder = "Leita í spurningum og svörum";
  leitInntak.setAttribute("aria-label", "Leita");

  const fjoldiSpan = document.createElement("span");
  fjoldiSpan.className = "svaralisti-fjoldi";

  siaVefja.append(nidurstadaVal, verkefniVal, leitInntak, fjoldiSpan);

  const tafla = document.createElement("table");
  tafla.className = "sundurlidun-tafla";
  tafla.innerHTML = `<thead><tr><th>Spurning</th><th>Verkefni</th><th>Svar</th><th>Niðurstaða</th><th>Hvenær</th><th>Aðgerð</th></tr></thead>`;
  const biti = document.createElement("tbody");
  tafla.appendChild(biti);

  function erSynileg(rad) {
    if (sia.nidurstada === "rett" && !(rad.rett && !rad.pass)) return false;
    if (sia.nidurstada === "rangt" && (rad.rett || rad.pass)) return false;
    if (sia.nidurstada === "pass" && !rad.pass) return false;
    if (sia.verkefni !== "allt" && rad.verkefni !== sia.verkefni) return false;
    if (sia.leit) {
      const heystakkur = `${rad.texti} ${rad.pass ? "" : rad.svar} ${rad.rettSvor.join(" ")}`.toLowerCase();
      if (!heystakkur.includes(sia.leit)) return false;
    }
    return true;
  }

  function teikna() {
    biti.innerHTML = "";
    let synd = 0;
    radir.forEach((rad) => {
      if (!erSynileg(rad)) return;
      synd++;
      const tr = document.createElement("tr");

      const spurningTd = document.createElement("td");
      spurningTd.textContent = rad.texti;

      const verkefniTd = document.createElement("td");
      verkefniTd.textContent = rad.verkefni;

      const svarTd = document.createElement("td");
      svarTd.textContent = rad.pass ? "—" : rad.svar;

      const nidurstadaTd = document.createElement("td");
      if (rad.pass) {
        nidurstadaTd.textContent = "Pass ⏭";
      } else if (rad.rett) {
        nidurstadaTd.textContent = "Rétt ✅";
        nidurstadaTd.style.color = "var(--litur-rett)";
      } else {
        nidurstadaTd.textContent = `Rangt ❌ (rétt: ${rad.rettSvor.join(" / ") || "—"})`;
        nidurstadaTd.style.color = "var(--litur-rangt)";
      }

      const hvenaerTd = document.createElement("td");
      hvenaerTd.textContent = formatDagsStutt(rad.hvenaer);

      const adgerdTd = document.createElement("td");
      if (!rad.pass && !rad.rett) {
        const gefaRettBtn = document.createElement("button");
        gefaRettBtn.type = "button";
        gefaRettBtn.className = "smabtn";
        gefaRettBtn.textContent = "Gefa rétt";
        gefaRettBtn.title = "Bæta þessu svari við sem réttu svari fyrir alla nemendur";
        gefaRettBtn.addEventListener("click", async () => {
          if (!confirm(`Telja „${rad.svar}“ rétt svar við spurningunni?\n\n${rad.texti}\n\nÞetta gildir fyrir alla nemendur sem svöruðu eins.`)) return;
          gefaRettBtn.disabled = true;
          try {
            const fjoldiNemenda = await gefaSvariRett(rad);
            teikna();
            alert(
              `„${rad.svar}“ er nú rétt svar. ${fjoldiNemenda} nemandi/nemendur fengu stig. Smelltu á Endurhlaða til að sjá nýjar heildartölur.`
            );
          } catch (villa) {
            console.error(villa);
            alert("Tókst ekki að vista. Reyndu aftur.");
            gefaRettBtn.disabled = false;
          }
        });
        adgerdTd.appendChild(gefaRettBtn);
      }

      tr.append(spurningTd, verkefniTd, svarTd, nidurstadaTd, hvenaerTd, adgerdTd);
      biti.appendChild(tr);
    });
    fjoldiSpan.textContent = `${synd} af ${radir.length} svörum`;
  }

  nidurstadaVal.addEventListener("change", () => {
    sia.nidurstada = nidurstadaVal.value;
    teikna();
  });
  verkefniVal.addEventListener("change", () => {
    sia.verkefni = verkefniVal.value;
    teikna();
  });
  leitInntak.addEventListener("input", () => {
    sia.leit = leitInntak.value.trim().toLowerCase();
    teikna();
  });

  teikna();
  svaedi.innerHTML = "";
  svaedi.append(siaVefja, tafla);
}

// Bætir svari nemanda við sem réttu svari spurningarinnar (gildir fyrir alla)
// og hækkar teljara þeirra nemenda sem gáfu nákvæmlega þetta svar og fá nú rétt.
// Teljararnir (fjoldiRett, verkefnaStada) eru geymdir á notandanum og
// uppfærðir jafnóðum - þess vegna þarf að leiðrétta þá hér líka.
async function gefaSvariRett(rad) {
  const gamlirRettir = [...rad.rettSvor];
  const nyirRettir = [...gamlirRettir, rad.svar];
  await updateDoc(doc(db, "answers", rad.qid), { correctAnswers: arrayUnion(rad.svar) });

  const notendurSnap = await getDocs(collection(db, "users"));
  let fjoldi = 0;
  for (const n of notendurSnap.docs) {
    if (n.data().role === "admin" || n.data().sameinadVid) continue;
    const tilraunSnap = await getDoc(doc(db, "users", n.id, "attempts", rad.qid));
    if (!tilraunSnap.exists()) continue;
    const svar = tilraunSnap.data().svar;
    if (svar === SLEPPT_MERKI) continue;
    if (erSvarRett(svar, gamlirRettir) || !erSvarRett(svar, nyirRettir)) continue;
    const uppfaersla = { fjoldiRett: increment(1) };
    if (rad.verkefniId) uppfaersla[`verkefnaStada.${rad.verkefniId}.rett`] = increment(1);
    await updateDoc(n.ref, uppfaersla);
    fjoldi++;
  }

  rad.rettSvor.push(rad.svar);
  rad.rett = true;
  return fjoldi;
}

async function hladaVerkefnayfirlit() {
  const [verkefnaSnap, spurningarSnap, notendaLitaSnap] = await Promise.all([
    lesaSafn("verkefni"),
    lesaSafn("questions"),
    lesaSafn("users")
  ]);
  birtaProfHopa(verkefnaSnap, notendaLitaSnap);
  hladaVerkefniSelect(verkefnaSnap);

  const heild = new Map();
  const virkar = new Map();
  spurningarSnap.forEach((qDoc) => {
    const g = qDoc.data();
    if (!g.verkefniId) return;
    heild.set(g.verkefniId, (heild.get(g.verkefniId) || 0) + 1);
    if (g.active) virkar.set(g.verkefniId, (virkar.get(g.verkefniId) || 0) + 1);
  });
  // uid -> litur/fornafn fyrir nemendurna í NOTENDA_LITIR (hópar og merki)
  vkLitir = new Map();
  vkNofn = new Map();
  vkNotendaGogn = new Map(notendaLitaSnap.docs.map((d) => [d.id, d.data()]));
  notendaLitaSnap.forEach((d) => {
    vkNofn.set(d.id, (d.data().nafn || "").trim().split(/\s+/)[0] || "?");
    const litur = notendaLitur(d.data().nafn);
    if (litur) vkLitir.set(d.id, litur);
  });
  vkFaerslur = verkefnaSnap.docs.map((d) => ({
    id: d.id,
    v: d.data(),
    heild: heild.get(d.id) || 0,
    virkar: virkar.get(d.id) || 0
  }));
  teiknaNemendasiu();
  teiknaVerkefni();
  if (avOpidId) teiknaSkuffu();
  if (!vkGlaerusofn) saekjaGlaeruYfirlitAdmin().then(teiknaVerkefni).catch((villa) => console.error(villa));
}

// --- Verkefni-síða stjórnborðs: verkefnin flokkuð eftir nemendum í spjöld; smellur opnar skúffu með
// upplýsingum, aðgerðum og spurningum verkefnisins. Síur (staða, nemandi, próf, leit) vistast í localStorage.
let vkFaerslur = [];
let vkLitir = new Map();
let vkNofn = new Map();
let vkNotendaGogn = new Map();
let avOpidId = "";
const vkStadla = (t) => (t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const VK_SIA_LYKILL = "gb_vk_sia";
let vkSia = { stada: "virk", nemandi: "", prof: false };
try {
  vkSia = { ...vkSia, ...JSON.parse(localStorage.getItem(VK_SIA_LYKILL) || "{}") };
} catch (villa) {}
function vistaVkSiu() {
  try {
    localStorage.setItem(VK_SIA_LYKILL, JSON.stringify(vkSia));
  } catch (villa) {}
}
const vkTimi = (v) => v.createdAt?.toMillis?.() || 0;
const vkLeyfdir = (f) => f.v.leyfdirNotendur || [];
function vkNemandaMerki(uid) {
  const m = document.createElement("span");
  m.className = "vk-nemandi";
  if (vkLitir.has(uid)) m.style.background = vkLitir.get(uid);
  else m.classList.add("vk-nemandi-allir");
  m.textContent = vkNofn.get(uid) || "?";
  return m;
}
function teiknaNemendasiu() {
  const uids = new Set();
  vkFaerslur.forEach((f) => vkLeyfdir(f).forEach((u) => vkLitir.has(u) && uids.add(u)));
  const val = [
    ["", "Allir nemendur", ""],
    ...[...uids].sort((a, b) => (vkNofn.get(a) || "").localeCompare(vkNofn.get(b) || "", "is")).map((u) => [u, vkNofn.get(u), vkLitir.get(u)]),
    ["opid", "Opin öllum", ""]
  ];
  if (!val.some(([g]) => g === vkSia.nemandi)) vkSia.nemandi = "";
  const holf = document.getElementById("vkNemandi");
  holf.innerHTML = "";
  val.forEach(([gildi, texti, litur]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.nemandi = gildi;
    b.textContent = texti;
    if (litur) b.style.setProperty("--vk-litur", litur);
    holf.appendChild(b);
  });
}
function vkPassar(f, leit) {
  const nem = vkLeyfdir(f);
  return (
    (!vkSia.stada || (vkSia.stada === "virk") === !!f.v.active) &&
    (vkSia.prof || f.v.tegund !== "prof") &&
    (!vkSia.nemandi || (vkSia.nemandi === "opid" ? !nem.length : nem.includes(vkSia.nemandi))) &&
    (!leit || vkStadla(f.v.title).includes(leit))
  );
}
// --- Myndrænt: forsíðumynd verkefnis (fyrsta mynd í glærunum) og framvinda nemenda ---
// Framvindan kemur af users/{uid}.verkefnaStada.{verkefniId} = { svarad, pass, rett } (uppfært við hvert svar).
function vkMyndir(v) {
  const ut = [];
  (v.slides || []).forEach((g) => (g.images?.length ? g.images : g.image ? [g.image] : []).forEach((m) => m && ut.push(m)));
  return ut;
}
function vkForsidumynd(v) {
  const s = v.slides || [];
  for (let i = s.length > 1 ? 1 : 0; i < s.length; i++) {
    const m = s[i].images?.[0] || s[i].image;
    if (m) return m;
  }
  return "";
}
function vkTakn(v) {
  const t = vkStadla(v.title);
  if (v.tegund === "prof") return "📝";
  if (t.includes("hradaspurning")) return "⚡";
  if (t.includes("hofudborg")) return "🌍";
  if (t.includes("bok")) return "📚";
  if (t.includes("embaett")) return "🏛️";
  if (t.includes("tonlist") || t.includes("daegur")) return "🎵";
  if (t.includes("visind") || t.includes("stjornu")) return "🔭";
  return "🗂️";
}
function vkFramvinda(uid, f) {
  const st = vkNotendaGogn.get(uid)?.verkefnaStada?.[f.id] || {};
  const alls = f.virkar || f.heild || 0;
  const svarad = Math.min(st.svarad || 0, alls || st.svarad || 0);
  const metin = (st.svarad || 0) - (st.pass || 0);
  return {
    svarad,
    alls,
    hlutfall: alls ? Math.round((svarad / alls) * 100) : 0,
    rett: metin > 0 ? Math.round(((st.rett || 0) / metin) * 100) : null
  };
}
// Hverra framvinda sést: nemendurnir sem fengu verkefnið, eða (opið öllum) litaðir nemendur sem hafa svarað
function vkFramvinduNemendur(f) {
  const l = vkLeyfdir(f);
  if (l.length) return l.filter((u) => vkLitir.has(u));
  return [...vkLitir.keys()].filter((u) => vkFramvinda(u, f).svarad > 0);
}
function vkFramvinduRod(uid, f, stor = false) {
  const fr = vkFramvinda(uid, f);
  const rod = document.createElement("div");
  rod.className = "av-fr" + (stor ? " stor" : "") + (fr.hlutfall === 100 ? " lokid" : "");
  rod.style.setProperty("--vk-litur", vkLitir.get(uid) || "#e6e6e0");
  rod.innerHTML = '<span class="av-fr-nafn"></span><span class="av-fr-stika"><span></span></span><span class="av-fr-tala"></span>';
  rod.querySelector(".av-fr-nafn").textContent = vkNofn.get(uid) || "?";
  rod.querySelector(".av-fr-stika > span").style.width = `${fr.hlutfall}%`;
  rod.querySelector(".av-fr-tala").textContent = stor
    ? `${fr.svarad}/${fr.alls} · ${fr.hlutfall}%${fr.rett !== null ? ` · ${fr.rett}% rétt` : ""}`
    : `${fr.hlutfall}%`;
  rod.title = `${vkNofn.get(uid)}: svarað ${fr.svarad} af ${fr.alls}${fr.rett !== null ? `, ${fr.rett}% rétt` : ""}`;
  return rod;
}
function vkMyndHolf(v, flokkur) {
  const holf = document.createElement("div");
  holf.className = flokkur;
  const src = vkForsidumynd(v);
  if (src) {
    const img = document.createElement("img");
    img.src = src;
    img.alt = "";
    img.loading = "lazy";
    img.addEventListener("error", () => {
      img.remove();
      holf.classList.add("an-myndar");
      holf.dataset.takn = vkTakn(v);
    });
    holf.appendChild(img);
  } else {
    holf.classList.add("an-myndar");
    holf.dataset.takn = vkTakn(v);
  }
  return holf;
}

function byggjaVerkefnaspjald(f) {
  const { v } = f;
  const kort = document.createElement("article");
  kort.className = "av-kort" + (v.active ? "" : " ovirkt") + (f.id === avOpidId ? " valid" : "");
  kort.tabIndex = 0;
  kort.dataset.id = f.id;
  const mynd = vkMyndHolf(v, "av-kort-mynd");
  const merki = document.createElement("div");
  merki.className = "av-kort-merki";
  if (v.tegund === "prof") merki.insertAdjacentHTML("beforeend", '<span class="av-chip prof">📝 Próf</span>');
  if (!v.active) merki.insertAdjacentHTML("beforeend", '<span class="av-chip">Óvirkt</span>');
  if (merki.children.length) mynd.appendChild(merki);
  kort.appendChild(mynd);
  const efni = document.createElement("div");
  efni.className = "av-kort-efni";
  const h = document.createElement("h3");
  h.textContent = v.title;
  efni.appendChild(h);
  const meta = document.createElement("p");
  meta.className = "av-meta";
  const g = (v.slides || []).length;
  meta.textContent = `${g ? `${g} glærur` : "Engar glærur"} · ${f.heild} spurningar`;
  if (f.heild && f.virkar < f.heild) {
    const ath = document.createElement("span");
    ath.className = "av-ath";
    ath.textContent = ` · ${f.virkar} virkar`;
    meta.appendChild(ath);
  }
  efni.appendChild(meta);
  const nem = vkFramvinduNemendur(f);
  if (nem.length && f.heild) {
    const fr = document.createElement("div");
    fr.className = "av-fr-listi";
    nem.forEach((u) => fr.appendChild(vkFramvinduRod(u, f)));
    efni.appendChild(fr);
  } else if (!vkLeyfdir(f).length) {
    efni.insertAdjacentHTML("beforeend", '<div class="vk-merki"><span class="vk-nemandi vk-nemandi-allir">Allir</span></div>');
  }
  kort.appendChild(efni);
  return kort;
}
// Haus hóps: upphafsstafur í lit nemandans, fjöldi og heildarframvinda í virkum verkefnum
function byggjaHopahaus(hopur, lykill) {
  const h = document.createElement("div");
  h.className = "av-hopur-haus";
  if (hopur.litur) h.style.setProperty("--vk-litur", hopur.litur);
  const avatar = document.createElement("span");
  avatar.className = "av-avatar";
  avatar.textContent = vkLitir.has(lykill) ? (hopur.heiti || "?").charAt(0) : lykill === "opid" ? "∞" : lykill === "fleiri" ? "👥" : lykill === "safn" ? "🗂️" : "•";
  const texti = document.createElement("div");
  texti.className = "av-hopur-texti";
  const titill = document.createElement("h2");
  titill.className = "av-hopur-titill";
  titill.textContent = hopur.heiti;
  const virk = hopur.listi.filter((f) => f.v.active);
  const lysing = document.createElement("span");
  lysing.className = "av-hopur-lysing";
  lysing.textContent = `${hopur.listi.length} ${hopur.listi.length === 1 ? "verkefni" : "verkefni"}` + (virk.length !== hopur.listi.length ? ` · ${virk.length} virk` : "");
  texti.append(titill, lysing);
  h.append(avatar, texti);
  if (vkLitir.has(lykill)) {
    const gl = document.createElement("button");
    gl.type = "button";
    gl.className = "av-hopur-glaerutakki";
    gl.textContent = "🗂️ Glærur";
    gl.title = `Setja glærur á ${hopur.heiti}`;
    gl.addEventListener("click", () => opnaGlaeruval(lykill));
    h.appendChild(gl);
    let svarad = 0;
    let alls = 0;
    virk.forEach((f) => {
      const fr = vkFramvinda(lykill, f);
      svarad += fr.svarad;
      alls += fr.alls;
    });
    if (alls) {
      const pct = Math.round((svarad / alls) * 100);
      const heild = document.createElement("div");
      heild.className = "av-hopur-framvinda";
      heild.innerHTML = '<span class="av-fr-stika"><span></span></span><span class="av-hopur-tala"></span>';
      heild.querySelector(".av-fr-stika > span").style.width = `${pct}%`;
      heild.querySelector(".av-hopur-tala").textContent = `${svarad} af ${alls} svarað · ${pct}%`;
      h.appendChild(heild);
    }
  }
  return h;
}
function teiknaVerkefni() {
  const leit = vkStadla(document.getElementById("vkLeit").value.trim());
  document.querySelectorAll("#vkStada button").forEach((b) => b.classList.toggle("virkur", b.dataset.stada === vkSia.stada));
  document.querySelectorAll("#vkNemandi button").forEach((b) => b.classList.toggle("virkur", b.dataset.nemandi === vkSia.nemandi));
  document.getElementById("vkSynaProf").checked = vkSia.prof;
  const synd = vkFaerslur
    .filter((f) => vkPassar(f, leit))
    .sort((a, b) => !!b.v.active - !!a.v.active || vkTimi(b.v) - vkTimi(a.v));
  // Hópar: hver nemandi (verkefni bara fyrir hann), sameiginleg (fleiri nemendur), opin öllum, aðrir notendur
  const hopar = new Map();
  const baeta = (lykill, heiti, litur, f) => {
    if (!hopar.has(lykill)) hopar.set(lykill, { heiti, litur, listi: [] });
    hopar.get(lykill).listi.push(f);
  };
  const nemendur = [...vkLitir.keys()].sort((a, b) => (vkNofn.get(a) || "").localeCompare(vkNofn.get(b) || "", "is"));
  nemendur.forEach((u) => hopar.set(u, { heiti: vkNofn.get(u), litur: vkLitir.get(u), listi: [] }));
  synd.forEach((f) => {
    const l = vkLeyfdir(f);
    if (f.v.glaerusafn) baeta("safn", "Spurningar úr glærusöfnum", "", f);
    else if (!l.length) baeta("opid", "Opin öllum", "", f);
    else if (l.length > 1) baeta("fleiri", "Fleiri nemendur", "", f);
    else if (vkLitir.has(l[0])) baeta(l[0], vkNofn.get(l[0]), vkLitir.get(l[0]), f);
    else baeta("adrir", "Aðrir notendur", "", f);
  });
  const ut = document.getElementById("avHopar");
  ut.innerHTML = "";
  hopar.forEach((hopur, lykill) => {
    const glaerur = vkLitir.has(lykill) && (!vkSia.nemandi || vkSia.nemandi === lykill) ? byggjaGlaeruraemu(lykill) : null;
    if (!hopur.listi.length && !glaerur) return;
    const hluti = document.createElement("section");
    hluti.className = "av-hopur";
    const net = document.createElement("div");
    net.className = "av-net";
    hopur.listi.forEach((f) => net.appendChild(byggjaVerkefnaspjald(f)));
    hluti.appendChild(byggjaHopahaus(hopur, lykill));
    if (glaerur) hluti.appendChild(glaerur);
    if (hopur.listi.length) hluti.appendChild(net);
    ut.appendChild(hluti);
  });
  if (!ut.children.length) ut.innerHTML = `<p class="vk-tomt">${vkFaerslur.length ? "Ekkert verkefni passar við síurnar." : "Engin verkefni ennþá."}</p>`;
  document.getElementById("vkFjoldi").textContent =
    synd.length === vkFaerslur.length ? `${vkFaerslur.length} verkefni` : `Sýni ${synd.length} af ${vkFaerslur.length} verkefnum`;
}
document.getElementById("vkStada").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-stada]");
  if (!b) return;
  vkSia.stada = b.dataset.stada;
  vistaVkSiu();
  teiknaVerkefni();
});
document.getElementById("vkNemandi").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-nemandi]");
  if (!b) return;
  vkSia.nemandi = b.dataset.nemandi;
  vistaVkSiu();
  teiknaVerkefni();
});
document.getElementById("vkSynaProf").addEventListener("change", (e) => {
  vkSia.prof = e.target.checked;
  vistaVkSiu();
  teiknaVerkefni();
});
document.getElementById("vkLeit").addEventListener("input", teiknaVerkefni);
document.getElementById("avHopar").addEventListener("click", (e) => {
  const k = e.target.closest(".av-kort");
  if (k) opnaSkuffu(k.dataset.id);
});
document.getElementById("avHopar").addEventListener("keydown", (e) => {
  const k = e.target.closest(".av-kort");
  if (k && (e.key === "Enter" || e.key === " ")) {
    e.preventDefault();
    opnaSkuffu(k.dataset.id);
  }
});
// --- Setja glærur á nemanda: sama val og nemandinn gerir sjálfur í Glærum (＋ Verkefni / 📌 Festa),
// users/{uid}.glaeruVerkefni.{slug} og glaeruFest.{slug} = tími. Sést í hópi nemandans hér og á Verkefni-síðu
// hans / Heim (sjá birtaMinarGlaerur og birtaFestarGlaerur í js/quiz.js).
let vkGlaerusofn = null; // Map slug -> { slug, titill, flokkur, fjoldi, mynd }
let vkGlaeruSpurningar = {};
let vkGlaeruSpVerkefni = {}; // { slug: [ID virkra verkefna með spurningum úr safninu] } - hraðapakkinn
let avGlpUid = "";
async function saekjaGlaeruYfirlitAdmin() {
  if (vkGlaerusofn) return vkGlaerusofn;
  const [yfirlit, sp, spv] = await Promise.all([
    fetch("data/glaerusafn/index.json", { cache: "no-cache" }).then((r) => r.json()),
    fetch("data/glaerusafn/spurningar.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
    fetch("data/glaerusafn/spurningaverkefni.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : {})).catch(() => ({}))
  ]);
  vkGlaeruSpurningar = sp || {};
  vkGlaeruSpVerkefni = spv || {};
  vkGlaerusofn = new Map(yfirlit.stokkar.map((s) => [s.slug, s]));
  return vkGlaerusofn;
}
const GLAERU_SVID = { verkefni: "glaeruVerkefni", fest: "glaeruFest", hrada: "glaeruHrada" };
function vkGlaeruVal(uid, tegund) {
  return (vkNotendaGogn.get(uid) || {})[GLAERU_SVID[tegund]] || {};
}
// Valin glærusöfn nemanda: [{ s, verkefni, fest, hrada }] - nýjast valið fyrst
function vkValdarGlaerur(uid) {
  if (!vkGlaerusofn) return [];
  const v = vkGlaeruVal(uid, "verkefni");
  const f = vkGlaeruVal(uid, "fest");
  const h = vkGlaeruVal(uid, "hrada");
  return [...new Set([...Object.keys(v), ...Object.keys(f), ...Object.keys(h)])]
    .filter((slug) => vkGlaerusofn.has(slug))
    .map((slug) => ({ s: vkGlaerusofn.get(slug), verkefni: !!v[slug], fest: !!f[slug], hrada: !!h[slug], timi: Math.max(v[slug] || 0, f[slug] || 0, h[slug] || 0) }))
    .sort((a, b) => b.timi - a.timi);
}
function byggjaGlaeruraemu(uid) {
  const valdar = vkValdarGlaerur(uid);
  if (!valdar.length) return null;
  const raema = document.createElement("div");
  raema.className = "av-glaeruraema";
  const merki = document.createElement("span");
  merki.className = "av-glaeruraema-merki";
  merki.textContent = "🗂️ Glærur";
  raema.appendChild(merki);
  valdar.forEach(({ s, verkefni, fest, hrada }) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "av-glaeruflis";
    b.title = `${s.titill} - ${[verkefni && "í Verkefnum", fest && "fest á forsíðu", hrada && "í hraðapakka"].filter(Boolean).join(", ")}`;
    if (s.mynd) {
      const m = document.createElement("img");
      m.src = s.mynd;
      m.alt = "";
      m.loading = "lazy";
      b.appendChild(m);
    }
    const t = document.createElement("span");
    t.textContent = s.titill;
    b.appendChild(t);
    const tak = document.createElement("small");
    tak.textContent = (verkefni ? "📁" : "") + (fest ? "📌" : "") + (hrada ? "⚡" : "");
    b.appendChild(tak);
    b.addEventListener("click", () => opnaGlaeruval(uid));
    raema.appendChild(b);
  });
  return raema;
}
async function vixlaGlaeruNemanda(uid, tegund, slug) {
  const svid = GLAERU_SVID[tegund];
  const gogn = vkNotendaGogn.get(uid);
  if (!gogn) return;
  gogn[svid] = { ...(gogn[svid] || {}) };
  const adur = gogn[svid][slug];
  if (adur) delete gogn[svid][slug];
  else gogn[svid][slug] = Date.now();
  teiknaGlaeruval();
  teiknaVerkefni();
  try {
    await updateDoc(doc(db, "users", uid), { [`${svid}.${slug}`]: adur ? deleteField() : Date.now() });
  } catch (villa) {
    console.error(villa);
    if (adur) gogn[svid][slug] = adur;
    else delete gogn[svid][slug];
    teiknaGlaeruval();
    teiknaVerkefni();
    alert("Tókst ekki að vista. Reyndu aftur.");
  }
}
function glpTakki(uid, tegund, slug) {
  const a = !!vkGlaeruVal(uid, tegund)[slug];
  const b = document.createElement("button");
  b.type = "button";
  b.className = "av-glp-takki" + (a ? " valid" : "");
  b.setAttribute("aria-pressed", a ? "true" : "false");
  b.textContent = {
    verkefni: a ? "✓ Í verkefnum" : "＋ Verkefni",
    fest: a ? "📌 Á forsíðu" : "📌 Forsíða",
    hrada: a ? "⚡ Í hraðapakka" : "⚡ Hraðapakki"
  }[tegund];
  if (tegund === "hrada") b.title = "Spurningarnar úr glærusafninu bætast í Hraðaspurningar nemandans";
  b.addEventListener("click", () => vixlaGlaeruNemanda(uid, tegund, slug));
  return b;
}
function glpRod(uid, s) {
  const rod = document.createElement("div");
  rod.className = "av-glp-rod";
  const m = document.createElement(s.mynd ? "img" : "span");
  m.className = "av-glp-mynd";
  if (s.mynd) {
    m.src = s.mynd;
    m.alt = "";
    m.loading = "lazy";
  } else m.textContent = "🗂️";
  const texti = document.createElement("div");
  texti.className = "av-glp-texti";
  const t = document.createElement("strong");
  t.textContent = s.titill;
  const meta = document.createElement("small");
  meta.textContent = `${s.fjoldi} glærur · ${s.flokkur.replace("/", " · ")}` + (vkGlaeruSpurningar[s.slug] ? " · ❓ spurningar til" : "");
  texti.append(t, meta);
  const takkar = document.createElement("div");
  takkar.className = "av-glp-takkar";
  takkar.append(glpTakki(uid, "verkefni", s.slug), glpTakki(uid, "fest", s.slug));
  if (vkGlaeruSpVerkefni[s.slug]?.length) takkar.appendChild(glpTakki(uid, "hrada", s.slug));
  rod.append(m, texti, takkar);
  return rod;
}
function teiknaGlaeruval() {
  const panell = document.getElementById("avGlaeruPanell");
  if (panell.hidden || !vkGlaerusofn) return;
  // Allir nemendur (ekki admin, sameinaðir aðgangar eða prufuaðgangar); þeir með lit fyrst
  const nemendur = [...vkNotendaGogn.entries()]
    .filter(([u, d]) => d.role !== "admin" && !d.sameinadVid && !SN_EKKI_NEMENDUR.includes(u))
    .map(([u]) => u)
    .sort((a, b) => vkLitir.has(b) - vkLitir.has(a) || (vkNofn.get(a) || "").localeCompare(vkNofn.get(b) || "", "is"));
  if (!nemendur.includes(avGlpUid)) avGlpUid = nemendur[0] || "";
  const nem = document.getElementById("avGlpNemendur");
  nem.innerHTML = "";
  nemendur.forEach((u) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "av-glp-nemandi" + (u === avGlpUid ? " virkur" : "");
    if (vkLitir.has(u)) b.style.setProperty("--vk-litur", vkLitir.get(u));
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", u === avGlpUid ? "true" : "false");
    const fj = vkValdarGlaerur(u).length;
    b.textContent = vkNofn.get(u) + (fj ? ` (${fj})` : "");
    b.addEventListener("click", () => {
      avGlpUid = u;
      teiknaGlaeruval();
    });
    nem.appendChild(b);
  });
  document.getElementById("avGlpTitill").textContent = avGlpUid ? `🗂️ Glærur – ${vkNofn.get(avGlpUid)}` : "🗂️ Setja glærur á nemanda";
  const valid = document.getElementById("avGlpValid");
  valid.innerHTML = "";
  const valdar = avGlpUid ? vkValdarGlaerur(avGlpUid) : [];
  if (valdar.length) {
    const h = document.createElement("h4");
    h.textContent = `Valið (${valdar.length})`;
    valid.appendChild(h);
    valdar.forEach(({ s }) => valid.appendChild(glpRod(avGlpUid, s)));
  }
  const leit = vkStadla(document.getElementById("avGlpLeit").value.trim());
  const listi = document.getElementById("avGlpListi");
  listi.innerHTML = "";
  if (!avGlpUid) {
    listi.innerHTML = "<p class='vk-tomt'>Engir nemendur fundust.</p>";
    return;
  }
  const valdarSlug = new Set(valdar.map(({ s }) => s.slug));
  const synd = [...vkGlaerusofn.values()].filter((s) => !valdarSlug.has(s.slug) && (!leit || vkStadla(s.titill + " " + s.flokkur).includes(leit)));
  const h = document.createElement("h4");
  h.textContent = leit ? `Leitarniðurstöður (${synd.length})` : `Öll glærusöfn (${synd.length})`;
  listi.appendChild(h);
  synd.forEach((s) => listi.appendChild(glpRod(avGlpUid, s)));
  if (!synd.length) listi.insertAdjacentHTML("beforeend", "<p class='vk-tomt'>Ekkert glærusafn fannst.</p>");
}
async function opnaGlaeruval(uid) {
  if (uid) avGlpUid = uid;
  const panell = document.getElementById("avGlaeruPanell");
  panell.hidden = false;
  document.body.classList.add("av-skuffa-opin");
  document.getElementById("avGlpListi").innerHTML = "<p class='vk-tomt'>Hleð glærusöfnum…</p>";
  try {
    await saekjaGlaeruYfirlitAdmin();
  } catch (villa) {
    console.error(villa);
    document.getElementById("avGlpListi").innerHTML = "<p class='vk-tomt'>Tókst ekki að sækja glærusöfnin.</p>";
    return;
  }
  teiknaGlaeruval();
  document.getElementById("avGlpLeit").focus();
}
function lokaGlaeruvali() {
  const panell = document.getElementById("avGlaeruPanell");
  if (panell.hidden) return;
  panell.hidden = true;
  if (document.getElementById("avSkuffa").hidden) document.body.classList.remove("av-skuffa-opin");
}
document.getElementById("avGlaeruBtn").addEventListener("click", () => opnaGlaeruval(vkLitir.has(vkSia.nemandi) ? vkSia.nemandi : avGlpUid));
document.getElementById("avGlpLoka").addEventListener("click", lokaGlaeruvali);
document.getElementById("avGlaeruPanell").addEventListener("click", (e) => {
  if (e.target.id === "avGlaeruPanell") lokaGlaeruvali();
});
document.getElementById("avGlpLeit").addEventListener("input", teiknaGlaeruval);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !document.getElementById("avGlaeruPanell").hidden) {
    e.stopImmediatePropagation();
    lokaGlaeruvali();
  }
}, true);

document.getElementById("avNyttEfniBtn").addEventListener("click", () => {
  const fyrsti = document.querySelector("#avNyttEfni details");
  if (fyrsti) fyrsti.open = true;
  document.getElementById("avNyttEfni").scrollIntoView({ behavior: "smooth", block: "start" });
});

// --- Skúffan: upplýsingar, aðgerðir og spurningar eins verkefnis ---
const avSkuffa = document.getElementById("avSkuffa");
const avSkuggi = document.getElementById("avSkuggi");
function opnaSkuffu(id) {
  avOpidId = id;
  opnirSpurningaflokkar.add(id);
  avSkuffa.hidden = false;
  avSkuggi.hidden = false;
  document.body.classList.add("av-skuffa-opin");
  document.querySelectorAll(".av-kort").forEach((k) => k.classList.toggle("valid", k.dataset.id === id));
  teiknaSkuffu();
  avSkuffa.scrollTop = 0;
  if (!spurningayfirlitHladid) hladaSpurningayfirlit();
}
function lokaSkuffu() {
  avOpidId = "";
  avSkuffa.hidden = true;
  avSkuggi.hidden = true;
  document.body.classList.remove("av-skuffa-opin");
  document.querySelectorAll(".av-kort.valid").forEach((k) => k.classList.remove("valid"));
}
document.getElementById("avLoka").addEventListener("click", lokaSkuffu);
avSkuggi.addEventListener("click", lokaSkuffu);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && avOpidId && notendaValPanell.hidden) lokaSkuffu();
});
function teiknaSkuffu() {
  const f = vkFaerslur.find((x) => x.id === avOpidId);
  if (!f) return lokaSkuffu();
  const { v } = f;
  const erProf = v.tegund === "prof";
  document.getElementById("avTitill").textContent = v.title;
  const merki = document.getElementById("avMerki");
  merki.innerHTML = `<span class="av-chip ${v.active ? "virkt" : ""}">${v.active ? "Virkt" : "Óvirkt"}</span>` + (erProf ? '<span class="av-chip prof">📝 Próf</span>' : "");
  const leyfdir = vkLeyfdir(f);
  if (leyfdir.length) leyfdir.forEach((u) => merki.appendChild(vkNemandaMerki(u)));
  else merki.insertAdjacentHTML("beforeend", '<span class="vk-nemandi vk-nemandi-allir">Allir</span>');

  const tolur = document.getElementById("avTolur");
  tolur.innerHTML = "";
  [
    ["Glærur", (v.slides || []).length],
    ["Spurningar", f.heild],
    ["Virkar spurningar", f.virkar],
    ["Sýnileiki", leyfdir.length ? `${leyfdir.length} valdir` : "Allir"]
  ].forEach(([heiti, gildi]) => {
    const t = document.createElement("div");
    t.className = "av-tala";
    t.innerHTML = "<strong></strong><span></span>";
    t.querySelector("strong").textContent = gildi;
    t.querySelector("span").textContent = heiti;
    tolur.appendChild(t);
  });

  // Borði með forsíðumynd og renningur með fyrstu glærumyndunum
  const bordi = document.getElementById("avBordi");
  bordi.replaceWith(vkMyndHolf(v, "av-bordi"));
  document.querySelector("#avSkuffa .av-bordi").id = "avBordi";
  const renningur = document.getElementById("avRenningur");
  renningur.innerHTML = "";
  const myndir = vkMyndir(v);
  myndir.slice(0, 12).forEach((src) => {
    const img = document.createElement("img");
    img.src = src;
    img.alt = "";
    img.loading = "lazy";
    img.addEventListener("error", () => img.remove());
    renningur.appendChild(img);
  });
  if (myndir.length > 12) renningur.insertAdjacentHTML("beforeend", `<span class="av-renningur-fleiri">+${myndir.length - 12}</span>`);
  renningur.hidden = myndir.length < 2;
  const frHolf = document.getElementById("avFramvinda");
  frHolf.innerHTML = "";
  const frNem = vkFramvinduNemendur(f);
  if (frNem.length && f.heild) {
    frHolf.insertAdjacentHTML("beforeend", '<h3 class="av-undirfyrirsogn">Framvinda nemenda</h3>');
    frNem.forEach((u) => frHolf.appendChild(vkFramvinduRod(u, f, true)));
  }

  const adg = document.getElementById("avAdgerdir");
  adg.innerHTML = "";
  [
    [v.active ? "⏸ Slökkva" : "▶ Kveikja", async () => {
      await updateDoc(doc(db, "verkefni", f.id), { active: !v.active });
      hladaVerkefnayfirlit();
    }],
    ["✅ Kveikja á öllum spurningum", async () => {
      const fjoldi = await kveikjaVerkefniOgSpurningar(f.id);
      alert(`Kveikt á verkefninu og ${fjoldi} óvirkum spurningum.`);
      hladaVerkefnayfirlit();
      if (spurningayfirlitHladid) hladaSpurningayfirlit();
    }],
    ["✏️ Breyta titli", async () => {
      const nyttNafn = prompt("Nýr titill:", v.title);
      if (!nyttNafn || !nyttNafn.trim() || nyttNafn.trim() === v.title) return;
      await updateDoc(doc(db, "verkefni", f.id), { title: nyttNafn.trim() });
      hladaVerkefnayfirlit();
    }],
    [erProf ? "📁 Gera að verkefni" : "📝 Gera að prófi", async () => {
      await updateDoc(doc(db, "verkefni", f.id), { tegund: erProf ? "verkefni" : "prof" });
      hladaVerkefnayfirlit();
    }],
    ["👥 Velja notendur", () => opnaNotendaValPanell(f.id, v)],
    ["🤖 Generera spurningar", () => {
      lokaSkuffu();
      aiVerkefniValiö.value = f.id;
      document.getElementById("aiHluti").open = true;
      generaSpurningarBtn.scrollIntoView({ behavior: "smooth", block: "center" });
    }]
  ].forEach(([texti, smella]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "smabtn";
    b.textContent = texti;
    b.addEventListener("click", smella);
    adg.appendChild(b);
  });
  teiknaSkuffuSpurningar();
}
// Spurningamappa verkefnisins (sama tafla og aðgerðir og áður) - úr spurningasafninu (hladaSpurningayfirlit)
let spurningaflokkarGogn = { flokkar: new Map(), rettSvor: new Map() };
function teiknaSkuffuSpurningar() {
  const holf = document.getElementById("avSpurningar");
  if (!avOpidId) return;
  if (!spurningayfirlitHladid || !spurningaflokkarGogn.hladid) {
    holf.innerHTML = '<p class="vk-tomt">Hleð spurningum…</p>';
    return;
  }
  const flokkur = spurningaflokkarGogn.flokkar.get(avOpidId);
  holf.innerHTML = "";
  if (!flokkur) {
    holf.innerHTML = '<p class="vk-tomt">Engar spurningar í þessu verkefni.</p>';
    return;
  }
  opnirSpurningaflokkar.add(avOpidId);
  holf.appendChild(byggjaSpurningaflokkur(flokkur, spurningaflokkarGogn.rettSvor));
}

function hladaVerkefniSelect(verkefnaSnap) {
  fyllaVerkefniSelect(verkefniValiö, verkefnaSnap, "Ekkert verkefni (almenn spurning)");
  fyllaVerkefniSelect(aiVerkefniValiö, verkefnaSnap, "Veldu verkefni…");
}

function fyllaVerkefniSelect(selectEl, verkefnaSnap, tomurValkostur) {
  const valid = selectEl.value;
  selectEl.innerHTML = `<option value="">${tomurValkostur}</option>`;
  verkefnaSnap.forEach((vDoc) => {
    const opt = document.createElement("option");
    opt.value = vDoc.id;
    opt.textContent = vDoc.data().title;
    selectEl.appendChild(opt);
  });
  if ([...selectEl.options].some((o) => o.value === valid)) {
    selectEl.value = valid;
  }
}

let notendaValVerkefniId = "";

// Fyllir gátlistann af öllum skráðum (ekki-admin) notendum með nafni sem
// merki, forhakar þá sem þegar eru í leyfdirNotendur, og opnar panelinn.
async function opnaNotendaValPanell(verkefniId, verkefni) {
  notendaValVerkefniId = verkefniId;
  notendaValTitill.textContent = `Veldu notendur - "${verkefni.title}"`;
  kveikjaAllarCheckbox.checked = true;
  notendaValGatlisti.innerHTML = "<p>Sæki notendur…</p>";
  notendaValPanell.hidden = false;
  notendaValPanell.scrollIntoView({ behavior: "smooth", block: "center" });

  const notendurSnap = await getDocs(collection(db, "users"));
  const notendur = notendurSnap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((n) => n.role !== "admin" && !n.sameinadVid)
    .sort((a, b) => (a.nafn || a.email || "").localeCompare(b.nafn || b.email || "", "is"));

  const nuverandiLeyfdir = new Set(verkefni.leyfdirNotendur || []);

  notendaValGatlisti.innerHTML = "";
  if (notendur.length === 0) {
    notendaValGatlisti.innerHTML = "<p>Engir notendur skráðir ennþá.</p>";
    return;
  }
  notendur.forEach((n) => {
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.value = n.id;
    checkbox.checked = nuverandiLeyfdir.has(n.id);
    label.appendChild(checkbox);
    label.appendChild(document.createTextNode(n.nafn || n.email || n.id));
    notendaValGatlisti.appendChild(label);
  });
}

// --- Próf: persónubundin próf í sama hópi (verkefni.profHopur) eru opnuð/lokuð öll í einu ---
// (sjá t.d. scripts/prof-26-nov.js). Opnun: verkefnin + spurningar þeirra verða virk og fara í
// meta/virkarSpurningar (yfirlit nemenda). Lokun: öfugt. Svör nemenda haldast óbreytt.
// Próf sem hefur verið opnað og svo lokað (lokadKl eða yfirferð til) fer af Yfirlitinu yfir á Verkefni-síðuna.
let profVoktun = null;
const profHopurLokid = (hopur) =>
  hopur.prof.every((p) => !p.active) && hopur.prof.some((p) => p.lokadKl || Object.keys(p.yfirferd || {}).length);
function birtaProfHopa(verkefnaSnap, notendurSnap) {
  const svaedi = document.getElementById("profHopar");
  const lokudSvaedi = document.getElementById("profHoparLokud");
  if (!svaedi) return;
  const nofn = new Map(notendurSnap.docs.map((d) => [d.id, (d.data().nafn || "").split(" ")[0]]));
  const notendaGogn = new Map(notendurSnap.docs.map((d) => [d.id, d.data()]));
  const hopar = new Map();
  verkefnaSnap.docs.forEach((d) => {
    const v = d.data();
    if (!v.profHopur) return;
    if (!hopar.has(v.profHopur)) hopar.set(v.profHopur, { heiti: v.profHopurHeiti || v.profHopur, prof: [] });
    hopar.get(v.profHopur).prof.push({ id: d.id, ...v });
  });
  profHoparFyrirUndirbuning = hopar;
  puStilla(verkefnaSnap, notendurSnap);
  uppfaeraPuHopa();
  svaedi.innerHTML = "";
  if (lokudSvaedi) lokudSvaedi.innerHTML = "";
  // Á meðan próf er opið: uppfæra svarfjöldann á 30 sek fresti (les aðeins notendur, ~10 lestrar).
  clearInterval(profVoktun);
  if ([...hopar.values()].some((h) => h.prof.some((p) => p.active))) {
    profVoktun = setInterval(async () => {
      if (document.visibilityState !== "visible" || document.querySelector(".prof-hopar .prof-yfirferd:not([hidden])")) return;
      const [v, u] = await Promise.all([getDocs(query(collection(db, "verkefni"), where("profHopur", "!=", ""))), getDocs(collection(db, "users"))]);
      birtaProfHopa(v, u);
    }, 30000);
  }
  // Nýjast lokuðu prófin efst á Verkefni-síðunni.
  const lokadMs = (h) => Math.max(0, ...h.prof.map((p) => p.lokadKl?.toMillis?.() || 0));
  [...hopar.entries()].sort((a, b) => lokadMs(b[1]) - lokadMs(a[1])).forEach(([hopurId, hopur]) => {
    const oll = hopur.prof.every((p) => p.active);
    const ekkert = hopur.prof.every((p) => !p.active);
    const kort = document.createElement("div");
    kort.className = "prof-hopur" + (oll ? " opid" : "");
    const h = document.createElement("h3");
    h.textContent = `📝 ${hopur.heiti}`;
    const stada = document.createElement("span");
    stada.className = "prof-stada";
    stada.textContent = oll ? "Opið" : ekkert ? "Lokað" : "Opið að hluta";
    h.appendChild(stada);
    // Hve mörgu hver nemandi hefur svarað (users/{uid}.verkefnaStada.{prófID}.svarad - uppfært við hvert svar).
    const listi = document.createElement("div");
    listi.className = "prof-listi";
    hopur.prof.forEach((p) => {
      const uid = (p.leyfdirNotendur || [])[0];
      // Ein tala: útfylltir reitir á meðan prófið er í gangi (drög); allt prófið (svör + autt) eftir skil.
      const g = notendaGogn.get(uid) || {};
      const alls = p.fjoldiSpurninga || 0;
      const skilad = !!g.profSkilad?.[p.id];
      const utfyllt = Object.values(g.profDrog?.[p.id] || {}).filter((v) => String(v).trim()).length;
      const tala = skilad ? alls : Math.min(utfyllt, alls || utfyllt);
      const rod = document.createElement("div");
      rod.className = "prof-nemandi-rod" + (skilad ? " buid" : "");
      rod.innerHTML = `<span class="prof-nafn"></span><span class="prof-efni"></span><span class="prof-framvinda"><span style="width:${alls ? Math.round((tala / alls) * 100) : 0}%"></span></span><span class="prof-tala"></span>`;
      rod.querySelector(".prof-nafn").textContent = (p.leyfdirNotendur || []).map((u) => nofn.get(u) || "?").join(", ");
      rod.querySelector(".prof-efni").textContent = p.title.replace(/^.*– /, "");
      rod.querySelector(".prof-tala").textContent = `${tala}/${alls}` + (skilad ? " · skilað ✓" : "");
      listi.appendChild(rod);
    });
    const takki = document.createElement("button");
    takki.type = "button";
    // Lokið próf (á Verkefni-síðunni): látlaus takki til að opna aftur
    const lokid = profHopurLokid(hopur);
    takki.className = oll || lokid ? "smabtn" : "aðal-hnappur";
    takki.textContent = oll ? "Loka prófunum" : lokid ? "Opna aftur" : "▶ Opna fyrir öll í einu";
    const skilabod = document.createElement("span");
    skilabod.className = "prof-skilabod";
    takki.addEventListener("click", async () => {
      const opna = !oll;
      if (!confirm(opna ? `Opna "${hopur.heiti}" fyrir alla (${hopur.prof.length}) núna?` : `Loka "${hopur.heiti}"? Svörin haldast.`)) return;
      takki.disabled = true;
      skilabod.textContent = opna ? "Opna…" : "Loka…";
      try {
        await stillaProfHop(hopur.prof, opna);
        if (opna) skilabod.textContent = "Opið ✓ - prófið birtist strax á forsíðunni hjá nemendunum.";
        else {
          skilabod.textContent = "Lokað ✓ - gef einkunnir…";
          const { einkunnir, iAefingu } = await gefaEinkunnOgBaetaIAefingu(hopur.prof, nofn);
          skilabod.textContent =
            `Lokað ✓ Einkunnir: ${einkunnir.join(" · ")}. ` +
            (iAefingu ? `${iAefingu} röngum svörum bætt í æfingu dagsins (frá 6. spurningu).` : "Engin röng svör til að bæta í æfinguna.");
        }
        hladaAllt();
      } catch (villa) {
        console.error(villa);
        skilabod.textContent = `Villa: ${villa.code || villa.message}`;
        takki.disabled = false;
      }
    });
    const yfirBtn = document.createElement("button");
    yfirBtn.type = "button";
    yfirBtn.className = "smabtn";
    yfirBtn.textContent = "✍️ Fara yfir";
    const yfirSvaedi = document.createElement("div");
    yfirSvaedi.className = "prof-yfirferd";
    yfirSvaedi.hidden = true;
    yfirBtn.addEventListener("click", () => {
      yfirSvaedi.hidden = !yfirSvaedi.hidden;
      if (!yfirSvaedi.hidden) hladaProfYfirferd(hopur.prof, nofn, yfirSvaedi);
    });
    const hnappar = document.createElement("div");
    hnappar.className = "prof-hnappar";
    hnappar.append(takki, yfirBtn, skilabod);
    kort.append(h, listi, hnappar, yfirSvaedi);
    (profHopurLokid(hopur) && lokudSvaedi ? lokudSvaedi : svaedi).appendChild(kort);
  });
  const lokudHluti = document.getElementById("lokudProfSvaedi");
  if (lokudHluti) lokudHluti.hidden = !lokudSvaedi?.children.length;
  const lokudFjoldi = document.getElementById("lokudProfFjoldi");
  if (lokudFjoldi) lokudFjoldi.textContent = lokudSvaedi?.children.length || "";
}

// --- Undirbúa próf: blað með 10 spurningum við hlið lesefnis nemandans ---
// Lesefni = verkefni með glærum sem nemandinn hefur aðgang að (t.d. sérverkefni) eða hvaða glærusafn sem er.
// Drögin vistast á notandaskjali admin (users/{adminUid}.profUndirbuningur.{nemandi}) - nemendur geta ekki lesið það.
// "Búa til prófið" stofnar persónubundið próf (tegund "prof", lokað) sem birtist svo í prófhópunum hér fyrir ofan.
let profHoparFyrirUndirbuning = new Map();
let puVerkefni = [];
let puNotendur = [];
let puDrog = null; // { [nemandaUid]: { lesefni, heiti, hopur, spurningar: [{ t, s }] } }
let puGlaerusafn = null;
let puVistunTimi = null;
const PU_FJOLDI = 10;
let puMerktar = new Set(); // glærur (númer) sem eru merktar „með spurningu“ í lesefninu
let puAdeinsMerktar = false;
const puEl = (id) => document.getElementById(id);

function puStilla(verkefnaSnap, notendurSnap) {
  puVerkefni = verkefnaSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  puNotendur = notendurSnap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    // Aðeins nemendur sem fá sérverkefni (og þar með próf): Hekla, Hinrik og Júlía
    .filter((u) => u.role !== "admin" && !u.sameinadVid && puVerkefni.some((v) => v.tegund !== "prof" && (v.leyfdirNotendur || []).includes(u.id)))
    .sort((a, b) => (a.nafn || a.email || "").localeCompare(b.nafn || b.email || "", "is"));
  const val = puEl("puNemandi");
  if (!val) return;
  const fyrra = val.value;
  val.innerHTML = '<option value="">Veldu nemanda…</option>';
  puNotendur.forEach((u) => val.add(new Option(u.nafn || u.email || u.id, u.id)));
  val.value = fyrra;
}

function uppfaeraPuHopa() {
  const val = puEl("puHopur");
  if (!val) return;
  const fyrra = val.value;
  val.innerHTML = "";
  val.add(new Option("Nýr prófhópur", ""));
  profHoparFyrirUndirbuning.forEach((h, id) => {
    if (h.prof.every((p) => !p.active) && !profHopurLokid(h)) val.add(new Option(`Bæta í: ${h.heiti}`, id));
  });
  if ([...val.options].some((o) => o.value === fyrra)) val.value = fyrra;
}

async function puSaekjaDrog() {
  if (puDrog) return puDrog;
  const snap = await getDoc(doc(db, "users", adminUid));
  puDrog = { ...(snap.data()?.profUndirbuningur || {}) };
  return puDrog;
}

function puVista() {
  const uid = puEl("puNemandi").value;
  if (!uid || !puDrog) return;
  const spurningar = [...puEl("puSpurningar").children].map((li) => ({
    t: li.querySelector("textarea").value,
    s: li.querySelector("input").value
  }));
  puDrog[uid] = { lesefni: puEl("puLesefni").value, heiti: puEl("puHeiti").value, hopur: puEl("puHopur").value, spurningar, merktar: [...puMerktar].sort((a, b) => a - b) };
  puEl("puVistad").textContent = "Vista…";
  clearTimeout(puVistunTimi);
  puVistunTimi = setTimeout(async () => {
    try {
      await updateDoc(doc(db, "users", adminUid), { [`profUndirbuningur.${uid}`]: puDrog[uid] });
      puEl("puVistad").textContent = "Drög vistuð ✓";
    } catch (villa) {
      console.error(villa);
      puEl("puVistad").textContent = "Tókst ekki að vista drögin";
    }
  }, 800);
}

function puTeiknaBlad(spurningar) {
  const ol = puEl("puSpurningar");
  ol.innerHTML = "";
  const listi = [...(spurningar || [])];
  while (listi.length < PU_FJOLDI) listi.push({ t: "", s: "" });
  listi.forEach((sp) => {
    const li = document.createElement("li");
    const t = document.createElement("textarea");
    t.rows = 1; // ein lína; stækkar sjálfkrafa ef spurningin er löng
    t.placeholder = "Spurning";
    t.value = sp.t || "";
    const stilla = () => {
      t.style.height = "auto";
      t.style.height = `${t.scrollHeight + 2}px`;
    };
    t.addEventListener("input", stilla);
    requestAnimationFrame(stilla);
    const svar = document.createElement("input");
    svar.type = "text";
    svar.placeholder = "Svar (t.d. Vigdís Finnbogadóttir / Vigdís)";
    svar.value = sp.s || "";
    li.append(t, svar);
    ol.appendChild(li);
  });
}

async function puLesefniGlaerur(gildi) {
  if (gildi.startsWith("v:")) {
    const v = puVerkefni.find((x) => x.id === gildi.slice(2));
    return { titill: v?.title || "", slides: v?.slides || [] };
  }
  if (gildi.startsWith("g:")) {
    const slug = gildi.slice(2);
    const svar = await fetch(`data/glaerusafn/${slug}.json`, { cache: "no-cache" });
    const g = await svar.json();
    return { titill: puGlaerusafn?.find((x) => x.slug === slug)?.titill || g.titill || slug, slides: g.slides || [] };
  }
  return { titill: "", slides: [] };
}

async function puTeiknaLesefni() {
  const svaedi = puEl("puLesefniSvaedi");
  const gildi = puEl("puLesefni").value;
  if (!gildi) {
    svaedi.innerHTML = "<p class='undirtitill-vinstri'>Veldu lesefni til að sjá glærurnar hér.</p>";
    return;
  }
  svaedi.innerHTML = "<p class='undirtitill-vinstri'>Sæki lesefni…</p>";
  try {
    const { titill, slides } = await puLesefniGlaerur(gildi);
    if (puEl("puLesefni").value !== gildi) return;
    svaedi.innerHTML = "";
    const haus = document.createElement("div");
    haus.className = "pu-lesefni-haus";
    const h = document.createElement("h4");
    h.textContent = `${titill} (${Math.max(slides.length - 1, 0)} glærur)`;
    const sia = document.createElement("label");
    sia.className = "pu-sia";
    const siaHak = document.createElement("input");
    siaHak.type = "checkbox";
    siaHak.checked = puAdeinsMerktar;
    const siaTexti = document.createElement("span");
    sia.append(siaHak, siaTexti);
    haus.append(h, sia);
    svaedi.appendChild(haus);
    const greinar = [];
    const uppfaeraSiu = () => {
      siaTexti.textContent = `Aðeins glærur með spurningu (${puMerktar.size})`;
      greinar.forEach(([grein, i]) => {
        grein.classList.toggle("pu-merkt", puMerktar.has(i));
        grein.hidden = puAdeinsMerktar && !puMerktar.has(i);
      });
    };
    siaHak.addEventListener("change", () => {
      puAdeinsMerktar = siaHak.checked;
      uppfaeraSiu();
    });
    // Fyrsta glæran er titilglæra (heiti, skóli og ár) og er ekki sýnd; glærunúmer haldast eins og í verkefninu
    slides.forEach((sl, i) => {
      if (i === 0) return;
      const grein = document.createElement("article");
      grein.className = "pu-glaera";
      const st = document.createElement("div");
      st.className = "pu-glaera-haus";
      const h5 = document.createElement("h5");
      h5.textContent = `${i}. ${sl.title || ""}`;
      const merki = document.createElement("label");
      merki.className = "pu-merki";
      const hak = document.createElement("input");
      hak.type = "checkbox";
      hak.checked = puMerktar.has(i);
      hak.addEventListener("change", () => {
        if (hak.checked) puMerktar.add(i);
        else puMerktar.delete(i);
        uppfaeraSiu();
        puVista();
      });
      merki.append(hak, " Með spurningu");
      st.append(h5, merki);
      grein.appendChild(st);
      [...new Set([sl.image, ...(Array.isArray(sl.images) ? sl.images : [])])].filter((m) => typeof m === "string" && m).forEach((m) => {
        const img = document.createElement("img");
        img.loading = "lazy";
        img.alt = "";
        img.src = m;
        grein.appendChild(img);
      });
      if (sl.body) {
        const p = document.createElement("p");
        p.textContent = sl.body;
        grein.appendChild(p);
      }
      greinar.push([grein, i]);
      svaedi.appendChild(grein);
    });
    uppfaeraSiu();
  } catch (villa) {
    console.error(villa);
    svaedi.innerHTML = "<p class='undirtitill-vinstri'>Tókst ekki að sækja lesefnið.</p>";
  }
}

async function puVeljaNemanda() {
  const uid = puEl("puNemandi").value;
  const lesVal = puEl("puLesefni");
  puEl("puNet").hidden = !uid;
  puEl("puSkilabod").textContent = "";
  if (!uid) {
    lesVal.disabled = true;
    lesVal.innerHTML = '<option value="">Veldu fyrst nemanda</option>';
    return;
  }
  const drog = (await puSaekjaDrog())[uid] || {};
  lesVal.disabled = false;
  lesVal.innerHTML = "";
  // Prófað er úr lesefninu sem nemandinn fékk vikuna áður: nýjasta verkefnið sem er a.m.k. 4 daga gamalt
  const timi = (v) => v.createdAt?.toMillis?.() ?? 0;
  const hans = puVerkefni
    .filter((v) => v.tegund !== "prof" && (v.slides || []).length && (v.leyfdirNotendur || []).includes(uid))
    .sort((a, b) => timi(b) - timi(a));
  const DAGUR = 24 * 60 * 60 * 1000;
  const sidastaVika = hans.find((v) => timi(v) <= Date.now() - 4 * DAGUR) || hans[hans.length - 1];
  const lota = sidastaVika ? hans.filter((v) => Math.abs(timi(v) - timi(sidastaVika)) < 2 * DAGUR) : [];
  const dags = (v) => (timi(v) ? new Date(timi(v)).toLocaleDateString("is-IS", { day: "numeric", month: "short" }) : "");
  const valkostur = (v) => new Option(`${v.title} (${Math.max(v.slides.length - 1, 0)} glærur) – fékk ${dags(v)}`, `v:${v.id}`);
  if (lota.length) {
    const hopur = document.createElement("optgroup");
    hopur.label = "Lesefni frá síðustu viku";
    lota.forEach((v) => hopur.appendChild(valkostur(v)));
    lesVal.appendChild(hopur);
  }
  const annad = hans.filter((v) => !lota.includes(v));
  if (annad.length) {
    const hopur = document.createElement("optgroup");
    hopur.label = "Annað lesefni nemandans";
    annad.forEach((v) => hopur.appendChild(valkostur(v)));
    lesVal.appendChild(hopur);
  }
  if (!hans.length) lesVal.add(new Option("Nemandinn hefur ekkert lesefni", ""));
  const gildi = [...lesVal.options].map((o) => o.value);
  lesVal.value = gildi.includes(drog.lesefni) ? drog.lesefni : sidastaVika ? `v:${sidastaVika.id}` : "";
  puEl("puHeiti").value = drog.heiti || "";
  uppfaeraPuHopa();
  if ([...puEl("puHopur").options].some((o) => o.value === drog.hopur)) puEl("puHopur").value = drog.hopur;
  puTeiknaBlad(drog.spurningar);
  puMerktar = new Set(drog.lesefni && drog.lesefni === lesVal.value ? drog.merktar || [] : []);
  puEl("puVistad").textContent = drog.spurningar?.some((s) => s.t.trim()) ? "Drög sótt ✓" : "";
  puTeiknaLesefni();
}

async function puBuaTilProf() {
  const uid = puEl("puNemandi").value;
  const skilabod = puEl("puSkilabod");
  const nemandi = puNotendur.find((u) => u.id === uid);
  if (!nemandi) return;
  const radir = [...puEl("puSpurningar").children].map((li) => ({
    t: li.querySelector("textarea").value.trim(),
    s: li.querySelector("input").value.trim()
  }));
  const spurningar = radir.filter((r) => r.t);
  if (!spurningar.length) {
    skilabod.textContent = "Skrifaðu að minnsta kosti eina spurningu.";
    return;
  }
  const anSvars = spurningar.findIndex((r) => !r.s.split("/").map(samraema).some(Boolean));
  if (anSvars !== -1) {
    skilabod.textContent = `Spurning ${radir.indexOf(spurningar[anSvars]) + 1} vantar svar.`;
    return;
  }
  const lesVal = puEl("puLesefni");
  const efni = lesVal.value ? lesVal.selectedOptions[0].textContent.replace(/ \(\d+ glærur\).*$/, "") : "Próf";
  const fornafn = (nemandi.nafn || nemandi.email || "").split(" ")[0];
  const hopurId = puEl("puHopur").value;
  const til = hopurId ? profHoparFyrirUndirbuning.get(hopurId) : null;
  const id = `prof-${fornafnLykill(fornafn).replace(/[^a-z0-9]/g, "") || "nemandi"}-${Date.now().toString(36)}`;
  const heiti = til ? til.heiti : puEl("puHeiti").value.trim() || `Próf ${fornafn}: ${efni}`;
  if (!confirm(`Búa til "${heiti}" fyrir ${fornafn} með ${spurningar.length} spurningum? Prófið verður lokað þar til þú opnar það.`)) return;
  const takki = puEl("puBuaTil");
  takki.disabled = true;
  skilabod.textContent = "Bý til prófið…";
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, "verkefni", id), {
      title: `Próf – ${efni}`,
      tegund: "prof",
      active: false,
      leyfdirNotendur: [uid],
      slides: [],
      profHopur: hopurId || id,
      profHopurHeiti: heiti,
      fjoldiSpurninga: spurningar.length,
      createdAt: serverTimestamp()
    });
    spurningar.forEach((r, i) => {
      const qid = `${id}-${String(i + 1).padStart(2, "0")}`;
      batch.set(doc(db, "questions", qid), { text: r.t, verkefniId: id, active: false, handvirk: true, createdAt: serverTimestamp() });
      batch.set(doc(db, "answers", qid), { correctAnswers: [...new Set(r.s.split("/").map(samraema).filter(Boolean))] });
    });
    batch.update(doc(db, "users", adminUid), { [`profUndirbuningur.${uid}`]: deleteField() });
    await batch.commit();
    delete puDrog[uid];
    puTeiknaBlad([]);
    puEl("puHeiti").value = "";
    puEl("puVistad").textContent = "";
    skilabod.textContent = `Prófið "${heiti}" er tilbúið (lokað) ✓ – það birtist í prófhópunum á Yfirliti.`;
    hladaAllt();
  } catch (villa) {
    console.error(villa);
    skilabod.textContent = `Villa: ${villa.code || villa.message}`;
  }
  takki.disabled = false;
}

puEl("puNemandi")?.addEventListener("change", puVeljaNemanda);
puEl("puLesefni")?.addEventListener("change", () => {
  puMerktar = new Set(); // merkingar eiga við tiltekið lesefni
  puTeiknaLesefni();
  puVista();
});
puEl("puHopur")?.addEventListener("change", puVista);
puEl("puHeiti")?.addEventListener("input", puVista);
puEl("puSpurningar")?.addEventListener("input", puVista);
puEl("puBuaTil")?.addEventListener("click", puBuaTilProf);

// Handvirk yfirferð: svör nemanda við hlið réttra svara; þjálfarinn merkir ✓/✗ (vistað á verkefni.yfirferd.{spurningaID}).
// "Sjálfvirkt mat" er aðeins tillaga (sama svarathugun og í appinu).
async function hladaProfYfirferd(prof, nofn, svaedi) {
  svaedi.innerHTML = "<p class='undirtitill-vinstri'>Sæki svör…</p>";
  const inn = (safn, ids) => getDocs(query(collection(db, ...safn), where(documentId(), "in", ids)));
  const gogn = await Promise.all(
    prof.map(async (p) => {
      const uid = (p.leyfdirNotendur || [])[0];
      const vSnap = await getDoc(doc(db, "verkefni", p.id));
      const qSnap = await getDocs(query(collection(db, "questions"), where("verkefniId", "==", p.id)));
      const ids = qSnap.docs.map((d) => d.id).sort();
      const [aSnap, tSnap] = await Promise.all([inn(["answers"], ids), uid ? inn(["users", uid, "attempts"], ids) : Promise.resolve({ docs: [] })]);
      const uSnap = uid ? await getDoc(doc(db, "users", uid)) : null;
      return {
        p,
        uid,
        fjoldiSvarad: uSnap?.data()?.fjoldiSvarad || 0,
        yfirferd: { ...(vSnap.data()?.yfirferd || {}) },
        spurningar: ids.map((id) => ({
          id,
          texti: qSnap.docs.find((d) => d.id === id).data().text,
          rett: aSnap.docs.find((d) => d.id === id)?.data().correctAnswers || [],
          svar: tSnap.docs.find((d) => d.id === id)?.data().svar
        }))
      };
    })
  );
  svaedi.innerHTML = "";
  gogn.forEach((g) => {
    const hluti = document.createElement("section");
    hluti.className = "prof-nemandi";
    const h = document.createElement("h4");
    const merkjaTakkar = document.createElement("button");
    merkjaTakkar.type = "button";
    merkjaTakkar.className = "smabtn";
    merkjaTakkar.textContent = "Nota sjálfvirka matið á ómerktar";
    const listi = document.createElement("ol");
    listi.className = "upplestur-skjal merking prof-yfirferd-listi";
    const uppfaeraHaus = () => {
      const svarad = g.spurningar.filter((s) => s.svar !== undefined).length;
      const merkt = g.spurningar.filter((s) => g.yfirferd[s.id] !== undefined);
      const rett = merkt.filter((s) => g.yfirferd[s.id] === true).length;
      h.textContent = `${nofn.get(g.uid) || "?"} – ${g.p.title.replace(/^.*– /, "")}: ${rett}/${g.spurningar.length} rétt` +
        ` · ${svarad} svarað · ${g.spurningar.length - merkt.length} ómerkt`;
    };
    // Dómur vistast á prófinu; rangt/autt fer líka í endurtekningu nemandans (kemur aftur í hraðapakkanum
    // eftir nokkrar spurningar þegar búið er að fara yfir allt prófið), rétt tekur það þaðan.
    const endurtekning = (qid, gildi) =>
      g.uid ? { [`endurtaka.${qid}`]: gildi === false ? g.fjoldiSvarad + 5 : deleteField() } : {};
    const vista = async (s, gildi) => {
      g.yfirferd[s.id] = gildi;
      await Promise.all([
        updateDoc(doc(db, "verkefni", g.p.id), { [`yfirferd.${s.id}`]: gildi === null ? deleteField() : gildi }),
        g.uid ? updateDoc(doc(db, "users", g.uid), endurtekning(s.id, gildi)) : null
      ]);
    };
    const teikna = () => {
      listi.innerHTML = "";
      g.spurningar.forEach((s, k) => {
        const li = document.createElement("li");
        const gildi = g.yfirferd[s.id];
        li.className = gildi === true ? "er-rett" : gildi === false ? "er-rangt" : "";
        const nr = document.createElement("span");
        nr.className = "skjal-nr";
        nr.textContent = `${k + 1}.`;
        const texti = document.createElement("div");
        texti.className = "skjal-texti";
        const sp = document.createElement("div");
        sp.className = "skjal-spurning";
        sp.textContent = s.texti;
        const svarEl = document.createElement("div");
        svarEl.className = "prof-svar-nemanda";
        svarEl.textContent = s.svar === undefined ? "Svar: — (ekki svarað)" : s.svar === SLEPPT_MERKI ? "Svar: (sleppt)" : `Svar: ${s.svar}`;
        const rettEl = document.createElement("div");
        rettEl.className = "skjal-svar";
        const tillaga = s.svar !== undefined && s.svar !== SLEPPT_MERKI && erSvarRett(s.svar, s.rett);
        rettEl.textContent = `Rétt svar: ${s.rett.join(" / ") || "?"}` + (s.svar !== undefined && s.svar !== SLEPPT_MERKI ? ` · sjálfvirkt mat: ${tillaga ? "✓" : "✗"}` : "");
        texti.append(sp, svarEl, rettEl);
        const takkar = document.createElement("span");
        takkar.className = "merking-takkar";
        [["✓", true, "rett", "Rétt"], ["✗", false, "rangt", "Rangt"]].forEach(([t, v, kl, titill]) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = kl + (gildi === v ? " virkur" : "");
          b.textContent = t;
          b.title = titill;
          b.setAttribute("aria-label", titill);
          b.addEventListener("click", async () => {
            b.disabled = true;
            try {
              await vista(s, g.yfirferd[s.id] === v ? null : v);
              if (g.yfirferd[s.id] === null) delete g.yfirferd[s.id];
            } catch (villa) {
              console.error(villa);
              alert("Tókst ekki að vista: " + (villa.code || villa.message));
            }
            teikna();
            uppfaeraHaus();
          });
          takkar.appendChild(b);
        });
        li.append(nr, texti, takkar);
        listi.appendChild(li);
      });
    };
    merkjaTakkar.addEventListener("click", async () => {
      merkjaTakkar.disabled = true;
      const breytingar = {};
      let endurt = {};
      g.spurningar.forEach((s) => {
        if (g.yfirferd[s.id] !== undefined || s.svar === undefined) return;
        const v = s.svar !== SLEPPT_MERKI && erSvarRett(s.svar, s.rett);
        g.yfirferd[s.id] = v;
        breytingar[`yfirferd.${s.id}`] = v;
        endurt = { ...endurt, ...endurtekning(s.id, v) };
      });
      if (Object.keys(breytingar).length) {
        await Promise.all([
          updateDoc(doc(db, "verkefni", g.p.id), breytingar),
          g.uid && Object.keys(endurt).length ? updateDoc(doc(db, "users", g.uid), endurt) : null
        ]);
      }
      merkjaTakkar.disabled = false;
      teikna();
      uppfaeraHaus();
    });
    uppfaeraHaus();
    teikna();
    hluti.append(h, merkjaTakkar, listi);
    svaedi.appendChild(hluti);
  });
}

// Við lokun prófs: allar ómerktar spurningar fá sjálfvirkt mat (sama svarathugun og í appinu; autt/ósvarað = rangt)
// svo hver nemandi fær einkunn strax, og röngu svörin fara í æfingu dagsins (upplesturslistann á Æfing-flipanum).
// Það sem þjálfarinn hefur þegar merkt handvirkt stendur óbreytt.
async function gefaEinkunnOgBaetaIAefingu(prof, nofn) {
  const inn = (safn, ids) => getDocs(query(collection(db, ...safn), where(documentId(), "in", ids)));
  const einkunnir = [];
  const villur = [];
  for (const p of prof) {
    const uid = (p.leyfdirNotendur || [])[0];
    const qSnap = await getDocs(query(collection(db, "questions"), where("verkefniId", "==", p.id)));
    const ids = qSnap.docs.map((d) => d.id).sort();
    if (!ids.length) continue;
    const [vSnap, aSnap, tSnap, uSnap] = await Promise.all([
      getDoc(doc(db, "verkefni", p.id)),
      inn(["answers"], ids),
      uid ? inn(["users", uid, "attempts"], ids) : Promise.resolve({ docs: [] }),
      uid ? getDoc(doc(db, "users", uid)) : Promise.resolve(null)
    ]);
    const yfirferd = { ...(vSnap.data()?.yfirferd || {}) };
    const fjoldiSvarad = uSnap?.data()?.fjoldiSvarad || 0;
    const breytingar = {};
    const endurtaka = {};
    ids.forEach((id) => {
      if (yfirferd[id] === undefined) {
        const svar = tSnap.docs.find((d) => d.id === id)?.data().svar;
        const rett = aSnap.docs.find((d) => d.id === id)?.data().correctAnswers || [];
        yfirferd[id] = svar !== undefined && svar !== SLEPPT_MERKI && erSvarRett(svar, rett);
        breytingar[`yfirferd.${id}`] = yfirferd[id];
        if (!yfirferd[id]) endurtaka[`endurtaka.${id}`] = fjoldiSvarad + 5;
      }
      if (yfirferd[id] === false) villur.push({ questionId: id, texti: qSnap.docs.find((d) => d.id === id).data().text });
    });
    await Promise.all([
      Object.keys(breytingar).length ? updateDoc(doc(db, "verkefni", p.id), breytingar) : null,
      uid && Object.keys(endurtaka).length ? updateDoc(doc(db, "users", uid), endurtaka) : null
    ]);
    einkunnir.push(`${nofn.get(uid) || "?"} ${ids.filter((id) => yfirferd[id]).length}/${ids.length}`);
  }
  const iAefingu = await baetaIAefingu(villur);
  return { einkunnir, iAefingu };
}

// Bætir spurningum í upplesturslista æfingarinnar (drögin): af handahófi frá 6. ólesnu spurningu, eins og
// spurningar sem náðust ekki á síðustu æfingum. Spurningar sem eru þegar á listanum bætast ekki við aftur.
async function baetaIAefingu(nyjarSp) {
  if (!nyjarSp.length) return 0;
  const raða = (listi) => {
    const til = new Set(listi.map((s) => s.questionId));
    const nyjar = nyjarSp
      .filter((v) => !til.has(v.questionId) && til.add(v.questionId))
      .map((v) => ({ questionId: v.questionId, texti: v.texti, grNr: null, rett: null, ...(v.profNemi ? { profNemi: v.profNemi } : {}) }));
    const merktar = listi.filter((s) => s.rett !== null);
    const olesnar = listi.filter((s) => s.rett === null);
    const fyrstu = olesnar.slice(0, AEFING_FYRSTU_ANNARS);
    const restin = olesnar.slice(fyrstu.length);
    const blanda = stokka([...nyjar, ...restin.slice(0, nyjar.length)]);
    return { listi: [...merktar, ...fyrstu, ...blanda, ...restin.slice(nyjar.length)], fjoldi: nyjar.length };
  };
  if (aefingDrogVirk) {
    // Æfing-flipinn er þegar hlaðinn í þessum flipa - breyta listanum í minni svo hann yfirskrifist ekki.
    const r = raða(valdarAefingSpurningar);
    valdarAefingSpurningar = r.listi;
    renderValdarAefingSpurningar();
    saekjaAefingaSvor();
    await vistaAefingarDrogIGrunn();
    return r.fjoldi;
  }
  const ref = doc(db, "graenadeildinAefingar", AEFING_DROG_ID);
  const snap = await getDoc(ref);
  const d = snap.exists() ? snap.data() : { dagsetning: "", maettir: [] };
  const r = raða(d.spurningar || []);
  await setDoc(ref, { ...d, t: Date.now(), spurningar: r.listi });
  return r.fjoldi;
}

async function stillaProfHop(prof, opna) {
  const ids = prof.map((p) => p.id);
  const spurningar = [];
  for (let i = 0; i < ids.length; i += 10) {
    const snap = await getDocs(query(collection(db, "questions"), where("verkefniId", "in", ids.slice(i, i + 10))));
    snap.forEach((d) => spurningar.push(d));
  }
  const batch = writeBatch(db);
  // lokadKl: hvenær prófinu var lokað - einkunnin birtist nemandanum á Heim í viku eftir lokun.
  prof.forEach((p) => batch.update(doc(db, "verkefni", p.id), { active: opna, lokadKl: opna ? deleteField() : serverTimestamp() }));
  const yfirlit = {};
  spurningar.forEach((d) => {
    batch.update(d.ref, { active: opna });
    yfirlit[`spurningar.${d.id}`] = opna ? d.data().verkefniId : deleteField();
  });
  batch.update(doc(db, "meta", "virkarSpurningar"), { ...yfirlit, updatedAt: serverTimestamp() });
  await batch.commit();
}

// Kveikir á verkefninu sjálfu og öllum óvirkum spurningum þess - nemendur sjá
// bara spurningar með active == true í verkefni með active == true.
async function kveikjaVerkefniOgSpurningar(verkefniId) {
  await updateDoc(doc(db, "verkefni", verkefniId), { active: true });
  const snap = await getDocs(query(collection(db, "questions"), where("verkefniId", "==", verkefniId)));
  const oviRkar = snap.docs.filter((d) => !d.data().active);
  for (let i = 0; i < oviRkar.length; i += 400) {
    const batch = writeBatch(db);
    oviRkar.slice(i, i + 400).forEach((d) => batch.update(d.ref, { active: true }));
    await batch.commit();
  }
  return oviRkar.length;
}

vistaNotendaValBtn.addEventListener("click", async () => {
  const voldUid = [...notendaValGatlisti.querySelectorAll("input:checked")].map((i) => i.value);
  await updateDoc(doc(db, "verkefni", notendaValVerkefniId), { leyfdirNotendur: voldUid });
  if (kveikjaAllarCheckbox.checked) {
    await kveikjaVerkefniOgSpurningar(notendaValVerkefniId);
  }
  notendaValPanell.hidden = true;
  hladaVerkefnayfirlit();
});

hættaVidNotendaValBtn.addEventListener("click", () => {
  notendaValPanell.hidden = true;
});

// Finnur verkefni með nákvæmlega þessum titli, eða býr það til (ógallerí,
// engar glærur - lendir því sjálfkrafa í "Hraðaspurningar" dálkinum hjá
// nemendum, sbr. erProfVerkefni() í js/quiz.js).
async function finnaEdaBuaTilVerkefni(titill) {
  const snap = await getDocs(query(collection(db, "verkefni"), where("title", "==", titill)));
  if (!snap.empty) return snap.docs[0].id;
  const ref = await addDoc(collection(db, "verkefni"), {
    title: titill,
    slides: [],
    active: false,
    createdAt: serverTimestamp()
  });
  return ref.id;
}

// Sameiginleg eyðing fyrir eina "sérflokka" færslu (embættismaður eða bók) -
// eyðir sjálfri færslunni og báðum spurningunum/svörunum sem hún bjó til.
async function eydaSerflokkaFaerslu(faerslaRef, gogn) {
  const batch = writeBatch(db);
  if (gogn.q1Id) {
    batch.delete(doc(db, "questions", gogn.q1Id));
    batch.delete(doc(db, "answers", gogn.q1Id));
  }
  if (gogn.q2Id) {
    batch.delete(doc(db, "questions", gogn.q2Id));
    batch.delete(doc(db, "answers", gogn.q2Id));
  }
  batch.delete(faerslaRef);
  await batch.commit();
  hladaSerflokkar();
  hladaVerkefnayfirlit();
  hladaSpurningayfirlit();
}

async function hladaSerflokkar() {
  const [embSnap, bokSnap] = await Promise.all([
    getDocs(collection(db, "embaettismenn")),
    getDocs(collection(db, "bokalisti"))
  ]);

  embaettismannaTafla.innerHTML = "";
  if (embSnap.empty) {
    embaettismannaTafla.innerHTML = `<tr><td colspan="3">Engir embættismenn skráðir ennþá.</td></tr>`;
  }
  embSnap.forEach((eDoc) => {
    const gogn = eDoc.data();
    const tr = document.createElement("tr");

    const nafnTd = document.createElement("td");
    nafnTd.textContent = gogn.nafn;
    const embaettiTd = document.createElement("td");
    embaettiTd.textContent = gogn.embaetti;

    const eydaBtn = document.createElement("button");
    eydaBtn.type = "button";
    eydaBtn.className = "smabtn";
    eydaBtn.textContent = "Eyða";
    eydaBtn.addEventListener("click", () => {
      if (!confirm(`Eyða "${gogn.nafn}" og báðum spurningunum sem fylgja?`)) return;
      eydaSerflokkaFaerslu(eDoc.ref, gogn);
    });
    const adgerdTd = document.createElement("td");
    adgerdTd.appendChild(eydaBtn);

    tr.appendChild(nafnTd);
    tr.appendChild(embaettiTd);
    tr.appendChild(adgerdTd);
    embaettismannaTafla.appendChild(tr);
  });

  bokalistaTafla.innerHTML = "";
  if (bokSnap.empty) {
    bokalistaTafla.innerHTML = `<tr><td colspan="3">Engar bækur skráðar ennþá.</td></tr>`;
  }
  bokSnap.forEach((bDoc) => {
    const gogn = bDoc.data();
    const tr = document.createElement("tr");

    const hofundurTd = document.createElement("td");
    hofundurTd.textContent = gogn.hofundur;
    const titillTd = document.createElement("td");
    titillTd.textContent = gogn.titill;

    const eydaBtn = document.createElement("button");
    eydaBtn.type = "button";
    eydaBtn.className = "smabtn";
    eydaBtn.textContent = "Eyða";
    eydaBtn.addEventListener("click", () => {
      if (!confirm(`Eyða "${gogn.titill}" og báðum spurningunum sem fylgja?`)) return;
      eydaSerflokkaFaerslu(bDoc.ref, gogn);
    });
    const adgerdTd = document.createElement("td");
    adgerdTd.appendChild(eydaBtn);

    tr.appendChild(hofundurTd);
    tr.appendChild(titillTd);
    tr.appendChild(adgerdTd);
    bokalistaTafla.appendChild(tr);
  });
}

embaettismadurForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const nafn = embNafn.value.trim();
  const embaetti = embEmbaetti.value.trim();
  const myndSlod = embMyndSlod.value.trim();
  const logoSlod = embLogoSlod.value.trim();
  if (!nafn || !embaetti) return;

  embStada.textContent = "Vista…";
  try {
    const verkefniId = await finnaEdaBuaTilVerkefni("Embættismannalisti");

    const q1Ref = doc(collection(db, "questions"));
    const q2Ref = doc(collection(db, "questions"));
    const batch = writeBatch(db);

    // Spurning 1: embætti -> nafn. Sýnir lógó embættisins sem vísbendingu.
    batch.set(q1Ref, {
      text: `Hver er ${embaetti}?`,
      verkefniId,
      active: false,
      createdAt: serverTimestamp(),
      ...(logoSlod ? { image: logoSlod } : {})
    });
    batch.set(doc(db, "answers", q1Ref.id), { correctAnswers: [samraema(nafn)] });

    // Spurning 2: nafn -> embætti. Sýnir mynd af einstaklingnum.
    batch.set(q2Ref, {
      text: `Hvaða embætti gegnir ${nafn}?`,
      verkefniId,
      active: false,
      createdAt: serverTimestamp(),
      ...(myndSlod ? { image: myndSlod } : {})
    });
    batch.set(doc(db, "answers", q2Ref.id), { correctAnswers: [samraema(embaetti)] });

    await batch.commit();
    await addDoc(collection(db, "embaettismenn"), {
      nafn,
      embaetti,
      myndSlod,
      logoSlod,
      verkefniId,
      q1Id: q1Ref.id,
      q2Id: q2Ref.id,
      createdAt: serverTimestamp()
    });

    embaettismadurForm.reset();
    embStada.textContent = `Bætti við "${nafn}" - tvær spurningar búnar til (óvirkar, kveiktu á þeim í Verkefni-flipanum).`;
    hladaSerflokkar();
    hladaVerkefnayfirlit();
    hladaSpurningayfirlit();
  } catch (villa) {
    console.error(villa);
    embStada.textContent = "Villa: " + villa.message;
  }
});

bokForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const hofundur = bokHofundur.value.trim();
  const titill = bokTitill.value.trim();
  const kapaSlod = bokKapaSlod.value.trim();
  if (!hofundur || !titill) return;

  bokStada.textContent = "Vista…";
  try {
    const verkefniId = await finnaEdaBuaTilVerkefni("Bókalisti");

    const q1Ref = doc(collection(db, "questions"));
    const q2Ref = doc(collection(db, "questions"));
    const batch = writeBatch(db);

    // Spurning 1: titill -> höfundur. Sýnir bókarkápuna sem vísbendingu.
    batch.set(q1Ref, {
      text: `Hver skrifaði "${titill}"?`,
      verkefniId,
      active: false,
      createdAt: serverTimestamp(),
      ...(kapaSlod ? { image: kapaSlod } : {})
    });
    batch.set(doc(db, "answers", q1Ref.id), { correctAnswers: [samraema(hofundur)] });

    // Spurning 2: höfundur -> titill.
    batch.set(q2Ref, {
      text: `Hvaða bók skrifaði ${hofundur}?`,
      verkefniId,
      active: false,
      createdAt: serverTimestamp()
    });
    batch.set(doc(db, "answers", q2Ref.id), { correctAnswers: [samraema(titill)] });

    await batch.commit();
    await addDoc(collection(db, "bokalisti"), {
      hofundur,
      titill,
      kapaSlod,
      verkefniId,
      q1Id: q1Ref.id,
      q2Id: q2Ref.id,
      createdAt: serverTimestamp()
    });

    bokForm.reset();
    bokStada.textContent = `Bætti við "${titill}" - tvær spurningar búnar til (óvirkar, kveiktu á þeim í Verkefni-flipanum).`;
    hladaSerflokkar();
    hladaVerkefnayfirlit();
    hladaSpurningayfirlit();
  } catch (villa) {
    console.error(villa);
    bokStada.textContent = "Villa: " + villa.message;
  }
});

async function hladaSpurningayfirlit() {
  spurningayfirlitHladid = true;
  const [safn, verkefnaSnap] = await Promise.all([samstillaSpurningasafn({ medSvorum: true }), lesaSafn("verkefni")]);
  const spurningarSnap = spurningaSnap(safn);
  const svorSnap = svaraSnap(safn);
  const rettSvor = new Map(svorSnap.docs.map((d) => [d.id, d.data().correctAnswers || []]));
  const verkefnaTitlar = new Map(verkefnaSnap.docs.map((d) => [d.id, d.data().title]));

  spurningaFlokkar.innerHTML = "";
  if (spurningarSnap.empty) {
    spurningaFlokkar.innerHTML = "<p>Engar spurningar ennþá.</p>";
    return;
  }

  const spurningarPerVerkefni = new Map();
  spurningarSnap.forEach((qDoc) => {
    const verkefniId = qDoc.data().verkefniId || "";
    if (!spurningarPerVerkefni.has(verkefniId)) spurningarPerVerkefni.set(verkefniId, []);
    spurningarPerVerkefni.get(verkefniId).push(qDoc);
  });

  const flokkar = [...spurningarPerVerkefni.entries()]
    .map(([verkefniId, skjol]) => ({
      verkefniId,
      titill: verkefnaTitlar.get(verkefniId) || "Ótengdar spurningar",
      skjol
    }))
    .sort((a, b) => a.titill.localeCompare(b.titill, "is"));

  // Möppur verkefna birtast í skúffu verkefnisins; hér aðeins spurningar án (eða með horfnu) verkefni
  spurningaflokkarGogn = { flokkar: new Map(flokkar.map((f) => [f.verkefniId, f])), rettSvor, hladid: true };
  const otengdar = flokkar.filter((f) => !f.verkefniId || !verkefnaTitlar.has(f.verkefniId));
  otengdar.forEach((flokkur) => spurningaFlokkar.appendChild(byggjaSpurningaflokkur(flokkur, rettSvor)));
  const hluti = document.getElementById("vkSpurningaHluti");
  hluti.hidden = !otengdar.length;
  document.getElementById("spurningaFlokkaFjoldi").textContent = otengdar.reduce((s, f) => s + f.skjol.length, 0);
  teiknaSkuffuSpurningar();
}

// Sækir attempts-undirsöfn nemendanna (ekki admin) einu sinni og geymir í 30
// mínútur - notað til að sýna hversu margir hafa svarað hverri spurningu.
let svarafjoldaCache = null;
function saekjaSvarafjolda() {
  if (svarafjoldaCache && Date.now() - svarafjoldaCache.timi < 30 * 60 * 1000) {
    return svarafjoldaCache.loforð;
  }
  const loforð = (async () => {
    const notendurSnap = await getDocs(collection(db, "users"));
    const nemendur = notendurSnap.docs.filter((d) => d.data().role !== "admin" && !d.data().sameinadVid);
    const svaradPerSpurning = new Map();
    const sleptPerSpurning = new Map();
    const attemptSnaps = await Promise.all(
      nemendur.map((n) => getDocs(collection(db, "users", n.id, "attempts")))
    );
    attemptSnaps.forEach((snap) => {
      snap.forEach((a) => {
        if (a.data().svar === SLEPPT_MERKI) {
          sleptPerSpurning.set(a.id, (sleptPerSpurning.get(a.id) || 0) + 1);
        } else {
          svaradPerSpurning.set(a.id, (svaradPerSpurning.get(a.id) || 0) + 1);
        }
      });
    });
    return { svaradPerSpurning, sleptPerSpurning, fjoldiNemenda: nemendur.length };
  })();
  svarafjoldaCache = { timi: Date.now(), loforð };
  loforð.catch(() => { svarafjoldaCache = null; });
  return loforð;
}

function byggjaSpurningaflokkur(flokkur, rettSvor) {
  const { verkefniId, titill, skjol } = flokkur;
  const erOpinn = opnirSpurningaflokkar.has(verkefniId);

  const kort = document.createElement("div");
  kort.className = "spurningaflokkur";

  const haus = document.createElement("div");
  haus.className = "spurningaflokkur-haus";

  const titillSpan = document.createElement("span");
  titillSpan.className = "spurningaflokkur-titill";
  const fjoldiOvirkra = skjol.filter((d) => !d.data().active).length;
  titillSpan.textContent = `${titill} (${skjol.length}${fjoldiOvirkra ? `, ${fjoldiOvirkra} óvirkar` : ""})`;
  titillSpan.style.cursor = "pointer";
  haus.appendChild(titillSpan);

  const hnappar = document.createElement("div");

  const skodaBtn = document.createElement("button");
  skodaBtn.type = "button";
  skodaBtn.className = "smabtn";
  skodaBtn.textContent = erOpinn ? "Loka" : "Skoða";

  const hendaBtn = document.createElement("button");
  hendaBtn.type = "button";
  hendaBtn.className = "smabtn";
  hendaBtn.textContent = "Henda";
  hendaBtn.addEventListener("click", async () => {
    if (!confirm(`Eyða öllum ${skjol.length} spurningum í "${titill}"? Þetta er óafturkræft.`)) return;
    hendaBtn.disabled = true;
    try {
      await eydaSpurningaflokki(skjol.map((d) => d.id));
      hladaSpurningayfirlit();
    } catch (villa) {
      console.error(villa);
      alert("Tókst ekki að eyða möppunni: " + villa.message);
      hendaBtn.disabled = false;
    }
  });

  hnappar.appendChild(skodaBtn);
  hnappar.appendChild(hendaBtn);
  haus.appendChild(hnappar);
  kort.appendChild(haus);

  const innihaldsTafla = document.createElement("table");
  innihaldsTafla.className = "spurningaflokkur-tafla";
  innihaldsTafla.hidden = !erOpinn;
  innihaldsTafla.innerHTML = "<thead><tr><th>Texti</th><th>Rétt svar</th><th>Svöruðu</th><th>Staða</th><th>Aðgerð</th></tr></thead>";

  const tbody = document.createElement("tbody");
  skjol.forEach((qDoc) => {
    const spurning = qDoc.data();
    const tr = document.createElement("tr");

    const kveikjaKnappur = document.createElement("button");
    kveikjaKnappur.type = "button";
    kveikjaKnappur.className = "smabtn";
    kveikjaKnappur.textContent = spurning.active ? "Slökkva" : "Kveikja";
    kveikjaKnappur.addEventListener("click", async () => {
      await updateDoc(doc(db, "questions", qDoc.id), { active: !spurning.active });
      hladaSpurningayfirlit();
    });

    const bataSvariKnappur = document.createElement("button");
    bataSvariKnappur.type = "button";
    bataSvariKnappur.className = "smabtn";
    bataSvariKnappur.textContent = "Bæta við svari";
    bataSvariKnappur.title = "Bættu við öðru málfræðilega réttu svari (t.d. annað orðform) - gildir líka afturvirkt fyrir þá sem þegar svöruðu því";
    bataSvariKnappur.addEventListener("click", async () => {
      const nyttSvar = prompt("Nýtt samþykkt svar (annað orðform/samheiti sem á líka að teljast rétt):");
      if (!nyttSvar || !nyttSvar.trim()) return;
      const samraemt = samraema(nyttSvar);
      if (!samraemt) return;
      await updateDoc(doc(db, "answers", qDoc.id), { correctAnswers: arrayUnion(samraemt) });
      hladaSpurningayfirlit();
    });

    const fjarlaegjaSvarKnappur = document.createElement("button");
    fjarlaegjaSvarKnappur.type = "button";
    fjarlaegjaSvarKnappur.className = "smabtn";
    fjarlaegjaSvarKnappur.textContent = "Fjarlægja svar";
    fjarlaegjaSvarKnappur.title = "Fjarlægðu rangt/úrelt samþykkt svar (t.d. gamalt nafn þegar staðreynd breytist, eins og nýr borgarstjóri)";
    fjarlaegjaSvarKnappur.addEventListener("click", async () => {
      const nuverandi = (rettSvor.get(qDoc.id) || []).join(" / ") || "(engin skráð)";
      const svarTilFjarlaegingar = prompt(`Hvaða svar á að fjarlægja?\nNúverandi samþykkt svör: ${nuverandi}`);
      if (!svarTilFjarlaegingar || !svarTilFjarlaegingar.trim()) return;
      const samraemt = samraema(svarTilFjarlaegingar);
      if (!samraemt) return;
      await updateDoc(doc(db, "answers", qDoc.id), { correctAnswers: arrayRemove(samraemt) });
      hladaSpurningayfirlit();
    });

    const myndKnappur = document.createElement("button");
    myndKnappur.type = "button";
    myndKnappur.className = "smabtn";
    myndKnappur.textContent = spurning.image ? "Breyta mynd" : "Setja mynd";
    myndKnappur.title = "Vefslóð á mynd af Wikimedia Commons sem birtist með spurningunni þegar nemandi svarar (ekki AI-generað) - sama eiginleiki og sumar spurningar í '50 áhrifamiklir einstaklingar' hafa. Tómt fjarlægir myndina.";
    myndKnappur.addEventListener("click", async () => {
      const nyMyndaslod = prompt("Vefslóð á mynd af Wikimedia Commons (ekki AI-generað - tómt til að fjarlægja):", spurning.image || "");
      if (nyMyndaslod === null) return;
      const hreinsud = nyMyndaslod.trim();
      await updateDoc(doc(db, "questions", qDoc.id), hreinsud ? { image: hreinsud } : { image: deleteField() });
      hladaSpurningayfirlit();
    });

    const textTd = document.createElement("td");
    textTd.textContent = spurning.text;

    const svarTd = document.createElement("td");
    svarTd.textContent = (rettSvor.get(qDoc.id) || []).join(" / ") || "—";

    const svoruduTd = document.createElement("td");
    svoruduTd.textContent = "…";
    svoruduTd.dataset.qid = qDoc.id;

    const stodaTd = document.createElement("td");
    stodaTd.textContent = spurning.active ? "Virk" : "Óvirk";

    const adgerdTd = document.createElement("td");
    adgerdTd.appendChild(kveikjaKnappur);
    adgerdTd.appendChild(bataSvariKnappur);
    adgerdTd.appendChild(fjarlaegjaSvarKnappur);
    adgerdTd.appendChild(myndKnappur);

    tr.appendChild(textTd);
    tr.appendChild(svarTd);
    tr.appendChild(svoruduTd);
    tr.appendChild(stodaTd);
    tr.appendChild(adgerdTd);
    tbody.appendChild(tr);
  });
  innihaldsTafla.appendChild(tbody);
  kort.appendChild(innihaldsTafla);

  async function fyllaSvorudu() {
    try {
      const { svaradPerSpurning, sleptPerSpurning, fjoldiNemenda } = await saekjaSvarafjolda();
      tbody.querySelectorAll("td[data-qid]").forEach((td) => {
        const svarad = svaradPerSpurning.get(td.dataset.qid) || 0;
        const sleppt = sleptPerSpurning.get(td.dataset.qid) || 0;
        td.textContent = `${svarad} af ${fjoldiNemenda}` + (sleppt ? ` (${sleppt} slepptu)` : "");
      });
    } catch (villa) {
      console.error(villa);
      tbody.querySelectorAll("td[data-qid]").forEach((td) => { td.textContent = "villa"; });
    }
  }
  if (erOpinn) fyllaSvorudu();

  function skiptaOpnun() {
    innihaldsTafla.hidden = !innihaldsTafla.hidden;
    skodaBtn.textContent = innihaldsTafla.hidden ? "Skoða" : "Loka";
    if (innihaldsTafla.hidden) opnirSpurningaflokkar.delete(verkefniId);
    else {
      opnirSpurningaflokkar.add(verkefniId);
      fyllaSvorudu();
    }
  }
  skodaBtn.addEventListener("click", skiptaOpnun);
  titillSpan.addEventListener("click", skiptaOpnun);

  return kort;
}

// Eyðir öllum spurningunum (og samsvarandi réttu svörunum) í heilli möppu í
// bútum af 480 aðgerðum (Firestore hámark er 500 í einum batch).
async function eydaSpurningaflokki(questionIds) {
  let batch = writeBatch(db);
  let fjoldiIBatch = 0;

  for (const id of questionIds) {
    batch.delete(doc(db, "questions", id));
    batch.delete(doc(db, "answers", id));
    fjoldiIBatch += 2;

    if (fjoldiIBatch >= 480) {
      await batch.commit();
      batch = writeBatch(db);
      fjoldiIBatch = 0;
    }
  }

  if (fjoldiIBatch > 0) await batch.commit();
}

function samraema(text) {
  return text
    .trim()
    .toLowerCase()
    .replace(/^[\s.,!?;:"'`´()]+|[\s.,!?;:"'`´()]+$/g, "")
    .replace(/\s+/g, " ");
}

const SLEPPT_MERKI = "__sleppt__";

// Sömu reglur og erSvarRett í js/quiz.js (sjá þá skrá fyrir ítarlegri
// skýringum) - endurtekið hér svo stjórnborðið geti sýnt rétt/rangt á
// sama hátt og lifandi einkunnagjöfin gerir, fyrir "Spurningar og svör"
// yfirlitið hjá hverjum notanda.
function ritstjornarfjarlaegd(a, b) {
  // Optimal string alignment: eins og venjuleg ritstjórnarfjarlægð en tveir
  // aðliggjandi stafir sem víxlast (t.d. "noble" fyrir "nobel") teljast ein villa.
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const d = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) d[i][0] = i;
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const kostnadur = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + kostnadur);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[m][n];
}

const TOLUORD_1_TIL_20 = {
  1: ["einn", "ein", "eitt"],
  2: ["tveir", "tvær", "tvö"],
  3: ["þrír", "þrjár", "þrjú"],
  4: ["fjórir", "fjórar", "fjögur"],
  5: ["fimm"],
  6: ["sex"],
  7: ["sjö"],
  8: ["átta"],
  9: ["níu"],
  10: ["tíu"],
  11: ["ellefu"],
  12: ["tólf"],
  13: ["þrettán"],
  14: ["fjórtán"],
  15: ["fimmtán"],
  16: ["sextán"],
  17: ["sautján"],
  18: ["átján"],
  19: ["nítján"],
  20: ["tuttugu"]
};
const ORD_TIL_TOLUGILDIS = new Map();
for (const [tala, ordmyndir] of Object.entries(TOLUORD_1_TIL_20)) {
  for (const ord of ordmyndir) ORD_TIL_TOLUGILDIS.set(ord, Number(tala));
}

function tolugildi1til20(svar) {
  if (/^([1-9]|1[0-9]|20)$/.test(svar)) return Number(svar);
  return ORD_TIL_TOLUGILDIS.get(svar) ?? null;
}

// Algeng viðskeyti ákveðins greinis í íslensku (t.d. "ljón" -> "ljónið",
// "vog" -> "vogin", "naut" -> "nautið") - nemendur sleppa oft greininum þó
// svarið sjálft sé rétt. Bara stök orð (ekki orðasambönd) til að lágmarka
// hættu á fölskum jákvæðum - sjá erSvarRett.
// Kenninöfn ("hvers son/dóttir var X" -> "[faðir í eignarfalli]" + "son"/
// "dóttir", t.d. "hámundar" -> "hámundarson") eru nákvæmlega sama mynstur og
// greinisviðskeyti hér - stofn + fast viðskeyti = annað orð - svo þau fá sama
// sanngildisfall.
const AKVEDINN_GREINIR_VIDSKEYTI = [
  "num",
  "unum",
  "anna",
  "nar",
  "nn",
  "inn",
  "ið",
  "in",
  "an",
  "na",
  "nu",
  "ina",
  "inu",
  "ana",
  "una",
  "son",
  "dóttir"
];
function samiStofnMedGreini(a, b) {
  if (a.includes(" ") || b.includes(" ") || a.length < 3) return false;
  if (AKVEDINN_GREINIR_VIDSKEYTI.some((vidskeyti) => a + vidskeyti === b)) return true;
  // Kvenkynsorð á -a fá -u í aukaföllum (kúba/kúbu, elba/elbu, belgía/belgíu).
  return a.length >= 4 && a.endsWith("a") && b === a.slice(0, -1) + "u";
}

// "14. febrúar" og "14 febrúar" eiga að teljast sama svarið - punkturinn sem
// táknar raðtölu (1., 2., 3. ...) í dagsetningum er oft sleppt þegar fólk
// vélritar hratt.
function fjarlaegjaRadtolupunkt(str) {
  return str.replace(/(\d)\.\s/g, "$1 ");
}

// Fjarlægir íslenska/erlenda áherslustafi (á,é,í,ó,ú,ý,ö -> a,e,i,o,u,y,o) svo
// "nikósía"/"nikosia" eða "katmandú"/"kathmandu" teljist sama svarið - fólk
// vélritar oft erlend sérnöfn án áherslumerkja, eða með öðrum ritham en er í
// svargögnunum.
function fjarlaegjaAherslumerki(str) {
  return str.normalize("NFD").replace(/[̀-ͯ]/g, "");
}

// Svar sem inniheldur rétta svarið ORÐRÉTT ásamt í mesta lagi tveimur aukaorðum
// ("hannibal barca" fyrir "hannibal", "14. nóvember 1963" fyrir "1963",
// "gabríel erkiengill" fyrir "gabríel") er rétt - nema nemandinn hafi gefið
// upp tvo kosti ("x eða y") eða neitað ("ekki x").
function innihaldiRettOrd(svar, r) {
  if (r.length < 4) return false;
  const sv = fjarlaegjaAherslumerki(svar).split(" ").filter(Boolean);
  const rv = fjarlaegjaAherslumerki(r).split(" ").filter(Boolean);
  if (rv.length === 0 || sv.length <= rv.length || sv.length > rv.length + 2) return false;
  if (sv.includes("eða") || sv.includes("eda") || sv.includes("ekki")) return false;
  for (let i = 0; i + rv.length <= sv.length; i++) {
    if (rv.every((ord, j) => sv[i + j] === ord)) return true;
  }
  return false;
}

// Svarið má vera í hvaða falli sem er, með eða án ákveðins greinis: orð teljast
// sama orðið ef þau eiga sameiginlegan stofn (>= 3 stafir) og það sem eftir
// stendur af hvoru þeirra er dæmigerð beygingar-/greinisending (eða ekkert).
// Hljóðvarp (a/ö, ó/æ) er jafnað út svo "bók"/"bækur" og "land"/"lönd" teljist
// sama orðið. Svör með tölustöfum verða áfram að vera nákvæm.
const BEYGINGARENDINGAR = new Set([
  "", "a", "i", "u", "s", "r", "n", "ar", "ir", "ur", "um", "ja", "ju", "jum", "na", "nn", "in", "ið",
  "inn", "ins", "inu", "ina", "num", "nu", "ni", "nna", "ana", "anna", "anum", "unum", "inum", "nir",
  "nar", "nnar", "una", "unni", "inni"
]);
function ordastofn(ord) {
  return fjarlaegjaAherslumerki(ord).replace(/[æo]/g, "a");
}
function sammaOrdIOdruFalli(a, b) {
  const x = ordastofn(a);
  const y = ordastofn(b);
  if (x === y) return true;
  let p = 0;
  while (p < x.length && p < y.length && x[p] === y[p]) p++;
  // Sameiginlegi forhlutinn getur náð inn í endinguna ("bakur"/"bakum"), svo
  // allar mögulegar skiptingar stofns og endingar eru reyndar.
  for (let i = p; i >= 3; i--) {
    if (BEYGINGARENDINGAR.has(x.slice(i)) && BEYGINGARENDINGAR.has(y.slice(i))) return true;
  }
  return false;
}
function samaSvarIOdruFalli(svar, r) {
  const sv = svar.split(" ").filter(Boolean);
  const rv = r.split(" ").filter(Boolean);
  if (sv.length === 0 || sv.length !== rv.length) return false;
  return sv.every((o, i) => (/\d/.test(o) || /\d/.test(rv[i]) ? o === rv[i] : sammaOrdIOdruFalli(o, rv[i])));
}

function erSvarRett(svar, rettSvor) {
  if (rettSvor.includes(svar)) return true;

  const svarTala = tolugildi1til20(svar);
  if (svarTala !== null && rettSvor.some((r) => tolugildi1til20(r) === svarTala)) return true;

  if (
    rettSvor.some(
      (r) =>
        samiStofnMedGreini(svar, r) ||
        samiStofnMedGreini(r, svar) ||
        samiStofnMedGreini(fjarlaegjaAherslumerki(svar), fjarlaegjaAherslumerki(r)) ||
        samiStofnMedGreini(fjarlaegjaAherslumerki(r), fjarlaegjaAherslumerki(svar))
    )
  )
    return true;

  if (rettSvor.some((r) => fjarlaegjaRadtolupunkt(svar) === fjarlaegjaRadtolupunkt(r))) return true;

  if (rettSvor.some((r) => fjarlaegjaAherslumerki(svar) === fjarlaegjaAherslumerki(r))) return true;

  if (rettSvor.some((r) => samaSvarIOdruFalli(svar, r))) return true;

  if (rettSvor.some((r) => innihaldiRettOrd(svar, r))) return true;

  return rettSvor.some((r) => {
    // Tölugildi eiga að vera nákvæm: sveigjanleikinn nær bara til bókstafanna.
    // "appóllo 11" má vera nálægt "apollo 11" en "20001" er aldrei "20000".
    if (svar.replace(/\D/g, "") !== r.replace(/\D/g, "")) return false;
    const svarFolded = fjarlaegjaAherslumerki(svar);
    const rFolded = fjarlaegjaAherslumerki(r);
    const thol = rFolded.length <= 4 ? 0 : rFolded.length <= 8 ? 1 : 2;
    if (thol === 0) return false;
    if (Math.abs(rFolded.length - svarFolded.length) > thol) return false;
    return ritstjornarfjarlaegd(svarFolded, rFolded) <= thol;
  });
}

// entries: [{ text, correctAnswers: string[], verkefniId? }]. Skrifar questions+answers
// í Firestore, hólfað niður í bútum af 480 aðgerðum (Firestore hámark er 500 í einum batch).
async function vistaSpurningar(entries, { active }) {
  let batch = writeBatch(db);
  let fjoldiIBatch = 0;

  for (const entry of entries) {
    const questionRef = doc(collection(db, "questions"));
    batch.set(questionRef, {
      text: entry.text,
      verkefniId: entry.verkefniId || "",
      active,
      createdAt: serverTimestamp(),
      ...(entry.image ? { image: entry.image } : {})
    });
    batch.set(doc(db, "answers", questionRef.id), { correctAnswers: entry.correctAnswers });
    fjoldiIBatch += 2;

    if (fjoldiIBatch >= 480) {
      await batch.commit();
      batch = writeBatch(db);
      fjoldiIBatch = 0;
    }
  }

  if (fjoldiIBatch > 0) await batch.commit();
}

nySpurningForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const gogn = new FormData(nySpurningForm);

  const text = gogn.get("text").trim();
  const rettSvar = samraema(gogn.get("rettSvar") || "");
  const onnurSvor = (gogn.get("onnurSvor") || "")
    .split(",")
    .map(samraema)
    .filter(Boolean);
  const verkefniId = gogn.get("verkefniValiö") || "";
  const image = (gogn.get("spurningMynd") || "").trim();

  if (!text || !rettSvar) {
    alert("Skráðu spurningatexta og rétt svar.");
    return;
  }

  await vistaSpurningar(
    [{ text, correctAnswers: [...new Set([rettSvar, ...onnurSvor])], verkefniId, image }],
    { active: true }
  );

  nySpurningForm.reset();
  hladaAllt();
});

nyttVerkefniForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const gogn = new FormData(nyttVerkefniForm);
  const titill = gogn.get("titill").trim();
  const efni = (gogn.get("efni") || "").trim();

  if (!titill || !efni) {
    alert("Skráðu titil og efni.");
    return;
  }

  const slides = efni
    .split(/\n\s*\n/)
    .map((blokk) => blokk.trim())
    .filter(Boolean)
    .map((blokk) => {
      const linur = blokk.split("\n").map((l) => l.trim()).filter(Boolean);
      return { title: linur[0], body: linur.slice(1).join(" ") };
    });

  if (slides.length === 0) {
    alert("Fann engar efnisgreinar í efninu.");
    return;
  }

  await writeBatch(db)
    .set(doc(collection(db, "verkefni")), {
      title: titill,
      slides,
      active: true,
      createdAt: serverTimestamp()
    })
    .commit();

  nyttVerkefniForm.reset();
  hladaAllt();
});

// --- Innflutningur úr .pptx/.docx beint í vafranum ---

function afkodaXmlStafi(str) {
  return str
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

async function pptxIBlokkir(arrayBuffer) {
  const zip = await JSZip.loadAsync(arrayBuffer);
  const slideSkrar = Object.keys(zip.files)
    .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
    .sort((a, b) => Number(a.match(/slide(\d+)\.xml/)[1]) - Number(b.match(/slide(\d+)\.xml/)[1]));

  const blokkir = [];
  for (const nafn of slideSkrar) {
    const xml = await zip.files[nafn].async("string");
    const malsgreinar = xml.match(/<a:p>.*?<\/a:p>/gs) || [];
    const linur = malsgreinar
      .map((mg) => {
        const textar = mg.match(/<a:t>(.*?)<\/a:t>/gs) || [];
        return textar.map((t) => afkodaXmlStafi(t.replace(/<\/?a:t>/g, ""))).join("");
      })
      .filter((l) => l.trim().length > 0);
    if (linur.length > 0) blokkir.push(linur);
  }
  return blokkir;
}

async function docxIBlokkir(arrayBuffer) {
  const { value: text } = await mammoth.extractRawText({ arrayBuffer });
  const linur = text.split("\n").map((l) => l.trim()).filter(Boolean);

  const blokkir = [];
  let nuverandi = null;
  for (const lina of linur) {
    const erNyBlokk = /^spurning\b/i.test(lina) || /^\d+[\.\)]\s+/.test(lina);
    if (erNyBlokk) {
      if (nuverandi) blokkir.push(nuverandi);
      nuverandi = [lina];
    } else if (nuverandi) {
      nuverandi.push(lina);
    }
  }
  if (nuverandi) blokkir.push(nuverandi);
  return blokkir.length > 0 ? blokkir : [linur];
}

// Sviga-innihald ("Kísill (Sílikon)") er annað samþykkt svar, ekki hluti af aðalsvarinu.
// Má líka skrifa fleiri afbrigði aðskilin með skástriki ("Svar: Reykjavík / Rvk").
function svorurUrTexta(hraSvar) {
  const svor = [];
  for (const biti of hraSvar.split("/")) {
    const svigaMatch = biti.trim().match(/^(.*?)\s*\(([^)]+)\)\s*$/);
    if (svigaMatch) {
      svor.push(svigaMatch[1], svigaMatch[2]);
    } else {
      svor.push(biti);
    }
  }
  return [...new Set(svor.map(samraema).filter(Boolean))];
}

// Sömu þumalputtareglur og scripts/build-questions.js - leitar að "Spurning:"/"Svar:"
// línum, eða "N. Spurning [TAB] SVAR: svar" á einni línu (Gettu Betur spurningabankar
// eru oft á því sniði). Þolir "SVRA:" innsláttarvillu og vantandi tvípunkt.
function greinaBlokk(linur) {
  const samaLinaSvar = (linur[0] || "").match(/^\s*\d+[.)]\s*(.+?)\t+SV(?:AR|RA)\s*:?\s*(.+)$/i);
  if (samaLinaSvar) {
    const correctAnswers = svorurUrTexta(samaLinaSvar[2]);
    return { text: samaLinaSvar[1].trim(), correctAnswers, needsReview: correctAnswers.length === 0 };
  }

  const spurningLina =
    linur.find((l) => /^spurning\b\s*[:\-]?\s*/i.test(l)) ||
    linur.find((l) => l.trim().endsWith("?")) ||
    linur[0] ||
    "";

  const text = spurningLina
    .replace(/^spurning\b\s*[:\-]?\s*/i, "")
    .replace(/^\d+[\.\)]\s*/, "")
    .trim();

  const svarLina = linur.find((l) => l !== spurningLina && /^\s*SV(?:AR|RA)\s*:?\s*/i.test(l));
  const svarTexti = svarLina ? svarLina.replace(/^\s*SV(?:AR|RA)\s*:?\s*/i, "").trim() : "";
  const correctAnswers = svarTexti ? svorurUrTexta(svarTexti) : [];

  return { text, correctAnswers, needsReview: !text || correctAnswers.length === 0 };
}

vinnaUrSkraBtn.addEventListener("click", async () => {
  const file = innflutningsSkra.files[0];
  if (!file) {
    innflutningsStada.textContent = "Veldu skrá fyrst.";
    return;
  }

  innflutningsStada.textContent = "Vinn úr skrá…";
  drafListi.innerHTML = "";
  vistaValdarBtn.hidden = true;
  sidustuBlokkir = [];
  sidastaSkra = file;

  try {
    const buffer = await file.arrayBuffer();
    const endirer = file.name.toLowerCase();
    let blokkir;
    if (endirer.endsWith(".pptx")) {
      blokkir = await pptxIBlokkir(buffer);
    } else if (endirer.endsWith(".docx")) {
      blokkir = await docxIBlokkir(buffer);
    } else {
      innflutningsStada.textContent = "Aðeins .pptx og .docx eru studd.";
      return;
    }

    sidustuBlokkir = blokkir;
    const draftir = blokkir.map(greinaBlokk);
    renderDraftRows(draftir);

    const faerReview = draftir.filter((d) => d.needsReview).length;
    innflutningsStada.textContent =
      `Fann ${draftir.length} glæru(r)/blokkir, ${draftir.length - faerReview} mögulegar ` +
      `spurningar greindust sjálfkrafa (${faerReview} þurfa yfirferð eða á að sleppa). ` +
      `Efni allra glæra verður vistað sem verkefni óháð vali hér fyrir neðan.`;
    vistaValdarBtn.hidden = draftir.length === 0;
    drafGatlistaHnappar.hidden = draftir.length === 0;
  } catch (villa) {
    console.error(villa);
    innflutningsStada.textContent = "Tókst ekki að vinna úr skránni: " + villa.message;
  }
});

function renderDraftRows(draftir, targetListi = drafListi) {
  targetListi.innerHTML = "";

  draftir.forEach((draft) => {
    const rad = document.createElement("div");
    rad.className = "draft-rad" + (draft.needsReview ? " tharf-yfirferd" : "");

    const gatlisti = document.createElement("input");
    gatlisti.type = "checkbox";
    gatlisti.checked = !draft.needsReview;

    const spurningInput = document.createElement("input");
    spurningInput.type = "text";
    spurningInput.value = draft.text;
    spurningInput.placeholder = "Spurning";

    const svarSvaedi = document.createElement("div");
    if (draft.needsReview) {
      const merki = document.createElement("span");
      merki.className = "draft-yfirferd-merki";
      merki.textContent = "Þarf yfirferð";
      svarSvaedi.appendChild(merki);
    }
    const svarInput = document.createElement("input");
    svarInput.type = "text";
    svarInput.value = draft.correctAnswers.join(" / ");
    svarInput.placeholder = "Rétt svar (má hafa fleiri afbrigði aðskilin með /)";
    svarSvaedi.appendChild(svarInput);

    if (draft.heimild) {
      const heimildP = document.createElement("p");
      heimildP.className = "heimild-tilvitnun";
      heimildP.textContent = `„${draft.heimild}“`;
      svarSvaedi.appendChild(heimildP);
    }

    const myndInput = document.createElement("input");
    myndInput.type = "text";
    myndInput.value = draft.image || "";
    myndInput.placeholder = "Mynd af Wikimedia Commons (slóð, valfrjálst - ekki AI-generað)";
    svarSvaedi.appendChild(myndInput);

    rad.appendChild(gatlisti);
    rad.appendChild(spurningInput);
    rad.appendChild(svarSvaedi);

    rad._faSpurningu = () => ({
      tokinMed: gatlisti.checked,
      text: spurningInput.value.trim(),
      correctAnswers: [...new Set(svarInput.value.split("/").map(samraema).filter(Boolean))],
      image: myndInput.value.trim()
    });

    targetListi.appendChild(rad);
  });
}

function slugja(nafn) {
  return nafn
    .toLowerCase()
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function skraIBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

// Hleður hráu skjalinu upp á GitHub (Contents API) svo hægt sé að birta það
// óbreytt með Office-skjalaskoðaranum. Skilar slóðinni innan repósins (pptxUrl).
async function hladaSkraAGithub(file) {
  const teikn = localStorage.getItem(GITHUB_TEIKN_LYKILL);
  if (!teikn) return null;

  const endingRegex = /\.(pptx|docx)$/i;
  const ending = (file.name.match(endingRegex) || [".pptx"])[0];
  const slod = `pptx/${Date.now()}-${slugja(file.name)}${ending}`;
  const innihald = await skraIBase64(file);

  const svar = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${slod}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${teikn}`,
      Accept: "application/vnd.github+json"
    },
    body: JSON.stringify({
      message: `Bæta við ${file.name} fyrir verkefni`,
      content: innihald,
      branch: "main"
    })
  });

  if (!svar.ok) {
    const villuGogn = await svar.json().catch(() => ({}));
    throw new Error(villuGogn.message || `GitHub svaraði ${svar.status}`);
  }

  return slod;
}

veljaAllarBtn.addEventListener("click", () => {
  drafListi.querySelectorAll('.draft-rad input[type="checkbox"]').forEach((c) => (c.checked = true));
});

afveljaAllarBtn.addEventListener("click", () => {
  drafListi.querySelectorAll('.draft-rad input[type="checkbox"]').forEach((c) => (c.checked = false));
});

vistaValdarBtn.addEventListener("click", async () => {
  const radir = [...drafListi.querySelectorAll(".draft-rad")].map((r) => r._faSpurningu());
  const valdar = radir.filter((r) => r.tokinMed && r.text && r.correctAnswers.length > 0);

  if (valdar.length === 0) {
    alert("Engar gildar spurningar valdar (þarf spurningatexta og minnst eitt rétt svar).");
    return;
  }

  vistaValdarBtn.disabled = true;
  try {
    const verkefnaTitill = verkefnaTitillInnsl.value.trim();
    let verkefniId = "";

    if (verkefnaTitill) {
      let pptxUrl = null;
      if (sidastaSkra && localStorage.getItem(GITHUB_TEIKN_LYKILL)) {
        innflutningsStada.textContent = "Hleð upprunalega skjalinu upp á GitHub…";
        try {
          pptxUrl = await hladaSkraAGithub(sidastaSkra);
        } catch (villa) {
          console.error(villa);
          alert(
            "Tókst ekki að hlaða skjalinu upp á GitHub (athugaðu að teiknið hafi skrifheimild): " +
              villa.message +
              "\n\nHeld áfram og vista verkefnið með endursömdum texta í staðinn."
          );
        }
      }

      const verkefniRef = doc(collection(db, "verkefni"));
      const slides = sidustuBlokkir.map((linur) => ({
        title: linur[0],
        body: linur.slice(1).join(" ")
      }));
      await writeBatch(db)
        .set(verkefniRef, {
          title: verkefnaTitill,
          slides,
          ...(pptxUrl ? { pptxUrl } : {}),
          active: false,
          createdAt: serverTimestamp()
        })
        .commit();
      verkefniId = verkefniRef.id;
    }

    await vistaSpurningar(
      valdar.map((v) => ({ ...v, verkefniId })),
      { active: false }
    );

    innflutningsStada.textContent = verkefniId
      ? `Vistaði verkefnið "${verkefnaTitill}" með ${valdar.length} spurningum (óvirkt - kveiktu á því hér fyrir ofan).`
      : `Vistaði ${valdar.length} spurningar (óvirkar - kveiktu á þeim hér fyrir ofan).`;
    drafListi.innerHTML = "";
    vistaValdarBtn.hidden = true;
    drafGatlistaHnappar.hidden = true;
    innflutningsSkra.value = "";
    verkefnaTitillInnsl.value = "";
    sidustuBlokkir = [];
    sidastaSkra = null;
    hladaAllt();
  } finally {
    vistaValdarBtn.disabled = false;
  }
});

// --- Spurningagerð með gervigreind (Claude API) ---

function skerdaTexta(texti, hamark) {
  return texti.length > hamark ? texti.slice(0, hamark) + "…" : texti;
}

async function kallaAClaude(prompt) {
  const teikn = localStorage.getItem(ANTHROPIC_TEIKN_LYKILL);
  const svar = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": teikn,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true"
    },
    body: JSON.stringify({
      model: ANTHROPIC_MODEL,
      max_tokens: 8192,
      messages: [{ role: "user", content: prompt }]
    })
  });

  if (!svar.ok) {
    const villuGogn = await svar.json().catch(() => ({}));
    throw new Error(villuGogn.error?.message || `Anthropic svaraði ${svar.status}`);
  }

  const gogn = await svar.json();
  return gogn.content?.[0]?.text || "";
}

function draguJsonUt(texti) {
  const hreinsad = texti.trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "");
  const upphaf = hreinsad.indexOf("[");
  const endir = hreinsad.lastIndexOf("]");
  if (upphaf === -1 || endir === -1) throw new Error("Fann ekki JSON fylki í svarinu.");
  return JSON.parse(hreinsad.slice(upphaf, endir + 1));
}

generaSpurningarBtn.addEventListener("click", async () => {
  const verkefniId = aiVerkefniValiö.value;
  const fjoldi = Math.max(1, Math.min(100, Number(aiFjoldiInnsl.value) || 50));

  if (!verkefniId) {
    generaStada.textContent = "Veldu verkefni fyrst.";
    return;
  }
  if (!localStorage.getItem(ANTHROPIC_TEIKN_LYKILL)) {
    generaStada.textContent = "Settu inn Anthropic API-lykil í Stillingum hér fyrir ofan fyrst.";
    return;
  }

  generaSpurningarBtn.disabled = true;
  generaStada.textContent = "Sæki efni verkefnis…";
  aiDrafListi.innerHTML = "";
  aiGatlistaHnappar.hidden = true;
  aiVistaValdarBtn.hidden = true;

  try {
    const verkefniSnap = await getDoc(doc(db, "verkefni", verkefniId));
    if (!verkefniSnap.exists()) throw new Error("Verkefnið fannst ekki.");

    const slides = verkefniSnap.data().slides || [];
    if (slides.length === 0) throw new Error("Verkefnið hefur engar glærur/efni til að vinna úr.");

    const efnistexti = skerdaTexta(
      slides.map((s) => `${s.title}\n${s.body}`).join("\n\n"),
      60000
    );

    const prompt =
      `Hér er efni úr glærusafni á íslensku:\n\n${efnistexti}\n\n` +
      `Búðu til ${fjoldi} spurninga-og-svara pör á íslensku, í anda "Gettu Betur" ` +
      `spurningakeppni: stutt, afmörkuð svör (nöfn, ártöl, staðir, tölur - ekki heilar ` +
      `setningar), ein skýr rétt spurning per glæru/staðreynd, byggð eingöngu á efninu ` +
      `hér að ofan. Ekki endurtaka sömu spurningu tvisvar. Fyrir hverja spurningu skaltu ` +
      `líka skila beinni tilvitnun (orðrétt, óstytt) í þann hluta frumtextans hér að ofan ` +
      `sem svarið er byggt á, svo yfirferðaraðili geti sannreynt svarið á augabragði.\n\n` +
      `Skilaðu EINGÖNGU gildu JSON fylki, nákvæmlega á þessu formi, ekkert annað ` +
      `(enga skýringartexta, engar markdown-girðingar):\n` +
      `[{"text": "Spurningatexti?", "correctAnswers": ["Rétt svar"], "heimild": "bein tilvitnun í frumtextann"}, ...]`;

    generaStada.textContent = "Claude er að semja spurningar (getur tekið smástund)…";
    const svarTexti = await kallaAClaude(prompt);
    const hraSpurningar = draguJsonUt(svarTexti);

    const draftir = hraSpurningar
      .map((s) => ({
        text: (s.text || "").trim(),
        correctAnswers: [...new Set((s.correctAnswers || []).map(samraema).filter(Boolean))],
        heimild: (s.heimild || "").trim()
      }))
      .filter((s) => s.text)
      .map((s) => ({ ...s, needsReview: s.correctAnswers.length === 0 }));

    if (draftir.length === 0) throw new Error("Claude skilaði engum nothæfum spurningum.");

    renderDraftRows(draftir, aiDrafListi);
    aiGatlistaHnappar.hidden = false;
    aiVistaValdarBtn.hidden = false;
    generaStada.textContent = `Fékk ${draftir.length} spurningar frá Claude. Farðu yfir og veldu hverjar á að vista.`;
  } catch (villa) {
    console.error(villa);
    generaStada.textContent = "Tókst ekki að generera spurningar: " + villa.message;
  } finally {
    generaSpurningarBtn.disabled = false;
  }
});

aiVeljaAllarBtn.addEventListener("click", () => {
  aiDrafListi.querySelectorAll('input[type="checkbox"]').forEach((c) => (c.checked = true));
});

aiAfveljaAllarBtn.addEventListener("click", () => {
  aiDrafListi.querySelectorAll('input[type="checkbox"]').forEach((c) => (c.checked = false));
});

aiVistaValdarBtn.addEventListener("click", async () => {
  const verkefniId = aiVerkefniValiö.value;
  const radir = [...aiDrafListi.querySelectorAll(".draft-rad")].map((r) => r._faSpurningu());
  const valdar = radir.filter((r) => r.tokinMed && r.text && r.correctAnswers.length > 0);

  if (valdar.length === 0) {
    alert("Engar gildar spurningar valdar (þarf spurningatexta og minnst eitt rétt svar).");
    return;
  }

  aiVistaValdarBtn.disabled = true;
  try {
    await vistaSpurningar(
      valdar.map((v) => ({ ...v, verkefniId })),
      { active: false }
    );
    generaStada.textContent = `Vistaði ${valdar.length} spurningar (óvirkar - kveiktu á þeim í spurningatöflunni).`;
    aiDrafListi.innerHTML = "";
    aiGatlistaHnappar.hidden = true;
    aiVistaValdarBtn.hidden = true;
    hladaAllt();
  } finally {
    aiVistaValdarBtn.disabled = false;
  }
});


// --- Sem nemandi: nemendasíðan (leikur.html?sem=<uid>) í ramma, eins og hver nemandi sér hana ---
// js/quiz.js sér um leshaminn: gögn og uid nemandans, engin skrif. "Nýr nemandi" = ?forskodun=1 (admin sjálfur,
// án stjórnborðs-snertiflata). Valinn nemandi og skjástærð eru munuð í localStorage.
const snRammi = document.getElementById("snRammi");
const snRammiVefja = document.getElementById("snRammiVefja");
const snNyrFlipi = document.getElementById("snNyrFlipi");
const snValmynd = document.getElementById("semNemandiValmynd");
let snNemendur = [];
// Aðgangar sem eru ekki nemendur (prufuaðgangur Þorsteins)
const SN_EKKI_NEMENDUR = ["dQIDb0KRNWUx0oIB4e2kgJUk7nd2"];
const snLesa = (k, sj) => {
  try {
    return localStorage.getItem(k) ?? sj;
  } catch (villa) {
    return sj;
  }
};
const snVista = (k, v) => {
  try {
    localStorage.setItem(k, v);
  } catch (villa) {}
};
let snValinn = snLesa("gb_sn_valinn", "");
let snTaeki = snLesa("gb_sn_taeki", "tolva");
const snSlod = (uid) => (uid ? `leikur.html?sem=${encodeURIComponent(uid)}` : "leikur.html?forskodun=1");
const snSidaOpin = () => document.getElementById("sida-semnemandi").classList.contains("virk");
function snTeikna() {
  const val = [["", "Nýr nemandi"], ...snNemendur.map((n) => [n.id, n.nafn])];
  if (!val.some(([u]) => u === snValinn)) snValinn = snNemendur[0]?.id || "";
  const holf = document.getElementById("snVal");
  holf.innerHTML = "";
  snValmynd.innerHTML = "";
  val.forEach(([uid, nafn]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.sem = uid;
    b.textContent = nafn;
    b.classList.toggle("virkur", uid === snValinn);
    holf.appendChild(b);
    const u = b.cloneNode(true);
    u.className = "stjorn-undir" + (uid === snValinn ? " valinn" : "");
    snValmynd.appendChild(u);
  });
  document.querySelectorAll("#snTaeki button").forEach((b) => b.classList.toggle("virkur", b.dataset.taeki === snTaeki));
  snRammiVefja.classList.toggle("simi", snTaeki === "simi");
  snValmynd.hidden = !snSidaOpin();
}
function snOpna(uid) {
  snValinn = uid;
  snVista("gb_sn_valinn", uid);
  snRammi.src = snSlod(uid);
  snNyrFlipi.href = snSlod(uid);
  snTeikna();
}
async function snHlada() {
  const u = await lesaSafn("users");
  snNemendur = u.docs
    .filter((d) => d.data().role !== "admin" && !d.data().sameinadVid && !SN_EKKI_NEMENDUR.includes(d.id))
    .map((d) => ({ id: d.id, nafn: (d.data().nafn || d.data().email || "?").trim().split(/\s+/)[0] }))
    .sort((a, b) => a.nafn.localeCompare(b.nafn, "is"));
  snTeikna();
  snAthugaOpnun();
}
// Ramminn hleðst fyrst þegar síðan er opnuð (ekki í hvert sinn sem stjórnborðið opnast)
function snAthugaOpnun() {
  snValmynd.hidden = !snSidaOpin();
  if (snSidaOpin() && !snRammi.getAttribute("src") && snNemendur.length) snOpna(snValinn || snNemendur[0].id);
}
function snVelja(e) {
  const b = e.target.closest("button[data-sem]");
  if (!b) return;
  // Úr valmyndinni: opna síðuna (lokar líka valmyndinni á síma)
  if (e.currentTarget === snValmynd) document.querySelector('#stjornNav button[data-malsvaedi="semnemandi"]').click();
  snOpna(b.dataset.sem);
}
snValmynd.addEventListener("click", snVelja);
document.getElementById("snVal").addEventListener("click", snVelja);
document.getElementById("snTaeki").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-taeki]");
  if (!b) return;
  snTaeki = b.dataset.taeki;
  snVista("gb_sn_taeki", snTaeki);
  snTeikna();
});
document.getElementById("snEndurhlada").addEventListener("click", () => snOpna(snValinn));
document.getElementById("stjornNav").addEventListener("click", () => setTimeout(snAthugaOpnun, 0));
vaktaInnskraningu({ requireAuth: true, requireAdmin: true }, () => snHlada().catch((villa) => console.error(villa)));

// Á síma opnast valmyndin með þriggja lína takka í hausnum
(() => {
  const hlid = document.querySelector(".stjorn-grind > .stjorn-hlid");
  const takki = document.getElementById("stjornValmyndTakki");
  const opna = (opin) => {
    hlid.classList.toggle("opin", opin);
    takki.classList.toggle("opin", opin);
    takki.setAttribute("aria-expanded", String(opin));
    takki.setAttribute("aria-label", opin ? "Loka valmynd" : "Opna valmynd");
    document.body.classList.toggle("stjorn-valmynd-opin", opin);
  };
  takki.addEventListener("click", () => opna(!hlid.classList.contains("opin")));
  document.getElementById("stjornNav").addEventListener("click", (e) => {
    if (e.target.closest("button[data-malsvaedi]")) opna(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") opna(false);
  });
  window.matchMedia("(min-width: 901px)").addEventListener("change", () => opna(false));
})();

// --- Áhugavert efni: hlekkir sem nemendur sjá (nýja útlitið, sjá leikur.html) ---
const ahugavertForm = document.getElementById("ahugavertForm");
const ahugavertTafla = document.getElementById("ahugavertTafla").querySelector("tbody");
const ahugavertStada = document.getElementById("ahugavertStada");
let ahugavertHladid = false;

async function hladaAhugavert() {
  const [snap, notendurSnap] = await Promise.all([getDocs(collection(db, "ahugavert")), getDocs(collection(db, "users"))]);
  ahugavertHladid = true;
  // Hverjir hafa ýtt á "Tek þetta" á hverjum hlekk (users/{uid}.ahugavertTek).
  const tekidAf = new Map();
  // Smellir á hlekki (users/{uid}.ahugavertSmellir): id -> [{ nafn, fjoldi }]
  const smellir = new Map();
  notendurSnap.forEach((u) => {
    Object.entries(u.data().ahugavertSmellir || {}).forEach(([lykill, fjoldi]) => {
      const id = lykill.replace(/_apple$/, "");
      if (!smellir.has(id)) smellir.set(id, []);
      smellir.get(id).push({ nafn: (u.data().nafn || u.id) + (lykill.endsWith("_apple") ? " (Apple)" : ""), fjoldi });
    });
    Object.keys(u.data().ahugavertTek || {}).forEach((id) => {
      if (!tekidAf.has(id)) tekidAf.set(id, []);
      tekidAf.get(id).push(u.data().nafn || u.id);
    });
  });
  const faerslur = snap.docs.sort((a, b) => (a.data().createdAt?.toMillis?.() ?? 0) - (b.data().createdAt?.toMillis?.() ?? 0));
  const flokkar = [...new Set(faerslur.map((d) => d.data().flokkur).filter(Boolean))];
  document.getElementById("ahugavertFlokkar").innerHTML = flokkar.map((f) => `<option value="${f.replace(/"/g, "&quot;")}">`).join("");
  ahugavertTafla.innerHTML = "";
  if (faerslur.length === 0) {
    ahugavertTafla.innerHTML = `<tr><td colspan="6">Engir hlekkir ennþá.</td></tr>`;
    return;
  }
  faerslur.forEach((d) => {
    const gogn = d.data();
    const tr = document.createElement("tr");
    const titillTd = document.createElement("td");
    titillTd.textContent = `${gogn.takn ? gogn.takn + " " : ""}${gogn.titill}`;
    const birtist = gogn.birtistFra?.toMillis?.();
    if (birtist && birtist > Date.now()) {
      const t = new Date(birtist);
      titillTd.textContent += ` (birtist ${t.getDate()}.${t.getMonth() + 1}. kl. ${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")})`;
    }
    const flokkurTd = document.createElement("td");
    flokkurTd.textContent = gogn.flokkur || "Annað";
    const slodTd = document.createElement("td");
    const tengill = document.createElement("a");
    tengill.href = gogn.slod;
    tengill.target = "_blank";
    tengill.rel = "noopener";
    tengill.textContent = gogn.slod;
    slodTd.appendChild(tengill);
    const tekidTd = document.createElement("td");
    tekidTd.textContent = (tekidAf.get(d.id) || []).join(", ") || "-";
    const smellirTd = document.createElement("td");
    const smellirHer = smellir.get(d.id) || [];
    const smellirSamtals = smellirHer.reduce((s, x) => s + x.fjoldi, 0);
    smellirTd.textContent = smellirSamtals ? `${smellirSamtals} (${smellirHer.map((x) => `${x.nafn} ${x.fjoldi}`).join(", ")})` : "-";
    const adgerdTd = document.createElement("td");
    const eydaBtn = document.createElement("button");
    eydaBtn.type = "button";
    eydaBtn.className = "smabtn";
    eydaBtn.textContent = "Eyða";
    eydaBtn.addEventListener("click", async () => {
      if (!confirm(`Eyða hlekknum "${gogn.titill}"?`)) return;
      await deleteDoc(d.ref);
      hladaAhugavert();
    });
    adgerdTd.appendChild(eydaBtn);
    tr.append(titillTd, flokkurTd, slodTd, tekidTd, smellirTd, adgerdTd);
    ahugavertTafla.appendChild(tr);
  });
}

ahugavertForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const slod = document.getElementById("ahugavertSlod").value.trim();
  if (!/^https?:\/\//i.test(slod)) {
    ahugavertStada.textContent = "Slóðin þarf að byrja á http:// eða https://";
    return;
  }
  try {
    await addDoc(collection(db, "ahugavert"), {
      titill: document.getElementById("ahugavertTitill").value.trim(),
      slod,
      lysing: document.getElementById("ahugavertLysing").value.trim(),
      flokkur: document.getElementById("ahugavertFlokkur").value.trim() || "Annað",
      takn: document.getElementById("ahugavertTakn").value.trim(),
      slodApple: document.getElementById("ahugavertApple").value.trim(),
      createdAt: serverTimestamp()
    });
    ahugavertStada.textContent = "Hlekk bætt við.";
    ahugavertForm.reset();
    hladaAhugavert();
  } catch (villa) {
    console.error(villa);
    ahugavertStada.textContent = "Tókst ekki að vista: " + villa.message;
  }
});

// Hlaðið þegar flipinn er opnaður (ekki í sjálfvirku endurhleðslunni).
function athugaAhugavertOpnun() {
  if (!ahugavertHladid && document.getElementById("sida-ahugavert").classList.contains("virk")) hladaAhugavert();
}
document.getElementById("stjornNav").addEventListener("click", () => setTimeout(athugaAhugavertOpnun, 0));
vaktaInnskraningu({ requireAuth: true, requireAdmin: true }, () => athugaAhugavertOpnun());

// --- Spurningalisti (flipinn "Þorgerður Katrín"): aðeins admin sér (minnisblod/{id}: { titill, spurningar: [{ texti, glosur }] }) ---
// Hver breyting vistast sjálfkrafa (þegar farið er úr reit, eða strax við að bæta við / eyða / færa).
const spListiListi = document.getElementById("spListiListi");
const spListiStada = document.getElementById("spListiStada");
let spListiHladid = false;
const SPLISTI_ID = "thorgerdur-katrin";

async function hladaSpurningalistum() {
  spListiHladid = true;
  // Í bili aðeins einn listi (flipinn heitir "Þorgerður Katrín"); safnið styður fleiri lista síðar.
  const snap = await getDoc(doc(db, "minnisblod", SPLISTI_ID));
  spListiListi.innerHTML = "";
  spListiListi.appendChild(byggjaSpurningalista(SPLISTI_ID, snap.exists() ? snap.data() : {}));
}

function byggjaSpurningalista(id, gogn) {
  const ref = doc(db, "minnisblod", id);
  const spurningar = (gogn.spurningar || []).map((s) => ({ texti: s.texti || "", glosur: s.glosur || "" }));
  const kort = document.createElement("section");
  kort.className = "splisti";

  async function vista(breyting) {
    try {
      await setDoc(ref, { ...breyting, uppfaert: serverTimestamp() }, { merge: true });
      spListiStada.textContent = "";
    } catch (villa) {
      console.error(villa);
      spListiStada.textContent = "Tókst ekki að vista: " + villa.message;
    }
  }
  const vistaSpurningar = () => vista({ spurningar: spurningar.map((s) => ({ texti: s.texti, glosur: s.glosur })) });

  const listi = document.createElement("ol");
  listi.className = "splisti-listi";

  const reitur = (gildi, flokkur, merki, vidSkrif) => {
    const t = document.createElement("textarea");
    t.className = flokkur;
    t.rows = 1;
    t.value = gildi;
    t.placeholder = merki;
    const haed = () => {
      t.style.height = "auto";
      t.style.height = t.scrollHeight + 2 + "px";
    };
    t.addEventListener("input", () => {
      vidSkrif(t.value);
      haed();
    });
    t.addEventListener("change", vistaSpurningar);
    requestAnimationFrame(haed);
    return t;
  };
  const takki = (texti, titillTexti, aSmell) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "smabtn";
    b.textContent = texti;
    b.title = titillTexti;
    b.setAttribute("aria-label", titillTexti);
    b.addEventListener("click", aSmell);
    return b;
  };

  function teikna() {
    listi.innerHTML = "";
    spurningar.forEach((s, i) => {
      const li = document.createElement("li");
      li.className = "splisti-spurning";
      const efni = document.createElement("div");
      efni.className = "splisti-efni";
      efni.append(reitur(s.texti, "splisti-texti", "", (v) => (s.texti = v)));
      const adgerdir = document.createElement("div");
      adgerdir.className = "splisti-adgerdir";
      const faera = (skref) => {
        const j = i + skref;
        if (j < 0 || j >= spurningar.length) return;
        [spurningar[i], spurningar[j]] = [spurningar[j], spurningar[i]];
        teikna();
        vistaSpurningar();
      };
      adgerdir.append(
        takki("↑", "Færa upp", () => faera(-1)),
        takki("↓", "Færa niður", () => faera(1)),
        takki("✕", "Eyða spurningu", () => {
          if (s.texti.trim() && !confirm(`Eyða spurningunni „${s.texti.slice(0, 60)}“?`)) return;
          spurningar.splice(i, 1);
          teikna();
          vistaSpurningar();
        })
      );
      const nr = document.createElement("span");
      nr.className = "splisti-nr";
      nr.textContent = `${i + 1}.`;
      li.append(nr, efni, adgerdir);
      listi.appendChild(li);
    });
  }
  teikna();

  const baeta = document.createElement("button");
  baeta.type = "button";
  baeta.className = "aðal-hnappur splisti-baeta";
  baeta.textContent = "+ Bæta við spurningu";
  baeta.addEventListener("click", () => {
    spurningar.push({ texti: "", glosur: "" });
    teikna();
    vistaSpurningar();
    listi.lastElementChild?.querySelector("textarea")?.focus();
  });

  kort.append(listi, baeta);
  return kort;
}

function athugaSpurningalistaOpnun() {
  if (!spListiHladid && document.getElementById("sida-keppni").classList.contains("virk")) hladaSpurningalistum();
}
document.getElementById("stjornNav").addEventListener("click", () => setTimeout(athugaSpurningalistaOpnun, 0));
vaktaInnskraningu({ requireAuth: true, requireAdmin: true }, () => athugaSpurningalistaOpnun());

// --- Keppni: hraðaspurningar keppninnar (t.d. FG keppni, sjá scripts/fg-keppni.js) - merkt hvort hvert lið
// náði hverri spurningu, og yfirferð. keppnir/{id}: { titill, lid: [{ nafn }], hradi: [{ texti, svar, tillaga, merkt: { "<liðsnr>": true|false } }] }
const keppniVal = document.getElementById("keppniVal");
const keppniStada = document.getElementById("keppniStada");
const keppniLidNofn = document.getElementById("keppniLidNofn");
const keppniYfirlit = document.getElementById("keppniYfirlit");
const keppniSpurningar = document.getElementById("keppniSpurningar");
const keppniYfirferd = document.getElementById("keppniYfirferd");
let keppnir = [];
let virkKeppni = null;
let keppniHladid = false;
let keppniVistunTimi = null;

async function hladaKeppnum() {
  keppniHladid = true;
  const snap = await getDocs(collection(db, "keppnir"));
  keppnir = snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((k) => Array.isArray(k.hradi))
    .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
  keppniVal.innerHTML = "";
  keppnir.forEach((k) => {
    const o = document.createElement("option");
    o.value = k.id;
    o.textContent = k.titill;
    keppniVal.appendChild(o);
  });
  document.getElementById("keppniValRod").hidden = keppnir.length < 2;
  virkKeppni = keppnir[0] || null;
  if (virkKeppni) keppniVal.value = virkKeppni.id;
  keppniStada.textContent = virkKeppni ? "" : "Engin keppni skráð ennþá.";
  teiknaKeppni();
}

function vistaKeppni() {
  if (!virkKeppni) return;
  const k = virkKeppni;
  clearTimeout(keppniVistunTimi);
  keppniVistunTimi = setTimeout(async () => {
    try {
      await updateDoc(doc(db, "keppnir", k.id), { lid: k.lid, hradi: k.hradi, ...(k.adrar ? { adrar: k.adrar } : {}), hradiSidasta: k.hradiSidasta || {}, uppfaert: serverTimestamp() });
    } catch (villa) {
      console.error(villa);
      keppniStada.textContent = "Tókst ekki að vista: " + villa.message;
    }
  }, 500);
}

const KEPPNI_HLUTAR = [
  { lykill: "hradi", titill: "Hraðaspurningar", stutt: "Hraði", stig: 1 },
  { lykill: "adrar", titill: "Bjölluspurningar", stutt: "Bjalla", stig: 2 }
];
const keppniHlutar = () => KEPPNI_HLUTAR.filter((h) => Array.isArray(virkKeppni?.[h.lykill]) && virkKeppni[h.lykill].length);
// Hraðaspurningar: síðasta spurning sem hvert lið komst að (hradiSidasta[liðsnr] = vísir) - spurningar þar á eftir
// teljast ekki með hjá því liði.
const hradiSidasta = (j) => {
  const v = (virkKeppni?.hradiSidasta || {})[j];
  return Number.isInteger(v) ? v : null;
};
const iSvidi = (lykill, j, i) => !(lykill === "hradi" && hradiSidasta(j) !== null && i > hradiSidasta(j));
const lidStada = (j, lykill) => {
  const hl = lykill ? KEPPNI_HLUTAR.filter((h) => h.lykill === lykill) : keppniHlutar();
  let rett = 0;
  let rangt = 0;
  let fjoldi = 0;
  hl.forEach((h) => (virkKeppni[h.lykill] || []).forEach((s, i) => {
    if (!iSvidi(h.lykill, j, i)) return;
    fjoldi++;
    const m = (s.merkt || {})[j];
    if (m === true) rett++;
    else if (m === false) rangt++;
  }));
  return { rett, rangt, omerkt: fjoldi - rett - rangt, fjoldi };
};

// Bjölluspurningar: ▶ ræsir klukku þegar lestur hefst; 🔔 (eða lykill 1/2 á meðan klukkan gengur) skráir hvenær
// lið hringdi. Smellt á orð í textanum skráir hvar í lestrinum það var. adrar[i].bjalla = [{ lid, sek, ord }].
let keppniBjalla = null; // { i, t0 }
let keppniBjolluKlukka = null;
const sekTexti = (sek) => (sek == null ? "" : `${sek.toFixed(1).replace(".", ",")} s`);
function raesaBjollu(i) {
  clearInterval(keppniBjolluKlukka);
  if (keppniBjalla?.i === i) {
    keppniBjalla = null;
  } else {
    keppniBjalla = { i, t0: performance.now() };
    keppniBjolluKlukka = setInterval(() => {
      const el = document.getElementById(`keppniKlukka${keppniBjalla?.i}`);
      if (el && keppniBjalla) el.textContent = sekTexti((performance.now() - keppniBjalla.t0) / 1000);
    }, 100);
  }
  teiknaKeppni();
}
let keppniOrdVal = null; // { i, ord } - orð sem smellt var á; næst er valið hvort liðið hringdi
let keppniDregid = false; // músin dregin yfir texta (áherslur) - þá opnast ekki valið við smell
// Áherslur (lykilatriði) í bjöllu-/vísbendingaspurningum: adrar[i].aherslur = [orðanúmer]
function skiptaAherslum(i, ordin) {
  const s = virkKeppni?.adrar?.[i];
  if (!s || !ordin.length) return;
  const til = new Set(s.aherslur || []);
  const allarMerktar = ordin.every((n) => til.has(n));
  ordin.forEach((n) => (allarMerktar ? til.delete(n) : til.add(n)));
  s.aherslur = [...til].sort((a, b) => a - b);
  keppniOrdVal = null;
  teiknaKeppni();
  vistaKeppni();
}
function hringja(i, lid, ord) {
  const s = virkKeppni?.adrar?.[i];
  if (!s) return;
  const sek = keppniBjalla?.i === i ? Math.round((performance.now() - keppniBjalla.t0) / 100) / 10 : null;
  keppniOrdVal = null;
  s.bjalla = [...(s.bjalla || []), { lid, sek, ...(ord !== undefined ? { ord } : {}) }];
  teiknaKeppni();
  vistaKeppni();
}
function teiknaBjolluSpurningu(s, i) {
  const k = virkKeppni;
  s.merkt = s.merkt || {};
  const bjalla = s.bjalla || [];
  const rad = document.createElement("div");
  rad.className = "keppni-bjalla" + (keppniBjalla?.i === i ? " lesin" : "");

  if (s.hljod?.youtube) {
    const hl = document.createElement("div");
    hl.className = "keppni-hljod";
    const ifr = document.createElement("iframe");
    ifr.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(s.hljod.youtube)}?start=${Math.max(0, Math.round(s.hljod.byrja || 0))}&rel=0`;
    ifr.title = s.hljod.titill || "Hljóðdæmi";
    ifr.allow = "autoplay; encrypted-media; picture-in-picture";
    ifr.allowFullscreen = true;
    ifr.loading = "lazy";
    const lysing = document.createElement("div");
    lysing.className = "keppni-hljod-lysing";
    lysing.textContent = `🎵 ${s.hljod.titill || "Hljóðdæmi"} · byrjar á ${Math.floor((s.hljod.byrja || 0) / 60)}:${String(Math.round(s.hljod.byrja || 0) % 60).padStart(2, "0")} `;
    const breytaT = document.createElement("button");
    breytaT.type = "button";
    breytaT.className = "keppni-breyta";
    breytaT.textContent = "✎";
    breytaT.title = "Hvar á lagið að byrja (t.d. 1:05)";
    breytaT.addEventListener("click", () => {
      const svar = prompt("Hvar á lagið að byrja? (mín:sek, t.d. 1:05)", `${Math.floor((s.hljod.byrja || 0) / 60)}:${String(Math.round(s.hljod.byrja || 0) % 60).padStart(2, "0")}`);
      if (svar === null) return;
      const m = /^(\d+)(?::(\d{1,2}))?$/.exec(svar.trim());
      if (!m) return;
      s.hljod.byrja = m[2] !== undefined ? Number(m[1]) * 60 + Number(m[2]) : Number(m[1]);
      teiknaKeppni();
      vistaKeppni();
    });
    lysing.appendChild(breytaT);
    hl.append(ifr, lysing);
    rad.appendChild(hl);
  }

  // Textinn: orðin eru smellanleg - smellur skráir hvar í lestrinum síðasta hringing var
  const texti = document.createElement("div");
  texti.className = "keppni-bjalla-texti";
  const aherslur = new Set(s.aherslur || []);
  texti.addEventListener("mouseup", () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) return;
    const ordin = [...texti.querySelectorAll(".keppni-ord")].filter((el) => sel.containsNode(el, true)).map((el) => Number(el.dataset.n));
    sel.removeAllRanges();
    if (!ordin.length) return;
    keppniDregid = true;
    setTimeout(() => (keppniDregid = false), 0);
    skiptaAherslum(i, ordin);
  });
  const nr = document.createElement("strong");
  nr.textContent = `${i + 1}. `;
  texti.appendChild(nr);
  const biður = bjalla.length && bjalla[bjalla.length - 1].ord === undefined;
  let ordNr = 0;
  s.texti.split(/(\s+)/).forEach((bútur) => {
    if (!bútur) return;
    if (/^\s+$/.test(bútur)) {
      texti.appendChild(document.createTextNode(bútur));
      return;
    }
    const n = ordNr++;
    bjalla.forEach((b) => {
      if (b.ord !== n) return;
      const mk = document.createElement("span");
      mk.className = `keppni-bjollumerki lid${b.lid}`;
      mk.textContent = `🔔${k.lid[b.lid]?.nafn || "?"}`;
      texti.appendChild(mk);
    });
    const ord = document.createElement("span");
    ord.className = "keppni-ord" + (aherslur.has(n) ? " ahersla" : "");
    ord.dataset.n = n;
    ord.textContent = bútur;
    ord.addEventListener("click", () => {
      if (keppniDregid) return;
      // Smellt á orð: svo er valið hvort liðið hringdi (takki við orðið, eða 1/2, Esc hættir við)
      keppniOrdVal = keppniOrdVal?.i === i && keppniOrdVal.ord === n ? null : { i, ord: n };
      teiknaKeppni();
    });
    if (keppniOrdVal?.i === i && keppniOrdVal.ord === n) ord.classList.add("valid");
    texti.appendChild(ord);
    if (keppniOrdVal?.i === i && keppniOrdVal.ord === n) {
      const val = document.createElement("span");
      val.className = "keppni-ordval";
      k.lid.forEach((l, j) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `keppni-bjollumerki lid${j}`;
        b.textContent = `🔔 ${l.nafn}`;
        b.title = `${l.nafn} hringdi hér (lykill ${j + 1})`;
        b.addEventListener("click", (e) => {
          e.stopPropagation();
          hringja(i, j, n);
        });
        val.appendChild(b);
      });
      const merkja = document.createElement("button");
      merkja.type = "button";
      merkja.className = "keppni-aherslutakki";
      merkja.textContent = aherslur.has(n) ? "🖍 Taka áherslu" : "🖍 Áhersla";
      merkja.title = "Lita orðið sem lykilatriði (lykill H) - dragðu yfir fleiri orð til að lita þau öll";
      merkja.addEventListener("click", (e) => {
        e.stopPropagation();
        skiptaAherslum(i, [n]);
      });
      val.appendChild(merkja);
      const haetta = document.createElement("button");
      haetta.type = "button";
      haetta.className = "keppni-breyta";
      haetta.textContent = "✕";
      haetta.title = "Hætta við (Esc)";
      haetta.addEventListener("click", (e) => {
        e.stopPropagation();
        keppniOrdVal = null;
        teiknaKeppni();
      });
      val.appendChild(haetta);
      texti.appendChild(val);
    }
  });
  rad.appendChild(texti);

  const svar = document.createElement("div");
  svar.className = "keppni-svar";
  svar.textContent = s.svar || "Svar vantar";
  if (!s.svar) svar.classList.add("vantar");
  const breyta = document.createElement("button");
  breyta.type = "button";
  breyta.className = "keppni-breyta";
  breyta.textContent = "✎";
  breyta.title = "Breyta svari";
  breyta.addEventListener("click", () => {
    const nytt = prompt("Svar:", s.svar || "");
    if (nytt === null) return;
    s.svar = nytt.trim();
    s.tillaga = false;
    s.svarBreytt = true;
    teiknaKeppni();
    vistaKeppni();
  });
  svar.appendChild(breyta);
  rad.appendChild(svar);

  // Stjórnröð: klukka, bjöllur, hringingar og Rétt/Náðist ekki
  const rod = document.createElement("div");
  rod.className = "keppni-bjalla-rod";
  const byrja = document.createElement("button");
  byrja.type = "button";
  byrja.className = "smabtn keppni-byrja";
  byrja.textContent = keppniBjalla?.i === i ? "■ Stöðva" : "▶ Byrja";
  byrja.title = "Ræstu klukkuna þegar þú byrjar að lesa";
  byrja.addEventListener("click", () => raesaBjollu(i));
  const klukka = document.createElement("span");
  klukka.className = "keppni-klukka";
  klukka.id = `keppniKlukka${i}`;
  klukka.textContent = keppniBjalla?.i === i ? sekTexti((performance.now() - keppniBjalla.t0) / 1000) : "";
  rod.append(byrja, klukka);
  if (aherslur.size) {
    const hreinsaA = document.createElement("button");
    hreinsaA.type = "button";
    hreinsaA.className = "smabtn";
    hreinsaA.textContent = "🖍 Hreinsa áherslur";
    hreinsaA.addEventListener("click", () => {
      if (!confirm("Taka allar áherslur af þessari spurningu?")) return;
      s.aherslur = [];
      teiknaKeppni();
      vistaKeppni();
    });
    rod.appendChild(hreinsaA);
  }
  k.lid.forEach((l, j) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `smabtn keppni-bjollutakki lid${j}`;
    b.textContent = `🔔 ${l.nafn}`;
    b.title = keppniBjalla?.i === i ? `${l.nafn} hringdi (lykill ${j + 1})` : `${l.nafn} hringdi`;
    b.addEventListener("click", () => hringja(i, j));
    rod.appendChild(b);
  });
  const merki = document.createElement("div");
  merki.className = "keppni-merki";
  k.lid.forEach((l, j) => {
    const hopur = document.createElement("div");
    hopur.className = "rett-rangt-togglar keppni-lidmerki";
    const nafn = document.createElement("span");
    nafn.className = "keppni-lidnafn";
    nafn.textContent = l.nafn;
    hopur.appendChild(nafn);
    [["✓", "rett", true, "Náði"], ["✗", "rangt", false, "Náðist ekki"]].forEach(([tákn, flokkur, gildi, lysing]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = tákn;
      b.title = `${l.nafn}: ${lysing}`;
      b.setAttribute("aria-label", `${l.nafn}: ${lysing}`);
      b.className = flokkur + (s.merkt[j] === gildi ? " virkur" : "");
      b.addEventListener("click", () => {
        if (s.merkt[j] === gildi) delete s.merkt[j];
        else s.merkt[j] = gildi;
        teiknaKeppni();
        vistaKeppni();
      });
      hopur.appendChild(b);
    });
    merki.appendChild(hopur);
  });
  rod.appendChild(merki);
  rad.appendChild(rod);

  if (bjalla.length) {
    const listi = document.createElement("div");
    listi.className = "keppni-hringingar";
    bjalla.forEach((b, n) => {
      const c = document.createElement("span");
      c.className = `keppni-hringing lid${b.lid}`;
      c.textContent = `${n + 1}. 🔔 ${k.lid[b.lid]?.nafn || "?"}${b.sek != null ? " · " + sekTexti(b.sek) : ""}`;
      listi.appendChild(c);
    });
    const hreinsa = document.createElement("button");
    hreinsa.type = "button";
    hreinsa.className = "keppni-breyta";
    hreinsa.textContent = "↺";
    hreinsa.title = "Hreinsa hringingar";
    hreinsa.addEventListener("click", () => {
      s.bjalla = [];
      teiknaKeppni();
      vistaKeppni();
    });
    listi.appendChild(hreinsa);
    rad.appendChild(listi);
  } else if (biður) {
    /* ekkert */
  }
  return rad;
}

// Flýtilyklar í hraðaspurningunum: virk spurning (merkt með ramma) og merkingar sem færa sig á næstu.
let keppniNuverandi = 0;
function merkjaHrada(adgerd) {
  const k = virkKeppni;
  const s = k?.hradi?.[keppniNuverandi];
  if (!s) return;
  s.merkt = s.merkt || {};
  const n = k.lid.length;
  if (adgerd === "baedi") for (let j = 0; j < n; j++) s.merkt[j] = true;
  else if (adgerd === "hvorugt") for (let j = 0; j < n; j++) s.merkt[j] = false;
  else if (adgerd === "hreinsa") s.merkt = {};
  else if (adgerd.startsWith("bara")) {
    const lid = Number(adgerd.slice(4));
    for (let j = 0; j < n; j++) s.merkt[j] = j === lid;
  } else if (adgerd.startsWith("sidasta")) {
    const lid = Number(adgerd.slice(7));
    k.hradiSidasta = k.hradiSidasta || {};
    if (k.hradiSidasta[lid] === keppniNuverandi) delete k.hradiSidasta[lid];
    else k.hradiSidasta[lid] = keppniNuverandi;
    teiknaKeppni();
    vistaKeppni();
    return;
  }
  if (adgerd !== "hreinsa" && keppniNuverandi < k.hradi.length - 1) keppniNuverandi++;
  teiknaKeppni();
  vistaKeppni();
  keppniSpurningar.querySelector(".keppni-spurning.nuverandi")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
}
document.addEventListener("keydown", (e) => {
  if (!virkKeppni || !document.getElementById("sida-keppni").classList.contains("virk")) return;
  if (e.target.closest("input, textarea, select, [contenteditable]") || e.metaKey || e.ctrlKey || e.altKey) return;
  const n = virkKeppni.lid.length;
  const tala = /^Digit([1-9])$/.exec(e.code);
  if (keppniOrdVal && e.key === "Escape") {
    keppniOrdVal = null;
    teiknaKeppni();
    return;
  }
  if (keppniOrdVal && (e.key === "h" || e.key === "H")) {
    e.preventDefault();
    skiptaAherslum(keppniOrdVal.i, [keppniOrdVal.ord]);
    return;
  }
  if (keppniOrdVal && tala && !e.shiftKey && Number(tala[1]) <= n) {
    e.preventDefault();
    hringja(keppniOrdVal.i, Number(tala[1]) - 1, keppniOrdVal.ord);
    return;
  }
  if (keppniBjalla && tala && !e.shiftKey && Number(tala[1]) <= n) {
    e.preventDefault();
    hringja(keppniBjalla.i, Number(tala[1]) - 1);
    return;
  }
  let adgerd = null;
  if (tala && Number(tala[1]) <= n) adgerd = (e.shiftKey ? "sidasta" : "bara") + (Number(tala[1]) - 1);
  else if (e.key === "b" || e.key === "B") adgerd = "baedi";
  else if (e.key === "x" || e.key === "X" || e.key === "0") adgerd = "hvorugt";
  else if (e.key === "Backspace" || e.key === "Delete") adgerd = "hreinsa";
  else if (e.key === "ArrowDown" || e.key === "j") {
    keppniNuverandi = Math.min(virkKeppni.hradi.length - 1, keppniNuverandi + 1);
    teiknaKeppni();
    keppniSpurningar.querySelector(".keppni-spurning.nuverandi")?.scrollIntoView({ block: "nearest" });
  } else if (e.key === "ArrowUp" || e.key === "k") {
    keppniNuverandi = Math.max(0, keppniNuverandi - 1);
    teiknaKeppni();
    keppniSpurningar.querySelector(".keppni-spurning.nuverandi")?.scrollIntoView({ block: "nearest" });
  } else return;
  e.preventDefault();
  if (adgerd) merkjaHrada(adgerd);
});

function teiknaKeppni() {
  [keppniLidNofn, keppniYfirlit, keppniSpurningar, keppniYfirferd].forEach((el) => (el.innerHTML = ""));
  if (!virkKeppni) return;
  const k = virkKeppni;

  // Liðin: nöfnin má breyta, bæta við og fjarlægja
  const lidH = document.createElement("span");
  lidH.className = "keppni-lid-merki";
  lidH.textContent = "Lið:";
  keppniLidNofn.appendChild(lidH);
  k.lid.forEach((l, j) => {
    const inn = document.createElement("input");
    inn.type = "text";
    inn.value = l.nafn;
    inn.setAttribute("aria-label", `Nafn liðs ${j + 1}`);
    inn.addEventListener("change", () => {
      l.nafn = inn.value.trim() || `Lið ${j + 1}`;
      teiknaKeppni();
      vistaKeppni();
    });
    keppniLidNofn.appendChild(inn);
    if (k.lid.length > 1) {
      const x = document.createElement("button");
      x.type = "button";
      x.className = "smabtn";
      x.textContent = "✕";
      x.title = `Fjarlægja ${l.nafn}`;
      x.addEventListener("click", () => {
        if (!confirm(`Fjarlægja ${l.nafn} og merkingar þess?`)) return;
        k.lid.splice(j, 1);
        // Liðsnúmer færast til: merkingar endurraðast.
        keppniHlutar().flatMap((h) => k[h.lykill]).forEach((s) => {
          const m = s.merkt || {};
          s.merkt = {};
          Object.keys(m).forEach((key) => {
            const n = Number(key);
            if (n < j) s.merkt[n] = m[key];
            else if (n > j) s.merkt[n - 1] = m[key];
          });
        });
        teiknaKeppni();
        vistaKeppni();
      });
      keppniLidNofn.appendChild(x);
    }
  });
  const baeta = document.createElement("button");
  baeta.type = "button";
  baeta.className = "smabtn";
  baeta.textContent = "+ Lið";
  baeta.addEventListener("click", () => {
    k.lid.push({ nafn: `Lið ${k.lid.length + 1}` });
    teiknaKeppni();
    vistaKeppni();
  });
  keppniLidNofn.appendChild(baeta);

  // Staðan: náði í hverjum hluta og samtals
  const hlutar = keppniHlutar();
  const alls = hlutar.reduce((n, h) => n + k[h.lykill].length, 0);
  const tafla = document.createElement("table");
  tafla.className = "keppni-tafla";
  const hr = document.createElement("tr");
  const lidStig = (j) => hlutar.reduce((n, h) => n + lidStada(j, h.lykill).rett * h.stig, 0);
  ["Lið", "Stig", ...hlutar.map((h) => `${h.stutt} (${h.stig} stig)`), "Náði alls", "Náðist ekki", "Ómerkt"].forEach((t) => {
    const th = document.createElement("th");
    th.textContent = t;
    hr.appendChild(th);
  });
  const thead = document.createElement("thead");
  thead.appendChild(hr);
  tafla.appendChild(thead);
  const tbody = document.createElement("tbody");
  k.lid.forEach((l, j) => {
    const st = lidStada(j);
    const tr = document.createElement("tr");
    [l.nafn, lidStig(j), ...hlutar.map((h) => { const x = lidStada(j, h.lykill); return `${x.rett} / ${x.fjoldi}`; }), `${st.rett} / ${st.fjoldi}`, st.rangt, st.omerkt].forEach((g, n) => {
      const td = document.createElement("td");
      td.textContent = g;
      if (n === 1) td.className = "keppni-stig";
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
  tafla.appendChild(tbody);
  keppniYfirlit.appendChild(tafla);

  // Spurningarnar: texti, svar og Rétt/Náðist ekki fyrir hvert lið - hluti fyrir hluta
  hlutar.forEach((hluti) => {
  const hTitill = document.createElement("h3");
  hTitill.className = "keppni-hluti-titill";
  hTitill.textContent = hluti.titill;
  keppniSpurningar.appendChild(hTitill);
  const hlutiDiv = document.createElement("div");
  hlutiDiv.className = "keppni-hluti-" + hluti.lykill;
  keppniSpurningar.appendChild(hlutiDiv);
  if (hluti.lykill === "hradi") {
    keppniNuverandi = Math.min(keppniNuverandi, Math.max(0, k.hradi.length - 1));
    const stika = document.createElement("div");
    stika.className = "keppni-stika";
    const nr = document.createElement("span");
    nr.className = "keppni-stika-nr";
    nr.textContent = `Spurning ${keppniNuverandi + 1}:`;
    stika.appendChild(nr);
    const takkar = [
      ["baedi", "Bæði náðu", "B"],
      ...k.lid.map((l, j) => [`bara${j}`, `Bara ${l.nafn}`, String(j + 1)]),
      ["hvorugt", "Hvorugt", "X"],
      ...k.lid.map((l, j) => [`sidasta${j}`, `⏱ Síðasta ${l.nafn}`, `Shift+${j + 1}`])
    ];
    takkar.forEach(([adgerd, texti, lykill]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "smabtn";
      b.innerHTML = "";
      b.append(texti + " ");
      const kbd = document.createElement("kbd");
      kbd.textContent = lykill;
      b.appendChild(kbd);
      b.addEventListener("click", () => merkjaHrada(adgerd));
      stika.appendChild(b);
    });
    const hjalp = document.createElement("span");
    hjalp.className = "keppni-stika-hjalp";
    hjalp.textContent = "↑/↓ velja spurningu · Backspace hreinsar · merking færir á næstu";
    stika.appendChild(hjalp);
    hlutiDiv.appendChild(stika);
  }
  k[hluti.lykill].forEach((s, i) => {
    if (i > 0 && s.hopur && s.hopur !== k[hluti.lykill][i - 1].hopur) {
      const skil = document.createElement("div");
      skil.className = "keppni-hopskil";
      hlutiDiv.appendChild(skil);
    }
    if (hluti.lykill === "adrar") {
      hlutiDiv.appendChild(teiknaBjolluSpurningu(s, i));
      return;
    }
    s.merkt = s.merkt || {};
    const rad = document.createElement("div");
    rad.className = "keppni-spurning";
    if (hluti.lykill === "hradi") {
      if (i === keppniNuverandi) rad.classList.add("nuverandi");
      rad.addEventListener("click", (e) => {
        if (e.target.closest("button")) return;
        keppniNuverandi = i;
        teiknaKeppni();
      });
    }
    const texti = document.createElement("div");
    texti.className = "keppni-texti";
    texti.textContent = `${i + 1}. ${s.texti}`;
    const svar = document.createElement("div");
    svar.className = "keppni-svar";
    svar.textContent = s.svar ? s.svar : "Svar vantar";
    if (!s.svar) svar.classList.add("vantar");
    if (s.tillaga) {
      const t = document.createElement("span");
      t.className = "keppni-tillaga";
      t.textContent = "tillaga";
      t.title = "Svarið vantaði í skjalið - smelltu á ✎ til að staðfesta eða breyta";
      svar.appendChild(t);
    }
    const breyta = document.createElement("button");
    breyta.type = "button";
    breyta.className = "keppni-breyta";
    breyta.textContent = "✎";
    breyta.title = "Breyta svari";
    breyta.addEventListener("click", () => {
      const nytt = prompt("Svar:", s.svar || "");
      if (nytt === null) return;
      s.svar = nytt.trim();
      s.tillaga = false;
      s.svarBreytt = true;
      teiknaKeppni();
      vistaKeppni();
    });
    svar.appendChild(breyta);
    texti.appendChild(svar);
    rad.appendChild(texti);

    const merki = document.createElement("div");
    merki.className = "keppni-merki";
    k.lid.forEach((l, j) => {
      const hopur = document.createElement("div");
      hopur.className = "rett-rangt-togglar keppni-lidmerki";
      const nafn = document.createElement("span");
      nafn.className = "keppni-lidnafn";
      nafn.textContent = l.nafn;
      hopur.appendChild(nafn);
      [["✓", "rett", true, "Náði"], ["✗", "rangt", false, "Náðist ekki"]].forEach(([tákn, flokkur, gildi, lysing]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = tákn;
        b.title = `${l.nafn}: ${lysing}`;
        b.setAttribute("aria-label", `${l.nafn}: ${lysing}`);
        b.className = flokkur + (s.merkt[j] === gildi ? " virkur" : "");
        b.addEventListener("click", () => {
          if (s.merkt[j] === gildi) delete s.merkt[j];
          else s.merkt[j] = gildi;
          teiknaKeppni();
          vistaKeppni();
        });
        hopur.appendChild(b);
      });
      merki.appendChild(hopur);
    });
    if (hluti.lykill === "hradi") {
      k.lid.forEach((l, j) => {
        if (hradiSidasta(j) === i) {
          const m = document.createElement("div");
          m.className = "keppni-sidasta";
          m.textContent = `⏱ Síðasta spurning hjá ${l.nafn}`;
          texti.appendChild(m);
        }
        if (!iSvidi("hradi", j, i)) merki.children[j]?.classList.add("keppni-utan");
      });
    }
    rad.appendChild(merki);
    hlutiDiv.appendChild(rad);
  });
  });

  // Yfirferð: hvað hvert lið náði, hluti fyrir hluta
  k.lid.forEach((l, j) => {
    const hlutiEl = document.createElement("section");
    hlutiEl.className = "keppni-lid";
    const h = document.createElement("h3");
    h.textContent = `Yfirferð: ${l.nafn} — ${lidStig(j)} stig`;
    hlutiEl.appendChild(h);
    hlutar.forEach((hluti) => {
      const h4h = document.createElement("h4");
      h4h.className = "keppni-yfir-hluti";
      h4h.textContent = `${hluti.titill}: ${lidStada(j, hluti.lykill).rett}/${lidStada(j, hluti.lykill).fjoldi} (${lidStada(j, hluti.lykill).rett * hluti.stig} stig)` +
        (hluti.lykill === "hradi" && hradiSidasta(j) !== null ? ` (komst að nr. ${hradiSidasta(j) + 1})` : "");
      hlutiEl.appendChild(h4h);
      [["✓ Náði", true], ["✗ Náðist ekki", false], ["Ómerkt", undefined]].forEach(([fyrirsogn, gildi]) => {
        const valdar = k[hluti.lykill].map((s, i) => [s, i]).filter(([s, i]) => iSvidi(hluti.lykill, j, i) && (s.merkt || {})[j] === gildi);
        if (!valdar.length) return;
        const h5 = document.createElement("h5");
        h5.textContent = `${fyrirsogn} (${valdar.length})`;
        const ul = document.createElement("ul");
        valdar.forEach(([s, i]) => {
          const li = document.createElement("li");
          const stutt = s.texti.length > 90 ? "…" + s.texti.slice(-80).replace(/^\S*\s/, " ") : s.texti;
          const hr = (s.bjalla || []).filter((b) => b.lid === j && b.sek != null).map((b) => sekTexti(b.sek));
          li.textContent = `${i + 1}. ${s.svar ? s.svar + " — " : ""}${stutt}${hr.length ? ` (🔔 ${hr.join(", ")})` : ""}`;
          ul.appendChild(li);
        });
        hlutiEl.append(h5, ul);
      });
    });
    keppniYfirferd.appendChild(hlutiEl);
  });
}

keppniVal.addEventListener("change", () => {
  virkKeppni = keppnir.find((k) => k.id === keppniVal.value) || null;
  teiknaKeppni();
});

function athugaKeppniOpnun() {
  if (!keppniHladid && document.getElementById("sida-keppni").classList.contains("virk")) hladaKeppnum();
}
document.getElementById("stjornNav").addEventListener("click", () => setTimeout(athugaKeppniOpnun, 0));
vaktaInnskraningu({ requireAuth: true, requireAdmin: true }, () => athugaKeppniOpnun());

// --- Könnun: svör nemenda (konnun/<KONNUN_ID>/svor/<uid>, sjá js/quiz.js) ---
const KONNUN_ID = "nov2026";
const KONNUN_SKALAR = [
  ["aefingar", "Æfingarnar", "📅"],
  ["thjalfariSkemmtilegur", "Þjálfari skemmtilegur", "😄"],
  ["thjalfariTiskuvit", "Tískuvit þjálfara", "🕶️"],
  ["orka", "Orka núna", "⚡"]
];
const KONNUN_DAGAR = ["Mánudagur", "Þriðjudagur", "Miðvikudagur", "Fimmtudagur", "Föstudagur", "Laugardagur", "Sunnudagur"];
const konnunTafla = document.getElementById("konnunTafla").querySelector("tbody");
const konnunStada = document.getElementById("konnunStada");
const konnunSamantekt = document.getElementById("konnunSamantekt");
const konnunDreifing = document.getElementById("konnunDreifing");
const konnunOsvarad = document.getElementById("konnunOsvarad");
const konnunOpnud = document.getElementById("konnunOpnud");
let konnunHladin = false;

async function hladaKonnun() {
  konnunHladin = true;
  konnunStada.textContent = "Sæki svör…";
  let snap;
  try {
    snap = await getDocs(collection(db, "konnun", KONNUN_ID, "svor"));
  } catch (villa) {
    console.error(villa);
    konnunStada.textContent = "Tókst ekki að sækja svörin.";
    return;
  }
  const svor = snap.docs
    .map((d) => ({ uid: d.id, ref: d.ref, ...d.data() }))
    .sort((x, y) => (y.updatedAt?.toMillis?.() ?? 0) - (x.updatedAt?.toMillis?.() ?? 0));
  konnunStada.textContent = `${svor.length} ${svor.length === 1 ? "svar" : "svör"}`;

  // Samantekt: meðaltöl á skölunum
  konnunSamantekt.innerHTML = "";
  KONNUN_SKALAR.forEach(([lykill, heiti, takn]) => {
    const gildi = svor.map((s) => s[lykill]).filter((v) => typeof v === "number");
    const medal = gildi.length ? (gildi.reduce((a, b) => a + b, 0) / gildi.length).toFixed(1) : "—";
    const kort = document.createElement("div");
    kort.className = "tolu-kort";
    kort.innerHTML = `<div class="tolu-kort-haus"><span class="tolu-kort-takn">${takn}</span> <span></span></div><div class="tolu-kort-gildi"><span class="tala"></span></div>`;
    kort.querySelector(".tolu-kort-haus span:last-child").textContent = heiti;
    kort.querySelector(".tala").textContent = medal === "—" ? medal : `${medal} / 10`;
    konnunSamantekt.appendChild(kort);
  });

  // Dreifing: vikudagar og sebrahestar
  konnunDreifing.innerHTML = "";
  const dreifing = (titill, flokkar, telja) => {
    const kassi = document.createElement("div");
    kassi.className = "biolisti-admin";
    const h4 = document.createElement("h4");
    h4.textContent = titill;
    const listi = document.createElement("div");
    listi.className = "biolisti-admin-listi";
    flokkar.forEach((f) => {
      const nofn = svor.filter((s) => telja(s, f)).map((s) => (s.nafn || "?").split(" ")[0]);
      const flis = document.createElement("span");
      flis.className = "biolisti-admin-flis";
      flis.textContent = `${f}: ${nofn.length}${nofn.length ? " (" + nofn.join(", ") + ")" : ""}`;
      listi.appendChild(flis);
    });
    kassi.append(h4, listi);
    konnunDreifing.appendChild(kassi);
  };
  if (svor.length) {
    dreifing("📆 Vikudagar sem henta", KONNUN_DAGAR, (s, d) => (s.vikudagar || []).includes(d));
    const sebraFlokkar = [...new Set(["Mjög hlynnt/ur", "Frekar hlynnt/ur", "Hvorki né", "Frekar andvíg/ur", "Mjög andvíg/ur", ...svor.map((s) => s.sebrahestar).filter(Boolean)])];
    dreifing("🦓 Appelsínugulir sebrahestar", sebraFlokkar, (s, f) => s.sebrahestar === f);
  }

  konnunTafla.innerHTML = "";
  if (!svor.length) konnunTafla.innerHTML = `<tr><td colspan="10">Enginn hefur svarað ennþá.</td></tr>`;
  svor.forEach((s) => {
    const tr = document.createElement("tr");
    const td = (texti) => {
      const el = document.createElement("td");
      el.textContent = texti ?? "—";
      tr.appendChild(el);
      return el;
    };
    td(s.nafn || "—");
    td((s.vikudagar || []).map((d) => d.slice(0, 3)).join(", ") || "—");
    KONNUN_SKALAR.forEach(([lykill]) => td(typeof s[lykill] === "number" ? String(s[lykill]) : "—"));
    td(s.sebrahestar || "—");
    td(s.lokaord || "—").style.whiteSpace = "pre-wrap";
    td(s.updatedAt?.toMillis ? formatDagsStutt(s.updatedAt.toMillis()) : "—");
    const adgerd = document.createElement("td");
    const eyda = document.createElement("button");
    eyda.type = "button";
    eyda.className = "smabtn";
    eyda.textContent = "Eyða";
    eyda.addEventListener("click", async () => {
      if (!confirm(`Eyða svari frá ${s.nafn || "þessum notanda"}? Hann/hún getur þá svarað aftur.`)) return;
      await deleteDoc(s.ref);
      await updateDoc(doc(db, "users", s.uid), { [`konnunSvarad.${KONNUN_ID}`]: deleteField() }).catch((v) => console.warn(v));
      hladaKonnun();
    });
    adgerd.appendChild(eyda);
    tr.appendChild(adgerd);
    konnunTafla.appendChild(tr);
  });

  // Hverjir í liðinu eiga eftir að svara
  const svarad = new Set(svor.map((s) => s.uid));
  const eftir = (notendaRadir || []).filter((r) => r.lid && !svarad.has(r.uid)).map((r) => r.nafn);
  konnunOsvarad.textContent = eftir.length ? `Eiga eftir að svara (liðið): ${eftir.join(", ")}` : svor.length ? "Allir í liðinu hafa svarað ✓" : "";

  // Hverjir hafa opnað könnunina (skráð tímabundið, sjá skraKonnunOpnun í js/quiz.js)
  const opnud = (notendaRadir || [])
    .map((r) => ({ r, o: r.konnunOpnad?.[KONNUN_ID] }))
    .filter((x) => x.o && x.o.fjoldi)
    .sort((x, y) => (y.o.sidast?.toMillis?.() ?? 0) - (x.o.sidast?.toMillis?.() ?? 0));
  konnunOpnud.innerHTML = "";
  if (opnud.length) {
    const h4 = document.createElement("h4");
    h4.textContent = "👀 Opnuðu könnunina";
    const listi = document.createElement("div");
    listi.className = "biolisti-admin-listi";
    opnud.forEach(({ r, o }) => {
      const flis = document.createElement("span");
      flis.className = "biolisti-admin-flis";
      const sidast = o.sidast?.toMillis ? formatDagsStutt(o.sidast.toMillis()) : "?";
      flis.textContent = `${r.nafn} · ${o.fjoldi}× · síðast ${sidast}${svarad.has(r.uid) ? " · svaraði ✓" : " · hefur ekki svarað"}`;
      listi.appendChild(flis);
    });
    konnunOpnud.append(h4, listi);
  } else if ((notendaRadir || []).length) {
    konnunOpnud.innerHTML = '<p class="undirtitill-vinstri">Enginn hefur opnað könnunina síðan skráning hófst.</p>';
  }
}

function athugaKonnunOpnun() {
  if (!konnunHladin && document.getElementById("sida-konnun").classList.contains("virk")) hladaKonnun();
}
document.getElementById("stjornNav").addEventListener("click", () => setTimeout(athugaKonnunOpnun, 0));
document.getElementById("konnunEndurhladaBtn").addEventListener("click", hladaKonnun);
