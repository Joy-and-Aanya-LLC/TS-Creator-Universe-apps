/* Tiny Star live site: what the admin (admin.html) controls on every page.
   - seasonal banners (top strip or small card), switched on and dated in the admin
   - page edits made in the admin: changed text, swapped pictures, hidden blocks
   - a simple visit counter: page, day, the site a visitor came from, phone/tablet/computer.
     No cookies, no IP address, no name or email are sent.
   The Supabase key below is the publishable one: safe in a web page. The database rules decide what it can do.
   NEVER put the service_role key here. */
(function () {
  var SB_URL = 'https://tcapttqgrawicidacnnn.supabase.co';
  var SB_KEY = 'sb_publishable_OocJHcxJFy6SRFe1tCOzqQ_IGJRO3Vl';

  var me = document.currentScript;
  var LIB = me && me.hasAttribute('data-lib');           // admin.html loads this file only for its helpers
  var params = new URLSearchParams(location.search);
  var EDIT = params.get('ts_edit') === '1' && window.parent !== window;
  var PAGE = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (!/^[a-z0-9-]+\.html$/.test(PAGE)) PAGE = 'index.html';

  function api(path, opts) {
    opts = opts || {};
    var h = { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY };
    if (opts.body) h['Content-Type'] = 'application/json';
    return fetch(SB_URL + '/rest/v1/' + path, { method: opts.method || 'GET', headers: h, body: opts.body, keepalive: !!opts.keepalive })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.status === 204 ? null : r.json(); });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function safeLink(u) {
    u = String(u || '');
    return /^https:\/\/\S+$/.test(u) || /^[a-z0-9-]+\.html(#[A-Za-z0-9_-]+)?$/.test(u) ? u : '';
  }
  function safeImg(u) { u = String(u || ''); return /^https:\/\/\S+$/.test(u) ? u : ''; }

  /* ---------------- banners ---------------- */
  var CSS = [
    '.tsb-top{position:relative;z-index:50;display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;',
    'padding:10px 48px 10px 16px;font:800 16px/1.35 Nunito,system-ui,sans-serif;text-align:center;box-shadow:0 3px 12px rgba(0,20,90,.18)}',
    '.tsb-top.orange{background:linear-gradient(90deg,#ff8a1f,#ffb03a);color:#fff;text-shadow:0 1px 1px rgba(140,40,0,.45)}',
    '.tsb-top.blue{background:linear-gradient(90deg,#0b2a8f,#1f4fd1);color:#fff}',
    '.tsb-top img{height:40px;width:auto;border-radius:10px;background:#fff6e3}',
    '.tsb-top a.tsb-go{display:inline-flex;align-items:center;min-height:36px;padding:0 16px;border-radius:999px;background:#fff6e3;color:#c24a00;text-decoration:none;font-weight:900;text-shadow:none}',
    '.tsb-top.blue a.tsb-go{color:#0b2a8f}',
    '.tsb-x{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:34px;height:34px;border:0;border-radius:50%;background:rgba(255,255,255,.25);color:#fff;font:900 18px/1 system-ui;cursor:pointer}',
    '.tsb-card{position:fixed;right:18px;bottom:18px;z-index:55;width:min(320px,calc(100vw - 36px));border-radius:24px;overflow:hidden;',
    'background:#fff6e3;border:4px solid #ff8a1f;box-shadow:0 10px 30px rgba(0,20,90,.3);font:700 15px/1.4 Nunito,system-ui,sans-serif;color:#3a2a10;animation:tsbIn .5s ease-out}',
    '.tsb-card.blue{border-color:#1f4fd1}',
    '.tsb-card img{display:block;width:100%;max-height:220px;object-fit:cover;background:#ffe9c4}',
    '.tsb-card .tsb-body{padding:14px 16px 16px;text-align:center}',
    '.tsb-card .tsb-msg{margin:0 0 12px;font-size:16px;font-weight:800}',
    '.tsb-card a.tsb-go{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 22px;border-radius:999px;background:#ff8a1f;color:#fff;text-decoration:none;font-weight:900}',
    '.tsb-card.blue a.tsb-go{background:#1f4fd1}',
    '.tsb-card .tsb-x{top:10px;right:10px;transform:none;background:rgba(0,20,90,.45)}',
    '.tsb-card > .tsb-star:first-child + .tsb-body{padding:16px 44px}',
    '.tsb-card .tsb-star{position:absolute;left:12px;top:10px;font-size:22px;color:#ffd36b;text-shadow:0 0 8px #fff}',
    '@keyframes tsbIn{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}',
    '@media (max-width:600px){.tsb-top{font-size:14px;gap:8px;padding:8px 44px 8px 12px}.tsb-top img{height:32px}.tsb-card{right:10px;bottom:10px}}',
    '.ts-edit-hover{outline:3px dashed #ff8a1f!important;outline-offset:2px;cursor:pointer!important}',
    '.ts-edit-picked{outline:4px solid #1f4fd1!important;outline-offset:2px}',
    '.ts-edit-hidden{opacity:.25!important;outline:3px dashed #1f4fd1!important}'
  ].join('');

  function addCss() {
    if (document.getElementById('tsb-css')) return;
    var s = document.createElement('style'); s.id = 'tsb-css'; s.textContent = CSS;
    document.head.appendChild(s);
  }

  // Builds one banner element. Also used by the admin for its preview.
  function bannerEl(b, opts) {
    opts = opts || {};
    var el = document.createElement('div');
    var style = b.style === 'blue' ? 'blue' : 'orange';
    var img = opts.preview && /^blob:/.test(b.image_url || '') ? b.image_url : safeImg(b.image_url), link = safeLink(b.link_url);
    var label = b.link_label || (link ? 'Learn more' : '');
    var go = link && label ? '<a class="tsb-go" href="' + esc(link) + '"' + (/^https:/.test(link) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(label) + '</a>' : '';
    if (b.placement === 'card') {
      el.className = 'tsb-card ' + style;
      el.innerHTML = (img ? '<img alt="" src="' + esc(img) + '">' : '') +
        '<span class="tsb-star" aria-hidden="true">✦</span>' +
        '<div class="tsb-body">' + (b.message ? '<p class="tsb-msg">' + esc(b.message) + '</p>' : '') + go + '</div>' +
        '<button class="tsb-x" type="button" aria-label="Close">×</button>';
      if (opts.preview) { el.style.position = 'relative'; el.style.right = el.style.bottom = 'auto'; }
    } else {
      el.className = 'tsb-top ' + style;
      el.innerHTML = (img ? '<img alt="" src="' + esc(img) + '">' : '') +
        '<span>' + esc(b.message) + '</span>' + go +
        '<button class="tsb-x" type="button" aria-label="Close">×</button>';
    }
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', 'Tiny Star news');
    el.querySelector('.tsb-x').addEventListener('click', function () {
      el.remove();
      if (!opts.preview) try { sessionStorage.setItem('tsb-closed-' + b.id, '1'); } catch (e) {}
    });
    return el;
  }

  function showBanners(list) {
    if (!list || !list.length) return;
    addCss();
    var app = document.getElementById('dc-app') || document.body.firstChild;
    var cardShown = false;
    list.forEach(function (b) {
      var pages = b.pages || ['*'];
      if (pages.indexOf('*') < 0 && pages.indexOf(PAGE) < 0) return;
      try { if (sessionStorage.getItem('tsb-closed-' + b.id)) return; } catch (e) {}
      if (b.placement === 'card') {
        if (cardShown) return;                 // one card at a time
        cardShown = true;
        setTimeout(function () { document.body.appendChild(bannerEl(b)); }, 1500);
      } else {
        document.body.insertBefore(bannerEl(b), app);
      }
    });
  }

  /* ---------------- page edits ---------------- */
  var texts = {}, images = {}, hides = {}, hideTags = {};
  var hasEdits = false;

  function norm(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function fileOf(u) { u = String(u || '').split('?')[0].split('#')[0]; return u.slice(u.lastIndexOf('/') + 1); }
  // Signature of a block for "hide": tag + start of its text + its first picture.
  function sigOf(el) {
    var img = el.tagName === 'IMG' ? el : el.querySelector && el.querySelector('img');
    return el.tagName.toLowerCase() + '|' + norm(el.textContent).slice(0, 120) + '|' + (img ? (img.__tsOrigSrc || fileOf(img.getAttribute('src'))) : '');
  }

  function setEdits(rows) {
    texts = {}; images = {}; hides = {}; hideTags = {};
    (rows || []).forEach(function (r) {
      if (r.page !== '*' && r.page !== PAGE) return;
      if (r.kind === 'text') texts[r.match] = r.value;
      else if (r.kind === 'image') images[r.match] = r.value;
      else if (r.kind === 'hide') { hides[r.match] = true; hideTags[r.match.split('|')[0]] = true; }
    });
    hasEdits = Object.keys(texts).length + Object.keys(images).length + Object.keys(hides).length > 0;
  }

  var applying = false;
  function applyEdits() {
    var root = document.getElementById('dc-app');
    if (!root || applying) return;
    applying = true;
    try {
      if (Object.keys(texts).length) {
        var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
        while ((n = w.nextNode())) {
          var cur = n.data, key = n.__tsOrig;
          if (key == null || (norm(cur) !== norm(texts[key]) && norm(cur) !== key)) key = n.__tsOrig = norm(cur);
          if (key && Object.prototype.hasOwnProperty.call(texts, key)) {
            var want = cur.match(/^\s*/)[0] + texts[key] + cur.match(/\s*$/)[0];
            if (cur !== want) n.data = want;
          }
        }
      }
      if (Object.keys(images).length) {
        root.querySelectorAll('img').forEach(function (im) {
          var orig = im.__tsOrigSrc && fileOf(im.getAttribute('src')) === fileOf(images[im.__tsOrigSrc]) ? im.__tsOrigSrc : fileOf(im.getAttribute('src'));
          im.__tsOrigSrc = orig;
          if (images[orig] && im.getAttribute('src') !== images[orig]) {
            im.setAttribute('src', images[orig]); im.removeAttribute('srcset');
          }
        });
        root.querySelectorAll('[style*="url("]').forEach(function (el) {
          var st = el.getAttribute('style');
          Object.keys(images).forEach(function (f) {
            if (st.indexOf(f) >= 0) {
              var re = new RegExp('url\\(([\'"]?)[^)\'"]*' + f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\1\\)', 'g');
              st = st.replace(re, 'url("' + images[f] + '")');
            }
          });
          if (st !== el.getAttribute('style')) el.setAttribute('style', st);
        });
      }
      var tags = Object.keys(hideTags);
      if (tags.length) {
        root.querySelectorAll(tags.join(',')).forEach(function (el) {
          var sig = sigOf(el);
          if (hides[sig] || (el.hasAttribute('data-ts-hidden') && el.__tsHideSig && hides[el.__tsHideSig])) {
            if (hides[sig]) el.__tsHideSig = sig;
            if (EDIT) el.classList.add('ts-edit-hidden');
            else if (el.style.display !== 'none') el.style.setProperty('display', 'none', 'important');
            el.setAttribute('data-ts-hidden', '1');
          }
        });
      }
    } finally { applying = false; }
  }

  function watchEdits() {
    var root = document.getElementById('dc-app');
    if (!root || !hasEdits) return;
    applyEdits();
    var queued = false;
    new MutationObserver(function () {
      if (applying || queued) return;
      queued = true;
      Promise.resolve().then(function () { queued = false; applyEdits(); });
    })
      .observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['src', 'style', 'class'] });
  }

  /* ---------------- edit mode (inside the admin's page editor) ---------------- */
  function startEditMode() {
    addCss();
    var root = document.getElementById('dc-app');
    var picked = null, hover = null;
    function post(msg) { window.parent.postMessage(Object.assign({ tsEdit: true, page: PAGE }, msg), location.origin); }
    function describe(el) {
      picked && picked.classList.remove('ts-edit-picked');
      picked = el; el.classList.add('ts-edit-picked');
      var info = { type: 'pick', hideSig: sigOf(el), hideLabel: norm(el.textContent).slice(0, 60) || ('(' + el.tagName.toLowerCase() + ')'), text: null, image: null, hidden: !!hides[sigOf(el)] };
      // text: the longest text directly inside the clicked element
      var best = null;
      el.childNodes.forEach(function (c) {
        if (c.nodeType === 3 && norm(c.data) && (!best || norm(c.data).length > norm(best.data).length)) best = c;
      });
      if (best) info.text = { match: best.__tsOrig || norm(best.data), current: norm(best.data) };
      // picture: the clicked picture, or a background picture on it
      var img = el.tagName === 'IMG' ? el : null;
      if (img) info.image = { match: img.__tsOrigSrc || fileOf(img.getAttribute('src')), current: img.src };
      else {
        var m = (el.getAttribute('style') || '').match(/url\((['"]?)([^)'"]+)\1\)/);
        if (m && !/gradient/.test(m[2])) info.image = { match: fileOf(m[2]), current: new URL(m[2], location.href).href };
      }
      post(info);
    }
    document.addEventListener('mouseover', function (e) {
      if (!root.contains(e.target)) return;
      hover && hover.classList.remove('ts-edit-hover');
      hover = e.target; hover.classList.add('ts-edit-hover');
    }, true);
    document.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      if (root.contains(e.target)) describe(e.target);
    }, true);
    document.addEventListener('submit', function (e) { e.preventDefault(); }, true);
    window.addEventListener('message', function (e) {
      if (e.origin !== location.origin || !e.data || !e.data.tsAdmin) return;
      if (e.data.type === 'widen' && picked && picked.parentElement && root.contains(picked.parentElement) && picked.parentElement !== root) describe(picked.parentElement);
    });
    post({ type: 'ready' });
  }

  /* ---------------- visit counter ---------------- */
  function countVisit() {
    try {
      if (/^(localhost|127\.)/.test(location.hostname)) return;
      if (localStorage.getItem('ts-admin-device') === '1') return;   // the admin's own visits are not counted
      var ua = navigator.userAgent || '';
      var dev = /iPad|Tablet/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'tablet'
        : /Mobi|Android|iPhone|iPod/i.test(ua) ? 'phone' : 'computer';
      var ref = '';
      if (document.referrer) {
        var h = new URL(document.referrer).hostname.replace(/^www\./, '').toLowerCase();
        if (h !== location.hostname.replace(/^www\./, '').toLowerCase()) ref = h;
      }
      var today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
      var isNew = localStorage.getItem('ts-seen-day') !== today;   // a date only, no visitor id
      if (isNew) localStorage.setItem('ts-seen-day', today);
      api('rpc/track_view', { method: 'POST', keepalive: true,
        body: JSON.stringify({ p_path: PAGE, p_ref: ref, p_device: dev, p_new: isNew }) }).catch(function () {});
    } catch (e) {}
  }

  window.TSLive = { bannerEl: bannerEl, addCss: addCss, PAGES_URL: SB_URL };
  if (LIB) return;

  function run() {
    var edits = api('site_overrides?select=page,kind,match,value&active=eq.true&or=(page.eq.*,page.eq.' + PAGE + ')')
      .then(setEdits).catch(function () {});
    if (EDIT) { edits.then(function () { watchEdits(); startEditMode(); }); return; }
    edits.then(watchEdits);
    api('site_banners?select=id,message,link_url,link_label,image_url,style,placement,pages&order=created_at.desc')
      .then(showBanners).catch(function () {});
    countVisit();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else setTimeout(run, 0);
})();
