// Textarnir í tilkynningunum. Bikarinn talar sjálfur: hlýr, fyndinn og aðeins of tilfinninganæmur, í anda Duolingo.
// Hreinn texti, engin tenging (tests/hnipp.test.mjs). skap velur svipinn á bikarnum: ikon/skap-{skap}.png.
export const SKAP = ["gladur", "hissa", "full", "sofandi", "leidur"];
export const FYRSTA = { titill: "Bikarinn er að hugsa um þig", texti: "Kíktu í nokkrar spurningar. Hann lofar að fagna hverju réttu svari.", skap: "gladur" };
export const TILBUIN = [
  ["Bikarinn saknar þín", "Hann er ekki að gráta. Það fór bara spurning í augað á honum.", "leidur"],
  ["Æfing á morgun!", "Bikarinn er búinn að pússa sig og getur ekki beðið. Sjáumst!", "gladur"],
  ["Nýbakaðar spurningar!", "Þær eru enn volgar. Komdu áður en hinir klára þær.", "hissa"],
  ["Prófið spurði eftir þér", "Það situr eitt úti í horni og langar svo að einhver klári sig fyrir næstu æfingu.", "leidur"],
  ["Áttu fimm mínútur?", "Það er styttra en röðin í mötuneytinu. Bikarinn er byrjaður að hita upp.", "gladur"],
  ["Ég er ekki í fýlu", "Ég er bara bikar sem starir á símann og bíður eftir þér. Ein spurning?", "full"],
  ["Zzz … ha? Er þetta þú?", "Bikarinn sofnaði á meðan hann beið. Tíu spurningar og hann glaðvaknar.", "sofandi"],
  ["Bikarinn dansar!", "Þú stendur þig svo vel að hann datt af hillunni. Hann sér ekki eftir neinu.", "gladur"]
];

const eintala = (n) => n % 10 === 1 && n % 100 !== 11;
export const dagafjoldi = (n) => `${n} ${eintala(n) ? "dagur" : "dagar"}`;
const ifyrir = (n) => `${n} ${eintala(n) ? "degi" : "dögum"}`;
// Persónulegt hnipp þegar ýtt er á „Ýta við“. dagar = síðan nemandinn sást síðast, runa = það sem reiknaRunu skilar
export function hnipp({ nafn, dagar = Infinity, runa = {} }, slembi = Math.random) {
  const l = runa.lengd >= 2 && !runa.buid ? [
    [`${dagafjoldi(runa.lengd)} í röð, ${nafn}!`, "Bikarinn heldur niðri í sér andanum. Svaraðu tíu spurningum í dag og bjargaðu rununni.", "hissa"],
    [`${nafn}, runan þín kallar!`, `Hún er orðin ${dagafjoldi(runa.lengd)} og vill svo gjarnan verða stærri. Tíu svör og hún er sæl.`, "gladur"]
  ] : dagar < 2 ? [
    [`Þú ert í stuði, ${nafn}!`, "Bikarinn klappar með báðum eyrunum. Eina lotu enn?", "gladur"],
    [`Psst, ${nafn}!`, "Bikarinn fann nokkrar spurningar sem hann heldur að þú getir. Viltu sanna það?", "hissa"]
  ] : dagar < 7 ? [
    [`${nafn}? Halló?`, `Bikarinn sá þig síðast fyrir ${ifyrir(dagar)} og er farinn að tala við blómin. Fimm mínútur?`, "hissa"],
    [`Bikarinn saknar þín, ${nafn}`, "Hann segist vera með ryk í auganu. Nokkrar spurningar myndu alveg bjarga deginum.", "leidur"],
    [`Ég er ekki í fýlu, ${nafn}`, "Ég sit bara hérna. Einn. Með allar þessar spurningar. Kíkirðu við?", "full"]
  ] : [
    [`${nafn}, manstu eftir mér?`, "Gylltur, með stór eyru, alltaf til í spurningar. Komdu, við byrjum rólega.", "leidur"],
    [`Uss, bikarinn sefur, ${nafn}`, "Hann sofnaði við að bíða eftir þér. Ein lota og hann vaknar með látum.", "sofandi"]
  ];
  const [titill, texti, skap] = l[Math.floor(slembi() * l.length)]; return { titill: titill.slice(0, 40), texti, skap };
}
