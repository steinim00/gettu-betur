// Skrifar meta/verkefnayfirlit með sama kóða og vefurinn (js/verkefnayfirlit.js).
const fs = require("fs");
const path = require("path");

const kodi = fs.readFileSync(path.join(__dirname, "..", "js", "verkefnayfirlit.js"), "utf8").replace(/^export /gm, "");
const yfirlit = new Function(kodi + "\nreturn { anGlaera, pakkaVerkefni, vekjaVerkefni, fjoldiGlaera, vantarGlaerur };")();

async function skrifaVerkefnayfirlit(db, FieldValue) {
  const snap = await db.collection("verkefni").get();
  const v = Object.fromEntries(snap.docs.map((d) => [d.id, yfirlit.pakkaVerkefni(d.data())]));
  await db.collection("meta").doc("verkefnayfirlit").set({ v, alltAt: FieldValue.serverTimestamp() });
  return snap.size;
}

// Eftir að spurningum er bætt við eða þeim breytt: { spurningaID: verkefniID }. Bætir þeim í yfirlitsskjal nemenda og í breytingaskrána
// sem stjórnborðið les (js/spurningaGeymsla.js), svo það sæki aðeins þessar spurningar en ekki allt safnið. 2 skrif + yfirlit verkefna.
async function skraNyjar(db, firestore, breyttar) {
  const ids = Object.keys(breyttar), nu = firestore.FieldValue.serverTimestamp();
  if (ids.length) {
    await db.doc("meta/virkarSpurningar").set({ spurningar: breyttar, updatedAt: nu }, { merge: true });
    await db.doc("meta/spurningaBreytingar").set({ breytt: Object.fromEntries(ids.map((id) => [id, nu])), uppfaert: nu }, { merge: true });
  }
  await skrifaVerkefnayfirlit(db, firestore.FieldValue);
}

module.exports = { ...yfirlit, skrifaVerkefnayfirlit, skraNyjar };
