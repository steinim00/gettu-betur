import test from "node:test";
import assert from "node:assert/strict";
import { erNy, nyjarHandaMer } from "../vefur/nyjar.js";

const T = 1e12, NU = T + 864e5, skra = { "a-1990-2015": { t: T, eftir: 2 }, b: { t: T, eftir: 0 } };
const a = ["01", "02", "03", "04"].map((n) => `gs-a-1990-2015-${n}`);

test("aðeins það sem bættist við er nýtt, og ekki að eilífu", () => {
  assert.deepEqual(a.map((id) => !!erNy(id, skra, NU)), [false, false, true, true]);
  assert.equal(erNy(a[3], skra, T + 31 * 864e5), 0);
  assert.equal(erNy("serverkefni-julia-7", skra, NU), 0);
});
test("sá sem svaraði eldri spurningu sér nýju, þangað til þeim er svarað", () => {
  assert.deepEqual(nyjarHandaMer(a, skra, new Set([a[0]]), () => T - 5, NU), [a[2], a[3]]);
  assert.deepEqual(nyjarHandaMer(a, skra, new Set([a[0], a[2]]), (q) => (q === a[2] ? NU : 0), NU), [a[3]]);
  assert.deepEqual(nyjarHandaMer(a, skra, new Set([a[0], a[2], a[3]]), () => 0, NU), []);
});
test("sá sem er óbyrjaður, eða byrjaði eftir viðbótina, sér ekkert merki", () => {
  assert.deepEqual(nyjarHandaMer(a, skra, new Set(), () => 0, NU), []);
  assert.deepEqual(nyjarHandaMer(a, skra, new Set([a[0]]), () => T + 5, NU), []);
});
test("eldri spurningar mega vera í öðru verkefni", () => {
  assert.deepEqual(nyjarHandaMer(["serverkefni5-1", "gs-b-01"], skra, new Set(["serverkefni5-1"]), () => 0, NU), ["gs-b-01"]);
});
