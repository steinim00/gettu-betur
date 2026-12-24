import { test } from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { SAFNAMYNDIR, SOFN } from "../vefur/safnateikningar.js"; import { EINSTAKAR } from "../vefur/einstakar.js"; import { FLOKKAR, flokksmynd } from "../vefur/flokkateikningar.js"; import { LIST } from "../vefur/teikningar.js";
const lesa = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8"), stokkar = JSON.parse(lesa("data/glaerusafn/index.json")).stokkar;
const beint = Object.fromEntries([...lesa("vefur/leikur.js").match(/const TEIKNING = \{([^}]*)\}/)[1].matchAll(/"?([\w-]+)"?: "(\w+)"/g)].map((x) => [x[1], x[2]]));
const allar = { ...LIST, ...FLOKKAR, ...SAFNAMYNDIR, ...EINSTAKAR }, mynd = (s) => allar[EINSTAKAR[s.slug] ? s.slug : beint[s.slug] || SOFN[s.slug]] || flokksmynd(s.flokkur, s.titill);
test("engin tvö glærusöfn eru með sömu teikningu", () => { const m = new Map(); for (const s of stokkar) { const x = mynd(s).ut; m.set(x, [...(m.get(x) || []), s.slug]); } assert.deepEqual([...m.values()].filter((l) => l.length > 1), []); });
test("teikningarnar eiga við söfn sem eru til", () => { const til = new Set(stokkar.map((s) => s.slug)); assert.deepEqual([...Object.keys(SOFN), ...Object.keys(EINSTAKAR)].filter((s) => !til.has(s)), []); });
test("engar undefined eða NaN í teikningum", () => { for (const [k, x] of Object.entries(allar)) assert.ok(!/undefined|NaN|(width|height|r|rx|ry)="-/.test(x.bak + x.ut + (x.fram || "")), k); });
