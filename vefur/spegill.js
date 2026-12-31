// Spegill: hvað spurningahöfundar gætu spurt um, greint út frá eldri spurningum þeirra. Föst gögn í skránni, enginn lestur úr gagnagrunni.
// Nýjar keppnir: bæta spurningunum við þemun (eða nýjum höfundi í HOFUNDAR). Áfengi er sleppt, það kemur ekki í Gettu betur.
const h = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export const HOFUNDAR = [{
  nafn: "Silli", heimild: "Drekktu betur 1158, 15 spurningar",
  still: ["Byrjar á frétt eða afmæli og fer svo aftur í tímann", "Gefur aukavísbendingu: orðaleik, götu eða lag", "Grefur upp gömul blöð", "Notar tóndæmi"],
  themu: [
    { heiti: "Stórafmæli", ur: "Leiðtogafundurinn í Höfða og Stöð 2, bæði 40 ára", gaeti: ["Tyrkjaránið 1627", "Newton d. 1727", "Beethoven d. 1827", "Lindbergh yfir Atlantshafið 1927", "Vefarinn mikli frá Kasmír 1927", "Voyager 1977", "Elvis d. 1977", "Kringlan 1987", "Leifsstöð 1987", "Harry Potter 1997", "iPhone 2007"], glaerur: [["merkileg-artol-i-mannkynssogunni-i", "Ártöl I"], ["merkileg-artol-i-mannkynssogunni-ii", "Ártöl II"]] },
    { heiti: "Íslensk tónlist og ljóð", ur: "Stuðmenn tvisvar, Megas og Steinn Steinarr", gaeti: ["Stuðmenn", "Spilverk þjóðanna", "Megas", "Steinn Steinarr", "Tómas Guðmundsson"], glaerur: [["megas", "Megas"], ["islensk-daegurtonlist-i", "Dægurtónlist"], ["islensk-ljodlist-i", "Ljóðlist"]] },
    { heiti: "Sígild tónlist í tóndæmi", ur: "Holst eða Williams, og verk frá 1921 kennt við ávöxt", gaeti: ["Pláneturnar, Holst", "Ástin á appelsínunum þremur, Prokofiev", "Pétur og úlfurinn", "Árstíðirnar, Vivaldi", "Boléro, Ravel"], glaerur: [["tonskald-i-sigildri-tonlist", "Tónskáld"], ["tonlist-i-kvikmyndum", "Kvikmyndatónlist"]] },
    { heiti: "Fjölmiðlasaga", ur: "Fyrsta kvöld Stöðvar 2 og Heimir Steinsson útvarpsstjóri", gaeti: ["Útvarpið 1930", "Sjónvarpið 1966", "Rás 2 1983", "Bylgjan 1986", "Útvarpsstjórar RÚV"], glaerur: [["dagblod-timarit", "Dagblöð og tímarit"], ["islenskir-sjonvarpsthaettir", "Sjónvarpsþættir"]] },
    { heiti: "Staðir gegnum skáldskap og list", ur: "Suðureyri og Skagen", gaeti: ["Magnús Hj. Magnússon", "Ólafur Kárason Ljósvíkingur", "Skagen-málararnir", "P.S. Krøyer", "Tökustaðir íslenskra þátta"], glaerur: [["islensk-bokmennta-landafraedi", "Bókmenntalandafræði"], ["51-fraegustu-listaverk-sogunnar", "Listaverk"]] },
    { heiti: "Fornöldin", ur: "Catilina og Cíceró", gaeti: ["Cíceró", "Spartakus", "Vercingetorix", "Hannibal", "Brútus"], glaerur: [["keisarar-romar", "Keisarar Rómar"], ["fraegir-hershofdingjar", "Hershöfðingjar"]] },
    { heiti: "Sögupör og leikrit", ur: "Tristan og Ísold, Jeppi á Fjalli", gaeti: ["Rómeó og Júlía", "Abélard og Héloïse", "Holberg", "Pétur Gautur", "Fjalla-Eyvindur"], glaerur: [["islensk-leikhussaga", "Leikhússaga"], ["william-shakespeare", "Shakespeare"]] },
    { heiti: "Nóbelsverðlaun með Íslandstengingu", ur: "Niels Finsen, kveikjan var Anne Carson", gaeti: ["Anne Carson 2026", "Niels Finsen 1903", "Halldór Laxness 1955", "Derek Walcott, Sankti Lúsía"], glaerur: [["nobelsverdlaunahafar-i-bokmenntum-uok", "Nóbel í bókmenntum"]] },
    { heiti: "Stærðfræði", ur: "Frumtölur, og hann nefnir að um þær sé oft spurt", gaeti: ["Goldbach", "Riemann", "Mersenne", "Fibonacci", "Fullkomnar tölur"], glaerur: [["visindasaga-5-staerdfraedi", "Stærðfræði"]] },
    { heiti: "Sjónvarp og bíó", ur: "Chernobyl út frá The Brink of War, Í takt við tímann", gaeti: ["Með allt á hreinu", "Chernobyl", "Jared Harris", "Nýjar myndir um sögulega atburði"], glaerur: [["islensk-kvikmyndasaga", "Íslensk kvikmyndasaga"], ["erlendar-sjonvarpsthattaradir-ii-fra-2000", "Þáttaraðir"]] }
  ]
}];

let valinn = 0;
export const veljaHofund = (i) => { valinn = +i; };
export function spegilSida() {
  const x = HOFUNDAR[valinn] || HOFUNDAR[0];
  return `${HOFUNDAR.length > 1 ? `<div class="flisar" role="group" aria-label="Höfundur">${HOFUNDAR.map((o, i) => `<button data-hofundur="${i}" aria-pressed="${o === x}">${h(o.nafn)}</button>`).join("")}</div>` : ""}<h2>${h(x.nafn)}</h2><p>${h(x.heimild)}</p>
    <ul class="spstill">${x.still.map((s) => `<li>${h(s)}</li>`).join("")}</ul>
    <div class="spnet">${x.themu.map((t) => `<article class="spj spthema"><h3 class="L">${h(t.heiti)}</h3><p>${h(t.ur)}</p><ul>${t.gaeti.map((g) => `<li>${h(g)}</li>`).join("")}</ul><div>${t.glaerur.map(([slug, nafn]) => `<button class="gera" data-slod="glaerur/${h(slug)}">${h(nafn)}</button>`).join("")}</div></article>`).join("")}</div>`;
}
