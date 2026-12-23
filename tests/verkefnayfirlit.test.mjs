// Keyrsla: node --test tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { pakkaVerkefni, vekjaVerkefni, fjoldiGlaera, vantarGlaerur } = createRequire(import.meta.url)("../scripts/verkefnayfirlit.js");

const ts = (ms) => ({ toMillis: () => ms });
const heilt = { title: "Eldfjöll", active: true, leyfdirNotendur: ["a"], yfirferd: { q1: true }, createdAt: ts(5), slides: [{ title: "Hekla", body: "…" }, { title: "Katla" }] };

test("glærutextinn fer ekki í yfirlitið en allt annað heldur sér", () => {
  const pakkad = pakkaVerkefni(heilt);
  assert.ok(!pakkad.includes("Hekla"));
  const v = vekjaVerkefni(pakkad);
  assert.equal(v.title, "Eldfjöll");
  assert.deepEqual(v.leyfdirNotendur, ["a"]);
  assert.deepEqual(v.yfirferd, { q1: true });
  assert.equal(v.createdAt.toMillis(), 5);
  assert.equal(fjoldiGlaera(v), 2);
  assert.equal(fjoldiGlaera(heilt), 2);
  assert.equal(vantarGlaerur(v), true);
  assert.equal(vantarGlaerur(heilt), false);
});

test("sama verkefni gefur sama streng þótt reitaröðin sé önnur", () => {
  const { title, ...rest } = heilt;
  assert.equal(pakkaVerkefni(heilt), pakkaVerkefni({ ...rest, title }));
});
