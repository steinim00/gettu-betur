// Tilkynningar í appið. Sér verkefni í Apps Script, ótengt áminningarpóstinum. Leiðbeiningar: LESTU-MIG.md
const VERKEFNI = 'ms-gettu-betur';
const APP_SLOD = /^[a-zA-Z0-9\/-]{0,120}$/;

function doPost(e) {
  try {
    const g = JSON.parse(e.postData.contents);
    if (!erThjalfari(g.idToken)) return svar({ ok: false, villa: 'Aðeins þjálfarinn má senda' });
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

function svar(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Keyrðu þetta einu sinni í ritlinum til að samþykkja heimildirnar.
function heimila() {
  UrlFetchApp.fetch('https://firestore.googleapis.com/', { muteHttpExceptions: true });
  Logger.log(ScriptApp.getOAuthToken() ? 'Tilbúið' : 'Vantar heimild');
}
