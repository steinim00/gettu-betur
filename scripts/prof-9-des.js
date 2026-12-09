// Próf 9. des (Google Doc "Próf 8. des" á Drive): persónubundin próf úr sérverkefni 3 - eitt á nemanda, 10 spurningar.
// Sama fyrirkomulag og prof-26-nov.js: tegund "prof", aðeins sýnilegt viðkomandi (leyfdirNotendur), LOKAÐ (active: false)
// þar til admin opnar öll í einu á stjórnborðinu (Yfirlit → Próf → "Opna fyrir öll"); handvirk yfirferð.
// Svörin voru ekki í skjalinu - tekin úr glærunum (data/serverkefni2-glaerur.json).
const path = require("path");
const admin = require("firebase-admin");
admin.initializeApp({ credential: admin.credential.cert(require(path.join(__dirname, "serviceAccountKey.json"))) });
const db = admin.firestore();
const FV = admin.firestore.FieldValue;
const samraema = (t) => t.trim().toLowerCase().replace(/^[\s.,!?;:"'`´()]+|[\s.,!?;:"'`´()]+$/g, "").replace(/\s+/g, " ");

const HOPUR = "prof-9-des";
const HOPUR_HEITI = "Próf 9. des";
const PROF = [
  {
    id: "prof-9des-hekla", uid: "UstjfzH6XGe53zBVhECrcAdEki63", titill: "Próf 9. des – Bækur",
    spurningar: [
      ["Hver skrifaði Lof heimskunnar?", ["Erasmus frá Rotterdam", "Erasmus", "Erasmús"]],
      ["Hvaða franski heimspekingur skrifaði Birtíng?", ["Voltaire"]],
      ["Hver skrifaði Hroka og hleypidóma?", ["Jane Austen", "Austen"]],
      ["Ég er margbúinn að spyrja hver skrifaði Greifann af Monte Cristo án árangurs - en það er samt EKKI þekktasta verk höfundarins, Dumas. Til er annað mun þekktara sem ekki er ólíklegt að þú hafir séð eða lesið í einhverri útgáfu. Hvert er þekktasta verk Dumas?", ["Skytturnar þrjár", "Skytturnar", "Les Trois Mousquetaires", "The Three Musketeers", "Skytturnar 3"]],
      ["Fyrir hvað var Oscar Wilde dæmdur?", ["Samkynhneigð", "Samkynhneigð (ósiðlegt athæfi)", "Ósiðlegt athæfi", "Gross indecency", "Kynvillu", "Fyrir að vera samkynhneigður"]],
      ["Hvaða bók Haseks hefst á orðunum „Þá eru þeir nú búnir að drepa hann Ferdinand okkar,“ sagði þjónustustúlkan?", ["Góði dátinn Svejk", "Svejk", "Góði dátinn Sveik"]],
      ["Hver skrifaði Ódysseif (Ulysses)?", ["James Joyce", "Joyce"]],
      ["Hvað hét fyrsta Bond-bókin? (vísbending: sama nafn og ein myndin)", ["Casino Royale", "Royale spilavítið", "Spilavítið Royale"]],
      ["Hver skrifaði To Kill a Mockingbird?", ["Harper Lee", "Lee"]],
      ["Hver skrifaði Beðið eftir Godot?", ["Samuel Beckett", "Beckett"]]
    ]
  },
  {
    id: "prof-9des-hinrik", uid: "5TkIf8dyi7T3EoAE10na2eR2xLl1", titill: "Próf 9. des – Mannkynssaga",
    spurningar: [
      ["Hvaða ár fór orrustan við Hastings fram?", ["1066"]],
      ["Hvað heitir ritið frá 1215 sem tengist Jóhanni landlausa Englandskonungi og er eitt fyrsta skjalið um mannréttindi?", ["Magna Carta", "Magna Charta"]],
      ["Hvar í Frakklandi var páfinn með aðsetur?", ["Avignon", "Avignón"]],
      ["Hver leiddi 300 Spartverja í orrustunni við Laugaskarð?", ["Leónídas", "Leonidas", "Leónídas konungur"]],
      ["Hvað hét sameinað ríki Danmerkur, Noregs og Svíþjóðar undir Margréti fyrstu?", ["Kalmarsambandið", "Kalmarsamband", "Kalmarbandalagið"]],
      ["Hvaða tvö lönd gerðu með sér Tordesillas-samninginn? (nefndu bæði)", ["Spánn og Portúgal", "Portúgal og Spánn", "Spánn, Portúgal", "Spánverjar og Portúgalar"]],
      ["Hver var fyrsti Rómarkeisarinn til að vera fæddur utan Ítalíu?", ["Kládíus", "Claudius"]],
      ["Í hvaða byggingu varð þýska keisaradæmið til árið 1871?", ["Versalahöll", "Speglasalnum í Versölum", "Speglasal Versalahallar", "Versölum", "Versailles"]],
      ["Hvað heitir mannskæðasta orrusta fyrri heimsstyrjaldar?", ["Orrustan við Somme", "Somme", "Orustan við Somme"]],
      ["Hver var fyrsti forsætisráðherra Indlands?", ["Jawaharlal Nehru", "Nehru"]]
    ]
  },
  {
    id: "prof-9des-julia", uid: "PJmAw5RLfzdrobwL4VZRCfXn4nz2", titill: "Próf 9. des – Vísindasaga",
    spurningar: [
      ["Hver er faðir læknisfræðinnar?", ["Hippókrates", "Hippocrates"]],
      ["Hver útskýrði fyrstur tilvist blóðflokkanna?", ["Karl Landsteiner", "Landsteiner"]],
      ["Hvað hét fyrsta klónaða kindin?", ["Dolly", "Kindin Dolly"]],
      ["Hver uppgötvaði pensilínið fyrir slysni?", ["Alexander Fleming", "Fleming"]],
      ["Hver var fyrstur til að komast að því að jörðin væri hnöttótt?", ["Eratosþenes", "Eratosthenes", "Pýþagóras", "Pythagoras"]],
      ["Hver setti fram sólmiðjukenninguna?", ["Kópernikus", "Nicolas Kópernikus", "Copernicus", "Aristarkus", "Aristarkus frá Samos"]],
      ["Hver setti fram kenninguna um að brautir reikistjarnanna væru sporöskjulaga?", ["Johannes Kepler", "Kepler"]],
      ["Hver er frægasta uppgötvun Foucaults, sem gerði klukkur mun nákvæmari?", ["Foucault-pendúllinn", "Pendúllinn", "Pendúll", "Foucault pendúllinn", "Pendúll Foucaults"]],
      ["Hver uppgötvaði Andrómedustjörnuþokuna?", ["Edwin Hubble", "Hubble"]],
      ["Hvaða stjarnfræðilega fyrirbæri er oft tengt við Stephen Hawking? (fyrirbærið hefur verið notað í Epstein-brandara)", ["Svarthol", "Svartholið", "Svarthol (Hawking-geislun)", "Black hole"]]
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
