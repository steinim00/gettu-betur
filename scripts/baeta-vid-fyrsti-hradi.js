// Bætir spurningum úr Google Doc "Fyrsti hraði" (Drive) í Hraðaspurningar. Tvíteknar spurningar (innan skjalsins
// og þær sem voru þegar í safninu: Vífill og Karli, Bjartur í Sumarhúsum, A-D á lyklaborði, Hómer) eru ekki með.
// Texti innan sviga í skjalinu eru minnispunktar þjálfarans og fylgja ekki spurningunum.
// Eyðir líka spurningunni um höfuðborg Sri Lanka (að beiðni þjálfarans).
const path = require("path");
const admin = require("firebase-admin");
admin.initializeApp({ credential: admin.credential.cert(require(path.join(__dirname, "serviceAccountKey.json"))) });
const db = admin.firestore();
const FV = admin.firestore.FieldValue;
const HRADA = "nNY4cv1gLiIDGcm9vieu";

const NYJAR = [
  ["Hver kemur fram í hálfleikssýningu Super Bowl í febrúar 2027?", ["jay-z", "jay z", "jayz", "shawn carter"]],
  ["Hver var forsætisráðherra Breta í aðeins 49 daga?", ["liz truss", "truss", "elizabeth truss"]],
  ["Hver fékk Nóbelsverðlaunin í bókmenntum árið 2016?", ["bob dylan", "dylan"]],
  ["Hver hannaði aðalbyggingu Háskóla Íslands?", ["guðjón samúelsson", "guðjón samúelson"]],
  ["Hver er kvaðratrótin af 49?", ["7", "sjö"]],
  ["Hver er SI-einingin fyrir rafstraum?", ["amper", "amperi", "ampere"]],
  ["Hvaða söngkona gaf út lagið Midnight Sun árið 2025?", ["zara larsson", "zara larson", "larsson"]],
  ["Hvað heitir hafsvæðið sem Íranir eru ýmist með opið eða lokað?", ["hormússund", "hormus", "hormúzsund", "hormuz", "hormússundið"]],
  ["Fyrir hve margar af 115 ákærum var Manchester City sakfellt árið 2026?", ["114"]],
  ["Hver er formaður VR?", ["halla gunnarsdóttir", "halla"]],
  ["Hver er hornasumma þríhyrnings?", ["180", "180 gráður", "180°"]],
  ["Hver er prinsinn af Wales?", ["vilhjálmur", "william", "vilhjálmur prins", "prins vilhjálmur"]],
  ["Í hvaða fylki Bandaríkjanna er borgin New York?", ["new york", "new york-fylki", "new york fylki"]],
  ["Hvaða þáverandi forsætisráðherra sagði „Guð blessi Ísland“?", ["geir h. haarde", "geir haarde", "geir h haarde", "haarde", "geir"]],
  ["Hvaða ár keyptu Bandaríkin Alaska af Rússum?", ["1867"]],
  ["Hver hannaði Þjóðleikhúsið?", ["guðjón samúelsson", "guðjón samúelson"]],
  ["Hvaða litur fæst með því að blanda saman gulum og bláum?", ["grænn", "grænt", "græna"]],
  ["Hvað heitir fyrsti samanbrjótanlegi sími Apple?", ["iphone duo", "iphone dou", "duo"]],
  ["Hver hlaut Nóbelsverðlaunin í bókmenntum árið 2026?", ["anne carson", "carson", "anne carsson"]],
  ["Hvaða lið féll í fyrsta skipti úr efstu deild kvenna í knattspyrnu árið 2026?", ["valur"]],
  ["Hver er hæsti tindur Íslands?", ["hvannadalshnúkur", "hvannadalshnjúkur"]],
  ["Hver kom í opinbera heimsókn til Reykjavíkur í tilefni 200 ára afmælis borgarinnar árið 1986?", ["vigdís finnbogadóttir", "vigdís"]],
  ["Hvað heitir gervigreindarmenni Anthropic?", ["claude"]],
  ["Í hvaða borg fara næstu Ólympíuleikar fram?", ["los angeles", "la", "l.a."]],
  ["Hvað hafa forsetar íslenska lýðveldisins verið margir?", ["7", "sjö"]],
  ["Fyrir hvaða flokk situr Jens Garðar Helgason á þingi?", ["sjálfstæðisflokkinn", "sjálfstæðisflokkurinn", "sjálfstæðisflokk", "sjálfstæðisflokksins"]],
  ["Frá hvaða landi koma Audi-bílar?", ["þýskalandi", "þýskaland"]],
  ["Hvað heitir hlaðvarp Micah Richards, Gary Lineker og Alan Shearer?", ["the rest is football", "rest is football"]],
  ["Hver er sögð vera ættmóðir íslensku mjólkurkýrinnar?", ["huppa", "huppa frá kluftum", "hubba"]],
  ["Hvaða íslenska hljómsveit var önnur vestræna hljómsveitin til að koma opinberlega fram í Kína?", ["strax", "stuðmenn"]]
];

const samr = (t) => t.toLowerCase().replace(/[^a-záðéíóúýþæö0-9 ]/g, "").replace(/\s+/g, " ").trim();

(async () => {
  const til = await db.collection("questions").where("verkefniId", "==", HRADA).get();
  const textar = new Set(til.docs.map((d) => samr(d.data().text)));
  const b = db.batch();
  const breytt = {};
  const yfirlit = {};
  let fjoldi = 0;
  const grunn = Date.now();
  NYJAR.forEach(([texti, svor], i) => {
    if (textar.has(samr(texti))) return console.log("Þegar til:", texti);
    const ref = db.collection("questions").doc();
    b.set(ref, { text: texti, verkefniId: HRADA, active: true, createdAt: admin.firestore.Timestamp.fromMillis(grunn + i * 1000) });
    b.set(db.doc(`answers/${ref.id}`), { correctAnswers: svor });
    breytt[ref.id] = FV.serverTimestamp();
    yfirlit[`spurningar.${ref.id}`] = HRADA;
    fjoldi++;
  });
  // Sri Lanka
  const sri = til.docs.filter((d) => d.id.startsWith("bKu5A1"));
  sri.forEach((d) => {
    b.delete(d.ref);
    b.delete(db.doc(`answers/${d.id}`));
    breytt[d.id] = FV.serverTimestamp();
    yfirlit[`spurningar.${d.id}`] = FV.delete();
    console.log("Eytt:", d.data().text);
  });
  b.update(db.doc("meta/virkarSpurningar"), { ...yfirlit, updatedAt: FV.serverTimestamp() });
  b.set(db.doc("meta/spurningaBreytingar"), { breytt, uppfaert: FV.serverTimestamp() }, { merge: true });
  await b.commit();
  console.log(`Bætt við ${fjoldi} spurningum.`);
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
