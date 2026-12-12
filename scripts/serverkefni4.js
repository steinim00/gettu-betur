// Sérverkefni 4 (fyrir prófið eftir 9. des. 2026): ný glærusöfn + 35 spurningar - Júlía: Trúarbrögð, almennt
// yfirlit; Hinrik: Alþingismannatal; Hekla (bætt við 12. des.): Íslensk dægurtónlist II, 1980-2010.
// Sérverkefni 3 eru falin (active: false) en gögnin haldast - til að sýna þau aftur: setja
// active: true á verkefni/serverkefni3-{nemandi}. Keyra má aftur (sama skjal-ID = uppfærsla).
// Notkun: NODE_PATH=... node serverkefni4.js [nemandi]  (keyrðu svo samstilla-spurningayfirlit.js)
const path = require("path");
const admin = require("firebase-admin");
admin.initializeApp({ credential: admin.credential.cert(require(path.join(__dirname, "serviceAccountKey.json"))) });
const db = admin.firestore();
const { SPURNINGAR } = require("./serverkefni4-gogn.js");
const GLAERUR = require("../data/serverkefni4-glaerur.json");

const NEMENDUR = {
  julia: "PJmAw5RLfzdrobwL4VZRCfXn4nz2",
  hinrik: "5TkIf8dyi7T3EoAE10na2eR2xLl1",
  hekla: "UstjfzH6XGe53zBVhECrcAdEki63"
};
const ADEINS = process.argv[2]; // t.d. "hekla" - keyra bara fyrir einn nemanda
const VERKEFNI = [
  { id: "serverkefni4-julia", nemandi: "julia", gamla: "serverkefni3-julia", title: "Trúarbrögð – almennt yfirlit" },
  { id: "serverkefni4-hinrik", nemandi: "hinrik", gamla: "serverkefni3-hinrik", title: "Alþingismannatal" },
  { id: "serverkefni4-hekla", nemandi: "hekla", gamla: "serverkefni3-hekla", title: "Íslensk dægurtónlist II (1980–2010)" }
];

(async () => {
  const grunn = Date.now();
  for (const v of VERKEFNI.filter((x) => !ADEINS || x.nemandi === ADEINS)) {
    const ref = db.doc(`verkefni/${v.id}`);
    const tilV = await ref.get();
    const slides = GLAERUR[v.nemandi];
    await ref.set({
      title: v.title,
      slides,
      active: true,
      serverkefni: true,
      leyfdirNotendur: [NEMENDUR[v.nemandi]],
      createdAt: tilV.exists ? tilV.data().createdAt : admin.firestore.Timestamp.now()
    });
    const batch = db.batch();
    // Spurningar sem eru þegar til með sama texta eru látnar óhreyfðar (createdAt og röð haldast).
    const til = new Map((await db.collection("questions").where("verkefniId", "==", v.id).get()).docs.map((d) => [d.id, d.data().text]));
    let nyjar = 0;
    SPURNINGAR[v.nemandi].forEach(([texti, svor], i) => {
      const qid = `${v.id}-${String(i + 1).padStart(2, "0")}`;
      if (til.get(qid) === texti) return;
      nyjar++;
      batch.set(db.doc(`questions/${qid}`), {
        text: texti,
        verkefniId: v.id,
        active: true,
        createdAt: admin.firestore.Timestamp.fromMillis(grunn + i * 1000)
      });
      batch.set(db.doc(`answers/${qid}`), { correctAnswers: svor.map((s) => s.toLowerCase()) });
    });
    batch.update(db.doc(`verkefni/${v.gamla}`), { active: false });
    await batch.commit();
    console.log(`${v.title}: ${slides.length} glærur (${slides.filter((s) => s.image).length} með mynd), ${SPURNINGAR[v.nemandi].length} spurningar (${nyjar} nýjar/breyttar); ${v.gamla} falið`);
  }
})();
