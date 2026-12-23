import test from "node:test";
import assert from "node:assert/strict";
import { reiknaHond, thrjuSpil } from "../vefur/tillogur.js";
import { draga, lesaSogu, FYRSTU } from "../vefur/aefingaval.js";

const nu = Date.UTC(2026, 11, 23), d = (n) => nu - n * 86400000;
const sofn = [["a", "Saga"], ["b", "Saga"], ["c", "Saga"], ["d", "Tónlist"], ["e", "Tónlist"], ["f", "Matur"]].map(([slug, flokkur]) => ({ slug, titill: slug.toUpperCase(), flokkur, alls: 20 }));
const hond = (x) => reiknaHond({ sofn, nu, ...x });

test("það sem þjálfarinn setti kemur fyrst, svo það sem er í gangi, nýlegast fyrst", () => {
  const h = hond({ virkni: { a: { svarad: 10, rett: 9, sidast: d(1), nyleg: 10 }, b: { svarad: 10, rett: 9, sidast: d(40) } }, uthlutad: ["f"] });
  assert.deepEqual(h.slice(0, 3).map((x) => x.slug), ["f", "a", "b"]);
  assert.match(h[0].astaeda, /Ekki byrjað/);
});
test("það sem þjálfarinn setti er fremst þótt annað safn gangi illa og sé í gangi", () => {
  const h = hond({ virkni: { a: { svarad: 12, rett: 2, sidast: d(0), nyleg: 12 } }, valin: { a: nu }, uthlutad: ["f"] });
  assert.equal(h[0].slug, "f");
});
test("klárað safn með góðum árangri dettur út en slakt safn kemur í upprifjun", () => {
  const h = hond({ virkni: { a: { svarad: 20, rett: 19, sidast: d(1) }, d: { svarad: 20, rett: 8, sidast: d(3) } } });
  assert.ok(!h.some((x) => x.slug === "a"));
  assert.equal(h.find((x) => x.slug === "d").tegund, "upprifjun");
});
test("ný söfn koma úr flokkum sem nemandinn er í", () => {
  const h = hond({ virkni: { d: { svarad: 5, rett: 5, sidast: d(0), nyleg: 5 } } });
  assert.deepEqual(h.map((x) => [x.slug, x.tegund]), [["d", "gangi"], ["e", "nytt"]]);
});
test("tveir nemendur með ólíka virkni fá ólíka hönd og nýr nemandi fær enga", () => {
  const x = hond({ virkni: { a: { svarad: 3, rett: 3, sidast: d(0) } } }).map((s) => s.slug), y = hond({ virkni: { d: { svarad: 3, rett: 3, sidast: d(0) } } }).map((s) => s.slug);
  assert.notDeepEqual(x, y);
  assert.deepEqual(hond({}), []);
});

const banki = Array.from({ length: 400 }, (_, i) => ({ id: "q" + i, texti: "s" + i, svar: "v" + i }));
const s = (i, rett) => ({ ...banki[i], rett });
test("æfing: missir frá síðast kemur frá 6. spurningu, tvisvar misst fer í pásu, ónotaðar ganga fyrir", () => {
  const saga = lesaSogu([{ spurningar: [s(0, false), s(1, false), s(2, true)] }, { spurningar: [s(0, false), s(1, true), s(3, false)] }]);
  assert.deepEqual([...saga.pasa], ["q0"]);
  assert.deepEqual(saga.missir.map((x) => x.id), ["q3"]);
  for (let k = 0; k < 50; k++) {
    const r = draga({ banki, saga, pakkar: 4 }), ids = r.listi.map((x) => x.id);
    assert.equal(ids.length, 100); assert.equal(new Set(ids).size, 100);
    assert.ok(ids.indexOf("q3") >= FYRSTU); assert.ok(!ids.includes("q0")); assert.ok(!ids.includes("q1") && !ids.includes("q2"));
  }
});
test("æfing: merktar spurningar haldast þegar dregið er aftur", () => {
  const r = draga({ banki, saga: lesaSogu([]), listi: [s(9, true), s(8, null)], pakkar: 1 });
  assert.equal(r.listi[0].id, "q9"); assert.ok(r.listi.some((x) => x.id === "q8")); assert.equal(r.listi.filter((x) => x.id === "q9").length, 1);
});

import { readFileSync, readdirSync } from "node:fs";
import { hreinarGlaerur } from "../vefur/glaerur.js";
test("glærurnar sem nemandinn er að lesa koma á forsíðuna með stöðu", () => {
  const h = hond({ virkni: { f: { opnad: d(0), lengst: 12, af: 40 } } });
  assert.equal(h[0].slug, "f"); assert.match(h[0].astaeda, /12 af 40/);
});
test("titilglæra með skóla og ári er aldrei sýnd, í neinu glærusafni", () => {
  const mappa = new URL("../data/glaerusafn/", import.meta.url), eftir = [];
  for (const f of readdirSync(mappa)) {
    const g = JSON.parse(readFileSync(new URL(f, mappa))); if (!g.slides) continue; const h = hreinarGlaerur(g.slides);
    assert.ok(h.length >= g.slides.length - 2, g.slug); if (h.length === g.slides.length) eftir.push(g.slug);
    for (const s of h) assert.ok(!/^(gettu\s*betur|MS|FG|TS|tækniskólinn)\s*(19|20)\d\d$/i.test((s.body || "").trim()), `${g.slug}: ${s.title}`);
  }
  assert.ok(eftir.includes("fanar-iii-afrika"), "fyrsta glæran þar er fáni, ekki titill");
});

test("safn sem nemandinn merkti lesið biður um spurningar, ekki meiri lestur", () => {
  const h = hond({ virkni: { f: { opnad: d(0), lengst: 12, af: 40, lesid: d(0) } } });
  assert.equal(h[0].slug, "f"); assert.match(h[0].astaeda, /spurningar eftir/);
});

test("forsíðan er eitt safn og Hraðapakkinn, eigin spil sjást öll og það sem er tekið af kemur ekki aftur", () => {
  const rod = ["a", "b", "c", "d"].map((slug) => ({ slug })), s = (x) => thrjuSpil(rod, { nu, ...x }).map((y) => y.slug);
  assert.deepEqual(s({}), ["a"]);
  assert.deepEqual(s({ eigin: ["b", "c", "d"] }), ["b", "c", "d"]);
  assert.deepEqual(s({ eigin: ["c"], fylla: [] }), ["a", "c"], "eigið val bætist við tillöguna");
  assert.deepEqual(s({ falin: { a: nu } }), [], "plássið er autt samdægurs");
  assert.deepEqual(s({ falin: { a: nu - 2 * 86400000 } }), ["b"], "næsta dag kemur annað safn, ekki það sama");
  assert.deepEqual(s({ falin: { app: nu, hradapakki: nu } }), ["a"]);
});
