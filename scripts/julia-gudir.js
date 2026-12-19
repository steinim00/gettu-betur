// Verkefni Júlíu: Grísku og rómversku guðirnir (des. 2026).
// Spurningarnar hafa reitinn "undirflokkur" svo Júlía getur í æfingunni valið (sama sía og heimsálfurnar í
// Höfuðborgum heimsins, sjá js/quiz.js): "Grísku guðirnir", "Rómversku guðirnir" eða "Bæði saman"
// (þá er spurt um gríska og rómverska nafnið samtímis, t.d. sjávarguðinn = Póseidon / Neptúnus).
// Glærurnar koma úr glærusafninu grisk-romversk-godafraedi (guðirnir; hetjusögunum sleppt).
// Spurninga-ID ráðast af röð innan hvers hluta (julia-gudir-g01, -r01, -s01): bættu nýjum spurningum AFTAST.
// Keyra má aftur (óbreyttar spurningar haldast). Notkun: NODE_PATH=... node julia-gudir.js, svo samstilla-spurningayfirlit.js
const path = require("path");

const ID = "julia-gudir";
const TITILL = "Grísku og rómversku guðirnir";
const JULIA = "PJmAw5RLfzdrobwL4VZRCfXn4nz2";

const GRISKIR = [
  ["Hver var æðstur guðanna á Ólympusfjalli, þrumuguð með eldingu í hönd?", ["seifur", "seif"]],
  ["Hver var eiginkona og systir Seifs, gyðja kvenna og hjónabands?", ["hera"]],
  ["Hver var guð hafsins, jarðskjálfta og fljóta, með þríforkinn?", ["póseidon", "poseidon", "póseidón"]],
  ["Hver réð ríkjum í dánarheimum, bróðir Seifs?", ["hades", "hadés"]],
  ["Hvaða gyðja visku og skipulags hernaðar spratt fullsköpuð úr höfði Seifs?", ["aþena", "pallas aþena"]],
  ["Hvaða gyðja ástar og fegurðar á að hafa fæðst úr sjávarlöðri?", ["afródíta", "afrodíta"]],
  ["Hver var guð sólar, ljóss og söngva, tvíburabróðir Artemisar?", ["apollon", "appollon", "apollón", "apolló", "appolló"]],
  ["Hver var gyðja veiða, ósnortinnar náttúru og tungls, tvíburasystir Apollons?", ["artemis"]],
  ["Hver var guð stríðsæðis og blóðbaðs, sonur Seifs og Heru?", ["ares"]],
  ["Hver var gyðja akuryrkju og móðir Persefónu?", ["demeter"]],
  ["Hver var guð víns og leiðsluástands, en dýrkun hans þróaðist yfir í leiklist?", ["díónýsus", "díónýsos", "dionysus", "díonýsus"]],
  ["Hver var guð elds, járnsmíða og eldfjalla, ljótur eiginmaður Afródítu?", ["hefestos", "hefaistos", "hefæstos"]],
  ["Hver var sendiboði guðanna, með vængjaða skó og hatt?", ["hermes"]],
  ["Hver var meygyðja arineldsins, stundum talin meðal Ólympusguðanna tólf?", ["hestía", "hestia"]],
  ["Hvaða leiðtogi títananna gleypti börnin sín um leið og þau fæddust?", ["krónos", "kronos"]],
  ["Hvaða títanynja, kona Krónosar, kom Seifi undan með því að láta Krónos gleypa stein?", ["rhea", "rea", "hrea"]],
  ["Hvaða títan stal eldinum frá Seifi og færði mönnunum?", ["prómeþeifur", "prómeþeus", "prometheus", "prómeþeif"]],
  ["Hvaða títan var dæmdur til að bera himinhvelfinguna á herðum sér?", ["atlas"]],
  ["Hvað hét jarðgyðjan, móðir títananna?", ["gaja", "gaia", "gæa"]],
  ["Hver var guð himinsins og faðir títananna, sem Krónos steypti af stóli?", ["úranus", "úranos", "uranus"]],
  ["Hvaða dóttir Demeter dvelur hluta árs í dánarheimum hjá Hades, og þá kemur vetur?", ["persefóna", "persefone", "parsefóna", "persefónu"]],
  ["Hver var ástarguðinn, sonur Afródítu, oftast sýndur sem drengur með vængi?", ["eros"]],
  ["Hver var vængjuð gyðja sigurs sem fylgdi Aþenu hvert fótmál?", ["níke", "nike", "nikê"]],
  ["Hver var guð læknislistarinnar, sonur Apollons, sem læknastafurinn er kenndur við?", ["asklepíos", "asklepios", "æskulápur", "asklepíus"]],
  ["Hver var sólarguðinn sem dró sólina á vagni um himininn, og risinn á Ródos sýndi?", ["helíos", "helios"]],
  ["Hver var gyðja galdra, næturógna og krossgatna?", ["hekata", "hekate"]],
  ["Hvað hét þríhöfða hundurinn sem gætti inngangsins að dánarheimum?", ["kerberos", "kerberus", "cerberus", "kerberós"]],
  ["Hvaða guð hjarða, sonur Hermesar, var hálfur maður og hálf geit?", ["pan"]],
  ["Hver var draumaguðinn sem morfín er nefnt eftir?", ["morfeus", "morpheus", "morfeifur"]],
  ["Hvað nefnist fæða guðanna sem heldur þeim ungum, ásamt nektar?", ["ambrósía", "ambrosía", "ambrosia"]],
  ["Hvaða gyðja ófriðar sendi þrætueplið í brúðkaup Peleifs og Þetisar?", ["eris"]],
  ["Hve margar eru menntagyðjurnar (músurnar)?", ["9", "níu"]],
];

const ROMVERSKIR = [
  ["Hver var æðsti guð Rómverja, konungur guðanna og þrumuguð?", ["júpíter", "jupiter", "júpiter"]],
  ["Hver var drottning rómversku guðanna, kona Júpíters?", ["júnó", "juno"]],
  ["Hver var sjávarguð Rómverja?", ["neptúnus", "neptún", "neptune", "neptunus"]],
  ["Hver var stríðsguð Rómverja, sem rauða reikistjarnan heitir eftir?", ["mars"]],
  ["Hver var rómverska gyðja ástar og fegurðar, sem reikistjarna heitir eftir?", ["venus"]],
  ["Hver var sendiboði rómversku guðanna, sem innsta reikistjarnan heitir eftir?", ["merkúr", "merkúríus", "mercury", "merkur"]],
  ["Hver var rómverska gyðja visku og lista?", ["mínerva", "minerva"]],
  ["Hver var rómverska gyðja veiða og tungls?", ["díana", "diana"]],
  ["Hver var eldsmiður Rómverja, sem enska orðið yfir eldfjall (volcano) er dregið af?", ["vúlkan", "vúlkanus", "vulcan", "vulkan"]],
  ["Hver var rómverska gyðja arineldsins, en hreinar meyjar gættu elds hennar?", ["vesta", "vestía"]],
  ["Hver var rómverska akuryrkjugyðjan, sem enska orðið cereal er dregið af?", ["seres", "ceres"]],
  ["Hver var vínguð Rómverja, einnig kallaður Líber?", ["bakkus", "bakkur", "bacchus", "bakkós"]],
  ["Hvaða rómverski guð, faðir Júpíters, á nafna í reikistjörnunni með hringina?", ["satúrnus", "saturnus", "satúrn"]],
  ["Hvaða rómverski guð alls upphafs var sýndur með tvö andlit?", ["janus"]],
  ["Hvaða mánuður er kenndur við rómverska guðinn Janus?", ["janúar", "janúarmánuður"]],
  ["Hver var rómverska gyðja gæfu og örlaga?", ["fortúna", "fortuna"]],
  ["Hver var rómverska gyðja blóma og frjósemi?", ["flóra", "flora"]],
  ["Hvað hét sólguð Rómverja?", ["sol", "sól", "sól invictus", "sol invictus"]],
  ["Hver var ástarguð Rómverja, sonur Venusar, einnig kallaður Amor?", ["kúpídó", "cupido", "cupid", "amor", "kúpíd"]],
  ["Hver var sigurgyðja Rómverja?", ["viktoría", "victoria", "viktória"]],
  ["Hvaða rómverski skógar- og hjarðguð svipar mjög til gríska guðsins Pans?", ["fánus", "faunus", "fánn"]],
  ["Hvaða sonur Venusar flúði frá Tróju til Ítalíu og var talinn forfaðir Rómverja?", ["eneas", "æneas", "aeneas", "eneasar"]],
  ["Hvað kölluðu Rómverjar jarðgyðjuna, sem merkir einfaldlega jörð?", ["terra", "terra mater", "tellus"]],
  ["Hvað kölluðu Rómverjar guð undirheimanna, sem dvergreikistjarna heitir eftir?", ["plútó", "pluto", "plúto"]],
];

// Bæði saman: spurt um hlutverkið, svarið er bæði gríska og rómverska nafnið (í hvaða röð sem er)
const SAMAN = [
  ["Konungur guðanna og þrumuguð", ["seifur"], ["júpíter", "jupiter"]],
  ["Drottning guðanna og gyðja hjónabands", ["hera"], ["júnó", "juno"]],
  ["Sjávarguðinn", ["póseidon", "poseidon"], ["neptúnus", "neptún"]],
  ["Guð undirheimanna", ["hades"], ["plútó", "pluto"]],
  ["Stríðsguðinn", ["ares"], ["mars"]],
  ["Gyðja ástar og fegurðar", ["afródíta"], ["venus"]],
  ["Sendiboði guðanna", ["hermes"], ["merkúr", "merkúríus"]],
  ["Gyðja visku", ["aþena"], ["mínerva", "minerva"]],
  ["Gyðja veiða og tungls", ["artemis"], ["díana", "diana"]],
  ["Eldsmiðurinn og guð eldfjalla", ["hefestos", "hefaistos"], ["vúlkan", "vúlkanus"]],
  ["Gyðja arineldsins", ["hestía", "hestia"], ["vesta"]],
  ["Gyðja akuryrkju og korns", ["demeter"], ["seres", "ceres"]],
  ["Vínguðinn", ["díónýsus", "díónýsos"], ["bakkus", "bacchus"]],
  ["Ástarguðinn, sonur ástargyðjunnar", ["eros"], ["amor", "kúpídó"]],
  ["Sigurgyðjan", ["níke", "nike"], ["viktoría", "victoria"]],
  ["Títaninn sem gleypti börn sín, faðir konungs guðanna", ["krónos", "kronos"], ["satúrnus", "saturnus"]],
  ["Jarðgyðjan", ["gaja", "gaia"], ["terra"]],
  ["Guð læknislistarinnar", ["asklepíos", "asklepios"], ["æskulápur", "aesculapius", "eskúlapíus"]],
  ["Hálfgeitarguð hjarða og skóga", ["pan"], ["fánus", "faunus"]],
  ["Sólguðinn", ["helíos", "helios"], ["sol", "sól"]],
];

const SKIL = [" / ", "/", " og ", ", ", ",", " ", " & ", " - "];
function samanSvor(gr, rom) {
  const ut = [`${gr[0]} / ${rom[0]}`];
  for (const g of gr) for (const r of rom) for (const s of SKIL) ut.push(`${g}${s}${r}`, `${r}${s}${g}`);
  return [...new Set(ut)];
}

const SPURNINGAR = [
  ...GRISKIR.map(([t, s], i) => ({ qid: `${ID}-g${String(i + 1).padStart(2, "0")}`, text: t, svor: s, undirflokkur: "Grísku guðirnir" })),
  ...ROMVERSKIR.map(([t, s], i) => ({ qid: `${ID}-r${String(i + 1).padStart(2, "0")}`, text: t, svor: s, undirflokkur: "Rómversku guðirnir" })),
  ...SAMAN.map(([hlutverk, gr, rom], i) => ({
    qid: `${ID}-s${String(i + 1).padStart(2, "0")}`,
    text: `${hlutverk}: hvað heitir guðinn hjá Grikkjum og hjá Rómverjum? (bæði nöfnin)`,
    svor: samanSvor(gr, rom),
    undirflokkur: "Bæði saman",
  })),
];
module.exports = { SPURNINGAR };

if (require.main === module) {
  const admin = require("firebase-admin");
  admin.initializeApp({ credential: admin.credential.cert(require(path.join(__dirname, "serviceAccountKey.json"))) });
  const db = admin.firestore();
  const g = require("../data/glaerusafn/grisk-romversk-godafraedi.json");
  // Titilglæra, títanir, Ólympusguðir og smærri guðir (0–32) og rómversku guðirnir (75–78); hetjusögunum sleppt
  const slides = [...g.slides.slice(0, 33), ...g.slides.slice(75)].map((s) => ({
    title: s.title,
    body: s.body,
    image: s.image || "",
    ...(s.images ? { images: s.images } : {}),
  }));
  (async () => {
    const ref = db.doc(`verkefni/${ID}`);
    const til = await ref.get();
    await ref.set({
      title: TITILL,
      slides,
      active: true,
      serverkefni: true,
      leyfdirNotendur: [JULIA],
      createdAt: til.exists ? til.data().createdAt : admin.firestore.Timestamp.now(),
    });
    const fyrir = new Map((await db.collection("questions").where("verkefniId", "==", ID).get()).docs.map((d) => [d.id, d.data()]));
    const grunn = Date.now();
    const batch = db.batch();
    let nyjar = 0;
    SPURNINGAR.forEach((q, i) => {
      const f = fyrir.get(q.qid);
      if (f && f.text === q.text && f.undirflokkur === q.undirflokkur) return;
      nyjar++;
      batch.set(db.doc(`questions/${q.qid}`), {
        text: q.text,
        verkefniId: ID,
        active: true,
        undirflokkur: q.undirflokkur,
        createdAt: admin.firestore.Timestamp.fromMillis(grunn + i * 1000),
      });
      batch.set(db.doc(`answers/${q.qid}`), { correctAnswers: q.svor.map((s) => s.toLowerCase()) });
    });
    await batch.commit();
    const talning = SPURNINGAR.reduce((m, q) => ((m[q.undirflokkur] = (m[q.undirflokkur] || 0) + 1), m), {});
    console.log(`${TITILL}: ${slides.length} glærur, ${SPURNINGAR.length} spurningar (${nyjar} nýjar/breyttar)`, talning);
    process.exit(0);
  })().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
