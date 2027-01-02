// Nemandinn sjálfur: hans efni sótt og svörin vistuð í sömu reiti og gamla síðan (js/quiz.js), svo tölurnar haldi áfram
// þar sem frá var horfið. Aldrei notað fyrir þjálfarann og aldrei þegar síðan er skoðuð „sem nemandi“.
import { db } from "../js/firebase-config.js";
import { nemapakki, nemapakkiFljott } from "../js/nemapakki.js";
import { baetaVid, plus } from "./bidrod.js";
import { anGlaera, vekjaVerkefni } from "../js/verkefnayfirlit.js";
import { samraema, erSvarRett } from "../js/yfirferd.js";
import { collection, doc, getDoc, getDocs, getCountFromServer, setDoc, updateDoc, deleteDoc, writeBatch, onSnapshot, query, where, orderBy, limit, increment, arrayUnion, deleteField, serverTimestamp, Timestamp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { HVER_ER, ms, stort, erHradi, erProfid, erYfirfarid, aukasafn, glaeruslug, verkefnidUrSlug, yfirlitVerkefna, glaerurVerkefnis } from "./reglur.js";
import { erFalin } from "./faldar.js";
import { daglykill, eldriHeimsoknir, SVOR_FRA } from "./runa.js";
import { lina, gamlirDagar, appid } from "./ferill.js";
import { telja as teljaUmferdir } from "./tillogur.js";
import { nyjarHandaMer } from "./nyjar.js";
import { kynEftirNafni } from "./straumur.js";

// KVÓTI: hver lestur úr gagnagrunninum telur (50.000 á dag alls). Aldrei sækja heilt spurningasafn til að sýna fáeinar spurningar:
// val á spurningum notar aðeins auðkennin úr meta/virkarSpurningar, og svo eru þær sóttar sem á að sýna.
const SLEPPT = "__sleppt__", HALFTIMI = 30 * 60 * 1000, DAGUR = 86400000;
const lesa = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } }, geyma = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sótt aftur næst */ } };
const blanda = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const setja = (hlutur, slod, gildi) => { const l = slod.split("."), k = l.pop(); const o = l.reduce((a, b) => (a[b] ??= {}), hlutur); gildi === undefined ? delete o[k] : (o[k] = gildi); };

/* ---------- Sótt ---------- */
const pakka = (v) => JSON.stringify(v, function (k) { const x = this[k]; return typeof x?.toMillis === "function" ? { __ms: x.toMillis() } : x; });
async function verkefnin() {
  const g = lesa("gb-verkefni-v1"); if (g && Date.now() - g.t < HALFTIMI) return new Map(g.v.map(([id, x]) => [id, vekjaVerkefni(x)]));
  const { v, alltAt } = await yfirlitVerkefna().catch(() => ({ v: new Map(), alltAt: 0 }));
  const ny = await getDocs(v.size ? query(collection(db, "verkefni"), where("createdAt", ">", Timestamp.fromMillis(alltAt - 600000))) : collection(db, "verkefni"));
  ny.docs.forEach((d) => v.set(d.id, anGlaera(d.data()))); geyma("gb-verkefni-v1", { t: Date.now(), v: [...v].map(([id, x]) => [id, pakka(x)]) }); return v;
}
// spurningaID -> verkefniID. Sama geymsla og gamla síðan notar.
async function virkar() {
  const k = "gb_spurningayfirlit_v1", c = lesa(k); if (c && Date.now() - c.t < HALFTIMI) return c.m;
  const s = await getDoc(doc(db, "meta", "virkarSpurningar")).catch(() => null); let m = s?.exists() ? s.data().spurningar || {} : null;
  if (!m) m = Object.fromEntries((await getDocs(query(collection(db, "questions"), where("active", "==", true)))).docs.map((d) => [d.id, d.data().verkefniId]));
  geyma(k, { t: Date.now(), m }); return m;
}
// Stakar spurningar og rétt svör, geymd í sólarhring svo sama spurningin sé ekki sótt aftur og aftur
const skapur = (lykill, mest) => {
  let m = null, timi = 0; const allt = () => (m ??= lesa(lykill) || {});
  const vista = () => { clearTimeout(timi); timi = 0; const l = Object.entries(allt()).sort((a, b) => b[1][0] - a[1][0]).slice(0, mest); m = Object.fromEntries(l); geyma(lykill, m); };
  addEventListener("pagehide", () => timi && vista());
  return { fa: (id) => { const x = allt()[id]; return x && Date.now() - x[0] < DAGUR ? x[1] : undefined; }, setja: (id, g) => { allt()[id] = [Date.now(), g]; timi ||= setTimeout(vista, 1500); return g; } };
};
const spskapur = skapur("gb-spurningar-v1", 500), svskapur = skapur("gb-rett-v1", 500);
async function einSpurning(id) {
  const p = (await nemapakkiFljott())?.get(id), c = !p && spskapur.fa(id); if (c) return c; const g = p || (await getDoc(doc(db, "questions", id))).data();
  const ut = (g ? { text: g.text || "", image: g.image || "", imageCredit: g.imageCredit || "", verkefniId: g.verkefniId || "", handvirk: !!g.handvirk, active: g.active !== false } : { text: "", active: false }); return p ? ut : spskapur.setja(id, ut); // pakkinn er þegar geymdur
}
// Gömlu geymslurnar héldu heilu söfnunum og fylltu vafrann
try { Object.keys(localStorage).filter((k) => k.startsWith("gb_vspurn_v1_") && Date.now() - (lesa(k)?.t || 0) > HALFTIMI).forEach((k) => localStorage.removeItem(k)); } catch { /* skiptir ekki máli */ }
const minni = new Map(); // heil söfn: aðeins notað fyrir próf, þau eru stutt
async function spurningarVerkefnis(vid) {
  const k = `gb_vspurn_v1_${vid}`, c = minni.get(vid) || lesa(k); if (c && Date.now() - c.t < HALFTIMI) { minni.set(vid, c); return c.d; }
  const s = await getDocs(query(collection(db, "questions"), where("verkefniId", "==", vid), where("active", "==", true)));
  const d = s.docs.map((x) => [x.id, Object.fromEntries(Object.entries(x.data()).map(([a, b]) => [a, typeof b?.toMillis === "function" ? { __ms: b.toMillis() } : b]))]), n = { t: Date.now(), d };
  minni.set(vid, n); geyma(k, n); return d;
}
// Hverju er búið að svara: aðeins ný svör sótt ef fjöldinn stemmir við teljarann (sama regla og saekjaSvaradIds í js/quiz.js)
async function svorin(uid, teljari, meiraEnIds) {
  const safn = collection(db, "users", uid, "attempts"), k = `gb_svorud_${uid}`, kn = `gb-nyleg-${uid}`, g = lesa(k); let nyleg = lesa(kn), ids, allt = null, sidast = 0, fravik = 0;
  const baeta = (docs) => docs.forEach((d) => { ids.add(d.id); const t = ms(d.data().answeredAt); sidast = Math.max(sidast, t); });
  if (Array.isArray(g?.ids) && !meiraEnIds) {
    ids = new Set(g.ids); sidast = g.sidast || 0; const ny = (await getDocs(query(safn, where("answeredAt", ">", Timestamp.fromMillis(sidast))))).docs; baeta(ny); fravik = g.fravik || 0;
    // Stemmi teljarinn ekki eru svörin talin (1 lestur) áður en þau eru sótt öll aftur. Oftast er það bara teljarinn sem náði ekki að vistast.
    if (ids.size - teljari !== fravik) { if ((await getCountFromServer(safn)).data().count === ids.size) fravik = ids.size - teljari; else ids = null; }
    if (ids && nyleg) nyleg = [...ny.map((d) => [d.id, ms(d.data().answeredAt)]), ...nyleg.filter(([id]) => !ny.some((d) => d.id === id))];
  }
  if (!ids) { ids = new Set(); sidast = 0; allt = (await getDocs(safn)).docs; baeta(allt); fravik = ids.size - teljari; nyleg = allt.map((d) => [d.id, ms(d.data().answeredAt)]); }
  if (!nyleg) nyleg = (await getDocs(query(safn, orderBy("answeredAt", "desc"), limit(60)))).docs.map((d) => [d.id, ms(d.data().answeredAt)]);
  nyleg = nyleg.sort((a, b) => b[1] - a[1]).slice(0, 60); geyma(k, { ids: [...ids], sidast, fravik }); geyma(kn, nyleg); return { ids, nyleg, allt };
}

let fyrirfram = null; export const undirbua = () => { if (!fyrirfram) { nemapakki(); fyrirfram = Promise.all([verkefnin(), virkar()]); fyrirfram.catch(() => (fyrirfram = null)); } return fyrirfram; };
export async function saekjaNemanda(uid, gogn, { breytt = () => {}, villa = () => {} } = {}) {
  const eg = doc(db, "users", uid), sjaanleg = () => document.visibilityState === "visible";
  // KVÓTI (20.000 skrif á dag alls): allt sem fer á notendaskjalið safnast í eina biðröð og er sent í EINU skrifi, í síðasta lagi eftir mínútu
  // og alltaf þegar síðan er falin. Aldrei skrifa á tímamæli án þess að eitthvað hafi gerst, og aldrei úr síðu í bakgrunni.
  const rod = new Map(), MINUTA = 60000; let sending = 0, sendingKl = 0, adur = () => {};
  const skrifa = (b, bid = MINUTA) => { baetaVid(rod, b); const kl = Date.now() + (sjaanleg() ? bid : 0); if (!sending || kl < sendingKl) { clearTimeout(sending); sendingKl = kl; sending = setTimeout(senda, kl - Date.now()); } };
  function senda() {
    clearTimeout(sending); sending = 0; adur(); if (!rod.size) return Promise.resolve(); const l = new Map(rod); rod.clear();
    return updateDoc(eg, Object.fromEntries([...l].map(([k, x]) => [k, x?.plus !== undefined ? increment(x.plus) : x?.baeta ? arrayUnion(...x.baeta) : x]))).catch((e) => { console.error(e); const nyrra = [...rod]; rod.clear(); l.forEach((x, k) => rod.set(k, x)); nyrra.forEach(([k, x]) => baetaVid(rod, { [k]: x })); villa("Náði ekki að vista. Athugaðu netið og reyndu aftur."); });
  }
  const skra = (f) => fetch(new URL(`../data/glaerusafn/${f}.json`, import.meta.url)).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  const [[verkefni, yfirlit], spv, nyjaskra, svor] = await Promise.all([undirbua(), skra("spurningaverkefni"), skra("nyjar"), svorin(uid, gogn.fjoldiSvarad || 0, !gogn.heimsoknir)]);
  fyrirfram = null;
  // Runan (reglan er í runa.js). Í fyrsta sinn eru eldri dagar lesnir úr því sem er þegar skráð. Heimsóknir telja til og með 23. des.
  gogn.svarDagar ??= {}; const d0 = daglykill(), telst = d0 < SVOR_FRA ? { [d0]: 1 } : {};
  if (!gogn.heimsoknir) { gogn.heimsoknir = { ...eldriHeimsoknir(gogn, svor.allt.map((d) => d.data().answeredAt)), ...telst }; skrifa({ heimsoknir: gogn.heimsoknir }); } else if (telst[d0] && !gogn.heimsoknir[d0]) { gogn.heimsoknir[d0] = 1; skrifa({ [`heimsoknir.${d0}`]: 1 }); }

  /* ---------- Hvað má nemandinn sjá? ---------- */
  const minn = (v) => (v.leyfdirNotendur || []).includes(uid), synilegt = (v) => !v.leyfdirNotendur?.length || minn(v), erHradaverk = (v) => erHradi(v.title);
  const idEftirVerkefni = new Map(); Object.entries(yfirlit).forEach(([q, vid]) => { if (!idEftirVerkefni.has(vid)) idEftirVerkefni.set(vid, []); idEftirVerkefni.get(vid).push(q); });
  const urSafni = {}, slugFyrir = new Map();
  Object.entries(spv).forEach(([slug, l]) => { const v = l.filter((id) => { const x = verkefni.get(id); return x?.active && synilegt(x) && !erProfid(x) && idEftirVerkefni.has(id); }); if (v.length) urSafni[slug] = v; v.forEach((id) => slugFyrir.set(id, slug)); });
  const hradaverk = [...verkefni].filter(([, v]) => erHradaverk(v) && v.active && synilegt(v) && !v.profHopur).map(([id]) => id);
  const aukasofn = [...verkefni].filter(([id, v]) => synilegt(v) && !v.glaerusafn && !slugFyrir.has(id) && !erHradaverk(v) && !v.profHopur && (v.active || v.tegund !== "prof")).map(([id, v]) => aukasafn(id, v)).filter((s) => s.fjoldi || idEftirVerkefni.has(s.slug.slice(2)));
  aukasofn.forEach((s) => slugFyrir.set(s.slug.slice(2), s.slug));
  const verkefnin_ = (slug) => (slug.startsWith("v:") ? [slug.slice(2)] : urSafni[slug] || []);
  const domar = new Map();
  // Hraðapakkinn: bankinn sjálfur, söfnin sem nemandinn valdi í hann, það sem honum var úthlutað og yfirfarin próf.
  // Verkefni merkt hradapakki: true (t.d. Bókalistinn) eru í pakkanum hjá öllum, þótt safnið sjálft sjáist aðeins sumum.
  const iHrada = () => { const valin = new Set(Object.keys(gogn.glaeruHrada || {}).flatMap((s) => urSafni[s] || []));
    return [...hradaverk, ...[...verkefni].filter(([id, v]) => { if (!v.active || erHradaverk(v)) return false; if (valin.has(id) || v.hradapakki) return !erProfid(v); if (v.serverkefni || !minn(v)) return false; if (!v.profHopur) return v.tegund !== "prof"; if (!erYfirfarid(v)) return false; Object.entries(v.yfirferd).forEach(([q, d]) => domar.set(q, d)); return true; }).map(([id]) => id)]; };

  /* ---------- Virkni, fyrir röðina á forsíðunni ---------- */
  gogn.endurtaka ??= {}; const endursvor = (gogn.endursvor ??= {}), sinnum = (q) => (ids.has(q) ? 1 + (endursvor[q] || 0) : 0);
  const ids = svor.ids, nyleg = new Map(svor.nyleg), skrad = new Set(ids);
  const spurningaIds = (slug) => (slug === "hradapakki" ? iHrada() : verkefnin_(slug)).flatMap((v) => idEftirVerkefni.get(v) || []);
  // Spurningar sem bættust við safn sem nemandinn var byrjaður á. Þær koma fyrst þegar hann spilar safnið.
  const nyjar = (slug) => (slug === "hradapakki" ? [] : nyjarHandaMer([...new Set(spurningaIds(slug))], nyjaskra, ids, (q) => nyleg.get(q) || 0));
  function virkni() {
    const ut = {}, v = (s) => (ut[s] ??= { svarad: 0, rett: 0, pass: 0, sidast: 0, nyleg: 0 });
    Object.entries(gogn.verkefnaStada || {}).forEach(([vid, s]) => { const slug = slugFyrir.get(vid); if (slug) { const x = v(slug); x.svarad += s.svarad || 0; x.rett += s.rett || 0; x.pass += s.pass || 0; } });
    nyleg.forEach((t, q) => { const slug = slugFyrir.get(yfirlit[q]); if (slug && t) { const x = v(slug); x.sidast = Math.max(x.sidast, t); if (Date.now() - t < 14 * DAGUR) x.nyleg++; } });
    Object.entries(gogn.glaerurOpnad || {}).forEach(([vid, g]) => { const slug = glaeruslug(vid, slugFyrir); if (slug) Object.assign(v(slug), { opnad: ms(g.sidast), af: Math.max(0, (g.af || 0) - 1), lengst: Math.max(0, Math.min((g.lengst || 0) - 1, (g.af || 0) - 1)) }); });
    Object.entries(gogn.glaeruLesid || {}).forEach(([vid, t]) => { const slug = glaeruslug(vid, slugFyrir); if (slug) { v(slug).lesid = t; v(slug).opnad ||= t; } });
    return ut;
  }

  /* ---------- Spurningar ---------- */
  const spurning = (id, g, slug) => ({ slug, id, vid: g.verkefniId, texti: g.text, svar: "", mynd: HVER_ER.has(g.text) ? g.image || "" : "", myndEftir: g.image || "", heimild: g.imageCredit || "" });
  // Aðeins auðkennin. Textinn er sóttur í umferd, fyrir þær spurningar sem verða fyrir valinu.
  const spurningar = async (slug) => [...new Set(spurningaIds(slug))].map((id) => ({ slug, id, vid: yfirlit[id] }));
  // Fyrst nýjar spurningar í safni sem hann þekkir, svo það sem er komið á tíma að rifja upp, svo ósvarað, svo það sem á eftir að rifja upp, og loks það sem er búið
  async function umferd(l, n) {
    const ny = new Set([...new Set(l.map((q) => q.slug))].flatMap(nyjar)), e = gogn.endurtaka, nu = gogn.fjoldiSvarad || 0, rod = (q) => (ny.has(q.id) ? -1 : !ids.has(q.id) ? 1 : e[q.id] !== undefined ? (e[q.id] <= nu ? 0 : 2) : domar.get(q.id) === false ? 2 : 3), ut = [];
    const r = blanda(l).map((q) => [rod(q) + Math.min(999, endursvor[q.id] || 0) / 1000, q]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    for (let i = 0, lotur = 0; i < r.length && ut.length < n && lotur < 6; lotur++) { const b = r.slice(i, i + n - ut.length); i += b.length; (await Promise.all(b.map((q) => einSpurning(q.id)))).forEach((g, k) => { if (g.text && g.active !== false && !erFalin(g.text) && (!g.handvirk || domar.has(b[k].id))) ut.push(spurning(b[k].id, g, b[k].slug)); }); }
    return ut;
  }
  const rettsvor = new Map();
  async function rettSvor(id) { const c = svskapur.fa(id); if (c) return c; if (!rettsvor.has(id)) { const s = await getDoc(doc(db, "answers", id)); rettsvor.set(id, (s.exists() && s.data().correctAnswers) || []); if (rettsvor.get(id).length) svskapur.setja(id, rettsvor.get(id)); } return rettsvor.get(id); }

  // Svarið er skráð fyrst. Reglur gagnagrunnsins sýna ekki rétta svarið fyrr en það er komið. hratt = null er pass.
  async function svara(q, hratt) {
    const pass = hratt === null, svar = pass ? SLEPPT : samraema(hratt).slice(0, 199); if (!svar) return null;
    const r = doc(db, "users", uid, "attempts", q.id), vid = q.vid, stada = (k) => `verkefnaStada.${vid}.${k}`, b = {};
    if (!skrad.has(q.id)) { await setDoc(r, { svar, answeredAt: serverTimestamp() }); skrad.add(q.id); }
    const rs = await rettSvor(q.id), rett = !pass && rs.length > 0 && erSvarRett(svar, rs), nytt = !ids.has(q.id), endurtekin = gogn.endurtaka[q.id] !== undefined;
    const v = vid ? ((gogn.verkefnaStada ??= {})[vid] ??= {}) : {}, teljari = (k, reitur) => { b[k] = plus(1); gogn[k] = (gogn[k] || 0) + 1; if (reitur && vid) { b[stada(reitur)] = plus(1); v[reitur] = (v[reitur] || 0) + 1; } };
    if (nytt) {
      ids.add(q.id); teljari("fjoldiSvarad", "svarad"); b.sidastSvaradAt = serverTimestamp(); if (pass) teljari("fjoldiPass", "pass"); else if (rett) teljari("fjoldiRett", "rett");
    } else if (endurtekin && rett) { await deleteDoc(r); await setDoc(r, { svar, answeredAt: serverTimestamp() }); teljari("fjoldiRett", "rett"); b[`endurtaka.${q.id}`] = deleteField(); delete gogn.endurtaka[q.id]; }
    if (!rett && (nytt ? !pass : endurtekin)) b[`endurtaka.${q.id}`] = gogn.endurtaka[q.id] = (gogn.fjoldiSvarad || 0) + 15 + Math.floor(Math.random() * 6);
    if (!pass) { const d = daglykill(); b[`svarDagar.${d}`] = plus(1); gogn.svarDagar[d] = (gogn.svarDagar[d] || 0) + 1; }
    if (!nytt && !pass) { b[`endursvor.${q.id}`] = plus(1); endursvor[q.id] = (endursvor[q.id] || 0) + 1; } // svo sjáist hve oft er búið að fara í gegnum safnið
    if (nytt || (endurtekin && rett)) nyleg.set(q.id, Date.now());
    if (Object.keys(b).length) skrifa(b);
    ferill("q", q.slug, pass ? "p" : rett ? 1 : 0, q.texti, stort(rs[0])); // spurningin og rétta svarið, aldrei það sem var skrifað
    return { rett, svar: stort(rs[0]) || "–" };
  }
  async function rangar(n = 24) {
    const l = Object.entries(gogn.endurtaka).sort((a, b) => b[1] - a[1]).slice(0, n).map(([id]) => id);
    return (await Promise.all(l.map(async (id) => { const g = await einSpurning(id); if (!g?.text || g.active === false || erFalin(g.text)) return null; const s = slugFyrir.get(g.verkefniId); return { ...spurning(id, g, s || "hradapakki"), svar: stort((await rettSvor(id))[0]) }; }))).filter(Boolean);
  }

  /* ---------- Það sem nemandinn velur sjálfur ---------- */
  const af = deleteField, nu = () => Date.now(), lyklar = (o) => Object.keys(o || {}), eftirTima = (o) => Object.entries(o || {}).sort((a, b) => ms(b[1]) - ms(a[1])).map(([k]) => k);
  const LISTAR = {
    hond: (s, a) => ({ [`forsida.${s}`]: a ? nu() : af() }), valin: (s, a) => (a ? { [`glaeruFest.${s}`]: nu() } : { [`glaeruFest.${s}`]: af(), [`glaeruVerkefni.${s}`]: af() }), hradi: (s, a) => ({ [`glaeruHrada.${s}`]: a ? nu() : af() }),
    tek: (s, a) => ({ [`ahugavertTek.${s}`]: a ? true : af() }), falin: (s, a) => ({ [`forsidaFalin.${s}`]: a || af() }), lesid: (s, a) => ({ [`glaeruLesid.${verkefnidUrSlug(s)}`]: a ? nu() : af() })
  };
  const listar = (st) => ({ hond: st.hond, valin: st.valin, hradi: st.hradi, tek: st.tek, falin: lyklar(st.falin), lesid: lyklar(st.virkni).filter((s) => st.virkni[s].lesid) });
  const myndir = (st) => Object.fromEntries(st.sed.map((id) => [id, st.stjornur[id] || 0]));
  let sidasta = null;
  // Upphafsstaðan á þessu tæki, og svo er aðeins það skrifað sem breyttist
  function stadan(st) {
    st.hond = eftirTima(gogn.forsida); st.valin = eftirTima({ ...gogn.glaeruVerkefni, ...gogn.glaeruFest }); st.hradi = eftirTima(gogn.glaeruHrada); st.tek = lyklar(gogn.ahugavertTek); st.falin = { ...gogn.forsidaFalin }; st.virkni = virkni();
    st.sed = lyklar(gogn.biolistiSed); st.stjornur = Object.fromEntries(st.sed.map((id) => [id, gogn.biolistiSed[id]?.stjornur || 0])); st.missti = []; st.glosur = "";
    sidasta = { listar: structuredClone(listar(st)), myndir: myndir(st) }; return st;
  }
  function samstilla(st) {
    const l = listar(st), m = myndir(st), b = {}, G = { hond: "forsida", valin: "glaeruFest", hradi: "glaeruHrada", tek: "ahugavertTek", falin: "forsidaFalin", lesid: "glaeruLesid" };
    for (const k in LISTAR) { const adur = sidasta.listar[k]; for (const s of l[k]) if (!adur.includes(s)) { Object.assign(b, LISTAR[k](s, k === "falin" ? st.falin[s] : true)); setja(gogn, `${G[k]}.${k === "lesid" ? verkefnidUrSlug(s) : s}`, nu()); } for (const s of adur) if (!l[k].includes(s)) { Object.assign(b, LISTAR[k](s, false)); setja(gogn, `${G[k]}.${k === "lesid" ? verkefnidUrSlug(s) : s}`); } }
    for (const id in m) if (sidasta.myndir[id] !== m[id]) b[`biolistiSed.${id}`] = { stjornur: m[id] || null }; for (const id in sidasta.myndir) if (!(id in m)) b[`biolistiSed.${id}`] = af();
    sidasta = { listar: structuredClone(l), myndir: m }; if (Object.keys(b).length) skrifa(b, 3000);
  }

  /* ---------- Glærur: hvenær opnað og hve langt komið ---------- */
  let opid = null; const vistaLengst = () => { if (!opid) return; const s = ((gogn.glaerurOpnad ??= {})[opid.vid] ??= {}); if (opid.nr > (s.lengst || 0)) { s.lengst = opid.nr; skrifa({ [`glaerurOpnad.${opid.vid}.lengst`]: opid.nr }); } };
  // nr og af eru án titilglærunnar, alls er fjöldinn með henni eins og gagnagrunnurinn telur
  function skodadi(slug, nr, fjoldi, alls = fjoldi) {
    const vid = verkefnidUrSlug(slug); if (opid?.vid !== vid) { if (opid) haettiAdLesa(); opid = { vid, nr: 0 }; const s = ((gogn.glaerurOpnad ??= {})[vid] ??= {}); s.af = alls; s.sidast = nu(); skrifa({ [`glaerurOpnad.${vid}.fjoldi`]: plus(1), [`glaerurOpnad.${vid}.sidast`]: serverTimestamp(), [`glaerurOpnad.${vid}.af`]: alls }); }
    opid.sidast = Math.max(opid.sidast || 0, nr); opid.alls = fjoldi; opid.nr = Math.max(opid.nr, nr >= fjoldi ? alls : Math.min(alls, nr + (alls > fjoldi ? 1 : 0)));
  }
  const haettiAdLesa = () => { vistaLengst(); if (opid) ferill("l", opid.vid.replace(/^glaerusafn-/, ""), opid.sidast, opid.alls); opid = null; };

  /* ---------- Minnisblaðið: users/{uid}/glosur/notepad ---------- */
  const blad = doc(db, "users", uid, "glosur", "notepad"), DROG = `gb_notepad_drog_${uid}`; let glosa = null, timi = 0, ovistad = false;
  const setjaBlad = (texti) => setDoc(blad, { texti, verkefniTitill: "Glósublokk", updatedAt: serverTimestamp() });
  async function vistaBlad() { clearTimeout(timi); if (!ovistad || navigator.onLine === false) return; ovistad = false; const t = glosa; try { await setjaBlad(t); if (!ovistad) localStorage.removeItem(DROG); } catch (e) { console.error(e); ovistad = true; timi = setTimeout(vistaBlad, 5000); } }
  async function glosur() {
    if (glosa !== null) return glosa; const d = lesa(DROG); if (d?.ovistad && typeof d.texti === "string") { glosa = d.texti; ovistad = true; vistaBlad(); return glosa; }
    const s = await getDoc(blad); if (s.exists()) return (glosa = s.data().texti || "");
    // Eldri glósur við verkefni og spurningar flytjast í blaðið í fyrsta sinn, eins og á gömlu síðunni
    const [g, sg] = await Promise.all([getDocs(collection(db, "users", uid, "glosur")), getDocs(collection(db, "users", uid, "spurningaGlosur"))]), t = (x) => (x.data().texti || "").trim();
    glosa = [...g.docs.filter(t).map((x) => `${x.data().verkefniTitill || "Verkefni"}\n${t(x)}`), ...sg.docs.filter(t).map((x) => `${x.data().spurning || "Spurning"}\n${t(x)}`)].join("\n\n").slice(0, 49000); if (glosa) await setjaBlad(glosa); return glosa;
  }
  const vistaGlosur = (t) => { glosa = t.slice(0, 49999); ovistad = true; geyma(DROG, { texti: glosa, ovistad: true }); clearTimeout(timi); timi = setTimeout(vistaBlad, 8000); };

  /* ---------- Próf ---------- */
  const profskjol = new Map(), skilad = (id) => !!gogn.profSkilad?.[id] || !!(idEftirVerkefni.get(id)?.length && idEftirVerkefni.get(id).every((q) => ids.has(q)));
  const stadaProfs = (id, v) => ({ id, titill: v.title || "Próf", opid: !!v.active, skilad: skilad(id), yfirfarid: erYfirfarid(v), fjoldi: v.fjoldiSpurninga || idEftirVerkefni.get(id)?.length || 0, rett: Object.values(v.yfirferd || {}).filter((x) => x === true).length, lokad: ms(v.lokadKl) || ms(v.createdAt) });
  const prof = () => [...profskjol].map(([id, v]) => stadaProfs(id, v)).filter((p) => p.opid || p.skilad).sort((a, b) => b.lokad - a.lokad);
  await new Promise((r) => { const t = setTimeout(r, 4000); let fyrst = true; onSnapshot(query(collection(db, "verkefni"), where("leyfdirNotendur", "array-contains", uid)), (s) => { profskjol.clear(); s.docs.forEach((d) => { if (d.data().profHopur) profskjol.set(d.id, d.data()); }); clearTimeout(t); fyrst ? r() : breytt(); fyrst = false; }, (e) => { console.warn("Prófvakt", e); clearTimeout(t); r(); }); });
  let drogTimi = 0, drog = {}; const vistaDrog = () => { clearTimeout(drogTimi); if (!Object.keys(drog).length) return; const b = drog; drog = {}; skrifa(b, 0); };
  async function opnaProf(id) {
    const v = profskjol.get(id); if (!v) return null; const p = stadaProfs(id, v), l = (await spurningarVerkefnis(id)).map(([qid, g]) => ({ id: qid, texti: g.text, svar: gogn.profDrog?.[id]?.[qid] || "" })).sort((a, b) => (a.id < b.id ? -1 : 1));
    if (p.skilad && p.yfirfarid) await Promise.all(l.map(async (q) => { const s = (await getDoc(doc(db, "users", uid, "attempts", q.id))).data()?.svar; q.svar ||= s && s !== SLEPPT ? s : ""; q.domur = v.yfirferd[q.id] === true; q.rett = stort((await rettSvor(q.id))[0]); }));
    return { ...p, spurningar: l };
  }
  const skrifaDrog = (id, q, t) => { setja(gogn, `profDrog.${id}.${q}`, t); drog[`profDrog.${id}.${q}`] = t; clearTimeout(drogTimi); drogTimi = setTimeout(vistaDrog, 8000); };
  async function skilaProfi(id) {
    const l = (await spurningarVerkefnis(id)).filter(([q]) => !ids.has(q)), d = gogn.profDrog?.[id] || {}, b = writeBatch(db); let autt = 0; if (!l.length) return;
    clearTimeout(drogTimi); drog = {};
    l.forEach(([q]) => { const svar = samraema(d[q] || "").slice(0, 199) || SLEPPT; if (svar === SLEPPT) autt++; b.set(doc(db, "users", uid, "attempts", q), { svar, answeredAt: serverTimestamp() }); });
    b.update(eg, { fjoldiSvarad: increment(l.length), sidastSvaradAt: serverTimestamp(), [`verkefnaStada.${id}.svarad`]: increment(l.length), [`profSkilad.${id}`]: serverTimestamp(), [`svarDagar.${daglykill()}`]: increment(l.length - autt), ...(autt ? { fjoldiPass: increment(autt), [`verkefnaStada.${id}.pass`]: increment(autt) } : {}), ...Object.fromEntries(l.map(([q]) => [`profDrog.${id}.${q}`, d[q] || ""])) });
    await b.commit(); l.forEach(([q]) => { ids.add(q); skrad.add(q); }); gogn.fjoldiSvarad = (gogn.fjoldiSvarad || 0) + l.length; gogn.fjoldiPass = (gogn.fjoldiPass || 0) + autt; (gogn.profSkilad ??= {})[id] = nu(); gogn.svarDagar[daglykill()] = (gogn.svarDagar[daglykill()] || 0) + l.length - autt;
  }

  /* ---------- Virkni á síðunni: síðast virk(ur), skjátími og virknikort (sömu tölur og í js/quiz.js) ---------- */
  const simi = /Android.+Mobile|iPhone|iPod|Mobile|Windows Phone/i.test(navigator.userAgent) ? "simi" : "tolva"; let fra = document.visibilityState === "visible" ? nu() : 0, snerting = nu(), hreyfing = true, sek = 0, sidastSkrifad = 0;
  const online = () => { if (gogn.aaetladAminning) setDoc(doc(db, "onlineStada", uid), { t: serverTimestamp() }).catch(() => {}); };
  const stodva = () => { if (fra) { sek += Math.max(0, Math.min(nu(), snerting + 30000) - fra) / 1000; fra = 0; } };
  // Rétt áður en biðröðin er send: skjátíminn og „síðast virk(ur)“ fara með í sama skrifi
  adur = () => {
    stodva(); vistaLengst(); const s = Math.round(sek), d = new Date(), b = {}; sek = 0;
    if (s >= 1) { b.screenTimeSeconds = plus(s); b[`virkni.${simi}.d${(d.getUTCDay() + 6) % 7}h${d.getUTCHours()}`] = plus(s); }
    if (hreyfing || s >= 1) { b.lastActive = serverTimestamp(); online(); } if (!sjaanleg()) b.farinnKl = b.lastActive = serverTimestamp(); // fer strax af listanum yfir þá sem eru á síðunni
    hreyfing = false; sidastSkrifad = nu(); baetaVid(rod, b); if (sjaanleg()) fra = nu();
  };
  for (const a of ["click", "touchstart", "keydown", "scroll", "mousemove", "gb-virkni"]) addEventListener(a, () => { if (sjaanleg() && nu() - snerting > 30000) { stodva(); fra = nu(); } snerting = nu(); hreyfing = true; }, { passive: true, capture: true });
  // Merki um að nemandinn sé enn við: á tveggja mínútna fresti og aðeins ef hann hefur gert eitthvað síðan síðast
  setInterval(() => sjaanleg() && hreyfing && nu() - sidastSkrifad >= 110000 && senda(), 120000);
  document.addEventListener("visibilitychange", () => { if (sjaanleg()) { fra = snerting = nu(); hreyfing = true; } });
  addEventListener("online", vistaBlad); addEventListener("pagehide", () => { vistaDrog(); vistaBlad(); if (rod.size) senda(); });
  // Síða eða verkefni opnað: talið mest einu sinni á tíu mínútum, eins og á gömlu síðunni
  const sidast = {}, telja = (slod) => { if (nu() - (sidast[slod] || 0) < 600000) return; sidast[slod] = nu(); skrifa({ [`${slod}.fjoldi`]: plus(1), [`${slod}.sidast`]: serverTimestamp() }); };
  const FLIPAR = { heim: "heim", skrun: "skrun", verkefni: "verkefni", glaerur: "glaerusafn", glosur: "glosur", ahugavert: "ahugavert", bio: "biolisti", hverer: "hverer" };
  const flipi = (sida) => FLIPAR[sida] && telja(`flipar.${FLIPAR[sida]}`), opnadi = (slug) => (slug === "hradapakki" ? hradaverk.slice(0, 1) : verkefnin_(slug)).forEach((id) => telja(`verkefniOpnud.${id}`)), smellur = (id) => skrifa({ [`ahugavertSmellir.${id}`]: plus(1) });

  /* ---------- Ferillinn: hvað er gert á síðunni (sjá ferill.js). Safnað saman og vistað í einu, 14 dagar geymdir. ---------- */
  const HAMARK = 600, talid = {};
  gamlirDagar(gogn.ferill).forEach((d) => baetaVid(rod, { [`ferill.${d}`]: deleteField() })); // fer með næsta skrifi
  function ferill(k, ...a) { const d = daglykill(); talid[d] ??= (gogn.ferill?.[d] || []).length; if (++talid[d] <= HAMARK) skrifa({ [`ferill.${d}`]: { baeta: [lina(k, a)] } }, k === "q" || (k === "s" && /^(leikir\/|skrun\/horfa)/.test(a[0])) ? 5000 : MINUTA); } // svar, leikur eða reels: sent fljótt svo þjálfarinn sjái það strax
  const semApp = matchMedia("(display-mode: standalone)").matches || !!navigator.standalone;
  ferill("inn", simi, semApp ? "app" : "vafri", Math.round(performance.now())); skrifa(semApp ? { [`appOpnad.${simi}`]: serverTimestamp() } : {}, 1500); // geymist lengur en ferillinn
  addEventListener("appinstalled", () => ferill("t", "Sótti appið"));
  // Falin: allt sent í einu skrifi. Komið aftur: beðið í fimm sekúndur, svo það kosti lítið að skjótast milli forrita.
  document.addEventListener("visibilitychange", () => { if (sjaanleg()) { ferill("aftur"); skrifa({}, 5000); } else { ferill("ut"); vistaDrog(); vistaBlad(); senda(); fra = 0; } });
  for (const a of ["error", "unhandledrejection"]) addEventListener(a, (e) => { const t = e.message || e.reason?.message; if (t && !/ResizeObserver|Script error/.test(t)) ferill("v", `Kóðavilla: ${t}`); });

  let hlekkir; const ahugavert = async () => {
    if (hlekkir) return hlekkir; const g = lesa("gb-ahugavert-v1"); if (g && nu() - g.t < 2 * HALFTIMI) return (hlekkir = g.l);
    hlekkir = (await getDocs(collection(db, "ahugavert"))).docs.map((d) => ({ id: d.id, ...d.data() })); geyma("gb-ahugavert-v1", { t: nu(), l: hlekkir }); return hlekkir;
  };
  const uthlutad = () => [...new Set([...eftirTima(gogn.fraThjalfara), ...[...verkefni].filter(([id, v]) => v.active && !erProfid(v) && minn(v) && slugFyrir.has(id)).map(([id]) => slugFyrir.get(id))])];
  // „Óska eftir spurningum“: users/{uid}.spurningaOskir.{slug}, sami reitur og á gamla vefnum. Daglega keyrslan afgreiðir óskirnar.
  const oskad = (s) => !!gogn.spurningaOskir?.[s] && !gogn.spurningaOskir[s].afgreitt;
  async function oska(slug, titill) {
    const fleiri = spurningaIds(slug).length > 0; await updateDoc(eg, { [`spurningaOskir.${slug}`]: { titill, timi: serverTimestamp(), afgreitt: false, fleiri } });
    (gogn.spurningaOskir ??= {})[slug] = { titill, afgreitt: false, fleiri }; ferill("t", `Óskaði eftir ${fleiri ? "fleiri " : ""}spurningum: ${titill}`);
    postur(slug, titill + (fleiri ? " (fleiri spurningar)" : ""));
  }
  // Póstur til þjálfarans eins og á gamla vefnum. Bregðist hann er óskin samt skráð.
  async function postur(slug, titill) {
    try { const url = (await getDoc(doc(db, "meta", "oskaPostur"))).data()?.url; if (url) await fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ adgerd: "oskSpurninga", nemandi: gogn.nafn || "", titill, slug }) }); } catch (e) { console.warn("Póstur um ósk", e); }
  }
  return { tilkOpnud: (id) => { if (!gogn.tilkOpnad?.[id]) { (gogn.tilkOpnad ??= {})[id] = Date.now(); skrifa({ [`tilkOpnad.${id}`]: gogn.tilkOpnad[id] }, 1500); } }, medApp: () => !!appid(gogn).simi, skrad: () => Object.values(gogn.tilkynningar || {}).some((t) => t?.token),
    oskad, oska, uid, nafn: (gogn.nafn || "").trim().split(/\s+/)[0], kyn: gogn.kyn || kynEftirNafni(gogn.nafn), aukasofn, virkni, uthlutad, valin: () => { const v = {}; for (const k of ["glaeruFest", "glaeruVerkefni", "glaeruHrada", "forsida"]) Object.entries(gogn[k] || {}).forEach(([s, t]) => (v[s] = Math.max(v[s] || 1, ms(t)))); return v; }, fraThjalfara: () => gogn.fraThjalfara || {},
    alls: (s) => spurningaIds(s).length, nyjar: (s) => nyjar(s).length, framvinda: (s) => teljaUmferdir([...new Set(spurningaIds(s))].map(sinnum)), spurningar, umferd, svara, rangar, stadan, samstilla, skodadi, haettiAdLesa, glaerur: glaerurVerkefnis, glosur, vistaGlosur, prof, opnaProf, skrifaDrog, skilaProfi, flipi, opnadi, smellur, ferill, ahugavert,
    tolur: () => ({ unnin: gogn.fjoldiRett || 0, metin: Math.max(0, (gogn.fjoldiSvarad || 0) - (gogn.fjoldiPass || 0)) }), dagar: () => ({ heimsoknir: gogn.heimsoknir, svor: gogn.svarDagar })
  };
}
