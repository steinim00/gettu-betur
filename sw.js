// Þjónustuvinna appsins: tilkynningar, og síðan opnast án nets með því sem var skoðað síðast.
const GEYMSLA = "gb-app-135", MYNDIR = "gb-myndir-2", HAMARK_MYNDA = 400;

self.addEventListener("install", (e) => e.waitUntil(caches.open(GEYMSLA).then((c) => c.addAll(["./", "vefur/demo.css", "vefur/leikur.js", "vefur/sidur.js", "vefur/reitir.js", "vefur/toga.js", "vefur/gogn.js", "vefur/faldar.js", "vefur/nyjar.js", "vefur/stjorn.js", "vefur/hnipp.js", "vefur/opnun.js", "vefur/sending.js", "vefur/tilksaga.js", "vefur/timasetning.js", "vefur/aefing.js", "vefur/spegill.js", "vefur/aefingaval.js", "vefur/tillogur.js", "vefur/teikningar.js", "vefur/glaerur.js", "vefur/fjoldi.js", "vefur/app.js", "vefur/skrun.js", "vefur/straumur.js", "vefur/taktur.js", "vefur/myndir.js", "vefur/nemspil.js", "vefur/stillingar.js", "vefur/runa.js", "vefur/bidrod.js", "vefur/virkni.js", "vefur/ferill.js", "vefur/flokkateikningar.js", "vefur/safnateikningar.js", "vefur/einstakar.js", "vefur/innskraning.js", "vefur/profid.js", "vefur/ikon/merki.svg", "data/glaerusafn/index.json", "js/yfirferd.js", "manifest.webmanifest"])).then(() => self.skipWaiting())));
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
  e.waitUntil(self.registration.showNotification(d.titill || "Gettu betur", { body: d.texti || "", icon: `vefur/ikon/${/^[a-z]{1,12}$/.test(d.skap || "") ? "skap-" + d.skap : "gb3-192"}.png`, badge: "vefur/ikon/takn-96.png", lang: "is", vibrate: [180, 90, 180], data: { slod: d.slod || "", id: d.id || "" } }));
});
// Opin síða er notuð aftur, en ekki gamli vefurinn sem er undir sömu slóð
self.addEventListener("notificationclick", (e) => {
  e.notification.close(); const slod = String(e.notification.data?.slod || "").replace(/[^a-z0-9/-]/gi, ""), id = String(e.notification.data?.id || "").replace(/[^a-z0-9]/g, ""), til = new URL("./" + (id ? "?t=" + id : "") + (slod ? "#" + slod : ""), self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window" }).then(async (l) => { const rot = new URL(self.registration.scope).pathname, g = l.find((c) => [rot, rot + "index.html"].includes(new URL(c.url).pathname)); if (!g) return self.clients.openWindow(til); await g.focus(); if (slod || id) g.postMessage({ slod, id }); }));
});
