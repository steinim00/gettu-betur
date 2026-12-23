// Lítið yfirlit yfir öll verkefni í EINU skjali: meta/verkefnayfirlit = { v: { verkefniID: "<JSON>" }, alltAt }.
//
// Verkefnaskjölin geyma allan glærutextann (slides). Nemendasíðan las þau ÖLL í hvert sinn sem hún opnaðist þótt
// listarnir þurfi bara titil, stöðu og fjölda glæra. Nú les hún þetta skjal og sækir glærurnar þegar verkefni er opnað.
//   - Stjórnborðið heldur skjalinu réttu: stakar breytingar strax, allt borið saman við hverja hleðslu (js/admin.js).
//   - Skriftur: scripts/samstilla-spurningayfirlit.js endurskrifar það.
//   - Ef skjalið er ekki til les nemendasíðan verkefnin beint, eins og áður.
// Engin Firebase-tenging hér: kóðinn er líka notaður af skriftunum.

// Timestamp þolir ekki JSON - geymt sem { __ms } og vakið aftur með toMillis()/toDate().
function pakkaGildi(v) {
  if (v && typeof v.toMillis === "function") return { __ms: v.toMillis() };
  if (Array.isArray(v)) return v.map(pakkaGildi);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, pakkaGildi(x)]));
  return v;
}
function vekjaGildi(v) {
  if (Array.isArray(v)) return v.map(vekjaGildi);
  if (v && typeof v === "object") {
    if (typeof v.__ms === "number") return { toMillis: () => v.__ms, toDate: () => new Date(v.__ms) };
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, vekjaGildi(x)]));
  }
  return v;
}

export function anGlaera(gogn) {
  const { slides, ...rest } = gogn;
  const medMynd = (slides || []).find((s) => s.image || s.images?.length);
  const forsidumynd = medMynd ? medMynd.image || medMynd.images[0] : null;
  return { ...rest, fjoldiGlaera: (slides || []).length, ...(forsidumynd ? { forsidumynd } : {}) };
}
// Reitirnir eru raðaðir svo sama verkefni gefi alltaf sama streng (stjórnborðið ber strengina saman).
export function pakkaVerkefni(gogn) {
  const g = pakkaGildi(anGlaera(gogn));
  return JSON.stringify(Object.fromEntries(Object.keys(g).sort().map((k) => [k, g[k]])));
}
export function vekjaVerkefni(texti) {
  return vekjaGildi(JSON.parse(texti));
}

// Fjöldi glæra, hvort sem verkefnið kemur úr yfirlitinu eða er heilt skjal.
export function fjoldiGlaera(verkefni) {
  return verkefni.slides ? verkefni.slides.length : verkefni.fjoldiGlaera || 0;
}
// Vantar glærutextann (verkefnið kom úr yfirlitinu)?
export function vantarGlaerur(verkefni) {
  return !verkefni.slides && (verkefni.fjoldiGlaera || 0) > 0;
}
