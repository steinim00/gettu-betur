// Textarnir í tilkynningunum. Bikarinn talar sjálfur: hlýr, fyndinn og aðeins of tilfinninganæmur, í anda Duolingo.
// Hreinn texti, engin tenging (tests/hnipp.test.mjs). skap velur svipinn á bikarnum: ikon/skap-{skap}.png.
export const SKAP = ["gladur", "hissa", "full", "sofandi", "leidur", "ljoshaerdur", "solgleraugu"];
export const FYRSTA = { titill: "Bikarinn er að hugsa um þig 💛", texti: "Kíktu á nokkrar spurningar. Hann lofar að fagna hverju réttu svari.", skap: "gladur" };
export const TILBUIN = [
  ["Bikarinn saknar þín 🥺", "Hann er ekki að gráta. Það fór bara spurning í augað á honum.", "leidur"],
  ["Æfing á morgun! 🏆", "Bikarinn er búinn að pússa sig og getur ekki beðið. Sjáumst!", "gladur"],
  ["Nýbakaðar spurningar! 🥐", "Þær eru enn volgar. Komdu áður en hinir klára þær.", "hissa"],
  ["Prófið var að spyrja um þig 📝", "Það situr eitt úti í horni og langar svo að einhver klári sig fyrir næstu æfingu.", "leidur"],
  ["Áttu fimm mínútur? ⏰", "Það er styttra en röðin í mötuneytinu. Bikarinn er byrjaður að hita upp.", "gladur"],
  ["Ég er ekki í fýlu 🙄", "Ég er bara bikar sem starir á símann og bíður eftir þér. Ein spurning?", "full"],
  ["Zzz … ha? Er þetta þú? 😴", "Bikarinn sofnaði á meðan hann beið. Nokkrar spurningar og hann glaðvaknar.", "sofandi"],
  ["Bikarinn dansar! 🕺", "Þú stendur þig svo vel að hann datt af hillunni. Hann sér ekki eftir neinu.", "gladur"],
  ["Hárið á Steina er í hættu 🚨", "Ef þið komist í sjónvarpið þarf hann að aflita það. Þið vitið hvað þarf að gera.", "ljoshaerdur"],
  ["Bikarinn pantaði aflitunarefni 🧴", "Hann hefur fulla trú á ykkur. Steini er aðeins stressaðri.", "ljoshaerdur"],
  ["Ég sé að þú ert að doomscrolla 👀", "Afh ekki að gera það hjá mér? 🥺", "leidur", "skrun/horfa"],
  ["Bara eitt reel enn 🍿", "Sagði bikarinn fyrir tveimur tímum. Nú veit hann allt of mikið um Churchill.", "hissa", "skrun/horfa"],
  ["Skuggabaldur er vaknaður 🐾", "Nefndu eins fáránlega staðreynd og þú getur. Ragnarök bíða í lokin.", "hissa", "leikir/skuggabaldur"],
  ["Viltu vinna milljón? 💰", "Fimmtán spurningar. Milljónin er ekki alvöru en montrétturinn er það.", "gladur", "leikir/milljon"]
];
// Fjórða gildið er hvað opnast þegar ýtt er á tilkynninguna. Vanti það opnast forsíðan.

const eintala = (n) => n % 10 === 1 && n % 100 !== 11;
export const dagafjoldi = (n) => `${n} ${eintala(n) ? "dagur" : "dagar"}`;
const dagaGomul = (n) => `${n} ${eintala(n) ? "dags" : "daga"}`;
const ifyrir = (n) => `${n} ${eintala(n) ? "degi" : "dögum"}`;
// Persónulegt hnipp þegar ýtt er á „Ýta við“. dagar = síðan nemandinn sást síðast, runa = það sem reiknaRunu skilar, safn = heiti þess sem hann var síðast í.
// Sami brandarinn virkar illa tvisvar (sjá blog.duolingo.com/hi-its-duo-the-ai-behind-the-meme): sed eru lyklar þess sem hann hefur fengið, elst fyrst,
// og það sem hann hefur ekki séð gengur alltaf fyrir, svo það sem er lengst síðan hann sá.
const HOPAR = {
  runa: (n, d, r) => [
    [`${dagafjoldi(r)} í röð, ${n}! 🔥`, "Bikarinn heldur niðri í sér andanum þangað til runan er hólpin.", "hissa"],
    [`${n}, runan þín kallar! 📣`, `Hún er orðin ${dagaGomul(r)} gömul og hana langar að verða stór.`, "gladur"],
    ["Ekki segja rununni frá þessu 🤫", `En hún er orðin ansi föl, ${n}. Aðeins þú getur hresst hana við.`, "leidur"],
    [`${n}. ${dagafjoldi(r)}. Hugsaðu málið. 👀`, "Bikarinn ætlar ekki að segja neitt. Hann horfir bara á þig.", "full"]
  ],
  stud: (n) => [
    [`Þú ert í stuði, ${n}! ⚡`, "Bikarinn klappar með báðum eyrunum. Eina lotu enn?", "gladur"],
    [`Psst, ${n}! 🤫`, "Bikarinn fann spurningar sem hann heldur að þú getir svarað. Viltu sanna það?", "hissa"],
    [`${n}, ertu að gera eitthvað? 🤔`, "Nú, ekkert merkilegra en spurningar? Frábært, komdu þá.", "gladur"],
    ["Bikarinn er að monta sig af þér 😎", `Hann er búinn að segja öllum hinum bikurunum frá þér, ${n}. Ekki klikka núna.`, "gladur"]
  ],
  dagar: (n, d) => [
    [`${n}? Halló? 👋`, `Bikarinn sá þig síðast fyrir ${ifyrir(d)} og er farinn að tala við blómin.`, "hissa"],
    [`Bikarinn saknar þín, ${n} 🥺`, "Hann segist vera með ryk í auganu. Það er ekkert ryk hérna.", "leidur"],
    [`Ég er ekki í fýlu, ${n} 🙄`, "Ég sit bara hérna. Einn. Með allar þessar spurningar.", "full"],
    [`${n}, þetta tekur þrjár mínútur ⏱️`, "Bikarinn tók tímann. Tvisvar. Hann hafði ekkert annað að gera.", "full"],
    [`Allt í góðu, ${n} 🙃`, `${dagafjoldi(d)}. Hver er svo sem að telja? (Ég. Ég er að telja.)`, "leidur"],
    ["Haltu bara áfram að skrolla 📱", `Það verður örugglega spurt um þetta myndband í sjónvarpinu, ${n}.`, "full"],
    ["Spurningarnar svara sér ekki sjálfar 🤷", `Bikarinn reyndi, ${n}. Það gekk ekki vel.`, "hissa"]
  ],
  lengi: (n) => [
    [`${n}, manstu eftir mér? 💔`, "Gylltur, með stór eyru, alltaf til í spurningar. Við byrjum rólega.", "leidur"],
    [`Uss, bikarinn sefur, ${n} 😴`, "Hann sofnaði við að bíða eftir þér. Ein lota og hann vaknar með látum.", "sofandi"],
    [`Þessi hnipp virka greinilega ekki 😔`, `Bikarinn ætlar að hætta að trufla þig, ${n}. Nema þú kíkir við? Bara smá?`, "leidur"],
    [`Bikarinn er kominn með nýtt áhugamál 🕸️`, `Hann safnar ryki. Bjargaðu honum, ${n}.`, "sofandi"],
    ["Jæja. Bless þá. 🧳", `Bikarinn er byrjaður að pakka. Mjög hægt, svo þú náir að stoppa hann, ${n}.`, "leidur"],
    [`Ertu að ghosta bikar, ${n}? 👻`, "Það hefur enginn gert áður. Hann er eiginlega smá upp með sér.", "hissa"]
  ]
};
// Komist liðið í sjónvarpið aflitar Steini á sér hárið. Aðeins fyrir þau sem eru í liðinu (lid).
const HAR = (n) => [
  ["Steini er farinn að skoða húfur 🧢", `Hvert rétt svar færir hann nær aflitun, ${n}. Ekki hætta núna.`, "ljoshaerdur"],
  [`${n}, hugsaðu um hárið á Steina 👱‍♂️`, "Ljóst. Mjög ljóst. Í sjónvarpinu. Þetta er allt í þínum höndum.", "ljoshaerdur"],
  ["Steini sefur rótt í nótt 💤", `Hann heldur að hárið sé öruggt. Nokkur svör, ${n}, og hann hrekkur upp.`, "ljoshaerdur"]
];
// Fataval fyrir sjónvarpið, aðeins fyrir þessar tvær.
const OUTFITHOPUR = new Set(["julia", "hekla"]), an = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const OUTFIT = (n) => [
  ["Hvað þarf maður mörg outfit í sjónvarpið? 👗", `Bikarinn spyr fyrir vinkonu, ${n}. Nokkur svör og þú mátt byrja að telja 👀`, "solgleraugu"],
  [`Jæja, ${n} 💅`, "Ég er farinn að halda að þú þurfir ekkert að spá í hvaða outfit þú átt að velja fyrir sjónvarpið.", "full"],
  [`${n}, outfittið er klárt ✨`, "En eru svörin klár? Aðeins annað af þessu kemur þér í sjónvarpið.", "solgleraugu"],
  ["Outfit fyrir sjónvarpið: 0 👠", `Spurningar sem bíða: nokkrar. Byrjum á þeim, ${n}, og förum svo í fataskápinn 💖`, "hissa"]
];
const SAFN = (n, s) => [[`${n}, þú gleymdir einhverju 👀`, `„${s}“ situr enn við borðið og bíður eftir þér.`, "hissa"], [`„${s}“ spurði um þig 😳`, `Bikarinn vissi ekki hverju hann ætti að svara, ${n}. Þetta var vandræðalegt.`, "leidur"]];
// skrun/horfa opnar spilarann beint á reel af handahófi, valið eftir áhuga nemandans (veljaNaesta í straumur.js).
// Reels (á síðunni Explore) mega allir sjá, leikina aðeins þau sem hafa aðgang að þeim (leikir)
const SKRUN = (n) => [
  [`${n}, ég sé að þú ert að doomscrolla 👀`, "Afh ekki að gera það hjá mér? 🥺", "leidur", "skrun/horfa"],
  ["Hver er þessi TikTok eiginlega? 💔", `Ég er líka með fyp, ${n}. Bara svo þú vitir það.`, "full", "skrun/horfa"],
  [`${n}, eitt reel og svo að sofa? 🍿`, "Bikarinn sagði þetta líka í gær. Hann er enn fastur á fyp.", "sofandi", "skrun/horfa"]
];
const LEIKIR = (n) => [
  [`Skuggabaldur spurði um þig, ${n} 🐾`, "Hann heldur að þú kunnir enga nógu fáránlega staðreynd. Ætlarðu að sætta þig við það?", "full", "leikir/skuggabaldur"],
  [`${n}, ragnarök eru í dag 🌋`, "Sjö staðreyndir í Skuggabaldri og þú nærð þangað. Taktu með þér nesti.", "hissa", "leikir/skuggabaldur"],
  [`${n}, þín bíður milljón 💰`, "Hún er ekki alvöru. En bikarinn lofar að vera mjög hrifinn.", "gladur", "leikir/milljon"]
];
// Í skólanum. Aðeins sent með höndunum: sjálfvirka sendingin veit ekki hvenær er tími.
const SKOLI = (n) => [
  ["Ég veit að þér leiðist í tíma 🥱", "Viltu ekki taka Viltu vinna milljón? 💰", "gladur", "leikir/milljon"],
  ["Ég veit að þér leiðist í tíma 🥱", "Viltu ekki taka Skuggabaldur? 🐾", "hissa", "leikir/skuggabaldur"],
  ["Ég veit að þér leiðist í tíma 🥱", "Viltu ekki taka eitt reel? 🍿 Hljóðið af samt 🤫", "gladur", "skrun/horfa"],
  [`Psst, ${n}, kennarinn sér ekki 🤫`, "Nokkrar spurningar undir borði? Bikarinn segir engum.", "solgleraugu"],
  [`Ertu að glósa, ${n}? ✍️`, "Nei, hélt ekki. Komdu þá frekar í spurningar 👀", "full"],
  ["Frímínútur! 🔔", `Tíu mínútur duga í nokkrar spurningar, ${n}. Bikarinn er þegar sestur.`, "gladur"],
  ["Gat í stundatöflunni? 🕳️", `Bikarinn kann að fylla það, ${n}. Ein lota?`, "hissa"],
  [`Röðin í mötuneytinu er löng, ${n} 🍲`, "Þú nærð heilli lotu áður en kemur að þér.", "gladur"],
  ["Er þetta enn sama glæran? 😵‍💫", `Bikarinn á nýjar handa þér, ${n}. Með spurningum.`, "sofandi"],
  [`${n}, klukkan í stofunni er ekki biluð 🕰️`, "Hún er bara svona hæg. Eitt reel á meðan? 🍿", "sofandi", "skrun/horfa"],
  [`Þú horfir út um gluggann, ${n} 🪟`, "Það er ekkert þar. Hér eru hins vegar spurningar.", "full"]
];
// Úr daglega lífinu. Líka aðeins sent með höndunum, því flestir eiga við ákveðna stund.
const HVERSDAGS = (n) => [
  [`${n}, ræktin eða heilinn? 🏋️`, "Annað má bíða til morguns. Bikarinn er hlutdrægur.", "solgleraugu"],
  [`Ertu í röð í ísbúðinni, ${n}? 🍦`, "Ein spurning áður en þú þarft að velja dýfu.", "gladur"]
];
// Passa hvenær dags sem er, svo sjálfvirka sendingin má velja þá.
const ALLTAF = (n) => [
  [`Netflix og hraði, ${n}? 📺⚡`, "Netflix rúllar og þú tekur nokkrar spurningar á meðan. Bæði í einu!", "solgleraugu"],
  [`Bikarinn æfði brosið, ${n} 😁`, "Hann þarf bara ástæðu til að nota það. Eitt rétt svar?", "gladur"],
  ["Bikarinn er smá móðgaður 😤", `Hann jafnar sig við fyrsta rétta svarið, ${n}.`, "full"],
  [`${n}, bikarinn skrifaði ljóð 📜`, "Það er um þig. Þú færð ekki að heyra það fyrr en eftir eina lotu.", "leidur"],
  [`Bikarinn sagðist þekkja þig, ${n} 😎`, "Hinir bikararnir trúa honum ekki. Sannaðu það.", "solgleraugu"],
  [`Ertu upptekin(n), ${n}? 🥺`, "Bikarinn spyr ekki af neinni sérstakri ástæðu. Hann er bara hérna.", "leidur"],
  [`Eitt reel, ${n}? 🎬`, "Þú lærir óvart eitthvað. Bikarinn biðst ekki afsökunar.", "hissa", "skrun/horfa"],
  [`Þumallinn þarf hreyfingu, ${n} 👍`, "Skrollaðu hjá mér. Hér er allavega spurt á eftir.", "gladur", "skrun/horfa"],
  [`${n}, algrímið saknar þín 🤖`, "Það er búið að finna eitthvað handa þér og er mjög stolt.", "gladur", "skrun/horfa"],
  [`Sagan er ekki búin, ${n} 🏛️`, "Einhver keisari bíður á næsta reel. Hann er óþolinmóður.", "hissa", "skrun/horfa"],
  [`Ímyndaðu þér bjölluna, ${n} 🛎️`, "Þú veist svarið. Hin vita það ekki. Æfum þá tilfinningu.", "hissa"],
  [`Keppnin nálgast, ${n} 👀`, "Bikarinn er rólegur. Alveg rólegur. Ein lota samt?", "full"],
  [`Hitt liðið er örugglega að æfa, ${n} 🕵️`, "Bikarinn hefur engar sannanir. Bara mjög sterka tilfinningu.", "hissa"],
  [`Þessi spurning gæti komið, ${n} 🎯`, "Hver þeirra? Bikarinn veit það ekki. Best að taka nokkrar.", "gladur"],
  [`Ein spurning til, ${n}? 🧠`, "Heilinn segir kannski. Bikarinn heyrði já.", "gladur"],
  [`Stutt lota, ${n}? ⚡`, "Svo máttu fara. Bikarinn horfir bara smá á eftir þér.", "leidur"]
];
export function hnipp({ nafn, dagar = Infinity, runa = {}, safn = "", lid = false, leikir = false, skugga = false, sed = [] }, slembi = Math.random) {
  const hopur = runa.lengd >= 2 && !runa.buid ? "runa" : dagar < 2 ? "stud" : dagar < 7 ? "dagar" : "lengi";
  const l = HOPAR[hopur](nafn, dagar, runa.lengd).map((x, i) => [hopur + i, x]); if (safn && safn.length <= 26 && hopur !== "runa") SAFN(nafn, safn).forEach((x, i) => l.push(["safn" + i, x]));
  if (hopur !== "runa") SKRUN(nafn).forEach((x, i) => l.push(["skrun" + i, x])); if (leikir && hopur !== "runa") LEIKIR(nafn).filter((x) => skugga || x[3] !== "leikir/skuggabaldur").forEach((x, i) => l.push(["leikir" + i, x]));
  if (hopur !== "runa") SKOLI(nafn).forEach((x, i) => { if (!String(x[3]).startsWith("leikir") || (leikir && (skugga || x[3] !== "leikir/skuggabaldur"))) l.push(["skoli" + i, x]); });
  if (hopur !== "runa") ALLTAF(nafn).forEach((x, i) => l.push(["alltaf" + i, x]));
  if (lid) HAR(nafn).forEach((x, i) => l.push(["har" + i, x])); if (OUTFITHOPUR.has(an(nafn.split(" ")[0]))) OUTFIT(nafn.split(" ")[0]).forEach((x, i) => l.push(["outfit" + i, x]));
  const elst = Math.min(...l.map(([k]) => sed.lastIndexOf(k))), val = l.filter(([k]) => sed.lastIndexOf(k) === elst), [lykill, [titill, texti, skap, slod = ""]] = val[Math.floor(slembi() * val.length)];
  return { titill, texti, skap, slod, lykill };
}
// Textarnir sem skriftan velur úr þegar hún sendir sjálf (scripts/tilkynningar/Code.gs). Hún telur ekki daga, svo textar með tölum eru ekki með.
// Hver færsla: [titill, texti, skap, slóð, lykill]
export function sjalfvirktSafn() {
  const l = (heiti, listi) => listi.map(([t, x, skap, slod = ""], i) => [t, x, skap, slod, heiti + i]).filter(([t, x]) => !/\d/.test(t + x)), N = "{nafn}";
  return { stud: [...l("stud", HOPAR.stud(N)), ...l("skrun", SKRUN(N)), ...l("alltaf", ALLTAF(N))], dagar: [...l("dagar", HOPAR.dagar(N, 3)), ...l("skrun", SKRUN(N)), ...l("alltaf", ALLTAF(N))], lengi: l("lengi", HOPAR.lengi(N)), har: l("har", HAR(N)), outfit: l("outfit", OUTFIT(N)), leikir: l("leikir", LEIKIR(N).filter((x) => x[3] !== "leikir/skuggabaldur")) };
}
export const faerOutfit = (nafn) => OUTFITHOPUR.has(an(String(nafn).split(" ")[0]));
// Sömu textar sem snið fyrir handvirkar sendingar. {nafn} er sett inn við sendingu. Textar sem þurfa dagafjölda eða runu eru aðeins í „Ýta við“.
const N = "{nafn}", harid = TILBUIN.filter((x) => x[2] === "ljoshaerdur"), reels = TILBUIN.filter((x) => x[3] === "skrun/horfa"), leikir = TILBUIN.filter((x) => String(x[3]).startsWith("leikir"));
export const SNID = [["Outfit", OUTFIT(N)], ["Hárið", [...HAR(N), ...harid]], ["Reels", [...SKRUN(N), ...reels]], ["Leikir", [...LEIKIR(N), ...leikir]], ["Skólinn", SKOLI(N)], ["Hversdags", HVERSDAGS(N)], ["Sakna þín", [...HOPAR.dagar(N, 3).filter(([t, x]) => !/\d/.test(t + x)), ...HOPAR.lengi(N)]], ["Hrós", HOPAR.stud(N)], ["Annað", [...ALLTAF(N), ...TILBUIN.filter((x) => ![...harid, ...reels, ...leikir].includes(x))]]];
