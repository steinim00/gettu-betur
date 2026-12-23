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

module.exports = { ...yfirlit, skrifaVerkefnayfirlit };
