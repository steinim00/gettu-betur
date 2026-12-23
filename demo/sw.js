// Þjónustuvinna appsins: tilkynningar, og síðan opnast án nets með því sem var skoðað síðast.
const GEYMSLA = "gb-app-3", MYNDIR = "gb-myndir-2", HAMARK_MYNDA = 400;

self.addEventListener("install", (e) => e.waitUntil(caches.open(GEYMSLA).then((c) => c.addAll(["./", "demo.css", "leikur.js", "sidur.js", "gogn.js", "stjorn.js", "aefing.js", "aefingaval.js", "tillogur.js", "teikningar.js", "glaerur.js", "fjoldi.js", "app.js", "myndir.js", "nemspil.js", "stillingar.js", "runa.js", "innskraning.js", "profid.js", "ikon/merki.svg", "../data/glaerusafn/index.json"])).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((n) => n.startsWith("gb-") && n !== GEYMSLA && n !== MYNDIR).map((n) => caches.delete(n)))).then(() => self.clients.claim())));

self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin || e.request.headers.has("range")) return;
  // Myndir koma strax úr geymslunni og eru endurnýjaðar í bakgrunni. Allt annað er alltaf sótt nýtt, geymslan er bara varaleið án nets.
  if (/\.(webp|png|jpe?g|gif|svg)$/i.test(u.pathname)) e.respondWith(mynd(e)); else e.respondWith(nytt(e));
});
async function mynd(e) {
  const c = await caches.open(MYNDIR), til = await c.match(e.request); if (til) { e.waitUntil(fetch(e.request).then((s) => s.ok && c.put(e.request, s)).catch(() => {})); return til; }
  const s = await fetch(e.request); if (s.ok) e.waitUntil(c.put(e.request, s.clone()).then(async () => { const l = await c.keys(); await Promise.all(l.slice(0, Math.max(0, l.length - HAMARK_MYNDA)).map((k) => c.delete(k))); }).catch(() => {})); return s;
}
async function nytt(e) {
  const c = await caches.open(GEYMSLA);
  try { const s = await fetch(e.request); if (s.ok) e.waitUntil(c.put(e.request, s.clone()).catch(() => {})); return s; }
  catch (villa) { const til = (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === "navigate" && (await c.match("./"))); if (til) return til; throw villa; }
}

// Tilkynning frá þjálfaranum (scripts/tilkynningar/Code.gs sendir { data: { titill, texti, slod } }).
// iPhone krefst þess að hver sending sýni tilkynningu, annars er leyfið tekið af.
self.addEventListener("push", (e) => {
  let d = {}; try { const g = e.data.json(); d = g.data || g; } catch { d = { texti: e.data?.text() }; }
  e.waitUntil(self.registration.showNotification(d.titill || "Gettu betur", { body: d.texti || "", icon: "ikon/ikon-192.png", badge: "ikon/takn-96.png", lang: "is", data: { slod: d.slod || "" } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close(); const slod = String(e.notification.data?.slod || "").replace(/[^a-z0-9/-]/gi, ""), til = new URL("./" + (slod ? "#" + slod : ""), self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window" }).then(async (l) => { const g = l.find((c) => c.url.startsWith(self.registration.scope)); if (!g) return self.clients.openWindow(til); await g.focus(); if (slod) g.postMessage({ slod }); }));
});
