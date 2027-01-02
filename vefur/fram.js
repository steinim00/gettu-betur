// Spurningar um skip Amundsens og Nansens: „Fram“ vantaði í réttu svörin í bankanum, svo rétt svar var metið rangt.
// Hér er því bætt við á meðan, líka sem svarinu sem birtist. Önnur skip (Gjøa, Maud o.fl.) og spurningar sem nefna Fram sjálfar eru óbreytt.
const UM = /skip/i, MENN = /Amundsen|Nansen/, NEFNT = /(^|[^\p{L}])Fram(?!\p{L})/u, SPURT = /(hvað hét|hvað heitir|hvaða|hvert var|nafn|heiti)/i;
const ONNUR = /gj(ö|o|ø)a|maud|belgica|norge|latham|italia/i, ONNURFERD = /norðvestur|norðaustur|loftskip|belg/i;
export const erUmFram = (texti) => { const t = texti || ""; return UM.test(t) && MENN.test(t) && SPURT.test(t) && !NEFNT.test(t) && !ONNURFERD.test(t); };
export const medFram = (texti, svor) => (!erUmFram(texti) || svor.some((s) => ONNUR.test(s)) ? svor : ["fram", "skipið fram", ...svor.filter((s) => !["fram", "skipið fram"].includes(s))]);
