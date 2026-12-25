// Hvaða glærusöfn eru með spurningum? Skrifar data/glaerusafn/spurningar.json = { slug: [titlar verkefna] },
// sem Glærur-flipinn (js/quiz.js) notar fyrir merkið "❓ Spurningar" og hakið "Aðeins með spurningum".
// Glærusafn telst með spurningum ef verkefni með spurningum (ekki próf) notar glærurnar þess: myndaslóð
// glaerusafn/<slug>/ á glærunum, eða minnst 80% glærutitlanna eru í verkefninu. AUKA = handvirk tengsl
// (verkefni sem nota aðeins hluta safnsins eða breytta titla).
// Skrifar líka data/glaerusafn/spurningaverkefni.json = { slug: [ID virkra verkefna] } - hraðapakkinn notar það
// (nemandi/þjálfari setur glærusafn í hraðapakkann: users/{uid}.glaeruHrada.{slug}, sjá js/quiz.js).
// Keyra aftur eftir að verkefni með glærum úr glærusafninu bætist við:
//   NODE_PATH=... node glaerusafn-spurningar.js
const fs = require("fs");
const path = require("path");
const admin = require("firebase-admin");
admin.initializeApp({ credential: admin.credential.cert(require(path.join(__dirname, "serviceAccountKey.json"))) });
const db = admin.firestore();
const D = path.join(__dirname, "../data/glaerusafn");

const AUKA = {
  "keisarar-romar": ["serverkefni3-hinrik"],
  "grisk-romversk-godafraedi": ["julia-gudir"],
  "61-ahrifamestu-kvikmyndir-sogunnar": ["serverkefni-hekla"],
  "51-fraegustu-listaverk-sogunnar": ["serverkefni2-julia"],
  "51-minna-thekkt-verk-i-listasogu-veraldar": ["serverkefni2-julia"],
};
const THROSKULDUR = 0.8;
const stadla = (t) => (t || "").normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim();

(async () => {
  const fj = {};
  // Úr yfirlitsskjalinu (1 lestur) en ekki úr öllum spurningunum (~10.000 lestrar í hvert sinn)
  Object.values((await db.doc("meta/virkarSpurningar").get()).data()?.spurningar || {}).forEach((v) => (fj[v] = (fj[v] || 0) + 1));
  const verkefni = (await db.collection("verkefni").get()).docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((v) => fj[v.id] && v.tegund !== "prof")
    .map((v) => {
      const sofn = new Set();
      (v.slides || []).forEach((s) =>
        [s.image, ...(s.images || [])].forEach((m) => {
          const r = /glaerusafn\/([^/]+)\//.exec(m || "");
          if (r) sofn.add(r[1]);
        })
      );
      return { id: v.id, title: v.title, active: !!v.active, sofn, titlar: new Set((v.slides || []).map((s) => stadla(s.title))) };
    });
  const eftirId = new Map(verkefni.map((v) => [v.id, v]));
  const ut = {};
  const virkIds = {};
  for (const s of JSON.parse(fs.readFileSync(path.join(D, "index.json"))).stokkar) {
    const g = JSON.parse(fs.readFileSync(path.join(D, `${s.slug}.json`)));
    const titlar = g.slides.slice(1).map((x) => stadla(x.title)).filter((x) => x.length > 2);
    const vid = new Set(AUKA[s.slug] || []);
    for (const v of verkefni) {
      const hlutfall = titlar.length ? titlar.filter((t) => v.titlar.has(t)).length / titlar.length : 0;
      if (v.sofn.has(s.slug) || hlutfall >= THROSKULDUR) vid.add(v.id);
    }
    const nofn = [...vid].map((id) => eftirId.get(id)?.title).filter(Boolean);
    if (nofn.length) ut[s.slug] = nofn;
    const virk = [...vid].filter((id) => eftirId.get(id)?.active);
    if (virk.length) virkIds[s.slug] = virk;
  }
  fs.writeFileSync(path.join(D, "spurningar.json"), JSON.stringify(ut, null, 1) + "\n");
  fs.writeFileSync(path.join(D, "spurningaverkefni.json"), JSON.stringify(virkIds, null, 1) + "\n");
  console.log(`${Object.keys(ut).length} glærusöfn með spurningum`);
  Object.entries(ut).forEach(([k, v]) => console.log(" ", k, "←", v.join(" | ")));
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
