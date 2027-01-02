// Allt sem þjálfarinn sér, AÐEINS LESIÐ. Aðeins fyrir þjálfarann (reglur gagnagrunnsins
// hleypa engum öðrum í svörin). Skrif þjálfarans eru í thjalfari.js. Hér má aldrei bæta við skrifum: engin setDoc, updateDoc, addDoc eða deleteDoc.
import { db, auth } from "../js/firebase-config.js";
import { samstillaSpurningasafn } from "../js/spurningaGeymsla.js";
import { vekjaVerkefni } from "../js/verkefnayfirlit.js";
import { collection, doc, getDoc, getDocs, query, where, orderBy, limit, onSnapshot, Timestamp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { erSvarRett, samraema } from "../js/yfirferd.js";
import { telja } from "./tillogur.js";
import { daglykill, eldriHeimsoknir } from "./runa.js";
import { HVER_ER, ms, stort, erHradi, aukasafn, glaerurVerkefnis } from "./reglur.js";
import { erFalin } from "./faldar.js";

const EKKI_NEMENDUR = ["dQIDb0KRNWUx0oIB4e2kgJUk7nd2"]; // prufuaðgangur, sjá SN_EKKI_NEMENDUR í js/admin.js
const FLIPAHEITI = { heim: "Forsíða", verkefni: "Verkefni", glaerusafn: "Glærur", glosur: "Glósur", ahugavert: "Áhugavert", biolisti: "Bíó", hverer: "Hver er?" };
const NYLEG_SVOR = 60;
const fornafn = (n) => (n || "?").trim().split(/\s+/)[0], lykill = (n) => fornafn(n).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

async function verkefnin() {
  const y = await getDoc(doc(db, "meta", "verkefnayfirlit"));
  if (y.exists() && Object.keys(y.data().v || {}).length) return new Map(Object.entries(y.data().v).map(([id, t]) => [id, vekjaVerkefni(t)]));
  return new Map((await getDocs(collection(db, "verkefni"))).docs.map((d) => [d.id, d.data()]));
}

// Nýjustu svör hvers nemanda, geymd í vafra þjálfarans. Aðeins ný svör eru sótt, og engin ef teljarar nemandans standa í stað (kvóti).
const SVK = "gb-thj-svor-v1"; let svg = null, svt = 0; const svgeymsla = () => { if (!svg) { try { svg = JSON.parse(localStorage.getItem(SVK)) || {}; } catch { svg = {}; } } return svg; };
const vistaSvg = () => { clearTimeout(svt); svt = setTimeout(() => { try { localStorage.setItem(SVK, JSON.stringify(svg)); } catch { /* sótt aftur næst */ } }, 800); };
async function saekjaSvor(n) {
  const g = svgeymsla()[n.id], merki = `${n.fjoldiSvarad || 0}/${ms(n.sidastSvaradAt)}/${n.fjoldiRett || 0}`; let l = g?.l || [];
  if (g?.merki !== merki) {
    const c = collection(db, "users", n.id, "attempts"), nyjast = l[0]?.[1] || 0;
    try { const ny = (await getDocs(nyjast ? query(c, where("answeredAt", ">", Timestamp.fromMillis(nyjast)), orderBy("answeredAt", "desc"), limit(NYLEG_SVOR)) : query(c, orderBy("answeredAt", "desc"), limit(NYLEG_SVOR)))).docs.map((d) => [d.id, ms(d.data().answeredAt)]), til = new Set(ny.map((x) => x[0])); l = [...ny, ...l.filter((x) => !til.has(x[0]))].slice(0, NYLEG_SVOR); svgeymsla()[n.id] = { merki, l }; vistaSvg(); } catch (e) { console.warn("Svör", e); }
  }
  return { docs: l.map(([id, t]) => ({ id, data: () => ({ answeredAt: t }) })) };
}
// Óafgreiddar óskir um spurningar úr glærusöfnum
const oskir = (n) => Object.entries(n.spurningaOskir || {}).filter(([, o]) => o && !o.afgreitt).map(([slug, o]) => ({ slug, titill: o.titill || slug, timi: ms(o.timi), fleiri: !!o.fleiri }));
const erNemi = (n) => n.role !== "admin" && !n.sameinadVid && n.flokkur !== "aðrir" && !EKKI_NEMENDUR.includes(n.id);
// Svör nemendanna eru sótt um leið og nemendalistinn er kominn
let fyrirfram = null; export const undirbua = () => {
  if (!fyrirfram) { const svor = new Map(); fyrirfram = Promise.all([samstillaSpurningasafn({ medSvorum: true }), verkefnin(), getDocs(collection(db, "users")).then((s) => { s.docs.forEach((d) => { const n = { id: d.id, ...d.data() }; if (erNemi(n)) svor.set(d.id, saekjaSvor(n)); }); return s; }), getDocs(collection(db, "graenadeildinLidsmenn")), getDocs(collection(db, "graenadeildinAefingar")), svor]); fyrirfram.catch(() => (fyrirfram = null)); } return fyrirfram; };
export async function saekjaAlvoru() {
  const [[safn, verkefni, notendur, lid, aefingar, svorin], spv] = await Promise.all([undirbua(), fetch(new URL("../data/glaerusafn/spurningaverkefni.json", import.meta.url)).then((r) => (r.ok ? r.json() : {}))]);
  // Spurningar eftir verkefni
  const eftirVerkefni = new Map();
  safn.q.forEach((q, id) => { if (q.active === false || !q.verkefniId || !q.text || erFalin(q.text)) return; const rett = safn.a?.get(id) || []; if (!rett.length) return; const x = { id, texti: q.text, svar: stort(rett[0]), rett: rett.map(samraema), slodMynd: q.image || "", heimild: q.imageCredit || "", myndStrax: HVER_ER.has(q.text), grNr: q.grNr || null, forgangur: !!q.aefingForgangur, verkefniId: q.verkefniId }; if (!eftirVerkefni.has(q.verkefniId)) eftirVerkefni.set(q.verkefniId, []); eftirVerkefni.get(q.verkefniId).push(x); });
  // Hvaða spil á verkefnið: glærusafnið ef spurningarnar eru úr því, annars verkefnið sjálft
  const slugFyrir = new Map(Object.entries(spv).flatMap(([slug, ids]) => ids.map((id) => [id, slug])));
  const hradiId = [...verkefni].find(([, v]) => erHradi(v.title))?.[0] || "";
  const aukasofn = [...verkefni].filter(([id, v]) => !slugFyrir.has(id) && id !== hradiId && v.active && v.tegund !== "prof" && !v.profHopur && eftirVerkefni.has(id)).map(([id, v]) => ({ ...aukasafn(id, { ...v, fjoldiGlaera: v.slides ? v.slides.length : v.fjoldiGlaera }), leyfdir: v.leyfdirNotendur || [] }));
  aukasofn.forEach((s) => slugFyrir.set(s.slug.slice(2), s.slug));
  // Verkefni merkt hradapakki: true eru í hraðapakkanum hjá öllum (sama regla og í nemandi.js)
  const merkt = [...verkefni].filter(([, v]) => v.hradapakki && v.active && v.tegund !== "prof" && !v.profHopur).map(([id]) => id);
  const spurningar = (slug) => (slug.startsWith("v:") ? [slug.slice(2)] : spv[slug] || []).flatMap((id) => eftirVerkefni.get(id) || []);

  const nemar = notendur.docs.map((d) => ({ id: d.id, ...d.data() })).filter(erNemi); fyrirfram = null;
  // Opnaðar síður, glærur og spurningar með tíma, eins og báðir vefirnir skrá (sjá sidastGert í ferill.js)
  const NYTT = { glaerusafn: "glaerur", biolisti: "bio" }, opnanir = (g) => [
    ...Object.entries(g.flipar || {}).map(([k, x]) => ({ t: ms(x?.sidast), k: "s", a: [NYTT[k] || k] })),
    ...Object.entries(g.glaerurOpnad || {}).map(([vid, x]) => ({ t: ms(x?.sidast), k: "s", a: ["glaerur/" + (vid.startsWith("glaerusafn-") ? vid.slice(11) : slugFyrir.get(vid) || verkefni.get(vid)?.title || "")] })),
    ...Object.entries(g.verkefniOpnud || {}).map(([vid, x]) => ({ t: ms(x?.sidast), k: "b", a: [vid === hradiId ? "hradapakki" : slugFyrir.get(vid) || verkefni.get(vid)?.title || ""] }))].filter((x) => x.t && x.a[0] && x.a[0] !== "glaerur/").sort((a, b) => b.t - a.t).slice(0, 40);
  const nemendur = await Promise.all(nemar.map(async (n) => {
    const virkni = {}; const v = (slug) => (virkni[slug] ??= { svarad: 0, rett: 0, pass: 0, sidast: 0, nyleg: 0 });
    Object.entries(n.verkefnaStada || {}).forEach(([vid, s]) => { const slug = slugFyrir.get(vid); if (!slug) return; const x = v(slug); x.svarad += s.svarad || 0; x.rett += s.rett || 0; x.pass += s.pass || 0; });
    // Nýjustu svörin segja hvað nemandinn er að taka núna
    const svor = await svorin.get(n.id);
    svor.docs.forEach((d) => { const slug = slugFyrir.get(safn.q.get(d.id)?.verkefniId), t = ms(d.data().answeredAt); if (!slug || !t) return; const x = v(slug); x.sidast = Math.max(x.sidast, t); if (Date.now() - t < 14 * 86400000) x.nyleg++; });
    // Hvaða glærur nemandinn opnaði og hve langt hann komst (users/{uid}.glaerurOpnad, skráð af js/quiz.js). Titilglæran telur ekki.
    Object.entries(n.glaerurOpnad || {}).forEach(([vid, g]) => { const slug = vid.startsWith("glaerusafn-") ? vid.slice(11) : slugFyrir.get(vid); if (!slug) return; const x = v(slug), t = ms(g.sidast); if (t >= (x.opnad || 0)) { x.opnad = t; x.af = Math.max(0, (g.af || 0) - 1); x.lengst = Math.max(0, Math.min((g.lengst || 0) - 1, x.af)); } });
    Object.entries(n.glaeruLesid || {}).forEach(([vid, t]) => { const slug = vid.startsWith("glaerusafn-") ? vid.slice(11) : slugFyrir.get(vid); if (slug) { v(slug).lesid = t; v(slug).opnad ||= t; } });
    const valin = {}; ["glaeruFest", "glaeruVerkefni", "glaeruHrada", "forsida"].forEach((k) => Object.entries(n[k] || {}).forEach(([slug, t]) => { valin[slug] = Math.max(valin[slug] || 1, ms(t)); }));
    const uthlutad = [...new Set([...Object.keys(n.fraThjalfara || {}), ...[...verkefni].filter(([, x]) => x.active && x.tegund !== "prof" && !x.profHopur && (x.leyfdirNotendur || []).includes(n.id)).map(([id]) => slugFyrir.get(id)).filter(Boolean)])];
    // Hafi nemandinn ekki opnað nýju síðuna eru heimsóknirnar lesnar úr eldri svörum einu sinni, og nýjum dögum svo bætt við eftir því sem svör berast
    let dagar = n.heimsoknir; if (!dagar) { const k = "gb-heims-" + n.id; let g = null; try { g = JSON.parse(localStorage.getItem(k) || "null"); } catch { /* sótt aftur */ }
      const nyir = svor.docs.map((d) => d.data().answeredAt).filter(Boolean).map(daglykill), adur = g?.d.length;
      if (!g) { const allt = n.fjoldiSvarad ? await getDocs(collection(db, "users", n.id, "attempts")).catch(() => null) : { docs: [] }; g = { d: allt ? allt.docs.map((d) => ms(d.data().answeredAt)).filter(Boolean).map(daglykill) : [], villa: !allt }; }
      g.d = [...new Set([...g.d, ...nyir])]; if (!g.villa && g.d.length !== adur) try { localStorage.setItem(k, JSON.stringify(g)); } catch { /* sótt aftur næst */ }
      dagar = { ...Object.fromEntries(g.d.map((d) => [d, 1])), ...eldriHeimsoknir(n, svor.docs.map((d) => d.data().answeredAt)) }; }
    // Það sem gamla og nýja síðan hafa alltaf talið: hvað var opnað og hve oft, og hve lengi í hvoru tæki
    const timi = (k) => Object.values(n.virkni?.[k] || {}).reduce((a, b) => a + (+b || 0), 0), listi = (o, nafn) => Object.entries(o || {}).map(([k, x]) => ({ nafn: nafn(k), fjoldi: x?.fjoldi || 0, sidast: ms(x?.sidast) })).filter((x) => x.nafn && x.fjoldi).sort((a, b) => b.fjoldi - a.fjoldi);
    const talid = { sek: n.screenTimeSeconds || 0, simi: timi("simi"), tolva: timi("tolva"), sidur: listi(n.flipar, (k) => FLIPAHEITI[k] || k), glaerur: Object.entries(n.glaerurOpnad || {}).map(([vid, x]) => ({ slug: vid.startsWith("glaerusafn-") ? vid.slice(11) : slugFyrir.get(vid) || "", titill: verkefni.get(vid)?.title || "", fjoldi: x.fjoldi || 1, sidast: ms(x.sidast), lengst: x.lengst || 0, af: x.af || 0 })).sort((a, b) => b.sidast - a.sidast), verkefni: listi(n.verkefniOpnud, (k) => verkefni.get(k)?.title || "") };
    return { talid, tilkOpnad: n.tilkOpnad || {}, opnun: opnanir(n), appOpnad: { simi: ms(n.appOpnad?.simi), tolva: ms(n.appOpnad?.tolva) }, ferill: n.ferill || {}, id: n.id, nafn: fornafn(n.nafn || n.email), svarad: n.fjoldiSvarad || 0, pass: n.fjoldiPass || 0, rett: n.fjoldiRett || 0, sidast: ms(n.lastActive), farinn: ms(n.farinnKl), virkni, valin, uthlutad, eigin: Object.keys(n.forsida || {}), gamaltVal: Object.keys({ ...n.glaeruFest, ...n.glaeruVerkefni }), urVerkefni: uthlutad.filter((x) => !n.fraThjalfara?.[x]), falin: n.forsidaFalin || {}, oskir: oskir(n), fraThjalfara: n.fraThjalfara || {}, dagar: { heimsoknir: dagar, svor: n.svarDagar || {} }, stada: n.verkefnaStada || {}, endursvor: n.endursvor || {}, hradi: Object.keys(n.glaeruHrada || {}), taeki: Object.values(n.tilkynningar || {}).map((t) => t.token).filter(Boolean) };
  }));
  const tvitekid = new Map(); nemendur.forEach((n) => tvitekid.set(n.nafn, (tvitekid.get(n.nafn) || 0) + 1));
  nemendur.forEach((n) => { if (tvitekid.get(n.nafn) > 1) { const f = nemar.find((x) => x.id === n.id).nafn || ""; n.nafn = f.trim() || n.nafn; } });

  const texti = (id) => safn.q.get(id)?.text, svarid = (id) => stort((safn.a?.get(id) || [])[0]);
  const saga = aefingar.docs.filter((d) => !d.id.startsWith("_")).map((d) => ({ ...d.data() })).sort((a, b) => (a.dagsetning || "").localeCompare(b.dagsetning || "") || ms(a.createdAt) - ms(b.createdAt)).map((a) => ({ dags: a.dagsetning, maettir: a.maettir || [], spurningar: (a.spurningar || []).map((s) => ({ id: s.questionId, texti: s.texti, svar: s.svar || svarid(s.questionId), rett: s.rett })) }));
  const lidsmenn = lid.docs.map((d) => ({ id: d.id, nafn: d.data().nafn })).sort((a, b) => a.nafn.localeCompare(b.nafn, "is"));
  // Röng svör úr yfirförnum prófum þeirra sem mæta (sama regla og á stjórnborðinu)
  let profin; const profVillur = async (ids) => {
    if (!ids.length) return []; profin ??= (await getDocs(query(collection(db, "verkefni"), where("tegund", "==", "prof")))).docs.map((d) => d.data()); const ut = [];
    for (const lm of lidsmenn.filter((l) => ids.includes(l.id))) { const uids = new Set(nemar.filter((n) => lykill(n.nafn) === lykill(lm.nafn)).map((n) => n.id)); profin.filter((p) => p.active === false && uids.has((p.leyfdirNotendur || [])[0])).forEach((p) => Object.entries(p.yfirferd || {}).forEach(([id, r]) => { if (r === false && texti(id)) ut.push({ id, texti: texti(id), svar: svarid(id) }); })); }
    return ut;
  };
  // Sama tala og nemandinn sér sjálfur: aðeins verkefni sem hann hefur aðgang að
  const sinVerkefni = (n, slug) => { const ma = (id) => { const v = verkefni.get(id); return v?.active && !v.profHopur && v.tegund !== "prof" && (!v.leyfdirNotendur?.length || v.leyfdirNotendur.includes(n.id) || (slug === "hradapakki" && v.hradapakki)) && eftirVerkefni.has(id); };
    if (slug.startsWith("v:")) return [slug.slice(2)].filter(ma); if (slug !== "hradapakki") return (spv[slug] || []).filter(ma);
    return [...new Set([hradiId, ...merkt, ...n.hradi.flatMap((s) => spv[s] || []), ...[...verkefni].filter(([, v]) => !v.serverkefni && (v.leyfdirNotendur || []).includes(n.id)).map(([id]) => id)])].filter(ma); };
  const framvinda = (n, slug) => { const l = sinVerkefni(n, slug), q = l.flatMap((id) => eftirVerkefni.get(id)), gert = l.reduce((a, id) => a + Math.min(n.stada[id]?.svarad || 0, eftirVerkefni.get(id).length), 0); if (!q.length || gert < q.length) return { alls: q.length, umferdir: 0, nu: gert, gert }; return telja(q.map((x) => 1 + (n.endursvor[x.id] || 0))); };
  // Fylgst með því hver er á síðunni, aðeins á meðan stjórnborðið er opið. Skilar falli sem hættir.
  const vaktaVirkni = (breytt) => onSnapshot(collection(db, "users"), (s) => { s.docs.forEach((d) => { const n = nemendur.find((x) => x.id === d.id), g = d.data({ serverTimestamps: "estimate" }); if (n) Object.assign(n, { tilkOpnad: g.tilkOpnad || {}, taeki: Object.values(g.tilkynningar || {}).map((t) => t.token).filter(Boolean), sidast: ms(g.lastActive), farinn: ms(g.farinnKl), dagar: { heimsoknir: g.heimsoknir || n.dagar.heimsoknir, svor: g.svarDagar || {} }, ferill: g.ferill || {}, oskir: oskir(g), opnun: opnanir(g), appOpnad: { simi: ms(g.appOpnad?.simi), tolva: ms(g.appOpnad?.tolva) }, endursvor: g.endursvor || {}, stada: g.verkefnaStada || {}, svarad: g.fjoldiSvarad || 0, rett: g.fjoldiRett || 0, pass: g.fjoldiPass || 0 }); }); breytt(); }, (e) => console.warn("Virknivakt", e));
  // Tæki þjálfarans sjálfs, svo hann geti sent sér tilkynningu. Notendalistinn er þegar sóttur, þetta kostar engan lestur.
  const minTaeki = Object.values(notendur.docs.find((d) => d.id === auth.currentUser?.uid)?.data().tilkynningar || {}).map((x) => x.token).filter(Boolean);
  const tilkynningasaga = async () => (await getDoc(doc(db, "minnisblod", "tilkynningar"))).data()?.s || {};
  return { minTaeki, tilkynningasaga, vaktaVirkni, framvinda, glaerur: glaerurVerkefnis, nemendur: nemendur.sort((a, b) => b.sidast - a.sidast), aukasofn, spurningar, hradi: [...new Set([hradiId, ...merkt])].flatMap((id) => eftirVerkefni.get(id) || []), lidsmenn, saga, profVillur, fjoldi: [...eftirVerkefni.values()].reduce((a, l) => a + l.length, 0), erRett: (s, q) => erSvarRett(samraema(s), q.rett) };
}
