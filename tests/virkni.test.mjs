import { test } from "node:test";
import assert from "node:assert/strict";
import { erInni, virknitexti } from "../vefur/virkni.js";
const NU = Date.UTC(2026, 11, 23, 20, 35), M = 60000, t = (sidast, farinn) => virknitexti({ sidast, farinn }, NU);
test("virkur fyrir tveimur mínútum er inni", () => assert.equal(t(NU - 2 * M), "Á síðunni núna"));
test("sá sem lokaði síðunni er farinn strax", () => { assert.equal(erInni({ sidast: NU - M, farinn: NU - M }, NU), false); assert.equal(t(NU - M, NU - M), "Fyrir 1 mín., kl. 20:34"); });
test("kom aftur eftir að hafa lokað", () => assert.equal(erInni({ sidast: NU - M, farinn: NU - 5 * M }, NU), true));
test("tímasetningar", () => { assert.equal(t(NU - 12 * M), "Fyrir 12 mín., kl. 20:23"); assert.equal(t(Date.UTC(2026, 11, 23, 9, 5)), "Í dag kl. 09:05"); assert.equal(t(Date.UTC(2026, 11, 22, 23, 50)), "Í gær kl. 23:50"); assert.equal(t(Date.UTC(2026, 11, 20, 18, 2)), "Sunnud. 20. des. kl. 18:02"); assert.equal(t(Date.UTC(2026, 10, 3, 8, 0)), "3. nóv. kl. 08:00"); assert.equal(t(0), "Hefur ekki byrjað"); });
