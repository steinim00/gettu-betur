// Teikningar spilanna. Hver sena: bak (inni í rammanum) og ut (hluturinn sem stekkur út úr rammanum þegar spilið er valið).
const B = "#1d1a16", G = "#ffcb1f", V = "#fff";
// Rasti eins og í gömlu prenti: punktar sem minnka eftir því sem fjær dregur
export const rasti = (x0, y0, b, h, lit, upp = false, st = 9) => { let s = ""; for (let r = 0, y = 0; y < h; y += st * 0.86, r++) for (let x = r % 2 ? st / 2 : 0; x <= b; x += st) { const t = upp ? 1 - y / h : y / h, k = t * st * 0.52; if (k > 0.5) s += `<circle cx="${(x0 + x).toFixed(1)}" cy="${(y0 + y).toFixed(1)}" r="${k.toFixed(1)}"/>`; } return `<g fill="${lit}">${s}</g>`; };
export const geislar = (cx, cy, r, n, lit) => { let s = ""; for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, b = a + 3.1416 / n; s += `M${cx} ${cy}L${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}L${(cx + r * Math.cos(b)).toFixed(1)} ${(cy + r * Math.sin(b)).toFixed(1)}z`; } return `<path d="${s}" fill="${lit}"/>`; };
const alda = (y, h, lit, fasi = 0) => { let d = `M-60 ${y + 60}V${y}`; for (let x = -60; x < 280; x += 40) d += `q10 ${-h} 20 0t20 0`; return `<path d="${d}V${y + 60}z" fill="${lit}" class="alda" style="animation-delay:${fasi}s"/>`; };

export const LIST = {
  hradi: {
    bak: `<g class="sol">${geislar(100, 108, 240, 16, "#3a3222")}</g>${rasti(8, 140, 184, 76, "#4d4022")}`,
    ut: `<g class="elding"><path d="M122-2 40 116h50L66 212 168 82h-56z" fill="${V}" stroke="${V}" stroke-width="13" stroke-linejoin="round"/><path d="M122-2 40 116h50L66 212 168 82h-56z" fill="${G}"/><path d="M122-2 40 116h22L122-2z" fill="#ffe58a"/><path d="M168 82 66 212l16-66z" fill="#e79a00"/></g>`
  },
  eld: {
    bak: `${geislar(100, 92, 240, 14, "#0a6b43")}${rasti(8, 150, 184, 70, "#075233")}<path d="M-10 214 40 168 84 214z" fill="#064a2e"/><path d="M130 214 172 160 220 214z" fill="#064a2e"/>`,
    ut: `<g class="reykur"><circle cx="78" cy="24" r="21" fill="${V}"/><circle cx="104" cy="8" r="27" fill="${V}"/><circle cx="131" cy="25" r="19" fill="${V}"/><circle cx="106" cy="30" r="20" fill="${V}"/><path d="M88 4a20 20 0 0 1 22-14" fill="none" stroke="#d9e6dd" stroke-width="5" stroke-linecap="round"/></g>
      <g class="gos"><path d="M84 92C80 66 70 58 62 52 78 52 86 58 91 66 90 50 92 42 99 32 106 42 109 52 107 66 114 56 124 52 138 53 126 60 119 70 116 92z" fill="#f04a23"/><path d="M91 92C90 76 88 72 84 66 92 68 95 72 98 78 98 68 99 62 101 56 104 64 105 72 104 79 108 73 112 70 118 68 112 76 110 82 109 92z" fill="${G}"/></g>
      <g class="glod" fill="${G}"><circle cx="100" cy="70" r="5"/><circle cx="100" cy="70" r="4"/><circle cx="100" cy="70" r="6"/><circle cx="100" cy="70" r="3.5"/></g>
      <path d="M74 88Q100 98 126 88L186 214H14z" fill="${B}"/><path d="M74 88Q100 98 126 88L137 111 127 124 118 110 107 134 97 112 86 128 77 110 64 109z" fill="${V}"/>
      <path d="M92 93Q100 95 109 93C108 118 120 124 114 146 110 162 122 172 118 192 116 204 122 208 122 214H100C104 200 96 190 100 174 103 160 92 152 95 132 97 118 91 108 92 93z" fill="#f04a23"/><path d="M98 95h6C102 120 111 130 107 146 103 160 113 172 110 190l-2 24h-3C107 198 101 190 104 174 107 160 97 150 100 132 102 118 98 108 98 95z" fill="${G}"/>
      <path d="M126 88 186 214H140C146 178 132 128 116 91z" fill="#000" opacity=".35"/>`
  },
  nor: {
    bak: `<path class="ljos" d="M-10 80C30 30 60 96 100 58S170 20 214 60V8H-10z" fill="#19b37a"/><path class="ljos b" d="M-10 62C40 20 70 76 110 40S180 10 214 34V0H-10z" fill="#7be0a8"/><g class="stjornur" fill="${V}"><circle cx="28" cy="92" r="2.5"/><circle cx="52" cy="110" r="2"/><circle cx="160" cy="84" r="2.5"/><circle cx="178" cy="112" r="2"/><circle cx="30" cy="136" r="2"/></g>${rasti(8, 160, 184, 60, "#143aa5")}<path d="M-6 214V186h20v-14h16v20h18v22zM206 214V180h-18v-16h-14v26h-20v24z" fill="#102f8a"/>`,
    ut: `<path d="M98 4h4v10h8v4h-8v12h-4V18h-8v-4h8z" fill="${G}"/><path d="M92 40Q100 22 108 40z" fill="${G}"/><path d="M66 92C62 62 80 42 100 38 120 42 138 62 134 92z" fill="#19b37a"/><path d="M108 40C124 48 136 66 134 92H116C118 72 114 52 108 40z" fill="#0c7d55"/><path d="M84 88C82 66 90 50 98 42 88 48 74 64 75 88z" fill="#7be0a8"/>
      <path d="M64 92h72v28H64z" fill="${V}"/><g fill="#2350d8"><path d="M72 98h8v18h-8zM88 98h8v18h-8zM104 98h8v18h-8zM120 98h8v18h-8z"/></g>
      <path d="M34 112Q43 92 52 112zM148 112Q157 92 166 112z" fill="#19b37a"/><path d="M41 90h4v10h-4zM155 90h4v10h-4z" fill="${G}"/><path d="M34 112h18v20H34zM148 112h18v20h-18z" fill="${V}"/>
      <path d="M56 142 100 118 144 142z" fill="${V}"/><path d="M70 139 100 123 130 139z" fill="${G}"/><path d="M26 130h148v14H26z" fill="${V}"/><path d="M30 144h140v56H30z" fill="#dfe8ff"/><g fill="${V}"><path d="M58 144h9v56h-9zM75 144h9v56h-9zM92 144h9v56h-9zM116 144h9v56h-9zM133 144h9v56h-9z"/></g><g fill="${B}"><path d="M101 200v-34q7-9 15 0v34z"/></g><g class="gluggar" fill="${G}"><path d="M36 154h12v14H36zM36 176h12v14H36zM152 154h12v14h-12zM152 176h12v14h-12z"/></g>
      <path d="M22 200h156v7H22z" fill="${V}"/><path d="M14 207h172v8H14z" fill="${G}"/>`
  },
  ski: {
    bak: `<g class="sol">${geislar(100, 108, 230, 16, "#ab2019")}</g><circle cx="100" cy="112" r="62" fill="${G}"/>${rasti(8, 150, 184, 40, "#8c1712")}`,
    ut: `<g class="skip"><path d="M97 6h6v168h-6z" fill="${B}"/><path d="M53 44h5v126h-5zM144 50h5v120h-5z" fill="${B}"/><path class="fani" d="M103 6c12-6 18 6 34 0v18c-16 6-22-6-34 0z" fill="#2350d8"/><path d="M58 44c-8-4-12 4-22 0v11c10 4 14-4 22 0z" fill="#2350d8"/>
      <path d="M72 38h56q12 22 4 46H68q10-24 4-46z" fill="${V}"/><path d="M68 90h64q14 28 5 56H64q12-28 4-56z" fill="${V}"/><path d="M116 38h12q12 22 4 46h-14q8-24-2-46zM118 90h14q14 28 5 56h-16q10-28-3-56z" fill="#d8d2c4"/><path d="M34 66h38q9 18 3 38H31q8-20 3-38zM28 110h42q10 18 4 38H25q8-20 3-38z" fill="${V}"/><path d="M136 70h28q10 18 4 36h-34q8-18 2-36zM136 112h32q11 18 5 36h-38q8-18 1-36z" fill="${V}"/><path d="M82 50h36v5H80zM79 104h44v6H80z" fill="#c62b24"/>
      <path d="M8 146l28 8v14h104v-12l46-14c-3 32-14 56-32 72H44C24 200 12 178 8 146z" fill="${B}"/><path d="M36 172h110l30-9-4 12-26 8H40z" fill="${G}"/><g fill="${G}"><circle cx="58" cy="194" r="4.5"/><circle cx="80" cy="194" r="4.5"/><circle cx="102" cy="194" r="4.5"/><circle cx="124" cy="194" r="4.5"/><circle cx="146" cy="194" r="4.5"/></g></g>`,
    fram: `${alda(196, 9, "#2350d8")}${alda(208, 8, "#1a3da8", -0.9)}`
  },
  bry: {
    bak: `<circle cx="146" cy="62" r="34" fill="${G}"/><circle cx="133" cy="54" r="29" fill="#7a2f9e"/><g class="stjornur" fill="${V}"><circle cx="34" cy="40" r="2.5"/><circle cx="58" cy="66" r="2"/><circle cx="110" cy="34" r="2"/><circle cx="28" cy="88" r="2"/></g>${rasti(8, 100, 184, 76, "#5f217d")}<path d="M-4 176v-34h14v-18h16v26h14v-36h14v44h12v18zM204 176v-40h-16v-20h-12v32h-14v-22h-14v50z" fill="#4a1763"/>`,
    ut: `<path d="M-14 158Q16 142 46 52 100 214 154 52 184 142 214 158" fill="none" stroke="${V}" stroke-width="5"/><g stroke="${V}" stroke-width="2.4"><path d="M10 141v22M22 122v41M34 92v71M58 86v77M70 113v50M82 129v34M94 135v28M106 135v28M118 129v34M130 113v50M142 86v77M166 92v71M178 122v41M190 141v22"/></g>
      <g id="turn"><path d="M34 44h24v170H34zM142 44h24v170h-24z" fill="${V}"/><path d="M50 44h8v170h-8zM158 44h8v170h-8z" fill="#d9c4e6"/><path d="M30 38h32v9H30zM138 38h32v9h-32z" fill="${G}"/><path d="M40 60h8v26h-8zM148 60h8v26h-8zM40 100h8v30h-8zM148 100h8v30h-8z" fill="${B}"/><path d="M44 16h4v22h-4zM152 16h4v22h-4z" fill="${B}"/><path class="fani" d="M48 16c8-4 12 4 22 0v12c-10 4-14-4-22 0zM156 16c8-4 12 4 22 0v12c-10 4-14-4-22 0z" fill="#f04a23"/></g>
      <path d="M-14 162h228v11H-14z" fill="${B}"/><g class="umferd"><path d="M0 152h24q4 0 4 5v5H-4v-5q0-5 4-5z" fill="#f04a23"/><path d="M-60 148h34v14h-34z" fill="${G}"/><path d="M-120 153h22q4 0 4 5v4h-30v-4q0-5 4-5z" fill="#19b37a"/></g>`,
    fram: `${alda(200, 6, "#2350d8")}${alda(209, 5, "#1a3da8", -1.2)}`
  },
  bil: {
    bak: `<g class="sol">${geislar(100, 128, 240, 18, "#cf2f6c")}</g><circle cx="100" cy="128" r="60" fill="${G}"/><path d="M8 128h184v4H8zM8 142h184v6H8zM8 158h184v9H8z" fill="#e5407f"/>${rasti(8, 60, 184, 60, "#b8245c", true)}<path d="M8 176h184v44H8z" fill="${B}"/><path class="lina" d="M-80 204h400" stroke="${G}" stroke-width="5" stroke-dasharray="26 18"/>`,
    ut: `<g class="bill"><path d="M34 128C44 92 62 82 92 82h22c22 0 36 14 48 42z" fill="${V}"/><path d="M50 124C56 102 66 94 88 93v31zM96 93h16c16 0 26 10 34 31H96z" fill="#8fd4ff"/><path d="M58 124l20-29h8l-20 29zM112 124l-10-31h8l12 31z" fill="${V}"/><path d="M-8 158C-8 134 6 126 34 124H160C196 126 210 138 210 160V174H-8z" fill="#2350d8"/><path d="M-8 158h218v7H-8z" fill="${V}"/><path d="M-12 168H214v10H-12z" fill="#cfd3dc"/><path d="M92 126v36" stroke="#173a9e" stroke-width="3"/><path d="M98 138h14" stroke="${V}" stroke-width="4" stroke-linecap="round"/><circle cx="200" cy="146" r="9" fill="${G}"/><circle cx="200" cy="146" r="9" fill="none" stroke="${V}" stroke-width="3"/><path d="M-8 140h9v11h-9z" fill="#f04a23"/>
      ${[38, 162].map((x) => `<g class="hjol" style="transform-origin:${x}px 180px"><circle cx="${x}" cy="180" r="23" fill="${B}"/><circle cx="${x}" cy="180" r="13" fill="${V}"/><path d="M${x} 168v24M${x - 12} 180h24M${x - 8} 172l16 16M${x + 8} 172l-16 16" stroke="${B}" stroke-width="2.5"/><circle cx="${x}" cy="180" r="5" fill="#f04a23"/></g>`).join("")}</g><g class="gustur" stroke="${V}" stroke-width="5" stroke-linecap="round"><path d="M-22 120h-24M-20 140h-36M-22 160h-20"/></g>`
  }
};
export const ros = (x, y, r, lit) => { let s = ""; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, p = (k, w) => `${(x + r * (k * Math.cos(a) - w * Math.sin(a))).toFixed(1)} ${(y + r * (k * Math.sin(a) + w * Math.cos(a))).toFixed(1)}`; s += `M${p(0.08, 0)}L${p(0.56, -0.23)}L${p(1, 0)}L${p(0.56, 0.23)}z`; } return `<path d="${s}" fill="${lit}"/>`; };
