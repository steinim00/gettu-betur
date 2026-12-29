// Sjálfvirku tilkynningarnar í Apps Script, keyrðar með gervi-Google
import { test } from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { sjalfvirktSafn } from "../vefur/hnipp.js";
const DAGUR = 86400000, lykill = (t) => "d" + new Date(t).toISOString().slice(0, 10).replaceAll("-", "");
function skripta(nemendur) {
  let nu = Date.UTC(2027, 0, 10, 9, 10); const props = {}, sent = [], kveikjur = [];
  class D extends Date { constructor(...a) { a.length ? super(...a) : super(nu); } static now() { return nu; } }
  const svar = (o) => ({ getResponseCode: () => 200, getContentText: () => JSON.stringify(o) });
  const tolur = (o) => ({ mapValue: { fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { integerValue: String(v) }])) } });
  const umhverfi = {
    Date: D, console,
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] ?? null, setProperty: (k, v) => { assert.ok(Buffer.byteLength(v) < 9000, k + " of stórt"); props[k] = v; }, deleteProperty: (k) => delete props[k], getProperties: () => ({ ...props }) }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ScriptApp: { getOAuthToken: () => "x", getProjectTriggers: () => [...kveikjur], deleteTrigger: (k) => kveikjur.splice(kveikjur.indexOf(k), 1), newTrigger: (f) => ({ timeBased: () => ({ everyMinutes: () => ({ create: () => kveikjur.push({ getHandlerFunction: () => f }) }) }) }) },
    UrlFetchApp: {
      fetch: (url, o = {}) => url.endsWith(":batchGet") ? svar(JSON.parse(o.payload).documents.map((d) => { const n = nemendur[d.split("/").pop()]; return { found: { name: d, fields: { tilkynningar: { mapValue: { fields: { a: { mapValue: { fields: { token: { stringValue: d.split("/").pop() } } } } } } }, heimsoknir: tolur(n.heimsoknir), svarDagar: tolur(n.svor) } } }; })) : svar({}),
      fetchAll: (l) => l.map((x) => { sent.push(JSON.parse(x.payload).message); return svar({}); })
    }
  };
  const f = new Function(...Object.keys(umhverfi), readFileSync(new URL("../scripts/tilkynningar/Code.gs", import.meta.url), "utf8") + "\nreturn { stillaSjalfvirkt, sjalfvirktTikk };")(...Object.values(umhverfi));
  return { ...f, sent, kveikjur, props, dagur() { for (let i = 0; i < 26; i++) { f.sjalfvirktTikk(); nu += 1800000; } nu += DAGUR - 26 * 1800000; }, nu: () => nu };
}
test("fjöldinn fer eftir óvirkni og engin eftir tíu svör", () => {
  const t = Date.UTC(2027, 0, 10), sidast = (d) => ({ heimsoknir: { [lykill(t - d * DAGUR)]: 1 }, svor: {} });
  const s = skripta({ virkur: sidast(1), hle: sidast(3), lengi: sidast(20), buinn: { heimsoknir: {}, svor: { [lykill(t)]: 10 } } });
  assert.ok(s.stillaSjalfvirkt({ a: true, til: ["virkur", "hle", "lengi", "buinn"].map((id) => ({ id, nafn: id, lid: true, leikir: true, outfit: true })), textar: sjalfvirktSafn() }).ok);
  s.dagur();
  const fj = (id) => s.sent.filter((m) => m.token === id).length;
  assert.deepEqual([fj("virkur"), fj("hle"), fj("lengi"), fj("buinn")], [1, 2, 3, 0]);
  s.sent.forEach((m) => assert.ok(m.data.titill && !/\{nafn\}|undefined/.test(m.data.titill + m.data.texti)));
  s.stillaSjalfvirkt({ a: false }); assert.equal(s.kveikjur.length, 0); assert.deepEqual(Object.keys(s.props), []);
});
