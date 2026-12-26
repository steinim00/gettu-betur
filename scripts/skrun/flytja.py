"""Setur Skrunið upp á annarri síðu, án innskráningar og gagnagrunns, svo það líti eins út og á Gettu betur.
   python3 scripts/skrun/flytja.py ../kronan-verdsaga/skrun      (þarf npx og pip install pillow)
   Möppunni er skipt út í heilu lagi. Kóðinn er sá sami og hér: breyttu honum hér og keyrðu þetta aftur."""
import sys, json, os, re, shutil, subprocess, hashlib
from PIL import Image
ROT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../..")) + "/"; UT = os.path.abspath(sys.argv[1]) + "/"
assert not os.path.exists(UT) or os.path.exists(UT + "pakki.js"), "Mappan er til og er ekki Skrun"
shutil.rmtree(UT, ignore_errors=True); os.makedirs(UT)
lesa = lambda f: json.load(open(ROT + f)); skrar, myndir = {}, set(); handrit = lesa("data/skrun-handrit.json"); sofn = {k.rsplit("/", 1)[0] for k in handrit}
# Glærusöfnin sem myndböndin eru úr fylgja með, svo „Lesefni“ og „Spurningar“ virki
stokkar = [s for s in lesa("data/glaerusafn/index.json")["stokkar"] if s["slug"] in sofn]
for s in stokkar:
    g = lesa(f"data/glaerusafn/{s['slug']}.json"); skrar[f"data/glaerusafn/{s['slug']}.json"] = {"titill": g["titill"], "slides": [{k: x[k] for k in ("title", "body", "image") if x.get(k) is not None} for x in g["slides"]]}
    myndir |= {x["image"] for x in g["slides"] if x.get("image")}
myndir |= {m for v in handrit.values() for q in v["senur"] for m in q.get("myndir", []) + ([q["vidhengi"]] if q.get("vidhengi") else [])}
skrar |= {"data/glaerusafn/index.json": {"stokkar": [{k: s[k] for k in ("slug", "titill", "flokkur", "fjoldi", "mynd") if k in s} for s in stokkar]}, "data/skrun-handrit.json": handrit, "data/skrun-hljod.json": lesa("data/skrun-hljod.json"), "data/skrun-myndir.json": lesa("data/skrun-myndir.json"), "data/skrun-krossar.json": lesa("data/skrun-krossar.json"), "data/biolisti.json": {}, "hver-er.html": ""}
brot = {m for m in myndir if m.endswith(".mp4")}; myndir |= {m[:-3] + "webp" for m in brot}; os.makedirs(UT + "myndbrot", exist_ok=True); [shutil.copy(ROT + m, UT + m) for m in brot]
for m in sorted(myndir - brot):
    os.makedirs(os.path.dirname(UT + m), exist_ok=True); i = Image.open(ROT + m).convert("RGB"); i.thumbnail((900, 900)); i.save(UT + m, "WEBP", quality=76)
os.makedirs(UT + "hljod"); [shutil.copy(f"{ROT}hljod/{k.replace('/', '-')}.mp3", UT + "hljod/") for k in handrit]
shutil.copy(ROT + "vefur/demo.css", UT + "demo.css"); shutil.copytree(ROT + "vefur/letur", UT + "letur"); shutil.copy(ROT + "vefur/ikon/merki.svg", UT + "merki.svg")
# Sé síðan sett á heimaskjáinn opnast Skrunið á öllum skjánum
for n in ("ikon-180", "ikon-192", "ikon-512"): shutil.copy(f"{ROT}vefur/ikon/{n}.png", UT)
json.dump({"name": "Skrun", "short_name": "Skrun", "lang": "is", "start_url": "./", "scope": "./", "display": "standalone", "background_color": "#1d1a16", "theme_color": "#1d1a16", "icons": [{"src": f"ikon-{n}.png", "sizes": f"{n}x{n}", "type": "image/png"} for n in (192, 512)]}, open(UT + "manifest.webmanifest", "w"))
open(UT + "pakki.js", "w").write("window.DEMO_PAKKI=" + json.dumps({"skrar": skrar, "myndir": {**{m: m for m in sorted(myndir)}, "merki": "merki.svg"}}, ensure_ascii=False, separators=(",", ":")) + ";\n")
ytri = ["./alvoru.js", "./nemandi.js", "./thjalfari.js", "../js/auth.js", "../js/firebase-config.js", "https://*"]
subprocess.run(["npx", "--yes", "esbuild", ROT + "vefur/leikur.js", "--bundle", "--minify", "--format=esm", "--charset=utf8", "--define:localStorage=SKRUNGEYMSLA", "--outfile=" + UT + "app.js"] + ["--external:" + x for x in ytri], check=True)
# Það sem er öðruvísi en á Gettu betur: krossinn fer til baka á hina síðuna, aðeins Skrunið, lesefnið og spurningarnar eru opin,
# og það sem er geymt í vafranum fær eigið forskeyti, því síðurnar geta verið á sama léni.
UMGJORD = """<script>
document.documentElement.dataset.bid = "sida";
const SKRUNGEYMSLA = { getItem: (k) => localStorage.getItem("skrun:" + k), setItem: (k, v) => localStorage.setItem("skrun:" + k, v), removeItem: (k) => localStorage.removeItem("skrun:" + k) };
(() => {
  const leyfd = () => /^#(skrun$|glaerur\\/.)/.test(location.hash), i_skrun = () => { location.hash = "skrun"; }; let heim = "../"; if (!leyfd()) history.replaceState(null, "", "#skrun");
  try { if (/index-en\\.html/.test(document.referrer)) sessionStorage.setItem("skrun:heim", "../index-en.html"); heim = sessionStorage.getItem("skrun:heim") || heim; } catch { /* þá er farið á íslensku síðuna */ }
  addEventListener("click", (e) => { if (e.target.closest?.(".skloka, #tilbaka")) { e.preventDefault(); e.stopPropagation(); location.href = heim; } else if (e.target.closest?.(".haus .merki")) { e.stopPropagation(); i_skrun(); } }, true);
  // Spurningar opnast ofan á forsíðunni: þegar þeim lýkur, eða ef engar byrja, er farið aftur í Skrunið
  const spurt = () => !document.getElementById("spurning").hidden; let bid = 0;
  const vakta = () => { clearTimeout(bid); if (!leyfd() && !spurt()) bid = setTimeout(() => !leyfd() && !spurt() && i_skrun(), 1500); };
  addEventListener("hashchange", vakta);
  addEventListener("DOMContentLoaded", () => new MutationObserver(() => { if (!spurt() && !leyfd()) i_skrun(); }).observe(document.getElementById("spurning"), { attributes: true, attributeFilter: ["hidden"] }));
})();
</script>
<style>.haus nav, .haus .valbtn { display: none !important; }
#tilbaka { display: none; } @media (min-width: 760px) { #tilbaka { display: block; position: fixed; z-index: 20; top: 16px; right: 96px; padding: 9px 16px; border-radius: 10px; color: #fff; font: 800 17px "Nunito Sans", sans-serif; text-decoration: none; } #tilbaka:hover { background: rgb(0 0 0 / .2); } }</style>
<a id="tilbaka" href="../">Til baka</a>"""
h = open(ROT + "index.html").read(); merki = open(ROT + "vefur/ikon/merki.svg").read()
h = re.sub(r'<link rel="(modulepreload|manifest|apple-touch-icon|icon|preconnect|preload)"[^>]*>\n?', "", h); h = re.sub(r"<!-- Allt sótt samhliða.*?-->\n?", "", h)
h = re.sub(r"<script>\n// Beinagrindin.*?</script>", lambda _: UMGJORD, h, count=1, flags=re.S); assert "SKRUNGEYMSLA" in h
h = h.replace("<title>Gettu betur</title>", '<title>Skrun</title>\n<meta name="robots" content="noindex">\n<link rel="icon" type="image/svg+xml" href="merki.svg">\n<link rel="apple-touch-icon" href="ikon-180.png">\n<link rel="manifest" href="manifest.webmanifest">').replace("vefur/ikon/merki.svg", "merki.svg")
utg = lambda f: f"{f}?v={hashlib.md5(open(UT + f, 'rb').read()).hexdigest()[:8]}"
h = h.replace("vefur/demo.css", utg("demo.css")).replace('<script type="module" src="vefur/leikur.js">', f'<script src="{utg("pakki.js")}"></script>\n<script type="module" src="{utg("app.js")}">'); assert "pakki.js?" in h and "vefur/" not in h, re.findall(r".*vefur/.*", h)
open(UT + "index.html", "w").write(h); print(len(handrit), "myndbönd,", len(myndir) - 2 * len(brot), "myndir,", len(brot), "myndbrot")
