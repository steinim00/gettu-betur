// Hvaða spurningar koma á æfinguna og í hvaða röð. Sömu reglur og á stjórnborðinu (sjá aefingDragaBtn í js/admin.js):
// það sem náðist ekki síðast dreifist af handahófi frá 6. spurningu, ónotaðar ganga fyrir og það sem náðist ekki
// tvær æfingar í röð er í pásu eina æfingu.
export const PAKKI = 25, SEK = 90, FYRSTU = 5, FORGANGS_SVID = 100;
export function stokka(l, slembi = Math.random) { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(slembi() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// aefingar: elsta fyrst, [{ spurningar: [{ id, texti, svar, rett }] }]
export function lesaSogu(aefingar) {
  const sidast = new Map(), notadar = new Set(), pasa = new Set(), missir = [];
  aefingar.forEach((a) => a.spurningar.forEach((s) => { notadar.add(s.id); sidast.set(s.id, s); }));
  const [eldri, nyrri] = aefingar.length >= 2 ? aefingar.slice(-2) : [null, aefingar.at(-1)], kort = (a) => new Map((a?.spurningar || []).map((s) => [s.id, s])), e = kort(eldri), n = kort(nyrri);
  new Set([...e.keys(), ...n.keys()]).forEach((id) => { const a = e.get(id), b = n.get(id); if (a?.rett === false && b?.rett === false) pasa.add(id); else if (b ? b.rett === false : a?.rett === false) missir.push(b || a); });
  return { notadar, pasa, missir, sidast, nadustEkki: [...sidast.values()].filter((s) => s.rett === false).reverse() };
}

// banki: [{ id, texti, svar, forgangur }]   listi: núverandi listi æfingarinnar   prof: röng svör úr prófum þeirra sem mæta
export function draga({ banki, listi = [], saga, prof = [], pakkar = 10, slembi = Math.random }) {
  const mark = pakkar * PAKKI, merktar = listi.filter((s) => s.rett !== null), olesnar = listi.filter((s) => s.rett === null), iNotkun = new Set([...merktar.map((s) => s.id), ...saga.pasa]);
  const ny = (s) => ({ id: s.id, texti: s.texti, svar: s.svar, rett: null }), missir = [];
  [...saga.missir, ...prof].forEach((s) => { if (!iNotkun.has(s.id)) { iNotkun.add(s.id); missir.push(ny(s)); } });
  const adur = olesnar.filter((s) => !iNotkun.has(s.id)); adur.forEach((s) => iNotkun.add(s.id));
  const lausar = banki.filter((s) => !iNotkun.has(s.id)), onotadar = stokka(lausar.filter((s) => !saga.notadar.has(s.id)), slembi), gamlar = stokka(lausar.filter((s) => saga.notadar.has(s.id)), slembi);
  const adrar = [...adur, ...onotadar.map(ny), ...gamlar.map(ny)], fyrstu = missir.length ? adrar.slice(0, FYRSTU) : [], restin = adrar.slice(fyrstu.length), blanda = stokka([...missir, ...restin.slice(0, missir.length)], slembi);
  let l = [...fyrstu, ...blanda, ...restin.slice(missir.length)].slice(0, Math.max(mark, fyrstu.length + blanda.length));
  const forgangs = banki.filter((s) => s.forgangur && !saga.notadar.has(s.id) && !saga.pasa.has(s.id) && !merktar.some((m) => m.id === s.id));
  if (forgangs.length) {
    const ids = new Set(forgangs.map((s) => s.id)), adrir = l.filter((s) => !ids.has(s.id)), bil = Math.max(0, FORGANGS_SVID - forgangs.length), pottur = stokka([...forgangs.map(ny), ...adrir.slice(0, bil)], slembi), mi = new Set(missir.map((s) => s.id));
    const upphaf = pottur.filter((s) => !mi.has(s.id)).slice(0, FYRSTU), fremst = [...upphaf, ...pottur.filter((s) => !upphaf.includes(s))]; l = [...fremst, ...adrir.slice(bil)]; l.length = Math.min(l.length, Math.max(mark, fremst.length));
  }
  return { listi: [...merktar, ...l], missir: missir.length, nyjar: l.filter((s) => !saga.notadar.has(s.id)).length, dregnar: l.length };
}
