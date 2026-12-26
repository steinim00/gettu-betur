import { test } from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { utlit, LETUR, tegund, erMoli, lengd, skjatexti, merki, iRod, veljaNaesta, vaegi, efnisahugi, flokkaahugi, hvadaKross, kynEftirNafni, manneskja, leita, naerri, EFNI, SNID, PASA } from "../vefur/straumur.js"; import { hreinarGlaerur } from "../vefur/glaerur.js"; import { existsSync } from "node:fs";
test("moli þarf texta og hæfilegt heiti", () => { assert.ok(erMoli({ title: "Etna", body: "a".repeat(50), image: "x" })); assert.ok(!erMoli({ title: "Etna", body: "a".repeat(50) })); assert.ok(!erMoli({ title: "", body: "a".repeat(200), image: "x" })); });
test("takturinn: mest myndbönd, svo lesefni, og pása eftir 25", () => { const l = Array.from({ length: 52 }, (_, i) => tegund(i)), n = (t) => l.filter((x) => x === t).length; assert.equal(n("saga"), 40); assert.equal(n("moli"), 10); assert.equal(n("pasa"), 2); assert.equal(l[PASA], "pasa"); });
test("skjátextinn: fá orð í einu, ekkert orð týnist og tíminn vex", () => { const s = { texti: "Etna er virk eldkeila á Sikiley, og hæsta virka eldfjall Evrópu, 3329 m á hæð." }, b = skjatexti(s), o = b.flatMap((x) => x.ord); assert.equal(o.map((x) => x.o).join(" "), s.texti); assert.ok(b.every((x) => x.ord.length <= 4)); assert.ok(o.every((x, i) => x.fra < 1 && (!i || x.fra > o[i - 1].fra))); assert.equal(merki("Saga/Íslensk saga"), "#saga #íslensksaga"); });
test("handritin: myndirnar og glærurnar eru til og upplesturinn passar", () => { const lesa = (f) => JSON.parse(readFileSync(new URL("../data/" + f, import.meta.url), "utf8")), h = lesa("skrun-handrit.json"), t = lesa("skrun-hljod.json"); for (const [k, m] of Object.entries(h)) { const [slug, i] = k.split("/"); assert.ok(hreinarGlaerur(lesa(`glaerusafn/${slug}.json`).slides)[parseInt(i, 10)], k); assert.ok(m.krokur && m.senur.every((s) => lengd(s) > 900 && (s.texti || s.bid))); for (const f of m.senur.flatMap((s) => [...(s.myndir || []), ...(s.vidhengi ? [s.vidhengi] : [])])) assert.ok(existsSync(new URL("../" + f, import.meta.url)), f); assert.equal(t[k].t.length, m.senur.length + 1, k); assert.ok(existsSync(new URL(`../hljod/${k.replace("/", "-")}.mp3`, import.meta.url))); } });
const HANDRIT = JSON.parse(readFileSync(new URL("../data/skrun-handrit.json", import.meta.url), "utf8")), FLOKKAR = Object.fromEntries(JSON.parse(readFileSync(new URL("../data/glaerusafn/index.json", import.meta.url), "utf8")).stokkar.map((s) => [s.slug, s.flokkur]));
const vogin = (o = {}) => { const v = Object.fromEntries(Object.keys(HANDRIT).map((k) => [k, vaegi(k, HANDRIT[k], { flokkur: FLOKKAR[k.slice(0, k.lastIndexOf("/"))], ...o })])); return (k) => v[k]; }, hlutfall = (o, f, n = 3000) => { const v = vogin(o); let a = 0; for (let i = 0; i < n; i++) if (f(veljaNaesta(HANDRIT, [], v))) a++; return a / n; };
test("öll myndböndin koma áður en það sama kemur aftur, aldrei sama sniðið eða sami maðurinn tvisvar í röð, og raðirnar halda sér", () => {
  const v = vogin(), alls = Object.keys(HANDRIT).length; for (let n = 0; n < 4; n++) { const l = []; for (let i = 0; i < alls + 20; i++) l.push(veljaNaesta(HANDRIT, l, v)); assert.equal(new Set(l.slice(0, alls)).size, alls); let eins = 0; for (let i = 1; i < 150; i++) { assert.notEqual(manneskja(l[i]), manneskja(l[i - 1])); if (HANDRIT[l[i]].format === HANDRIT[l[i - 1]].format) eins++; } assert.ok(eins <= 12, String(eins)); const r = l.slice(0, alls).filter((k) => k.startsWith("101-")).map((k) => HANDRIT[k].rod); assert.deepEqual(r, [...r].sort((a, b) => a - b)); }
});
test("byrjunin er slembin: Churchill er sjaldan fyrstur og ekkert eitt myndband oft", () => { assert.ok(hlutfall({}, (k) => /\/39-/.test(k)) < 0.03); const v = vogin(), n = {}; for (let i = 0; i < 3000; i++) { const k = veljaNaesta(HANDRIT, [], v); n[k] = (n[k] || 0) + 1; } assert.ok(Math.max(...Object.values(n)) < 90 && Object.keys(n).length > 200); });
test("valið hallast að flokkum, kyni og því sem er horft á, en lokar engu úti", () => {
  const ithr = (k) => HANDRIT[k].efni.includes("Íþróttir"), konur = (k) => HANDRIT[k].efni.includes("Konur"), g = hlutfall({}, ithr), k0 = hlutfall({}, konur);
  const flokkar = flokkaahugi([{ slug: "a", flokkur: "Íþróttir" }, { slug: "b", flokkur: "Annað" }], { a: { sidast: Date.now(), nyleg: 10 }, b: { sidast: Date.now() } }); assert.deepEqual(flokkar, { "Íþróttir": 1 }); const m = hlutfall({ flokkar }, ithr); assert.ok(m > g * 1.4 && m < 0.6, `${g} ${m}`);
  assert.ok(hlutfall({ kyn: "kvk" }, konur) > k0 * 1.3); assert.ok(Math.abs(hlutfall({ kyn: "kk" }, konur) - k0) < 0.05); assert.equal(kynEftirNafni("Sólon Jónsson"), "kk"); assert.equal(kynEftirNafni("Júlía"), "kvk"); assert.equal(kynEftirNafni("Alex"), undefined);
  const horft = Object.fromEntries(Object.keys(HANDRIT).filter((k) => HANDRIT[k].efni.includes("Geimurinn")).slice(0, 6).map((k) => [k, [40, 1, 0]])), e = efnisahugi(horft, HANDRIT); assert.ok(e["Geimurinn"] > 0.3); assert.ok(vogin({ efni: e })("spendyr-v-ymis-spendyr/2-en") < vogin({ efni: e })(Object.keys(HANDRIT).findLast((k) => HANDRIT[k].efni.includes("Geimurinn"))));
  const k = Object.keys(HANDRIT)[5]; assert.ok(vogin({ horft: { [k]: [30, 1, Date.now()] } })(k) < 0.1);
});
test("krossaspurningar: ein við hvert myndband, þrír ólíkir kostir, og aðeins úr því sem var horft á í meira en tíu sekúndur", () => {
  const kr = JSON.parse(readFileSync(new URL("../data/skrun-krossar.json", import.meta.url), "utf8")); assert.deepEqual(Object.keys(kr).sort(), Object.keys(HANDRIT).sort());
  for (const [k, [sena, q, ...l]] of Object.entries(kr)) { assert.ok(sena < HANDRIT[k].senur.length - 1, k); assert.ok(q.endsWith("?") && q.length < 110 && !/^Spurt/.test(q), k); assert.equal(new Set(l).size, 3, k); assert.ok(l.every((x) => x && x.length < 50), k); }
  const [k] = Object.keys(kr).filter((x) => kr[x][0] === 2), x = { lykill: k, horft: 12, komst: 3 }; assert.equal(hvadaKross([x], kr), x); assert.equal(hvadaKross([{ ...x, horft: 10 }], kr), null); assert.equal(hvadaKross([{ ...x, komst: 2 }], kr), null); assert.equal(hvadaKross([x], kr, new Set([k])), null);
});
test("bækurnar koma í tímaröð og allir listar eru topp 5", () => { assert.deepEqual(iRod(["a", 2, "b", 0, 1], (k) => (typeof k === "number" ? k : undefined)), ["a", 0, "b", 1, 2]); const h = JSON.parse(readFileSync(new URL("../data/skrun-handrit.json", import.meta.url), "utf8")); for (const [k, m] of Object.entries(h)) if (m.format === "listi") assert.deepEqual(m.senur.filter((s) => s.nr).map((s) => s.nr), [5, 4, 3, 2, 1], k); });
test("leitin finnur nöfn, efni og innihald, þolir eina villu, og öll myndbönd eru flokkuð", () => {
  const h = JSON.parse(readFileSync(new URL("../data/skrun-handrit.json", import.meta.url), "utf8")), til = EFNI.flatMap(([, l]) => l), l = Object.entries(h).map(([k, m]) => ({ k, nafn: m.titill || "", leit: m.leit, efni: [...m.efni, SNID[m.format]], texti: m.senur.map((s) => s.texti).join(" ") })), nr = (q, v) => leita(l, q, v).map((x) => x.k.split("/")[1]);
  for (const x of l) { assert.ok(x.efni.every((e) => til.includes(e)), x.k); assert.ok(x.efni.some((e) => EFNI[0][1].includes(e)), x.k); if (/^(50|101)-/.test(x.k)) assert.ok(x.efni.some((e) => EFNI[1][1].includes(e)), x.k); } for (const e of til) assert.ok(nr("", [e]).length, e);
  assert.ok(nr("Churchill").slice(0, 2).every((k) => k.startsWith("39-"))); assert.equal(nr("einstien")[0], "41-en"); assert.equal(nr("caesar")[0], "5-en"); assert.deepEqual(nr("rúbíkon"), ["3-en"]); assert.ok(nr("rubicon").includes("5-en")); assert.ok(nr("tolkien").includes("62-en")); assert.deepEqual(nr("", ["Bókmenntir", "Fornöld"]), ["0-en"]); assert.equal(nr("xyzxyz").length, 0); assert.equal(nr("").length, l.length);
  assert.ok(naerri("einstien", "einstein") && naerri("darwn", "darwin") && !naerri("mozart", "picasso"));
});

test("myndirnar skiptast með textanum og engin sena lengri en þrjár sekúndur stendur á einni mynd að óþörfu", async () => {
  const { myndaskipti } = await import("../vefur/straumur.js");
  assert.deepEqual(myndaskipti([], 1), [0]); assert.deepEqual(myndaskipti([], 2), [0, 0.5]);
  const b = [0, 0.3, 0.55, 0.8].map((fra) => ({ ord: [{ fra }] })); assert.deepEqual(myndaskipti(b, 2), [0, 0.55]); const l = myndaskipti(b, 3); assert.equal(l.length, 3); assert.ok(l[0] < l[1] && l[1] < l[2]);
});

test("hvert myndbrot er til, á sér kyrrmynd og heimild, og er lítið", async () => {
  const lesa = (f) => JSON.parse(readFileSync(new URL("../data/" + f, import.meta.url), "utf8")), h = lesa("skrun-handrit.json"), heim = lesa("skrun-brot.json"), { statSync } = await import("node:fs");
  const brot = new Set(Object.values(h).flatMap((m) => m.senur.flatMap((s) => s.myndir || [])).filter((m) => m.endsWith(".mp4"))); assert.ok(brot.size > 20);
  for (const b of brot) { const u = (f) => new URL("../" + f, import.meta.url); assert.ok(statSync(u(b)).size < 800000, b); assert.ok(existsSync(u(b.replace("mp4", "webp"))), b); assert.match(heim[b][1], /^https:\/\/archive\.org\/details\//, b); }
});
test("skjátextinn: leturgerð og staður eru alltaf eins fyrir sama myndband, og efst er aldrei notað þar sem yfirlag er", () => {
  const h = JSON.parse(readFileSync(new URL("../data/skrun-handrit.json", import.meta.url), "utf8")), n = {}, st = {};
  for (const [k, m] of Object.entries(h)) {
    const u = utlit(k, m.format, m.efni || [], m.senur, m.folk); assert.deepEqual(u, utlit(k, m.format, m.efni || [], m.senur, m.folk)); assert.ok(LETUR[u.letur], k); assert.equal(u.stadir.length, m.senur.length);
    if (["listi", "aldur", "tier", "gettu"].includes(m.format)) assert.ok(!u.stadir.includes("uppi"), k); n[u.letur] = (n[u.letur] || 0) + 1; u.stadir.forEach((s) => (st[s] = (st[s] || 0) + 1));
  }
  assert.ok(Object.values(n).every((x) => x < Object.keys(h).length / 3), JSON.stringify(n)); assert.ok(st.nidri > st.midja && st.uppi > 0, JSON.stringify(st));
});
