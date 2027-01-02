// PatternTrack website: the waitlist form, full-screen pictures, the Trader profile dots and the replay clip. Always
// light (item 202: the dark mode switch is gone). No tracking, no cookies.
(function () {
  var root = document.documentElement;

  // ---- the year in the footer
  function year() {
    var spans = document.querySelectorAll('.year');
    for (var i = 0; i < spans.length; i++) spans[i].textContent = String(new Date().getFullYear());
  }

  // ---- waitlist (item 159): the email goes to PatternTrack's own server function (config.js), which saves it and
  // sends one confirmation email. Nothing else is sent, and the page never reloads or opens an email app.
  var opened = Date.now();
  var EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  var DONE = "You're on the list. We'll email you when PatternTrack is ready.";
  var BAD = 'Please type a full email address, like you@example.com.';
  var OFFLINE = 'Could not reach the server. Check your internet connection and try again.';
  var BROKEN = 'Something went wrong on our side. Please try again in a few minutes.';
  var SLOW = 'Too many tries from here. Please wait a few minutes and try again.';

  // ---- item 297: after the email is in, one optional question: what do you trade? (more than one can be picked; leaving it
  // is fine). The same server function adds it to that sign-up; it never sends a second email.
  var TRADES = [['small', 'Small caps'], ['large', 'Large caps'], ['options', 'Options'], ['futures', 'Futures'], ['other', 'Other']];
  function ask(form, msg, email, url) {
    var old = form.parentNode.querySelector('.ask');
    if (old) old.remove();
    var box = document.createElement('fieldset'), title = document.createElement('legend'), row = document.createElement('div');
    var send = document.createElement('button'), told = document.createElement('p');
    box.className = 'ask'; row.className = 'ask-row'; told.className = 'msg'; told.setAttribute('role', 'status');
    title.textContent = 'What do you trade? (optional)';
    TRADES.forEach(function (t) {
      var label = document.createElement('label'), tick = document.createElement('input');
      tick.type = 'checkbox'; tick.value = t[0];
      label.appendChild(tick); label.appendChild(document.createTextNode(' ' + t[1]));
      row.appendChild(label);
    });
    send.type = 'button'; send.className = 'btn small'; send.textContent = 'Send'; send.disabled = true;
    function picked() { return [].slice.call(row.querySelectorAll('input:checked')).map(function (i) { return i.value; }); }
    row.addEventListener('change', function () { send.disabled = !picked().length; });
    send.addEventListener('click', function () {
      send.disabled = true;
      fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' },
                   body: JSON.stringify({ email: email, trades: picked(), website: '', ms: Date.now() - opened }) })
        .then(function (r) { if (!r.ok) throw new Error('no'); row.remove(); send.remove(); told.textContent = 'Thank you.'; told.className = 'msg ok'; })
        .catch(function () { told.textContent = OFFLINE; told.className = 'msg err'; send.disabled = false; });
    });
    [title, row, send, told].forEach(function (x) { box.appendChild(x); });
    msg.parentNode.insertBefore(box, msg.nextSibling);
  }

  function setup(form) {
    var box = form.querySelector('input[type="email"]');
    var trap = form.querySelector('.hp input');
    var button = form.querySelector('button');
    var msg = form.parentNode.querySelector('.msg');
    function say(text, kind) { msg.textContent = text; msg.className = 'msg ' + (kind || ''); }
    box.addEventListener('input', function () { if (msg.classList.contains('err')) say(''); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = (box.value || '').trim();
      if (!EMAIL.test(email) || email.length > 254) { say(BAD, 'err'); box.focus(); return; }
      if (trap && trap.value) { say(DONE, 'ok'); form.reset(); return; }   // a bot filled the hidden box
      var url = (window.PATTERNTRACK_WAITLIST_URL || '').trim();
      if (!url) { say(BROKEN, 'err'); return; }
      button.disabled = true;
      say('Adding you…');
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, source: form.getAttribute('data-source') || 'website',
                               website: trap ? trap.value : '', ms: Date.now() - opened })
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (data) { return { ok: r.ok, data: data }; });
      }).then(function (res) {
        if (res.ok && res.data && res.data.ok) { say(DONE, 'ok'); form.reset(); ask(form, msg, email, url); }
        else if (res.data && res.data.error === 'slow_down') { say(SLOW, 'err'); }
        else if (res.data && res.data.error === 'email') { say(BAD, 'err'); box.focus(); }
        else { say(BROKEN, 'err'); }
      }).catch(function () {
        say(OFFLINE, 'err');
      }).then(function () { button.disabled = false; });
    });
  }

  // ---- item 196: only the app pictures marked data-zoom (item 197: Overview, Scanner, Check this trade, Trade
  // history, Pattern AI, Cloud sync and the Paper Overview; not the Trader profile, whose dots are hoverable) open full screen when clicked or tapped: the picture fills the screen edge to edge, in proportion, on a
  // dark backdrop (the browser's own full screen where it allows it). A click, Esc or the X closes it. No other picture
  // or video reacts to a click.
  var zoomed = null, before = null;
  function closeZoom() {
    if (!zoomed) return;
    var box = zoomed;
    zoomed = null;
    if (document.fullscreenElement === box && document.exitFullscreen) document.exitFullscreen().catch(function () {});
    else if (document.webkitFullscreenElement === box && document.webkitExitFullscreen) document.webkitExitFullscreen();
    box.remove();
    document.body.style.overflow = '';
    if (before) before.focus();
  }
  function openZoom(img) {
    before = img;
    zoomed = document.createElement('div');
    zoomed.className = 'zoom';
    zoomed.setAttribute('role', 'dialog');
    zoomed.setAttribute('aria-modal', 'true');
    zoomed.setAttribute('aria-label', img.getAttribute('alt') || 'Picture');
    var big = document.createElement('img');
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    var close = document.createElement('button');
    close.type = 'button'; close.textContent = '\u00d7'; close.setAttribute('aria-label', 'Close the picture');
    close.addEventListener('click', function (e) { e.stopPropagation(); closeZoom(); });
    zoomed.appendChild(big); zoomed.appendChild(close);
    zoomed.addEventListener('click', closeZoom);
    document.body.appendChild(zoomed);
    document.body.style.overflow = 'hidden';
    var full = zoomed.requestFullscreen || zoomed.webkitRequestFullscreen;
    if (full) { try { var r = full.call(zoomed); if (r && r.catch) r.catch(function () {}); } catch (err) {} }
    close.focus();
  }
  function leftFullscreen() {           // Esc in the browser's full screen leaves it first: close the picture too
    if (zoomed && !document.fullscreenElement && !document.webkitFullscreenElement) closeZoom();
  }
  document.addEventListener('fullscreenchange', leftFullscreen);
  document.addEventListener('webkitfullscreenchange', leftFullscreen);
  document.addEventListener('click', function (e) {
    var img = e.target.closest && e.target.closest('img[data-zoom]');
    if (img && !zoomed) openZoom(img);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeZoom(); hideTip(); }
    var img = e.target.closest && e.target.closest('img[data-zoom]');
    if (img && !zoomed && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openZoom(img); }
  });
  function zoomable() {
    var imgs = document.querySelectorAll('img[data-zoom]');
    for (var i = 0; i < imgs.length; i++) {
      imgs[i].setAttribute('tabindex', '0');
      imgs[i].setAttribute('role', 'button');
    }
  }

  // ---- item 197: the Trader profile is the app's own picture; each of its nine chart dots is a button laid over the
  // picture at the same spot (x and y as a share of the picture, written by the app's screenshot tool). Hover, Tab to
  // it or tap it to see the score and how it is worked out, in the box under the picture (it never covers the chart).
  // [x, y, [the app's pop-up lines: name, score and lifetime; what it counts; one way to improve]]
  var DOTS = [
    [0.47705, 0.40781, ["Discipline · score 75 · Lifetime: 84", "Green at 67 or higher", "Trades with no rule breaks. (24 trades)", "To improve: check your rules before every entry."]],
    [0.51855, 0.54297, ["Entry timing · score 29 · Lifetime: 43", "Red under 33", "Entries the Entry coach rated Good. (24 trades)", "To improve: wait for a pullback or a flat base, not a spike."]],
    [0.57812, 0.59375, ["Patience · score 54 · Lifetime: 53", "Yellow at 33 to 66", "Trades that were not chases. (24 trades)", "To improve: skip a stock that already ran; wait for the next setup."]],
    [0.59863, 0.73438, ["Risk control · score 79 · Lifetime: 94", "Green at 67 or higher", "Trades sized within your max risk. (24 trades)", "To improve: size every trade from your stop."]],
    [0.52637, 0.83906, ["Loss control · score 82 · Lifetime: 69", "Green at 67 or higher", "Losses closed at or before your stop. (11 trades)", "To improve: place a stop order as soon as you buy."]],
    [0.4248, 0.85234, ["Composure · score 88 · Lifetime: 98", "Green at 67 or higher", "Trades not taken right after a loss. (24 trades)", "To improve: take a 10-minute break after a loss."]],
    [0.39062, 0.70156, ["Win rate · score 52 · Lifetime: 56", "Green at 50% or higher", "Trades that made money. (24 trades)", "To improve: take only your best setup."]],
    [0.36035, 0.58906, ["Reward to risk · Avg 1.9 to 1 · score 65 · Lifetime: 50", "Yellow at 1 to 1 up to 2 to 1", "Your average win compared with your average loss. (24 trades)", "To improve: hold winners to your target; cut losers at your stop."]],
    [0.4043, 0.48359, ["Consistency · score 61 · Lifetime: 54", "Yellow at 33 to 66", "Green days, and how steady your daily results are. (24 trades)", "To improve: keep your size the same every day."]]
  ];
  // item 198: each dot's band is the app's own colour on the picture, never guessed from the score. Item 204: one rule
  // in the app (under 33 red, 33 to 66 yellow, 67 and up green; Win rate 40 / 50), the same as band() below
  var BANDS = {strong: ['strong', 'Strong'], okay: ['okay', 'Okay'], work: ['work', 'Work on this']};
  var DOT_BAND = ['strong', 'work', 'okay', 'strong', 'strong', 'strong', 'strong', 'okay', 'okay'];
  function band(score, i) {
    if (i !== undefined && DOT_BAND[i]) return BANDS[DOT_BAND[i]];
    return score >= 67 ? BANDS.strong : score >= 33 ? BANDS.okay : BANDS.work;
  }
  var tip = null, pinned = null;
  function scoreOf(line) { var m = /score (\d+)/.exec(line); return m ? +m[1] : null; }
  function hideTip() {
    if (tip) tip.hidden = true;
    if (pinned) pinned.classList.remove('on');
    pinned = null;
  }
  function showTip(i) {
    var d = DOTS[i], head = d[2][0], score = scoreOf(head), b = band(score, i);
    tip.innerHTML = '';
    var strong = document.createElement('strong');
    var at = head.indexOf('score ' + score);
    strong.appendChild(document.createTextNode(head.slice(0, at)));
    var mark = document.createElement('b');
    mark.className = 'band ' + b[0]; mark.textContent = 'score ' + score + ' (' + b[1] + ')';
    strong.appendChild(mark);
    strong.appendChild(document.createTextNode(head.slice(at + ('score ' + score).length)));
    tip.appendChild(strong);
    for (var k = 1; k < d[2].length; k++) {
      var line = document.createElement('span'); line.textContent = d[2][k]; tip.appendChild(line);
    }
    tip.hidden = false;
    placeTip(i);
  }
  // item 198: the box sits inside the picture beside the dot (right of it, or left near the right edge; above or below
  // so it stays inside the window), like the app's tooltip
  function placeTip(i) {
    var box = tip.parentNode, w = box.clientWidth, h = box.clientHeight;
    var x = DOTS[i][0] * w, y = DOTS[i][1] * h, tw = tip.offsetWidth, th = tip.offsetHeight, gap = 18;
    var left = x + gap + tw <= w - 4 ? x + gap : x - gap - tw;
    if (left < 4) left = Math.max(4, Math.min(w - tw - 4, x - tw / 2));
    var top = y - th / 2;
    if (left === Math.max(4, Math.min(w - tw - 4, x - tw / 2)) && left !== x + gap && left !== x - gap - tw)
      top = y + gap + th <= h - 4 ? y + gap : y - gap - th;
    top = Math.max(4, Math.min(h - th - 4, top));
    tip.style.left = left + 'px'; tip.style.top = top + 'px';
  }
  function profileDots() {
    var box = document.getElementById('profile-dots');
    tip = document.getElementById('profile-tip');
    if (!box || !tip) return;
    DOTS.forEach(function (d, i) {
      var score = scoreOf(d[2][0]), b = band(score, i);
      var dot = document.createElement('button');
      dot.type = 'button'; dot.className = 'dot ' + b[0];
      dot.style.left = (d[0] * 100) + '%'; dot.style.top = (d[1] * 100) + '%';
      dot.setAttribute('aria-label', d[2][0].split(' \u00b7 ')[0] + ' ' + score + ', ' + b[1]);
      dot.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !pinned) showTip(i); });
      dot.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !pinned) tip.hidden = true; });
      dot.addEventListener('focus', function () { if (!pinned) showTip(i); });
      dot.addEventListener('blur', function () { if (!pinned) tip.hidden = true; });
      dot.addEventListener('click', function (e) {          // a tap (or click) keeps it open; again closes it
        e.stopPropagation();
        if (pinned === dot) { hideTip(); return; }
        hideTip(); pinned = dot; dot.classList.add('on'); showTip(i);
      });
      box.appendChild(dot);
    });
  }
  document.addEventListener('click', function (e) { if (pinned && !(e.target.closest && e.target.closest('.profile-dots .dot'))) hideTip(); });

  // ---- the Trade replay clip (item 161): with "reduce motion" on, the still picture shows instead (styles.css) and
  // the video is stopped so it never plays or keeps downloading. Item 202: one clip (the light one), the site is
  // always light.
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  function calmVideo() {
    var videos = document.querySelectorAll('video.demo-video');
    for (var i = 0; i < videos.length; i++) {
      if (reduce && reduce.matches) videos[i].pause();
      else if (videos[i].paused) videos[i].play().catch(function () {});
    }
  }
  if (reduce && reduce.addEventListener) reduce.addEventListener('change', calmVideo);

  // ---- item 196: no picture-in-picture on any video (Edge and Chrome could pop the replay out on their own): the
  // attribute is in the page too; this also covers any video added later, and puts one back if a browser pops it out.
  function noPictureInPicture() {
    var videos = document.querySelectorAll('video');
    for (var i = 0; i < videos.length; i++) {
      videos[i].disablePictureInPicture = true;
      videos[i].setAttribute('disablepictureinpicture', '');
      videos[i].setAttribute('controlslist', 'nopictureinpicture nodownload noremoteplayback');
      videos[i].autoPictureInPicture = false;
      videos[i].removeAttribute('autopictureinpicture');
      videos[i].addEventListener('enterpictureinpicture', function () {
        if (document.exitPictureInPicture) document.exitPictureInPicture().catch(function () {});
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    noPictureInPicture();
    calmVideo();
    year();
    zoomable();
    profileDots();
    var forms = document.querySelectorAll('form.join');
    for (var i = 0; i < forms.length; i++) setup(forms[i]);
  });
})();

// item 299: the link of the part of the page in view is marked at the top
(function () {
  var links = [].slice.call(document.querySelectorAll('.top nav a[href^="#"]:not(.btn)'));
  var parts = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  if (!links.length || parts.indexOf(null) >= 0) return;
  function mark() {
    var line = window.innerHeight * 0.4;
    links.forEach(function (a, i) {
      var box = parts[i].getBoundingClientRect(), on = box.top <= line && box.bottom > line;
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', mark, { passive: true });
  window.addEventListener('resize', mark);
  mark();
})();

// item 200: the green launch bar scrolls to the waitlist sign-up and puts the cursor in its email box
(function () {
  var bar = document.getElementById('launch-bar');
  var form = document.getElementById('waitlist');
  if (!bar || !form) return;
  bar.addEventListener('click', function (event) {
    event.preventDefault();
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    var email = form.querySelector('input[type="email"]');
    if (email) setTimeout(function () { email.focus({ preventScroll: true }); }, 450);
    if (history.replaceState) history.replaceState(null, '', '#waitlist');
  });
})();
