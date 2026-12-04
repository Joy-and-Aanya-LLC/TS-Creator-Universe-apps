/**
 * Tiny Star Creator Studio — Google Apps Script web app
 *
 * A copy of the Tiny Star Book Scanner (Tiny Star Publishing) plus Read aloud,
 * animation books and audiobooks. It saves into the same Drive folder as the scanner.
 *
 * Deploy this from the drmeng4u@gmail.com Google account:
 *   Deploy > New deployment > Web app
 *   Execute as: Me (drmeng4u@gmail.com)
 *   Who has access: Anyone
 *
 * Students open the web app link. When they tap Publish, the
 * interior PDF, cover PDF, preview PDF and publishing information sheet are
 * saved into the "Tiny Star Scanner App - Saved PDF and Publishing Sheets"
 * folder, sorted as Town > School > Author, and one row is added to the
 * "Tiny Star Publishing Log" spreadsheet: on the "All books" tab and on a
 * tab for that school.
 * Nobody needs a Claude account or edit access to the folder.
 */

// The shared folder owned by drmeng4u@gmail.com
var PARENT_ID = '1_z6b5usX1yeUbKU58rCFppv7jVqSYnCu';

// The scanner page itself: an .html file kept in the same Drive folder, so the
// app can be updated by replacing that one file (no need to edit this script).
var APP_FILE_NAME = 'Tiny Star Creator Studio - app.html';

var ADMIN_NAME = 'administration sheets'; // Publishing Log and temporary pieces live here
var APP_FOLDER_NAME = 'Tiny Star Creator Studio app'; // the app file lives in this folder inside "administration sheets"
var LOG_NAME = 'Tiny Star Publishing Log';
var TEMP_NAME = '_upload pieces (temporary)';

/* ---------------- page ---------------- */

function admin_() {
  return childFolder_(parent_(), ADMIN_NAME);
}

/** Newest file with this name: in "Tiny Star Creator Studio app", then "administration sheets", then the main folder. */
function findFile_(name) {
  var best = null;
  var folders = [admin_(), parent_()];
  var sub = admin_().getFoldersByName(APP_FOLDER_NAME);
  if (sub.hasNext()) folders.unshift(sub.next());
  folders.forEach(function (folder) {
    var it = folder.getFilesByName(name);
    while (it.hasNext()) {
      var f = it.next();
      if (!f.isTrashed() && (!best || f.getLastUpdated() > best.getLastUpdated())) best = f;
    }
  });
  return best;
}

function appFile_() {
  var f = findFile_(APP_FILE_NAME);
  if (!f) throw new Error('Put "' + APP_FILE_NAME + '" in the "' + APP_FOLDER_NAME + '" folder (inside "' + ADMIN_NAME + '") first.');
  return f;
}

/**
 * The app file is big (about 1.3 MB) because the sample pictures are inside it.
 * To keep the page small, the pictures are taken out here and sent separately
 * (tsAssets), and the app starts once they arrive. Errors show on the screen.
 * (Plain text search only, no patterns, so it is safe to copy and paste.)
 */
var SCRIPT_END_ = '</' + 'script>';

function splitApp_() {
  var html = appFile_().getBlob().getDataAsString('UTF-8');
  var a = { img: '{}', cp: '' };
  var s1 = html.indexOf('const IMG=');
  if (s1 >= 0) {
    var open1 = html.lastIndexOf('<script>', s1);
    var close1 = html.indexOf(SCRIPT_END_, s1);
    var body = html.slice(s1 + 10, close1).trim();
    if (body.charAt(body.length - 1) === ';') body = body.slice(0, -1);
    a.img = body;
    html = html.slice(0, open1) + '<script>var IMG={};' + SCRIPT_END_ + html.slice(close1 + SCRIPT_END_.length);
  }
  var key = "const CP_TPL='";
  var s2 = html.indexOf(key);
  if (s2 >= 0) {
    var e2 = html.indexOf("';", s2 + key.length);
    a.cp = html.slice(s2 + key.length, e2);
    html = html.slice(0, s2) + 'const CP_TPL=window.__CPTPL||"";' + html.slice(e2 + 2);
  }
  // The main app script waits (it is not run yet) until the pictures arrive.
  var k = html.lastIndexOf('<script>\n(function(){');
  if (k >= 0) html = html.slice(0, k) + '<script type="text/x-tinystar" id="tsMain">' + html.slice(k + 8);
  return { html: html, assets: a };
}

var BOOT_ = '<script>(function(){' +
  'function show(t){var d=document.getElementById("tsErr");if(!d){d=document.createElement("div");d.id="tsErr";' +
  'd.style.cssText="position:fixed;left:12px;right:12px;bottom:12px;z-index:99999;background:#fff6e0;color:#1b2152;' +
  'border-radius:12px;padding:12px 14px;font:15px/1.4 Arial,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.35)";document.body.appendChild(d)}' +
  'd.textContent=t}' +
  'window.onerror=function(m,s,l){show("Something went wrong: "+m+" (line "+l+"). Please send a screenshot to Tiny Star.")};' +
  'var note=document.createElement("div");note.id="tsLoad";note.textContent="Loading Tiny Star...";' +
  'note.style.cssText="position:fixed;left:0;right:0;top:45%;text-align:center;color:#ffc93c;font:22px Arial,sans-serif;z-index:5";' +
  'document.body.appendChild(note);' +
  'function boot(d){d=d||{};try{var m=JSON.parse(d.img||"{}");for(var k in m)IMG[k]=m[k];window.__CPTPL=d.cp||""}catch(e){show("Pictures did not load: "+e.message)}' +
  'note.remove();var src=document.getElementById("tsMain");if(!src){show("The app file looks incomplete. Please upload it again.");return}' +
  'var s=document.createElement("script");s.textContent=src.textContent;document.body.appendChild(s)}' +
  'google.script.run.withSuccessHandler(boot).withFailureHandler(function(e){show("Could not load the pictures: "+(e&&e.message||e));boot({})}).tsAssets();' +
  '})();' + SCRIPT_END_;

function doGet() {
  var html = splitApp_().html;
  var end = html.lastIndexOf('</body>');
  if (end >= 0) html = html.slice(0, end);
  html += BOOT_ + '</body></html>';
  return HtmlService.createHtmlOutput(html)
    .setTitle('Tiny Star Creator Studio')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * The same app can also run on its own web page (GitHub Pages), outside Google's frame,
 * so the microphone works. That page calls these functions through doPost.
 */
var API_ = { tsStart: tsStart, tsSaveFile: tsSaveFile, tsSavePiece: tsSavePiece,
  tsFinishFile: tsFinishFile, tsSaveSheet: tsSaveSheet, tsLog: tsLog };

function doPost(e) {
  var out;
  try {
    var req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var fn = API_[req.fn];
    if (!fn) throw new Error('Unknown action: ' + req.fn);
    out = { ok: true, result: fn.apply(null, req.args || []) };
  } catch (err) {
    out = { ok: false, error: String((err && err.message) || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/** Sends the sample pictures to the page. */
function tsAssets() {
  return splitApp_().assets;
}

/* ---------------- helpers ---------------- */

function cleanName_(s, fallback) {
  var bad = '\\/:*?"<>|', out = '';
  s = String(s || '');
  for (var i = 0; i < s.length; i++) out += bad.indexOf(s.charAt(i)) >= 0 ? '-' : s.charAt(i);
  out = out.split(/\s+/).join(' ').trim();
  return (out || fallback || 'Untitled').slice(0, 120);
}

function parent_() {
  return DriveApp.getFolderById(PARENT_ID);
}

function childFolder_(parent, name) {
  var it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

function trashByName_(folder, name) {
  var it = folder.getFilesByName(name);
  while (it.hasNext()) it.next().setTrashed(true);
}

/* ---------------- called from the page ---------------- */

/** Finds or makes the author's folder: Town > School > Author. */
function tsStart(info) {
  info = info || {};
  var town = cleanName_(info.town, 'Other town');
  var school = cleanName_(info.school, 'Other school');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var townFolder = childFolder_(parent_(), town);
    var schoolFolder = childFolder_(townFolder, school);
    var folder = childFolder_(schoolFolder, cleanName_(info.author, 'Young author'));
    return { id: folder.getId(), url: folder.getUrl(), name: folder.getName(), parentName: parent_().getName(),
      path: parent_().getName() + ' / ' + town + ' / ' + school + ' / ' + folder.getName() };
  } finally {
    lock.releaseLock();
  }
}

/** Saves a whole small file in one call (base64 text). Replaces a file with the same name.
 *  Also used for the animation book video and the audiobook. */
function tsSaveFile(folderId, name, mime, b64) {
  var folder = DriveApp.getFolderById(folderId);
  name = cleanName_(name, 'file.pdf');
  var blob = Utilities.newBlob(Utilities.base64Decode(b64), mime || 'application/pdf', name);
  trashByName_(folder, name);
  var f = folder.createFile(blob);
  return { id: f.getId(), url: f.getUrl(), size: f.getSize() };
}

/** Big files arrive in pieces. Each piece is kept for a moment as a temporary text file. */
function tsSavePiece(uploadId, index, b64) {
  var temp = childFolder_(admin_(), TEMP_NAME);
  var name = cleanName_(uploadId, 'up') + '.' + ('0000' + index).slice(-4);
  trashByName_(temp, name);
  temp.createFile(name, b64, 'text/plain');
  return true;
}

/** Joins the pieces into the real file, then removes the pieces. */
function tsFinishFile(folderId, uploadId, count, name, mime) {
  var temp = childFolder_(admin_(), TEMP_NAME);
  var id = cleanName_(uploadId, 'up');
  var parts = [];
  for (var i = 0; i < count; i++) {
    var it = temp.getFilesByName(id + '.' + ('0000' + i).slice(-4));
    if (!it.hasNext()) throw new Error('Missing piece ' + (i + 1) + ' of ' + count + '. Please tap Publish again.');
    var f = it.next();
    parts.push(f.getBlob().getDataAsString());
  }
  var saved = tsSaveFile(folderId, name, mime, parts.join(''));
  for (var j = 0; j < count; j++) trashByName_(temp, id + '.' + ('0000' + j).slice(-4));
  return saved;
}

/**
 * Makes the publishing information sheet as a Google Doc, once per book.
 * If it is already there (someone may have typed the ISBN into it), it is kept.
 * data = { title, intro, sections: [ {h, rows:[[label,value],...]} | {h, text} | {h, list:[...]} ], footer }
 */
function tsSaveSheet(folderId, docTitle, data) {
  var folder = DriveApp.getFolderById(folderId);
  docTitle = cleanName_(docTitle, 'Publishing Information');
  var existing = folder.getFilesByName(docTitle);
  if (existing.hasNext()) { var e = existing.next(); return { id: e.getId(), url: e.getUrl(), kept: true }; }

  var doc = DocumentApp.create(docTitle);
  var body = doc.getBody();
  body.appendParagraph(data.title || docTitle).setHeading(DocumentApp.ParagraphHeading.TITLE);
  if (data.intro) body.appendParagraph(data.intro);
  (data.sections || []).forEach(function (s) {
    body.appendParagraph(s.h || '').setHeading(DocumentApp.ParagraphHeading.HEADING2);
    if (s.rows) {
      var t = body.appendTable(s.rows.map(function (r) { return [String(r[0] || ''), String(r[1] || '')]; }));
      for (var i = 0; i < t.getNumRows(); i++) {
        var c = t.getRow(i).getCell(0);
        c.setBackgroundColor('#f6f3ff');
        c.editAsText().setBold(true);
        c.setWidth(170);
      }
    } else if (s.list) {
      s.list.forEach(function (x) { body.appendListItem(String(x)).setGlyphType(DocumentApp.GlyphType.NUMBER); });
    } else {
      body.appendParagraph(String(s.text || ''));
    }
  });
  if (data.footer) body.appendParagraph(data.footer).editAsText().setForegroundColor('#777777');
  var first = body.getChild(0);
  if (first.getType() === DocumentApp.ElementType.PARAGRAPH && first.asParagraph().getText() === '') first.removeFromParent();
  doc.saveAndClose();
  var file = DriveApp.getFileById(doc.getId());
  file.moveTo(folder);
  return { id: file.getId(), url: file.getUrl(), kept: false };
}

var LOG_HEADERS_ = ['Published at', 'Author', 'Book title', 'Instructed by', 'Author age', 'Town', 'School', 'State',
  'ISBN', 'Files saved', 'Files not saved', 'Folder', 'Publishing sheet', 'Status (for the publishing team)'];
// Added Dec 2026 for the Tiny Star review page. Always kept after the columns above, so older rows still line up.
var REVIEW_HEADERS_ = ['Book ID', 'Part', 'Parent email', 'Parent mobile', 'Text OK', 'Reviewed at', 'Reviewed by', 'Note to parent'];
var ALL_TAB_ = 'All books';

/** Puts the header row on a new tab. */
function setupTab_(sh) {
  var head = LOG_HEADERS_.concat(REVIEW_HEADERS_);
  sh.getRange(1, 1, 1, head.length).setValues([head]);
  sh.setFrozenRows(1);
  sh.getRange(1, 1, 1, head.length).setFontWeight('bold').setBackground('#fff6e0');
}

/** Adds the review columns (Book ID, Part, parent contact, review) to a tab that does not have them yet. */
function reviewCols_(sh) {
  var n = Math.max(sh.getLastColumn(), 1);
  var head = sh.getRange(1, 1, 1, n).getValues()[0];
  if (head.indexOf('Book ID') >= 0) return;
  var start = head.indexOf('Status (for the publishing team)') + 2;
  if (start < 2) start = n + 1;
  sh.getRange(1, start, 1, REVIEW_HEADERS_.length).setValues([REVIEW_HEADERS_])
    .setFontWeight('bold').setBackground('#fff6e0');
}

/** Older logs had no School column: add it after City, and call City "Town". */
function upgradeTab_(sh) {
  var n = sh.getLastColumn();
  if (n < 1) { setupTab_(sh); return; }
  var head = sh.getRange(1, 1, 1, n).getValues()[0];
  if (head.indexOf('School') >= 0) return;
  var city = head.indexOf('City');
  if (city < 0) return;
  sh.getRange(1, city + 1).setValue('Town');
  sh.insertColumnAfter(city + 1);
  sh.getRange(1, city + 2).setValue('School').setFontWeight('bold').setBackground('#fff6e0');
}

/** A tab name Google Sheets accepts, like "Wellesley - Hardy". */
function tabName_(town, school) {
  var name = cleanName_(town, 'Other town') + ' - ' + cleanName_(school, 'Other school');
  name = name.split('[').join('(').split(']').join(')').split("'").join('');
  return name.slice(0, 90);
}

function tab_(ss, name) {
  var sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); setupTab_(sh); }
  return sh;
}

/** Adds one row per publish to the "Tiny Star Publishing Log": on "All books" and on the school's tab. */
function tsLog(row) {
  row = row || {};
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var logFile = findFile_(LOG_NAME);
    var ss;
    if (logFile) {
      ss = SpreadsheetApp.open(logFile);
    } else {
      ss = SpreadsheetApp.create(LOG_NAME);
      DriveApp.getFileById(ss.getId()).moveTo(admin_());
    }
    var all = ss.getSheetByName(ALL_TAB_);
    if (!all) {
      all = ss.getSheets()[0];
      all.setName(ALL_TAB_);
      if (all.getLastRow() === 0) setupTab_(all); else upgradeTab_(all);
    }
    var values = [new Date(), row.author || '', row.title || '', row.teacher || '', row.age || '',
      row.city || '', row.school || '', row.state || '', row.isbn || '', row.saved || '', row.failed || '',
      row.folderUrl || '', row.sheetUrl || '', 'New',
      row.bookId || '', row.part || '', row.parentEmail || '', row.parentPhone || '', row.textOk || '', '', '', ''];
    reviewCols_(all);
    all.appendRow(values);
    var schoolTab = tab_(ss, tabName_(row.city, row.school));
    reviewCols_(schoolTab);
    schoolTab.appendRow(values);
    return ss.getUrl();
  } finally {
    lock.releaseLock();
  }
}

/** Run this once from the editor (Run button) to give the script permission to use Drive, Docs and Sheets. */
function setupCheck() {
  var p = parent_();
  Logger.log('Folder OK: ' + p.getName());
  Logger.log('App file OK: ' + appFile_().getName() + ' (' + appFile_().getSize() + ' bytes)');
  childFolder_(admin_(), TEMP_NAME);
  Logger.log('All set. Now click Deploy > New deployment.');
}
