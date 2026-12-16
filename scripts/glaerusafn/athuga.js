// Finnur tímaháðar fullyrðingar í glærusöfnum til yfirferðar: node scripts/glaerusafn/athuga.js [slug-regex]
// Prentar "slug#glæra: …setning…" - lagfæringar fara svo í lagfaeringar.json.
const fs = require("fs"), path = require("path");
const M = path.resolve(__dirname, "../../data/glaerusafn");
const sia = new RegExp(process.argv[2] || ".");
const MERKI = new RegExp([
  "\\bnú\\b", "\\bnúna\\b", "núverandi", "\\bí dag\\b", "hingað til", "\\benn\\b", "nýverið", "nýlega", "nýjast", "um þessar mundir",
  "\\bríkjandi", "\\bsitjandi", "heimsmet", "Íslandsmet", "\\bmetið\\b", "\\bmethafi", "íbúar", "íbúafj", "mannfj", "fjölmennast",
  "\\(\\s*(f\\.\\s*)?\\d{3,4}\\s*[-–]\\s*\\)", "\\(f\\.\\s*\\d{4}\\)", "\\bf\\.\\s*\\d{4}\\b(?![^()]*[-–]\\s*\\d)", "\\((19|20)\\d\\d\\)", "\\b20(1\\d|2[0-6])\\b",
  "\\bsíðast(a|ur|liðin|liðnu)?\\b", "\\bþjálfar\\b", "\\bstýrir\\b", "\\bgegnir\\b", "\\bsitur\\b", "\\bhefur verið\\b.*\\bsíðan\\b"
].join("|").replace(/\\b/g, (m, i, str) => (/\p{L}/u.test(str[i + 2] || "") ? "(?<![\\p{L}\\d])" : "(?![\\p{L}\\d])")), "iu");
let alls = 0;
for (const f of fs.readdirSync(M).filter((f) => f.endsWith(".json") && f !== "index.json").sort()) {
  const g = JSON.parse(fs.readFileSync(path.join(M, f)));
  if (!sia.test(g.slug)) continue;
  g.slides.forEach((s, i) => {
    const setningar = `${s.title}. ${s.body}`.split(/(?<=[.!?])\s+|\n+/);
    setningar.forEach((t) => {
      if (MERKI.test(t)) {
        alls++;
        console.log(`${g.slug}#${i + 1}: ${t.trim().slice(0, 260)}`);
      }
    });
  });
}
console.error(`${alls} setningar til yfirferðar`);
