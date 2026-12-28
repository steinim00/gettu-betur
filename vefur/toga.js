// Dregið niður efst á síðunni til að endurhlaða, aðeins í appinu. Explore er með sitt eigið (reitir.js).
const MARK = 74, OF = "input,textarea,select,iframe,dialog,[role=dialog]";
export function raesaTog(skrunarar, { ma, gera, smellur = () => {} }) {
  const m = document.createElement("div"); m.id = "tog"; m.setAttribute("aria-hidden", "true"); m.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M19.500 12a7.500 7.500 0 1 1-2.400-5.500M19.800 3.200v4.600h-4.600" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></svg>'; document.getElementById("app").append(m);
  let upptekinn = false; const setja = (d) => { m.style.setProperty("--d", d + "px"); m.style.setProperty("--p", Math.min(1, d / MARK).toFixed(3)); };
  for (const e of skrunarar) { let hreyfa = null; e.addEventListener("touchmove", (v) => hreyfa?.(v), { passive: false }); // verður að vera til áður en snert er, annars má ekki grípa hreyfinguna
  e.addEventListener("touchstart", (ev) => {
    hreyfa = null; if (upptekinn || ev.touches.length !== 1 || e.scrollTop > 0 || ev.target.closest(OF) || !ma()) return;
    const { clientX: x0, clientY: y0 } = ev.touches[0]; let d = 0; m.classList.remove("sleppt", "nog");
    hreyfa = (v) => {
      const dx = v.touches[0].clientX - x0, dy = v.touches[0].clientY - y0; if (v.touches.length > 1 && !d) return haetta();
      // Fyrsta hreyfingin niður er strax tekin, annars byrjar iPhone sjálfur að skruna og sleppir okkur ekki að
      if (!d) { if (dy > 0 && dy >= Math.abs(dx) && v.cancelable) v.preventDefault(); if (Math.hypot(dx, dy) < 8) return; if (dy <= Math.abs(dx) * 1.3 || !v.cancelable || e.scrollTop > 0) return haetta(); }
      if (v.cancelable) v.preventDefault(); d = Math.max(0.01, 130 * (1 - Math.exp(-Math.max(0, dy - 8) / 150))); setja(d);
      const nog = d >= MARK; if (nog !== m.classList.contains("nog")) { m.classList.toggle("nog", nog); if (nog) { navigator.vibrate?.(14); smellur(); } }
    };
    const haetta = () => { hreyfa = null; ev.target.removeEventListener("touchend", sleppa); ev.target.removeEventListener("touchcancel", sleppa); };
    const sleppa = async (v) => {
      haetta(); if (!d) return; m.classList.add("sleppt"); if (v.type === "touchcancel" || !m.classList.contains("nog")) return setja(0);
      upptekinn = true; setja(MARK); m.classList.add("hledur"); try { await Promise.all([gera(), new Promise((r) => setTimeout(r, 500))]); } catch (villa) { console.error(villa); } finally { upptekinn = false; m.classList.remove("hledur", "nog"); setja(0); }
    };
    ev.target.addEventListener("touchend", sleppa); ev.target.addEventListener("touchcancel", sleppa); // á því sem var snert, svo endirinn berist þótt síðan teiknist á meðan
  }, { passive: true }); }
}
