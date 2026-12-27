// Geymsla í vafranum og þjöppun, sameiginlegt fyrir spurningasafn þjálfarans (spurningaGeymsla.js) og pakka nemenda (nemapakki.js).
import { Timestamp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

// Timestamp þolir ekki JSON - geymt sem { __ts: ms } og vakið aftur.
export function ut(v) {
  if (v instanceof Timestamp) return { __ts: v.toMillis() };
  if (Array.isArray(v)) return v.map(ut);
  if (v && typeof v === "object") {
    const o = {};
    for (const k of Object.keys(v)) o[k] = ut(v[k]);
    return o;
  }
  return v;
}
export function inn(v) {
  if (Array.isArray(v)) return v.map(inn);
  if (v && typeof v === "object") {
    if (typeof v.__ts === "number" && Object.keys(v).length === 1) return Timestamp.fromMillis(v.__ts);
    const o = {};
    for (const k of Object.keys(v)) o[k] = inn(v[k]);
    return o;
  }
  return v;
}

// localStorage rúmar um 5 MB. Komist safnið ekki fyrir þar fer það í IndexedDB, annars væri það sótt allt í hvert sinn (þúsundir lestra).
export function idb(hamur, f) {
  return new Promise((r) => {
    try {
      const o = indexedDB.open("gb-spurningasafn", 1);
      o.onupgradeneeded = () => o.result.createObjectStore("g");
      o.onerror = () => r(null);
      o.onsuccess = () => {
        const t = o.result.transaction("g", hamur), b = f(t.objectStore("g"));
        t.oncomplete = () => { o.result.close(); r(b.result ?? null); };
        t.onerror = t.onabort = () => { o.result.close(); r(null); };
      };
    } catch (villa) {
      r(null);
    }
  });
}

const straumur = (gogn, s) => new Response(new Blob(gogn).stream().pipeThrough(s));
export const thjappa = async (texti) => new Uint8Array(await straumur([texti], new CompressionStream("gzip")).arrayBuffer());
export const afthjappa = (bitar) => straumur(bitar, new DecompressionStream("gzip")).text();
