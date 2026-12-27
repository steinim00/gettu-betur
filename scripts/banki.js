// Allur spurningabankinn (spurningar og rétt svör) í skrána scripts/banki.json, sem fer aldrei í git.
// NOTIÐ ÞETTA alltaf þegar bera þarf nýjar spurningar saman við bankann eða leita í honum. ALDREI lesa öll söfnin questions/answers:
// það eru ~20.000 lestrar af þeim 50.000 sem má lesa á dag. Hér er lesinn þjappaði pakkinn sem stjórnborðið heldur við
// (sjá js/spurningaGeymsla.js) og svo aðeins það sem breyttist eftir að hann var búinn til: oftast innan við 100 lestrar.
//   cd scripts && node banki.js          skrifar banki.json = [{ id, text, verkefniId, active, svor }]
const fs = require("fs"), path = require("path"), zlib = require("zlib");
const ms = (t) => t?.toMillis?.() || 0;

async function saekjaBanka(db) {
  let lestrar = 1;
  const meta = (await db.doc("meta/spurningaBreytingar").get()).data() || {}, p = meta.pakki;
  if (!p || ms(meta.alltFra) > p.t) throw new Error("Enginn nothæfur pakki. Opnaðu stjórnborðið einu sinni, þá verður hann til. Ekki lesa allan bankann í staðinn.");
  const skjol = await Promise.all(Array.from({ length: p.n }, (_, i) => db.doc(`minnisblod/spurningapakki-${i}`).get()));
  lestrar += p.n;
  if (skjol.some((d) => d.data()?.v !== p.v)) throw new Error("Verið er að skrifa nýjan pakka. Reyndu aftur eftir mínútu.");
  const c = JSON.parse(zlib.gunzipSync(Buffer.concat(skjol.map((d) => Buffer.from(d.data().b)))).toString("utf8"));
  const q = new Map(c.q), a = new Map(c.a), ids = Object.entries(meta.breytt || {}).filter(([, t]) => ms(t) > p.t).map(([id]) => id);
  for (let i = 0; i < ids.length; i += 100) {
    const b = ids.slice(i, i + 100), s = await db.getAll(...b.map((id) => db.doc(`questions/${id}`)), ...b.map((id) => db.doc(`answers/${id}`)));
    b.forEach((id, k) => { const x = s[k], y = s[k + b.length]; if (x.exists) q.set(id, x.data()); else q.delete(id); if (y.exists) a.set(id, y.data().correctAnswers || []); else a.delete(id); });
    lestrar += s.length;
  }
  return { lestrar, l: [...q].map(([id, x]) => ({ id, text: x.text || "", verkefniId: x.verkefniId || "", active: x.active !== false, svor: a.get(id) || [] })) };
}
module.exports = { saekjaBanka };

if (require.main === module) (async () => {
  const admin = require("firebase-admin");
  admin.initializeApp({ credential: admin.credential.cert(require("./serviceAccountKey.json")) });
  const { l, lestrar } = await saekjaBanka(admin.firestore());
  fs.writeFileSync(path.join(__dirname, "banki.json"), JSON.stringify(l));
  console.log(`${l.length} spurningar í scripts/banki.json (${lestrar} lestrar)`);
  process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
