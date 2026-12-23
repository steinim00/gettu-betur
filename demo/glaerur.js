// Fyrsta glæran í safni er titilglæra (heiti safnsins, skóli og ár) og er aldrei sýnd, sama regla og í „Undirbúa próf“
// á stjórnborðinu. Tvennt er skilið eftir: fyrsta glæra sem er í raun efni (t.d. mynd af fána), og athugasemd sem
// skiptir máli fyrir efnið - þá hverfa bara skólinn og árið.
const LINA = /^(gettu\s*betur|MS|FG|TS|MR|MH|tækniskól\p{L}*|menntaskól\p{L}*|fjölbraut\p{L}*)?[\s,:-]*(í\s+garðabæ|við\s+sund)?[\s,:-]*(gettu\s*betur|MS|FG|TS)?[\s,:-]*((19|20)\d\d(\s*[-–\/]\s*((19|20)?\d\d))?)?\.?$/iu;
const VINNA = /^\(?(endurbætt|endurskoða|uppfært|uppfærð|ekki tæmandi|eldri glósur|glósur|vinnugögn)/iu;
export function hreinTexti(body) { return (body || "").split("\n").map((l) => l.trim()).filter((l) => l && !LINA.test(l) && !VINNA.test(l)).join("\n"); }
// Titilglæra úr eldri glósum sem liggur inni í miðju safni („Gettu betur 2015“)
const innri = (s) => !s.images?.length && !s.image && /gettu\s*betur\s*(19|20)\d\d/i.test(s.body || "") && !hreinTexti(s.body);
export function hreinarGlaerur(slides) {
  const [f, ...r] = slides || [], rest = r.filter((s) => !innri(s)); if (!f) return [];
  const mynd = f.images?.length || f.image, efni = hreinTexti(f.body);
  if (!f.title?.trim() && mynd) return [f, ...rest];
  if (efni.length >= 60) return [{ ...f, body: efni }, ...rest];
  return rest;
}
