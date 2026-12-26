"""Texti úr glærum gerður læsilegur fyrir talgervil: ártöl, dagsetningar, skammstafanir og mælieiningar skrifuð út."""
import re
EIN = ["núll","eitt","tvö","þrjú","fjögur","fimm","sex","sjö","átta","níu","tíu","ellefu","tólf","þrettán","fjórtán","fimmtán","sextán","sautján","átján","nítján"]
TUG = ["","","tuttugu","þrjátíu","fjörutíu","fimmtíu","sextíu","sjötíu","áttatíu","níutíu"]
KK = {1: "einn", 2: "tveir", 3: "þrír", 4: "fjórir"}
RAD = ["","fyrsta","annan","þriðja","fjórða","fimmta","sjötta","sjöunda","áttunda","níunda","tíunda","ellefta","tólfta","þrettánda","fjórtánda","fimmtánda","sextánda","sautjánda","átjánda","nítjánda"]
RADTUG = {20:"tuttugasta",30:"þrítugasta",40:"fertugasta",50:"fimmtugasta",60:"sextugasta",70:"sjötugasta",80:"áttugasta",90:"nítugasta"}
RADTUG_FYRRI = {20:"tuttugasta og",30:"þrítugasta og"}

def tala(n, kk=False):
    def smatt(m): return KK[m] if kk and m in KK else EIN[m]
    if n < 20: return smatt(n)
    if n < 100: return TUG[n//10] + (" og " + smatt(n % 10) if n % 10 else "")
    def tengja(haus, r): return haus if not r else haus + (" og " if r < 20 or (r < 100 and r % 10 == 0) or (r % 100 == 0 and r < 1000) else " ") + tala(r, kk)
    if n < 1000: return tengja("hundrað" if n < 200 else EIN[n//100] + " hundruð", n % 100)
    if n < 10**6: return tengja("eitt þúsund" if n < 2000 else tala(n//1000) + " þúsund", n % 1000)
    if n < 10**9: m = n//10**6; return tengja("ein milljón" if m == 1 else re.sub("eitt$", "ein", re.sub("tvö$", "tvær", re.sub("þrjú$", "þrjár", re.sub("fjögur$", "fjórar", tala(m))))) + " milljónir", n % 10**6)
    return " ".join(EIN[int(c)] for c in str(n))

def konungur(nafn, n):
    """Elísabet önnur, Hinrik áttundi"""
    if re.match("(Elísabet|Margrét|Katrín|María|Anna|Kristína|Viktoría)", nafn): return "önnur" if n == 2 else RAD[n]
    return "annar" if n == 2 else RAD[n][:-1] + "i"

def artal(n):
    if 1100 <= n < 2000:
        r = n % 100; h = tala(n//100) + " hundruð"
        return h if not r else h + (" og " if r < 20 or r % 10 == 0 else " ") + tala(r)
    return tala(n)

def radtala(n, u=False):
    if n < 20: t = RAD[n]
    elif n < 100: t = RADTUG[n] if n % 10 == 0 else RADTUG.get(n//10*10)+" og "+RAD[n % 10]
    else: return tala(n)
    if u: t = "annarri" if t == "annan" else re.sub("(ast)?a$", lambda m: "ustu" if m[1] else "u", t)
    return t

MAN = "janúar|febrúar|mars|apríl|maí|júní|júlí|ágúst|september|október|nóvember|desember"
ROM = {"I":1,"II":2,"III":3,"IV":4,"V":5,"VI":6,"VII":7,"VIII":8,"IX":9,"X":10,"XI":11,"XII":12,"XIII":13,"XIV":14,"XV":15,"XVI":16,"XVII":17,"XVIII":18}
STYTT = [(r"\bf\.\s*Kr\.?", "fyrir Krist"), (r"\be\.\s*Kr\.?", "eftir Krist"), (r"\bt\.\s?d\.", "til dæmis"), (r"\bm\.\s?a\.", "meðal annars"), (r"\bþ\.\s?e\.\s?a\.\s?s\.", "það er að segja"), (r"\bþ\.\s?e\.", "það er"), (r"\bs\.\s?s\.", "svo sem"), (r"\bo\.\s?s\.\s?frv\.", "og svo framvegis"), (r"\bo\.\s?fl\.", "og fleira"), (r"\ba\.\s?m\.\s?k\.", "að minnsta kosti"), (r"\bu\.\s?þ\.\s?b\.", "um það bil"), (r"\bþ\.\s?á\.\s?m\.", "þar á meðal"), (r"\bm\.\s?y\.\s?s\.", "metra yfir sjávarmáli"),
         (r"\bskv\.", "samkvæmt"), (r"\bsbr\.", "samanber"), (r"\bca\.?(?=\s)", "um það bil"), (r"\bath\.", "athugið"), (r"\bfrh\.?", ""), (r"\bnr\.", "númer"), (r"\bbls\.", "blaðsíða"), (r"\bfrb\.", "framborið"), (r"\bfrmb\.", "framborið"), (r"\bSt\.", "Sankti"), (r"\bkr\.", "krónur"), (r"\bmín\.", "mínútur"), (r"\bklst\.", "klukkustundir"), (r"\be\.(?=\s)", "eftir"), (r"\bf\.(?=\s*\d)", "fæddur"), (r"\bd\.(?=\s*\d)", "dáinn")]
EINING = {"km²":"ferkílómetrar","km2":"ferkílómetrar","km":"kílómetrar","m²":"fermetrar","m":"metrar","cm":"sentimetrar","mm":"millimetrar","kg":"kíló","g":"grömm","%":"prósent","°C":"gráður","°":"gráður","ha":"hektarar"}

# Slangur og erlend orð skrifuð eins og á að bera þau fram
SLANGUR = {"no cap": "nó kapp", "plot twist": "plott tvist", "main character": "mein karakter", "lowkey": "lókí", "delulu": "delúlú", "slay": "slei", "aura": "ára", "pov": "pí ó ví", "goat": "gót", "red flag": "redd flagg", "fun fact": "fönn fakt", "viral": "væral", "ever": "ever", "roast": "róst", "beef": "bíf", "glow up": "gló öpp", "side quest": "sæd kvest", "basically": "beisiklí", "comeback": "kombakk", "speedrun": "spídrönn", "flex": "fleks", "all in": "oll inn", "ick": "ikk", "wifi": "væfæ", "big brain": "bigg brein", "petty": "pettí",
           "Churchill": "Tsjörtsjill", "Marlborough": "Marlboró", "Gallipoli": "Gallípólí", "Roosevelt": "Rósevelt", "Chiang Kai-shek": "Tsjang Kæ sjekk", "Chiang": "Tsjang", "Nixon": "Nixon", "George Orwell": "Dsjordsj Orvell", "Sevilla": "Sevía", "Marco Polo": "Markó Póló", "Pinta": "Pinta", "chili": "tsjillí", "Mainz": "Mæns", "Solzhenítsyn": "Solsenítsin", "Dsjúgasjvílí": "Dsjúgasvílí", "Stalíngrad": "Stalíngrad"}
def framburdur(t):
    for a, b in SLANGUR.items(): t = re.sub(r"(?<!\w)" + re.escape(a) + r"(?!\w)", b, t, flags=re.I)
    t = re.sub(r"[„“”\"«»*]", "", t).replace("&", " og ").replace("…", ".")
    t = re.sub(r"\(\s*(sjá|frb|mynd)[^)]*\)", "", t, flags=re.I)
    t = re.sub(r"(?:(?<=\s)|^)\d\)\s*", "", t); t = re.sub(r"(\d)\s*[-–]\s*(?=\))", r"\1", t)
    for a, b in STYTT: t = re.sub(a, b, t)
    t = re.sub(r"\b(\d{1,3})\.(\d{3})(?:\.(\d{3}))?\b", lambda m: m[1]+m[2]+(m[3] or ""), t)
    t = re.sub(r"(\d)\s*[-–]\s*(?=\d)", r"\1 til ", t)
    t = re.sub(r"\b(\d{1,2})\.\s*(?=(%s)\b)" % MAN, lambda m: radtala(int(m[1]))+" ", t, flags=re.I)
    t = re.sub(r"\b(\d{1,2})\.?\s*(?:og|til)\s*(\d{1,2})\.\s*(?=(?:öld|aldar)\b)", lambda m: f"{radtala(int(m[1]),True)} og {radtala(int(m[2]),True)} ", t)
    t = re.sub(r"\b(\d{1,2})\.\s*(?=(öld|aldar|aldir)\b)", lambda m: radtala(int(m[1]), True)+" ", t)
    t = re.sub(r"\b(\d{1,2})\.\s+(?=[a-záðéíóúýþæö])", lambda m: radtala(int(m[1]))+" ", t)
    t = re.sub(r"\b([A-ZÁÉÍÓÚÝÞÆÖ][a-záðéíóúýþæö]+) (X?(?:IX|IV|V?I{1,3}|V|X))\b", lambda m: m[1]+" "+konungur(m[1], ROM[m[2]]) if m[2] in ROM else m[0], t)
    def ein(m):
        a, b, e = m[1], m[2], m[3]; kk = e not in ("kg","g","%"); s = tala(int(a), kk) + (" komma " + " ".join(KK.get(int(c), EIN[int(c)]) for c in b[1:]) if b else ""); return s + " " + EINING[e]
    t = re.sub(r"\b(\d{1,9})(,\d+)?\s*(km²|km2|km|m²|cm|mm|kg|ha|m|g|%|°C|°)(?![\wáðéíóúýþæö])", ein, t)
    t = re.sub(r"\b(\d{1,9}),(\d+)\b", lambda m: tala(int(m[1]), True)+" komma "+" ".join(KK.get(int(c), EIN[int(c)]) for c in m[2]), t)
    t = re.sub(r"\b(1[1-9]\d\d)\b", lambda m: artal(int(m[1])), t)
    t = re.sub(r"(?<![\w])\d{1,12}(?![\w])", lambda m: tala(int(m[0])), t)
    t = t.replace("(", ", ").replace(")", ", ").replace(" – ", ", ").replace(" - ", ", ").replace("/", " ")
    t = re.sub(r"\s*,(\s*[,.])+", lambda m: "." if "." in m[0] else ",", t); return re.sub(r"\s+([,.])", r"\1", re.sub(r"\s+", " ", t)).strip(" ,")
# ---------- Enska: raddirnar lesa 1453 sem „one thousand four hundred and fifty-three“ og 1945 sem „nineteen hundred and forty-five“, svo ártöl og stórar tölur eru skrifuð út ----------
ONE = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(); TEN = ". . twenty thirty forty fifty sixty seventy eighty ninety".split()
def number(n):
    if n < 20: return ONE[n]
    if n < 100: return TEN[n//10] + ("-" + ONE[n % 10] if n % 10 else "")
    if n < 1000: return ONE[n//100] + " hundred" + (" and " + number(n % 100) if n % 100 else "")
    h, r = (n//10**6, n % 10**6) if n >= 10**6 else (n//1000, n % 1000)
    return number(h) + (" million" if n >= 10**6 else " thousand") + ((" and " if r < 100 else " ") + number(r) if r else "")
def year(n):
    a, b = divmod(n, 100)
    if n < 100 or n % 1000 == 0 or 2000 <= n < 2010: return number(n)
    return number(a) + (" hundred" if not b else (" oh " if n > 1000 else " hundred and ") + ONE[b] if b < 10 else " " + number(b))
def enska(t):
    t = re.sub(r"\b\d{1,3}(?:,\d{3})+\b", lambda m: number(int(m[0].replace(",", ""))), t)
    t = re.sub(r"\b(\d{3})(?= (?:BC|AD)\b)|(?<=\baround )(\d{3})(?=,)", lambda m: year(int(m[1] or m[2])), t)
    return re.sub(r"(?<![\d.,])[12]\d{3}(?![\d]|[.,]\d)", lambda m: year(int(m[0])), t)

if __name__ == "__main__":
    for a, b in [("In 1900 he", "In nineteen hundred he"), ("1905.", "nineteen oh five."), ("December 14th, 1911,", "December 14th, nineteen eleven,"), ("in 1453, and", "in fourteen fifty-three, and"), ("In 1800", "In eighteen hundred"), ("in 2001.", "in two thousand and one."), ("in 2006", "in two thousand and six"), ("in 2015", "in twenty fifteen"), ("the year 2640.", "the year twenty-six forty."), ("490 BC", "four ninety BC"), ("2,200 people", "two thousand two hundred people"), ("hold 1,178.", "hold one thousand one hundred and seventy-eight."), ("170 men", "170 men")]:
        assert enska(a) == b, (a, enska(a))

    for a, b in [("Hann fæddist 17. júní 1811.", "Hann fæddist sautjánda júní átján hundruð og ellefu."), ("Árið 1945", "Árið nítján hundruð fjörutíu og fimm"), ("á 20. öld", "á tuttugustu öld"), ("í lok 18. aldar", "í lok átjándu aldar"), ("Hinrik VIII var", "Hinrik áttundi var"), ("Eiður (1978- ) var", "Eiður, nítján hundruð sjötíu og átta, var"), ("Hann dó 44 f. Kr.", "Hann dó fjörutíu og fjögur fyrir Krist"), ("3.776 m hátt", "þrjú þúsund sjö hundruð sjötíu og sex metrar hátt"), ("er 17,2 km", "er sautján komma tveir kílómetrar"), ("árið 2010", "árið tvö þúsund og tíu"), ("1914-1918", "nítján hundruð og fjórtán til nítján hundruð og átján")]:
        assert framburdur(a) == b, (a, framburdur(a))
    print("í lagi")
