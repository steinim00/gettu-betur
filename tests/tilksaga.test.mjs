import { test } from "node:test"; import assert from "node:assert/strict";
import { svorun, bidtimi, tilHverra, medNafni } from "../vefur/tilksaga.js"; import { SNID } from "../vefur/hnipp.js"; import { lina } from "../vefur/ferill.js"; import { daglykill } from "../vefur/runa.js";
const t = Date.UTC(2026, 11, 28, 18, 0, 0), s = { t, til: ["a"] }, inn = (m) => ({ [daglykill(t)]: [lina("inn", ["simi", "app", 1], t + m * 60000)] });
test("svörun: opnaði, kom sjálf inn eða ekkert", () => {
  assert.deepEqual(svorun("t1", s, { tilkOpnad: { t1: t + 240000 }, ferill: inn(4) }), { hvad: "opnadi", eftir: 240000 });
  assert.equal(svorun("t1", s, { tilkOpnad: { t2: t + 1 }, ferill: inn(20) }).hvad, "inn"); assert.equal(svorun("t1", s, { ferill: inn(-5) }).hvad, ""); assert.equal(svorun("t1", s, { ferill: inn(200) }).hvad, ""); assert.equal(svorun("t1", s, {}).hvad, "");
  assert.equal(bidtimi(240000), "eftir 4 mín"); assert.equal(bidtimi(5000), "innan mínútu");
});
test("nöfn beygð aðeins þegar það er öruggt", () => { assert.equal(tilHverra(["Júlía", "Hekla"]), "Júlíu og Heklu"); assert.equal(tilHverra(["Hekla", "Hinrik", "Júlía"]), "Heklu, Hinrik og Júlíu"); assert.equal(tilHverra(["Kolbrún"]), null); assert.equal(tilHverra([]), null); });
test("sniðin: allir flokkar með texta, nafnið fer inn og ekkert vantar", () => { for (const [n, l] of SNID) { assert.ok(l.length > 1, n); for (const [a, b, c] of l) { const x = medNafni(a + b, "Júlía"); assert.ok(c); assert.doesNotMatch(x, /\{|undefined|NaN/); assert.ok(medNafni(a, "Júlía").length <= 60); } } });
