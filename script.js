// PatternTrack website: light / dark switch and the waitlist form. No tracking, no cookies.
(function () {
  var root = document.documentElement;

  // ---- light / dark: light unless the visitor picks dark; the choice is kept in this browser only (localStorage)
  function current() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }
  function paint() {
    var dark = current() === 'dark';
    var tries = document.querySelectorAll('.theme-try');          // item 181: the button by the demo chart
    for (var i = 0; i < tries.length; i++) tries[i].textContent = dark ? 'Try light mode' : 'Try dark mode';
    var button = document.querySelector('.theme');
    if (!button) return;
    button.textContent = dark ? '☀' : '☾';
    button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('.theme, .theme-try')) return;
    var next = current() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (err) { /* private mode: just this page */ }
    paint();
    calmVideo();
  });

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
        if (res.ok && res.data && res.data.ok) { say(DONE, 'ok'); form.reset(); }
        else if (res.data && res.data.error === 'slow_down') { say(SLOW, 'err'); }
        else if (res.data && res.data.error === 'email') { say(BAD, 'err'); box.focus(); }
        else { say(BROKEN, 'err'); }
      }).catch(function () {
        say(OFFLINE, 'err');
      }).then(function () { button.disabled = false; });
    });
  }

  // ---- item 196: only the five app pictures marked data-zoom (Overview, Trader profile, Scanner, Check this trade,
  // Pattern AI) open full screen when clicked or tapped: the picture fills the screen edge to edge, in proportion, on a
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

  // ---- Trader profile: a live radar chart (test data), coloured like the app: Strong / Okay / Work on this.
  // Hover over a dot (tap on a phone, or Tab to it) for the details, as in the app's pop-up.
  // Item 164: the hover box is the app's short one: name, score (and lifetime), what it means (with the trade count),
  // and one way to improve. [name, this month, lifetime, trades, meaning, way to improve]
  var TRAITS = [
    ['Discipline', 74, 68, 42, 'Trades with no rule breaks.', 'To improve: check your rules before every entry.'],
    ['Entry timing', 58, 55, 36, 'Entries the Entry coach rated Good.', 'To improve: wait for a pullback or a flat base, not a spike.'],
    ['Patience', 47, 52, 36, 'Trades that were not chases.', 'To improve: skip a stock that already ran; wait for the next setup.'],
    ['Risk control', 86, 80, 42, 'Trades sized within your max risk.', 'To improve: size every trade from your stop.'],
    ['Loss control', 79, 71, 16, 'Losses closed at or before your stop.', 'To improve: place a stop order as soon as you buy.'],
    ['Composure', 53, 49, 42, 'Trades not taken right after a loss.', 'To improve: take a 10-minute break after a loss.'],
    ['Win rate', 62, 57, 42, 'Trades that made money.', 'To improve: take only your best setup.'],
    ['Reward to risk', 66, 61, 42, 'Your average win compared with your average loss.', 'To improve: hold winners to your target; cut losers at your stop.'],
    ['Consistency', 44, 47, 14, 'Green days, and how steady your daily results are.', 'To improve: keep your size the same every day.']
  ];
  // 'Avg 1.9 to 1' from the Reward to risk score, as the app (score = ratio / (1 + ratio) x 100)
  function ratioText(score) {
    if (score >= 99.95) return 'Avg 99 to 1';
    return 'Avg ' + (score / (100 - score)).toFixed(1).replace(/\.0$/, '') + ' to 1';
  }
  function band(score) { return score >= 70 ? ['strong', 'Strong'] : score >= 50 ? ['okay', 'Okay'] : ['work', 'Work on this']; }
  var SVG = 'http://www.w3.org/2000/svg', tip = null, pinned = null;

  function el(name, attrs, parent) {
    var node = document.createElementNS(SVG, name);
    for (var k in attrs) node.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(node);
    return node;
  }
  function hideTip() {
    if (tip) tip.hidden = true;
    if (pinned) pinned.classList.remove('on');
    pinned = null;
  }
  function showTip(dot, box) {
    var t = TRAITS[+dot.getAttribute('data-i')], b = band(t[1]);
    tip.innerHTML = '';
    var head = document.createElement('strong');      // 'Discipline · score 74 · Lifetime: 68'
    head.appendChild(document.createTextNode(t[0] + ' · ' + (t[0] === 'Reward to risk' ? ratioText(t[1]) + ' · ' : '')));
    var score = document.createElement('b');
    score.className = 'band ' + b[0]; score.textContent = 'score ' + t[1];
    head.appendChild(score);
    head.appendChild(document.createTextNode(' · Lifetime: ' + t[2]));
    var meaning = document.createElement('span');
    meaning.textContent = t[4] + ' (' + t[3] + ' trades)';
    var improve = document.createElement('span');
    improve.textContent = t[5];
    tip.appendChild(head); tip.appendChild(meaning); tip.appendChild(improve);
    tip.hidden = false;
    // Item 164: the box has its own space under the chart (the chart fills its card, so there is no room beside it):
    // it never covers the chart or its names, and nothing on the page moves when it appears.
  }

  function drawRadar() {
    var box = document.getElementById('radar');
    if (!box) return;
    var width = box.clientWidth || 600;
    var narrow = width < 560;
    var labelRoom = narrow ? 54 : 112;
    var R = Math.max(70, Math.min(230, width / 2 - labelRoom));
    var H = 2 * R + (narrow ? 110 : 96);
    var cx = width / 2, cy = H / 2;
    var n = TRAITS.length;
    var old = box.querySelector('svg'); if (old) old.remove();
    var oldFill = box.querySelector('.fill'); if (oldFill) oldFill.remove();
    var svg = el('svg', { viewBox: '0 0 ' + width + ' ' + H, role: 'img',
      'aria-label': 'Trader profile chart: ' + TRAITS.map(function (t) { return t[0] + ' ' + t[1]; }).join(', ') });
    function at(i, value) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / n;
      return [cx + Math.cos(a) * R * value / 100, cy + Math.sin(a) * R * value / 100];
    }
    function ring(value) { return TRAITS.map(function (t, i) { return at(i, value).join(','); }).join(' '); }
    [25, 50, 75, 100].forEach(function (v) {
      el('polygon', { 'class': 'grid', points: ring(v) }, svg);
      // the scale numbers go straight down, in the gap between Composure and Loss control (never under a dot)
      el('text', { 'class': 'ring-label', 'text-anchor': 'middle', x: cx, y: cy + R * v / 100 * Math.cos(Math.PI / n) - 3 }, svg).textContent = v;
    });
    TRAITS.forEach(function (t, i) {
      var end = at(i, 100);
      el('line', { 'class': 'spoke', x1: cx, y1: cy, x2: end[0], y2: end[1] }, svg);
      var lp = at(i, 100 + (narrow ? 13 : 11) * 100 / R);
      var anchor = Math.abs(lp[0] - cx) < 8 ? 'middle' : lp[0] > cx ? 'start' : 'end';
      var cut = t[0].indexOf(' ');
      var words = narrow && cut > 0 ? [t[0].slice(0, cut), t[0].slice(cut + 1)] : [t[0]];
      var y0 = lp[1] + 5 - (words.length - 1) * 8 + (lp[1] < cy - R * 0.9 ? -4 : lp[1] > cy + R * 0.9 ? 8 : 0);
      var label = el('text', { 'class': 'label', 'text-anchor': anchor, x: lp[0], y: y0 }, svg);
      if (narrow) label.style.fontSize = '12px';
      words.forEach(function (w, k) { el('tspan', { x: lp[0], dy: k ? (narrow ? 14 : 16) : 0 }, label).textContent = w; });
    });
    el('polygon', { 'class': 'life', points: TRAITS.map(function (t, i) { return at(i, t[2]).join(','); }).join(' ') }, svg);
    el('polygon', { 'class': 'area', points: TRAITS.map(function (t, i) { return at(i, t[1]).join(','); }).join(' ') }, svg);
    TRAITS.forEach(function (t, i) {
      var p = at(i, t[1]), b = band(t[1]);
      var dot = el('circle', { 'class': 'pt ' + b[0], cx: p[0], cy: p[1], r: narrow ? 9 : 10, tabindex: 0, 'data-i': i,
                               role: 'button', 'aria-label': t[0] + ' ' + t[1] + ', ' + b[1] }, svg);
      dot.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !pinned) showTip(dot, box); });
      dot.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !pinned) tip.hidden = true; });
      dot.addEventListener('focus', function () { if (!pinned) showTip(dot, box); });
      dot.addEventListener('blur', function () { if (!pinned) tip.hidden = true; });
      dot.addEventListener('click', function (e) {          // a tap (or click) keeps it open; again closes it
        e.stopPropagation();
        if (pinned === dot) { hideTip(); return; }
        hideTip(); pinned = dot; dot.classList.add('on'); showTip(dot, box);
      });
      dot.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dot.dispatchEvent(new MouseEvent('click')); } });
    });
    // Item 159: the inside of this month's shape is shaded like the app's: each point in its dot's colour (Strong
    // green, Okay yellow, Work on this red), blending smoothly from one point to the next around the centre (a conic
    // gradient, the app's QConicalGradient), cut to the shape and see-through so the grid shows.
    var fill = document.createElement('div');
    fill.className = 'fill';
    fill.setAttribute('aria-hidden', 'true');
    var stops = TRAITS.map(function (t, i) { return 'var(--fill-' + band(t[1])[0] + ') ' + (i * 360 / n).toFixed(2) + 'deg'; });
    stops.push('var(--fill-' + band(TRAITS[0][1])[0] + ') 360deg');
    fill.style.width = width + 'px'; fill.style.height = H + 'px';
    fill.style.background = 'conic-gradient(from 0deg at ' + cx + 'px ' + cy + 'px, ' + stops.join(', ') + ')';
    fill.style.clipPath = 'polygon(' + TRAITS.map(function (t, i) { var p = at(i, t[1]); return p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + 'px'; }).join(', ') + ')';
    box.insertBefore(svg, box.firstChild);
    box.insertBefore(fill, svg);
    if (!tip) {
      tip = document.createElement('div');
      tip.className = 'tip'; tip.hidden = true; tip.setAttribute('role', 'tooltip');
      box.appendChild(tip);
    }
    tip.hidden = true; pinned = null;
  }
  document.addEventListener('click', function (e) { if (pinned && !(e.target.closest && e.target.closest('.radar .pt'))) hideTip(); });
  var lastWidth = 0;
  window.addEventListener('resize', function () {
    var box = document.getElementById('radar');
    if (box && box.clientWidth !== lastWidth) { lastWidth = box.clientWidth; drawRadar(); }
  });

  // ---- the Trade replay clip (item 161): with "reduce motion" on, the still picture shows instead (styles.css) and
  // the video is stopped so it never plays or keeps downloading. Item 181: there is a light and a dark clip; only the
  // one that matches the page plays (the other is not downloaded), and a switch carries on at the same moment.
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  function calmVideo() {
    var videos = document.querySelectorAll('video.demo-video'), at = 0, i, v;
    for (i = 0; i < videos.length; i++) {
      v = videos[i];
      if (reduce && reduce.matches) { v.pause(); continue; }
      if (!v.classList.contains('only-' + current()) && !v.paused) { at = v.currentTime; v.pause(); }
    }
    if (reduce && reduce.matches) return;
    for (i = 0; i < videos.length; i++) {
      v = videos[i];
      if (!v.classList.contains('only-' + current()) || !v.paused) continue;
      if (at) v.currentTime = at;
      v.play().catch(function () {});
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
    paint();
    year();
    zoomable();
    drawRadar();
    var forms = document.querySelectorAll('form.join');
    for (var i = 0; i < forms.length; i++) setup(forms[i]);
  });
})();
