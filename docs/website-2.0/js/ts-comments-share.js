/* Comments and Share on every book (Joy, Dec 29, 2026)
   - 10 preset comments instead of Like / Dislike. No free text. One per reader per book; tap it again to take it back.
     Kept in Supabase (table book_comments, only through book_comment_set / book_comment_counts), so everybody sees the same counts.
     The reader is a random number made on this device; nothing links it to a child or a family.
   - Share: a window with SMS, Instagram, Facebook, X, WhatsApp and the link. The phone number is never saved: a phone opens its messages, a computer shows a code to scan with the phone.
     Shared links go to s/<key>.html (made by tools/books/make_share_pages.py), so the child's own cover shows in the message. */
(function () {
  'use strict';
  var URL0 = 'https://tcapttqgrawicidacnnn.supabase.co', KEY = 'sb_publishable_OocJHcxJFy6SRFe1tCOzqQ_IGJRO3Vl';
  var LIST = ['📖 I love your story!', '😂 Your story made me laugh!', 'Your drawings are amazing!', '🌈 I love your colors!', 'I love your characters!', 'What a great ending!', 'I can’t wait for your next book!', '💛 You inspired me!', '🎧 Can you make an audiobook?', '🎬 Can you make an animated book?'];
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  function get(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function uuid() { var a = crypto.getRandomValues(new Uint8Array(16)); a[6] = a[6] & 15 | 64; a[8] = a[8] & 63 | 128; var h = Array.from(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); return h.replace(/^(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-'); }
  function visitor() { var v = get('tsVisitor', ''); if (!v) { v = uuid(); put('tsVisitor', v); } return v; }
  function rpc(fn, body) { return fetch(URL0 + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.status === 204 ? null : r.json(); }); }

  /* ---------- counts: { book key: { 1..10: n } } ---------- */
  function counts(keys) { return rpc('book_comment_counts', { p_books: keys }).then(function (rows) { var o = {}; (rows || []).forEach(function (r) { (o[r.book] = o[r.book] || {})[r.comment] = Number(r.n); }); return o; }); }
  function rowsHtml(c) { return Object.keys(c).filter(function (k) { return c[k] > 0 && LIST[k - 1]; }).sort(function (a, b) { return c[b] - c[a] || a - b; }).map(function (k) { return '<li><span>' + LIST[k - 1] + '</span><b>' + c[k] + '</b></li>'; }).join(''); }

  /* ---------- comment button and menu ---------- */
  var mine = get('tsBookComments2', {}), cur = null, busy = false;
  var btnHtml = '<button type="button" class="act" id="cmt" aria-haspopup="menu" aria-expanded="false" aria-label="Comment on this book"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3C6.5 3 2 6.6 2 11c0 2.5 1.4 4.7 3.700 6.200L5 21l4.300-2.300c.9.200 1.800.3 2.700.3 5.500 0 10-3.600 10-8s-4.500-8-10-8z" fill="currentColor"/><g fill="#fff"><circle cx="7.600" cy="11" r="1.400"/><circle cx="12" cy="11" r="1.400"/><circle cx="16.400" cy="11" r="1.400"/></g></svg><small>Comment ▾</small></button>' +
    '<button type="button" class="act" id="shareb" aria-haspopup="dialog" aria-label="Share this book"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4l8 7-8 7v-4.200C8.500 13.800 5 15.500 2 19.500 3 13 6.500 8.900 14 8.200z" fill="currentColor"/></svg><small>Share</small></button>';
  function label() { var b = $('cmt'); if (!b) return; b.setAttribute('aria-pressed', String(!!mine[cur.k])); b.querySelector('small').textContent = mine[cur.k] ? 'Sent ✓' : 'Comment ▾'; }
  function shut() { var m = $('cmtm'); if (m) { m.remove(); var b = $('cmt'); if (b) b.setAttribute('aria-expanded', 'false'); } }
  function open() {
    if ($('cmtm')) return shut();
    var b = $('cmt'), m = document.createElement('div'); m.id = 'cmtm'; m.setAttribute('role', 'menu'); m.setAttribute('aria-label', 'Pick a comment');
    m.innerHTML = LIST.map(function (t, i) { return '<button type="button" role="menuitemradio" aria-checked="' + (mine[cur.k] === i + 1) + '" data-c="' + (i + 1) + '">' + t + '</button>'; }).join('');
    document.body.appendChild(m); b.setAttribute('aria-expanded', 'true');
    if (innerWidth > 760) { var r = b.getBoundingClientRect(); m.style.left = Math.max(10, Math.min(innerWidth - m.offsetWidth - 10, r.left + r.width / 2 - m.offsetWidth / 2)) + 'px'; var up = r.top - 10; m.style.maxHeight = Math.max(up, innerHeight - r.bottom - 10) - 10 + 'px'; m.style.top = (up >= innerHeight - r.bottom ? Math.max(10, up - m.offsetHeight) : r.bottom + 8) + 'px'; }
    m.onclick = function (e) { var x = e.target.closest('[data-c]'); if (x) pick(+x.dataset.c); };
    m.querySelector('[aria-checked=true],button').focus({ preventScroll: true });
  }
  function pick(n) {
    shut(); if (busy) return; busy = true;
    var bk = cur, old = mine[bk.k], now = old === n ? null : n;
    if (now) mine[bk.k] = now; else delete mine[bk.k]; label(); $('cmt').focus({ preventScroll: true });
    rpc('book_comment_set', { p_visitor: visitor(), p_book: bk.k, p_comment: now }).then(function () { put('tsBookComments2', mine); summary(); }, function () {
      if (old) mine[bk.k] = old; else delete mine[bk.k]; label(); if (cur === bk) $('cmt').querySelector('small').textContent = 'Try again'; }).then(function () { busy = false; });
  }
  function summary() { var bk = cur; counts([bk.k]).then(function (o) { var s = $('cmts'); if (!s || cur !== bk) return; var h = rowsHtml(o[bk.k] || {}); s.innerHTML = h ? '<h2 class="sec">What readers say</h2><ul class="cmtl">' + h + '</ul>' : ''; }).catch(function () {}); }

  /* ---------- share window ---------- */
  var ICON = { sms: '<path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-8l-5 4v-4H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><g fill="#1f9d55"><circle cx="7.500" cy="10.500" r="1.400"/><circle cx="12" cy="10.500" r="1.400"/><circle cx="16.500" cy="10.500" r="1.400"/></g>',
    ig: '<path d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/>', fb: '<path d="M13.700 22v-8.600h2.900l.5-3.500h-3.400V7.700c0-1 .5-2 2-2h1.600v-3S15.900 2.500 14.500 2.500c-2.900 0-4.700 1.700-4.700 4.900v2.500H6.600v3.500h3.200V22z"/>', x: '<path d="M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z"/>', wa: '<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>' };
  function copy(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).catch(function () { return old(t); });
    return old(t);
    function old(t) { var a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; ($('shr') || document.body).appendChild(a); a.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); return ok ? Promise.resolve() : Promise.reject(new Error('copy')); }
  }
  /* a computer has no text messages: it shows a code, and the phone that scans it gets the message ready to send */
  var PHONE = matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 1100;
  var qrs = null;
  function qrLoad() { return qrs || (qrs = new Promise(function (ok, no) { if (window.qrcode) return ok(); var t = document.createElement('script'); t.src = 'new-website/js/qrcode.js'; t.onload = ok; t.onerror = function () { qrs = null; no(); }; document.head.appendChild(t); })); }
  function share(bk, cover) {
    var back = $('shareb'), url = new URL('s/' + bk.k + '.html', location.href.split('#')[0]).href, text = bk.t + ' by ' + bk.a + (bk.co ? ' and ' + bk.co : '') + ' · Tiny Star', e = encodeURIComponent;
    var item = function (id, name, bg, href) { var c = '<i style="background:' + bg + '"><svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true">' + ICON[id] + '</svg></i>' + name; return href ? '<a href="' + esc(href) + '" target="_blank" rel="noopener">' + c + '</a>' : '<button type="button" data-s="' + id + '">' + c + '</button>'; };
    var d = document.createElement('div'); d.id = 'shr';
    d.innerHTML = '<div class="w" role="dialog" aria-modal="true" aria-labelledby="shrt"><button type="button" class="x" aria-label="Close">×</button><h2 id="shrt">Share this book</h2>' +
      '<div class="b"><img src="' + esc(cover) + '" alt=""><span><b>' + esc(bk.t) + '</b>by ' + esc(bk.a) + (bk.co ? ' and ' + esc(bk.co) : '') + '</span></div>' +
      '<div class="r">' + item('sms', 'SMS', '#1f9d55') + item('ig', 'Instagram', 'linear-gradient(45deg,#f9b233,#ee2a7b 55%,#8a3ab9)') + item('fb', 'Facebook', '#1877f2', 'https://www.facebook.com/sharer/sharer.php?u=' + e(url)) + item('x', 'X', '#000', 'https://twitter.com/intent/tweet?text=' + e(text) + '&url=' + e(url)) + item('wa', 'WhatsApp', '#25d366', 'https://wa.me/?text=' + e(text + ' ' + url)) + '</div>' +
      '<form class="s" hidden novalidate><label for="shrn">Phone number</label><div><input id="shrn" type="tel" inputmode="tel" autocomplete="off" placeholder="781 555 0123"><button>' + (PHONE ? 'Open messages' : 'Next') + '</button></div><div class="q" hidden></div></form>' +
      '<div class="l"><span><small>Book link</small><u>' + esc(url) + '</u></span><button type="button" data-s="copy">Copy</button></div><p class="m" role="status"></p></div>';
    document.body.appendChild(d); var say = function (t) { d.querySelector('.m').textContent = t; }, f = d.querySelector('form');
    function bye() { d.remove(); document.removeEventListener('keydown', key); if (back) back.focus({ preventScroll: true }); }
    function key(ev) { if (ev.key === 'Escape') return bye(); if (ev.key !== 'Tab') return; var a = Array.from(d.querySelectorAll('a,button,input')).filter(function (n) { return n.offsetParent; }), z = a[a.length - 1]; if (ev.shiftKey && document.activeElement === a[0]) { ev.preventDefault(); z.focus(); } else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a[0].focus(); } }
    document.addEventListener('keydown', key);
    d.onclick = function (ev) {
      if (ev.target === d || ev.target.closest('.x')) return bye();
      var b = ev.target.closest('[data-s]'); if (!b) return; var k = b.dataset.s;
      if (k === 'sms') { f.hidden = !f.hidden; say(''); if (!f.hidden) $('shrn').focus(); }
      else if (k === 'copy') copy(url).then(function () { b.textContent = 'Copied ✓'; }, function () { say('Press and hold the link to copy it.'); });
      else if (k === 'ig') { /* Instagram takes no links from websites: phones use the phone's own share menu, computers copy the link */
        if (navigator.share && matchMedia('(pointer:coarse)').matches) navigator.share({ title: bk.t, text: text, url: url }).catch(function () {});
        else { var c = copy(url); window.open('https://www.instagram.com/', '_blank', 'noopener'); c.then(function () { say('Link copied. Paste it in Instagram.'); }, function () { say('Copy the link below and paste it in Instagram.'); }); } }
    };
    f.onsubmit = function (ev) { ev.preventDefault(); var raw = $('shrn').value.trim(), n = raw.replace(/\D/g, '');
      if (n.length < 10 || n.length > 15) { say('Please type the whole phone number, with area code.'); $('shrn').focus(); return; }
      n = (raw[0] === '+' ? '+' : '') + n;
      if (PHONE) { say('Now press send in your messages.'); location.href = 'sms:' + n + '?&body=' + e(text + ' ' + url); return; }
      qrLoad().then(function () {
        var q = window.qrcode(0, 'L'); q.addData('SMSTO:' + n + ':' + (bk.t + ' by ' + bk.a + ' - Tiny Star ').replace(/[^\x20-\x7e]/g, function (c) { return { '\u2019': "'", '\u2018': "'" }[c] || c.normalize('NFD').replace(/[^\x20-\x7e]/g, ''); }) + url); q.make();
        var b = f.querySelector('.q'); b.innerHTML = '<img alt="Code to scan with your phone" src="' + q.createDataURL(4, 16) + '"><p><b>Scan with your phone\u2019s camera.</b>The message is ready. Press send on your phone.</p>'; b.hidden = false; say(''); b.scrollIntoView({ block: 'nearest' });
      }, function () { say('Copy the link below and send it from your phone.'); }); };
    $('shrn').oninput = function () { f.querySelector('.q').hidden = true; };
    d.querySelector('.x').focus();
  }

  document.addEventListener('click', function (e) { if ($('cmtm') && !e.target.closest('#cmtm,#cmt')) shut(); });
  document.addEventListener('keydown', function (e) { var m = $('cmtm'); if (!m) return; if (e.key === 'Escape') { shut(); $('cmt').focus(); } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); var a = Array.from(m.children), i = a.indexOf(document.activeElement); a[(i + (e.key === 'ArrowDown' ? 1 : a.length - 1)) % a.length].focus(); } }, true);
  addEventListener('resize', shut); addEventListener('scroll', shut, { passive: true });

  var st = document.createElement('style');
  st.textContent = '#cmtm{position:fixed;z-index:400;display:grid;gap:6px;width:310px;padding:10px;box-sizing:border-box;overflow:auto;border-radius:22px;border:4px solid #ffc93c;background:#fffaf0;box-shadow:0 12px 30px rgba(19,36,110,.4)}' +
    '#cmtm button{min-height:40px;padding:6px 14px;border:0;border-radius:14px;background:#fff0c2;color:#14206b;font:800 16px/1.2 Nunito,system-ui,sans-serif;text-align:left;cursor:pointer}#cmtm button:hover{background:#ffe08a}#cmtm [aria-checked=true]{background:#ffc93c}' +
    '#cmtm button:focus-visible,#shr :focus-visible{outline:3px solid #1d4fd8;outline-offset:2px}' +
    '@media (max-width:760px){#cmtm{left:10px;right:10px;bottom:10px;width:auto;max-height:80vh}#cmtm button{min-height:44px}}' +
    '.cmtl{list-style:none;display:flex;flex-wrap:wrap;gap:10px;margin:0 0 22px;padding:0}.cmtl li{display:flex;align-items:center;gap:10px;padding:8px 8px 8px 16px;border-radius:999px;background:#fff0c2;color:#14206b;font:800 16px/1.2 Nunito,system-ui,sans-serif}.cmtl b{min-width:30px;padding:5px 8px;box-sizing:border-box;border-radius:999px;background:#ff8a1f;color:#14206b;text-align:center}' +
    '#shr{position:fixed;inset:0;z-index:500;display:flex;padding:14px;overflow:auto;background:rgba(10,20,80,.62);font-family:Nunito,system-ui,sans-serif;color:#14206b}#shr .w{position:relative;box-sizing:border-box;width:100%;max-width:560px;margin:auto;padding:24px;border-radius:28px;border:4px solid #ffc93c;background:#fffaf0;box-shadow:0 14px 40px rgba(0,0,0,.35)}' +
    '#shr h2{margin:0 50px 16px 0;font:900 26px/1.15 Fredoka,Nunito,system-ui,sans-serif}#shr .x{position:absolute;top:16px;right:16px;width:44px;height:44px;border:0;border-radius:50%;background:#fff0c2;color:#14206b;font:800 28px/1 system-ui;cursor:pointer}' +
    '#shr .b,#shr .l{display:flex;align-items:center;gap:14px;padding:12px;border-radius:18px;background:#fff0c2}#shr .b img{width:84px;height:84px;border-radius:12px;object-fit:cover;background:#fff}#shr .b span{min-width:0;font-weight:700;font-size:16px}#shr .b b{display:block;font-size:20px;font-weight:900;line-height:1.2}' +
    '#shr .r{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:20px 0}#shr .r>*{display:grid;justify-items:center;gap:8px;min-width:0;padding:0;border:0;background:none;color:#14206b;font:800 14px/1.2 Nunito,system-ui,sans-serif;text-decoration:none;cursor:pointer}#shr .r i{display:grid;place-items:center;width:68px;height:68px;border-radius:50%}#shr .r svg{width:36px;height:36px}#shr .r>*:hover i{transform:scale(1.07)}' +
    '#shr .s{margin:0 0 16px}#shr .s[hidden]{display:none}#shr .s label{display:block;margin-bottom:6px;font-weight:800}#shr .s div{display:flex;gap:10px}#shr input{flex:1;min-width:0;min-height:48px;padding:0 14px;box-sizing:border-box;border:3px solid #ffc93c;border-radius:14px;background:#fff;color:#14206b;font:800 18px Nunito,system-ui,sans-serif}' +
    '#shr .s .q{align-items:center;gap:16px;margin-top:12px;padding:12px;border-radius:18px;background:#fff;border:3px solid #ffc93c}#shr .s .q[hidden]{display:none}#shr .q img{max-width:100%;flex:none}#shr .q p{margin:0;font-size:17px;font-weight:700}#shr .q b{display:block;margin-bottom:6px;font-size:20px;font-weight:900}#shr .s button,#shr .l button{flex:none;min-height:48px;padding:0 20px;border:0;border-radius:999px;background:#1d4fd8;color:#fff;font:900 16px Nunito,system-ui,sans-serif;cursor:pointer}#shr .l span{flex:1;min-width:0}#shr .l small{display:block;font-size:14px;font-weight:700}#shr .l u{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#1d4fd8;font-weight:800;text-decoration:none;user-select:all}#shr .m{margin:12px 0 0;font-weight:800}#shr .m:empty{display:none}' +
    '@media (max-width:480px){#shr .w{padding:18px 14px}#shr .r i{width:54px;height:54px}#shr .r svg{width:28px;height:28px}#shr .r>*{font-size:12px}}';
  document.head.appendChild(st);

  window.TSX = { buttons: btnHtml, counts: counts, rowsHtml: rowsHtml,
    wire: function (b, cover) { cur = b; shut(); label(); $('cmt').onclick = open; $('shareb').onclick = function () { shut(); share(b, cover); }; summary(); } };
})();
