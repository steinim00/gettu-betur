// Svör nemendanna geymd í vafra þjálfarans (IndexedDB), svo stjórnborðið sæki aðeins ný svör en ekki öll svör allra í hvert sinn.
import { db } from "./firebase-config.js";
import { idb } from "./spurningaGeymsla.js";
import { samstillaSvor } from "./svorasamstilling.js";
import { collection, getDocs, getCountFromServer, query, where, Timestamp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const rada = (s) => s.docs.map((d) => [d.id, d.data().svar, d.data().answeredAt?.toMillis?.() || 0]);
// Skilar [[spurningaID, svar, ms]]
export async function svorNemanda(uid, teljari = 0) {
  const lykill = `svor-${uid}`, safn = collection(db, "users", uid, "attempts");
  const g = await samstillaSvor(await idb("readonly", (s) => s.get(lykill)), teljari, {
    ny: async (fra) => rada(await getDocs(query(safn, where("answeredAt", ">", Timestamp.fromMillis(fra))))),
    telja: async () => (await getCountFromServer(safn)).data().count,
    allt: async () => rada(await getDocs(safn))
  });
  await idb("readwrite", (s) => s.put(g, lykill));
  return g.l;
}
