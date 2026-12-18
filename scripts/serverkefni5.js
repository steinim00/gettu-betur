// Sérverkefni 5 (des. 2026, að ósk Júlíu): fjögur verkefni - myndlist, stjórnmál, vísindi og Girls just wanna have fun - hvert með glærum úr
// glærusafninu og 15 spurningum (gögn í serverkefni5-gogn.js). Sérverkefni 4 er látið halda sér.
// Keyra má aftur (sama skjal-ID = uppfærsla; óbreyttar spurningar haldast).
// Notkun: NODE_PATH=... node serverkefni5.js   (keyrðu svo samstilla-spurningayfirlit.js)
const path = require("path");
const admin = require("firebase-admin");
admin.initializeApp({ credential: admin.credential.cert(require(path.join(__dirname, "serviceAccountKey.json"))) });
const db = admin.firestore();
const { VERKEFNI } = require("./serverkefni5-gogn.js");
const JULIA = "PJmAw5RLfzdrobwL4VZRCfXn4nz2";

const glaerurUr = (slugs) =>
  slugs.flatMap((slug) => {
    const g = require(`../data/glaerusafn/${slug}.json`);
    return g.slides.map((s) => ({ title: s.title, body: s.body, image: s.image || "", ...(s.images ? { images: s.images } : {}) }));
  });

(async () => {
  const grunn = Date.now();
  for (const v of VERKEFNI) {
    const id = `serverkefni5-julia-${v.efni}`;
    const ref = db.doc(`verkefni/${id}`);
    const tilV = await ref.get();
    const slides = v.glaerur ? v.glaerur(glaerurUr(v.glaerusofn)) : glaerurUr(v.glaerusofn);
    await ref.set({
      title: v.title,
      slides,
      active: true,
      serverkefni: true,
      leyfdirNotendur: [JULIA],
      createdAt: tilV.exists ? tilV.data().createdAt : admin.firestore.Timestamp.now()
    });
    const til = new Map((await db.collection("questions").where("verkefniId", "==", id).get()).docs.map((d) => [d.id, d.data().text]));
    const batch = db.batch();
    let nyjar = 0;
    v.spurningar.forEach(([texti, svor], i) => {
      const qid = `${id}-${String(i + 1).padStart(2, "0")}`;
      if (til.get(qid) === texti) return;
      nyjar++;
      batch.set(db.doc(`questions/${qid}`), { text: texti, verkefniId: id, active: true, createdAt: admin.firestore.Timestamp.fromMillis(grunn + i * 1000) });
      batch.set(db.doc(`answers/${qid}`), { correctAnswers: svor.map((s) => s.toLowerCase()) });
    });
    await batch.commit();
    console.log(`${v.title}: ${slides.length} glærur, ${v.spurningar.length} spurningar (${nyjar} nýjar/breyttar)`);
  }
})();
