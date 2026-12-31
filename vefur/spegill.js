// Spegill: hvað spurningahöfundar gætu spurt um, greint út frá eldri spurningum þeirra. Föst gögn í skránni, enginn lestur úr gagnagrunni.
// Nýjar keppnir: bæta spurningunum við þemun (eða nýjum höfundi í HOFUNDAR). Áfengi er sleppt, það kemur ekki í Gettu betur.
const h = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export const HOFUNDAR = [{
  nafn: "Silli", heimild: "Drekktu betur 1158, 15 spurningar",
  still: [["📰", "Frétt eða afmæli, svo aftur í tímann"], ["🔑", "Aukavísbending: orðaleikur, gata eða lag"], ["🗞️", "Gömul blöð"], ["🎵", "Tóndæmi"]],
  themu: [
    { heiti: "Stórafmæli", breitt: true, ur: "Leiðtogafundurinn í Höfða og Stöð 2, bæði 40 ára", gaeti: [["Tyrkjaránið 1627", "islandssagan-874-1900:32", "400 ár"], ["Newton d. 1727", "50-ahrifamiklir-einstakliingar-i-sogunni:25", "300 ár"], ["Beethoven d. 1827", "50-ahrifamiklir-einstakliingar-i-sogunni:32", "200 ár"], ["Lindbergh yfir Atlantshafið 1927", "landkonnudir:32", "100 ár"], "Vefarinn mikli frá Kasmír 1927", ["Voyager 1977", "stjornufraedi-2-konnun-geimsins:19", "50 ár"], ["Elvis d. 1977", "erlend-daegurlog-2-1950-1960:12", "50 ár"], "Kringlan 1987", "Leifsstöð 1987", ["Harry Potter 1997", "harry-potter-glosur:22", "30 ár"], ["iPhone 2007", "100-fraegar-uppfinningar:98", "20 ár"]], glaerur: [["merkileg-artol-i-mannkynssogunni-i", "Ártöl I"], ["merkileg-artol-i-mannkynssogunni-ii", "Ártöl II"]] },
    { heiti: "Íslensk tónlist og ljóð", ur: "Stuðmenn tvisvar, Megas og Steinn Steinarr", gaeti: [["Stuðmenn", "islensk-daegurtonlist-i:47", "", "vid"], "Spilverk þjóðanna", ["Megas", "islensk-daegurtonlist-i:36"], ["Steinn Steinarr", "islensk-bokmenntasaga-ii-1850-1945:32"], ["Tómas Guðmundsson", "islensk-bokmennta-landafraedi:2"]], glaerur: [["megas", "Megas"], ["islensk-daegurtonlist-i", "Dægurtónlist"], ["islensk-ljodlist-i", "Ljóðlist"]] },
    { heiti: "Sígild tónlist í tóndæmi", ur: "Holst eða Williams, og verk frá 1921 kennt við ávöxt", gaeti: [["Pláneturnar, Holst", "tonskald-i-sigildri-tonlist:48"], ["Ástin á appelsínunum þremur, Prokofiev", "tonskald-i-sigildri-tonlist:50"], "Pétur og úlfurinn", ["Árstíðirnar, Vivaldi", "tonskald-i-sigildri-tonlist:3"], ["Boléro, Ravel", "tonskald-i-sigildri-tonlist:47"]], glaerur: [["tonskald-i-sigildri-tonlist", "Tónskáld"], ["tonlist-i-kvikmyndum", "Kvikmyndatónlist"]] },
    { heiti: "Fjölmiðlasaga", ur: "Fyrsta kvöld Stöðvar 2 og Heimir Steinsson útvarpsstjóri", gaeti: [["Útvarpið 1930", "opinberar-stofnanir:27", "", "merki"], ["Sjónvarpið 1966", "opinberar-stofnanir:30", "", "merki"], "Rás 2 1983", "Bylgjan 1986", ["Útvarpsstjórar RÚV", "opinberar-stofnanir:28"]], glaerur: [["dagblod-timarit", "Dagblöð og tímarit"], ["islenskir-sjonvarpsthaettir", "Sjónvarpsþættir"]] },
    { heiti: "Staðir gegnum skáldskap og list", ur: "Suðureyri og Skagen", gaeti: [["Suðureyri", "islensk-landafraedi-i-vestfirdingafjordungur:63"], "Magnús Hj. Magnússon", ["Ólafur Kárason Ljósvíkingur", "halldor-laxness:10"], "Skagen-málararnir", "P.S. Krøyer", "Tökustaðir íslenskra þátta"], glaerur: [["islensk-bokmennta-landafraedi", "Bókmenntalandafræði"], ["51-fraegustu-listaverk-sogunnar", "Listaverk"]] },
    { heiti: "Fornöldin", ur: "Catilina og Cíceró", gaeti: ["Cíceró", "Spartakus", "Vercingetorix", ["Hannibal", "fraegir-hershofdingjar:9"], ["Júlíus Sesar", "keisarar-romar:5"]], glaerur: [["keisarar-romar", "Keisarar Rómar"], ["fraegir-hershofdingjar", "Hershöfðingjar"]] },
    { heiti: "Sögupör og leikrit", ur: "Tristan og Ísold, Jeppi á Fjalli", gaeti: [["Rómeó og Júlía", "william-shakespeare:12"], "Abélard og Héloïse", "Holberg", ["Pétur Gautur", "101-ahrifamestu-skaldsogur-sogunnar:45"], ["Fjalla-Eyvindur", "merkir-islendingar-vinnugogn:109"]], glaerur: [["islensk-leikhussaga", "Leikhússaga"], ["william-shakespeare", "Shakespeare"]] },
    { heiti: "Nóbelsverðlaun með Íslandstengingu", ur: "Niels Finsen, kveikjan var Anne Carson", gaeti: ["Anne Carson 2026", "Niels Finsen 1903", ["Halldór Laxness 1955", "islensk-bokmennta-landafraedi:6"], "Derek Walcott, Sankti Lúsía"], glaerur: [["nobelsverdlaunahafar-i-bokmenntum-uok", "Nóbel í bókmenntum"]] },
    { heiti: "Stærðfræði", tolur: true, ur: "Frumtölur, og hann nefnir að um þær sé oft spurt", gaeti: ["Goldbach", "Riemann", "Mersenne", ["Fibonacci", "visindasaga-5-staerdfraedi:8"], "Fullkomnar tölur"], glaerur: [["visindasaga-5-staerdfraedi", "Stærðfræði"]] },
    { heiti: "Sjónvarp og bíó", ur: "Chernobyl út frá The Brink of War, Í takt við tímann", gaeti: [["Með allt á hreinu", "islensk-kvikmyndasaga:12"], "Chernobyl", "Jared Harris", ["Gorbatsjov", "leidtogar-sovetrikjanna:10"], ["Reagan", "forsetar-bandarikjanna:26"], "Nýjar myndir um sögulega atburði"], glaerur: [["islensk-kvikmyndasaga", "Íslensk kvikmyndasaga"], ["erlendar-sjonvarpsthattaradir-ii-fra-2000", "Þáttaraðir"]] }
  ]
}];

let valinn = 0;
export const veljaHofund = (i) => { valinn = +i; };
// Talnanet fyrir frumtölurnar: frumtölur lýstar, Mersenne-frumtölur (2ⁿ−1) rauðar
const frum = (n) => n > 1 && ![...Array(Math.floor(Math.sqrt(n)) - 1)].some((_, i) => n % (i + 2) === 0);
const talnanet = () => `<div class="sptolur" role="img" aria-label="Frumtölur upp í 40, Mersenne-frumtölur auðkenndar">${[...Array(40)].map((_, i) => `<i${frum(i + 1) ? ` class="${[3, 7, 31].includes(i + 1) ? "m" : "f"}"` : ""}>${i + 1}</i>`).join("")}</div><p>Rautt: Mersenne-frumtölur</p>`;
export function spegilSida(slod) {
  const x = HOFUNDAR[valinn] || HOFUNDAR[0];
  const mynd = (ref) => { const [s, n] = ref.split(":"); return slod(`glaerusafn/${s}/${n}.webp`); };
  const spjald = (t) => {
    const med = t.gaeti.filter(Array.isArray), an = t.gaeti.filter((g) => !Array.isArray(g));
    return `<article class="spj spthema${t.breitt ? " breid" : ""}"><h3 class="L">${h(t.heiti)}</h3><p>${h(t.ur)}</p>${t.tolur ? talnanet() : ""}${med.length ? `<div class="spmyndir">${med.map(([n, ref, m, snid]) => `<figure${snid ? ` class="${snid}"` : ""}><img src="${h(mynd(ref))}" alt="" loading="lazy">${m ? `<b class="L">${h(m)}</b>` : ""}<figcaption>${h(n)}</figcaption></figure>`).join("")}</div>` : ""}${an.length ? `<ul>${an.map((g) => `<li>${h(g)}</li>`).join("")}</ul>` : ""}<div>${t.glaerur.map(([slug, nafn]) => `<button class="gera" data-slod="glaerur/${h(slug)}">${h(nafn)}</button>`).join("")}</div></article>`;
  };
  return `${HOFUNDAR.length > 1 ? `<div class="flisar" role="group" aria-label="Höfundur">${HOFUNDAR.map((o, i) => `<button data-hofundur="${i}" aria-pressed="${o === x}">${h(o.nafn)}</button>`).join("")}</div>` : ""}<h2>${h(x.nafn)}</h2><p>${h(x.heimild)}</p>
    <ul class="spstill">${x.still.map(([m, s]) => `<li class="spj"><span aria-hidden="true">${m}</span>${h(s)}</li>`).join("")}</ul>
    <div class="spnet">${x.themu.map(spjald).join("")}</div>`;
}
