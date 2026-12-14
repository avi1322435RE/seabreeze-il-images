/**
 * OHAYON PROPERTIES | BAKU – lead backend (Google Apps Script web app)
 *
 * What it does
 *  - Receives the website form (POST, JSON sent as text/plain so the browser makes no CORS preflight).
 *  - Rejects bots (honeypot field, too-fast submit), invalid data and floods (rate limits).
 *  - Saves the lead to the private "Leads" sheet, then e-mails the owner.
 *  - Answers {"ok":true,"id":"..."} ONLY after the row is written. Any failure answers {"ok":false}.
 *    The website shows "received" only on ok:true, so a lead that was not saved is never reported as sent.
 *  - The answer never echoes the visitor's details back. The sheet stays private to the owner's account.
 *
 * Setup: see README.md in this folder. Paste this file into the Apps Script project bound to the sheet.
 */

var CONFIG = {
  SHEET_NAME: 'Leads',
  NOTIFY_EMAIL: 'ohayon.baku@gmail.com',
  ALLOWED_HOSTS: ['ohayon-baku.co.il', 'www.ohayon-baku.co.il', 'avi1322435re.github.io', 'localhost', '127.0.0.1'],
  MIN_FILL_MS: 2500,            // a human needs at least this long to fill the form
  MAX_PER_PHONE_PER_HOUR: 3,
  MAX_TOTAL_PER_10_MIN: 30,
  MAX_LEN: { name: 80, phone: 25, project: 120, page: 200, url: 400, extra: 500 }
};

var HEADERS = ['id', 'received_at', 'name', 'phone', 'project', 'details', 'language', 'page', 'url', 'email_sent'];

function doPost(e) {
  try {
    var data = parse_(e);
    if (!data) return reject_('bad_request');

    // Bots: the hidden "website" field is filled, or the form was sent too fast.
    // Answer ok:false without detail. Nothing is saved.
    if (data.website) return reject_('rejected', 'honeypot');
    if (typeof data.t === 'number' && data.t < CONFIG.MIN_FILL_MS) return reject_('rejected', 'too_fast ' + data.t + 'ms');

    if (!hostAllowed_(data.url)) return reject_('rejected', 'host ' + String(data.url).slice(0, 80));

    var name = clean_(data.name, CONFIG.MAX_LEN.name);
    var phone = clean_(data.phone, CONFIG.MAX_LEN.phone);
    var digits = (phone.match(/\d/g) || []).length;
    if (name.length < 2 || !/^[+\d\s\-().]+$/.test(phone) || digits < 7 || digits > 15) return reject_('invalid');

    // Only leads that were actually saved count toward the limits (see countLead_ below).
    var phoneKey = phoneKey_(phone);
    if (!rateOk_(phoneKey)) return reject_('rate_limited');

    var details = (Array.isArray(data.extra) ? data.extra : []).slice(0, 6).map(function (x) {
      return (x && x.label ? clean_(x.label, 60) + ': ' : '') + clean_(x && x.value, 200);
    }).join(' | ');

    var row = {
      id: newId_(),
      received_at: new Date(),
      name: name,
      phone: phone,
      project: clean_(data.project, CONFIG.MAX_LEN.project),
      details: clean_(details, CONFIG.MAX_LEN.extra),
      language: clean_(data.lang, 5),
      page: clean_(data.page, CONFIG.MAX_LEN.page),
      url: clean_(String(data.url || '').split('?')[0], CONFIG.MAX_LEN.url),
      email_sent: 'pending'
    };

    var rowIndex = save_(row);           // throws if the row could not be written
    countLead_(phoneKey);
    var mailed = notify_(row);
    setCell_(rowIndex, 'email_sent', mailed ? 'yes' : 'FAILED');

    return reply_(true, null, row.id);
  } catch (err) {
    console.error('server_error: ' + (err && err.stack || err));
    return reply_(false, 'server_error');
  }
}

function doGet() {
  return ContentService.createTextOutput('OK').setMimeType(ContentService.MimeType.TEXT);
}

/* ---------- helpers ---------- */

function parse_(e) {
  if (!e || !e.postData || !e.postData.contents || e.postData.contents.length > 10000) return null;
  try { var d = JSON.parse(e.postData.contents); return (d && typeof d === 'object') ? d : null; } catch (x) { return null; }
}

function clean_(v, max) {
  var s = String(v == null ? '' : v).replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
  // Stop spreadsheet formula injection (=, +, -, @ at the start of a cell).
  if (/^[=+\-@]/.test(s) && !/^\+\d/.test(s)) s = "'" + s;
  return s;
}

function hostAllowed_(url) {
  var m = String(url || '').match(/^https?:\/\/([^\/:?#]+)/i);
  return !!m && CONFIG.ALLOWED_HOSTS.indexOf(m[1].toLowerCase()) !== -1;
}

function phoneKey_(phone) {
  return 'p_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, phone.replace(/\D/g, '')));
}

function rateOk_(key) {
  var cache = CacheService.getScriptCache();
  return Number(cache.get(key) || 0) < CONFIG.MAX_PER_PHONE_PER_HOUR &&
         Number(cache.get('total') || 0) < CONFIG.MAX_TOTAL_PER_10_MIN;
}

function countLead_(key) {
  var cache = CacheService.getScriptCache();
  cache.put(key, String(Number(cache.get(key) || 0) + 1), 3600);
  cache.put('total', String(Number(cache.get('total') || 0) + 1), 600);
}

function reject_(code, detail) {
  console.log('rejected: ' + code + (detail ? ' (' + detail + ')' : ''));   // visible in Executions ▸ logs
  return reply_(false, code);
}

/* Run from the editor to clear the limits after testing. */
function resetLimits() {
  CacheService.getScriptCache().remove('total');
  console.log('Site-wide limit cleared. Per-phone limits expire within an hour.');
}

/* Finds the leads spreadsheet in this order:
 *  1. the ID saved in Script Properties (LEADS_SHEET_ID),
 *  2. the spreadsheet this script is attached to (Extensions ▸ Apps Script),
 *  3. otherwise it creates "OHAYON BAKU – Leads" in your Drive and remembers it.
 * So it works whether the script was opened from the sheet or created on script.google.com. */
function spreadsheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('LEADS_SHEET_ID');
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) { console.error('saved sheet ID not usable: ' + e); }
  }
  var ss = null;
  try { ss = SpreadsheetApp.getActiveSpreadsheet(); } catch (e) {}
  if (!ss) ss = SpreadsheetApp.create('OHAYON BAKU – Leads');
  props.setProperty('LEADS_SHEET_ID', ss.getId());
  return ss;
}

function sheet_() {
  var ss = spreadsheet_();
  var sh = ss.getSheetByName(CONFIG.SHEET_NAME) || ss.insertSheet(CONFIG.SHEET_NAME);
  if (sh.getLastRow() === 0) { sh.appendRow(HEADERS); sh.setFrozenRows(1); }
  return sh;
}

function save_(row) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = sheet_();
    sh.appendRow(HEADERS.map(function (h) { return row[h]; }));
    SpreadsheetApp.flush();
    var last = sh.getLastRow();
    if (sh.getRange(last, 1).getValue() !== row.id) throw new Error('row not confirmed');
    return last;
  } finally {
    lock.releaseLock();
  }
}

function setCell_(rowIndex, header, value) {
  try { sheet_().getRange(rowIndex, HEADERS.indexOf(header) + 1).setValue(value); } catch (e) { console.error(e); }
}

function notify_(row) {
  try {
    var body = [
      'פנייה חדשה מהאתר',
      'מספר פנייה: ' + row.id,
      'שם: ' + row.name,
      'טלפון: ' + row.phone,
      row.project ? 'פרויקט: ' + row.project : '',
      row.details ? 'פרטים: ' + row.details : '',
      'שפה: ' + row.language,
      'עמוד: ' + row.page,
      row.url
    ].filter(String).join('\n');
    MailApp.sendEmail({ to: CONFIG.NOTIFY_EMAIL, subject: 'ליד חדש מהאתר – ' + row.name + ' (' + row.id + ')', body: body });
    return true;
  } catch (e) {
    console.error(e);
    return false;
  }
}

function newId_() {
  var d = Utilities.formatDate(new Date(), 'Asia/Jerusalem', 'yyMMdd');
  return 'OB-' + d + '-' + Utilities.getUuid().slice(0, 4).toUpperCase();
}

function reply_(ok, error, id) {
  var out = { ok: ok };
  if (id) out.id = id;
  if (error) out.error = error;
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/* Run once from the editor ("הפעלה" ▸ testSetup): finds or creates the sheet, approves permissions,
 * and e-mails you the sheet's link. Check the log (יומן ביצוע) for the same link. */
function testSetup() {
  var sh = sheet_();
  var url = sh.getParent().getUrl();
  console.log('Leads sheet: ' + url);
  MailApp.sendEmail(CONFIG.NOTIFY_EMAIL, 'בדיקת מערכת לידים – OHAYON BAKU',
    'ההתראות עובדות.\n\nכל הלידים יישמרו בגיליון הזה (לשונית Leads):\n' + url);
}
