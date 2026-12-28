# Opnunin í appinu

Sést aðeins þegar GB er opnað sem app (af heimaskjá). Í vafra er `#opnun` fjarlægt strax og beinagrindin sést í staðinn.

Myndirnar í `vefur/ikon/opnun/` eru rendraðar með three.js í Chrome (`thrividd/`):
- `hetjur.js` + `keyra-hetjur.cjs`: bikarinn, bjallan, hnötturinn og stafirnir, hvert í sínu lagi með gagnsæjum bakgrunni. Hnitin eru þau sömu og í `<svg class="opmynd">` í `index.html`.
- `vollur.js` + `keyra-vollur.cjs`, svo `vollur-eftir.py` (himinn, ljós og fókus): leikvangurinn á bak við.
- `logo.py`: stafirnir sem ferlar (fonttools, brotli og `npm pack @fontsource/lilita-one`).
- `raesing.cjs`: ræsimyndir iPhone, teknar af opnuninni sjálfri. Þarf að keyra aftur ef opnuninni er breytt.

Breytist mynd þarf hún nýtt skráarheiti, því `sw.js` geymir myndir.
- `ikon.py`: lógó appsins (`vefur/ikon/gb3-*.png`), sett saman úr sömu lögum. `gb3-heil-512` er með meira lofti því Android klippir það til.
