// Handvirkar lagfæringar á glærusöfnum eftir vinnslu (myndir teknar út, úreltar staðreyndir lagaðar).
// Keyrt eftir vinna.js: node scripts/glaerusafn/eftirvinnsla.js  (má keyra aftur - breytir aðeins því sem á við)
const fs = require("fs"), path = require("path");
const R = path.resolve(__dirname, "../..");
const les = (slug) => JSON.parse(fs.readFileSync(`${R}/data/glaerusafn/${slug}.json`));
const vista = (slug, d) => fs.writeFileSync(`${R}/data/glaerusafn/${slug}.json`, JSON.stringify(d));
// Myndir sem eiga ekki heima í námsefninu: [slug, titill glæru]
const MYNDIR_UT = [["truarbrogd-almennt-yfirlit", "Islam"]];
for (const [slug, titill] of MYNDIR_UT) {
  if (!fs.existsSync(`${R}/data/glaerusafn/${slug}.json`)) continue;
  const d = les(slug);
  d.slides.filter((s) => s.title === titill).forEach((s) => {
    [s.image, ...(s.images || [])].filter(Boolean).forEach((m) => fs.rmSync(`${R}/${m}`, { force: true }));
    s.image = "";
    delete s.images;
  });
  vista(slug, d);
}
// Úreltar staðreyndir: lagaðar beint í textanum. { slug: [[gamalt, nýtt], ...] }
const LAGFAERINGAR = require("./lagfaeringar.json");
let n = 0;
for (const [slug, por] of Object.entries(LAGFAERINGAR)) {
  if (!fs.existsSync(`${R}/data/glaerusafn/${slug}.json`)) continue;
  const d = les(slug);
  for (const [gamalt, nytt] of por) {
    d.slides.forEach((s) => {
      for (const k of ["title", "body"]) if (s[k].includes(gamalt)) { s[k] = s[k].split(gamalt).join(nytt); n++; }
    });
  }
  vista(slug, d);
}
console.log(`Eftirvinnsla: ${n} lagfæringar`);
