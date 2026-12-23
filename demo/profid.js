// Prófið: allar spurningarnar á einni síðu og einn takki neðst. Drög vistast jafnóðum. Eftir skil fer þjálfarinn yfir,
// og nemandinn sér niðurstöðuna þegar allar spurningar hafa fengið dóm.
import { eg } from "./gogn.js";
const h = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
let opid = null;
export async function profsida(id) {
  const p = (opid = eg && (await eg.opnaProf(id))); if (!p) return `<h1>Prófið fannst ekki</h1><p class="undir">Kannski er búið að loka því.</p><button class="takki" data-slod="heim">Á forsíðu</button>`;
  const buid = p.skilad && p.yfirfarid, rett = p.spurningar.filter((q) => q.domur).length;
  return `<h1>${h(p.titill)}</h1><p class="undir">${buid ? `Niðurstaða: ${rett} af ${p.spurningar.length} rétt` : p.skilad ? "Prófinu er skilað. Þjálfarinn fer yfir það og þá sérðu niðurstöðuna hér." : `${p.spurningar.length} spurningar. Svörin geymast jafnóðum.`}</p>
  <form class="spj profblad" id="profblad" data-id="${h(id)}" autocomplete="off"><ol>${p.spurningar.map((q) => `<li class="${buid ? (q.domur ? "vel" : "illa") : ""}"><label for="p-${h(q.id)}">${h(q.texti)}</label><input id="p-${h(q.id)}" data-prof="${h(q.id)}" maxlength="190" value="${h(q.svar || (p.skilad ? "(autt)" : ""))}" ${p.skilad ? "disabled" : ""} enterkeyhint="next" autocapitalize="off">${buid ? `<p>${q.domur ? "Rétt" : `Rétt svar er ${h(q.rett)}`}</p>` : ""}</li>`).join("")}</ol>${p.skilad ? "" : '<button class="takki" id="skilaprofi">Skila prófinu</button>'}</form>${p.skilad ? '<button class="takki" data-slod="heim">Á forsíðu</button>' : ""}`;
}
export function profInntak(e) { if (e.dataset.prof && opid) eg.skrifaDrog(opid.id, e.dataset.prof, e.value); }
// Enter fer í næsta reit í stað þess að skila
export function profTakki(e) { if (e.key !== "Enter" || !e.target.dataset?.prof) return; e.preventDefault(); const l = [...e.target.form.querySelectorAll("[data-prof]")]; (l[l.indexOf(e.target) + 1] || e.target.form.querySelector("#skilaprofi"))?.focus(); }
export async function profSkil(form, skilabod, endurteikna) {
  const b = form.querySelector("#skilaprofi"), autt = [...form.querySelectorAll("[data-prof]")].filter((i) => !i.value.trim()).length;
  if (!b.dataset.viss) { b.dataset.viss = 1; b.textContent = autt ? `${autt} ósvarað. Skila samt?` : "Ýttu aftur til að skila"; return; }
  b.disabled = true; b.textContent = "Skila …"; try { await eg.skilaProfi(form.dataset.id); skilabod("Prófinu er skilað"); endurteikna(); } catch (e) { console.error(e); b.disabled = false; b.textContent = "Skila prófinu"; delete b.dataset.viss; skilabod("Náði ekki að skila. Athugaðu netið og reyndu aftur."); }
}
