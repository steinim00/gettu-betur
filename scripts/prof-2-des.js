// Próf 2. des (Google Doc "Próf 2. des" á Drive): persónubundin próf úr sérverkefni 2 - eitt á nemanda, 10 spurningar.
// Sama fyrirkomulag og prof-26-nov.js: tegund "prof", aðeins sýnilegt viðkomandi (leyfdirNotendur), LOKAÐ (active: false)
// þar til admin opnar öll í einu á stjórnborðinu (Yfirlit → Próf → "Opna fyrir öll"); handvirk yfirferð.
// Svörin voru ekki í skjalinu - tekin úr glærunum (data/serverkefni2-glaerur.json).
const path = require("path");
const admin = require("firebase-admin");
admin.initializeApp({ credential: admin.credential.cert(require(path.join(__dirname, "serviceAccountKey.json"))) });
const db = admin.firestore();
const FV = admin.firestore.FieldValue;
const samraema = (t) => t.trim().toLowerCase().replace(/^[\s.,!?;:"'`´()]+|[\s.,!?;:"'`´()]+$/g, "").replace(/\s+/g, " ");

const HOPUR = "prof-2-des";
const HOPUR_HEITI = "Próf 2. des";
const PROF = [
  {
    id: "prof-2des-hekla", uid: "UstjfzH6XGe53zBVhECrcAdEki63", titill: "Próf 2. des – Tónlist",
    spurningar: [
      ["Nefndu annan meðlim Wham! (í lagi að nefna báða)", ["George Michael", "Andrew Ridgeley", "George Michael og Andrew Ridgeley"]],
      ["Hver spilaði bæði á Live Aid í Bretlandi og Live Aid í Bandaríkjunum?", ["Phil Collins", "Collins"]],
      ["Hvaðan er hljómsveitin a-ha?", ["Noregi", "Noregur", "Norsk", "Osló"]],
      ["Í hvaða bresku strákahljómsveit sló Robbie Williams í gegn?", ["Take That"]],
      ["Við hvaða hljómsveit átti Blur í harðri baráttu í „Battle of Britpop“ á 10. áratugnum?", ["Oasis"]],
      ["Í hvaða stúlknasveit sló Beyoncé Knowles í gegn?", ["Destiny's Child", "Destinys Child", "Destiny´s Child"]],
      ["Hvaða tónlistargoðsögn fór með aðalhlutverkið í Crossroads á hátindi ferilsins?", ["Britney Spears", "Britney"]],
      ["Hver var aðalhvatamaðurinn að Live Aid ásamt Midge Ure?", ["Bob Geldof", "Geldof", "Sir Bob Geldof"]],
      ["Hvaða skrautlegi karakter giftist Lisu Marie Presley og Debbie Rowe?", ["Michael Jackson", "Jackson"]],
      ["Hvaða plata var valin besta plata 9. áratugarins (80s) þrátt fyrir að hún kæmi út 1979?", ["London Calling", "London Calling með The Clash"]]
    ]
  },
  {
    id: "prof-2des-hinrik", uid: "5TkIf8dyi7T3EoAE10na2eR2xLl1", titill: "Próf 2. des – Ólympíuleikar",
    spurningar: [
      ["Hver er sagður vera faðir nútímaólympíuleikanna?", ["Pierre de Coubertin", "Coubertin", "de Coubertin"]],
      ["Hver vann fjögur gull á leikunum í Berlín 1936?", ["Jesse Owens", "Owens"]],
      ["Hvað gerði Johnny Weissmuller eftir að sundferlinum lauk?", ["Gerðist leikari", "Leikari", "Lék Tarzan", "Tarzan"]],
      ["Hver vann 5000 m, 10.000 m og maraþonið á ÓL í Helsinki 1952?", ["Emil Zátopek", "Zátopek", "Zatopek", "Emil Zatopek"]],
      ["Hver bætti heimsmetið í langstökki um 55 cm árið 1968?", ["Bob Beamon", "Beamon"]],
      ["Hver á heimsmet kvenna í 100 m og 200 m hlaupi?", ["Florence Griffith-Joyner", "Flo-Jo", "Florence Griffith Joyner", "Griffith-Joyner"]],
      ["Hver hefur unnið til flestra verðlauna á ÓL?", ["Michael Phelps", "Phelps"]],
      ["Hvað var merkilegt við sigurvegarann í maraþoninu í Róm 1960?", ["Hann hljóp berfættur", "Berfættur", "Abebe Bikila hljóp berfættur"]],
      ["Hvaða hryðjuverkasamtök réðust á ísraelska íþróttamenn í München 1972?", ["Svarti september", "Svarta september", "Black September"]],
      ["Hvaða afreksmaður vann fjögur gullverðlaun á ÓL 1984 og vann svo gull á fernum ÓL í langstökki?", ["Carl Lewis", "Lewis"]]
    ]
  },
  {
    id: "prof-2des-julia", uid: "PJmAw5RLfzdrobwL4VZRCfXn4nz2", titill: "Próf 2. des – Listasaga",
    spurningar: [
      ["Hver málaði Dauða Marats í baði?", ["Jacques-Louis David", "David", "Jacques Louis David"]],
      ["Við hvaða liststefnu er Claude Monet oft kenndur?", ["Impressjónisma", "Impressjónismi", "Impressjónisminn", "Impressionismi"]],
      ["Hver gerði myndir af Campbell-súpudósum og Marilyn Monroe?", ["Andy Warhol", "Warhol"]],
      ["Hver málaði Fæðingu Venusar?", ["Sandro Botticelli", "Botticelli"]],
      ["Hvar er Pietà eftir Michelangelo að finna?", ["Í Péturskirkjunni", "Péturskirkjunni í Vatíkaninu", "Péturskirkjan", "Vatíkaninu", "Vatíkanið"]],
      ["Hvaða listamaður varð rúmliggjandi eftir slys og málaði því aðallega sjálfsmyndir?", ["Frida Kahlo", "Kahlo", "Frída Kahlo"]],
      ["Hver þróaði kúbismann ásamt Pablo Picasso?", ["Georges Braque", "Braque"]],
      ["Hver málaði það sem er almennt talið fyrsta abstraktlistaverkið?", ["Wassily Kandinsky", "Kandinsky", "Kandinskí"]],
      ["Frægasta verk Marcel Duchamp er hlutur - hvers konar hlutur?", ["Hlandskál", "Klósett", "Þvagskál", "Fountain"]],
      ["Hvaða listmálari sagði að eitt frægasta verk hans væri innblásið af bráðnandi Camembert-osti?", ["Salvador Dalí", "Dalí", "Dali", "Salvador Dali"]]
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
