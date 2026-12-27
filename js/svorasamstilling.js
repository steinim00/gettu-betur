// Hvaða svör nemanda þarf að sækja? Hreinn reikningur, enginn gagnagrunnur hér (prófað í tests/lestrar.test.mjs).
// KVÓTI: hver lestur telur (50.000 á dag). Aðeins ný svör eru sótt. Stemmi fjöldinn ekki við teljara nemandans eru svörin TALIN
// (1 lestur á hver 1.000) áður en þau eru sótt öll aftur, því oftast er það bara teljarinn sem er aðeins á eftir.
//   g       = { l: [[id, svar, ms]], sidast, fravik } frá síðustu samstillingu, eða null
//   teljari = users/{uid}.fjoldiSvarad
//   ny(ms), telja(), allt() sækja: ný svör eftir ms, fjöldann, öll svörin
export async function samstillaSvor(g, teljari, { ny, telja, allt }) {
  if (g && Array.isArray(g.l)) {
    const m = new Map(g.l.map((x) => [x[0], x]));
    (await ny(g.sidast || 0)).forEach((x) => m.set(x[0], x));
    if (m.size - teljari === g.fravik || (await telja()) === m.size) return pakki([...m.values()], teljari);
  }
  return pakki(await allt(), teljari);
}
const pakki = (l, teljari) => ({ l, sidast: l.reduce((a, x) => Math.max(a, x[2] || 0), 0), fravik: l.length - teljari });
