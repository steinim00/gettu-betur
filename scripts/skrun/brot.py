"""Klippir myndbrotin í Skruninu úr gömlum myndum án höfundarréttar á archive.org: hljóðlaus, 2 til 5 sekúndur og há eins og síminn.
   python3 scripts/skrun/brot.py [nafn …]      (þarf ffmpeg). Skrifar myndbrot/*.mp4, upphafsmynd við hvert (*.webp) og data/skrun-brot.json með heimildunum.
   Hvert brot: nafn, safn, byrjun, lengd, miðja (0 til 100), ramminn sem er notaður (x, y, b, h í hlutföllum), heiti. „heil“: öll myndin sést, með óskýrri mynd á bak við."""
import json, os, subprocess, sys, urllib.parse
ROT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../"); FULL = (0.03, 0.03, 0.94, 0.94); SULA = (0.14, 0.03, 0.72, 0.94)
BROT = [
  ("kosning-1", "ADC-10127b", 24.5, 4, 52, FULL, "Hearst-Pathe News: Woman Suffrage"), ("kosning-2", "ADC-10127b", 47.5, 4, 68, FULL, "Hearst-Pathe News: Woman Suffrage"), ("kosning-3", "ADC-10127b", 62, 4, 48, FULL, "Hearst-Pathe News: Woman Suffrage"),
  ("gata-new-york", "TripThroughNewYorkCityA1911", 246, 4.5, 45, SULA, "A Trip Through New York City (1911)"), ("new-york-2", "TripThroughNewYorkCityA1911", 180, 4, 55, SULA, "A Trip Through New York City (1911)"),
  ("suspense", "suspense-1913", 333, 4, 50, FULL, "Suspense (Lois Weber, 1913)", "heil"),
  ("tunglid-melies", "le-voyage-dans-la-lune-1902-georges-melies", 448.4, 5, 50, FULL, "Le Voyage dans la Lune (Georges Méliès, 1902)"), ("fallbyssan-melies", "le-voyage-dans-la-lune-1902-georges-melies", 395, 4, 45, FULL, "Le Voyage dans la Lune (Georges Méliès, 1902)"),
  ("roundhay", "Roundhay_Garden_Scene", 0, 2, 50, FULL, "Roundhay Garden Scene (Louis Le Prince, 1888)", "heil"), ("chaplin", "the-champion-1915-directed-by-charlie-chaplin", 64, 5, 58, FULL, "The Champion (Charlie Chaplin, 1915)"),
  ("einstein", "CEP_00_011", 0.2, 4, 50, FULL, "Albert Einstein Comes to America (1933)"), ("churchill", "1941-08-29_Churchill_Homecoming", 7, 5, 56, FULL, "Universal Newsreel: Churchill Home-Coming (1941)"), ("churchill-2", "1941-08-29_Churchill_Homecoming", 40.5, 4, 45, FULL, "Universal Newsreel: Churchill Home-Coming (1941)"),
  ("gangan-1963", "yt_DQYzHIIQ1O4", 965, 4, 50, SULA, "The March (1963)"), ("gangan-1963-2", "yt_DQYzHIIQ1O4", 1037, 4, 60, SULA, "The March (1963)"), ("gandhi", "MahatmaGandhiAAAS", 837.5, 4, 58, FULL, "Mahatma Gandhi"), ("gandhi-2", "MahatmaGandhiAAAS", 816, 4, 50, FULL, "Mahatma Gandhi"),
  ("st-helens", "gov.archives.arc.13364", 329.5, 4.5, 42, FULL, "Eruption of Mount St. Helens, 1980 (USGS)"), ("tunglganga", "Apollo11MoonLanding", 330, 5, 74, (0.03, 0.02, 0.94, 0.8), "Apollo 11 Moon Landing (NASA)"), ("tunglfani", "Apollo11MoonLanding", 340, 4.5, 40, (0.03, 0.02, 0.94, 0.8), "Apollo 11 Moon Landing (NASA)"),
  ("eldflaug", "1961-08-07_Cosmonaut", 30, 5, 52, FULL, "Universal Newsreel: Cosmonaut (1961)"), ("geimfari-blod", "1961-08-07_Cosmonaut", 26.2, 3, 50, FULL, "Universal Newsreel: Cosmonaut (1961)"), ("sputnik", "1958-06-09_Russian_exhibit_of_Sputnik", 29, 4.5, 50, FULL, "Universal Newsreel: Russian Exhibit of Sputnik (1958)"),
  ("jordin", "EarthViewsFromTheInternationalSpaceStation", 46, 5, 50, (0, 0, 1, 1), "Earth Views from the International Space Station (NASA)"), ("jordin-2", "EarthViewsFromTheInternationalSpaceStation", 20, 5, 50, (0, 0, 1, 1), "Earth Views from the International Space Station (NASA)"),
  ("fallhlifar", "D-dayJune61944", 374, 3.5, 50, FULL, "D-Day, June 6, 1944 (U.S. Army)"), ("d-dagur", "D-dayJune61944", 95, 5, 50, FULL, "D-Day, June 6, 1944 (U.S. Army)"), ("d-dagur-2", "D-dayJune61944", 123, 3.5, 58, FULL, "D-Day, June 6, 1944 (U.S. Army)"),
  ("hermenn-1918", "yt_ahaxmxG-Qo4", 794, 4.5, 45, SULA, "Shots of the World War, 1917–1918 (U.S. National Archives)"), ("hermenn-1918-2", "yt_ahaxmxG-Qo4", 824, 4, 40, SULA, "Shots of the World War, 1917–1918 (U.S. National Archives)"),
  ("sprenging", "CEP00110", 36, 5, 45, FULL, "Underwater Atomic Bomb Test at Bikini Atoll (1946)"), ("kauphollin", "0803_Vista_Stock_Shots_New_York_Stock_Exchange_13_00_55_00", 1349, 5, 50, FULL, "Vista Stock Shots: New York Stock Exchange"), ("ritvel", "basic_typing_1", 650, 4, 50, FULL, "Basic Typing, Part I (1944)"), ("ritvel-2", "basic_typing_1", 376, 4, 58, FULL, "Basic Typing, Part I (1944)"),
  ("spunavel", "yt_Cc4Z_DUfdv8", 51, 4, 50, SULA, "Cotton Mill, January 1959 (U.S. National Archives)"), ("flug-1909", "WrightBrothersFlight1909", 316, 4.5, 45, (0.05, 0.05, 0.9, 0.9), "Wright Brothers’ Flight (1909)"),
]
def curl(u): return json.loads(subprocess.run(["curl", "-s", "-m", "60", u], capture_output=True, text=True).stdout)
def slod(i):
    f = [x for x in curl(f"https://archive.org/metadata/{i}")["files"] if x["name"].lower().endswith(".mp4")]
    return f"https://archive.org/download/{i}/" + urllib.parse.quote(max(f, key=lambda x: (int(x.get("width") or 0) if int(x.get("width") or 0) <= 1000 else 1, int(x["size"])))["name"])
if __name__ == "__main__":
    os.makedirs(ROT + "myndbrot", exist_ok=True); slodir = {}
    for n, i, fra, lengd, mid, (x, y, b, h), _, *heil in BROT:
        if sys.argv[1:] and n not in sys.argv[1:]: continue
        u = slodir.get(i) or slodir.setdefault(i, slod(i)); v, hh = map(int, subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height", "-of", "csv=p=0", u], capture_output=True, text=True).stdout.strip().split(",")[:2])
        X, Y, B, H = v * x, hh * y, v * b, hh * h; br = min(B, H * 9 / 16); klipp = f"crop={int(br)//2*2}:{int(H)//2*2}:{int(X + min(max(0, B * mid / 100 - br / 2), B - br))}:{int(Y)}"
        vf = f"crop={int(B)//2*2}:{int(H)//2*2}:{int(X)}:{int(Y)},split[a][b];[a]scale=-2:768,crop=432:768,boxblur=14:2,eq=brightness=-0.12[c];[b]scale=432:-2[d];[c][d]overlay=0:(H-h)/2-40" if heil else klipp + ",scale=432:768"
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", str(fra), "-t", str(lengd), "-i", u, "-an", "-filter_complex", f"[0:v]yadif=deint=interlaced,{vf},setsar=1,fps=25,format=yuv420p[v]", "-map", "[v]", "-c:v", "libx264", "-preset", "slow", "-crf", "29", "-profile:v", "main", "-movflags", "+faststart", f"{ROT}myndbrot/{n}.mp4"], check=True)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", "0.2", "-i", f"{ROT}myndbrot/{n}.mp4", "-frames:v", "1", f"{ROT}myndbrot/{n}.webp"], check=True); print(n, os.path.getsize(f"{ROT}myndbrot/{n}.mp4") // 1000, "KB", flush=True)
    json.dump({f"myndbrot/{b[0]}.mp4": [b[6], "https://archive.org/details/" + b[1]] for b in BROT}, open(ROT + "data/skrun-brot.json", "w"), ensure_ascii=False, indent=0)
