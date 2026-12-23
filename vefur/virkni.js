// Hvenær var nemandinn síðast virkur, og er hann á síðunni núna? Hreinn reikningur (tests/virkni.test.mjs).
// Virkni er skráð á tveggja mínútna fresti á meðan nemandinn gerir eitthvað, svo þrjár mínútur mega líða. Loki hann
// síðunni skráist farinnKl um leið og hann telst þá strax farinn (gamla síðan skráir það ekki).
const MIN = 60000, DAGUR = 86400000, MARK = 3 * MIN;
const VD = ["sunnud.", "mánud.", "þriðjud.", "miðvikud.", "fimmtud.", "föstud.", "laugard."], MAN = ["jan.", "feb.", "mars", "apríl", "maí", "júní", "júlí", "ágúst", "sept.", "okt.", "nóv.", "des."];
export const erInni = ({ sidast = 0, farinn = 0 }, nu = Date.now()) => sidast > 0 && nu - sidast < MARK && farinn < sidast;
export function virknitexti(n, nu = Date.now()) {
  if (!n.sidast) return "Hefur ekki byrjað"; if (erInni(n, nu)) return "Á síðunni núna";
  const t = Math.max(n.sidast, n.farinn || 0), d = new Date(t), kl = d.toISOString().slice(11, 16), dagar = Math.floor(nu / DAGUR) - Math.floor(t / DAGUR), min = Math.max(1, Math.round((nu - t) / MIN)); // UTC er íslenskur tími
  if (min < 60) return `Fyrir ${min} mín., kl. ${kl}`; if (dagar === 0) return `Í dag kl. ${kl}`; if (dagar === 1) return `Í gær kl. ${kl}`;
  const dags = `${d.getUTCDate()}. ${MAN[d.getUTCMonth()]}`; return dagar < 7 ? `${VD[d.getUTCDay()][0].toUpperCase()}${VD[d.getUTCDay()].slice(1)} ${dags} kl. ${kl}` : `${dags} kl. ${kl}`;
}
