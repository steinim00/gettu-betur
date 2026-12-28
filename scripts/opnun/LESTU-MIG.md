# Opnunin í þrívídd

Myndirnar í `vefur/ikon/opnun/` eru rendraðar með three.js (`thrividd/sena.js`) í Chrome og raðað saman í `index.html`. Hnitin eru þau sömu og í teikningunni: 500 á breidd, y niður, bikarinn stendur á y = 690.

`logo.py` gerir stafina að ferlum (þarf fonttools, brotli og `npm pack @fontsource/lilita-one`) og `thrividd/keyra.cjs` rendrar fjögur lög með gagnsæjum bakgrunni.

Sviðið á bak við (`svid.webp`) er rendrað sér: `bak.js` með `keyrabak.cjs`, svo `bakeftir.py` sem setur það aðeins úr fókus og bætir við birtu og skugga. `demo.css` leggur það undir með `cover`, fest neðst.
