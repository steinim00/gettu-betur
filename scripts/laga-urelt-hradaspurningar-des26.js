// Yfirferð hraðaspurninga (des. 2026): úreltar/rangar staðreyndir lagaðar.
const path = require("path");
const admin = require("firebase-admin");
admin.initializeApp({ credential: admin.credential.cert(require(path.join(__dirname, "serviceAccountKey.json"))) });
const db = admin.firestore();
const FV = admin.firestore.FieldValue;
const HRADA = "nNY4cv1gLiIDGcm9vieu";

// [forskeyti spurninga-ID, nýr texti (eða null), ný svör (eða null)]
const LAGANIR = [
  ["OiAlfj", null, ["berglind ósk guðmundsdóttir", "berglind ósk", "berglind"]], // bæjarstjóri Akureyrar frá júní 2026
  ["GOjggU", null, ["kylian mbappé", "mbappé", "mbappe", "kylian mbappe"]], // Mbappé tók fram úr Klose á HM 2026
  ["o1Q4KJ", "Hver er krónprinsessa Noregs?", ["ingrid alexandra", "ingrid"]], // Hákon varð konungur í ágúst 2026
  ["2mINI5", "Yfir hvaða fyrirtæki er Bogi Nils Bogason forstjóri?", null],
  ["0aEs32", null, ["kína", "kínverjar"]], // Kína hefur verið stærst í gullnámi frá 2007
  ["m9MzdW", "Hver er borgarstjóri New York-borgar?", ["zohran mamdani", "mamdani", "zoran mamdani", "zoran mandani"]],
  ["rXVhqH", "Hvað hét fyrsta plata Stuðmanna, sem kom út árið 1975?", null],
  ["bKu5A1", null, ["sri jayawardenepura kotte", "kotte", "colombo", "columbo"]],
  ["9MIFZ7", null, ["ágústus", "oktavíanus", "októvíanus", "octavianus", "augustus"]]
];

(async () => {
  const q = await db.collection("questions").where("verkefniId", "==", HRADA).get();
  const batch = db.batch();
  const breytt = {};
  for (const [fors, texti, svor] of LAGANIR) {
    const d = q.docs.filter((x) => x.id.startsWith(fors));
    if (d.length !== 1) throw new Error(`${fors}: ${d.length} fundust`);
    const id = d[0].id;
    if (texti) batch.update(d[0].ref, { text: texti });
    if (svor) batch.set(db.doc(`answers/${id}`), { correctAnswers: svor });
    breytt[id] = FV.serverTimestamp();
    console.log(`${id}: ${texti || d[0].data().text}${svor ? " → " + svor.join(" / ") : ""}`);
  }
  batch.set(db.doc("meta/spurningaBreytingar"), { breytt, uppfaert: FV.serverTimestamp() }, { merge: true });
  await batch.commit();
  console.log("Lokið.");
})();
