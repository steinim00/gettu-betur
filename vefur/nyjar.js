// „Nýjar spurningar“: spurningum var bætt við safn sem nemandinn var þegar byrjaður á. skra = data/glaerusafn/nyjar.json,
// { slug: { t, eftir } }: gs-<slug>-NN með NN > eftir bættust við á tímanum t (scripts/glaerusafn-dagleg.js skrifar skrána).
const GILDIR = 30 * 864e5;
export const erNy = (id, skra, nu = Date.now()) => { const m = /^gs-(.+)-(\d+)$/.exec(id), x = m && skra[m[1]]; return x && +m[2] > x.eftir && nu - x.t < GILDIR ? x.t : 0; };
// Ósvöruðu nýju spurningarnar, ef einhverri eldri var svarað áður en þær bættust við. svaradKl(id) = hvenær (0 = fyrir löngu)
export function nyjarHandaMer(idin, skra, svarad, svaradKl, nu = Date.now()) {
  const ny = idin.filter((id) => erNy(id, skra, nu)); if (!ny.length) return [];
  const t = Math.max(...ny.map((id) => erNy(id, skra, nu)));
  return idin.some((id) => svarad.has(id) && !erNy(id, skra, nu) && svaradKl(id) < t) ? ny.filter((id) => !svarad.has(id)) : [];
}
