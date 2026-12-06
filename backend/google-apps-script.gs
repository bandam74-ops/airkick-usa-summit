/**
 * AIRKICK USA SUMMIT — registration backend (Google Apps Script + Google Sheets)
 *
 * SETUP (about 5 minutes):
 *  1. Create a new Google Sheet → Extensions → Apps Script.
 *  2. Paste this entire file into Code.gs.
 *  3. Project Settings → Script Properties → add:
 *       ADMIN_KEY      = a long random password (used by admin.html)
 *       NOTIFY_EMAIL   = (optional) address that receives a mail per registration
 *  4. Deploy → New deployment → type "Web app"
 *       Execute as: Me      Who has access: Anyone
 *  5. Copy the Web app URL into assets/js/config.js → registrationEndpoint.
 *  After editing this script, use Deploy → Manage deployments → Edit → New version
 *  (the URL stays the same).
 */

var SHEET_NAME = "Registrations";
var COLUMNS = [
  "submittedAt", "type", "dojang", "name", "email", "phone", "city", "state",
  "masters", "students", "guests", "level", "age", "membershipInterest", "notes", "lang",
  "paymentStatus", "adminNotes"
];
var TYPES = ["dojang", "master", "student", "show"];

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(COLUMNS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, COLUMNS.length).setFontWeight("bold");
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function clean_(v, max) {
  v = v == null ? "" : String(v).trim().slice(0, max || 200);
  // prevent spreadsheet formula injection
  if (/^[=+\-@]/.test(v)) v = "'" + v;
  return v;
}
function int_(v) {
  var n = parseInt(v, 10);
  return isNaN(n) || n < 0 ? 0 : Math.min(n, 1000);
}

/** Public: receive a registration */
function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    if (TYPES.indexOf(d.type) === -1) return json_({ ok: false, error: "invalid type" });
    if (!d.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email || "")) return json_({ ok: false, error: "missing name/email" });

    var row = {
      submittedAt: new Date(),
      type: d.type,
      dojang: clean_(d.dojang),
      name: clean_(d.name),
      email: clean_(d.email),
      phone: clean_(d.phone, 40),
      city: clean_(d.city, 80),
      state: clean_(d.state, 40),
      masters: int_(d.masters),
      students: int_(d.students),
      guests: int_(d.guests),
      level: clean_(d.level, 30),
      age: clean_(d.age, 3),
      membershipInterest: d.membershipInterest === "yes" ? "yes" : "no",
      notes: clean_(d.notes, 2000),
      lang: d.lang === "ko" ? "ko" : "en",
      paymentStatus: "pending",
      adminNotes: ""
    };

    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      getSheet_().appendRow(COLUMNS.map(function (c) { return row[c]; }));
    } finally {
      lock.releaseLock();
    }

    var notify = PropertiesService.getScriptProperties().getProperty("NOTIFY_EMAIL");
    if (notify) {
      MailApp.sendEmail(notify,
        "[AIRKICK USA] New registration: " + (row.dojang || row.name) + " (" + row.type + ")",
        COLUMNS.map(function (c) { return c + ": " + row[c]; }).join("\n"));
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

/** Admin: GET ?key=ADMIN_KEY → all rows as JSON */
function doGet(e) {
  var key = PropertiesService.getScriptProperties().getProperty("ADMIN_KEY");
  if (!key || !e.parameter || e.parameter.key !== key) return json_({ ok: false, error: "unauthorized" });
  var values = getSheet_().getDataRange().getValues();
  var head = values.shift();
  var rows = values.map(function (r) {
    var o = {};
    head.forEach(function (h, i) { o[h] = r[i] instanceof Date ? r[i].toISOString() : r[i]; });
    return o;
  });
  return json_({ ok: true, rows: rows });
}
