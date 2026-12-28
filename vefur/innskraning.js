// Innskráningin: sést í stað síðunnar þegar enginn er innskráður. Á meðan gögnin eru sótt sést beinagrind síðunnar (sjá leid í sidur.js).
import { tenging, opin } from "./gogn.js";
const VILLUR = { "auth/invalid-email": "Ógilt netfang.", "auth/invalid-credential": "Rangt netfang eða lykilorð.", "auth/user-not-found": "Enginn notandi með þetta netfang.", "auth/wrong-password": "Rangt lykilorð.", "auth/network-request-failed": "Ekkert netsamband. Reyndu aftur.", "auth/popup-blocked": "Vafrinn lokaði á Google-gluggann. Leyfðu sprettiglugga og reyndu aftur.", "auth/popup-closed-by-user": "Google-glugginn lokaðist áður en innskráningin kláraðist. Reyndu aftur.", "auth/user-disabled": "Þessum aðgangi hefur verið lokað. Talaðu við þjálfarann.", "auth/too-many-requests": "Of margar tilraunir. Bíddu í smástund og reyndu aftur." };
const GOOGLE = '<svg width="20" height="20" viewBox="0 0 18 18" aria-hidden="true"><path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.9c1.7-1.56 2.7-3.87 2.7-6.62Z"/><path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.9-2.26c-.8.54-1.84.86-3.06.86-2.35 0-4.34-1.59-5.05-3.72H.98v2.33A9 9 0 0 0 9 18Z"/><path fill="#FBBC05" d="M3.95 10.7A5.4 5.4 0 0 1 3.67 9c0-.59.1-1.17.28-1.7V4.97H.98A9 9 0 0 0 0 9c0 1.45.35 2.83.98 4.03l2.97-2.33Z"/><path fill="#EA4335" d="M9 3.58c1.32 0 2.51.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .98 4.97l2.97 2.33C4.66 5.17 6.65 3.58 9 3.58Z"/></svg>';
// Google neitar innskráningu í vöfrum sem eru innbyggðir í önnur forrit (hlekkur opnaður úr Messenger, Instagram o.s.frv.)
const INNBYGGDUR = /FBAN|FBAV|FB_IAB|Instagram|Snapchat|musical_ly|BytedanceWebview|TikTok|\bLine\//i.test(navigator.userAgent), VAFRI = /iPhone|iPad/.test(navigator.userAgent) ? "Safari" : "Chrome";
let hlid;
export function stillaHlid(app, merki) {
  hlid = document.createElement("section"); hlid.id = "hlid"; hlid.setAttribute("aria-label", "Innskráning"); hlid.dataset.merki = merki; app.append(hlid);
  hlid.addEventListener("submit", (e) => { e.preventDefault(); inn((m) => m.skraInn(hlid.querySelector("#netfang").value.trim(), hlid.querySelector("#lykilord").value)); });
  hlid.addEventListener("click", (e) => { const b = e.target.closest("button")?.dataset.hlid; if (b === "google") inn((m) => m.skraInnMedGoogle()); if (b === "aftur") location.reload(); });
  synaHlid();
}
// Einingin er sótt fyrirfram svo Google-glugginn opnist beint af smellinum (annars loka sumir vafrar á hann)
let auth; const saekjaAuth = async () => (auth ??= await import("../js/auth.js"));
async function inn(gera) {
  const v = hlid.querySelector(".hlidvilla"), t = [...hlid.querySelectorAll("button")]; v.textContent = ""; t.forEach((b) => (b.disabled = true));
  try { await gera(auth || (await saekjaAuth())); setTimeout(() => { const x = hlid.querySelector(".hlidvilla"); if (!hlid.hidden && x && !x.textContent) x.textContent = "Innskráningin tókst en gögnin skiluðu sér ekki. Endurhlaðaðu síðuna."; }, 12000); } catch (e) { console.error(e); if (e.code !== "auth/cancelled-popup-request") v.textContent = VILLUR[e.code] || `Eitthvað fór úrskeiðis. Reyndu aftur. (${String(e.code || e.message || "óþekkt").slice(0, 80)})`; } finally { t.forEach((b) => (b.disabled = false)); }
}
export function synaHlid() {
  if ((hlid.hidden = opin() || tenging === "saeki")) { hlid.dataset.synir = ""; return (hlid.innerHTML = ""); } if (hlid.dataset.synir === tenging && hlid.innerHTML) return; hlid.dataset.synir = tenging;
  hlid.innerHTML = `<div class="hlidin">${hlid.dataset.merki}<h1>Gettu betur</h1>${tenging === "villa" ? '<p role="alert">Náði ekki sambandi. Athugaðu netið og reyndu aftur.</p><button class="takki" data-hlid="aftur">Reyna aftur</button>'
    : `${INNBYGGDUR ? `<p role="alert">Google leyfir ekki innskráningu hér inni. Opnaðu síðuna í ${VAFRI}.</p>` : ""}<button class="googletakki" data-hlid="google">${GOOGLE}Skrá inn með Google</button><form id="innform"><label for="netfang">Netfang</label><input id="netfang" type="email" required autocomplete="email"><label for="lykilord">Lykilorð</label><input id="lykilord" type="password" required autocomplete="current-password"><button class="takki">Skrá inn</button></form><p class="hlidvilla" role="alert"></p>`}</div>`;
  if (tenging === "oinnskradur") saekjaAuth();
}
