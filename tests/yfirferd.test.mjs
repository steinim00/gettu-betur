// Keyrsla: node --test tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { samraema, erSvarRett, OLIK_SVOR } = createRequire(import.meta.url)("../scripts/hlada-yfirferd.js");

const rett = (svar, ...rettSvor) => assert.equal(erSvarRett(samraema(svar), rettSvor), true, `"${svar}" á að vera rétt fyrir ${rettSvor}`);
const rangt = (svar, ...rettSvor) => assert.equal(erSvarRett(samraema(svar), rettSvor), false, `"${svar}" á að vera rangt fyrir ${rettSvor}`);

test("öll pör í OLIK_SVOR teljast ólík í báðar áttir, en hvert svar rétt gagnvart sjálfu sér", () => {
  for (const lina of OLIK_SVOR) {
    for (const a of lina) for (const b of lina) (a === b ? rett : rangt)(a, b);
  }
});

test("fallbeygðar myndir ruglast ekki heldur", () => {
  rangt("Frakklandi", "grikkland");
  rangt("Hollandi", "pólland");
  rangt("Hollands", "póllandi");
  rett("Frakklandi", "frakkland");
  rett("Póllands", "pólland");
});

test("rómverskar tölur verða að stemma", () => {
  rangt("Kristján IX", "kristján x");
  rangt("Georg V", "georg vi");
  rangt("Hinrik VII", "hinrik viii");
  rangt("Lúðvík XIV.", "lúðvík xvi");
  rett("Kristján X.", "kristján x");
  rett("Kristjan X", "kristján x");
  rett("Hinrik VIII Englandskonungur", "hinrik viii");
});

test("áttir og bókstafir á undan bandstriki verða að stemma", () => {
  rangt("Austur-Þýskaland", "vestur-þýskaland");
  rangt("Norður-Kórea", "suður-kórea");
  rangt("D-vítamín", "c-vítamín");
  rett("D vítamín", "d-vítamín");
  rett("Vestur Þýskaland", "vestur-þýskaland");
  rett("Sudur-Korea", "suður-kórea");
});

test("blóðflokkar: O er ekki A", () => {
  rangt("O", "a");
  rett("O", "o");
});

test("sveigjanleiki helst: stafsetning, áherslumerki, fall, greinir og tölur", () => {
  rett("halldor laxnes", "halldór laxness");
  rett("Frakkaland", "frakkland");
  rett("Nikosia", "nikósía");
  rett("ljón", "ljónið");
  rett("bækur", "bók");
  rett("tveir", "2");
  rett("14 febrúar", "14. febrúar");
  rett("Hannibal Barca", "hannibal");
  rangt("1945", "1944");
  rangt("ekki noregur", "noregur");
});

test("nákvæmt skráð svar er alltaf rétt, líka þótt líkt svar sé skráð með", () => {
  rett("Holland", "pólland", "holland");
  rett("Hollandi", "pólland", "holland");
});
