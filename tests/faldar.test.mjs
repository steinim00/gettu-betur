import { test } from "node:test"; import assert from "node:assert/strict";
import { erFalin } from "../vefur/faldar.js";
test("spurningar um skipið Fram eru faldar, aðrar ekki", () => {
  for (const t of ["Hvað hét könnunarskip Roald Amundsen að Suðurpólnum?", "Hvaða skip fékk Amundsen lánað hjá Friðþjófi Nansen?", "Hver átti skipið Fram?"]) assert.equal(erFalin(t), true, t);
  for (const t of ["Hvaða ár komst Roald Amundsen á Suðurpólinn?", "Hvaða skip sökk 1912?", "Hvenær fóru skipulögð mótmæli fram?", "Hver var skipaður eftir Framsókn?", "", undefined]) assert.equal(erFalin(t), false, String(t));
});
