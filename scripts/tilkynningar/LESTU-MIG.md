# Kveikja á tilkynningum í appinu

Gert einu sinni, á sama Google-aðgangi og á Firebase-verkefnið.

1. **Lykill:** opnaðu https://console.firebase.google.com/project/ms-gettu-betur/settings/cloudmessaging, farðu í *Web configuration* og ýttu á *Generate key pair* undir *Web Push certificates*. Afritaðu lykilinn sem birtist (hann er opinber).
2. **Skripta:** búðu til nýtt verkefni á https://script.google.com/create. Límdu inn `Code.gs`. Hakaðu við *Show "appsscript.json"* í *Project Settings* og límdu inn `appsscript.json`.
3. Veldu fallið `heimila`, ýttu á *Run* og samþykktu heimildirnar.
4. *Deploy → New deployment → Web app* (Execute as: Me, Who has access: Anyone). Afritaðu slóðina sem endar á `/exec`.
5. Settu lykilinn og slóðina í `vefur/stillingar.js`.

Sendingar fara í gegnum `https://fcm.googleapis.com`. Skilaboð með villu 403 þýða oftast að *Firebase Cloud Messaging API (V1)* sé ekki virkt í verkefninu: https://console.cloud.google.com/apis/library/fcm.googleapis.com?project=ms-gettu-betur

## Sjálfvirkar tilkynningar (29.12.2026)

Uppfærðu skriftuna eins og lýst er hér fyrir neðan (ný `Code.gs`, `heimila`, ný útgáfa af sama deployment). Kveiktu svo undir *Sjálfvirkt* á flipanum Tilkynning.

## Uppfæra skriptuna (tímasettar tilkynningar, 28.12.2026)

1. Opnaðu verkefnið á https://script.google.com/home og límdu nýja `Code.gs` og `appsscript.json` yfir það sem er þar.
2. Veldu fallið `heimila`, ýttu á *Run* og samþykktu nýju heimildirnar: lestur á símum nemenda í gagnagrunninum og kveikjur sem keyra á tilteknum tíma.
3. *Deploy → Manage deployments → blýanturinn → Version: New version → Deploy*. Ekki búa til nýtt deployment, þá breytist slóðin.
