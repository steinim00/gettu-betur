// Tímasettar tilkynningar: tillögur að tíma, innslátturinn og hvernig tíminn er lesinn upp. Hreinn reikningur, engin tenging (tests/timasetning.test.mjs).
const tveir = (n) => String(n).padStart(2, "0"), DAGAR = ["sunnudag", "mánudag", "þriðjudag", "miðvikudag", "fimmtudag", "föstudag", "laugardag"];
const kl = (nu, dagar, klst) => new Date(nu.getFullYear(), nu.getMonth(), nu.getDate() + dagar, klst).getTime();
// Aðeins tímar sem eru fram undan, að minnsta kosti korter í þá
export const tillogur = (t = Date.now()) => { const nu = new Date(t); return [["Í dag kl. 17", kl(nu, 0, 17)], ["Í kvöld kl. 20", kl(nu, 0, 20)], ["Á morgun kl. 8", kl(nu, 1, 8)], ["Á morgun kl. 12", kl(nu, 1, 12)], ["Á morgun kl. 17", kl(nu, 1, 17)], ["Á morgun kl. 20", kl(nu, 1, 20)]].filter(([, x]) => x - t > 15 * 60000).slice(0, 5); };
export const iReit = (t) => { const d = new Date(t); return `${d.getFullYear()}-${tveir(d.getMonth() + 1)}-${tveir(d.getDate())}T${tveir(d.getHours())}:${tveir(d.getMinutes())}`; };
export const urReit = (s) => { const t = /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(s || "") ? new Date(s).getTime() : NaN; return Number.isFinite(t) ? t : 0; };
export const gildur = (t, nu = Date.now()) => t > nu + 60000 && t < nu + 60 * 86400000;
export function upplesinn(t, nu = Date.now()) {
  const d = new Date(t), n = new Date(nu), munur = Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date(n).setHours(0, 0, 0, 0)) / 86400000), k = `kl. ${d.getHours()}:${tveir(d.getMinutes())}`;
  return munur === 0 ? `í dag ${k}` : munur === 1 ? `á morgun ${k}` : `á ${DAGAR[d.getDay()]} ${d.getDate()}.${d.getMonth() + 1}. ${k}`;
}
