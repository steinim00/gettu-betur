// Tilkynningar í appið. Sér verkefni í Apps Script, ótengt áminningarpóstinum. Leiðbeiningar: LESTU-MIG.md
const VERKEFNI = 'ms-gettu-betur';
const APP_SLOD = /^[a-zA-Z0-9\/-]{0,120}$/;

function doPost(e) {
  try {
    const g = JSON.parse(e.postData.contents);
    if (!erThjalfari(g.idToken)) return svar({ ok: false, villa: 'Aðeins þjálfarinn má senda' });
    if (g.adgerd === 'timasetja') return svar(timasetja(g));
    if (g.adgerd === 'bidlisti') return svar({ ok: true, utgafa: 3, bidur: bidlisti(), sjalfvirkt: sjalfvirktStada() });
    if (g.adgerd === 'sjalfvirkt') return svar(stillaSjalfvirkt(g));
    if (g.adgerd === 'haetta') return svar(haettaVid(String(g.id || '')));
    const taeki = (g.taeki || []).filter(function (t) { return typeof t === 'string' && t; }).slice(0, 200);
    if (!taeki.length) return svar({ ok: false, villa: 'Ekkert tæki valið' });
    return svar(senda(taeki, String(g.titill || 'Gettu betur').slice(0, 80), String(g.texti || '').slice(0, 300), APP_SLOD.test(g.slod || '') ? g.slod || '' : '', /^[a-z]{1,12}$/.test(g.skap || '') ? g.skap : '', /^[a-z0-9]{1,20}$/.test(g.id || '') ? g.id : ''));
  } catch (villa) {
    return svar({ ok: false, villa: String(villa) });
  }
}

// Gagnagrunnurinn sjálfur sker úr um hver má senda: aðeins admin getur lesið minnisblod (sjá firestore.rules).
function erThjalfari(idToken) {
  if (!idToken) return false;
  const r = UrlFetchApp.fetch('https://firestore.googleapis.com/v1/projects/' + VERKEFNI + '/databases/(default)/documents/minnisblod?pageSize=1', { headers: { Authorization: 'Bearer ' + idToken }, muteHttpExceptions: true });
  return r.getResponseCode() === 200;
}

function senda(taeki, titill, texti, slod, skap, id) {
  const lykill = ScriptApp.getOAuthToken();
  const svor = UrlFetchApp.fetchAll(taeki.map(function (t) {
    return {
      url: 'https://fcm.googleapis.com/v1/projects/' + VERKEFNI + '/messages:send', method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      headers: { Authorization: 'Bearer ' + lykill, 'x-goog-user-project': VERKEFNI },
      payload: JSON.stringify({ message: { token: t, data: { titill: titill, texti: texti, slod: slod, skap: skap, id: id }, webpush: { headers: { Urgency: 'high', TTL: '86400' } } } })
    };
  }));
  const villur = svor.filter(function (r) { return r.getResponseCode() !== 200; });
  if (villur.length === svor.length) return { ok: false, villa: 'Sending mistókst (' + villur[0].getResponseCode() + '): ' + villur[0].getContentText().slice(0, 300) };
  return { ok: true, sent: svor.length - villur.length, mistokst: villur.length };
}

// ---- Tímasettar tilkynningar ----
// Þær bíða í geymslu skriftunnar og ein kveikja er stillt á þá næstu. Síminn er sóttur þegar sent er, ekki þegar tímasett er,
// svo nemandi sem skráir sig í millitíðinni fær hana líka. KVÓTI: einn lestur á hvern viðtakanda og eitt skrif í söguna.
const GRUNNUR = 'https://firestore.googleapis.com/v1/projects/' + VERKEFNI + '/databases/(default)/documents';
const geymsla = function () { return PropertiesService.getScriptProperties(); };

function bidlisti() {
  const g = geymsla().getProperties();
  return Object.keys(g).filter(function (k) { return k.indexOf('bid_') === 0; }).map(function (k) { return JSON.parse(g[k]); }).sort(function (a, b) { return a.t - b.t; });
}

function timasetja(g) {
  const t = Number(g.t), nu = Date.now(), til = (g.til || []).filter(function (n) { return n && /^[A-Za-z0-9]{1,128}$/.test(n.id || ''); }).slice(0, 60).map(function (n) { return { id: n.id, nafn: String(n.nafn || '').slice(0, 40) }; });
  if (!/^[a-z0-9]{1,20}$/.test(g.id || '')) return { ok: false, villa: 'Vantar auðkenni' };
  if (!(t > nu && t < nu + 60 * 86400000)) return { ok: false, villa: 'Tíminn þarf að vera fram undan og innan 60 daga' };
  if (!til.length) return { ok: false, villa: 'Enginn valinn' };
  return medLas(function () {
    if (bidlisti().length >= 40) return { ok: false, villa: 'Of margar tilkynningar bíða' };
    const x = { id: g.id, t: t, titill: String(g.titill || 'Gettu betur').slice(0, 80), texti: String(g.texti || '').slice(0, 300), slod: APP_SLOD.test(g.slod || '') ? g.slod || '' : '', skap: /^[a-z]{1,12}$/.test(g.skap || '') ? g.skap : '', lykill: String(g.lykill || '').slice(0, 60), runa: g.runa === true, til: til };
    geymsla().setProperty('bid_' + x.id, JSON.stringify(x));
    try { stillaKveikju(); } catch (villa) { geymsla().deleteProperty('bid_' + x.id); throw villa; }
    return { ok: true, bidur: bidlisti() };
  });
}

function haettaVid(id) {
  return medLas(function () {
    const l = bidlisti().filter(function (x) { return x.id === id; });
    if (!l.length) return { ok: false, villa: 'Hún er þegar farin', bidur: bidlisti() };
    geymsla().deleteProperty('bid_' + id); stillaKveikju();
    return { ok: true, bidur: bidlisti() };
  });
}

// Kveikjan kallar á þetta. Hver tilkynning er tekin af listanum áður en hún er send, svo hún fari aldrei tvisvar.
function sendaTimasettar() {
  const nuna = medLas(function () {
    const l = bidlisti().filter(function (x) { return x.t <= Date.now() + 60000; });
    l.forEach(function (x) { geymsla().deleteProperty('bid_' + x.id); }); stillaKveikju(); return l;
  });
  nuna.forEach(function (x) { try { sendaEina(x); } catch (villa) { console.error(villa); skraISogu(x, [], x.til.map(function (n) { return n.id; })); } });
}

function sendaEina(x) {
  const gogn = saekjaTaeki(x.til.map(function (n) { return n.id; })), fengu = [], ekki = [];
  x.til.forEach(function (n) {
    const g = gogn[n.id] || { taeki: [] }, l = g.taeki, lina = x.runa ? runulina(g.heimsoknir, g.svor, Date.now()) : '', med = function (t) { return t.split('{nafn}').join(n.nafn); };
    (l.length && senda(l, med(x.titill), med(x.texti) + (lina ? '\n' + lina : ''), x.slod, x.skap, x.id).ok ? fengu : ekki).push(n.id);
  });
  skraISogu(x, fengu, ekki);
}

function saekjaTaeki(idar) {
  const r = UrlFetchApp.fetch(GRUNNUR + ':batchGet', { method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: hausar(),
    payload: JSON.stringify({ documents: idar.map(function (id) { return 'projects/' + VERKEFNI + '/databases/(default)/documents/users/' + id; }), mask: { fieldPaths: ['tilkynningar', 'heimsoknir', 'svarDagar'] } }) });
  if (r.getResponseCode() !== 200) throw new Error('Náði ekki í tækin (' + r.getResponseCode() + '): ' + r.getContentText().slice(0, 300));
  const ut = {};
  JSON.parse(r.getContentText()).forEach(function (s) {
    if (!s.found) return; const reitur = function (k) { return ((((s.found.fields || {})[k] || {}).mapValue || {}).fields) || {}; }, f = reitur('tilkynningar');
    const tolur = function (o) { const u = {}; Object.keys(o).forEach(function (k) { u[k] = Number(o[k].integerValue || o[k].doubleValue || 0); }); return u; };
    ut[s.found.name.split('/').pop()] = { heimsoknir: tolur(reitur('heimsoknir')), svor: tolur(reitur('svarDagar')), taeki: Object.keys(f).map(function (k) { return ((((f[k].mapValue || {}).fields || {}).token) || {}).stringValue; }).filter(Boolean) };
  });
  return ut;
}

// Hve margar spurningar vantar til að halda rununni. Sömu reglur og í vefur/runa.js, breyttu báðum saman:
// til og með 23.12.2026 dugði heimsókn, síðan 10 svör á dag, og einn frídagur í viku er fyrirgefinn.
function runulina(heimsoknir, svor, nu) {
  const DAGUR = 86400000, MARK = 10, lykill = function (t) { return 'd' + new Date(t).toISOString().slice(0, 10).split('-').join(''); }, vika = function (t) { return Math.floor((Math.floor(t / DAGUR) + 3) / 7); };
  const nad = function (t) { const d = lykill(t); return d < 'd20261224' ? !!(heimsoknir[d] || svor[d]) : (svor[d] || 0) >= MARK; }, fri = {}, vantar = MARK - (svor[lykill(nu)] || 0);
  if (vantar < 1) return ''; let lengd = 0;
  for (let t = nu - DAGUR; ; t -= DAGUR) { if (nad(t)) { lengd++; continue; } if (fri[vika(t)]) break; fri[vika(t)] = true; }
  return lengd ? (vantar === 1 ? 'Ein spurning' : vantar + ' spurningar') + ' eftir í dag til að halda ' + lengd + (lengd % 10 === 1 && lengd % 100 !== 11 ? ' dags' : ' daga') + ' rununni 🔥' : '';
}

// Sama snið og síðan skráir sjálf (skraTilkynningu í vefur/thjalfari.js), að viðbættu ekki: þeir sem voru ekki skráðir þegar sent var
function skraISogu(x, fengu, ekki) {
  const str = function (v) { return { stringValue: v }; }, listi = function (l) { return { arrayValue: { values: l.map(str) } }; };
  const r = UrlFetchApp.fetch(GRUNNUR + '/minnisblod/tilkynningar?updateMask.fieldPaths=' + encodeURIComponent('s.' + x.id), { method: 'patch', contentType: 'application/json', muteHttpExceptions: true, headers: hausar(),
    payload: JSON.stringify({ fields: { s: { mapValue: { fields: { [x.id]: { mapValue: { fields: { t: { integerValue: String(Date.now()) }, titill: str(x.titill), texti: str(x.texti), slod: str(x.slod), skap: str(x.skap), lykill: str(x.lykill), runa: { booleanValue: !!x.runa }, til: listi(fengu), ekki: listi(ekki) } } } } } } } }) });
  if (r.getResponseCode() !== 200) console.error('Náði ekki að skrá í söguna: ' + r.getContentText().slice(0, 300));
}

function stillaKveikju() {
  ScriptApp.getProjectTriggers().forEach(function (k) { if (k.getHandlerFunction() === 'sendaTimasettar') ScriptApp.deleteTrigger(k); });
  const l = bidlisti(); if (l.length) ScriptApp.newTrigger('sendaTimasettar').timeBased().at(new Date(Math.max(l[0].t, Date.now() + 30000))).create();
}

// ---- Sjálfvirkar tilkynningar ----
// 1 til 3 á dag á hvern valinn nemanda, fleiri eftir því sem lengra er síðan hann sást, engin eftir 10 svör í dag. Textinn og tíminn eru af handahófi.
// Textana sendir stjórnborðið þegar kveikt er (vefur/hnipp.js). KVÓTI: í mesta lagi fjórir lestrar og þrjú skrif á hvern nemanda á dag.
const GLUGGAR = [[11, 13], [15, 17], [19, 21]]; // klukkan á Íslandi, sem er sama og UTC
const HOPNOFN = ['stud', 'dagar', 'lengi', 'har', 'outfit', 'leikir'];
const lesaGildi = function (k) { return JSON.parse(geymsla().getProperty(k) || 'null'); };

function sjalfvirktStada() { const s = lesaGildi('sj_stada'); return s ? { til: s.til.map(function (n) { return n.id; }) } : null; }

function stillaSjalfvirkt(g) {
  return medLas(function () {
    const kveikjur = ScriptApp.getProjectTriggers().filter(function (k) { return k.getHandlerFunction() === 'sjalfvirktTikk'; });
    if (!g.a) {
      kveikjur.forEach(function (k) { ScriptApp.deleteTrigger(k); });
      ['sj_stada', 'sj_plan'].concat(HOPNOFN.map(function (h) { return 'sj_t_' + h; })).forEach(function (k) { geymsla().deleteProperty(k); });
      return { ok: true, sjalfvirkt: null };
    }
    const til = (g.til || []).filter(function (n) { return n && /^[A-Za-z0-9]{1,128}$/.test(n.id || ''); }).slice(0, 40).map(function (n) { return { id: n.id, nafn: String(n.nafn || '').slice(0, 40), lid: n.lid === true, outfit: n.outfit === true, leikir: n.leikir === true }; });
    if (!til.length) return { ok: false, villa: 'Enginn valinn' };
    HOPNOFN.forEach(function (h) {
      const l = ((g.textar || {})[h] || []).slice(0, 30).map(function (x) { return [String(x[0]).slice(0, 80), String(x[1]).slice(0, 200), /^[a-z]{1,12}$/.test(x[2]) ? x[2] : '', APP_SLOD.test(x[3] || '') ? x[3] || '' : '', String(x[4] || '').slice(0, 20)]; });
      geymsla().setProperty('sj_t_' + h, JSON.stringify(l));
    });
    const s = lesaGildi('sj_stada') || { sed: {} };
    geymsla().setProperty('sj_stada', JSON.stringify({ til: til, sed: s.sed }));
    geymsla().deleteProperty('sj_plan');
    if (!kveikjur.length) ScriptApp.newTrigger('sjalfvirktTikk').timeBased().everyMinutes(30).create();
    return { ok: true, sjalfvirkt: sjalfvirktStada() };
  });
}

const dagslykill = function (t) { return 'd' + new Date(t).toISOString().slice(0, 10).split('-').join(''); };
// Hve margar í dag: 0 ef 10 svör eru komin, 1 ef hann sást í dag eða í gær, 2 eftir 2 til 6 daga, annars 3.
function fjoldiIDag(g, nu) {
  if ((g.svor[dagslykill(nu)] || 0) >= 10) return 0;
  for (let d = 0; d < 7; d++) { const k = dagslykill(nu - d * 86400000); if (g.heimsoknir[k] || g.svor[k]) return d < 2 ? 1 : 2; }
  return 3;
}

// Kveikjan keyrir á hálftíma fresti. Fyrsta keyrsla eftir kl. 9 raðar deginum niður, hinar senda það sem er komið að.
function sjalfvirktTikk() {
  medLas(function () {
    const s = lesaGildi('sj_stada'), nu = Date.now(), klst = new Date(nu).getUTCHours();
    if (!s || klst < 9 || klst >= 22) return;
    let plan = lesaGildi('sj_plan');
    if (!plan || plan.dagur !== dagslykill(nu)) {
      const gogn = saekjaTaeki(s.til.map(function (n) { return n.id; })), dagur = Math.floor(nu / 86400000) * 86400000;
      plan = { dagur: dagslykill(nu), bidur: [] };
      s.til.forEach(function (n) {
        const g = gogn[n.id]; if (!g || !g.taeki.length) return;
        const fj = fjoldiIDag(g, nu), gluggar = fj >= 3 ? GLUGGAR : fj === 2 ? [GLUGGAR[0], GLUGGAR[2]] : fj === 1 ? [GLUGGAR[1]] : [];
        gluggar.forEach(function (gl) { const t = dagur + (gl[0] + Math.random() * (gl[1] - gl[0])) * 3600000; if (t > nu) plan.bidur.push({ id: n.id, t: Math.round(t) }); });
      });
      hreinsaSogu(nu);
    }
    const komid = plan.bidur.filter(function (x) { return x.t <= nu; });
    plan.bidur = plan.bidur.filter(function (x) { return x.t > nu; });
    geymsla().setProperty('sj_plan', JSON.stringify(plan)); // tekið af listanum áður en sent er, svo ekkert fari tvisvar
    if (!komid.length) return;
    const gogn = saekjaTaeki(komid.map(function (x) { return x.id; })), sendir = {};
    komid.forEach(function (x, i) {
      const n = s.til.filter(function (m) { return m.id === x.id; })[0], g = gogn[x.id];
      if (!n || !g || !g.taeki.length || sendir[x.id] || !fjoldiIDag(g, nu)) return;
      sendir[x.id] = true;
      try { sendaSjalfvirka(n, g, s, 'a' + nu.toString(36) + i); } catch (villa) { console.error(villa); }
    });
    geymsla().setProperty('sj_stada', JSON.stringify(s));
  });
}

// Það sem nemandinn hefur ekki fengið gengur fyrir, svo það sem er lengst síðan hann fékk.
function sendaSjalfvirka(n, g, s, id) {
  const h = fjoldiIDag(g, Date.now()), hopar = [h === 1 ? 'stud' : h === 2 ? 'dagar' : 'lengi'];
  if (n.lid) hopar.push('har'); if (n.outfit) hopar.push('outfit'); if (n.leikir) hopar.push('leikir');
  const l = hopar.reduce(function (a, k) { return a.concat(lesaGildi('sj_t_' + k) || []); }, []); if (!l.length) return;
  const sed = s.sed[n.id] || [], stada = function (x) { return sed.lastIndexOf(x[4]); }, elst = Math.min.apply(null, l.map(stada));
  const val = l.filter(function (x) { return stada(x) === elst; }), x = val[Math.floor(Math.random() * val.length)];
  const med = function (t) { return t.split('{nafn}').join(n.nafn); }, lina = runulina(g.heimsoknir, g.svor, Date.now());
  const titill = med(x[0]), texti = med(x[1]) + (lina ? '\n' + lina : '');
  if (!senda(g.taeki, titill, texti, x[3], x[2], id).ok) return;
  s.sed[n.id] = sed.filter(function (k) { return k !== x[4]; }).concat(x[4]).slice(-30);
  skraISogu({ id: id, titill: titill, texti: texti, slod: x[3], skap: x[2], lykill: x[4], runa: !!lina }, [n.id], []);
}

// Sagan er eitt skjal og má ekki vaxa endalaust: sjálfvirkar sendingar eldri en viku eru teknar út.
function hreinsaSogu(nu) {
  const slod = GRUNNUR + '/minnisblod/tilkynningar', r = UrlFetchApp.fetch(slod, { headers: hausar(), muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return;
  const s = ((((JSON.parse(r.getContentText()).fields || {}).s || {}).mapValue || {}).fields) || {};
  const gamlar = Object.keys(s).filter(function (k) { return /^a[a-z0-9]+$/.test(k) && Number(((s[k].mapValue.fields || {}).t || {}).integerValue || 0) < nu - 7 * 86400000; }).slice(0, 100);
  if (gamlar.length) UrlFetchApp.fetch(slod + '?' + gamlar.map(function (k) { return 'updateMask.fieldPaths=s.' + k; }).join('&'), { method: 'patch', contentType: 'application/json', muteHttpExceptions: true, headers: hausar(), payload: JSON.stringify({ fields: {} }) });
}

function hausar() { return { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'x-goog-user-project': VERKEFNI }; }
function medLas(f) { const las = LockService.getScriptLock(); las.waitLock(20000); try { return f(); } finally { las.releaseLock(); } }

function svar(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Keyrðu þetta einu sinni í ritlinum til að samþykkja heimildirnar.
function heimila() {
  stillaKveikju();
  saekjaTaeki(['enginn']); // kastar villu ef skriptan kemst ekki í gagnagrunninn
  Logger.log('Tilbúið');
}
