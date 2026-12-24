import { test } from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
const lesa = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8").match(/gb-app-\d+/)[0];
test("útgáfan er sú sama í sw.js og stillingar.js", () => assert.equal(lesa("sw.js"), lesa("vefur/stillingar.js")));
