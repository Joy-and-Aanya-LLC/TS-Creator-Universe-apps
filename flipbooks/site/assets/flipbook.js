/* Tiny Star flipbook viewer.
   Opens books/<id>/book.json and shows only the public preview pages (at most 12),
   then a "Register to keep reading" card. It never builds a URL for page 13 or later:
   those images are not on the public site at all. */
(function () {
  'use strict';
  var CFG = Object.assign({
    booksBase: 'books/',        // folder that holds <id>/book.json, cover.webp, preview/
    backUrl: 'index.html',      // the Books page
    registerUrl: '#register',   // the site's Register / Sign up page
    buyEnabled: false,          // turn on once payment is connected
    buyUrl: ''
  }, window.TS_FLIPBOOK || {});
  var MAX_PREVIEW = 12;         // hard limit, whatever book.json says

  var $ = function (s) { return document.querySelector(s); };
  var root = $('#fbk');
  var id = new URLSearchParams(location.search).get('book') || location.hash.slice(1) || '';
  var embedded = window.parent !== window;
  if (!/^[a-z0-9-]{1,40}$/.test(id)) return fail('Pick a book from the shelf.');

  $('#back').href = CFG.backUrl;
  if (embedded) $('#back').addEventListener('click', function (e) {
    e.preventDefault(); window.parent.postMessage({ tsFlipbook: 'close' }, '*');
  });
  var base = CFG.booksBase + id + '/';
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  fetch(base + 'book.json').then(function (r) {
    if (!r.ok) throw new Error('missing');
    return r.json();
  }).then(start).catch(function () { fail('This book is not here yet.'); });

  function start(book) {
    var n = Math.max(1, Math.min(MAX_PREVIEW, book.previewPageCount | 0));
    document.title = book.title + ' · Tiny Star';
    $('#title').firstChild.textContent = book.title;
    $('#by').textContent = book.author ? 'by ' + book.author : '';

    var pages = [];
    for (var i = 1; i <= n; i++) {
      var d = document.createElement('div');
      d.className = 'fbk-page';
      d.setAttribute('data-density', i === 1 ? 'hard' : 'soft');
      var img = new Image();
      img.alt = 'Page ' + i;
      img.decoding = 'async';
      if (i > 4) img.loading = 'lazy';
      img.src = base + 'preview/page-' + pad(i) + '.webp';
      d.appendChild(img);
      pages.push(d);
    }
    var end = document.createElement('div');
    end.className = 'fbk-page';
    end.setAttribute('data-density', 'hard');
    end.appendChild(endCard());
    pages.push(end);

    var host = $('#book');
    pages.forEach(function (p) { host.appendChild(p); });

    var pf = new St.PageFlip(host, {
      width: 600, height: 600, size: 'stretch',
      minWidth: 220, maxWidth: 1100, minHeight: 220, maxHeight: 1100,
      showCover: true, usePortrait: true, mobileScrollSupport: false,
      maxShadowOpacity: 0.45, flippingTime: 650, swipeDistance: 24
    });
    pf.loadFromHTML(pages);

    var last = pages.length - 1;
    var prev = document.querySelectorAll('[data-prev]');
    var next = document.querySelectorAll('[data-next]');
    function each(list, fn) { Array.prototype.forEach.call(list, fn); }
    function atEnd() {
      var idx = pf.getCurrentPageIndex();
      return idx >= last || (pf.getOrientation() === 'landscape' && idx + 1 >= last);
    }
    function update(idx) {
      var shown = Math.min(idx + 1, n);
      $('#count').innerHTML = idx >= last ? '<b>★</b>' : '<b>' + shown + '</b> / ' + n;
      each(prev, function (b) { b.disabled = idx <= 0; });
      each(next, function (b) { b.disabled = false; b.classList.toggle('end', atEnd()); });
      if (idx >= last) showPaywall();
    }
    pf.on('flip', function (e) { update(e.data); });
    pf.on('init', function () { update(0); });
    update(0);

    each(prev, function (b) { b.addEventListener('click', function () { pf.flipPrev(); }); });
    each(next, function (b) {
      b.addEventListener('click', function () {
        if (atEnd()) showPaywall(); else pf.flipNext();
      });
    });
    document.addEventListener('keydown', function (e) {
      if (!$('#zoom').hidden || !$('#wall').hidden) { if (e.key === 'Escape') { closeZoom(); hidePaywall(); } return; }
      if (e.key === 'ArrowRight') { if (atEnd()) showPaywall(); else pf.flipNext(); }
      if (e.key === 'ArrowLeft') pf.flipPrev();
    });

    $('#zoomBtn').addEventListener('click', function () {
      var idx = Math.min(pf.getCurrentPageIndex(), n - 1);
      $('#zoomImg').src = base + 'preview/page-' + pad(idx + 1) + '.webp';
      $('#zoomImg').alt = 'Page ' + (idx + 1);
      $('#zoom').hidden = false;
      $('#zoomClose').focus();
    });
    $('#zoomClose').addEventListener('click', closeZoom);
    $('#wallClose').addEventListener('click', hidePaywall);
    $('#wall').querySelector('.endcard').replaceWith(endCard());
  }

  function endCard() {
    var c = document.createElement('div');
    c.className = 'endcard';
    c.innerHTML =
      '<svg class="star" viewBox="0 0 100 100" aria-hidden="true"><path fill="#ffd23f" stroke="#f47a1c" stroke-width="4" stroke-linejoin="round" d="M50 6l12.6 27.5 30 3.3-22.4 20.3 6.3 29.6L50 71.6 23.5 86.7l6.3-29.6L7.4 36.8l30-3.3z"/>' +
      '<circle cx="40" cy="48" r="4" fill="#16236b"/><circle cx="60" cy="48" r="4" fill="#16236b"/>' +
      '<path d="M40 60q10 9 20 0" fill="none" stroke="#16236b" stroke-width="4" stroke-linecap="round"/></svg>' +
      '<h2 class="hd">Register to keep reading</h2>' +
      '<a class="cta" data-reg></a>' +
      '<a class="cta alt" data-buy hidden></a>';
    var reg = c.querySelector('[data-reg]');
    reg.href = CFG.registerUrl; reg.textContent = 'Register';
    var buy = c.querySelector('[data-buy]');
    if (CFG.buyEnabled && CFG.buyUrl) { buy.href = CFG.buyUrl; buy.textContent = 'Buy the book'; buy.hidden = false; }
    return c;
  }
  function showPaywall() { if ($('#wall').hidden) { $('#wall').hidden = false; $('#wallClose').focus(); } }
  function hidePaywall() { $('#wall').hidden = true; }
  function closeZoom() { $('#zoom').hidden = true; $('#zoomImg').removeAttribute('src'); }
  function fail(text) {
    var s = $('.fbk-stage'); if (s) s.innerHTML = '';
    var m = document.createElement('p'); m.className = 'msg hd'; m.textContent = text;
    (s || root).appendChild(m);
  }
})();
