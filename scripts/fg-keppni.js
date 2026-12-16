// FG keppni (hraðaspurningar + bjöllu- og vísbendingaspurningar) úr Google-skjalinu "FG keppni" - sett í keppnir/fg-keppni (Keppni-flipinn á stjórnborðinu).
// Keyra má aftur þegar skjalið breytist: merkingar haldast á spurningum með sama texta.
// "tillaga": svar sem vantaði í skjalið og var bætt við. Þjálfarinn staðfesti allar tillögurnar 16. des. (TILLOGUR_STADFESTAR).
// Shakespeare-spurningunni var eytt að ósk þjálfarans. Hraðaspurningarnar eru í slembiröð sem helst við endurkeyrslu.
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
  ["Hver er guð hafsins í grískri goðafræði?", "Póseidon", true]
];

// Bjöllu- og vísbendingaspurningar í röð skjalsins; hopur = hópur í skjalinu (númering byrjar þar upp á nýtt).
// Athugasemdir í hornklofum (t.d. [FSu Borgó 2024]) eru minnispunktar og eru teknar út.
const ADRAR = [
  [1, "Hversu mikið á að virkja hér á landi er umdeildt og kemur reglulega í fréttir. Einn er sá staður sem sumir vilja virkja, og hefur gert það frá 1996 með tilkomu bók einnar sem talaði um nauðsyn þess virkja þennan stað. Sjálfur er spurningahöfundur hugsi hvernig umræddur rithöfundur hyggst virkja staðinn en lítið er um vatnsföll á svæðinu. Grímur Thomsen, sem var fæddur og uppalinn á staðnum, þar sem faðir hans var skólaráðsmaður, fékk jörðina með konungsúrskurði 28. júní 1867 í skiptum fyrir Belgsholt í Borgarfirði og bjó þar og rak bú í tæp þrjátíu ár til æviloka 1896. Rithöfundurinn sem áðan var getið heitir Ástþór Magnússon. Hver er staðurinn?", "Bessastaðir"],
  [2, "Nýlega lést hin gamli lögreglumaðurinn og lífvörður hans Bobby Fischer, hann Sæmi Rokk. Sæmi var maður margra hæfileika, en dansinn var sennilega sá frægasti. Hann dansaði sem dæmi í hinni goðsagnakenndu mynd, Með allt á hreinu. Karekter hans bar nafn á frægri bókmenntapersónu. En það var klassískt orðagrín stuðmanna, en titill lagsins vitnar í sagnorð sem ber svipað heiti og þessi bókmennta karakter. Þessi bókmenntapersóna kom fyrst fram á sjónarsviðið árið 1838 í öðru bindi í þriggja binda riti Charles Dickens. Persónan er ungur drengur sem þarf að díla við lífið, sem reynist þrautinni þyngri sökum þess að peningarnir eru á skornum skammti, enda er hann munaðarlaus. Hver er þessi persóna?", "Óliver Tvist"],
  [2, "Við spyrjum um eina af kostnaðarsömustu verkefnum frá forsetatíð Ronalds Reagan. Það er þekkt undir nafni sem Ted Kennedy uppnefndi það og var þar að vitna í fyrirbæri sem keppendur kannast sennilega frekar við. Það þótti sem sagt mikið aðhlátursefni og er að mörgum talið eitt af misheppnuðu verkefnum Reagan stjórnarinnar. Þó hafa aðrar þjóðir tekið upp samskonar verkefni með ágætum árangri. Má þar nefna Ísreal. Í dag er þetta kallað eldflaugavarnir hér á landi.\n\nLíkt og kom fram áðan gætu keppendur þekkt nafnið annað staðar frá, frá kvikmyndaseríu. Á næsta ári er bæði að koma ný mynd frá þeirri seríu sem og önnur paródían frá Mel Brooks um kvikamyndaseríuna. Hvað heitir þessi fræga kvikmyndasería sem þetta umdeilda verkefni Reagan stjórnarinnar er gjarnan kennt við?", "Star Wars"],
  [3, "Fyrir nokkrum árum var Plútó færður niður í nýjan flokk, dvergreikistjarna, en nú ætlum við að spyrja um eina af reikistjörnum sólkerfisins. Ein þeirra var uppgötvuð á 18. öld og upphaflega kennd við evrópskan konung; hún fékk síðar það heiti sem við þekkjum nú. Reikistjarnan telst til gasrisanna, en lofthjúpur hennar er að mestu vetni og í minna mæli helíum; örlítið metan gefur henni þó áberandi lit. Hún sker sig úr hópi gasrisanna að því leyti að möndulhalli hennar er um 97 gráður. Reikistjarnan er sú kaldasta í sólkerfinu og sú eina sem kennd er við grískan guð. Hver er hún?", "Úranus", true],
  [3, "Við spyrjum um þéttbýlisstað á Íslandi. Hann er með elstu verslunarstöðum landsins og var mikilvæg höfn á tímum einokunarverslunar Dana. Þar stendur enn svart, tjargað bjálkahús sem reist var árið 1777 og er í umsjá Þjóðminjasafnsins. Á staðnum er einnig safn um Íslendinga sem fluttu vestur um haf, og er við hæfi, því Þorfinnur karlsefni, sem sigldi til Vínlands, var úr nágrenninu. Skammt sunnan við staðinn er bærinn Mannskaðahóll, kenndur við enska ránsmenn sem þar voru drepnir árið 1431. Sundlaugin, sem opnuð var árið 2010, þykir ein sú fallegasta á landinu með útsýni yfir Drangey og Málmey. Staðurinn stendur við austanverðan Skagafjörð. Hver er staðurinn?", "Hofsós", true],
  [3, "Ein stysta og jafnframt ein þekktasta Íslendingasagan gerist á Austurlandi. Hún segir frá goða sem bjó á Aðalbóli og hafði svo mikið dálæti á tilteknu goði að hann var við það kenndur. Goðinn átti grip sem hann gaf goðinu hálfan og strengdi þess heit að drepa hvern þann sem riði honum í óleyfi. Smalamaður hans, Einar Þorbjarnarson, braut bannið þegar fé hafði tapast og galt fyrir með lífi sínu. Þorbjörn, faðir Einars, leitaði þá til Sáms frænda síns, sem með hjálp tveggja Vestfirðinga sótti málið á Alþingi. Goðinn var auðmýktur, hann var hengdur upp á hásinunum og gripnum var hrundið fram af hömrum. Eftir það sagðist hann telja það hégóma að trúa á goð. Við spyrjum: hvað nefnist sagan?", "Hrafnkels saga Freysgoða", true],
  [3, "Spurt er um fornaldarmann. Hann var uppi á þriðju öld fyrir Krist og bjó í Sýrakúsu á Sikiley. Sagan segir að konungur borgarinnar hafi beðið hann að kanna hvort gullsmiður hefði svikið silfri í kórónu sem átti að vera úr hreinu gulli. Lausnin kom til hans í baði, þegar hann sá vatnið rísa um leið og hann sökk ofan í það. Hann á þá að hafa hlaupið nakinn um göturnar og hrópað „Evreka!“. Lögmálið um uppdrifskraft er við hann kennt, sem og skrúfa sem enn er notuð til að lyfta vatni. Hann smíðaði hernaðartæki til varnar borginni, en var veginn af rómverskum hermanni þegar Rómverjar tóku hana árið 212 fyrir Krist. Hver var maðurinn?", "Arkímedes", true],
  [3, "Í nóvember 1989 flúði ung kona fótgangandi yfir landamæri í skjóli nætur, aðeins nokkrum vikum áður en Nicolae Ceaușescu var steypt af stóli og tekinn af lífi á jóladag. Hún settist að í Bandaríkjunum og giftist síðar bandarískum ólympíumeistara í sömu íþróttagrein. Á Ólympíuleikunum í Moskvu árið 1980 hafði hún unnið tvenn gullverðlaun, á jafnvægisslá og í gólfæfingum. Frægust er hún þó fyrir leikana fjórum árum fyrr, í Montreal, þar sem hún var aðeins 14 ára. Þar gerðist nokkuð sem skipuleggjendur höfðu ekki talið mögulegt: stigataflan var hönnuð fyrir þrjá tölustafi og því birtist einkunnin hennar á tvíslá sem 1,00. Hún varð nefnilega fyrst allra í sögu Ólympíuleikanna til að fá fullkomna tíu í fimleikum. Hver er hún og frá hvaða landi kom hún upprunulegar frá?", "Nadia Comăneci – Rúmenía", true],
  [3, "Við spyrjum um listamann: Árið 1915, eftir að hernaðaraðgerð sem hann bar ábyrgð á hafði farið hörmulega, sagði hann af sér og leitaði huggunar í olíulitum. Málaralistin varð ævilöng ástríða og hann málaði yfir 500 myndir. Stíll hans var undir sterkum áhrifum frá frönsku impressjónistunum. Hann málaði helst landslag undir berum himni, með djörfum, björtum litum og þykkri, hraðri pensilskrift, og sótti mjög í sólríka birtu Miðjarðarhafsins og Norður-Afríku. Hann skrifaði ritgerð um málaralistina sem dægradvöl og sagðist ætla að verja stórum hluta af fyrstu milljón árum sínum í himnaríki í að mála. Árið 1921 var hann með sýningu í París undir dulnefninu Charles Morin, enda var hann vel þekktur fyrir önnur störf. Hann málaði aðeins eina mynd á stríðsárunum vanna anna sem má rekja til 10. maí 1940, turn Koutoubia-moskunnar í Marrakesh, eftir ráðstefnu í Casablanca 1943. Leikkonan Angelina Jolie eignaðist myndina síðar og seldi hana árið 2021 fyrir um 11,5 milljónir dollara. Hver var listmálarinn?", "Winston Churchill", true],
  [3, "Um aldamótin 1900 starfaði ungur Ítali sem burðarmaður á Savoy-hótelinu í Lundúnum. Þar heillaðist hann af glæsilegum ferðatöskum og leðurvörum efnaðra hótelgesta. Hann sneri heim til Flórens og stofnaði þar lítið leðurvörur verkstæði árið 1921. Eftir seinni heimsstyrjöldina var skortur á hráefni, svo fyrirtækið hóf að nota bambus í handföng á töskum, og varð taskan eitt helsta tákn þess. Í byrjun tíunda áratugarins stóð fyrirtækið illa, meðal annars vegna harðvítugra deilna innan fjölskyldunnar. Árið 1994 var ungur bandarískur hönnuður, Tom Ford, gerður að listrænum stjórnanda, og á tíu árum gerði hann merkið aftur að einu því eftirsóttasta í heimi. Hann hætti árið 2004 til að stofna eigið tískumerki undir eigin nafni. Tískuhúsið er í dag í eigu Kerring samsteypuraninnar og er eitt af stóru krúnudjásnum þess. Hvert er tískuhúsið?", "Gucci", true],
  [4, "Spurt er um orð: Inni í hverju píanói eru tugir slíkra, sem slá á strengina þegar nóta er slegin. Orðið sem við leitum að hefur margvíslega merkingu. Það er líka haft um brött klettabelti í landslagi, og í miðeyra hvers manns er bein sem ber þetta heiti. Það er eitt þriggja smæstu beina líkamans, ásamt steðja og ístaði. Uppboðshaldarar og fundarstjórar nota slíkt áhald til að slá í borðið. Íþróttafélagið í Hveragerði ber þetta nafn. Frægast slíkra áhalda er þó án efa Mjölnir, sem þrumuguðinn Þór átti. Hvert er orðið?", "Hamar", true],
  [4, "Þegar evrópskir sjómenn sáu svarthvíta sjófugla á suðurhveli jarðar á 16. öld gáfu þeir þeim nafn fugls sem þeir þekktu af norðurslóðum, og það nafn festist við þá. Í ádeilusögu franska Nóbelsskáldsins Anatole France frá 1908 skírir nærsýnn trúboði heila byggð af fuglinum sem spurt er um í misgripum fyrir menn. Í barnabókinni The Water-Babies eftir Charles Kingsley hittir aðalpersónan einn slíkan á skeri í Norður-Atlantshafi. Hér á landi kenndi hljómsveit sig við fuglinn í fleirtölu, og sker út af Reykjanesi bar nafn hans. Árið 1971 söfnuðu Íslendingar fé og keyptu uppstoppað eintak af fuglinum á uppboði í Lundúnum. Hver er fuglinn?", "Geirfugl", true],
  [4, "Þarna heyrðum við eitt vinsælasfa lagið í dag með henni Jade. Hún var áður í ækonískri gellu hljómsveit frá síðasta áratug sem hún sló í gegn. Hvaða hljómsveit var það?", "Little Mix", true, { hljod: { youtube: "UEc-oy93lf8", titill: "JADE – Angel Of My Dreams (opinbert myndband, JADEVEVO)", byrja: 0 } }]
];

const TILLOGUR_STADFESTAR = true;
const stokka = (f) => {
  for (let i = f.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [f[i], f[j]] = [f[j], f[i]];
  }
  return f;
};

(async () => {
  const ref = db.doc("keppnir/fg-keppni");
  const til = (await ref.get()).data() || {};
  const merkt = new Map((til.hradi || []).map((s) => [s.texti, s]));
  (til.adrar || []).forEach((sp) => merkt.set(sp.texti, sp));
  const sp = (texti, svar, tillaga, auka = {}) => {
    const adur = merkt.get(texti);
    return {
      texti,
      ...auka,
      svar: adur && adur.svarBreytt ? adur.svar : svar,
      ...(adur && adur.svarBreytt ? { svarBreytt: true } : {}),
      tillaga: !TILLOGUR_STADFESTAR && !!tillaga && !(adur && adur.svarBreytt),
      merkt: (adur && adur.merkt) || {},
      ...(adur && adur.bjalla ? { bjalla: adur.bjalla } : {}),
      // Hljóðdæmi: upphafstíminn sem þjálfarinn stillti heldst.
      ...(auka.hljod ? { hljod: { ...auka.hljod, ...(adur && adur.hljod ? { byrja: adur.hljod.byrja } : {}) } } : {})
    };
  };
  // Slembiröð einu sinni; síðan heldst röðin (nýjar spurningar fara á handahófsstað).
  let hradi = HRADI.map(([texti, svar, tillaga]) => sp(texti, svar, tillaga));
  if (!til.hradiStokkad) stokka(hradi);
  else {
    const rod = new Map((til.hradi || []).map((x, i) => [x.texti, i]));
    const thekktar = hradi.filter((x) => rod.has(x.texti)).sort((a, b) => rod.get(a.texti) - rod.get(b.texti));
    hradi.filter((x) => !rod.has(x.texti)).forEach((x) => thekktar.splice(Math.floor(Math.random() * (thekktar.length + 1)), 0, x));
    hradi = thekktar;
  }
  const adrar = ADRAR.map(([hopur, texti, svar, tillaga, auka]) => sp(texti, svar, tillaga, { hopur, ...(auka || {}) }));
  await ref.set({
    titill: "FG keppni",
    lid: [{ nafn: "MS" }, { nafn: "FG" }],
    hradiStokkad: true,
    hradiSidasta: til.hradiSidasta || {},
    hradi,
    adrar,
    createdAt: til.createdAt || admin.firestore.FieldValue.serverTimestamp(),
    uppfaert: admin.firestore.FieldValue.serverTimestamp()
  });
  console.log(`FG keppni: ${hradi.length} hraðaspurningar, ${adrar.length} bjöllu- og vísbendingaspurningar (${[...hradi, ...adrar].filter((s) => !s.svar).length} án svars, ${[...hradi, ...adrar].filter((s) => s.tillaga).length} með tillögu að svari)`);
  process.exit(0);
})();
