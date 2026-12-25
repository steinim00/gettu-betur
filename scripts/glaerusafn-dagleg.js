// Dagleg spurningagerð úr glærusöfnum (frá 20. des. 2026: 5 glærusöfn á dag).
// Spurningarnar eru samdar upp úr texta glæranna og geymdar í scripts/glaerusafn-sp/<slug>.js
// (module.exports = [["Spurning?", ["svar", "afbrigði"]], ...] - bættu nýjum spurningum AFTAST, ID ráðast af röð).
// Fyrir hvert glærusafn verður til verkefnið gs-<slug> (allar glærur + spurningar), með reitinn glaerusafn=<slug>:
// það birtist EKKI í „Í gangi“ hjá nemendum heldur velja þeir það sjálfir í Glærum (＋ Verkefni / ⚡ Hraðapakki),
// eða þjálfarinn fyrir þá í stjórnborðinu (🗂️ Setja glærur). Óskir nemenda um spurningar úr safninu eru merktar afgreiddar.
// Röðin er í scripts/glaerusafn-rod.txt (óskir nemenda ganga fyrir). Keyra má aftur (óbreyttar spurningar haldast).
// Bætist spurningar við safn sem átti þær fyrir fer það í data/glaerusafn/nyjar.json = { slug: { t, eftir } }: spurningar gs-<slug>-NN
// með NN > eftir eru nýjar, og nemendur sem voru byrjaðir á þeim gömlu sjá „Nýjar spurningar“ (vefur/nyjar.js).
// Notkun: NODE_PATH=... node glaerusafn-dagleg.js <slug> [<slug> ...]
//   (uppfærir svo yfirlitsskjölin með skraNyjar og keyrir glaerusafn-spurningar.js)
// KVÓTI: ekki keyra samstilla-spurningayfirlit.js á eftir. Hún les allan bankann (~10.000 lestrar) og lætur stjórnborðið sækja
// hann allan upp á nýtt (~20.000 í viðbót). skraNyjar skráir aðeins það sem breyttist.
const path = require("path");
const fs = require("fs");
const { execFileSync } = require("child_process");

const slugs = process.argv.slice(2);
if (!slugs.length) {
  console.error("Notkun: node glaerusafn-dagleg.js <slug> [<slug> ...]");
  process.exit(1);
}
const gogn = slugs.map((slug) => {
  const deck = JSON.parse(fs.readFileSync(path.join(__dirname, `../data/glaerusafn/${slug}.json`), "utf8"));
  const spurningar = require(`./glaerusafn-sp/${slug}.js`);
  if (!Array.isArray(spurningar) || !spurningar.length) throw new Error(`${slug}: engar spurningar`);
  spurningar.forEach(([t, s], i) => {
    if (typeof t !== "string" || !t.trim() || !Array.isArray(s) || !s.length) throw new Error(`${slug}: spurning ${i + 1} er ógild`);
  });
  const textar = new Set(spurningar.map(([t]) => t));
  if (textar.size !== spurningar.length) throw new Error(`${slug}: tvítekin spurning`);
  return { slug, deck, spurningar };
});

const admin = require("firebase-admin");
admin.initializeApp({ credential: admin.credential.cert(require(path.join(__dirname, "serviceAccountKey.json"))) });
const db = admin.firestore();

const NYJAR = path.join(__dirname, "../data/glaerusafn/nyjar.json");
const nyttSkra = fs.existsSync(NYJAR) ? JSON.parse(fs.readFileSync(NYJAR, "utf8")) : {};
const { skraNyjar } = require("./verkefnayfirlit.js");
const breyttar = {};
const verkefniSafna = JSON.parse(fs.readFileSync(path.join(__dirname, "../data/glaerusafn/spurningaverkefni.json"), "utf8"));

(async () => {
  const notendur = (await db.collection("users").get()).docs;
  for (const { slug, deck, spurningar } of gogn) {
    const ID = `gs-${slug}`;
    const slides = deck.slides.map((s) => ({ title: s.title, body: s.body, image: s.image || "", ...(s.images ? { images: s.images } : {}) }));
    const ref = db.doc(`verkefni/${ID}`);
    const til = await ref.get();
    await ref.set({
      title: deck.titill,
      slides,
      active: true,
      glaerusafn: slug,
      leyfdirNotendur: [],
      createdAt: til.exists ? til.data().createdAt : admin.firestore.Timestamp.now(),
    });
    const fyrir = new Map((await db.collection("questions").where("verkefniId", "==", ID).get()).docs.map((d) => [d.id, d.data()]));
    const grunn = Date.now();
    const batch = db.batch();
    let nyjar = 0;
    spurningar.forEach(([text, svor], i) => {
      const qid = `${ID}-${String(i + 1).padStart(2, "0")}`;
      const f = fyrir.get(qid);
      if (f && f.text === text) return;
      nyjar++;
      breyttar[qid] = ID;
      batch.set(db.doc(`questions/${qid}`), { text, verkefniId: ID, active: true, createdAt: admin.firestore.Timestamp.fromMillis(grunn + i * 1000) });
      batch.set(db.doc(`answers/${qid}`), { correctAnswers: svor.map((x) => String(x).toLowerCase()) });
    });
    await batch.commit();
    if (spurningar.length > fyrir.size && (fyrir.size || (verkefniSafna[slug] || []).some((v) => v !== ID))) {
      nyttSkra[slug] = { t: grunn, eftir: fyrir.size };
      fs.writeFileSync(NYJAR, JSON.stringify(nyttSkra, null, 1) + "\n");
    }
    // Óskir nemenda um spurningar úr þessu glærusafni eru þar með afgreiddar
    const oskir = notendur.filter((u) => {
      const o = (u.data().spurningaOskir || {})[slug];
      return o && !o.afgreitt;
    });
    for (const u of oskir) await u.ref.update(new admin.firestore.FieldPath("spurningaOskir", slug, "afgreitt"), true);
    console.log(`${deck.titill} (${ID}): ${slides.length} glærur, ${spurningar.length} spurningar (${nyjar} nýjar/breyttar)` + (oskir.length ? `, ${oskir.length} ósk(ir) afgreiddar` : ""));
  }
  await skraNyjar(db, admin.firestore, breyttar);
  for (const s of ["glaerusafn-spurningar.js"]) {
    const ut = execFileSync(process.execPath, [path.join(__dirname, s)], { env: process.env, encoding: "utf8" });
    console.log(ut.trim().split("\n").slice(0, 2).join("\n"));
  }
  console.log("Settu í git: scripts/glaerusafn-sp/ og data/glaerusafn/ (spurningar, spurningaverkefni, nyjar)");
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
