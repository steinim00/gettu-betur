import { test } from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import vm from "node:vm";
import { runulina, daglykill } from "../vefur/runa.js"; import { tillogur, iReit, urReit, gildur, upplesinn } from "../vefur/timasetning.js";
const nu = new Date(2026, 11, 28, 21, 52).getTime();
test("tillögur eru alltaf fram undan og innslátturinn gengur fram og til baka", () => {
  assert.deepEqual(tillogur(nu).map((x) => x[0]), ["Á morgun kl. 8", "Á morgun kl. 12", "Á morgun kl. 17", "Á morgun kl. 20"]); assert.ok(tillogur(nu).every(([, t]) => gildur(t, nu)));
  const t = new Date(2026, 11, 31, 9, 5).getTime(); assert.equal(iReit(t), "2026-12-31T09:05"); assert.equal(urReit(iReit(t)), t); assert.equal(urReit(""), 0); assert.ok(!gildur(nu - 1, nu)); assert.ok(!gildur(0, nu));
  assert.equal(upplesinn(t, nu), "á fimmtudag 31.12. kl. 9:05"); assert.equal(upplesinn(new Date(2026, 11, 29, 8).getTime(), nu), "á morgun kl. 8:00"); assert.equal(upplesinn(new Date(2026, 11, 28, 23, 30).getTime(), nu), "í dag kl. 23:30");
});
// Skriptan sjálf keyrð með gervi-Google: tímasett á nemanda sem er óskráður en skráir sig áður en tíminn kemur
const kort = (fields) => ({ mapValue: { fields } });
function skripta() {
  let klukka = nu; const props = {}, kveikjur = [], send = [], saga = [], simar = {}, svor = {}; const D = class extends Date { constructor(...a) { a.length ? super(...a) : super(klukka); } static now() { return klukka; } };
  const s = { console, Date: D, JSON, Logger: { log() {} }, LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) }, ContentService: { MimeType: {}, createTextOutput: (t) => ({ setMimeType: () => JSON.parse(t) }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] ?? null, getProperties: () => ({ ...props }), setProperty: (k, v) => { props[k] = v; }, deleteProperty: (k) => { delete props[k]; } }) },
    ScriptApp: { getOAuthToken: () => "x", getProjectTriggers: () => [...kveikjur], deleteTrigger: (k) => kveikjur.splice(kveikjur.indexOf(k), 1), newTrigger: (f) => ({ timeBased: () => ({ at: (d) => ({ create: () => kveikjur.push({ getHandlerFunction: () => f, t: d.getTime() }) }) }) }) },
    UrlFetchApp: { fetch: (u, o) => { const sv = (c, b) => ({ getResponseCode: () => c, getContentText: () => JSON.stringify(b) }); if (u.includes("batchGet")) return sv(200, JSON.parse(o.payload).documents.map((n) => { const id = n.split("/").pop(); return id in simar ? { found: { name: n, fields: { tilkynningar: kort({ a: kort({ token: { stringValue: simar[id] } }) }), svarDagar: kort(Object.fromEntries(Object.entries(svor[id] || {}).map(([k, v]) => [k, { integerValue: String(v) }]))) } } } : { found: { name: n } }; })); if (o.method === "patch") { saga.push([u, JSON.parse(o.payload)]); return sv(200, {}); } return sv(o.headers.Authorization === "Bearer thjalfari" ? 200 : 403, {}); },
      fetchAll: (l) => l.map((r) => { send.push(JSON.parse(r.payload).message); return { getResponseCode: () => 200, getContentText: () => "" }; }) } };
  vm.runInNewContext(readFileSync(new URL("../scripts/tilkynningar/Code.gs", import.meta.url), "utf8"), s);
  return { kalla: (b, idToken = "thjalfari") => s.doPost({ postData: { contents: JSON.stringify({ idToken, ...b }) } }), keyra: () => s.sendaTimasettar(), props, kveikjur, send, saga, simar, svor, lina: s.runulina, spola: (t) => { klukka = t; } };
}
const x = (id, t) => ({ adgerd: "timasetja", id, t, titill: "Hæ {nafn}", texti: "Halló", slod: "leikir/milljon", skap: "gladur", lykill: "a/0", til: [{ id: "julia", nafn: "Júlía" }, { id: "hekla", nafn: "Hekla" }] });
test("skriptan: sá sem skráir sig í millitíðinni fær hana, einu sinni", () => {
  const g = skripta(), t = nu + 3600000; assert.equal(g.kalla(x("t1", t)).ok, true); assert.equal(g.kveikjur.length, 1); assert.equal(g.kveikjur[0].t, t);
  g.simar.julia = "simi-juliu"; g.spola(t + 5000); g.keyra(); g.keyra();
  assert.equal(g.send.length, 1); assert.equal(g.send[0].token, "simi-juliu"); assert.equal(g.send[0].data.titill, "Hæ Júlía"); assert.equal(g.send[0].data.id, "t1"); assert.equal(g.kveikjur.length, 0); assert.deepEqual(g.props, {});
  const f = g.saga[0][1].fields.s.mapValue.fields.t1.mapValue.fields, l = (k) => f[k].arrayValue.values.map((v) => v.stringValue); assert.equal(g.saga.length, 1); assert.deepEqual(l("til"), ["julia"]); assert.deepEqual(l("ekki"), ["hekla"]); assert.ok(g.saga[0][0].endsWith("updateMask.fieldPaths=s.t1"));
});
test("skriptan: næsta kveikja, hætt við og aðeins þjálfarinn", () => {
  const g = skripta(); g.kalla(x("t2", nu + 7200000)); g.kalla(x("t1", nu + 3600000)); assert.equal(g.kveikjur.length, 1); assert.equal(g.kveikjur[0].t, nu + 3600000); assert.deepEqual(g.kalla({ adgerd: "bidlisti" }).bidur.map((b) => b.id), ["t1", "t2"]);
  assert.equal(g.kalla({ adgerd: "haetta", id: "t1" }).ok, true); assert.equal(g.kveikjur[0].t, nu + 7200000); assert.equal(g.kalla({ adgerd: "haetta", id: "t1" }).ok, false);
  assert.equal(g.kalla(x("t3", nu - 1)).ok, false); assert.equal(g.kalla(x("t4", nu + 3600000), "nemandi").ok, false); assert.equal(g.kalla({ adgerd: "bidlisti" }, "nemandi").bidur, undefined); assert.equal(g.send.length, 0);
});
test("runulínan: hve margar vantar, og ekkert sé runan engin eða dagurinn búinn", () => {
  const T = Date.UTC(2026, 11, 30, 18), d = (n) => daglykill(T - n * 86400000), sv = (i, ...x) => ({ [d(0)]: i, ...Object.fromEntries(x.map((v, j) => [d(j + 1), v])) });
  assert.equal(runulina({ svor: sv(3, 10, 12) }, T), "7 spurningar eftir í dag til að halda 2 daga rununni 🔥"); assert.equal(runulina({ svor: sv(9, 10) }, T), "Ein spurning eftir í dag til að halda 1 dags rununni 🔥");
  assert.equal(runulina({ svor: sv(10, 10, 12) }, T), ""); assert.equal(runulina({ svor: {} }, T), ""); assert.equal(runulina(undefined, T), "");
  const g = skripta(); let s = 7; const r = (n) => (s = (s * 1103515245 + 12345) % 2147483648) % n; // skriptan og síðan reikna alltaf það sama
  for (let i = 0; i < 3000; i++) { const nu2 = T + r(30) * 86400000, svor = {}, heimsoknir = {}; for (let j = 0; j < 40; j++) { const k = daglykill(nu2 - j * 86400000); if (r(5)) svor[k] = r(4) ? 10 + r(9) : r(10); if (r(5)) heimsoknir[k] = 1; } assert.equal(g.lina(heimsoknir, svor, nu2), runulina({ heimsoknir, svor }, nu2)); }
});
test("tímasett tilkynning reiknar rununa þegar hún fer", () => {
  const g = skripta(), t = nu + 3600000, k = (n) => daglykill(t - n * 86400000); g.kalla({ ...x("t1", t), runa: true }); Object.assign(g.simar, { julia: "a", hekla: "b" }); g.svor.julia = { [k(0)]: 4, [k(1)]: 10 }; g.svor.hekla = { [k(0)]: 10, [k(1)]: 10 }; g.spola(t); g.keyra();
  assert.deepEqual(g.send.map((m) => m.data.texti), ["Halló\n6 spurningar eftir í dag til að halda 1 dags rununni 🔥", "Halló"]);
});
