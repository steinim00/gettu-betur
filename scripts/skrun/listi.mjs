// Hvaða myndbönd í Skruninu á að lesa upp? Skrifar lista með sömu senum og síðan sýnir (vefur/straumur.js).
// Keyrt á undan lesa.py:  node scripts/skrun/listi.mjs [sögur úr hverju safni] [söfn, aðskilin með kommu] > listi.json
import { readFileSync } from "node:fs";
import { erSaga, erSyrpa, sogusenur, syrpusenur, undirskrift } from "../../vefur/straumur.js"; import { hreinarGlaerur } from "../../vefur/glaerur.js";
const [fj = "3", val = ""] = process.argv.slice(2), D = new URL("../../data/glaerusafn/", import.meta.url), lesa = (f) => JSON.parse(readFileSync(new URL(f, D), "utf8")), ut = [];
// Jafnt dreift yfir safnið, svo sama val komi í hvert sinn
const dreift = (l, n) => (l.length <= n ? l : Array.from({ length: n }, (_, i) => l[Math.floor(((i + 0.5) * l.length) / n)]));
for (const s of lesa("index.json").stokkar) {
  if (val && !val.split(",").includes(s.slug)) continue; const g = hreinarGlaerur(lesa(s.slug + ".json").slides).map((x, i) => [x, i]);
  const y = dreift(g.filter(([x]) => erSyrpa(x)), 5); if (y.length >= 4) { const senur = syrpusenur(s.titill, y.map((x) => x[0])); ut.push({ lykill: s.slug, nr: y.map((x) => x[1]), senur, u: undirskrift(senur) }); }
  for (const [x, i] of dreift(g.filter(([x]) => erSaga(x)), +fj)) { const senur = sogusenur(x); ut.push({ lykill: `${s.slug}/${i}`, senur, u: undirskrift(senur) }); }
}
console.log(JSON.stringify(ut));
