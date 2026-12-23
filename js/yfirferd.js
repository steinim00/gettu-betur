// Einkunnagjöf: er svar nemandans rétt? Eina eintakið - notað af js/quiz.js (nemendur), js/admin.js
// (stjórnborð) og skriftum (sjá scripts/hlada-yfirferd.js). Engin Firebase-tenging hér, svo hægt er að
// prófa þetta beint: node --test tests/*.test.mjs
export function samraema(text) {
  return text
    .trim()
    .toLowerCase()
    .replace(/^[\s.,!?;:"'`´()]+|[\s.,!?;:"'`´()]+$/g, "")
    .replace(/\s+/g, " ");
}

// Ritstjórnarfjarlægð (Levenshtein) milli tveggja strengja - notað til að leyfa
// smávægilegar stafsetningarvillur í svörum í stað þess að krefjast nákvæmrar
// stafsetningar á við það sem admin sló inn.
function ritstjornarfjarlaegd(a, b) {
  // Optimal string alignment: eins og venjuleg ritstjórnarfjarlægð en tveir
  // aðliggjandi stafir sem víxlast (t.d. "noble" fyrir "nobel") teljast ein villa.
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const d = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) d[i][0] = i;
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const kostnadur = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + kostnadur);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[m][n];
}

// Orðmyndir talnanna 1-20 (með kynjum þar sem þau eru til) svo "2", "tvö" og
// "tveir" teljist öll sama svarið, hvort sem admin skráði réttu svörin sem
// tölustaf eða orð og hvort sem nemandinn svarar með tölustaf eða orði.
const TOLUORD_1_TIL_20 = {
  1: ["einn", "ein", "eitt"],
  2: ["tveir", "tvær", "tvö"],
  3: ["þrír", "þrjár", "þrjú"],
  4: ["fjórir", "fjórar", "fjögur"],
  5: ["fimm"],
  6: ["sex"],
  7: ["sjö"],
  8: ["átta"],
  9: ["níu"],
  10: ["tíu"],
  11: ["ellefu"],
  12: ["tólf"],
  13: ["þrettán"],
  14: ["fjórtán"],
  15: ["fimmtán"],
  16: ["sextán"],
  17: ["sautján"],
  18: ["átján"],
  19: ["nítján"],
  20: ["tuttugu"]
};
const ORD_TIL_TOLUGILDIS = new Map();
for (const [tala, ordmyndir] of Object.entries(TOLUORD_1_TIL_20)) {
  for (const ord of ordmyndir) ORD_TIL_TOLUGILDIS.set(ord, Number(tala));
}

// Skilar tölugildinu (1-20) sem "svar" vísar til - hvort sem það er skrifað
// sem tölustafur eða orð - eða null ef það er hvorugt.
function tolugildi1til20(svar) {
  if (/^([1-9]|1[0-9]|20)$/.test(svar)) return Number(svar);
  return ORD_TIL_TOLUGILDIS.get(svar) ?? null;
}

// Algeng viðskeyti ákveðins greinis í íslensku (t.d. "ljón" -> "ljónið",
// "vog" -> "vogin", "naut" -> "nautið") - nemendur sleppa oft greininum þó
// svarið sjálft sé rétt. Bara stök orð (ekki orðasambönd) til að lágmarka
// hættu á fölskum jákvæðum - sjá erSvarRett.
// Kenninöfn ("hvers son/dóttir var X" -> "[faðir í eignarfalli]" + "son"/
// "dóttir", t.d. "hámundar" -> "hámundarson") eru nákvæmlega sama mynstur og
// greinisviðskeyti hér - stofn + fast viðskeyti = annað orð - svo þau fá sama
// sanngildisfall.
const AKVEDINN_GREINIR_VIDSKEYTI = [
  "num",
  "unum",
  "anna",
  "nar",
  "nn",
  "inn",
  "ið",
  "in",
  "an",
  "na",
  "nu",
  "ina",
  "inu",
  "ana",
  "una",
  "son",
  "dóttir"
];
function samiStofnMedGreini(a, b) {
  if (a.includes(" ") || b.includes(" ") || a.length < 3) return false;
  if (AKVEDINN_GREINIR_VIDSKEYTI.some((vidskeyti) => a + vidskeyti === b)) return true;
  // Kvenkynsorð á -a fá -u í aukaföllum (kúba/kúbu, elba/elbu, belgía/belgíu).
  return a.length >= 4 && a.endsWith("a") && b === a.slice(0, -1) + "u";
}

// "14. febrúar" og "14 febrúar" eiga að teljast sama svarið - punkturinn sem
// táknar raðtölu (1., 2., 3. ...) í dagsetningum er oft sleppt þegar fólk
// vélritar hratt.
function fjarlaegjaRadtolupunkt(str) {
  return str.replace(/(\d)\.\s/g, "$1 ");
}

// Fjarlægir íslenska/erlenda áherslustafi (á,é,í,ó,ú,ý,ö -> a,e,i,o,u,y,o) svo
// "nikósía"/"nikosia" eða "katmandú"/"kathmandu" teljist sama svarið - fólk
// vélritar oft erlend sérnöfn án áherslumerkja, eða með öðrum ritham en er í
// svargögnunum.
function fjarlaegjaAherslumerki(str) {
  return str.normalize("NFD").replace(/[̀-ͯ]/g, "");
}

// Svar sem inniheldur rétta svarið ORÐRÉTT ásamt í mesta lagi tveimur aukaorðum
// ("hannibal barca" fyrir "hannibal", "14. nóvember 1963" fyrir "1963",
// "gabríel erkiengill" fyrir "gabríel") er rétt - nema nemandinn hafi gefið
// upp tvo kosti ("x eða y") eða neitað ("ekki x").
function innihaldiRettOrd(svar, r) {
  if (r.length < 4) return false;
  const sv = fjarlaegjaAherslumerki(svar).split(" ").filter(Boolean);
  const rv = fjarlaegjaAherslumerki(r).split(" ").filter(Boolean);
  if (rv.length === 0 || sv.length <= rv.length || sv.length > rv.length + 2) return false;
  if (sv.includes("eða") || sv.includes("eda") || sv.includes("ekki")) return false;
  for (let i = 0; i + rv.length <= sv.length; i++) {
    if (rv.every((ord, j) => sv[i + j] === ord)) return true;
  }
  return false;
}

// Svarið má vera í hvaða falli sem er, með eða án ákveðins greinis: orð teljast
// sama orðið ef þau eiga sameiginlegan stofn (>= 3 stafir) og það sem eftir
// stendur af hvoru þeirra er dæmigerð beygingar-/greinisending (eða ekkert).
// Hljóðvarp (a/ö, ó/æ) er jafnað út svo "bók"/"bækur" og "land"/"lönd" teljist
// sama orðið. Svör með tölustöfum verða áfram að vera nákvæm.
const BEYGINGARENDINGAR = new Set([
  "", "a", "i", "u", "s", "r", "n", "ar", "ir", "ur", "um", "ja", "ju", "jum", "na", "nn", "in", "ið",
  "inn", "ins", "inu", "ina", "num", "nu", "ni", "nna", "ana", "anna", "anum", "unum", "inum", "nir",
  "nar", "nnar", "una", "unni", "inni"
]);
function ordastofn(ord) {
  return fjarlaegjaAherslumerki(ord).replace(/[æo]/g, "a");
}
function sammaOrdIOdruFalli(a, b) {
  const x = ordastofn(a);
  const y = ordastofn(b);
  // Mjög stutt svör ("o"/"a" í blóðflokkum) mega ekki renna saman í hljóðvarpsjöfnuninni.
  if (Math.min(x.length, y.length) < 3) return fjarlaegjaAherslumerki(a) === fjarlaegjaAherslumerki(b);
  if (x === y) return true;
  let p = 0;
  while (p < x.length && p < y.length && x[p] === y[p]) p++;
  // Sameiginlegi forhlutinn getur náð inn í endinguna ("bakur"/"bakum"), svo
  // allar mögulegar skiptingar stofns og endingar eru reyndar.
  for (let i = p; i >= 3; i--) {
    if (BEYGINGARENDINGAR.has(x.slice(i)) && BEYGINGARENDINGAR.has(y.slice(i))) return true;
  }
  return false;
}
function samaSvarIOdruFalli(svar, r) {
  const sv = svar.split(" ").filter(Boolean);
  const rv = r.split(" ").filter(Boolean);
  if (sv.length === 0 || sv.length !== rv.length) return false;
  return sv.every((o, i) => (/\d/.test(o) || /\d/.test(rv[i]) ? o === rv[i] : sammaOrdIOdruFalli(o, rv[i])));
}

// --- Svör sem líkjast en eru EKKI sama svarið ---
// Sveigjanleikinn í erSvarRett (stafsetning, fall, greinir) má ekki gera "frakkland" rétt þegar svarið er
// "grikkland". Bættu við línu hér þegar slíkt par finnst; öll svörin í línunni teljast ólík hvert öðru.
// Skrifað með lágstöfum í nefnifalli - fallbeygðar myndir ("frakklandi") eru gripnar líka.
// Nákvæmt svar sem admin hefur skráð sem rétt er ALLTAF rétt, óháð þessum lista.
export const OLIK_SVOR = [
  // Lönd, borgir og staðir
  ["frakkland", "grikkland"],
  ["holland", "pólland"],
  ["ísland", "írland"],
  ["taívan", "taipan"],
  ["mílanó", "míló"],
  ["eystrahorn", "vestrahorn"],
  ["metúsalem", "jerúsalem"],
  ["ísmael", "ísrael"],
  // Frumefni og vísindi
  ["kalín", "kalsín", "natrín"],
  ["kalíum", "kalsíum"],
  ["radon", "radín"],
  ["veðrahvolf", "veðrahvörf"],
  ["heiðhvolf", "miðhvolf"],
  // Reikistjörnur, goð og heimspekingar
  ["plató", "plútó"],
  ["platón", "plúton"],
  // Dýr
  ["langreyður", "sandreyður"],
  ["lígon", "tígon"],
  ["tjaldur", "mjaldur"],
  // Fólk
  ["monet", "manet"],
  ["jón arason", "jón árnason"],
  ["jónas árnason", "jón árnason"],
  ["carl von linné", "carl von linde"],
  ["linné", "linde"],
  ["müller", "miller"],
  // Þjóðir og tungumál
  ["púnverjar", "spánverjar", "ungverjar"],
  ["arabíska", "arameíska"]
];

function samaHeiti(svar, heiti) {
  return fjarlaegjaAherslumerki(svar) === fjarlaegjaAherslumerki(heiti) || samaSvarIOdruFalli(svar, heiti);
}
// Heitið í línunni sem svarið á við: nákvæmt svar gengur fyrir beygðri mynd.
function finnaHeiti(svar, lina) {
  return (
    lina.find((h) => fjarlaegjaAherslumerki(h) === fjarlaegjaAherslumerki(svar)) ?? lina.find((h) => samaHeiti(svar, h))
  );
}

// Rómverskar tölur á eftir nafni ("kristján ix"). Fyrsta orðið telst aldrei tala og "í" er ekki "i".
function romverskarTolur(texti) {
  return texti
    .split(" ")
    .slice(1)
    .map((o) => o.replace(/\.$/, ""))
    .filter((o) => /^(?=[ivx])x{0,3}(ix|iv|v?i{0,3})$/.test(o))
    .join(" ");
}

// "austur-þýskaland"/"vestur-þýskaland", "norður-kórea"/"suður-kórea", "a-vítamín"/"d-vítamín".
function forskeyti(texti) {
  return texti.match(/^(austur|vestur|norður|suður|nordur|sudur|[a-zþæö](?=[- ]))/)?.[0].replace("ð", "d") ?? null;
}

function greinilegaOlik(svar, r) {
  const tolurSvars = romverskarTolur(svar);
  const tolurR = romverskarTolur(r);
  if (tolurSvars && tolurR && tolurSvars !== tolurR) return true;

  const fSvar = forskeyti(svar);
  const fR = forskeyti(r);
  if (fSvar && fR && fSvar !== fR) return true;

  return OLIK_SVOR.some((lina) => {
    const a = finnaHeiti(svar, lina);
    const b = finnaHeiti(r, lina);
    return a !== undefined && b !== undefined && a !== b;
  });
}

// Leyfir svari sem er mjög nálægt (fá stafsetningarvilla) einhverju af réttu
// svörunum að teljast rétt, í stað þess að krefjast nákvæmrar stafsetningar.
// Þolið vex með lengd svarsins - stutt svör þurfa áfram að vera nákvæm.
// Tölugildi eru UNDANSKILIN - þau eiga alltaf að vera nákvæm (sveigjanleikinn
// á eingöngu við stafsetningu, ekki tölur: "20000" á ekki að teljast sama og
// "20001" þó ritstjórnarfjarlægðin sé lítil) - nema töluorð 1-20 (sbr.
// tolugildi1til20 hér fyrir ofan), sem eru jafngild tölustafnum sínum.
export function erSvarRett(svar, rettSvor) {
  if (rettSvor.includes(svar)) return true;
  // Sveigjanleikinn gildir aldrei gagnvart svari sem er greinilega annað (sjá OLIK_SVOR).
  return rettSvor.some((r) => nogulikt(svar, [r]) && !greinilegaOlik(svar, r));
}

function nogulikt(svar, rettSvor) {
  const svarTala = tolugildi1til20(svar);
  if (svarTala !== null && rettSvor.some((r) => tolugildi1til20(r) === svarTala)) return true;

  if (
    rettSvor.some(
      (r) =>
        samiStofnMedGreini(svar, r) ||
        samiStofnMedGreini(r, svar) ||
        samiStofnMedGreini(fjarlaegjaAherslumerki(svar), fjarlaegjaAherslumerki(r)) ||
        samiStofnMedGreini(fjarlaegjaAherslumerki(r), fjarlaegjaAherslumerki(svar))
    )
  )
    return true;

  if (rettSvor.some((r) => fjarlaegjaRadtolupunkt(svar) === fjarlaegjaRadtolupunkt(r))) return true;

  if (rettSvor.some((r) => fjarlaegjaAherslumerki(svar) === fjarlaegjaAherslumerki(r))) return true;

  if (rettSvor.some((r) => samaSvarIOdruFalli(svar, r))) return true;

  if (rettSvor.some((r) => innihaldiRettOrd(svar, r))) return true;

  return rettSvor.some((r) => {
    // Tölugildi eiga að vera nákvæm: sveigjanleikinn nær bara til bókstafanna.
    // "appóllo 11" má vera nálægt "apollo 11" en "20001" er aldrei "20000".
    if (svar.replace(/\D/g, "") !== r.replace(/\D/g, "")) return false;
    const svarFolded = fjarlaegjaAherslumerki(svar);
    const rFolded = fjarlaegjaAherslumerki(r);
    const thol = rFolded.length <= 4 ? 0 : rFolded.length <= 8 ? 1 : 2;
    if (thol === 0) return false;
    if (Math.abs(rFolded.length - svarFolded.length) > thol) return false;
    return ritstjornarfjarlaegd(svarFolded, rFolded) <= thol;
  });
}
