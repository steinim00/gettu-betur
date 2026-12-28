# Gettu betur

## Firebase-kvótinn (mikilvægast)
Síðan er áhugamálssíða sem á að haldast innan fríu markanna: **50.000 lestrar og 20.000 skrif á dag**, talið frá kl. 8 að íslenskum tíma. Ekki má fara yfir það. Verkefnið er á Blaze (séð 28.12.2026), svo umframnotkun stoppar ekki heldur er rukkað fyrir hana.

- **Láttu Steina vita ÁÐUR** en eitthvað er keyrt sem gæti farið yfir 50.000 lestra á dag, að öllu öðru meðtöldu. Áætlaðu fjöldann fyrst.
- **Aldrei lesa öll söfnin** `questions` og `answers` (yfir 10.000 skjöl hvort) eða öll svör nemenda, hvorki í skriftu, með REST né í vafraprófi.
- Þurfi að bera saman við bankann (t.d. leita að tvítekningum): `cd scripts && node banki.js`, einu sinni, og nota svo `scripts/banki.json`. Það kostar oftast innan við 100 lestra.
- Skriftur sem breyta spurningum skrá breytinguna með `skraNyjar` (scripts/verkefnayfirlit.js). Annars þurfa vafrar að sækja allan bankann aftur.
- Prófaðu síðuna með gervigögnum, ekki með því að opna hana aftur og aftur í nýjum vafra á móti raunverulega gagnagrunninum.
- Eldri skriftur í `scripts/` lesa sumar allan bankann. Skoðaðu hvað þær lesa áður en þær eru keyrðar aftur.

## Við breytingar á síðunni
- Hækka útgáfuna á báðum stöðum: `sw.js` og `vefur/stillingar.js`.
- Keyra prófin: `node --test tests/*.test.mjs`
