// Hvað kom út úr hverri tilkynningu? Hreinn reikningur, engin tenging (tests/tilksaga.test.mjs).
// Sending: { t, titill, texti, skap, slod, lykill, til: [uid] } í minnisblod/tilkynningar.s.{id}. Þegar nemandi ýtir á tilkynninguna skráist
// users/{uid}.tilkOpnad.{id} = tími. lykill segir hvaða texti þetta var („eigin“ sé honum breytt), svo hægt sé að bera textana saman síðar.
import { lesaFeril } from "./ferill.js";
export const GLUGGI = 3 * 3600000; // kom inn án þess að ýta á tilkynninguna: telst með í þrjá tíma
export function svorun(id, s, n) {
  const o = n.tilkOpnad?.[id]; if (o) return { hvad: "opnadi", eftir: Math.max(0, o - s.t) };
  const inn = lesaFeril(n.ferill).find((x) => x.k === "inn" && x.t >= s.t && x.t - s.t < GLUGGI); return inn ? { hvad: "inn", eftir: inn.t - s.t } : { hvad: "" };
}
export const bidtimi = (ms) => { const m = Math.round(ms / 60000); return m < 1 ? "innan mínútu" : m < 60 ? `eftir ${m} mín` : m < 48 * 60 ? `eftir ${Math.round(m / 60)} klst` : `eftir ${Math.round(m / 1440)} daga`; };
// „Júlíu og Heklu“. Aðeins nöfn sem beygjast örugglega rétt, annars null og þá er fjöldinn sýndur í staðinn
const EINS = new Set(["Hinrik", "Sólon", "Birkir"]);
export function tilHverra(nofn) { const l = nofn.map((n) => (/a$/.test(n) ? n.slice(0, -1) + "u" : EINS.has(n) ? (n === "Birkir" ? "Birki" : n) : null)); return !l.length || l.length > 3 || l.includes(null) ? null : l.length === 1 ? l[0] : `${l.slice(0, -1).join(", ")} og ${l.at(-1)}`; }
export const medNafni = (t, nafn) => String(t).replaceAll("{nafn}", nafn);
