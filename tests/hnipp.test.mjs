import { test } from "node:test"; import assert from "node:assert/strict"; import { existsSync } from "node:fs";
import { SKAP, FYRSTA, TILBUIN, hnipp, dagafjoldi } from "../vefur/hnipp.js";
const gilt = ({ titill, texti, skap, slod = "" }) => { assert.ok(["", "skrun/horfa", "leikir/skuggabaldur", "leikir/milljon"].includes(slod)); assert.ok(titill.length <= 60, titill); assert.match(titill, /\p{Extended_Pictographic}/u); assert.ok(texti.length <= 180, texti); assert.ok(SKAP.includes(skap)); };
test("tilbúnar tilkynningar passa í reitina og eiga svip", () => { gilt(FYRSTA); TILBUIN.forEach(([titill, texti, skap, slod]) => gilt({ titill, texti, skap, slod })); SKAP.forEach((s) => assert.ok(existsSync(new URL(`../vefur/ikon/skap-${s}.png`, import.meta.url)))); });
test("hnippið fer eftir stöðu nemandans", () => {
  for (const dagar of [0, 3, 21, Infinity]) for (const lengd of [0, 5]) for (const r of [0, 0.5, 0.99]) { const x = hnipp({ nafn: "Kolbrún", dagar, runa: { lengd, buid: false } }, () => r); gilt(x); assert.ok(!/undefined|Infinity|NaN/.test(x.titill + x.texti));  }
  assert.match(hnipp({ nafn: "Jón", dagar: 1, runa: { lengd: 5, buid: false } }, () => 0).titill, /5 dagar í röð/);
  assert.doesNotMatch(hnipp({ nafn: "Jón", dagar: 0, runa: { lengd: 5, buid: true } }, () => 0).titill, /í röð/);
  assert.equal(dagafjoldi(21), "21 dagur"); assert.equal(dagafjoldi(11), "11 dagar");
});
test("sama hnippið kemur ekki aftur fyrr en öll hin eru búin", () => {
  for (const dagar of [0, 4, 30]) { const sed = []; for (let i = 0; i < 40; i++) { const x = hnipp({ nafn: "Kolbrún Anna", dagar, safn: "Hvalir við Ísland", sed }); gilt(x); const j = sed.indexOf(x.lykill); if (j >= 0) { assert.equal(j, 0); sed.shift(); } sed.push(x.lykill); } assert.ok(sed.length >= 5); }
});
test("outfithnippin fara aðeins á Júlíu og Heklu", () => {
  const lyklar = (nafn, lid = true) => { const sed = []; for (let i = 0; i < 200; i++) { const x = hnipp({ nafn, dagar: 4, lid, sed }); gilt(x); if (!sed.includes(x.lykill)) sed.push(x.lykill); else break; } return sed; };
  assert.ok(lyklar("Júlía").includes("outfit0")); assert.ok(lyklar("Hekla").includes("outfit2")); assert.ok(!lyklar("Sólon").some((k) => k.startsWith("outfit"))); assert.ok(lyklar("Hinrik").includes("har0")); assert.ok(!lyklar("Sólon", false).some((k) => k.startsWith("har")));
});
test("leikjahnipp fara aðeins á þau sem sjá leikina, Explore á alla", () => {
  const slodir = (leikir, skugga = false) => { const sed = [], ut = new Set(); for (let i = 0; i < 200; i++) { const x = hnipp({ nafn: "Sólon", dagar: 0, leikir, skugga, sed }); gilt(x); ut.add(x.slod); if (sed.includes(x.lykill)) break; sed.push(x.lykill); } return ut; };
  assert.ok(slodir(true, true).has("leikir/skuggabaldur")); assert.ok(!slodir(true).has("leikir/skuggabaldur")); assert.ok(slodir(true).has("leikir/milljon")); assert.ok(!slodir(false).has("leikir/skuggabaldur")); assert.ok(!slodir(false).has("leikir/milljon")); assert.ok(slodir(false).has("skrun/horfa"));
});
test("sjálfvirka safnið er án talna og lyklarnir einstakir í hverjum hópi", async () => {
  const s = (await import("../vefur/hnipp.js")).sjalfvirktSafn();
  for (const [hopur, l] of Object.entries(s)) { assert.ok(l.length, hopur); assert.equal(new Set(l.map((x) => x[4])).size, l.length); l.forEach(([titill, texti, skap, slod]) => { gilt({ titill, texti, skap, slod }); assert.doesNotMatch(titill + texti, /\d/); }); }
});
