// Hreyfingarnar á sviðinu (nemendasíðan): tjaldið, bjölluhljómurinn og konfettíið. Ekkert Firebase hér.
// Allt víkur fyrir stillingunni "minni hreyfing" í tækinu.
const roleg = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const bida = (ms) => new Promise((r) => setTimeout(r, ms));

const tjaldmynd = new Image();
tjaldmynd.src = "myndir/utlit/tjald.webp";

function strigi(foreldri, flokkur) {
  const c = document.createElement("canvas");
  c.className = flokkur;
  c.setAttribute("aria-hidden", "true");
  foreldri.appendChild(c);
  c.width = c.clientWidth;
  c.height = c.clientHeight;
  return c;
}

const mykt = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const klippa = (x) => Math.min(1, Math.max(0, x));

// Teiknar tjaldið í láréttum sneiðum. Neðri hluti dúksins er alltaf aðeins á eftir þeim efri, svo faldurinn sveiflast,
// og fellingarnar þjappast saman við kantana þegar dregið er frá.
const TOF = 0.22;
function teiknaTjald(c, hlutfall, timi) {
  const g = c.getContext("2d");
  const { width: W, height: H } = c;
  g.clearRect(0, 0, W, H);
  const SNEIDAR = Math.min(360, Math.ceil(H / 3));
  const sh = H / SNEIDAR;
  const mh = tjaldmynd.naturalHeight / SNEIDAR;
  const hb = tjaldmynd.naturalWidth / 2;
  for (let i = 0; i < SNEIDAR; i++) {
    const y = i / SNEIDAR;
    const p = hlutfall(y);
    if (p <= 0) continue;
    const sveifla = Math.sin(timi / 170 + y * 5) * 14 * y * Math.sin(Math.PI * klippa(p));
    const b = p * (W / 2 + 2) + sveifla;
    if (b <= 0) continue;
    g.drawImage(tjaldmynd, 0, i * mh, hb, mh, 0, i * sh, b, sh + 1);
    g.drawImage(tjaldmynd, hb, i * mh, hb, mh, W - b, i * sh, b, sh + 1);
    // Skuggi innst á faldinum svo dúkurinn fái þykkt
    g.fillStyle = "rgba(20,2,5,0.45)";
    g.fillRect(b - 10, i * sh, 10, sh + 1);
    g.fillRect(W - b, i * sh, 10, sh + 1);
  }
}
function hreyfaTjald(c, lengd, opna) {
  return new Promise((buid) => {
    const upphaf = performance.now();
    const rammi = (nu) => {
      const t = klippa((nu - upphaf) / lengd);
      teiknaTjald(
        c,
        (y) => {
          const x = mykt(klippa(t * (1 + TOF) - y * TOF));
          return opna ? 1 - x : x;
        },
        nu
      );
      if (t < 1) requestAnimationFrame(rammi);
      else buid();
    };
    requestAnimationFrame(rammi);
  });
}
const tjaldTilbuid = () => tjaldmynd.complete && tjaldmynd.naturalWidth > 0;

// Fyrsta heimsókn á Heim í hverri lotu: tjaldið er dregið frá og ljósin kvikna.
export async function opnunarsyning(svid) {
  try {
    if (sessionStorage.getItem("gb_tjald")) return;
    sessionStorage.setItem("gb_tjald", "1");
  } catch (villa) {
    return;
  }
  if (roleg()) return;
  await Promise.race([tjaldmynd.decode().catch(() => {}), bida(700)]);
  if (!tjaldTilbuid() || !svid.clientWidth) return;
  const c = strigi(svid, "svid-tjald");
  teiknaTjald(c, () => 1, 0);
  svid.classList.add("ljos-kvikna");
  await bida(280);
  await hreyfaTjald(c, 1900, true);
  c.remove();
  svid.classList.remove("ljos-kvikna");
}

function hringja() {
  try {
    const hljod = new (window.AudioContext || window.webkitAudioContext)();
    // Yfirtónar bjöllu: [tíðni, styrkur, lengd í sek.]
    [[2093, 0.1, 1.4], [4210, 0.05, 0.9], [6480, 0.025, 0.5]].forEach(([tidni, styrkur, lengd]) => {
      const tonn = hljod.createOscillator();
      const magn = hljod.createGain();
      tonn.frequency.value = tidni;
      magn.gain.setValueAtTime(styrkur, hljod.currentTime);
      magn.gain.exponentialRampToValueAtTime(0.0001, hljod.currentTime + lengd);
      tonn.connect(magn).connect(hljod.destination);
      tonn.start();
      tonn.stop(hljod.currentTime + lengd);
    });
    setTimeout(() => hljod.close(), 1600);
  } catch (villa) {
    console.warn("Bjölluhljóð", villa);
  }
}

// Slegið á bjölluna: takkinn fer niður, bjallan hringir, tjaldið fellur fyrir skjáinn, skipt er um síðu á bak við það
// og svo er dregið frá spurningunni. skipta() má skila loforði.
let bjallaIGangi = false;
export async function slaBjollu(svid, skipta) {
  if (bjallaIGangi) return;
  bjallaIGangi = true;
  try {
    hringja();
    svid.classList.add("slegin");
    if (roleg() || !tjaldTilbuid()) {
      await bida(200);
      await skipta();
      return;
    }
    await bida(260);
    const c = strigi(document.body, "tjald-yfir");
    try {
      await hreyfaTjald(c, 620, false);
      // Hægt net má ekki halda tjaldinu fyrir - spurningin birtist þá með venjulegri hleðslu.
      await Promise.race([Promise.resolve(skipta()).catch((villa) => console.error(villa)), bida(1500)]);
      window.scrollTo({ top: 0, behavior: "instant" });
      await bida(120);
      await hreyfaTjald(c, 1000, true);
    } finally {
      c.remove();
    }
  } finally {
    svid.classList.remove("slegin");
    bjallaIGangi = false;
  }
}

// Rétt svar: gullið ljós yfir sviðið. Fimm rétt í röð (og hver fimm þar á eftir): konfettí.
let rettIRod = 0;
export function fagna(rett, nidurstada) {
  rettIRod = rett ? rettIRod + 1 : 0;
  if (!rett) return;
  const afangi = rettIRod % 5 === 0;
  if (afangi) nidurstada.textContent = `${rettIRod} rétt í röð!`;
  if (roleg()) return;
  const ljos = document.createElement("div");
  ljos.className = "gullljos";
  document.body.appendChild(ljos);
  ljos.addEventListener("animationend", () => ljos.remove());
  if (afangi) konfetti(nidurstada.getBoundingClientRect());
}

function konfetti(r) {
  const c = strigi(document.body, "konfetti");
  const g = c.getContext("2d");
  const litir = ["#f6b93b", "#ffe2a0", "#ffffff", "#d3293f", "#8e1b2c"];
  // Skotið úr báðum endum svarsins, eins og úr tveimur sviðsbyssum
  const bitar = Array.from({ length: 150 }, (_, i) => {
    const vinstri = i % 2 === 0;
    const horn = (vinstri ? -65 : -115) * (Math.PI / 180) + (Math.random() - 0.5) * 0.75;
    const hradi = 620 + Math.random() * 720;
    return {
      x: vinstri ? r.left : r.right,
      y: r.top + r.height / 2,
      vx: Math.cos(horn) * hradi,
      vy: Math.sin(horn) * hradi,
      b: 7 + Math.random() * 8,
      h: 10 + Math.random() * 10,
      a: Math.random() * 6.3,
      va: (Math.random() - 0.5) * 12,
      f: Math.random() * 6.3,
      vf: 5 + Math.random() * 9,
      litur: litir[i % litir.length]
    };
  });
  const upphaf = performance.now();
  let sidast = upphaf;
  const rammi = (nu) => {
    const dt = Math.min(0.033, (nu - sidast) / 1000);
    sidast = nu;
    g.clearRect(0, 0, c.width, c.height);
    const aldur = (nu - upphaf) / 1000;
    g.globalAlpha = klippa((3 - aldur) / 0.6);
    for (const p of bitar) {
      p.vx *= 1 - 1.5 * dt;
      p.vy = p.vy * (1 - 1.5 * dt) + 950 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.a += p.va * dt;
      p.f += p.vf * dt;
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.a);
      g.scale(1, Math.cos(p.f)); // blaðið snýst í loftinu
      g.fillStyle = p.litur;
      g.fillRect(-p.b / 2, -p.h / 2, p.b, p.h);
      g.restore();
    }
    if (aldur < 3) requestAnimationFrame(rammi);
    else c.remove();
  };
  requestAnimationFrame(rammi);
}
