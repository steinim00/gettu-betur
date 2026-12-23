# Kveikja á tilkynningum í appinu

Gert einu sinni, á sama Google-aðgangi og á Firebase-verkefnið.

1. **Lykill:** opnaðu https://console.firebase.google.com/project/ms-gettu-betur/settings/cloudmessaging, farðu í *Web configuration* og ýttu á *Generate key pair* undir *Web Push certificates*. Afritaðu lykilinn sem birtist (hann er opinber).
2. **Skripta:** búðu til nýtt verkefni á https://script.google.com/create. Límdu inn `Code.gs`. Hakaðu við *Show "appsscript.json"* í *Project Settings* og límdu inn `appsscript.json`.
3. Veldu fallið `heimila`, ýttu á *Run* og samþykktu heimildirnar.
4. *Deploy → New deployment → Web app* (Execute as: Me, Who has access: Anyone). Afritaðu slóðina sem endar á `/exec`.
5. Settu lykilinn og slóðina í `vefur/stillingar.js`.

Sendingar fara í gegnum `https://fcm.googleapis.com`. Skilaboð með villu 403 þýða oftast að *Firebase Cloud Messaging API (V1)* sé ekki virkt í verkefninu: https://console.cloud.google.com/apis/library/fcm.googleapis.com?project=ms-gettu-betur
