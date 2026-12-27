// Virkar spurningar í einum þjöppuðum pakka handa nemendum: meta/nemapakki = { v, n, t } og meta/nemapakki-0, -1 ...
// KVÓTI: nemandinn les 2 skjöl (og svo ekkert fyrr en nýr pakki kemur) í stað eins lesturs á hverja spurningu sem hann sér.
// Rétt svör eru ALDREI hér, og ekki heldur spurningar úr prófum (handvirk) eða óvirkar. Vafri þjálfarans skrifar pakkann (spurningaGeymsla.js).
// Spurning sem vantar í pakkann er sótt ein og sér eins og áður, svo pakkinn má vera á eftir.
import { db } from "./firebase-config.js";
import { idb, ut, inn, thjappa, afthjappa } from "./vafrageymsla.js";
import { doc, getDoc, writeBatch, Bytes } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const BITI = 900000, DAGUR = 86400000, ATHUGA = 3 * 3600000, ENDIST = 14 * DAGUR, LYKILL = "nemapakki", SKRA = doc(db, "meta", "nemapakki");
const hluti = (i) => doc(db, "meta", `nemapakki-${i}`);
export const iPakka = (g) => g.active === true && !!g.text && !!g.verkefniId && !g.handvirk;

// q: Map(id -> gögn). Aðeins vafri þjálfarans hefur leyfi til að skrifa.
export async function vistaNemapakka(q) {
  if (typeof CompressionStream !== "function") return;
  try {
    const g = await thjappa(JSON.stringify([...q].filter(([, x]) => iPakka(x)).map(([id, x]) => [id, ut(x)])));
    const n = Math.ceil(g.length / BITI), v = Date.now(), b = writeBatch(db);
    for (let i = 0; i < n; i++) b.set(hluti(i), { v, b: Bytes.fromUint8Array(g.slice(i * BITI, (i + 1) * BITI)) });
    b.set(SKRA, { v, n });
    await b.commit();
    return v;
  } catch (villa) {
    console.warn("Gat ekki vistað nemapakkann", villa);
  }
}

let bid = null;
// Map(id -> gögn) eða null ef enginn pakki er til (þá er lesið eins og áður)
export const nemapakki = () => (bid ??= saekja().catch((villa) => { console.warn("Nemapakki", villa); return null; }));
async function saekja() {
  const c = await idb("readonly", (g) => g.get(LYKILL)), nu = Date.now(), gildur = c && nu - c.v < ENDIST;
  if (gildur && nu - c.athugad < ATHUGA) return vekja(c.l);
  const s = (await getDoc(SKRA)).data();
  if (!s || nu - s.v > ENDIST || typeof DecompressionStream !== "function") return null;
  if (gildur && c.v === s.v) { idb("readwrite", (g) => g.put({ ...c, athugad: nu }, LYKILL)); return vekja(c.l); }
  const skjol = (await Promise.all(Array.from({ length: s.n }, (_, i) => getDoc(hluti(i))))).map((d) => d.data());
  if (skjol.some((d) => d?.v !== s.v)) return gildur ? vekja(c.l) : null; // verið að skrifa nýjan
  const l = JSON.parse(await afthjappa(skjol.map((d) => d.b.toUint8Array())));
  idb("readwrite", (g) => g.put({ v: s.v, athugad: nu, l }, LYKILL)); return vekja(l);
}
const vekja = (l) => new Map(l.map(([id, g]) => [id, inn(g)]));
// Pakkinn ef hann er kominn innan tímans. Hægt net má ekki tefja leikinn.
export const nemapakkiFljott = (ms = 2500) => Promise.race([nemapakki(), new Promise((r) => setTimeout(r, ms, null))]);
