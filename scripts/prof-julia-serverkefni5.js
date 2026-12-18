// Próf Júlíu úr flokkunum sem hún valdi sjálf í sérverkefni 5 (myndlist, stjórnmál, vísindi), 5 spurningar
// úr hverjum. Sama fyrirkomulag og prof-9-des.js: tegund "prof", aðeins sýnilegt Júlíu (leyfdirNotendur),
// LOKAÐ (active: false) þar til admin opnar það á stjórnborðinu (Yfirlit → Próf); handvirk yfirferð.
// Spurningarnar byggja á glærunum og æfingaspurningunum í scripts/serverkefni5-gogn.js.
const path = require("path");
const admin = require("firebase-admin");
admin.initializeApp({ credential: admin.credential.cert(require(path.join(__dirname, "serviceAccountKey.json"))) });
const db = admin.firestore();
const FV = admin.firestore.FieldValue;
const samraema = (t) => t.trim().toLowerCase().replace(/^[\s.,!?;:"'`´()]+|[\s.,!?;:"'`´()]+$/g, "").replace(/\s+/g, " ");

const HOPUR = "prof-julia-serverkefni5";
const HOPUR_HEITI = "Próf Júlíu: myndlist, stjórnmál og vísindi";
const PROF = [
  {
    id: "prof-julia-sk5", uid: "PJmAw5RLfzdrobwL4VZRCfXn4nz2", titill: "Próf – Myndlist, stjórnmál og vísindi",
    spurningar: [
      ["Hvaða myndhöggvari gerði styttuna af Ingólfi Arnarsyni á Arnarhóli?", ["Einar Jónsson", "Einar Jónsson frá Galtafelli"]],
      ["Hjá hvaða franska málara lærði Jón Stefánsson í París?", ["Henri Matisse", "Matisse"]],
      ["Hvaða verk Kjarvals prýðir 2000 króna seðilinn?", ["Flugþrá"]],
      ["Hver gerði Sólfarið við Sæbraut?", ["Jón Gunnar Árnason", "Jón Gunnar"]],
      ["Undir hvaða listamannsnafni er Guðmundur Guðmundsson frá Ólafsvík þekktur?", ["Erró", "Ferró"]],
      ["Hvað eru óeirðirnar í Reykjavík 1921, sem líka eru kallaðar Drengsmálið, oftast nefndar?", ["Hvíta stríðið"]],
      ["Hvaða ár var Sjálfstæðisflokkurinn stofnaður?", ["1929"]],
      ["Hver var forsætisráðherra einu utanþingsstjórnar Íslandssögunnar?", ["Björn Þórðarson"]],
      ["Um inngöngu í hvaða bandalag var kosið á Alþingi 30. mars 1949 þegar óeirðir urðu á Austurvelli?", ["NATO", "Atlantshafsbandalagið", "Atlantshafsbandalaginu"]],
      ["Hver var forsætisráðherra lengst allra, frá 1991 til 2004?", ["Davíð Oddsson", "Davíð"]],
      ["Hver var fyrst kvenna til að hljóta nóbelsverðlaun?", ["Marie Curie", "Curie", "Marie Skłodowska-Curie", "Maria Skłodowska"]],
      ["Rannsóknir hvaða ensku konu á DNA nýttu Watson og Crick án þess að hún fengi nóbelsverðlaunin?", ["Rosalind Franklin", "Franklin"]],
      ["Gegn hvaða sjúkdómi þróaði Edward Jenner bólusetningu?", ["Bólusótt", "Bólusóttar", "Bólusótt (stórabóla)", "Stórabóla"]],
      ["Hver er kallaður faðir erfðafræðinnar og gerði tilraunir með baunir?", ["Gregor Mendel", "Mendel"]],
      ["Hvaða ungverski læknir sýndi fram á að handþvottur lækna minnkaði dánartíðni kvenna við fæðingar?", ["Ignaz Semmelweis", "Semmelweis"]]
    ]
  }
];
module.exports = { PROF };

if (require.main === module) (async () => {
  const batch = db.batch();
  const breytt = {};
  for (const p of PROF) {
    batch.set(db.collection("verkefni").doc(p.id), {
      title: p.titill, tegund: "prof", active: false, leyfdirNotendur: [p.uid], slides: [],
      profHopur: HOPUR, profHopurHeiti: HOPUR_HEITI, fjoldiSpurninga: p.spurningar.length, createdAt: FV.serverTimestamp()
    });
    p.spurningar.forEach(([texti, svor], i) => {
      const qid = `${p.id}-${String(i + 1).padStart(2, "0")}`;
      batch.set(db.collection("questions").doc(qid), { text: texti, verkefniId: p.id, active: false, handvirk: true, createdAt: FV.serverTimestamp() });
      batch.set(db.collection("answers").doc(qid), { correctAnswers: [...new Set(svor.map(samraema))] });
      breytt[qid] = FV.serverTimestamp();
    });
    console.log(`${p.titill}: ${p.spurningar.length} spurningar (lokað)`);
  }
  batch.set(db.collection("meta").doc("spurningaBreytingar"), { breytt, uppfaert: FV.serverTimestamp() }, { merge: true });
  await batch.commit();
  console.log("Lokið.");
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
