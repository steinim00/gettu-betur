import { test } from "node:test";
import assert from "node:assert/strict";
import { reiknaRunu, daglykill, MARK } from "../vefur/runa.js";

const NU = Date.UTC(2026, 11, 23, 15), D = 86400000; // miðvikudagur
const dagar = (...sidan) => Object.fromEntries(sidan.map((n) => [daglykill(NU - n * D), MARK]));

test("engin svör gefa enga runu", () => assert.deepEqual(reiknaRunu({}, NU), { lengd: 0, idag: 0, buid: false, fridagar: 0, afangi: 0 }));
test("dagurinn í dag slítur ekki rununni þó hann sé ekki búinn", () => { const r = reiknaRunu({ ...dagar(1, 2), [daglykill(NU)]: 4 }, NU); assert.equal(r.lengd, 2); assert.equal(r.idag, 4); assert.equal(r.buid, false); });
test("dagurinn í dag bætist við þegar markinu er náð", () => assert.equal(reiknaRunu(dagar(0, 1, 2), NU).lengd, 3));
test("níu svör duga ekki", () => assert.equal(reiknaRunu({ [daglykill(NU)]: 9 }, NU).lengd, 0));
test("einn frídagur í viku er fyrirgefinn en lengir ekki", () => { const r = reiknaRunu(dagar(0, 2, 3), NU); assert.equal(r.lengd, 3); assert.equal(r.fridagar, 1); }); // þriðjudagur frá
test("tveir frídagar í sömu viku slíta", () => assert.equal(reiknaRunu(dagar(0, 3, 4), NU).lengd, 1)); // mán. og þri. frá
test("frídagur í hvorri viku er í lagi", () => assert.equal(reiknaRunu(dagar(0, 2, 4, 5), NU).lengd, 4)); // þri. og sun. frá
test("áfangar", () => { const l = (n) => reiknaRunu(dagar(...Array.from({ length: n }, (_, i) => i)), NU).afangi; assert.deepEqual([6, 7, 30, 100].map(l), [0, 7, 30, 100]); });
