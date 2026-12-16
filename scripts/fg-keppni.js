// FG keppni (hraðaspurningar) úr Google-skjalinu "FG keppni" - sett í keppnir/fg-keppni (Keppni-flipinn á stjórnborðinu).
// Keyra má aftur þegar skjalið breytist: merkingar haldast á spurningum með sama texta.
// "tillaga": svar sem vantaði í skjalið og var bætt við - þjálfarinn staðfestir eða breytir á stjórnborðinu.
// Notkun: NODE_PATH=... node fg-keppni.js
const path = require("path");
const admin = require("firebase-admin");
admin.initializeApp({ credential: admin.credential.cert(require(path.join(__dirname, "serviceAccountKey.json"))) });
const db = admin.firestore();

const HRADI = [
  ["Hver er nýkrýndur heimsmeistari í skák?", "Sinderov"],
  ["Hvert er algengasta frumefnið í andrúmsloftinu?", "Nitur"],
  ["Hver orti Passíusálmana?", "Hallgrímur Pétursson"],
  ["Hver stofnaði Microsoft ásamt Paul Allen?", "Bill Gates"],
  ["Hvað var eina villta spendýrið á Íslandi fyrir landnám?", "Refur (heimskautarefur)", true],
  ["Hver skrifaði bækurnar um Línu langsokk?", "Astrid Lindgren"],
  ["Hver er höfuðborg Kasakstan?", "Astana", true],
  ["Hver var tilkynntur sem nýr forstjóri Landsvirkjunar á dögunum?", "Ásta Fjeldsted"],
  ["Hver er bæjarstjóri Akureyrar?", "Berglind Ósk Guðmundsdóttir", true],
  ["Hver skrifaði Enginn deyr í IKEA sem kom út núna fyrir jólin?", ""],
  ["Hvaða ár var kristni lögtekin á Íslandi?", "Árið 1000 (999 má samþykkja)"],
  ["Hver þjálfar velska knattspyrnuliðið Swansea?", ""],
  ["Hvað heitir kona Ódysseifs sem Anne Hathaway túlkaði í samnefndri mynd?", "Penelópa", true],
  ["Hjá hvaða fyrirtæki er Sigríður Margrét Oddsdóttir forstjóri?", ""],
  ["Hvað heitir nýi stjórnmálaflokkur Jóns Gnarr?", ""],
  ["Hvort telst danski stjórnmálaflokkurinn Venstre vera til hægri eða vinstri á pólitíska ásnum?", "Til hægri", true],
  ["Hverjir eru Íslandsmeistarar kvenna í knattspyrnu?", ""],
  ["Hvar á landinu er póstnúmerið 630?", "Hrísey", true],
  ["Hvaða matvöruverslun hefur verið með lægsta verðið í tvö ár samkvæmt ASÍ?", ""],
  ["Frá hvaða landi kom Frida Kahlo?", "Mexíkó", true],
  ["Í hvaða landi fór Nellikubyltingin fram?", "Portúgal", true],
  ["Hvað hefur kolkrabbi mörg hjörtu?", "Þrjú", true],
  ["Hvaða land á þjóðarlénið .be?", "Belgía", true],
  ["Hvort eru fleiri innan íslam, súnnítar eða sjítar?", "Súnnítar", true],
  ["Hver er guð hafsins í grískri goðafræði?", "Póseidon", true],
  ["Hvað hét eiginkona William Shakespeare?", "Anne Hathaway", true]
];

(async () => {
  const ref = db.doc("keppnir/fg-keppni");
  const til = (await ref.get()).data() || {};
  const merkt = new Map((til.hradi || []).map((s) => [s.texti, s]));
  const hradi = HRADI.map(([texti, svar, tillaga]) => {
    const adur = merkt.get(texti);
    return {
      texti,
      svar: adur && adur.svarBreytt ? adur.svar : svar,
      ...(adur && adur.svarBreytt ? { svarBreytt: true } : {}),
      tillaga: !!tillaga && !(adur && adur.svarBreytt),
      merkt: (adur && adur.merkt) || {}
    };
  });
  await ref.set({
    titill: "FG keppni",
    lid: til.lid || [{ nafn: "Lið 1" }, { nafn: "Lið 2" }],
    hradi,
    createdAt: til.createdAt || admin.firestore.FieldValue.serverTimestamp(),
    uppfaert: admin.firestore.FieldValue.serverTimestamp()
  });
  console.log(`FG keppni: ${hradi.length} hraðaspurningar (${hradi.filter((s) => !s.svar).length} án svars, ${hradi.filter((s) => s.tillaga).length} með tillögu að svari)`);
  process.exit(0);
})();
