/* Tiny Star — newsletter form on the home page.
   A separate, optional opt-in: it only adds the email to the newsletter list (Supabase function
   newsletter_subscribe). It does not create an account. Nothing is written to the console. */
(function () {
  'use strict';
  var CFG = window.TS_CONFIG || {}, TXT = window.TS_CONSENT || {};
  function msg(text, bad) {
    var el = document.getElementById('ts-news-msg'); if (!el) return;
    el.textContent = text; el.style.color = bad ? '#c2410c' : '#1f4fd1';
  }
  function subscribe() {
    var input = document.getElementById('ts-news-email'), btn = document.getElementById('ts-news-btn');
    if (!input) return;
    var email = (input.value || '').trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { msg('Please type your email address.', true); return; }
    if (!CFG.supabaseUrl) { msg('The newsletter is coming soon. Thank you!', false); return; }
    if (btn) btn.disabled = true;
    fetch(CFG.supabaseUrl + '/rest/v1/rpc/newsletter_subscribe', {
      method: 'POST',
      headers: { apikey: CFG.supabaseAnonKey, Authorization: 'Bearer ' + CFG.supabaseAnonKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_email: email, p_wording_version: TXT.version || '' })
    }).then(function (r) {
      if (!r.ok) throw new Error();
      input.value = ''; msg('Thank you! You’re on the Tiny Star newsletter list. ⭐', false);
    }).catch(function () { msg('Something went wrong. Please try again in a moment.', true); })
      .then(function () { if (btn) btn.disabled = false; });
  }
  document.addEventListener('click', function (e) { if (e.target && e.target.id === 'ts-news-btn') subscribe(); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target && e.target.id === 'ts-news-email') subscribe(); }, true);
})();
