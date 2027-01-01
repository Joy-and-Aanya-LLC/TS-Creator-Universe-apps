/* Tiny Star site-wide extras: one row of different hopping bunnies in every page's footer,
   and falling bunnies that pop away when tapped */
(function () {
  var NAMES = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16'];
  // the home page footer: Joy's ten Christmas bunnies hugging an ornament, facing left (a) or right (b) in turn
  var XMAS = ['01-a', '02-b', '03-a', '04-b', '05-a', '06-b', '07-a', '08-b', '09-a', '10-b'];
  // the About page footer: Joy's five Christmas ornament scenes, facing left (a) or right (b) in turn
  var ORN = ['1-a', '2-b', '3-a', '4-b', '5-a', '1-b', '2-a', '3-b', '4-a', '5-b'];
  var row = null, lastW = 0;
  function build(foot) {
    if (foot.querySelector('.ft-rest')) return; // the homepage has its own row (ts-foot.js)
    if (!row) {
      row = document.createElement('div');
      row.className = 'ts-ftrow';
      row.setAttribute('aria-hidden', 'true');
      // the home page footer already leaves room at the bottom; other pages get room added
      if (!foot.querySelector('.ft-rest')) {
        var pb = parseFloat(getComputedStyle(foot).paddingBottom) || 0;
        foot.style.paddingBottom = (pb + 100) + 'px';
      }
      foot.appendChild(row);
    }
    row.textContent = '';
    var home = !!foot.querySelector('.ft-rest');
    var about = /^\/about(\.html)?\/?$/.test(location.pathname);
    var set = home ? XMAS : about ? ORN : NAMES;
    var pre = home ? 'assets/xmas-hug-' : about ? 'assets/xmas-ornament-' : 'assets/footer-bunny-';
    var W = foot.clientWidth || window.innerWidth;
    lastW = W;
    var w = window.innerWidth <= 760 ? (home || about ? 56 : 50) : (home || about ? 80 : 70);
    var n = Math.max(4, Math.min(set.length, Math.floor(W / (w + 16))));
    var off = set === NAMES ? Math.floor(Math.random() * set.length) : (n < set.length ? 2 * Math.floor(Math.random() * (set.length / 2)) : 0);
    for (var c = 0; c < n; c++) {
      var im = document.createElement('img');
      im.alt = '';
      im.src = pre + set[(c + off) % set.length] + '.webp';
      im.style.left = Math.round(c * (W / n) + (W / n - w) / 2) + 'px';
      im.style.width = w + 'px';
      im.style.animationDelay = '-' + (Math.random() * 1.4).toFixed(2) + 's';
      im.style.animationDuration = (1.2 + Math.random() * 0.5).toFixed(2) + 's';
      row.appendChild(im);
    }
  }
  function start() {
    var tries = 0;
    var t = setInterval(function () {
      var foot = document.querySelector('footer.hd-foot');
      if (foot || ++tries > 100) {
        clearInterval(t);
        if (!foot) return;
        build(foot);
        window.addEventListener('resize', function () {
          if (Math.abs((foot.clientWidth || window.innerWidth) - lastW) > 40) build(foot);
        });
      }
    }, 100);
  }
  // tap a falling bunny and it pops away
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('.tsr-rain .tsr-b') : null;
    if (!b || b.classList.contains('ts-vanish')) return;
    b.classList.add('ts-vanish');
  }, true);
  // add ?debug=1 to the address to see, at the bottom of the screen, any error and what each tap lands on
  if (/[?&]debug=1/.test(location.search)) {
    var box = document.createElement('div');
    box.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:2147483647;background:rgba(0,0,0,.8);color:#fff;font:12px/1.4 monospace;padding:6px;max-height:40vh;overflow:auto;pointer-events:none;white-space:pre-wrap';
    var say = function (t) { box.textContent = (t + '\n' + box.textContent).slice(0, 3000); };
    window.addEventListener('error', function (e) { say('ERROR: ' + e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno); });
    var name = function (el) { return el ? el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 3).join('.') : '') : 'none'; };
    ['touchstart', 'pointerdown', 'click'].forEach(function (t) {
      document.addEventListener(t, function (e) { var p = e.touches ? e.touches[0] : e; say(t + ' on ' + name(e.target) + ' | top: ' + name(document.elementFromPoint ? document.elementFromPoint(p.clientX, p.clientY) : null)); }, true);
    });
    var addBox = function () { document.body.appendChild(box); say('debug on | ' + navigator.userAgent + ' | page parts: ' + ((document.getElementById('dc-root') || {}).childElementCount || 0)); };
    if (document.body) addBox(); else document.addEventListener('DOMContentLoaded', addBox);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
