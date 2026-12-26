// Bætir 1.208 nýjum spurningum í Hraðaspurningar (Hraðapakkann). Bíður samþykkis: án --skrifa er aðeins talið, ekkert skrifað.
//   cd scripts && node tvofoldun/hlada-hradaspurningum.js            sýnir kostnaðinn
//   cd scripts && node tvofoldun/hlada-hradaspurningum.js --skrifa   setur þær á síðuna
// KOSTNAÐUR: 2 skrif á spurningu (questions og answers) + 3 yfirlitsskjöl = 2.419 skrif. Lestrar: 141 (yfirlit verkefna).
// Auðkennin eru föst, svo önnur keyrsla býr ekki til tvítekningar (en kostar jafn mörg skrif).
const fs = require("fs"), path = require("path");
const HRADA = "nNY4cv1gLiIDGcm9vieu", SKAMMTUR = 200;
const l = JSON.parse(fs.readFileSync(path.join(__dirname, "hradaspurningar.json"), "utf8"));
console.log(`${l.length} spurningar, ${l.length * 2 + 3} skrif af 20.000 á dag.`);
if (!process.argv.includes("--skrifa")) return console.log("Ekkert skrifað. Bættu við --skrifa til að setja þær á síðuna.");
const admin = require("firebase-admin");
admin.initializeApp({ credential: admin.credential.cert(require("../serviceAccountKey.json")) });
const db = admin.firestore(), { skraNyjar } = require("../verkefnayfirlit.js");
(async () => {
  const grunnur = Date.now();
  for (let i = 0; i < l.length; i += SKAMMTUR) {
    const b = db.batch();
    l.slice(i, i + SKAMMTUR).forEach(({ id, svor, ...q }, n) => {
      b.set(db.doc(`questions/${id}`), { ...q, verkefniId: HRADA, active: true, createdAt: admin.firestore.Timestamp.fromMillis(grunnur + i + n) });
      b.set(db.doc(`answers/${id}`), { correctAnswers: svor });
    });
    await b.commit(); console.log(Math.min(i + SKAMMTUR, l.length), "komnar");
  }
  await skraNyjar(db, admin.firestore, Object.fromEntries(l.map((x) => [x.id, HRADA])));
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
