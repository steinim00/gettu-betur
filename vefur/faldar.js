// Spurningar um skipið Fram (Amundsen og Nansen) eru faldar í bili, því svar við þeim fæst aldrei metið rétt. Þeim er ekki eytt.
// Til að sýna þær aftur: laga rétta svarið í stjórnborðinu og setja FELA_FRAM = false.
const FELA_FRAM = true;
export const erFalin = (texti) => FELA_FRAM && /skip/i.test(texti || "") && /Amundsen|Nansen|(^|[^\p{L}])Fram(?!\p{L})/u.test(texti);
