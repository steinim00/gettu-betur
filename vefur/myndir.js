// Spurningamyndir sóttar fyrirfram, svo svarmyndin sé komin þegar svarað er.
import { myndaslod } from "./gogn.js";
// Frummyndir á Wikimedia geta verið margir MB. Spilið þarf mest 960 punkta (ein af staðalstærðum Wikimedia).
export function smamynd(s) {
  if (/^https:\/\/commons\.wikimedia\.org\/wiki\/Special:(FilePath|Redirect\/file)\/[^?]+$/i.test(s)) return `${s}?width=960`;
  const m = /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/[0-9a-f]\/[0-9a-f]{2}\/([^/?#]+)$/i.exec(s);
  return m ? `https://commons.wikimedia.org/wiki/Special:FilePath/${m[1]}?width=960` : s;
}
const sottar = new Map(), HAMARK = 40;
// { el, klar }: klar verður að el þegar myndin er tilbúin til birtingar. Bregðist smámyndin er frummyndin reynd einu sinni.
export function saekjaMynd(slod) {
  const s = myndaslod(slod); if (!s) return null; const til = sottar.get(s); if (til) return til;
  const el = new Image(); el.decoding = "async";
  const reyna = (u) => new Promise((ja, nei) => { el.onload = () => ja(el); el.onerror = nei; el.src = u; }), lit = smamynd(s);
  const klar = reyna(lit).catch((v) => (lit === s ? Promise.reject(v) : reyna(s))).then(() => el.decode().catch(() => {})).then(() => el);
  klar.catch(() => sottar.delete(s)); const x = { el, klar }; sottar.set(s, x); if (sottar.size > HAMARK) sottar.delete(sottar.keys().next().value); return x;
}
