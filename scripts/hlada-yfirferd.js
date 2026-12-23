// Hleður einkunnagjöfinni úr js/yfirferd.js (sama kóða og vefurinn notar) í CommonJS-skriftur.
const fs = require("fs");
const path = require("path");

const kodi = fs.readFileSync(path.join(__dirname, "..", "js", "yfirferd.js"), "utf8").replace(/^export /gm, "");
module.exports = new Function(kodi + "\nreturn { samraema, erSvarRett, OLIK_SVOR };")();
