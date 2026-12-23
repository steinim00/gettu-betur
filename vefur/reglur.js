// Reglur sem gilda jafnt hjá nemendum (nemandi.js) og þjálfara (alvoru.js). Engin skrif hér.
import { db } from "../js/firebase-config.js";
import { vekjaVerkefni } from "../js/verkefnayfirlit.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

// Mynd lýsir oftast svarinu og sést þá fyrst eftir að svarað er. Undantekning: spurningar um myndina sjálfa (HVER_ER_TEXTAR í js/quiz.js).
export const HVER_ER = new Set(["Hver er þessi rithöfundur?", "Hver er þessi íslenski leikari?", "Hver er þessi tennisleikari?", "Hver er þessi kylfingur?", "Hver er þessi knattspyrnumaður?", "Hver er þessi knattspyrnukona?", "Hver er þessi ökuþór?", "Hvaða kennileiti er þetta?", "Hver gerði þetta listaverk?", "Í hvaða landi er þetta kennileiti?", "Hvað heitir þetta listaverk?"]);
export const ms = (t) => (typeof t === "number" ? t : t?.toMillis?.() || 0);
export const stort = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");
export const erHradi = (t) => /hraðaspurningar|grænadeildin/i.test(t || "");
// Titilglæra í glærusafni er aldrei sýnd en er talin með í gagnagrunninum, svo tölurnar þar eru einum hærri
export const glaeruslug = (vid, slugFyrir) => (vid.startsWith("glaerusafn-") ? vid.slice(11) : slugFyrir.get(vid));
export const verkefnidUrSlug = (slug) => (slug.startsWith("v:") ? slug.slice(2) : "glaerusafn-" + slug);
export const erProfid = (v) => !!v.profHopur || v.tegund === "prof";
export const erYfirfarid = (v) => !!v.profHopur && !!v.fjoldiSpurninga && Object.keys(v.yfirferd || {}).length >= v.fjoldiSpurninga;
// Verkefni sem er ekki úr glærusafni fær sitt eigið spil. Ein glæra er bara sjálfgerð lýsing, ekki lesefni.
export const aukasafn = (id, v) => ({ slug: "v:" + id, titill: v.title || "Verkefni", flokkur: "Verkefni", fjoldi: v.pptxUrl ? 1 : (v.fjoldiGlaera || 0) > 1 ? v.fjoldiGlaera : 0, mynd: "", eldri: !v.active });

export async function yfirlitVerkefna() { const y = await getDoc(doc(db, "meta", "verkefnayfirlit")); return y.exists() ? { v: new Map(Object.entries(y.data().v || {}).map(([id, t]) => [id, vekjaVerkefni(t)])), alltAt: ms(y.data().alltAt) } : { v: new Map(), alltAt: 0 }; }
export async function glaerurVerkefnis(id) { const d = await getDoc(doc(db, "verkefni", id)); if (!d.exists()) throw new Error("Verkefnið fannst ekki"); const g = d.data(); return { titill: g.title || "Verkefni", slides: g.pptxUrl ? [] : g.slides || [], pptx: g.pptxUrl || "" }; }
