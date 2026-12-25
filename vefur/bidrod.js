// Biðröð fyrir skrif á eitt skjal: margar litlar breytingar verða að einu skrifi. Seinna gildið vinnur, talningar leggjast saman og listar lengjast.
export const plus = (n) => ({ plus: n });
export function baetaVid(rod, b) {
  for (const [k, x] of Object.entries(b)) {
    const f = rod.get(k);
    rod.set(k, x?.plus !== undefined && f?.plus !== undefined ? plus(f.plus + x.plus) : x?.baeta && f?.baeta ? { baeta: [...f.baeta, ...x.baeta] } : x);
  }
}
