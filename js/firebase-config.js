// Fylltu inn þín eigin Firebase verkefnisgögn hér.
// Þú finnur þau í Firebase Console -> Project settings -> "Your apps" -> SDK setup and configuration.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, initializeAuth, setPersistence, browserLocalPersistence } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBJVzHWeYpvM3-82A9AMusxliBcPXzgfsw",
  authDomain: "ms-gettu-betur.firebaseapp.com",
  projectId: "ms-gettu-betur",
  storageBucket: "ms-gettu-betur.firebasestorage.app",
  messagingSenderId: "724547921344",
  appId: "1:724547921344:web:57e7a7b8da21743be4d425"
};

export const app = initializeApp(firebaseConfig);
// Í símum bíður getAuth() eftir falda Google-glugganum áður en það segir hver er innskráður. Sé innskráning þegar geymd í
// vafranum þarf ekki þann glugga, og þá er honum sleppt (js/auth.js biður um hann sjálft þegar skráð er inn með Google).
const geymd = (() => { try { return !!localStorage.getItem(`firebase:authUser:${firebaseConfig.apiKey}:[DEFAULT]`); } catch { return false; } })();
export const auth = geymd ? initializeAuth(app, { persistence: browserLocalPersistence }) : getAuth(app);
export const db = getFirestore(app);

// Halda innskráningu milli heimsókna/endurloðunar (þar til notandi skráir sig út).
if (!geymd) setPersistence(auth, browserLocalPersistence);
