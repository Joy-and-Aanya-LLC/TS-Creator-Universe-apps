/* Tiny Star — parent Log In & Sign Up (account.html)
   Passwordless: the parent types an email and gets a sign-in link (Supabase Auth magic link).
   Uses only the Supabase publishable (anon) key; Row Level Security in the database decides
   what each parent can read and change. Nothing here writes emails, phone numbers or
   children's names to the console or to analytics. */
(function () {
  'use strict';
  var CFG = window.TS_CONFIG || {};
  var SITE = window.TS_SITE || {};
  var TXT = window.TS_CONSENT || {};
  var KEY = 'ts.parent.session';
  var S = null;             // the session
  var DATA = null;          // { family, kids, consents }
  var MSG = { login: '', signup: '', family: '' };
  var SENT = { login: false, signup: false };

  /* ---------- small helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function store(v) { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch (e) {} }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function ready() { return !!(CFG.supabaseUrl && CFG.supabaseAnonKey) && SITE.accountsLive !== false; }
  function returnUrl() { return location.origin + location.pathname; }
  function randomTag() {
    var a = new Uint8Array(3); crypto.getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }

  /* ---------- Supabase Auth (REST) ---------- */
  function friendly(status, body) {
    var code = (body && (body.error_code || body.code)) || '';
    var text = ((body && (body.msg || body.message || body.error_description)) || '').toLowerCase();
    if (status === 429 || code === 'over_email_send_rate_limit') return 'We sent a lot of emails just now. Please wait a minute and try again.';
    if (code === 'otp_disabled' || text.indexOf('signups not allowed') >= 0) return 'We could not find a family account for that email. Please use Sign Up below.';
    if (code === 'email_address_invalid' || text.indexOf('invalid') >= 0 && text.indexOf('email') >= 0) return 'Please check the email address.';
    return 'Something went wrong. Please try again in a moment.';
  }
  function auth(path, body, token) {
    var h = { apikey: CFG.supabaseAnonKey, 'Content-Type': 'application/json' };
    if (token) h.Authorization = 'Bearer ' + token;
    return fetch(CFG.supabaseUrl + '/auth/v1/' + path, { method: body ? 'POST' : 'GET', headers: h, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok) { var e = new Error(friendly(r.status, j)); e.status = r.status; throw e; }
          return j;
        });
      });
  }
  function keep(j) {
    S = { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Date.now() + (Number(j.expires_in) || 3600) * 1000, user: j.user || (S && S.user) };
    store(S);
  }
  function fresh() {
    if (!S || S.expires_at > Date.now() + 60000) return Promise.resolve();
    return auth('token?grant_type=refresh_token', { refresh_token: S.refresh_token })
      .then(keep, function () { S = null; store(null); });
  }
  function sendLink(email, createUser, parentName) {
    var body = { email: email, create_user: createUser };
    if (createUser) body.data = { parent_name: parentName || '' };
    return auth('otp?redirect_to=' + encodeURIComponent(returnUrl()), body);
  }

  /* ---------- database (PostgREST) ---------- */
  function api(path, opt) {
    opt = opt || {};
    return fresh().then(function () {
      if (!S) throw new Error('Please sign in again.');
      var h = { apikey: CFG.supabaseAnonKey, Authorization: 'Bearer ' + S.access_token, 'Content-Type': 'application/json' };
      Object.keys(opt.headers || {}).forEach(function (k) { h[k] = opt.headers[k]; });
      return fetch(CFG.supabaseUrl + '/rest/v1/' + path, { method: opt.method || 'GET', headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined });
    }).then(function (r) {
      if (r.status === 401) { S = null; store(null); throw new Error('Please sign in again.'); }
      if (!r.ok) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          // database rules raise short, safe messages (P0001); anything else gets a plain message
          throw new Error(j.code === 'P0001' && j.message ? j.message : 'We could not save that. Please try again.');
        });
      }
      return r.status === 204 || r.status === 201 && !(opt.headers && /representation/.test(opt.headers.Prefer || '')) ? null : r.json();
    });
  }
  function uid() { return S.user.id; }

  function ensureFamily() {
    return api('families?select=id,parent_name,phone&id=eq.' + uid()).then(function (rows) {
      if (rows && rows.length) return rows[0];
      var meta = (S.user && S.user.user_metadata) || {};
      return api('families', {
        method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
        body: { id: uid(), parent_name: String(meta.parent_name || '').slice(0, 60), email: S.user.email }
      }).then(function () { return { id: uid(), parent_name: meta.parent_name || '', phone: null }; });
    });
  }
  function loadAll() {
    return ensureFamily().then(function (family) {
      return Promise.all([
        api('children?select=id,first_name,display_name,age,slug,passport_public&order=created_at'),
        api('my_consents?select=child_id,kind,granted')
      ]).then(function (r) { DATA = { family: family, kids: r[0] || [], consents: r[1] || [] }; });
    });
  }
  function consentOn(kind, childId) {
    var c = (DATA.consents || []).filter(function (x) { return x.kind === kind && (x.child_id || null) === (childId || null); })[0];
    return !!(c && c.granted);
  }
  function saveConsent(kind, granted, childId) {
    return api('consents', {
      method: 'POST', headers: { Prefer: 'return=minimal' },
      body: { family_id: uid(), child_id: childId || null, kind: kind, granted: !!granted, wording_version: TXT.version, details: { text: TXT[kind] } }
    });
  }

  /* ---------- look ---------- */
  var BTN = 'display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 24px;border-radius:999px;background:linear-gradient(180deg,#ff9a2e 0%,#ff6a00 55%,#ff5a00 100%);border:1.5px solid #ffd45c;color:#fff;font:900 18px Fraunces,Georgia,serif;text-decoration:none;box-shadow:0 4px 0 rgba(214,90,0,.45);cursor:pointer';
  var BTN2 = 'display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 20px;border-radius:999px;background:#fff;border:2px solid #3a5fd0;color:#1a2672;font:800 16px Nunito,sans-serif;text-decoration:none;cursor:pointer';
  var P = 'margin:0 0 12px;font-weight:700;font-size:17px;line-height:1.6;color:#2c3a85';
  var SMALL = 'margin:8px 0 0;font-weight:700;font-size:14px;line-height:1.5;color:#4a5590';
  var CHECK = 'display:flex;gap:10px;align-items:flex-start;font-weight:700;font-size:15px;line-height:1.5;color:#16236b;margin:10px 0';
  var BOX = 'width:22px;height:22px;flex:none;margin-top:2px;accent-color:#ff6a00';
  function note(text, bad) {
    return text ? '<p role="status" style="' + SMALL + ';color:' + (bad ? '#c2410c' : '#1f4fd1') + '">' + esc(text) + '</p>' : '';
  }
  function checkEmail(where) {
    return '<p class="serif" style="margin:0 0 8px;font-weight:900;font-size:24px;color:#16236b">Check your email ✉️</p>' +
      '<p style="' + P + '">We just sent you a sign-in link. Open it to come right back here, signed in. No password needed.</p>' +
      '<p style="' + SMALL + '">Didn’t see it? Look in your spam folder, or <button type="button" data-again="' + where + '" style="border:0;background:none;padding:0;color:#1f4fd1;font:800 14px Nunito,sans-serif;text-decoration:underline;cursor:pointer">send it again</button>.</p>';
  }

  /* ---------- signed out ---------- */
  function drawLogin() {
    var el = $('ts-login-slot'); if (!el) return;
    if (!ready()) {
      el.innerHTML = '<p style="' + P + '">Parent sign-in is coming soon. Need help? <a href="contact.html">Contact us</a>.</p>';
      return;
    }
    if (SENT.login) { el.innerHTML = checkEmail('login'); return; }
    el.innerHTML =
      '<p style="' + P + '">Welcome back! Type your email and we’ll send you a sign-in link. No password needed.</p>' +
      '<form id="ts-login-form" novalidate style="display:flex;flex-direction:column;gap:12px;max-width:460px">' +
      '<label class="ts-field">Parent email<input id="ts-login-email" type="email" autocomplete="email" required></label>' +
      '<div><button type="submit" class="ts-btn" style="' + BTN + '">Email me a sign-in link</button></div></form>' +
      note(MSG.login, true);
  }
  function drawSignup() {
    var el = $('ts-signup-slot'); if (!el) return;
    var programs = '<a href="programs.html" class="ts-btn" style="' + BTN2 + '">Choose a Program</a>';
    if (!ready()) {
      el.innerHTML = '<p style="' + P + '">New to Tiny Star? Create your family account and we’ll get you set up.</p>' +
        '<div style="display:flex;flex-wrap:wrap;gap:12px">' +
        (SITE.familyFormUrl ? '<a href="' + esc(SITE.familyFormUrl) + '" target="_blank" rel="noopener" class="ts-btn" style="' + BTN + '">Create Family Account</a>' : '') +
        programs + '</div>';
      return;
    }
    if (SENT.signup) { el.innerHTML = checkEmail('signup'); return; }
    el.innerHTML =
      '<p style="' + P + '">New to Tiny Star? Create a free family account. You’re the grown-up in charge: you add each young author after you sign in. Children never need their own email.</p>' +
      '<form id="ts-signup-form" novalidate style="display:flex;flex-direction:column;gap:12px;max-width:460px">' +
      '<label class="ts-field">Your first name <span style="font-weight:700;color:#4a5590">(optional)</span><input id="ts-signup-name" maxlength="60" autocomplete="given-name"></label>' +
      '<label class="ts-field">Parent email<input id="ts-signup-email" type="email" autocomplete="email" required></label>' +
      '<div style="display:flex;flex-wrap:wrap;gap:12px"><button type="submit" class="ts-btn" style="' + BTN + '">Create Family Account</button>' + programs + '</div></form>' +
      '<p style="' + SMALL + '">No password needed: we email you a link each time you sign in.</p>' +
      note(MSG.signup, true);
  }

  /* ---------- signed in ---------- */
  function kidCard(k) {
    var name = k.display_name || k.first_name;
    var pub = consentOn('publish', k.id), pass = consentOn('public_passport', k.id);
    return '<div style="border:2px solid #ffd36b;border-radius:20px;padding:14px 16px;margin:0 0 12px;background:#fffdf5">' +
      '<p class="serif" style="margin:0;font-weight:900;font-size:22px;color:#16236b">⭐ ' + esc(k.first_name) + (k.age ? ' <span style="font:800 16px Nunito,sans-serif;color:#4a5590">· age ' + esc(k.age) + '</span>' : '') + '</p>' +
      (k.display_name ? '<p style="' + SMALL + '">Author page name: ' + esc(k.display_name) + '</p>' : '') +
      '<label style="' + CHECK + '"><input type="checkbox" style="' + BOX + '" data-consent="publish" data-kid="' + esc(k.id) + '"' + (pub ? ' checked' : '') + '><span>' + esc(TXT.publish) + '</span></label>' +
      '<label style="' + CHECK + '"><input type="checkbox" style="' + BOX + '" data-consent="public_passport" data-kid="' + esc(k.id) + '"' + (pass ? ' checked' : '') + '><span>' + esc(TXT.public_passport) + '</span></label>' +
      (k.passport_public ? '<a href="../passport/?kid=' + encodeURIComponent(k.slug) + '" target="_blank" rel="noopener" style="font-weight:800">See ' + esc(name) + '’s Creator Passport →</a>' : '') +
      '</div>';
  }
  function drawFamily() {
    var el = $('ts-login-slot'); if (!el) return;
    var f = DATA.family, kids = DATA.kids, sms = consentOn('sms', null);
    var ages = [6, 7, 8, 9, 10].map(function (a) { return '<option value="' + a + '">' + a + '</option>'; }).join('');
    el.innerHTML =
      '<p class="serif" style="margin:0 0 6px;font-weight:900;font-size:26px;color:#16236b">Hi' + (f.parent_name ? ' ' + esc(f.parent_name) : '') + '! 👋</p>' +
      '<p style="' + P + '">This is your family’s home at Tiny Star.</p>' +
      note(MSG.family, /could not|please|tick/i.test(MSG.family)) +

      '<h3 class="serif" style="margin:18px 0 10px;font-size:22px;color:#16236b">Your young authors</h3>' +
      (kids.length ? kids.map(kidCard).join('') : '<p style="' + P + '">Add your first young author below.</p>') +

      '<details ' + (kids.length ? '' : 'open') + ' style="margin:8px 0 18px;border:2px dashed #f3cf6a;border-radius:20px;padding:12px 16px;background:#fff">' +
      '<summary style="font-weight:900;font-size:18px;color:#d9480a;cursor:pointer">➕ Add a young author</summary>' +
      '<form id="ts-kid-form" novalidate style="display:flex;flex-direction:column;gap:12px;margin-top:12px">' +
      '<label class="ts-field">First name<input id="ts-kid-first" maxlength="20" autocomplete="off" required></label>' +
      '<label class="ts-field">Age<select id="ts-kid-age" required><option value="">Choose…</option>' + ages + '</select></label>' +
      '<label class="ts-field">Name for the author page <span style="font-weight:700;color:#4a5590">(optional, e.g. a pen name)</span><input id="ts-kid-display" maxlength="40" autocomplete="off"></label>' +
      '<label style="' + CHECK + '"><input type="checkbox" id="ts-kid-publish" style="' + BOX + '"><span>' + esc(TXT.publish) + '</span></label>' +
      '<label style="' + CHECK + '"><input type="checkbox" id="ts-kid-passport" style="' + BOX + '"><span>' + esc(TXT.public_passport) + '</span></label>' +
      '<p style="' + SMALL + ';margin:0">We only ask for a first name and age. We never ask for your child’s school.</p>' +
      '<div><button type="submit" class="ts-btn" style="' + BTN + '">Add young author</button></div></form></details>' +

      '<h3 class="serif" style="margin:18px 0 6px;font-size:22px;color:#16236b">Text messages <span style="font:800 15px Nunito,sans-serif;color:#4a5590">(optional)</span></h3>' +
      '<form id="ts-sms-form" novalidate style="display:flex;flex-direction:column;gap:10px">' +
      '<label style="' + CHECK + '"><input type="checkbox" id="ts-sms-ok" style="' + BOX + '"' + (sms ? ' checked' : '') + '><span>' + esc(TXT.sms) + '</span></label>' +
      '<label class="ts-field" id="ts-sms-phone-wrap"' + (sms ? '' : ' hidden') + '>Mobile number<input id="ts-sms-phone" type="tel" autocomplete="tel" maxlength="20" value="' + esc(f.phone || '') + '"></label>' +
      '<div><button type="submit" class="ts-btn" style="' + BTN2 + '">Save text message choice</button></div></form>' +

      '<div style="margin-top:22px;display:flex;flex-wrap:wrap;gap:12px;align-items:center">' +
      '<a href="https://joy-and-aanya-llc.github.io/TS-Creator-Universe-apps/creator-studio-v4/" class="ts-btn" style="' + BTN + '">Open Creator Studio</a>' +
      '<button type="button" id="ts-signout" style="' + BTN2 + '">Sign out</button></div>';

    var s = $('ts-signup-slot');
    if (s) s.innerHTML = '<p style="' + P + '">You’re signed in. Your family page is just above.</p>';
  }

  function draw() {
    if (S && DATA) drawFamily(); else { drawLogin(); drawSignup(); }
  }
  function refresh(msg) {
    return loadAll().then(function () { MSG.family = msg || ''; draw(); }, function (e) {
      if (!S) { MSG.login = e.message; DATA = null; draw(); return; }
      MSG.family = e.message; draw();
    });
  }

  /* ---------- actions (one listener for the whole page) ---------- */
  function onSubmit(e) {
    var id = e.target && e.target.id;
    if (!/^ts-(login|signup|kid|sms)-form$/.test(id || '')) return;
    e.preventDefault();
    var btn = e.target.querySelector('button[type=submit]'); if (btn) btn.disabled = true;

    if (id === 'ts-login-form' || id === 'ts-signup-form') {
      var where = id === 'ts-login-form' ? 'login' : 'signup';
      var email = ($(where === 'login' ? 'ts-login-email' : 'ts-signup-email').value || '').trim();
      var name = where === 'signup' ? ($('ts-signup-name').value || '').trim() : '';
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { MSG[where] = 'Please type your email address.'; draw(); return; }
      sendLink(email, where === 'signup', name).then(function () {
        MSG[where] = ''; SENT[where] = true; draw();
      }, function (err) { MSG[where] = err.message; draw(); });
      return;
    }

    if (id === 'ts-kid-form') {
      var first = ($('ts-kid-first').value || '').trim(), age = +$('ts-kid-age').value;
      var display = ($('ts-kid-display').value || '').trim();
      var pub = $('ts-kid-publish').checked, pass = $('ts-kid-passport').checked;
      if (!first || !(age >= 6 && age <= 10)) { MSG.family = 'Please add a first name and an age from 6 to 10.'; draw(); return; }
      var slug = (first.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '') || 'author') + '-' + randomTag();
      api('children', {
        method: 'POST', headers: { Prefer: 'return=representation' },
        body: { family_id: uid(), first_name: first, age: age, display_name: display || null, slug: slug }
      }).then(function (rows) {
        var kid = rows && rows[0];
        return Promise.all([saveConsent('publish', pub, kid.id), saveConsent('public_passport', pass, kid.id)]);
      }).then(function () { return refresh('Young author added. ⭐'); }, function (err) { MSG.family = err.message; draw(); });
      return;
    }

    if (id === 'ts-sms-form') {
      var ok = $('ts-sms-ok').checked, phone = ($('ts-sms-phone').value || '').trim();
      if (ok && !/^\+?[0-9 ()-]{7,20}$/.test(phone)) { MSG.family = 'Please type a mobile number, or untick the text message box.'; draw(); return; }
      var was = consentOn('sms', null);
      var step = ok
        ? (was ? Promise.resolve() : saveConsent('sms', true)).then(function () {
            return api('families?id=eq.' + uid(), { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: { phone: phone } });
          })
        : (was ? saveConsent('sms', false) : Promise.resolve());   // the database also clears the number
      step.then(function () { return refresh(ok ? 'Text messages are on.' : 'Text messages are off.'); },
        function (err) { MSG.family = err.message; draw(); });
    }
  }

  function onChange(e) {
    var t = e.target;
    if (t && t.id === 'ts-sms-ok') { var w = $('ts-sms-phone-wrap'); if (w) w.hidden = !t.checked; return; }
    if (t && t.getAttribute && t.hasAttribute('data-consent')) {
      t.disabled = true;
      saveConsent(t.getAttribute('data-consent'), t.checked, t.getAttribute('data-kid'))
        .then(function () { return refresh('Saved.'); }, function (err) { MSG.family = err.message; draw(); });
    }
  }

  function onClick(e) {
    var t = e.target;
    if (t && t.id === 'ts-signout') {
      var tok = S && S.access_token;
      S = null; DATA = null; store(null); SENT = { login: false, signup: false }; MSG = { login: '', signup: '', family: '' };
      if (tok) auth('logout', {}, tok).catch(function () {});
      draw();
      return;
    }
    if (t && t.hasAttribute && t.hasAttribute('data-again')) { SENT[t.getAttribute('data-again')] = false; draw(); }
  }

  /* ---------- coming back from the email link ---------- */
  function readLink() {
    var h = location.hash || '';
    if (h.indexOf('access_token=') < 0 && h.indexOf('error') < 0) return Promise.resolve(false);
    var q = new URLSearchParams(h.slice(1));
    history.replaceState(null, '', location.pathname + location.search + '#login');   // keep tokens out of the address bar
    if (q.get('error')) {
      MSG.login = 'That sign-in link has expired or was already used. Please ask for a new one.';
      return Promise.resolve(false);
    }
    var tok = q.get('access_token');
    return auth('user', null, tok).then(function (user) {
      keep({ access_token: tok, refresh_token: q.get('refresh_token'), expires_in: q.get('expires_in'), user: user });
      return true;
    }, function () { MSG.login = 'That sign-in link did not work. Please ask for a new one.'; return false; });
  }

  function start() {
    document.addEventListener('submit', onSubmit, true);
    document.addEventListener('change', onChange, true);
    document.addEventListener('click', onClick, true);
    if (!ready()) { draw(); return; }
    S = load();
    readLink().then(function () {
      if (!S) { draw(); return; }
      return refresh();
    }).then(function () {
      if (S && location.hash === '#login') { var l = $('login'); if (l) l.scrollIntoView(); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
