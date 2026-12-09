// PatternTrack website: light / dark switch and the waitlist form. No tracking, no cookies.
(function () {
  var root = document.documentElement;

  // ---- light / dark: the visitor's choice is kept in this browser only (localStorage)
  function current() {
    var set = root.getAttribute('data-theme');
    if (set) return set;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function paint() {
    var button = document.querySelector('.theme');
    if (!button) return;
    var dark = current() === 'dark';
    button.textContent = dark ? '☀' : '☾';
    button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('.theme')) return;
    var next = current() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (err) { /* private mode: just this page */ }
    paint();
  });

  // ---- the year in the footer
  function year() {
    var spans = document.querySelectorAll('.year');
    for (var i = 0; i < spans.length; i++) spans[i].textContent = String(new Date().getFullYear());
  }

  // ---- waitlist: the email goes to PatternTrack's own server (config.js); nothing else is sent
  var opened = Date.now();
  var EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

  function setup(form) {
    var box = form.querySelector('input[type="email"]');
    var trap = form.querySelector('.hp input');
    var button = form.querySelector('button');
    var msg = form.parentNode.querySelector('.msg');
    function say(text, kind) { msg.textContent = text; msg.className = 'msg ' + (kind || ''); }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = (box.value || '').trim();
      if (!EMAIL.test(email) || email.length > 254) { say('Please type a full email address, like you@example.com.', 'err'); box.focus(); return; }
      if (trap && trap.value) { say('Thanks! You are on the list.', 'ok'); form.reset(); return; }   // a bot filled the hidden box
      var url = (window.PATTERNTRACK_WAITLIST_URL || '').trim();
      if (!url) {
        window.location.href = 'mailto:john@patterntrackpro.com?subject=' + encodeURIComponent('PatternTrack waitlist') +
          '&body=' + encodeURIComponent('Please add me to the PatternTrack waitlist: ' + email);
        say('Your email app opened with a short note. Send it and you are on the list.', 'ok');
        return;
      }
      button.disabled = true;
      say('Adding you…');
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, website: trap ? trap.value : '', ms: Date.now() - opened })
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (data) { return { ok: r.ok, data: data }; });
      }).then(function (res) {
        if (res.ok) { say('Thanks! You are on the list. We will email you when PatternTrack is ready.', 'ok'); form.reset(); }
        else if (res.data && res.data.error === 'slow_down') { say('Too many tries from here. Please wait a few minutes and try again.', 'err'); }
        else if (res.data && res.data.error === 'email') { say('Please type a full email address, like you@example.com.', 'err'); }
        else { say('Something went wrong. Please try again, or email john@patterntrackpro.com.', 'err'); }
      }).catch(function () {
        say('Could not reach the server. Check your internet connection and try again.', 'err');
      }).then(function () { button.disabled = false; });
    });
  }

  // ---- a screenshot opens full size when clicked or tapped (small on phones)
  document.addEventListener('click', function (e) {
    var img = e.target.closest && e.target.closest('.shot img');
    if (img) window.open(img.getAttribute('src'), '_blank', 'noopener');
  });

  document.addEventListener('DOMContentLoaded', function () {
    paint();
    year();
    var forms = document.querySelectorAll('form.join');
    for (var i = 0; i < forms.length; i++) setup(forms[i]);
  });
})();
