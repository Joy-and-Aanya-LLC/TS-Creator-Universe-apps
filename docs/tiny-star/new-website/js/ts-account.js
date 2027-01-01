/* Tiny Star website: family account (Dec 23, 2026)
   Reading needs no account. A grown-up's account lets a young author keep a reading record and create.
   - The parent signs in with a link sent to their email (no password). Supabase Auth, publishable key only;
     the database's Row Level Security decides what each family can see.
   - First time: a short grown-up step for each young author: first name + last-name initial OR a pen name,
     and birth year + month (Joy, Dec 23). No school, town, grade or photo.
   - Reading record and My creations come from the account; Log out and Delete account work.
   - After sign-in the child lands on my-page.html; "My book is ready" opens Creator Studio (creator-studio-v9-ready)
     already signed in (a one-time code, 10 minutes, used once).
   book.html talks to this file through window.TSAcct. Nothing here logs emails or children's names.
   Loaded in <head> so it can read the sign-in link before the page's own router reads the address. */
(function () {
  'use strict';
  var URL0 = 'https://tcapttqgrawicidacnnn.supabase.co';
  var KEY = 'sb_publishable_OocJHcxJFy6SRFe1tCOzqQ_IGJRO3Vl';
  var SITE = new URL('../../', document.currentScript.src).href;
  var V5 = SITE + 'creator-studio-draw/';
  var NEW_BOOK = SITE + 'creator-studio-v9-ready/';
  var SK = 'ts.family.session', CK = 'ts.family.child';
  var CONSENT_V = '2026-12-23';
  var CONSENT = "I'm this young author's parent or guardian. Tiny Star may keep my child's author name, birth year and month, reading record and the books and drawings we upload, to show them to our family and, once we choose to publish and Tiny Star approves, on the Tiny Star website. I can delete our account any time.";
  var S = null, CHILD = null, KIDS = [], hooks = {};
  var lsGet = function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  var lsSet = function (k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  S = lsGet(SK); CHILD = lsGet(CK);

  /* ---------- the sign-in link lands here: #access_token=...&refresh_token=... ---------- */
  var JUST_IN = false, LINK_ERR = '';
  (function () {
    var h = location.hash || '';
    if (h.indexOf('access_token=') < 0 && h.indexOf('error_description=') < 0) return;
    var p = {}; h.slice(1).split('&').forEach(function (x) { var i = x.indexOf('='); if (i > 0) p[decodeURIComponent(x.slice(0, i))] = decodeURIComponent(x.slice(i + 1).replace(/\+/g, ' ')); });
    if (p.access_token && p.refresh_token) {
      S = { access_token: p.access_token, refresh_token: p.refresh_token, expires_at: Date.now() + (Number(p.expires_in) || 3600) * 1000 };
      lsSet(SK, S); JUST_IN = true;
    } else if (p.error_description) LINK_ERR = /expired|invalid/i.test(p.error_description) ? 'That sign-in link has run out. Please ask for a new one.' : 'That sign-in link did not work. Please ask for a new one.';
    /* a link that has run out may land on parents.html: the log-in page shows the message */
    if (LINK_ERR) { try { sessionStorage.setItem('ts.linkErr', LINK_ERR); } catch (e) {} }
    history.replaceState(null, '', location.pathname + location.search + (JUST_IN ? '#me' : ''));
  })();

  if (/\/account\.html$/.test(location.pathname)) { try { LINK_ERR = LINK_ERR || sessionStorage.getItem('ts.linkErr') || ''; sessionStorage.removeItem('ts.linkErr'); } catch (e) {} }

  /* ---------- Supabase over plain fetch ---------- */
  function j(r) { return r.json().catch(function () { return {}; }).then(function (b) { if (!r.ok) { var e = new Error(b.error || b.msg || b.message || ('HTTP ' + r.status)); e.status = r.status; e.code = b.code || b.error_code; throw e; } return b; }); }
  function keep(t) { S = { access_token: t.access_token, refresh_token: t.refresh_token, expires_at: Date.now() + (Number(t.expires_in) || 3600) * 1000, user: t.user || (S && S.user) }; lsSet(SK, S); }
  function fresh() {
    if (!S) return Promise.reject(new Error('signed out'));
    if (S.expires_at > Date.now() + 60000) return Promise.resolve();
    return fetch(URL0 + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: S.refresh_token }) })
      .then(j).then(keep, function (e) { if (e.status === 400 || e.status === 401) clearLocal(); throw e; });
  }
  function hdr(extra) { var h = { apikey: KEY, Authorization: 'Bearer ' + S.access_token, 'Content-Type': 'application/json' }; for (var k in (extra || {})) h[k] = extra[k]; return h; }
  function api(path, opt) {
    opt = opt || {};
    return fresh().then(function () {
      return fetch(URL0 + '/rest/v1/' + path, { method: opt.method || 'GET', headers: hdr(opt.headers), body: opt.body ? JSON.stringify(opt.body) : undefined });
    }).then(function (r) { if (r.status === 204 || (r.status === 201 && !/representation/.test((opt.headers || {}).Prefer || ''))) return null; return j(r); });
  }
  function me() { return fresh().then(function () { return fetch(URL0 + '/auth/v1/user', { headers: hdr() }).then(j); }).then(function (u) { S.user = { id: u.id, email: u.email }; lsSet(SK, S); return S.user; }); }

  /* ---------- family and young authors ---------- */
  var COLS = 'id,first_name,last_name,display_name,birth_year,birth_month,avatar,nickname';
  function ensureFamily() {
    return me().then(function (u) {
      return api('families?select=id&id=eq.' + u.id).then(function (rows) {
        if (rows && rows.length) return;
        return api('families', { method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' }, body: { id: u.id, parent_name: '', email: u.email } });
      });
    });
  }
  function loadKids() { return api('children?select=' + COLS + '&order=created_at').then(function (r) { KIDS = r || []; if (CHILD) CHILD = KIDS.filter(function (k) { return k.id === CHILD.id; })[0] || null; if (!CHILD && KIDS.length === 1) CHILD = KIDS[0]; lsSet(CK, CHILD); return KIDS; }); }
  function authorName(c) { return !c ? '' : c.display_name || ((c.first_name || '') + (c.last_name ? ' ' + c.last_name.slice(0, 1).toUpperCase() + '.' : '')); }
  function slugTag() { var a = new Uint8Array(3); crypto.getRandomValues(a); return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function addKid(d) {
    var first = d.pen ? d.pen : d.first, base = (first || 'author').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 20) || 'author';
    var body = { family_id: S.user.id, first_name: first.slice(0, 30), last_name: d.pen ? null : d.initial, display_name: d.pen ? d.pen.slice(0, 30) : null, birth_year: d.by, birth_month: d.bm, slug: base + '-' + slugTag() };
    var now = new Date(), age = now.getFullYear() - d.by - (now.getMonth() + 1 < d.bm ? 1 : 0); if (age >= 3 && age <= 17) body.age = age;
    return api('children', { method: 'POST', headers: { Prefer: 'return=representation' }, body: body }).then(function (rows) {
      var c = rows[0];
      return api('consents', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: { family_id: S.user.id, child_id: c.id, kind: 'coppa', granted: true, wording_version: CONSENT_V, details: { text: CONSENT } } })
        .then(function () { KIDS.push(c); CHILD = c; lsSet(CK, c); return c; });
    });
  }

  /* ---------- reading record ---------- */
  var pending = {}, timer = null;
  function pushReading() {
    timer = null; if (!S || !CHILD || !S.user) return;
    var rows = Object.keys(pending).filter(function (b) { return /^[A-Za-z0-9_-]{1,80}$/.test(b); }).map(function (b) { var r = pending[b]; return { child_id: CHILD.id, family_id: S.user.id, book: b, seconds: Math.max(0, Math.min(9999999, Math.round(r.s || 0))), last_page: Math.max(0, Math.min(500, r.p | 0)), finished: !!r.f, last_read_at: new Date(r.t || Date.now()).toISOString() }; });
    pending = {}; if (!rows.length) return;
    api('reading_log?on_conflict=child_id,book', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: rows }).catch(function () {});
  }
  function saveReading(reading) { if (!S || !CHILD) return; for (var b in reading) pending[b] = reading[b]; if (!timer) timer = setTimeout(pushReading, 8000); }
  function loadReading(local) {
    return api('reading_log?select=book,seconds,last_page,finished,last_read_at&child_id=eq.' + CHILD.id).then(function (rows) {
      var out = {}; for (var k in (local || {})) out[k] = local[k];
      (rows || []).forEach(function (r) { var t = Date.parse(r.last_read_at) || 0, l = out[r.book]; if (!l || (r.seconds || 0) >= (l.s || 0)) out[r.book] = { p: r.last_page, t: Math.max(t, l ? l.t || 0 : 0), s: r.seconds, f: r.finished || (l && l.f) }; });
      return out;
    });
  }

  /* ---------- My creations ---------- */
  function signed(paths) {
    if (!paths.length) return Promise.resolve({});
    return fresh().then(function () { return fetch(URL0 + '/storage/v1/object/sign/creations', { method: 'POST', headers: hdr(), body: JSON.stringify({ expiresIn: 3600, paths: paths }) }).then(j); })
      .then(function (list) { var m = {}; (list || []).forEach(function (x) { if (x.signedURL) m[x.path] = URL0 + '/storage/v1' + x.signedURL; }); return m; });
  }
  function loadCreations() {
    return api('creations?select=id,source_id,kind,title,page_count,cover_path,status,updated_at&child_id=eq.' + CHILD.id + '&order=updated_at.desc&limit=60').then(function (rows) {
      rows = rows || [];
      return signed(rows.map(function (r) { return r.cover_path; }).filter(Boolean)).then(function (m) {
        return rows.map(function (r) { return { id: r.id, type: r.kind, src: r.source_id, title: r.title || (r.kind === 'book' ? 'My book' : 'My drawing'), img: m[r.cover_path] || '', url: m[r.cover_path] || '#', status: r.status, pages: r.page_count }; });
      });
    });
  }

  /* ---------- Creator Studio hand-off ---------- */
  function studioUrl(base) {
    return api('rpc/studio_link_create', { method: 'POST', body: { p_child: CHILD ? CHILD.id : null } }).then(function (code) { return (base || NEW_BOOK) + '?link=' + encodeURIComponent(code); });
  }
  function isPhone() { return matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 820; }

  /* ---------- look: the website's starry blue and warm yellow ---------- */
  var CSS = '' +
    '.tsa{position:fixed;inset:0;z-index:2000;display:flex;align-items:center;justify-content:center;padding:18px;background:linear-gradient(180deg,rgba(12,58,186,.93),rgba(43,104,230,.93));backdrop-filter:blur(3px)}' +
    '.tsa[hidden]{display:none}' +
    '.tsa .card{position:relative;width:100%;max-width:440px;max-height:calc(100vh - 36px);overflow:auto;padding:26px 22px 22px;border-radius:28px;background:#fffaf0;border:4px solid #ffc93c;box-shadow:0 12px 0 rgba(0,0,0,.18);color:#1a2672;font-family:TSText,system-ui,sans-serif;text-align:center}' +
    '.tsa .bun{width:96px;height:96px;object-fit:contain;margin:-6px auto 4px;display:block}' +
    '.tsa h2{margin:0 0 6px;font:900 26px/1.15 TSTitle,TSText,system-ui,sans-serif;color:#14206b}' +
    '.tsa p{margin:6px 0;font-size:16px;line-height:1.45}' +
    '.tsa .x{position:absolute;top:10px;right:10px;width:40px;height:40px;border-radius:50%;border:0;background:#fff0c2;color:#14206b;font:900 22px/1 system-ui;cursor:pointer}' +
    '.tsa label.f{display:block;text-align:left;font-weight:800;font-size:15px;margin:12px 0 4px;color:#3b4472}' +
    '.tsa input[type=email],.tsa input[type=text],.tsa select{width:100%;box-sizing:border-box;min-height:50px;padding:0 14px;border-radius:16px;border:2.5px solid #eadfb6;background:#fff;font:700 17px TSText,system-ui,sans-serif;color:#1a2672}' +
    '.tsa input:focus,.tsa select:focus{outline:none;border-color:#ffb000;box-shadow:0 0 0 3px rgba(255,176,0,.25)}' +
    '.tsa .row{display:flex;gap:10px}.tsa .row>*{flex:1;min-width:0}' +
    '.tsa .opt{display:flex;gap:8px;margin-top:4px}.tsa .opt label{flex:1;display:flex;align-items:center;gap:8px;padding:10px;border-radius:16px;border:2.5px solid #eadfb6;background:#fff;font-weight:800;font-size:15px;cursor:pointer;text-align:left}' +
    '.tsa .opt label.on{border-color:#ffb000;background:#fff6d6}.tsa .opt input{accent-color:#ff8a00;width:20px;height:20px;flex:none}' +
    '.tsa .agree{display:flex;gap:10px;align-items:flex-start;text-align:left;margin:14px 0 4px;font-size:13.5px;line-height:1.4;font-weight:700}.tsa .agree input{width:22px;height:22px;flex:none;accent-color:#ff8a00;margin-top:1px}' +
    '.tsa .go{display:flex;align-items:center;justify-content:center;width:100%;min-height:54px;margin-top:16px;border-radius:999px;border:2px solid #ffd45c;background:linear-gradient(180deg,#ff9a2e,#ff6a00 60%,#ff5a00);color:#fff;font:900 19px TSTitle,TSText,system-ui,sans-serif;box-shadow:0 5px 0 rgba(214,90,0,.45);cursor:pointer;text-decoration:none}' +
    '.tsa .go:disabled{opacity:.6;cursor:wait}.tsa .go2{background:#fff;color:#1a2672;border:2.5px solid #3a5fd0;box-shadow:0 4px 0 rgba(26,38,114,.2)}' +
    '.tsa .go.red{background:linear-gradient(180deg,#ff6b5a,#e0412e);border-color:#ffb3a8;box-shadow:0 5px 0 rgba(150,30,20,.4)}' +
    '.tsa .msg{min-height:22px;margin-top:10px;font-weight:800;color:#c2410c}' +
    '.tsa .fine{font-size:13px;color:#59618f}.tsa .qr{display:block;margin:12px auto;width:230px;height:230px;padding:10px;background:#fff;border-radius:18px;border:3px solid #ffc93c}' +
    '.tsa .kid{display:flex;align-items:center;gap:12px;width:100%;margin-top:10px;padding:10px 14px;border-radius:18px;border:2.5px solid #eadfb6;background:#fff;font:800 18px TSText,system-ui,sans-serif;color:#1a2672;cursor:pointer;text-align:left}' +
    '.tsa .kid img{width:48px;height:48px;border-radius:50%;background:#e6f0ff;object-fit:cover}.tsa .kid:hover{border-color:#ffb000}';
  var box = null;
  function el() {
    if (box) return box;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    box = document.createElement('div'); box.className = 'tsa'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.addEventListener('click', function (e) { if (e.target === box || e.target.closest('[data-x]')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box && !box.hidden) close(); });
    document.body.appendChild(box); return box;
  }
  var onClose = null;
  function show(html, after) { var b = el(); b.innerHTML = '<div class="card"><button type="button" class="x" data-x aria-label="Close">×</button><img class="bun" src="mypage/bunny.webp" alt="">' + html + '</div>'; b.hidden = false; document.documentElement.style.overflow = 'hidden'; if (after) after(b); var f = b.querySelector('input,select,.go:not(.red)'); if (f) setTimeout(function () { f.focus(); }, 50); }
  function close() { if (box) box.hidden = true; document.documentElement.style.overflow = ''; var c = onClose; onClose = null; if (c) c(); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(id) { return document.getElementById(id); }

  /* The link in the email carries its own door, because it may open in another browser (Joy, Dec 31, 2026):
     the parents' door comes back to parents.html, the kids' door to account.html, which opens the child's page.
     Supabase only accepts plain page addresses here (no ?...). */
  function backTo() {
    var acc = /\/account\.html$/.test(location.pathname), kids = document.documentElement.classList.contains('kids');
    return acc && !kids ? new URL('parents.html', location.href).href : location.origin + location.pathname;
  }

  /* ---------- screens ---------- */
  function emailStep(mode) {
    var reg = mode !== 'login';
    show('<h2>' + (reg ? 'A grown-up signs up' : 'Welcome back!') + '</h2><p>' + (reg ? 'Reading is free for everyone. With a family account, your young author can keep a reading record and publish their own books.' : 'Type the grown-up\'s email. We\'ll send a sign-in link.') + '</p>' +
      '<form id="tsaEm" novalidate><label class="f" for="tsaE">Grown-up\'s email</label><input id="tsaE" type="email" autocomplete="email" inputmode="email" maxlength="254" placeholder="parent@example.com">' +
      '<button class="go" type="submit">' + (reg ? 'Send my sign-up link' : 'Send my sign-in link') + '</button><p class="msg" id="tsaM" role="status">' + esc(LINK_ERR) + '</p></form>' +
      '<p class="fine">No password. ' + (reg ? 'Already have an account? <a href="#" id="tsaSw">Log in</a>' : 'New here? <a href="#" id="tsaSw">Sign up</a>') + '</p>', function () {
        LINK_ERR = '';
        $('tsaSw').onclick = function (e) { e.preventDefault(); emailStep(reg ? 'login' : 'register'); };
        $('tsaEm').onsubmit = function (e) {
          e.preventDefault(); var em = $('tsaE').value.trim().toLowerCase(), m = $('tsaM'), b = e.target.querySelector('.go');
          if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { m.textContent = 'Please check the email address.'; $('tsaE').focus(); return; }
          b.disabled = true; m.textContent = '';
          fetch(URL0 + '/auth/v1/otp?redirect_to=' + encodeURIComponent(backTo()), { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: em, create_user: reg }) })
            .then(j).then(function () {
              show('<h2>Check your email!</h2><p>We sent a link to <b>' + esc(em) + '</b>. Open it on this device to finish.</p><p class="fine">It can take a minute. Look in Spam too.</p><button class="go go2" type="button" data-x>OK</button>');
            }, function (er) {
              b.disabled = false;
              m.textContent = /database error|invite only/i.test(er.message) ? 'Tiny Star is in testing and open by invitation for now. Please write to joy@thetinystar.com.' : er.status === 429 ? 'We sent a lot of emails just now. Please wait a minute and try again.' : (/signups not allowed|otp_disabled|user not found/i.test(er.message + ' ' + (er.code || '')) ? 'We could not find an account for that email. Tap Sign up below.' : 'Something went wrong. Please try again.');
            });
        };
      });
  }
  function kidStep(done) {
    var y = new Date().getFullYear(), years = '', months = '';
    for (var i = y - 3; i >= y - 18; i--) years += '<option>' + i + '</option>';
    ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].forEach(function (n, i) { months += '<option value="' + (i + 1) + '">' + n + '</option>'; });
    show('<h2>Your young author</h2><p>A grown-up fills this in once.</p><form id="tsaK" novalidate>' +
      '<label class="f">Author name on Tiny Star</label><div class="opt"><label class="on"><input type="radio" name="nk" value="real" checked>First name + last initial</label><label><input type="radio" name="nk" value="pen">Pen name</label></div>' +
      '<div class="row" id="tsaReal"><div><label class="f" for="tsaF">First name</label><input id="tsaF" type="text" maxlength="20" autocomplete="off" placeholder="Vera"></div><div style="flex:0 0 110px"><label class="f" for="tsaI">Last initial</label><input id="tsaI" type="text" maxlength="1" autocomplete="off" placeholder="M" style="text-transform:uppercase"></div></div>' +
      '<div id="tsaPen" hidden><label class="f" for="tsaP">Pen name</label><input id="tsaP" type="text" maxlength="30" autocomplete="off" placeholder="Star Writer"></div>' +
      '<div class="row"><div><label class="f" for="tsaY">Birth year</label><select id="tsaY"><option value="">Year</option>' + years + '</select></div><div><label class="f" for="tsaMo">Birth month</label><select id="tsaMo"><option value="">Month</option>' + months + '</select></div></div>' +
      '<p class="fine" style="text-align:left">The birth year and month stay private. We never ask for a school or town.</p>' +
      '<label class="agree"><input type="checkbox" id="tsaA"><span>' + esc(CONSENT) + ' <a href="parents-privacy-notice.html" target="_blank" rel="noopener">Parents\' privacy notice</a></span></label>' +
      '<button class="go" type="submit">Next</button><p class="msg" id="tsaM" role="status"></p></form>', function () {
        var sync = function () { var pen = document.querySelector('input[name="nk"]:checked').value === 'pen'; $('tsaReal').hidden = pen; $('tsaPen').hidden = !pen; document.querySelectorAll('.tsa .opt label').forEach(function (l) { l.classList.toggle('on', l.querySelector('input').checked); }); };
        document.querySelectorAll('input[name="nk"]').forEach(function (r) { r.onchange = sync; });
        $('tsaK').onsubmit = function (e) {
          e.preventDefault(); var m = $('tsaM'), pen = document.querySelector('input[name="nk"]:checked').value === 'pen';
          var d = { pen: pen ? $('tsaP').value.trim().replace(/[^A-Za-z0-9 ]+/g, '').replace(/\s+/g, ' ') : '', first: $('tsaF').value.trim().split(/\s+/)[0].replace(/[^A-Za-z\-']/g, ''), initial: $('tsaI').value.replace(/[^A-Za-z]/g, '').slice(0, 1).toUpperCase(), by: +$('tsaY').value, bm: +$('tsaMo').value };
          var miss = pen ? (!d.pen && ['tsaP', 'Please type a pen name (letters and numbers).']) : (!d.first && ['tsaF', 'Please type the first name.']) || (!d.initial && ['tsaI', 'Please type the first letter of the last name.']);
          miss = miss || (!d.by && ['tsaY', 'Please choose the birth year.']) || (!d.bm && ['tsaMo', 'Please choose the birth month.']) || (!$('tsaA').checked && ['tsaA', 'A grown-up needs to tick the box.']);
          if (miss) { m.textContent = miss[1]; $(miss[0]).focus(); return; }
          var b = e.target.querySelector('.go'); b.disabled = true; m.textContent = '';
          addKid(d).then(function (c) { onClose = null; close(); if (done) done(c); }, function () { b.disabled = false; m.textContent = 'We could not save that. Please try again.'; });
        };
      });
  }
  function pickKid(done) {
    show('<h2>Who is reading?</h2>' + KIDS.map(function (k) { return '<button type="button" class="kid" data-k="' + k.id + '"><img src="mypage/bunny-' + ('0' + (((k.avatar || 1) - 1) % 22 + 1)).slice(-2) + '.webp" alt="">' + esc(k.nickname || authorName(k)) + '</button>'; }).join('') +
      '<button type="button" class="go go2" id="tsaAdd">+ Add a young author</button>', function (b) {
        b.querySelectorAll('[data-k]').forEach(function (x) { x.onclick = function () { CHILD = KIDS.filter(function (k) { return k.id === x.dataset.k; })[0]; lsSet(CK, CHILD); onClose = null; close(); if (done) done(CHILD); }; });
        $('tsaAdd').onclick = function () { kidStep(done); };
      });
  }
  function qrStep(url) {
    var q = window.qrcode ? window.qrcode(0, 'M') : null; if (q) { q.addData(url); q.make(); }
    show('<h2>Scan to Create</h2><p>A grown-up scans this with a phone. The app opens already signed in, and your book comes back here to My creations.</p>' +
      (q ? '<img class="qr" alt="QR code for Creator Studio" src="' + q.createDataURL(6, 8) + '">' : '') +
      '<p class="fine">This code works once and runs out in 10 minutes.</p><a class="go go2" href="' + esc(url) + '" target="_blank" rel="noopener">Open on this computer instead</a>');
  }

  /* ---------- what book.html calls ---------- */
  var ready = new Promise(function (res) {
    if (!S) return res(null);
    ensureFamily().then(loadKids).then(function () { res(CHILD); }, function () { res(null); });
  });
  window.TSAcct = {
    ready: ready,
    justSignedIn: function () { return JUST_IN; },
    signedIn: function () { return !!S; },
    child: function () { return CHILD; },
    kids: function () { return KIDS.slice(); },
    authorName: authorName,
    on: function (name, fn) { hooks[name] = fn; },
    backTo: backTo,
    open: function (mode) { if (LINK_ERR) mode = mode || 'login'; emailStep(mode); },
    linkError: function () { return LINK_ERR; },
    /* after sign-in: make sure a young author is chosen; done(child) */
    needChild: function (done) { ready.then(function () { if (!S) return; if (CHILD) return done(CHILD); if (KIDS.length) pickKid(done); else kidStep(done); }); },
    setAvatar: function (b, n) { if (!S || !CHILD) return Promise.resolve(); var body = { avatar: Math.max(1, Math.min(60, b | 0)), nickname: String(n || '').replace(/[^A-Za-z0-9 ]+/g, '').slice(0, 40) || null }; CHILD.avatar = body.avatar; CHILD.nickname = body.nickname; lsSet(CK, CHILD); return api('children?id=eq.' + CHILD.id, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: body }).catch(function () {}); },
    saveReading: saveReading,
    flushReading: pushReading,
    loadReading: function (local) { return S && CHILD ? loadReading(local).catch(function () { return local; }) : Promise.resolve(local); },
    loadCreations: function () { return S && CHILD ? loadCreations().catch(function () { return null; }) : Promise.resolve(null); },
    loadStats: function () {
      if (!S || !CHILD) return Promise.resolve(null);
      return api('studio_time?select=seconds&child_id=eq.' + CHILD.id).then(function (rows) { return { createSec: (rows || []).reduce(function (a, r) { return a + (r.seconds || 0); }, 0) }; }).catch(function () { return null; });
    },
    switchKid: function (done) { ready.then(function () { if (S) pickKid(done); }); },
    /* ---------- For Parents page (parents.html, Dec 30, 2026) ----------
       Every "yes" and every improvement note is a new row in consents; nothing is overwritten, so the family keeps its history.
       A row with details.creation_id is about one book: granted = approved, not granted = needs changes (details.note). */
    parent: {
      email: function () { return (S && S.user && S.user.email) || ''; },
      load: function () {
        var fam = 'family_id=eq.' + S.user.id;
        return Promise.all([
          api('creations?select=id,child_id,source_id,title,page_count,cover_path,files,status,updated_at&kind=eq.book&' + fam + '&order=updated_at.desc&limit=100'),
          api('consents?select=child_id,kind,granted,details,wording_version,created_at&' + fam + '&order=created_at.desc&limit=500'),
          /* Amazon and Lulu addresses; the column comes with tools/supabase/parents_page.sql */
          api('creations?select=id,store_links&kind=eq.book&' + fam + '&limit=100').then(function (z) { return z || []; }, function () { return []; })
        ]).then(function (r) { return signed(r[0].map(function (b) { return b.cover_path; }).filter(Boolean)).then(function (m) { r[0].forEach(function (b) { b.img = m[b.cover_path] || ''; b.stores = (r[2].filter(function (z) { return z.id === b.id; })[0] || {}).store_links || {}; }); return { books: r[0], consents: r[1] }; }); });
      },
      /* My Kids' Portfolio: every book and drawing of the family, newest first */
      works: function () {
        return api('creations?select=id,child_id,kind,title,cover_path,files,created_at,made_on,age_at_upload&family_id=eq.' + S.user.id + '&order=created_at.desc&limit=500').then(function (L) {
          L = L || [];
          return signed(L.map(function (x) { return x.cover_path; }).filter(Boolean)).then(function (m) { L.forEach(function (x) { x.img = m[x.cover_path] || ''; }); return L; });
        });
      },
      /* one family email, many children: first name + initial (or pen name) and birth year + month */
      addChild: function (done) { kidStep(done); },
      /* Scan My Kids' Art: creator-studio-art (the parents' copy of Publish My Drawing), already signed in for this child */
      scan: function (child) { return api('rpc/studio_link_create', { method: 'POST', body: { p_child: child } }).then(function (code) { return SITE + 'creator-studio-art/?link=' + encodeURIComponent(code); }); },
      madeOn: function (x, day) { return api('creations?id=eq.' + x.id, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: { made_on: day } }); },
      removeArt: function (x) {
        return api('creations?id=eq.' + x.id + '&kind=eq.drawing', { method: 'DELETE', headers: { Prefer: 'return=minimal' } }).then(function () {
          var dir = (x.cover_path || '').replace(/[^\/]+$/, ''); if (!dir) return;
          return fetch(URL0 + '/storage/v1/object/creations', { method: 'DELETE', headers: hdr(), body: JSON.stringify({ prefixes: [x.cover_path].concat((x.files || []).map(function (f) { return dir + f; })) }) }).catch(function () {});
        });
      },
      /* the page link for the family: one secret code for each child, made when the parent presses Share (tools/supabase/page_share.sql) */
      share: function (child) {
        var q = 'page_shares?select=code&child_id=eq.' + child, get = function () { return api(q).then(function (r) { return r && r[0] && r[0].code; }); };
        return get().then(function (c) { return c || api('page_shares', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: { child_id: child, family_id: S.user.id } }).then(get); }).then(function (c) { return SITE + 'new-website/family.html?c=' + c; });
      },
      unshare: function (child) { return api('page_shares?child_id=eq.' + child, { method: 'DELETE', headers: { Prefer: 'return=minimal' } }); },
      pages: function (b) {
        var dir = (b.cover_path || '').replace(/[^\/]+$/, ''), L = (Array.isArray(b.files) ? b.files : []).filter(function (f) { return typeof f === 'string'; }).map(function (f) { return dir + f; });
        return signed(L).then(function (m) { return L.map(function (p) { return m[p]; }).filter(Boolean); });
      },
      say: function (kind, child, yes, version, details) {
        return api('consents', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: { family_id: S.user.id, child_id: child, kind: kind, granted: yes, wording_version: version, details: details || {} } });
      },
      approve: function (b, v) { return window.TSAcct.parent.say('publish', b.child_id, true, v, { creation_id: b.id, title: b.title, pages: b.page_count }); },
      /* back to the family: it leaves Tiny Star's waiting list until the child presses Publish again */
      improve: function (b, note, v) {
        return api('creations?id=eq.' + b.id, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: { status: 'private' } })
          .then(function () { return window.TSAcct.parent.say('publish', b.child_id, false, v, { creation_id: b.id, title: b.title, note: note }); });
      },
      stores: function (b, links) { return api('creations?id=eq.' + b.id, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: { store_links: links } }); },
      notes: function (child) { return api('consents?select=granted,details,created_at&kind=eq.publish&child_id=eq.' + child + '&order=created_at.desc&limit=200'); },
      video: function (b, file) {
        var ext = (file.name.match(/\.(mp4|mov|webm)$/i) || ['', 'mp4'])[1].toLowerCase(), path = S.user.id + '/' + b.id + '-' + Date.now() + '.' + ext;
        return fresh().then(function () { var h = hdr(); h['Content-Type'] = file.type || 'video/mp4'; return fetch(URL0 + '/storage/v1/object/videos/' + path, { method: 'POST', headers: h, body: file }).then(j); }).then(function () { return path; });
      }
    },
    /* ---------- the icon on the parent's Home Screen (app.html, Dec 31, 2026) ---------- */
    app: {
      code: function () { return api('rpc/studio_link_create', { method: 'POST', body: { p_child: null } }); },
      key: function (code) {
        return fetch(URL0 + '/functions/v1/studio-link', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ code: code }) }).then(j).then(function (r) { return verify('magiclink', r.token_hash); });
      },
      email: function (em) { return fetch(URL0 + '/auth/v1/otp?redirect_to=' + encodeURIComponent(new URL('account.html', location.href).href), { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: em, create_user: false }) }).then(j); },
      /* the link from the email, copied: read its token, never open the address */
      paste: function (t) {
        var u; try { u = new URL(String(t).trim()); } catch (e) { return Promise.reject(new Error('not a link')); }
        var h = u.searchParams.get('token_hash') || u.searchParams.get('token'), k = u.searchParams.get('type') || 'magiclink';
        if (u.origin !== URL0 || !h || !/^(magiclink|signup|email)$/.test(k)) return Promise.reject(new Error('not our link'));
        return verify(k, h);
      }
    },
    studioUrl: studioUrl,
    publishBook: function () {
      /* Joy (Dec 25): the child's own page, then the Studio, already signed in */
      location.href = 'my-page.html#book';
    },
    publishDrawing: function () { window.open(V5, '_blank', 'noopener'); },
    logOut: function (to) {
      var t = S && S.access_token;
      if (t) fetch(URL0 + '/auth/v1/logout', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + t } }).catch(function () {});
      clearLocal(); location.replace(to || location.pathname);
    },
    deleteAccount: function () {
      show('<h2>Delete this family account?</h2><p>This deletes every young author in the family, their reading record, and all the books, drawings and videos saved here. It can\'t be undone.</p><button class="go red" type="button" id="tsaDel" style="border-image-source:url(../assets/crayon-pill-cream.webp)!important">Yes, delete everything</button><button class="go go2" type="button" data-x>Keep my account</button><p class="msg" id="tsaM" role="status"></p>', function () {
        $('tsaDel').onclick = function () {
          var b = this, m = $('tsaM'); b.disabled = true;
          fresh().then(function () { return fetch(URL0 + '/functions/v1/delete-account', { method: 'POST', headers: hdr(), body: JSON.stringify({ confirm: 'DELETE' }) }).then(j); })
            .then(function () { clearLocal(); show('<h2>Your account is deleted</h2><p>Thank you for reading and creating with Tiny Star. You can still read every book.</p><button class="go" type="button" id="tsaOk">OK</button>', function () { $('tsaOk').onclick = function () { location.replace(location.pathname); }; }); },
              function (e) { b.disabled = false; m.textContent = e.status === 409 ? e.message : 'We could not delete the account just now. Please try again.'; });
        };
      });
    }
  };
  function verify(type, hash) { return fetch(URL0 + '/auth/v1/verify', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ type: type, token_hash: hash }) }).then(j).then(function (t) { if (!t.access_token) throw new Error('no session'); S = null; keep(t); }); }
  function clearLocal() { S = null; CHILD = null; KIDS = []; lsSet(SK, null); lsSet(CK, null); ['tsAvatar', 'tsCreations', 'tsReading', 'tsSavedBooks', 'tsArt.acct'].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} }); }
})();
