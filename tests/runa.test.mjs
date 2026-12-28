import { test } from "node:test";
import assert from "node:assert/strict";
import { vikan, reiknaRunu, eldriHeimsoknir, daglykill } from "../vefur/runa.js";
import { telja, framvindutexti } from "../vefur/tillogur.js";

const NU = Date.UTC(2026, 11, 23, 15), D = 86400000; // miðvikudagur
const dagar = (...sidan) => Object.fromEntries(sidan.map((n) => [daglykill(NU - n * D), 1])), l = (...x) => reiknaRunu({ heimsoknir: dagar(...x) }, NU).lengd;
test("engin heimsókn", () => assert.deepEqual(reiknaRunu({}, NU), { lengd: 0, buid: false, idag: 0, svorTelja: false, afangi: 0 }));
test("dagar í röð, dagurinn í dag slítur ekki", () => { assert.equal(l(0, 1, 2), 3); assert.equal(l(1, 2), 2); assert.equal(reiknaRunu({ heimsoknir: dagar(1) }, NU).buid, false); });
test("einn frídagur í viku er fyrirgefinn en telst ekki", () => { assert.equal(l(0, 2, 3), 3); assert.equal(l(0, 3, 4), 1); assert.equal(l(0, 2, 4, 5), 4); });
test("áfangar", () => assert.deepEqual([6, 7, 30, 100].map((n) => reiknaRunu({ heimsoknir: dagar(...Array(n).keys()) }, NU).afangi), [0, 7, 30, 100]));
test("eldri heimsóknir úr dagsetningum", () => { const e = eldriHeimsoknir({ lastActive: NU, flipar: { heim: { sidast: { toMillis: () => NU - D } } }, svarDagar: dagar(3) }, [NU - 2 * D, NU - 2 * D]); assert.equal(reiknaRunu({ heimsoknir: e }, NU).lengd, 4); });
test("umferðir", () => {
  assert.deepEqual(telja([1, 0, 2]), { alls: 3, umferdir: 0, nu: 2, gert: 2 }); assert.deepEqual(telja([2, 1, 1]), { alls: 3, umferdir: 1, nu: 1, gert: 3 });
  assert.equal(framvindutexti(telja([0, 0])), "2 spurningar, ekki byrjað"); assert.equal(framvindutexti(telja([1, 0])), "1 af 2 svarað"); assert.equal(framvindutexti(telja([1, 1])), "Farið einu sinni í gegnum");
  assert.equal(framvindutexti(telja([3, 2])), "Farið 2 sinnum í gegnum, 1 af 2 í umferð 3"); assert.equal(framvindutexti(telja([])), "");
});
test("frá og með 24. des. þarf tíu svör", () => {
  const A = NU + D, k = (n) => daglykill(A + n * D), h = { ...dagar(0, 1, 2), [k(0)]: 1, [k(1)]: 1 }, r = (svor, nu = A) => reiknaRunu({ heimsoknir: h, svor }, nu);
  assert.deepEqual(r({ [k(0)]: 9 }), { lengd: 3, buid: false, idag: 9, svorTelja: true, afangi: 0 }, "níu svör duga ekki en slíta engu samdægurs");
  assert.equal(r({ [k(0)]: 10 }).lengd, 4); assert.equal(r({ [k(0)]: 10, [k(1)]: 30 }, A + D).lengd, 5);
  assert.equal(r({ [k(0)]: 3, [k(1)]: 4, [k(2)]: 10 }, A + 2 * D).lengd, 1, "tveir dagar undir tíu svörum í sömu viku slíta");
});
test("vikan: mánudagur fyrst, náð, í dag, datt út og eftir", () => {
  const nu = Date.UTC(2027, 0, 7, 12), d = (n) => "d202701" + String(n).padStart(2, "0"); // fimmtudagur
  assert.equal(vikan({ svor: { [d(4)]: 12, [d(6)]: 10, [d(7)]: 3 } }, nu).join(""), "nmnieee"); assert.equal(vikan({ svor: { [d(7)]: 10 } }, nu)[3], "n");
});
