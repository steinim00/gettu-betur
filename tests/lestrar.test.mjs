// Fer síðan sparlega með lestrana? Gervigagnagrunnur telur hvert lesið skjal.
import { test, beforeEach } from "node:test"; import assert from "node:assert/strict"; import { registerHooks, createRequire } from "node:module"; import zlib from "node:zlib";
import { samstillaSvor } from "../js/svorasamstilling.js";

const G = (globalThis.__G = { skjol: new Map(), lestrar: 0, talningar: 0 });
class Timi { constructor(m) { this.m = m; } toMillis() { return this.m; } static fromMillis(m) { return new Timi(m); } }
class Bytes { constructor(u) { this.u = u; } static fromUint8Array(u) { return new Bytes(u); } toUint8Array() { return this.u; } }
Object.assign(G, { Timi, Bytes });
const FS = `const G = globalThis.__G; export const Timestamp = G.Timi, Bytes = G.Bytes;
const snap = (s) => ({ id: s.split("/").pop(), exists: () => G.skjol.has(s), data: () => G.skjol.get(s) }), safnid = (n) => [...G.skjol.keys()].filter((s) => s.startsWith(n + "/"));
export const collection = (db, ...l) => ({ n: l.join("/") }), doc = (db, ...l) => l.join("/"), documentId = () => "id", where = (a, b, c) => c, query = (s, ids) => ({ ...s, ids });
export const getDoc = async (s) => { G.lestrar++; return snap(s); };
export const getDocs = async (q) => { const d = safnid(q.n).filter((s) => !q.ids || q.ids.includes(s.split("/").pop())).map(snap); G.lestrar += Math.max(1, d.length); return { docs: d, forEach: (f) => d.forEach(f) }; };
export const getCountFromServer = async (q) => { const n = safnid(q.n).length; G.lestrar += Math.max(1, Math.ceil(n / 1000)); G.talningar++; return { data: () => ({ count: n }) }; };
export const serverTimestamp = () => new G.Timi(Date.now()), deleteField = () => undefined;
export const setDoc = async (s, g) => { const f = G.skjol.get(s) || {}; G.skjol.set(s, { ...f, ...g, ...(g.breytt ? { breytt: { ...f.breytt, ...g.breytt } } : {}) }); };
export const writeBatch = () => { const l = []; return { set: (...a) => l.push(a), commit: async () => { for (const [s, g] of l) await setDoc(s, g); } }; };`;
registerHooks({
  resolve: (s, c, n) => (s.includes("firebase-firestore.js") ? { url: "gervi:fs", shortCircuit: true } : s.includes("firebase-config.js") ? { url: "gervi:cfg", shortCircuit: true } : n(s, c)),
  load: (u, c, n) => (u === "gervi:fs" ? { format: "module", source: FS, shortCircuit: true } : u === "gervi:cfg" ? { format: "module", source: "export const db = {};", shortCircuit: true } : n(u, c))
});
const geymsla = new Map(); globalThis.localStorage = { getItem: (k) => geymsla.get(k) ?? null, setItem: (k, v) => geymsla.set(k, v), removeItem: (k) => geymsla.delete(k) };
let nr = 0; const nyrVafri = () => { geymsla.clear(); return sidan(); }, sidan = () => import(`../js/spurningaGeymsla.js?${nr++}`); // sidan: sami vafri, síðan opnuð aftur
const N = 3000, baeta = (id) => { G.skjol.set(`questions/${id}`, { text: "Sp " + id, active: true, verkefniId: "v", createdAt: new Timi(5) }); G.skjol.set(`answers/${id}`, { correctAnswers: [id] }); };
const kostar = async (f) => { G.lestrar = 0; const r = await f(); await new Promise((x) => setTimeout(x, 60)); return [G.lestrar, r]; };
const META = "meta/spurningaBreytingar", saekja = (m) => () => m.samstillaSpurningasafn({ medSvorum: true });
beforeEach(() => { G.skjol.clear(); for (let i = 0; i < N; i++) baeta("q" + i); G.skjol.set(META, { breytt: {}, uppfaert: new Timi(1000) }); });

test("allt er aðeins sótt í fyrsta sinn, næsti vafri notar pakkann", async () => {
  const [a] = await kostar(saekja(await nyrVafri())); assert.ok(a >= 2 * N);
  const [b, c] = await kostar(saekja(await nyrVafri())); assert.ok(b < 15, `${b} lestrar`); assert.equal(c.q.size, N); assert.equal(c.a.size, N);
  const [d] = await kostar(saekja(await sidan())); assert.equal(d, 1); // ekkert breytt og nýlega talið
});
test("skráð breyting: aðeins hún er sótt", async () => {
  await kostar(saekja(await nyrVafri())); baeta("ny"); Object.assign(G.skjol.get(META), { breytt: { ny: new Timi(2000) }, uppfaert: new Timi(2000) });
  const [b, c] = await kostar(saekja(await sidan())); assert.ok(b < 10, `${b} lestrar`); assert.equal(c.q.size, N + 1); assert.deepEqual(c.a.get("ny"), ["ny"]);
});
test("óskráð breyting: allt sótt einu sinni, og pakkinn endurnýjaður fyrir næsta vafra", async () => {
  await kostar(saekja(await nyrVafri())); baeta("oskrad"); geymsla.delete("gb-bankatalid");
  const [a, c] = await kostar(saekja(await sidan())); assert.ok(a >= 2 * N); assert.equal(c.q.size, N + 1);
  const [b, d] = await kostar(saekja(await nyrVafri())); assert.ok(b < 15, `${b} lestrar`); assert.equal(d.q.size, N + 1);
});
test("úrelt safn í vafra en góður pakki: pakkinn dugar", async () => {
  await kostar(saekja(await nyrVafri())); const gamalt = new Map(geymsla);
  baeta("x"); await kostar(saekja(await nyrVafri())); geymsla.clear(); gamalt.forEach((v, k) => geymsla.set(k, v)); geymsla.delete("gb-bankatalid");
  const [a, c] = await kostar(saekja(await sidan())); assert.ok(a < 20, `${a} lestrar`); assert.equal(c.q.size, N + 1);
});
test("eytt spurning hverfur", async () => {
  await kostar(saekja(await nyrVafri())); G.skjol.delete("questions/q5"); G.skjol.delete("answers/q5"); Object.assign(G.skjol.get(META), { breytt: { q5: new Timi(3000) }, uppfaert: new Timi(3000) });
  const [a, c] = await kostar(saekja(await sidan())); assert.ok(a < 10); assert.equal(c.q.size, N - 1); assert.ok(!c.a.has("q5"));
});
test("scripts/banki.js les pakkann en ekki allan bankann", async () => {
  await kostar(saekja(await nyrVafri())); const t = G.skjol.get(META).pakki.t; baeta("ny"); G.skjol.get(META).breytt = { ny: new Timi(t + 5) };
  const s = (sl) => ({ exists: G.skjol.has(sl), data: () => { const d = G.skjol.get(sl); return d?.b ? { ...d, b: d.b.u } : d; } }), db = { doc: (sl) => ({ sl, get: async () => s(sl) }), getAll: async (...r) => r.map((x) => s(x.sl)) };
  const { l, lestrar } = await createRequire(import.meta.url)("../scripts/banki.js").saekjaBanka(db); assert.equal(l.length, N + 1); assert.ok(lestrar < 10); assert.deepEqual(l.find((x) => x.id === "ny").svor, ["ny"]);
});

test("pakki nemenda: 3 lestrar fyrir allar spurningarnar, engin svör, engin próf", async () => {
  G.skjol.set("questions/prof", { text: "Próf", active: true, verkefniId: "p", handvirk: true }); G.skjol.set("questions/ov", { text: "Óvirk", active: false, verkefniId: "v" });
  await kostar(saekja(await nyrVafri())); const m = await import(`../js/nemapakki.js?${nr++}`), [a, p] = await kostar(m.nemapakki);
  assert.ok(a <= 3, `${a} lestrar`); assert.equal(p.size, N); assert.equal(p.get("q7").text, "Sp q7"); assert.equal(p.get("q7").createdAt.toMillis(), 5); assert.ok(!p.has("prof") && !p.has("ov"));
  assert.ok(![...p.values()].some((g) => "correctAnswers" in g)); const [b] = await kostar(m.nemapakki); assert.equal(b, 0);
});
test("pakki nemenda: enginn pakki til gefur null, svo lesið er eins og áður", async () => { const m = await import(`../js/nemapakki.js?${nr++}`); assert.equal(await m.nemapakki(), null); });
test("pakki nemenda er ekki skrifaður aftur ef ekkert breyttist", async () => {
  await kostar(saekja(await nyrVafri())); const v = G.skjol.get("meta/nemapakki").v; await kostar(saekja(await nyrVafri())); assert.equal(G.skjol.get("meta/nemapakki").v, v);
});

/* ---------- Svör nemenda ---------- */
const heimur = (l) => { const n = { ny: 0, telja: 0, allt: 0 }; return { n, ny: async (t) => (n.ny++, l.filter((x) => x[2] > t)), telja: async () => (n.telja++, l.length), allt: async () => (n.allt++, [...l]) }; };
test("svör: fyrst öll, svo aðeins ný", async () => {
  const l = [["a", "1", 10], ["b", "2", 20]], g = await samstillaSvor(null, 2, heimur(l)); l.push(["c", "3", 30]);
  const h = heimur(l), g2 = await samstillaSvor(g, 3, h); assert.equal(g2.l.length, 3); assert.deepEqual(h.n, { ny: 1, telja: 0, allt: 0 });
});
test("svör: teljari á eftir kostar talningu en ekki öll svörin", async () => {
  const l = [["a", "1", 10]], g = await samstillaSvor(null, 1, heimur(l)); l.push(["b", "2", 20]);
  const h = heimur(l), g2 = await samstillaSvor(g, 1, h); assert.equal(g2.l.length, 2); assert.equal(g2.fravik, 1); assert.deepEqual(h.n, { ny: 1, telja: 1, allt: 0 });
});
test("svör: „byrja aftur“ fjarlægir eydd svör", async () => {
  const g = await samstillaSvor(null, 3, heimur([["a", "1", 10], ["b", "2", 20], ["c", "3", 30]]));
  const h = heimur([["c", "3", 30]]), g2 = await samstillaSvor(g, 1, h); assert.deepEqual(g2.l.map((x) => x[0]), ["c"]); assert.equal(h.n.allt, 1);
});
