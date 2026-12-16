// Býr til data/glaerusafn/index.json úr öllum glærusöfnunum: node scripts/glaerusafn/yfirlit.js
const fs = require("fs"), path = require("path");
const M = path.resolve(__dirname, "../../data/glaerusafn");
const ROD = ["Saga", "Landafræði", "Menning", "Raunvísindi og Náttúrufræði", "Íþróttir", "Ýmislegt", "Hver er", "(rót)"];
const stokkar = fs.readdirSync(M).filter((f) => f.endsWith(".json") && f !== "index.json").map((f) => {
  const g = JSON.parse(fs.readFileSync(path.join(M, f)));
  return { slug: g.slug, titill: g.titill, flokkur: g.mappa === "(rót)" ? "Annað" : g.mappa, fjoldi: g.slides.length, mynd: (g.slides.find((s) => s.image) || {}).image || "" };
}).filter((s) => s.fjoldi >= 2);
const rod = (f) => { const i = ROD.indexOf(f.split("/")[0]); return i < 0 ? 99 : i; };
stokkar.sort((a, b) => rod(a.flokkur) - rod(b.flokkur) || a.flokkur.localeCompare(b.flokkur, "is") || a.titill.localeCompare(b.titill, "is", { numeric: true }));
fs.writeFileSync(path.join(M, "index.json"), JSON.stringify({ uppfaert: new Date().toISOString().slice(0, 10), stokkar }));
console.log(`${stokkar.length} glærusöfn, ${stokkar.reduce((n, s) => n + s.fjoldi, 0)} glærur`);
