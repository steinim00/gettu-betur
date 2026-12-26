// Hvenær myndirnar skiptast í hverri senu, reiknað eins og á síðunni, svo klippihljóðin lendi á þeim. ny: ný mynd í byrjun senu.
import { readFileSync } from "node:fs"; import { skjatexti, myndaskipti } from "../../vefur/straumur.js";
const h = JSON.parse(readFileSync(new URL("../../data/skrun-handrit.json", import.meta.url), "utf8")), ut = {};
for (const [k, m] of Object.entries(h)) { let sidast = null; ut[k] = m.senur.map((s) => { const l = s.myndir || [], ny = l.length > 0 && l[0] !== sidast; if (s.myndir) sidast = l.at(-1) ?? null; return { ny, hve: l.length ? myndaskipti(s.fra ? [] : skjatexti(s), l.length).slice(1).map((x) => +x.toFixed(3)) : [] }; }); }
console.log(JSON.stringify(ut));
