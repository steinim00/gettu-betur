// Verkefni Hinriks: Ísland á sumarólympíuleikunum (des. 2026) - Hinrik óskaði eftir spurningum úr glærusafninu
// island-a-sumar-olympiuleikunum (Gettu betur 2018). Allar 25 glærurnar fylgja verkefninu og spurningarnar eru
// samdar eingöngu upp úr texta glæranna, í tímaröð leikanna (1908–2016).
// Spurninga-ID ráðast af röð (hinrik-olympiuleikar-01, -02, ...): bættu nýjum spurningum AFTAST.
// Keyra má aftur (óbreyttar spurningar haldast). Skriftan merkir líka ósk Hinriks afgreidda.
// Notkun: NODE_PATH=... node hinrik-olympiuleikar.js, svo samstilla-spurningayfirlit.js
const path = require("path");

const ID = "hinrik-olympiuleikar";
const SLUG = "island-a-sumar-olympiuleikunum";
const TITILL = "Ísland á sumarólympíuleikunum";
const HINRIK = "5TkIf8dyi7T3EoAE10na2eR2xLl1";

const SPURNINGAR_GRUNNUR = [
  // 1908–1920
  ["Hver var fyrstur Íslendinga til að keppa á ólympíuleikum, í Lundúnum árið 1908?", ["jóhannes jósefsson", "jóhannes á borg", "jóhannes jósepsson"]],
  ["Í hvaða grein keppti Jóhannes Jósefsson á Borg á ólympíuleikunum 1908?", ["grísk-rómversk glíma", "grísk-rómverskri glímu", "grísk rómversk glíma", "glíma", "glímu"]],
  ["Fyrir hönd hvaða lands keppti Jóhannes Jósefsson á ólympíuleikunum 1908?", ["danmörk", "danmerkur", "danir", "dana"]],
  ["Á hvaða ólympíuleikum var íslensk glíma sýningargrein, í eina skiptið í sögunni? (borg og ár)", ["stokkhólmur 1912", "stokkhólmi 1912", "stokkhólmur", "stokkhólmi", "1912"]],
  ["Hvaða spretthlaupari keppti í 200 m hlaupi á ólympíuleikunum í Stokkhólmi 1912?", ["jón halldórsson"]],
  ["Hvaða glímumaður úr sýningarhópnum 1912 keppti líka í grísk-rómverskri glímu?", ["sigurjón pétursson"]],
  ["Von var á hvaða konungi til Íslands árið 1920, sem varð til þess að hætt var við glímusýningu á ólympíuleikunum í Antwerpen?", ["kristján x", "kristján tíundi", "kristján 10", "kristján"]],
  ["Hvaða ljósmyndari, búsettur í Kaupmannahöfn, keppti fyrir Dani í 5000 m hlaupi í Antwerpen 1920?", ["jón kaldal"]],
  ["Hvaða íshokkílið Vestur-Íslendinga stal senunni í fyrstu íshokkíkeppni ólympíuleikanna í Antwerpen 1920?", ["winnipeg falcons", "falcons", "fálkarnir"]],
  ["Hver var fyrirliði Winnipeg Falcons, sem síðar starfaði lengi á Íslandi sem flugmaður?", ["frank fredrickson", "frank frederickson", "fredrickson"]],
  // 1936–1960
  ["Á ólympíuleikunum í hvaða borg árið 1936 kepptu Íslendingar fyrst í hópgrein?", ["berlín", "berlin"]],
  ["Í hvaða hópgrein kepptu Íslendingar fyrst, á ólympíuleikunum 1936?", ["sundknattleik", "sundknattleikur", "sundpóló", "sundpólo", "sundpolo", "vatnapóló"]],
  ["Hver náði bestum árangri Íslendinga í Berlín 1936, þegar hann komst í úrslit í þrístökki?", ["sigurður sigurðsson"]],
  ["Hvaða ár tóku íslenskar konur fyrst þátt í sumarólympíuleikum?", ["1948"]],
  ["Í hvaða grein kepptu fyrstu íslensku konurnar á sumarólympíuleikum, í Lundúnum 1948?", ["sund", "sundi"]],
  ["Hver náði bestum árangri Íslendinga í Lundúnum 1948, þegar hann varð 12. í tugþraut?", ["örn clausen"]],
  ["Hvað hét tvíburabróðir Arnar Clausen, sem keppti í 100 og 200 m hlaupi í Lundúnum 1948?", ["haukur clausen", "haukur"]],
  ["Hver setti Íslandsmet í 10.000 m hlaupi á ólympíuleikunum í Helsinki 1952?", ["kristján jóhannsson"]],
  ["Hvaða stangarstökkvari var meðal keppenda Íslands í Helsinki 1952?", ["torfi bryngeirsson"]],
  ["Hver vann silfurverðlaun í þrístökki á ólympíuleikunum í Melbourne 1956?", ["vilhjálmur einarsson"]],
  ["Hve langt stökk Vilhjálmur Einarsson þegar hann setti ólympíumet í þrístökki í Melbourne 1956?", ["16,25 m", "16,25", "16.25", "16,25m"]],
  ["Frá hvaða landi var þrístökkvarinn Adhemar da Silva, sem sló ólympíumet Vilhjálms Einarssonar 1956?", ["brasilía", "brasilíu", "brasilia"]],
  ["Hvaða stangarstökkvari var skilinn eftir heima 1956, þótt hann hefði náð ólympíulágmarkinu?", ["valbjörn þorláksson"]],
  ["Hve margir íslenskir keppendur fóru á ólympíuleikana í Melbourne 1956?", ["2", "tveir"]],
  ["Hvert er Íslandsmet Vilhjálms Einarssonar í þrístökki, sett á Laugardalsvelli 1960?", ["16,70 m", "16,70", "16.70", "16,7", "16,70m"]],
  ["Í hvaða sæti lenti Vilhjálmur Einarsson í þrístökki á ólympíuleikunum í Róm 1960?", ["5", "5.", "fimmta", "fimmta sæti"]],
  // 1964–1980
  ["Í hvaða grein varð Valbjörn Þorláksson í 12. sæti á ólympíuleikunum í Tókýó 1964?", ["tugþraut", "tugþraut karla"]],
  ["Hver keppti fyrstur Íslendinga í ólympískum lyftingum, í Mexíkóborg 1968?", ["óskar sigurpálsson"]],
  ["Á ólympíuleikunum í hvaða borg var fyrst keppt í handbolta innanhúss, með Ísland meðal þátttökuþjóða?", ["münchen", "munchen", "munich", "1972"]],
  ["Í hvaða sæti endaði íslenska handboltalandsliðið á ólympíuleikunum 1972?", ["12", "12.", "tólfta"]],
  ["Hvaða sundmaður setti Norðurlandamet í 100 m bringusundi 1972 og var valinn íþróttamaður ársins?", ["guðjón guðmundsson"]],
  ["Hver varð fyrst kvenna til að keppa fyrir Ísland í frjálsum íþróttum á sumarólympíuleikum, í hástökki 1972?", ["lára sveinsdóttir"]],
  ["Í hvaða grein kepptu Íslendingar fyrst á ólympíuleikunum í Montreal 1976?", ["júdó", "judo"]],
  ["Hvaða kúluvarpari náði bestum árangri Íslendinga í Montreal 1976 og varð Evrópumeistari innanhúss ári síðar?", ["hreinn halldórsson"]],
  ["Hvaða ólympíuleika sniðgengu Bandaríkin og fleiri þjóðir vegna innrásar Sovétríkjanna í Afganistan, en Íslendingar tóku þátt?", ["moskva 1980", "moskva", "moskvu", "1980"]],
  // 1984–1996
  ["Hvaða júdókappi vann bronsverðlaun í -95 kg flokki á ólympíuleikunum 1984?", ["bjarni friðriksson"]],
  ["Í hvaða borg vann Bjarni Friðriksson bronsverðlaun í júdó árið 1984?", ["los angeles", "la"]],
  ["Hvaða spjótkastari, sonur Vilhjálms Einarssonar, varð í 6. sæti á ólympíuleikunum 1984?", ["einar vilhjálmsson"]],
  ["Hvaða kringlukastari var dæmdur úr leik á ólympíuleikunum 1984 eftir að hafa fallið á lyfjaprófi?", ["vésteinn hafsteinsson"]],
  ["Í hvaða grein kepptu Íslendingar fyrst á ólympíuleikunum í Los Angeles 1984, á 470-tvímenningskænum?", ["siglingar", "siglingum", "kappsiglingar", "kappsiglingum", "siglingu"]],
  ["Hver keppti fyrstur Íslendinga í skotfimi, í Barcelona 1992, og er elsti íslenski keppandinn, 65 ára?", ["carl j. eiríksson", "carl eiríksson", "carl j eiríksson"]],
  ["Hvaða landi var meinuð þátttaka 1992, svo Ísland komst inn í handboltakeppnina í Barcelona?", ["júgóslavía", "júgóslavíu", "jugoslavia"]],
  ["Í hvaða sæti endaði íslenska handboltalandsliðið í Barcelona 1992?", ["4", "4.", "fjórða", "fjórða sæti"]],
  ["Hver keppti fyrstur Íslendinga í fimleikum, á ólympíuleikunum í Atlanta 1996?", ["rúnar alexandersson"]],
  // 2000–2016
  ["Hvaða sundmaður varð fjórði í 200 m baksundi í Sydney 2000, besti árangur íslensks sundmanns á ólympíuleikum?", ["örn arnarson"]],
  ["Hver vann bronsverðlaun í stangarstökki í Sydney 2000, fyrst íslenskra kvenna til að vinna til verðlauna á ólympíuleikum?", ["vala flosadóttir"]],
  ["Hve hátt stökk Vala Flosadóttir þegar hún vann bronsið í Sydney 2000?", ["4,50 m", "4,50", "4.50", "4,5", "4,5 m", "4,50m"]],
  ["Hver varð fimmta í stangarstökki á ólympíuleikunum í Aþenu 2004?", ["þórey edda elíasdóttir", "þórey edda elísdóttir", "þórey edda"]],
  ["Á hvaða áhaldi komst Rúnar Alexandersson í úrslit og varð sjöundi í Aþenu 2004?", ["bogahesti", "bogahestur", "bogahest"]],
  ["Hvaða verðlaun vann íslenska handboltalandsliðið á ólympíuleikunum í Peking 2008?", ["silfur", "silfurverðlaun", "silfrið"]],
  ["Hvaða þjóð sigraði Ísland í úrslitaleik handboltakeppninnar í Peking 2008?", ["frakkland", "frakkar", "frakklandi", "frökkum"]],
  ["Hvaða þjóð vann Ísland í undanúrslitum handboltakeppninnar í Peking 2008?", ["spánn", "spán", "spáni", "spánverjar"]],
  ["Hver þjálfaði silfurlið Íslands í handbolta í Peking 2008?", ["guðmundur guðmundsson", "guðmundur þ. guðmundsson", "guðmundur þórður guðmundsson"]],
  ["Hver komst í úrslit í spjótkasti í Lundúnum 2012 og varð þar 11.?", ["ásdís hjálmsdóttir"]],
  ["Hver varð fyrsti íslenski karlmaðurinn til að keppa í maraþoni á ólympíuleikum, í Lundúnum 2012?", ["kári steinn karlsson", "kári steinn"]],
  ["Hvaða sundkona varð í 6. sæti í 100 m bringusundi í Ríó 2016?", ["hrafnhildur lúthersdóttir"]],
  ["Hvaða íslenska hlaupakona keppti í 800 m hlaupi í Ríó 2016?", ["aníta hinriksdóttir"]],
  ["Hvaða íslenski þjálfari leiddi danska handboltalandsliðið til gullverðlauna í Ríó 2016?", ["guðmundur guðmundsson", "guðmundur þ. guðmundsson", "guðmundur þórður guðmundsson"]],
  ["Hvaða íslenski þjálfari vann bronsverðlaun með þýska handboltalandsliðinu í Ríó 2016?", ["dagur sigurðsson"]],
  ["Hvaða kvennalandslið þjálfaði Þórir Hergeirsson til bronsverðlauna í Ríó 2016?", ["noregs", "noregur", "norska", "norska kvennalandsliðið", "noreg"]],
];

const SPURNINGAR = SPURNINGAR_GRUNNUR.map(([text, svor], i) => ({ qid: `${ID}-${String(i + 1).padStart(2, "0")}`, text, svor }));
module.exports = { SPURNINGAR };

if (require.main === module) {
  const admin = require("firebase-admin");
  admin.initializeApp({ credential: admin.credential.cert(require(path.join(__dirname, "serviceAccountKey.json"))) });
  const db = admin.firestore();
  const g = require(`../data/glaerusafn/${SLUG}.json`);
  const slides = g.slides.map((s) => ({ title: s.title, body: s.body, image: s.image || "", ...(s.images ? { images: s.images } : {}) }));
  (async () => {
    const ref = db.doc(`verkefni/${ID}`);
    const til = await ref.get();
    await ref.set({
      title: TITILL,
      slides,
      active: true,
      serverkefni: true,
      leyfdirNotendur: [HINRIK],
      createdAt: til.exists ? til.data().createdAt : admin.firestore.Timestamp.now(),
    });
    const fyrir = new Map((await db.collection("questions").where("verkefniId", "==", ID).get()).docs.map((d) => [d.id, d.data()]));
    const grunn = Date.now();
    const batch = db.batch();
    let nyjar = 0;
    SPURNINGAR.forEach((q, i) => {
      const f = fyrir.get(q.qid);
      if (f && f.text === q.text) return;
      nyjar++;
      batch.set(db.doc(`questions/${q.qid}`), {
        text: q.text,
        verkefniId: ID,
        active: true,
        createdAt: admin.firestore.Timestamp.fromMillis(grunn + i * 1000),
      });
      batch.set(db.doc(`answers/${q.qid}`), { correctAnswers: q.svor.map((s) => s.toLowerCase()) });
    });
    await batch.commit();
    // Ósk Hinriks um spurningar úr glærusafninu er þar með afgreidd
    await db.doc(`users/${HINRIK}`).update({ [`spurningaOskir.${SLUG}.afgreitt`]: true });
    console.log(`${TITILL}: ${slides.length} glærur, ${SPURNINGAR.length} spurningar (${nyjar} nýjar/breyttar), ósk merkt afgreidd`);
    process.exit(0);
  })().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
