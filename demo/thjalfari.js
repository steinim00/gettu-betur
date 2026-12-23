// Það sem þjálfarinn vistar af nýja stjórnborðinu. Aldrei kallað nema hann ýti sjálfur á takka.
import { db } from "../js/firebase-config.js";
import { addDoc, collection, deleteField, doc, serverTimestamp, updateDoc } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

// Efni sett á forsíðu nemanda eða tekið af: users/{uid}.fraThjalfara.{slug} = tími. Hafi nemandinn falið það kemur það aftur.
export const uthluta = (uid, slug, inn) => updateDoc(doc(db, "users", uid), { [`fraThjalfara.${slug}`]: inn ? Date.now() : deleteField(), ...(inn ? { [`forsidaFalin.${slug}`]: deleteField() } : {}) });
// Æfing, í sama sniði og gamla stjórnborðið vistar (js/admin.js)
export const vistaAefingu = ({ dags, maettir, spurningar, minnis }) => addDoc(collection(db, "graenadeildinAefingar"), {
  dagsetning: dags, maettir, spurningar: spurningar.map((s) => ({ questionId: s.id, texti: s.texti, svar: s.svar || "", grNr: s.grNr || null, rett: s.rett })),
  minnisblad: minnis, createdAt: serverTimestamp()
});
