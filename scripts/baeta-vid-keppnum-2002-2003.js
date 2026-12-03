// Bætir Gettu betur 2002 og 2003 (RÚV) við "Gamlar keppnir" í Áhugavert efni.
// 2003 er tímasett (birtistFra): nemendur sjá hana frá þriðjudeginum 8. des. 2026 kl. 08:00.
const path = require("path");
const admin = require("firebase-admin");
admin.initializeApp({ credential: admin.credential.cert(require(path.join(__dirname, "serviceAccountKey.json"))) });
const db = admin.firestore();
const TS = admin.firestore.Timestamp;

const KEPPNIR = [
  [2002, "https://www.ruv.is/sjonvarp/spila/gettu-betur-2002/88427/qb9oti", null],
  [2003, "https://www.ruv.is/sjonvarp/spila/gettu-betur-2003/70344/kur943", "2026-12-08T08:00:00Z"]
];

(async () => {
  const til = await db.collection("ahugavert").get();
  const slodir = new Set(til.docs.map((d) => d.data().slod));
  const grunn = Date.now();
  for (const [i, [ar, slod, birtist]] of KEPPNIR.entries()) {
    if (slodir.has(slod)) continue;
    await db.collection("ahugavert").add({
      flokkur: "Gamlar keppnir",
      takn: String(ar),
      titill: String(ar),
      lysing: "",
      slod,
      mynd: `images/ahugavert/ruv-${ar}.jpg`,
      // Tímasett keppni raðast eftir birtingartíma svo hún lendi aftast (nýjust) þegar hún birtist.
      createdAt: birtist ? TS.fromDate(new Date(birtist)) : TS.fromMillis(grunn + i * 1000),
      ...(birtist ? { birtistFra: TS.fromDate(new Date(birtist)) } : {})
    });
    console.log(`Bætti við ${ar}${birtist ? ` (birtist ${birtist})` : ""}`);
  }
})();
