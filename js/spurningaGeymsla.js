// Spurningasafnið (questions + answers) geymt í vafranum fyrir admin (stjórnborð og leikur.html).
//
// Í stað þess að lesa allar ~2.400 spurningarnar (og ~2.400 svör) í hvert sinn er safnið geymt í
// localStorage og aðeins sótt það sem hefur BREYST. Breytingar eru skráðar í eitt lítið skjal,
// meta/spurningaBreytingar = { breytt: { spurningaID: tími }, uppfaert: tími, alltFra: tími }:
//   - Hver skrifaðgerð admin á questions/answers (sjá merkjaBreyttar) skráir ID-in þar.
//   - Við samstillingu er lesið 1 skjal (meta) + talning (~3 lestrar) + aðeins breyttu spurningarnar.
//   - Skriftur (scripts/) sem breyta mörgum spurningum setja alltFra (sjá scripts/samstilla-spurningayfirlit.js)
//     og þá er allt sótt upp á nýtt. Ef fjöldi spurninga stemmir ekki er líka allt sótt.
//   - Nýr vafri (eða alltFra) sækir ekki öll skjölin heldur PAKKANN: allt safnið þjappað í 1-2 skjöl, minnisblod/spurningapakki-N
//     (aðeins admin má lesa þar, svörin eru með). meta.pakki = { t, hladid, n, v } segir hvort hann sé til og hve nýr. Fyrsti vafrinn
//     sem er með allt safnið skrifar pakkann, og aftur þegar PAKKI_BREYTT spurningar hafa breyst. Kostar fáeina lestra í stað ~20.000.
// Virkar á milli tækja (sími/tölva) því breytingaskráin er í gagnagrunninum.
import { db } from "./firebase-config.js";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  query,
  where,
  documentId,
  getCountFromServer,
  serverTimestamp,
  deleteField,
  writeBatch,
  Bytes,
  Timestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const LYKILL = "gb_spurningasafn_v1";
const PAKKI_BREYTT = 200, PAKKABITI = 900000;
const HAMARKSALDUR_MS = 30 * 24 * 3600 * 1000;
const META = doc(db, "meta", "spurningaBreytingar");

// Timestamp þolir ekki JSON - geymt sem { __ts: ms } og vakið aftur.
function ut(v) {
  if (v instanceof Timestamp) return { __ts: v.toMillis() };
  if (Array.isArray(v)) return v.map(ut);
  if (v && typeof v === "object") {
    const o = {};
    for (const k of Object.keys(v)) o[k] = ut(v[k]);
    return o;
  }
  return v;
}
function inn(v) {
  if (Array.isArray(v)) return v.map(inn);
  if (v && typeof v === "object") {
    if (typeof v.__ts === "number" && Object.keys(v).length === 1) return Timestamp.fromMillis(v.__ts);
    const o = {};
    for (const k of Object.keys(v)) o[k] = inn(v[k]);
    return o;
  }
  return v;
}

let minni = null; // { t (vatnsborð, ms netþjóns), hladid (ms), q: Map, a: Map|null }
const ohreint = new Set(); // breytt í þessum flipa - sótt aftur við næstu samstillingu
let sidastaMeta = null;

// localStorage rúmar um 5 MB. Komist safnið ekki fyrir þar fer það í IndexedDB, annars væri það sótt allt í hvert sinn (þúsundir lestra).
export function idb(hamur, f) {
  return new Promise((r) => {
    try {
      const o = indexedDB.open("gb-spurningasafn", 1);
      o.onupgradeneeded = () => o.result.createObjectStore("g");
      o.onerror = () => r(null);
      o.onsuccess = () => {
        const t = o.result.transaction("g", hamur), b = f(t.objectStore("g"));
        t.oncomplete = () => { o.result.close(); r(b.result ?? null); };
        t.onerror = t.onabort = () => { o.result.close(); r(null); };
      };
    } catch (villa) {
      r(null);
    }
  });
}

const ur = (c) => ({ t: c.t || 0, hladid: c.hladid || 0, q: new Map(c.q.map(([id, g]) => [id, inn(g)])), a: c.a ? new Map(c.a) : null });
const semTexti = (c) => JSON.stringify({ t: c.t, hladid: c.hladid, q: [...c.q].map(([id, g]) => [id, ut(g)]), a: c.a ? [...c.a] : null });

const pakkaskjal = (i) => doc(db, "minnisblod", `spurningapakki-${i}`);
const straumur = async (gogn, s) => new Uint8Array(await new Response(new Blob([gogn]).stream().pipeThrough(s)).arrayBuffer());

async function saekjaPakka(p) {
  try {
    const skjol = (await Promise.all(Array.from({ length: p.n }, (_, i) => getDoc(pakkaskjal(i))))).map((d) => d.data());
    if (skjol.some((d) => d?.v !== p.v)) return null; // verið að skrifa nýjan
    const bitar = await new Blob(skjol.map((d) => d.b.toUint8Array())).arrayBuffer();
    return ur(JSON.parse(new TextDecoder().decode(await straumur(bitar, new DecompressionStream("gzip")))));
  } catch (villa) {
    console.warn("Spurningapakki", villa);
    return null;
  }
}

async function vistaPakka(c) {
  if (typeof CompressionStream !== "function") return;
  try {
    const { t, hladid } = c, g = await straumur(semTexti(c), new CompressionStream("gzip")), n = Math.ceil(g.length / PAKKABITI), v = Date.now(), b = writeBatch(db);
    for (let i = 0; i < n; i++) b.set(pakkaskjal(i), { v, b: Bytes.fromUint8Array(g.slice(i * PAKKABITI, (i + 1) * PAKKABITI)) });
    b.set(META, { pakki: { t, hladid, n, v } }, { merge: true });
    await b.commit();
  } catch (villa) {
    console.warn("Gat ekki vistað spurningapakkann", villa);
  }
}

async function lesaGeymslu() {
  if (minni) return minni;
  try {
    const c = JSON.parse(localStorage.getItem(LYKILL) || (await idb("readonly", (g) => g.get(LYKILL))) || "null");
    if (!c) return null;
    minni = ur(c);
    return minni;
  } catch (villa) {
    console.warn(villa);
    return null;
  }
}

async function vistaGeymslu() {
  if (!minni) return;
  const texti = semTexti(minni);
  // Stórt safn fer strax í IndexedDB, annars fyllir það localStorage og aðrar geymslur síðunnar vistast ekki (og eru þá sóttar aftur og aftur)
  if (texti.length > 1500000 && (await idb("readwrite", (g) => g.put(texti, LYKILL)))) {
    try { localStorage.removeItem(LYKILL); } catch (v) { /* lokað fyrir geymslu */ }
    return;
  }
  try {
    localStorage.setItem(LYKILL, texti);
  } catch (villa) {
    try { localStorage.removeItem(LYKILL); } catch (v) { /* lokað fyrir geymslu */ }
    await idb("readwrite", (g) => g.put(texti, LYKILL));
  }
}

async function saekjaEftirIds(safn, ids) {
  const nidurstodur = new Map();
  for (let i = 0; i < ids.length; i += 30) {
    const biti = ids.slice(i, i + 30);
    const snap = await getDocs(query(collection(db, safn), where(documentId(), "in", biti)));
    snap.forEach((d) => nidurstodur.set(d.id, d.data()));
  }
  return nidurstodur;
}

let samstillingIGangi = null;
const TALNING_MS = 60 * 60 * 1000; // talningin kostar ~11 lestra, svo hún er aðeins gerð hafi eitthvað breyst eða klukkutími sé liðinn
const TALID = "gb-bankatalid";
const sidastTalid = () => { try { return Number(localStorage.getItem(TALID)) || 0; } catch (villa) { return 0; } };
const merkjaTalid = () => { try { localStorage.setItem(TALID, String(Date.now())); } catch (villa) { /* talið aftur næst */ } };

// Skilar { q: Map(id -> gögn), a: Map(id -> correctAnswers) | null }.
// medSvorum: sækir líka answers (Verkefni-flipinn). alltFerskt: hunsar geymsluna.
export function samstillaSpurningasafn({ medSvorum = false, alltFerskt = false } = {}) {
  // Samhliða köll deila einni samstillingu (nema beðið sé um meira en sú sem er í gangi).
  if (samstillingIGangi && !alltFerskt && (!medSvorum || samstillingIGangi.medSvorum)) return samstillingIGangi.lofordi;
  const lofordi = (async () => {
    const metaSnap = await getDoc(META);
    const meta = metaSnap.exists() ? metaSnap.data() : {};
    sidastaMeta = meta;
    const vatnsbord = meta.uppfaert?.toMillis?.() || 0;
    const alltFra = meta.alltFra?.toMillis?.() || 0, pakki = meta.pakki;
    const gilt = (x) => !!x && Date.now() - x.hladid <= HAMARKSALDUR_MS && alltFra <= x.t;
    const breyttFra = (fra) => Object.entries(meta.breytt || {}).filter(([, t]) => (t?.toMillis?.() || 0) > fra).map(([id]) => id);
    let c = alltFerskt ? null : await lesaGeymslu(), urPakka = false;
    // Vanti safnið, svörin eða margar breytingar er pakkinn ódýrari en skjölin hvert fyrir sig
    if (!alltFerskt && gilt(pakki) && (!gilt(c) || (medSvorum && !c.a) || (pakki.t > c.t && breyttFra(c.t).length > 20))) {
      const p = await saekjaPakka(pakki);
      if (p) { c = p; urPakka = true; }
    }
    let allt = !gilt(c);
    const telja = !allt && (urPakka || vatnsbord > c.t || Date.now() - sidastTalid() > TALNING_MS);
    const fjoldi = telja ? (await getCountFromServer(collection(db, "questions"))).data().count : null;
    const breyttHer = [...ohreint];
    ohreint.clear();

    // Sækir það sem breyttist frá því að c var vistað. Skilar hvort fjöldinn stemmi á eftir.
    const uppfaera = async () => {
      const ids = [...new Set([...breyttHer, ...breyttFra(c.t)])];
      const vantarSvor = medSvorum && !c.a;
      const [nyjarQ, nyjarA, allarA] = await Promise.all([
        ids.length ? saekjaEftirIds("questions", ids) : Promise.resolve(new Map()),
        ids.length && c.a && !vantarSvor ? saekjaEftirIds("answers", ids) : Promise.resolve(new Map()),
        vantarSvor ? getDocs(collection(db, "answers")) : Promise.resolve(null)
      ]);
      ids.forEach((id) => {
        if (nyjarQ.has(id)) c.q.set(id, nyjarQ.get(id));
        else c.q.delete(id);
        if (c.a && !vantarSvor) {
          if (nyjarA.has(id)) c.a.set(id, nyjarA.get(id).correctAnswers || []);
          else c.a.delete(id);
        }
      });
      if (allarA) c.a = new Map(allarA.docs.map((d) => [d.id, d.data().correctAnswers || []]));
      c.t = Math.max(c.t, vatnsbord);
      minni = c;
      return fjoldi === null || c.q.size === fjoldi;
    };
    if (!allt && !(await uppfaera())) {
      // Fjöldinn stemmir ekki (t.d. skrifta sem skráði ekki breytingar). Pakkinn er reyndur fyrst (fáeinir lestrar), svo allt sótt (~20.000).
      const p = !urPakka && gilt(pakki) ? await saekjaPakka(pakki) : null;
      if (p) c = p;
      allt = !p || !(await uppfaera());
    }
    if (telja && !allt) merkjaTalid();

    if (allt) {
      const [qs, as] = await Promise.all([
        getDocs(collection(db, "questions")),
        medSvorum ? getDocs(collection(db, "answers")) : Promise.resolve(null)
      ]);
      minni = {
        t: Math.max(vatnsbord, alltFra),
        hladid: Date.now(),
        q: new Map(qs.docs.map((d) => [d.id, d.data()])),
        a: as ? new Map(as.docs.map((d) => [d.id, d.data().correctAnswers || []])) : null
      };
      merkjaTalid();
    }
    await vistaGeymslu();
    // Hafi þurft að sækja allt dugði pakkinn ekki. Nýr er vistaður svo næsti vafri þurfi þess ekki líka.
    if (minni.a && (allt || !gilt(pakki) || breyttFra(pakki.t).length > PAKKI_BREYTT)) vistaPakka(minni);
    return minni;
  })();
  samstillingIGangi = { lofordi, medSvorum };
  lofordi.finally(() => {
    if (samstillingIGangi && samstillingIGangi.lofordi === lofordi) samstillingIGangi = null;
  });
  return lofordi;
}

// Skjal-lík hlutir svo eldri kóði (snap.docs, d.id, d.data(), d.ref, forEach, size, empty) virki óbreyttur.
function semSnap(safn, faerslur) {
  const docs = faerslur.map(([id, gogn]) => ({ id, ref: doc(db, safn, id), exists: () => true, data: () => gogn }));
  return { docs, size: docs.length, empty: docs.length === 0, forEach: (f) => docs.forEach(f) };
}
export function spurningaSnap(c, sia = null) {
  const faerslur = [...c.q];
  return semSnap("questions", sia ? faerslur.filter(([, g]) => sia(g)) : faerslur);
}
export function svaraSnap(c) {
  return semSnap("answers", [...(c.a || new Map())].map(([id, svor]) => [id, { correctAnswers: svor }]));
}

// Skráir að spurningar (eða svör þeirra) hafi breyst - allir vafrar admin sækja þær aftur við næstu
// samstillingu. Gamlar færslur (> 31 dagur) eru hreinsaðar burt um leið.
export async function merkjaBreyttar(ids) {
  const einstok = [...new Set(ids)].filter(Boolean);
  if (einstok.length === 0) return;
  einstok.forEach((id) => ohreint.add(id));
  const breytt = {};
  einstok.forEach((id) => (breytt[id] = serverTimestamp()));
  const mork = Date.now() - 31 * 24 * 3600 * 1000;
  Object.entries(sidastaMeta?.breytt || {}).forEach(([id, t]) => {
    if (!(id in breytt) && (t?.toMillis?.() || 0) < mork) breytt[id] = deleteField();
  });
  try {
    await setDoc(META, { breytt, uppfaert: serverTimestamp() }, { merge: true });
  } catch (villa) {
    console.error("Tókst ekki að skrá breyttar spurningar", villa);
  }
}

// Spurninga-/svarauðkenni út frá slóð skjals ("questions/ID" eða "answers/ID"), annars null.
export function spurningaIdUrSlod(slod) {
  const m = /^(questions|answers)\/([^/]+)$/.exec(slod || "");
  return m ? m[2] : null;
}

export function hreinsaSpurningasafn() {
  minni = null;
  try {
    localStorage.removeItem(LYKILL);
  } catch (villa) {
    console.warn(villa);
  }
  idb("readwrite", (g) => g.delete(LYKILL));
}
