// Runan: hve marga daga í röð hefur nemandinn svarað? Hreinn reikningur, engin tenging (tests/runa.test.mjs).
// Dagur telst með þegar 10 spurningum er svarað. Einn frídagur í viku (mán. til sun.) er sjálfkrafa fyrirgefinn: hann
// slítur ekki rununni en lengir hana ekki heldur. Dagurinn í dag slítur aldrei neinu, hann er ekki búinn.
export const MARK = 10, AFANGAR = [7, 30, 100];
const DAGUR = 86400000;
export const daglykill = (t = Date.now()) => "d" + new Date(t).toISOString().slice(0, 10).replaceAll("-", ""); // UTC er íslenskur tími
const vika = (t) => Math.floor((Math.floor(t / DAGUR) + 3) / 7); // 1. jan. 1970 var fimmtudagur, svo vikan byrjar á mánudegi

export function reiknaRunu(dagar = {}, nu = Date.now()) {
  const nad = (t) => (dagar[daglykill(t)] || 0) >= MARK, idag = dagar[daglykill(nu)] || 0, fri = new Set();
  let lengd = nad(nu) ? 1 : 0, fridagar = 0, bid = 0;
  for (let t = nu - DAGUR; ; t -= DAGUR) {
    if (nad(t)) { lengd++; fridagar += bid; bid = 0; continue; }
    if (fri.has(vika(t))) break; fri.add(vika(t)); bid++;
  }
  return { lengd, idag, buid: idag >= MARK, fridagar, afangi: AFANGAR.filter((a) => lengd >= a).pop() || 0 };
}
