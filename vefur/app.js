// Appið: setja síðuna upp á síma eða tölvu, og tilkynningar.
import { LIST } from "./teikningar.js";
import { ROT } from "./gogn.js";
import { PUSH_LYKILL, SENDINGARSLOD, UTGAFA } from "./stillingar.js";
const IKON = window.DEMO_PAKKI ? "" : new URL("ikon/", import.meta.url).href;
const syni = !!window.DEMO_PAKKI, rammi = window.top !== window.self;
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
export const uppsett = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
export const tilbuid = !!(PUSH_LYKILL && SENDINGARSLOD);
// Geymt með lyklinum: hafi verið kveikt áður en sendingar voru tengdar þarf að kveikja aftur, annars væri tækið óskráð.
const merkid = "1" + PUSH_LYKILL;
const kveikt = () => { try { return localStorage.getItem("gb-tilkynningar") === merkid; } catch { return false; } }, muna = (a) => { try { a ? localStorage.setItem("gb-tilkynningar", merkid) : localStorage.setItem("gb-tilkynningar", "0"); } catch { /* skiptir ekki máli */ } };

// Ýtt á tilkynningu: auðkennið kemur í slóðinni (?t=) eða skilaboði frá þjónustuvinnunni og bíður þar til nemandinn er kominn inn
let bidur = "", skraOpnun = null; const opnud = (id) => { if (/^t[a-z0-9]{1,16}$/.test(id || "")) bidur = id; if (bidur && skraOpnun) { skraOpnun(bidur); bidur = ""; } };
{ const u = new URLSearchParams(location.search), id = u.get("t"); if (id) { u.delete("t"); history.replaceState(history.state, "", location.pathname + (u.size ? "?" + u : "") + location.hash); opnud(id); } }
export function tengjaOpnun(gera) { skraOpnun = gera; opnud(); }
let bod = null, uppfaera = () => {}, skraning = null;
// Spilið á forsíðunni: sést þangað til appið er sett upp eða spilið er tekið af
export async function saekjaApp(fara) { if (!bod) return fara("app"); bod.prompt(); await bod.userChoice; bod = null; uppfaera(); }
// Síða sem er opin dögum saman (t.d. appið) sækir nýja útgáfu sjálf, en aldrei á meðan verið er að svara, skrifa eða taka próf
function vaktaUtgafu(ma) {
  let sidast = Date.now();
  const ga = async () => { if (Date.now() - sidast < 300000) return; sidast = Date.now(); try { const t = await (await fetch(ROT + "sw.js", { cache: "no-store" })).text(), ny = t.match(/gb-app-\d+/)?.[0]; if (ny && ny !== UTGAFA && ma()) location.reload(); } catch { /* reynt aftur næst */ } };
  document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && ga()); setInterval(ga, 600000);
}
export function raesaAppid(endurteikna, fara, ma) {
  uppfaera = endurteikna; if (syni) return; vaktaUtgafu(ma);
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); bod = e; uppfaera(); });
  addEventListener("appinstalled", () => { bod = null; uppfaera(); });
  if ("serviceWorker" in navigator) { skraning = navigator.serviceWorker.register(ROT + "sw.js").catch((v) => { console.warn(v); return null; }); navigator.serviceWorker.addEventListener("message", (e) => { opnud(e.data?.id); if (e.data?.slod) fara(e.data.slod); }); }
}

const skref = (l) => `<ol class="skref">${l.map((s) => `<li>${s}</li>`).join("")}</ol>`;
function uppsetning() {
  if (syni) return "<p>Þetta er bara sýnishorn. Appið er sett upp af síðunni sjálfri.</p>";
  if (uppsett()) return "<p>Appið er uppsett og þú ert að nota það.</p>";
  if (rammi) return `<p>Opnaðu síðuna í eigin glugga til að setja appið upp.</p><a class="takki tengt" href="./#app" target="_blank" rel="noopener">Opna í glugga</a>`;
  if (bod) return `<p>Síðan opnast þá eins og önnur öpp, án vafrastikunnar.</p><button class="takki" data-app="setjaupp">Sækja appið</button>`;
  if (ios) return skref(["Ýttu á deilingarhnappinn í Safari", "Veldu „Bæta á heimaskjá“ (Add to Home Screen)", "Opnaðu appið af heimaskjánum og kveiktu á tilkynningum þar"]);
  return skref(["Opnaðu síðuna í Chrome eða Edge", "Opnaðu valmynd vafrans, punktana þrjá", "Veldu „Setja upp“ (Install) eða „Bæta á heimaskjá“"]);
}
// Síða getur ekki sjálf látið tilkynningu renna niður á skjáinn. Á Android ræður notandinn því í stillingum símans.
const ANDROID = /SM-|SamsungBrowser/i.test(navigator.userAgent) || navigator.userAgentData?.brands?.some((b) => /samsung/i.test(b.brand)) || /; K\)/.test(navigator.userAgent)
  // Samsung felur flokkana þar til kveikt er á þeim. Chrome gefur ekki upp tegund símans (hann segist heita „K“), svo þau skref fá allir sem gætu verið á Samsung.
  ? ["Á Samsung: opnaðu Settings, Notifications og Advanced settings og kveiktu á „Manage notification categories for each app“", "Haltu fingri á GB á heimaskjánum, ýttu á <b>i</b> og veldu Notifications", "Veldu Notification categories neðst og svo flokkinn sem er þar", "Veldu Alert og kveiktu á „Show as pop-up“"]
  : ["Haltu fingri á GB á heimaskjánum og ýttu á <b>i</b> (App info)", "Veldu Tilkynningar (Notifications) og svo flokkinn sem er þar", "Veldu „Alert“ og kveiktu á „Pop on screen“"];
const birtast = () => (!/Android/i.test(navigator.userAgent) && !ios ? "" : `<p><b>Rennur tilkynningin ekki niður á skjáinn?</b></p>${skref(ios
  ? ["Opnaðu Stillingar (Settings) í símanum og veldu Tilkynningar (Notifications)", "Veldu GB", "Kveiktu á borðum (Banners) og hljóði"]
  : ANDROID)}`);
function tilkynningar() {
  if (syni || rammi) return `<p>${syni ? "Tilkynningar virka á síðunni sjálfri, ekki í sýnishorninu." : "Opnaðu síðuna í eigin glugga til að kveikja á tilkynningum."}</p>`;
  if (!("Notification" in window) || !("serviceWorker" in navigator)) return `<p>${ios ? "Á iPhone virka tilkynningar aðeins í appinu. Settu það fyrst upp og opnaðu það af heimaskjánum." : "Þessi vafri styður ekki tilkynningar."}</p>`;
  if (Notification.permission === "denied") return "<p>Lokað er á tilkynningar. Opnaðu fyrir þær í stillingum símans eða vafrans.</p>";
  if (Notification.permission === "granted" && kveikt()) return `<p>Kveikt er á tilkynningum í þessu tæki.</p><div class="tvo"><button class="gera" data-app="profa">Prófa</button><button class="gera" data-app="slokkva">Slökkva</button></div>${birtast()}${tilbuid ? "" : '<p class="smaletur">Sendingar frá þjálfaranum eru ekki tengdar enn.</p>'}`;
  return `<p>Leyfðu bikarnum að hnippa í þig þegar eitthvað er að gerast. Hann lofar að vera (næstum) aldrei í fýlu.</p><button class="takki" data-app="kveikja">Kveikja á tilkynningum</button>`;
}
const SIMI = '<svg viewBox="40 0 120 210" aria-hidden="true">' + LIST.app.ut + "</svg>", BJALLA = '<svg viewBox="0 0 120 120" aria-hidden="true"><g class="bjallan"><path d="M60 8a9 9 0 0 1 9 9c15 4 24 17 24 33v22l11 15H16l11-15V50c0-16 9-29 24-33a9 9 0 0 1 9-9z" fill="#ffcb1f" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="M46 96a14 14 0 0 0 28 0z" fill="#fff"/></g></svg>';
export const appsida = () => `<h1>Appið</h1><div class="appnet"><article class="sp appspil" style="--c:#0a7280"><div class="fr">${SIMI}<h2 class="L">Sækja appið</h2>${uppsetning()}</div></article><article class="sp appspil" style="--c:#7a2f9e"><div class="fr">${BJALLA}<h2 class="L">Tilkynningar</h2>${tilkynningar()}</div></article></div>`;

/* ---------- Tækið skráð svo þjálfarinn geti sent ---------- */
// Einu skrifin: tækið sett á eigið notandaskjal, users/{uid}.tilkynningar.{lykill} = { token, timi }.
async function eldur() {
  const s = "https://www.gstatic.com/firebasejs/10.12.5/", [{ app, auth, db }, a, f, m] = await Promise.all([import("../js/firebase-config.js"), import(s + "firebase-auth.js"), import(s + "firebase-firestore.js"), import(s + "firebase-messaging.js")]);
  const u = await new Promise((r) => { const h = a.onAuthStateChanged(auth, (x) => { r(x); setTimeout(() => h()); }); }); return { app, db, u, f, m };
}
async function skraTaeki(a) {
  const { app, db, u, f, m } = await eldur(); if (!u) throw new Error("innskraning");
  const token = await m.getToken(m.getMessaging(app), { vapidKey: PUSH_LYKILL, serviceWorkerRegistration: await navigator.serviceWorker.ready });
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token)), lykill = [...new Uint8Array(b)].slice(0, 10).map((x) => x.toString(16).padStart(2, "0")).join("");
  await f.updateDoc(f.doc(db, "users", u.uid), { [`tilkynningar.${lykill}`]: a ? { token, timi: Date.now() } : f.deleteField() });
}
// Hvers vegna birtist tilkynning ekki hér? Svarið segir líka hvað á að gera í því.
export const hvadVantar = () => syni || rammi ? "Opnaðu síðuna í eigin glugga til að fá tilkynningar"
  : !("Notification" in window) ? (ios ? "Á iPhone virkar þetta aðeins í appinu. Opnaðu það af heimaskjánum og reyndu aftur." : "Þessi vafri styður ekki tilkynningar")
  : Notification.permission === "denied" ? "Lokað er á tilkynningar. Opnaðu fyrir þær í stillingum símans eða vafrans." : "Leyfðu tilkynningar og reyndu svo aftur";
export async function synaHer(titill, texti, slod = "", skap = "gladur") {
  if (syni || !("Notification" in window) || !skraning) return false;
  if ((Notification.permission === "default" ? await Notification.requestPermission() : Notification.permission) !== "granted" || !(await skraning)) return false;
  await (await navigator.serviceWorker.ready).showNotification(titill || "Gettu betur", { body: texti, icon: `${IKON}skap-${skap}.png`, badge: IKON + "takn-96.png", lang: "is", vibrate: [180, 90, 180], data: { slod } }); return true;
}
// Sendir á tækin í gegnum Apps Script. Skriptan staðfestir sjálf að sendandinn sé þjálfarinn.
async function skripta(bod) {
  const { u } = await eldur(); if (!u) throw new Error("innskraning");
  const s = await (await fetch(SENDINGARSLOD, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ idToken: await u.getIdToken(), ...bod }) })).json();
  if (!s.ok) throw Object.assign(new Error(s.villa || "Óþekkt villa"), { bidur: s.bidur }); return s;
}
export const senda = ({ taeki, titill, texti, slod, skap, id = "" }) => skripta({ taeki, titill, texti, slod, skap, id });
// Tímasettar tilkynningar bíða hjá skriftunni, sem flettir símunum upp þegar tíminn kemur. adgerd: timasetja, bidlisti eða haetta.
export const timasett = (adgerd, x = {}) => skripta({ adgerd, ...x });
export async function appsmellur(hvad, skilabod) {
  if (hvad === "setjaupp") { if (!bod) return; bod.prompt(); await bod.userChoice; bod = null; }
  if (hvad === "profa") await synaHer("Halló, heyrist í mér? 📣", "Bikarinn hér! Allt virkar og ég er strax byrjaður að hlakka til.");
  if (hvad === "kveikja") await kveikja(skilabod);
  if (hvad === "slokkva") try { if (tilbuid) await skraTaeki(false); muna(false); } catch (v) { console.error(v); skilabod("Náði ekki að slökkva. Reyndu aftur."); }
  uppfaera();
}
async function kveikja(skilabod) {
  const l = await Notification.requestPermission(); // verður að vera fyrsta kallið eftir smellinn (krafa á iPhone)
  if (l === "granted") try { if (tilbuid) await skraTaeki(true); muna(true); await synaHer("Jess, við erum vinir! 🥳", "Bikarinn lætur þig vita þegar eitthvað skemmtilegt gerist."); } catch (v) { console.error(v); skilabod(v.message === "innskraning" ? "Skráðu þig fyrst inn á síðunni og reyndu svo aftur" : "Náði ekki að kveikja. Reyndu aftur."); }
  return l;
}

// Síminn getur skipt um auðkenni án þess að láta vita, svo tækið er skráð aftur einu sinni á dag. KVÓTI: eitt skrif á tæki á dag.
function endurskra() {
  const dagur = new Date().toISOString().slice(0, 10);
  try { if (!tilbuid || localStorage.getItem("gb-skrad") === dagur) return; } catch { return; }
  buidAdBjoda = true; skraTaeki(true).then(() => localStorage.setItem("gb-skrad", dagur), (v) => { buidAdBjoda = false; console.warn(v); });
}

// Skilti fyrir nemanda sem þjálfarinn nær ekki í: sýnt í hverri heimsókn þar til sími er skráður. Í tölvu er bent á appið.
export function skiltiOskrad(ma, skilabod) {
  if (buidAdBjoda || syni || rammi) return; buidAdBjoda = true;
  const syna = () => setTimeout(() => { if (!ma()) return void (buidAdBjoda = false); teiknaSkilti(skilabod); }, 1200);
  // Hafi þegar verið leyft nægir oft að skrá símann aftur, án skiltis
  if (simi && tilbuid && "Notification" in window && Notification.permission === "granted" && !slokkt()) skraTaeki(true).then(() => muna(true), (v) => { console.warn(v); syna(); }); else syna();
}
function teiknaSkilti(skilabod) {
  const e = document.createElement("dialog"); e.className = "bodid"; e.setAttribute("aria-labelledby", "bodtitill"); document.body.append(e);
  const api = "Notification" in window && "serviceWorker" in navigator, lokad = api && Notification.permission === "denied", iAppid = simi && api && (!ios || uppsett());
  const [titill, efni] = !simi ? ["Farðu í appið 📱", "<p>Opnaðu GB í símanum og kveiktu á tilkynningum þar.</p>"]
    : !iAppid ? ["Farðu í appið 📱", skref(["Ýttu á deilingarhnappinn í Safari", "Veldu „Bæta á heimaskjá“ (Add to Home Screen)", "Opnaðu GB þaðan og kveiktu á tilkynningum"])]
    : lokad ? ["Kveiktu á tilkynningum 🔔", skref(["Opnaðu Stillingar (Settings) í símanum", "Veldu Tilkynningar (Notifications) og svo GB", "Leyfðu tilkynningar og opnaðu GB aftur"])]
    : ["Kveiktu á tilkynningum 🔔", ""];
  const ma = iAppid && !lokad;
  e.innerHTML = `<img src="${IKON}skap-leidur.png" alt=""><h2 class="L" id="bodtitill">${titill}</h2>${efni}${ma ? '<button class="takki" data-bod="leyfa">Kveikja á tilkynningum</button><button class="lina-takki" data-bod="loka">Ekki núna</button>' : '<button class="takki" data-bod="loka">Allt í lagi</button>'}`;
  e.addEventListener("click", async (ev) => { const g = ev.target.closest("[data-bod]")?.dataset.bod; if (!g) return; if (g === "leyfa") await kveikja(skilabod); e.close(); uppfaera(); });
  e.addEventListener("close", () => e.remove()); e.showModal();
}

/* ---------- Spurt að fyrra bragði í símanum: má senda tilkynningar? ---------- */
// Aðeins á forsíðunni, einu sinni í hverri heimsókn, aftur eftir þrjá daga sé sagt nei og aldrei oftar en þrisvar.
const BOD = "gb-bod", simi = ios || /Android/i.test(navigator.userAgent); let buidAdBjoda = false;
const lesaBod = () => { try { return JSON.parse(localStorage.getItem(BOD)) || {}; } catch { return {}; } };
const slokkt = () => { try { return localStorage.getItem("gb-tilkynningar") === "0"; } catch { return false; } };
// medApp = nemandinn hefur þegar opnað appið í síma. Safari sér það ekki sjálft, svo þar er honum þá bent á appið í stað þess að biðja hann að setja það upp aftur.
export function bjodaTilkynningar(ma, skilabod, medApp = false) {
  if (buidAdBjoda || syni || rammi || !simi || slokkt()) return; const api = "Notification" in window && "serviceWorker" in navigator;
  if (kveikt()) { if (api && Notification.permission === "granted") endurskra(); return; }
  if (api && Notification.permission === "granted") { buidAdBjoda = true; if (tilbuid) skraTaeki(true).then(() => muna(true), (v) => console.warn(v)); return; } // leyft áður en sendingar voru tengdar: tækið er skráð hljóðlaust
  const { n = 0, t = 0 } = lesaBod(); if (n >= 3 || Date.now() - t < 3 * 86400000 || (api ? Notification.permission !== "default" : !ios || uppsett())) return;
  buidAdBjoda = true; setTimeout(() => { if (!ma()) return void (buidAdBjoda = false); synaBod(api, skilabod, medApp); }, 1200);
}
function synaBod(api, skilabod, medApp) {
  const e = document.createElement("dialog"); e.className = "bodid"; e.setAttribute("aria-labelledby", "bodtitill"); document.body.append(e);
  const teikna = (skap, titill, efni, ja, nei = "") => { e.innerHTML = `<img src="${IKON}skap-${skap}.png" alt=""><h2 class="L" id="bodtitill">${titill}</h2>${efni}${ja}${nei && `<button class="lina-takki" data-bod="loka">${nei}</button>`}`; }, takki = (g, t) => `<button class="takki" data-bod="${g}">${t}</button>`;
  if (api) teikna("leidur", "Má bikarinn hnippa í þig? 🥺", "<p>Hann lofar að vera fyndinn og bara smá uppáþrengjandi.</p>", takki("leyfa", "Já, hann má það"), "Ekki núna");
  else if (medApp) teikna("hissa", "Þú ert með appið! 👀", "<p>Bikarinn bíður þar. Opnaðu GB af heimaskjánum og segðu já við hann, svo hann megi hnippa í þig.</p>", takki("loka", "Ég kíki á hann"));
  else teikna("leidur", "Bikarinn vill búa á heimaskjánum 🥺", "<p>Á iPhone getur hann aðeins hnippt í þig þaðan.</p>" + skref(["Ýttu á deilingarhnappinn í Safari", "Veldu „Bæta á heimaskjá“ (Add to Home Screen)", "Opnaðu GB þaðan og segðu já við bikarinn"]), takki("loka", "Ég geri það"), "Ekki núna");
  const { n = 0 } = lesaBod(); try { localStorage.setItem(BOD, JSON.stringify({ n: n + 1, t: Date.now() })); } catch { /* spurt aftur næst */ }
  e.addEventListener("click", async (ev) => {
    const g = ev.target.closest("[data-bod]")?.dataset.bod; if (!g) return; if (g === "loka") return e.close();
    if (g === "profa") return void synaHer("Halló, heyrist í mér? 📣", "Ef ég rann niður á skjáinn er allt tilbúið!");
    const l = await kveikja(skilabod);
    if (l === "denied") teikna("full", "Allt í góðu 🙃", "<p>Ef þér snýst hugur er hægt að opna fyrir tilkynningar í stillingum símans.</p>", takki("loka", "Loka"));
    else if (l === "granted" && !ios) teikna("hissa", "Eitt enn! 📣", "<p>Svo tilkynningarnar renni niður á skjáinn:</p>" + skref(ANDROID), takki("profa", "Prófa"), "Búið");
    else e.close(); uppfaera();
  });
  e.addEventListener("close", () => e.remove()); e.showModal();
}
