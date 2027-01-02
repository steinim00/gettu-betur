import { test } from "node:test"; import assert from "node:assert/strict";
import { medFram } from "../vefur/fram.js"; import { erSvarRett, samraema } from "../js/yfirferd.js";
const rett = (t, svor, svar) => erSvarRett(samraema(svar), medFram(t, svor));
test("Fram er tekið gilt þótt það vanti í bankann", () => {
  for (const t of ["Hvað hét könnunarskip Roald Amundsen að Suðurpólnum?", "Hvaða skip fékk Amundsen lánað hjá Friðþjófi Nansen?"]) for (const s of ["Fram", "fram", "Skipið Fram"]) assert.equal(rett(t, ["framm"], s), true, t + s);
  assert.equal(rett("Hvað hét könnunarskip Roald Amundsen að Suðurpólnum?", ["fram"], "Titanic"), false);
});
test("aðrar spurningar eru óbreyttar", () => {
  for (const [t, s] of [["Á hvaða skipi sigldi Amundsen norðvesturleiðina?", ["gjøa"]], ["Hvað hét skip Amundsen 1918?", ["maud"]], ["Hver átti skipið Fram, Amundsen eða annar?", ["nansen"]], ["Hvaða ár komst Roald Amundsen á Suðurpólinn?", ["1911"]], ["Hvaða skip sökk 1912?", ["titanic"]], [undefined, ["x"]]]) assert.deepEqual(medFram(t, s), s);
});
