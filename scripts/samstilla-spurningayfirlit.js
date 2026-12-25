// Býr til / uppfærir meta/virkarSpurningar (spurningaID -> verkefniID fyrir virkar spurningar) og
// meta/verkefnayfirlit (öll verkefni án glærutexta).
// Admin-síðan gerir þetta sjálfkrafa þegar hún er opnuð; þetta skripta er fyrir handvirka keyrslu.
// DÝRT: les allan bankann (~10.000 lestrar) og lætur stjórnborðið sækja hann allan aftur (~20.000). Notið skraNyjar í
// verkefnayfirlit.js þegar vitað er hvaða spurningar breyttust.
// Keyrið annars skriftur sem breyta spurningum eða verkefnum - setur líka alltFra í meta/spurningaBreytingar.
const path = require("path");
const admin = require("firebase-admin");
admin.initializeApp({ credential: admin.credential.cert(require(path.join(__dirname, "serviceAccountKey.json"))) });
const db = admin.firestore();
const { skrifaVerkefnayfirlit } = require("./verkefnayfirlit.js");

(async () => {
  const snap = await db.collection("questions").where("active", "==", true).get();
  const spurningar = {};
  snap.docs.sort((a, b) => (a.id < b.id ? -1 : 1)).forEach((d) => {
    if (d.data().verkefniId) spurningar[d.id] = d.data().verkefniId;
  });
  await db.collection("meta").doc("virkarSpurningar").set({ spurningar, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
  console.log(`Yfirlit skráð: ${Object.keys(spurningar).length} virkar spurningar.`);
  const fjoldi = await skrifaVerkefnayfirlit(db, admin.firestore.FieldValue);
  console.log(`Verkefnayfirlit skráð: ${fjoldi} verkefni.`);
  // Skriftur geta breytt mörgum spurningum framhjá breytingaskránni - vafrar admin sækja þá allt upp á nýtt
  // (sjá js/spurningaGeymsla.js).
  const nu = admin.firestore.FieldValue.serverTimestamp();
  await db.collection("meta").doc("spurningaBreytingar").set({ alltFra: nu, uppfaert: nu }, { merge: true });
  console.log("Spurningasafn admin-vafra ógilt (alltFra).");
})();
