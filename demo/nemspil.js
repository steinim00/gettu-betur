// Nemandi sem spil: sami litur á hverjum og á stjórnborðinu (NOTENDA_LITIR í js/admin.js). Notað á æfingu og í tilkynningum.
import { ros } from "./teikningar.js";
const h = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const LIDID = { hekla: "#cffafe", hinrik: "#dcfce7", julia: "#fae8ff" }, SYNI = { anna: "#cffafe", birkir: "#dcfce7", sunna: "#fae8ff" };
const lykill = (n) => String(n || "").trim().split(/\s+/)[0].normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const iLidinu = (nafn) => !!LIDID[lykill(nafn)];
export const nemlitur = (nafn) => LIDID[lykill(nafn)] || SYNI[lykill(nafn)] || "#e6e2d8";
export const nemspil = (nafn, valinn, gogn, stimpill) => `<button class="nemspil" style="--c:${nemlitur(nafn)}" ${gogn} aria-pressed="${valinn}"><svg viewBox="0 0 100 100" aria-hidden="true">${ros(50, 50, 46, "#fff")}<text x="50" y="69" text-anchor="middle">${h([...String(nafn || "?")][0])}</text></svg><span class="L">${h(nafn)}</span><i aria-hidden="true">${stimpill}</i></button>`;
