import test from "node:test";
import assert from "node:assert/strict";
import { baetaVid, plus } from "../vefur/bidrod.js";

test("margar breytingar verða að einni og ekkert týnist", () => {
  const r = new Map();
  baetaVid(r, { fjoldi: plus(1), sidast: 1, "ferill.d1": { baeta: ["a"] } });
  baetaVid(r, { fjoldi: plus(2), sidast: 2, "ferill.d1": { baeta: ["b", "c"] } });
  assert.deepEqual(Object.fromEntries(r), { fjoldi: { plus: 3 }, sidast: 2, "ferill.d1": { baeta: ["a", "b", "c"] } });
  baetaVid(r, { sidast: 0 }); assert.equal(r.get("sidast"), 0);
});
