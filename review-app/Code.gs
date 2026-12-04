/**
 * Tiny Star Review — the private page where the Tiny Star team checks each new book.
 *
 * It reads the "Tiny Star Publishing Log" (the same sheet the Creator Studio writes to),
 * shows the paper book, audiobook and animation book from Google Drive, and has two buttons:
 *   Approve    -> Status becomes "Approved" on every row of that book (All books tab and school tab).
 *   Send back  -> Status becomes "Sent back", the note is saved, and the parent gets an email
 *                 and (if they agreed to texts) a text message.
 *
 * Deployed as its own web app: Execute as "User accessing the web app",
 * Who has access "Anyone with a Google account". Only emails in the REVIEWERS
 * script property can use it, and each reviewer also needs edit access to the
 * Publishing Log and view access to the books folder in Drive.
 *
 * Script properties (Project Settings > Script properties). Never put these in GitHub.
 *   REVIEWERS      comma-separated Google emails, e.g. "drmeng4u@gmail.com, maya@..."
 *   LOG_ID         the ID of the "Tiny Star Publishing Log" spreadsheet (from its web address)
 *   REPLY_TO       the email parents reply to, e.g. "hello@thetinystar.com"
 *   STUDIO_URL     the Creator Studio link put in the notice, e.g. the v4 GitHub Pages link
 *   TWILIO_SID, TWILIO_TOKEN, TWILIO_FROM   (optional) for text messages; TWILIO_FROM like "+16175550123"
 *   LIBRARY_ID     set by setupCheck: the "Tiny Star Website Library" sheet the website reads
 *
 * Approve also puts the book on the website: its reader PDF, audiobook and animation book are
 * shared "anyone with the link can view", and one row goes into the Website Library sheet
 * (title, first name + last initial, age, file IDs). Nothing else from the Publishing Log is public.
 * Send back takes the book off the website again.
 */

var ALL_TAB = 'All books';
var COL = {           // column names in the Publishing Log
  at: 'Published at', author: 'Author', title: 'Book title', age: 'Author age', town: 'Town', school: 'School',
  saved: 'Files saved', folder: 'Folder', status: 'Status (for the publishing team)',
  id: 'Book ID', part: 'Part', email: 'Parent email', phone: 'Parent mobile', textOk: 'Text OK',
  reviewedAt: 'Reviewed at', reviewedBy: 'Reviewed by', note: 'Note to parent'
};

function prop_(k) { return PropertiesService.getScriptProperties().getProperty(k) || ''; }

function me_() {
  var email = String(Session.getActiveUser().getEmail() || '').toLowerCase();
  var ok = prop_('REVIEWERS').toLowerCase().split(/[\s,;]+/).filter(String);
  if (!email || ok.indexOf(email) < 0) throw new Error('This page is only for the Tiny Star review team. (' + (email || 'not signed in') + ')');
  return email;
}

function doGet() {
  var t = HtmlService.createTemplateFromFile('Review');
  try { t.who = me_(); t.denied = ''; } catch (e) { t.who = ''; t.denied = e.message; }
  return t.evaluate().setTitle('Tiny Star Review')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/* ---------------- reading the log ---------------- */

function sheet_() {
  var ss = SpreadsheetApp.openById(prop_('LOG_ID'));
  return { ss: ss, all: ss.getSheetByName(ALL_TAB) || ss.getSheets()[0] };
}

function table_(sh) {
  var v = sh.getDataRange().getValues();
  var head = v.shift() || [];
  var ix = {};
  for (var k in COL) ix[k] = head.indexOf(COL[k]);
  return { head: head, rows: v, ix: ix };
}

function get_(r, ix, k) { return ix[k] >= 0 ? r[ix[k]] : ''; }

/** Same key for every row of one book: the Book ID, or (older rows) author + title. */
function key_(r, ix) {
  var id = String(get_(r, ix, 'id') || '').trim();
  return id ? 'id:' + id : 'at:' + String(get_(r, ix, 'author')).trim().toLowerCase() + '|' + String(get_(r, ix, 'title')).trim().toLowerCase();
}

/** Books for the list. show = 'waiting' (New) or 'all'. */
function getBooks(show) {
  me_();
  var t = table_(sheet_().all), ix = t.ix, books = {}, order = [];
  t.rows.forEach(function (r) {
    if (!get_(r, ix, 'author') && !get_(r, ix, 'title')) return;
    var k = key_(r, ix);
    var b = books[k];
    if (!b) { b = books[k] = { key: k, parts: [], status: '', at: 0 }; order.push(k); }
    var at = get_(r, ix, 'at'); at = at instanceof Date ? at.getTime() : 0;
    b.author = String(get_(r, ix, 'author')); b.title = String(get_(r, ix, 'title'));
    b.age = String(get_(r, ix, 'age')); b.town = String(get_(r, ix, 'town')); b.school = String(get_(r, ix, 'school'));
    b.folder = String(get_(r, ix, 'folder') || b.folder || '');
    b.email = String(get_(r, ix, 'email') || b.email || ''); b.phone = String(get_(r, ix, 'phone') || b.phone || '');
    b.textOk = String(get_(r, ix, 'textOk') || b.textOk || '');
    var part = String(get_(r, ix, 'part') || get_(r, ix, 'saved') || '');
    if (part && b.parts.indexOf(part) < 0) b.parts.push(part);
    if (at >= b.at) { b.at = at; b.status = String(get_(r, ix, 'status') || 'New'); b.note = String(get_(r, ix, 'note') || '');
      b.reviewedBy = String(get_(r, ix, 'reviewedBy') || ''); }
  });
  var list = order.map(function (k) { return books[k]; });
  if (show !== 'all') list = list.filter(function (b) { return b.status === 'New'; });
  list.sort(function (a, b) { return b.at - a.at; });
  return list.map(function (b) { b.when = b.at ? Utilities.formatDate(new Date(b.at), 'America/New_York', 'MMM d, h:mm a') : ''; return b; });
}

/** The book's files in its author folder, grouped into paper / audio / animation. */
function getFiles(folderUrl, author, title) {
  me_();
  var m = String(folderUrl || '').match(/folders\/([-\w]{20,})/);
  if (!m) return { paper: [], audio: [], animation: [], other: [] };
  var folder = DriveApp.getFolderById(m[1]);
  var base = (String(author) + ' - ' + String(title)).replace(/[^\w \-]/g, '').trim().slice(0, 80).toLowerCase();
  var all = [], it = folder.getFiles();
  while (it.hasNext()) {
    var f = it.next();
    if (f.isTrashed()) continue;
    all.push({ id: f.getId(), name: f.getName(), mime: f.getMimeType(), url: f.getUrl(), time: f.getLastUpdated().getTime() });
  }
  var mine = all.filter(function (f) { return base && f.name.toLowerCase().indexOf(base) === 0; });
  if (!mine.length) mine = all;
  var out = { paper: [], audio: [], animation: [], other: [] };
  mine.sort(function (a, b) { return b.time - a.time; }).forEach(function (f) {
    var n = f.name.toLowerCase();
    f.preview = 'https://drive.google.com/file/d/' + f.id + '/preview';
    delete f.time;
    if (/\.pdf$/.test(n) || f.mime === 'application/pdf') out.paper.push(f);
    else if (/^audio\//.test(f.mime) || /audiobook/.test(n)) out.audio.push(f);
    else if (/^video\//.test(f.mime) || /animation/.test(n)) out.animation.push(f);
    else out.other.push(f);
  });
  // the reader's copy first: "book.pdf", then the small preview, then the KDP files
  var rank = function (n) { n = n.toLowerCase(); return / - book\.pdf$/.test(n) ? 0 : /preview/.test(n) ? 1 : 2; };
  out.paper.sort(function (a, b) { return rank(a.name) - rank(b.name); });
  out.animation.sort(function (a, b) { return (/sample/i.test(a.name) ? 1 : 0) - (/sample/i.test(b.name) ? 1 : 0); });
  return out;
}

/* ---------------- the two buttons ---------------- */

/**
 * action: 'approve' or 'sendback'. note: the reason for a send back (shown to the parent).
 * Updates every row of the book on the All books tab and on its school tab.
 */
function decide(key, action, note) {
  var who = me_();
  note = String(note || '').trim().slice(0, 500);
  if (action !== 'approve' && action !== 'sendback') throw new Error('Unknown action');
  if (action === 'sendback' && !note) throw new Error('Please write what needs fixing.');
  var status = action === 'approve' ? 'Approved' : 'Sent back';
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  var book = null, now = new Date();
  try {
    var s = sheet_();
    s.ss.getSheets().forEach(function (sh) {
      var t = table_(sh), ix = t.ix;
      if (ix.status < 0 || ix.author < 0) return;   // not a Publishing Log tab
      t.rows.forEach(function (r, i) {
        if (key_(r, ix) !== key) return;
        var row = i + 2;
        sh.getRange(row, ix.status + 1).setValue(status);
        if (ix.reviewedAt >= 0) sh.getRange(row, ix.reviewedAt + 1).setValue(now);
        if (ix.reviewedBy >= 0) sh.getRange(row, ix.reviewedBy + 1).setValue(who);
        if (ix.note >= 0) sh.getRange(row, ix.note + 1).setValue(action === 'sendback' ? note : '');
        if (sh.getName() === s.all.getName()) book = {
          author: String(get_(r, ix, 'author')), title: String(get_(r, ix, 'title')),
          age: String(get_(r, ix, 'age')), folder: String(get_(r, ix, 'folder') || (book && book.folder) || ''),
          email: String(get_(r, ix, 'email') || (book && book.email) || ''),
          phone: String(get_(r, ix, 'phone') || (book && book.phone) || ''),
          textOk: String(get_(r, ix, 'textOk') || (book && book.textOk) || '') };
      });
    });
  } finally {
    lock.releaseLock();
  }
  if (!book) throw new Error('This book was not found in the Publishing Log. Please reload.');
  var sent = { email: '', text: '' }, web = '';
  try {
    web = action === 'approve' ? libraryAdd_(key, book) : libraryRemove_(key);
  } catch (e) { web = 'not updated: ' + e.message; }
  if (action === 'sendback') sent = notifyParent_(book, note);
  return { status: status, sent: sent, web: web };
}

/* ---------------- the website library ---------------- */

var LIB_TAB = 'Library';
var LIB_HEAD = ['Book ID', 'Title', 'Author', 'Age', 'Approved', 'Book PDF', 'Audiobook', 'Animation book', 'Animation sample'];

function library_() {
  var id = prop_('LIBRARY_ID');
  if (!id) throw new Error('the Website Library is not set up (run setupCheck)');
  var ss = SpreadsheetApp.openById(id);
  var sh = ss.getSheetByName(LIB_TAB);
  if (!sh) { sh = ss.getSheets()[0]; sh.setName(LIB_TAB); }
  if (sh.getLastRow() === 0) sh.appendRow(LIB_HEAD);
  return sh;
}

/** "Mira Chen" -> "Mira C." (the website never shows a child's full name). */
function shortName_(full) {
  var p = String(full || '').trim().split(/\s+/);
  return p.length > 1 ? p[0] + ' ' + p[p.length - 1].charAt(0).toUpperCase() + '.' : (p[0] || 'Young author');
}

function share_(id) {
  if (!id) return '';
  DriveApp.getFileById(id).setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return id;
}

function libraryAdd_(key, book) {
  var f = getFiles(book.folder, book.author, book.title);
  var pdf = (f.paper.filter(function (x) { return / - book\.pdf$/i.test(x.name); })[0] || f.paper[0] || {}).id;
  var audio = (f.audio[0] || {}).id;
  var anim = (f.animation.filter(function (x) { return !/sample/i.test(x.name); })[0] || {}).id;
  var sample = (f.animation.filter(function (x) { return /sample/i.test(x.name); })[0] || {}).id;
  if (!pdf && !audio && !anim) return 'not on the website: no book files found in Drive';
  var row = [key, book.title, shortName_(book.author), book.age, new Date(), share_(pdf), share_(audio), share_(anim), share_(sample)];
  var sh = library_(), v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) if (v[i][0] === key) { sh.getRange(i + 1, 1, 1, row.length).setValues([row]); return 'updated on the website'; }
  sh.appendRow(row);
  return 'now on the website';
}

function libraryRemove_(key) {
  var sh = library_(), v = sh.getDataRange().getValues();
  for (var i = v.length - 1; i >= 1; i--) {
    if (v[i][0] !== key) continue;
    [5, 6, 7, 8].forEach(function (c) {
      if (v[i][c]) try { DriveApp.getFileById(v[i][c]).setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE); } catch (e) {}
    });
    sh.deleteRow(i + 1);
    return 'taken off the website';
  }
  return 'was not on the website';
}

/* ---------------- notices to the parent ---------------- */

function firstName_(full) { return String(full || '').trim().split(/\s+/)[0] || 'your child'; }

function notifyParent_(book, note) {
  var out = { email: 'no email on file', text: 'not sent' };
  var link = prop_('STUDIO_URL');
  var kid = firstName_(book.author), title = book.title || 'the book';
  if (book.email) {
    try {
      var body = 'Hello,\n\n' +
        'Thank you for sending ' + kid + '’s book "' + title + '" to Tiny Star. ' +
        'Before we can publish it, one thing needs fixing:\n\n' + note + '\n\n' +
        'Please open the Tiny Star Creator Studio on the same device, make the change, and tap Publish again.' +
        (link ? '\n' + link : '') + '\n\nIf you have questions, just reply to this email.\n\nThe Tiny Star team';
      var opt = { name: 'Tiny Star' };
      if (prop_('REPLY_TO')) opt.replyTo = prop_('REPLY_TO');
      MailApp.sendEmail(book.email, 'Tiny Star: please check "' + title + '"', body, opt);
      out.email = 'sent to ' + book.email;
    } catch (e) { out.email = 'not sent: ' + e.message; }
  }
  if (String(book.textOk).toLowerCase() === 'yes' && book.phone) {
    out.text = sendText_(book.phone, 'Tiny Star: ' + kid + '’s book "' + title + '" needs a small fix: ' + note.slice(0, 200) +
      (link ? ' Open the Creator Studio: ' + link : '') + ' Reply STOP to stop texts.');
  } else if (book.phone) {
    out.text = 'not sent: the parent did not agree to texts';
  } else {
    out.text = 'no mobile number on file';
  }
  return out;
}

/** Turns "(617) 555-0123" into "+16175550123". Numbers with a + are kept as they are. */
function e164_(p) {
  p = String(p || '').trim();
  if (p.charAt(0) === '+') return '+' + p.replace(/\D/g, '');
  var d = p.replace(/\D/g, '');
  if (d.length === 10) return '+1' + d;
  if (d.length === 11 && d.charAt(0) === '1') return '+' + d;
  return '';
}

function sendText_(phone, text) {
  var sid = prop_('TWILIO_SID'), token = prop_('TWILIO_TOKEN'), from = prop_('TWILIO_FROM');
  if (!sid || !token || !from) return 'not sent: text messages are not set up yet';
  var to = e164_(phone);
  if (!to) return 'not sent: the mobile number looks wrong';
  var res = UrlFetchApp.fetch('https://api.twilio.com/2010-04-01/Accounts/' + sid + '/Messages.json', {
    method: 'post', muteHttpExceptions: true,
    headers: { Authorization: 'Basic ' + Utilities.base64Encode(sid + ':' + token) },
    payload: { To: to, From: from, Body: text.slice(0, 600) }
  });
  var code = res.getResponseCode();
  if (code >= 200 && code < 300) return 'sent to ' + to;
  var msg = '';
  try { msg = JSON.parse(res.getContentText()).message; } catch (e) {}
  return 'not sent: ' + (msg || ('error ' + code));
}

/** Run once from the editor to allow Sheets, Drive, Mail and outside requests, and to check the settings. */
function setupCheck() {
  ['REVIEWERS', 'LOG_ID', 'REPLY_TO', 'STUDIO_URL'].forEach(function (k) {
    Logger.log(k + ': ' + (prop_(k) ? 'set' : 'MISSING'));
  });
  Logger.log('Text messages: ' + (prop_('TWILIO_SID') && prop_('TWILIO_TOKEN') && prop_('TWILIO_FROM') ? 'set' : 'not set (email only)'));
  var s = sheet_();
  Logger.log('Publishing Log OK: ' + s.ss.getName() + ' / ' + s.all.getName());
  if (!prop_('LIBRARY_ID')) {
    var lib = SpreadsheetApp.create('Tiny Star Website Library');
    DriveApp.getFileById(lib.getId()).moveTo(DriveApp.getFileById(s.ss.getId()).getParents().next());
    PropertiesService.getScriptProperties().setProperty('LIBRARY_ID', lib.getId());
  }
  var libFile = DriveApp.getFileById(prop_('LIBRARY_ID'));
  libFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);   // the website reads it
  library_();
  Logger.log('Website Library: ' + libFile.getUrl());
  Logger.log('>>> Put this ID in docs/library/config.js: ' + libFile.getId());
  Logger.log('Email quota left today: ' + MailApp.getRemainingDailyQuota());
}
