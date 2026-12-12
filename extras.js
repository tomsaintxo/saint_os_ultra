/* =========================================================
   EXTRAS
   1. Next-release countdown + pre-save (switched on in index.html)
   2. News: "load older" button
   3. One-time mailing-list pop-up
========================================================= */

(function () {

  /* ---------- 1. NEXT RELEASE COUNTDOWN ---------- */

  var next = document.getElementById('nextDrop');

  if (next && next.dataset.on === 'true') {

    var title = document.getElementById('nextTitle');
    var count = document.getElementById('nextCountdown');
    var presave = document.getElementById('nextPresave');

    var target = new Date(next.dataset.date + 'T00:00:00');

    if (title && next.dataset.title) title.textContent = next.dataset.title.toUpperCase();

    if (presave) {
      if (next.dataset.presave) presave.href = next.dataset.presave;
      else presave.hidden = true;
    }

    var pad = function (n) { return (n < 10 ? '0' : '') + n; };

    var tick = function () {
      var ms = target - new Date();
      if (isNaN(ms)) { next.hidden = true; return; }
      if (ms <= 0) {
        count.textContent = 'OUT NOW';
        if (presave) presave.textContent = '[ LISTEN NOW ]';
        return;
      }
      var d = Math.floor(ms / 864e5);
      var h = Math.floor(ms / 36e5) % 24;
      var m = Math.floor(ms / 6e4) % 60;
      var s = Math.floor(ms / 1e3) % 60;
      count.textContent = d + 'D ' + pad(h) + 'H ' + pad(m) + 'M ' + pad(s) + 'S';
      setTimeout(tick, 1000);
    };

    next.hidden = false;
    tick();
  }


  /* ---------- 1b. LATEST RELEASE: hover preview ----------
     Same as the releases under MUSIC: with a mouse, hovering the
     artwork plays the preview; on phones a tap just opens the link. */

  var latestArt = document.querySelector('.latest-art[data-audio]');
  var previewEl = document.getElementById('preview');
  var isTouchDevice = document.documentElement.classList.contains('touch') ||
    window.matchMedia('(hover: none)').matches;

  if (latestArt && previewEl && !isTouchDevice) {

    latestArt.addEventListener('pointerenter', function (event) {
      if (event.pointerType !== 'mouse') return;
      var site = document.getElementById('site');
      if (!site || site.classList.contains('hidden')) return;
      document.querySelectorAll('.release.active').forEach(function (c) { c.classList.remove('active'); });
      previewEl.muted = false;
      previewEl.src = latestArt.dataset.audio;
      previewEl.volume = .52;
      var playing = previewEl.play();
      if (playing && playing.catch) playing.catch(function () {});
      latestArt.classList.add('is-playing');
    });

    latestArt.addEventListener('pointerleave', function (event) {
      if (event.pointerType !== 'mouse') return;
      previewEl.pause();
      try { previewEl.currentTime = 0; } catch (e) {}
      latestArt.classList.remove('is-playing');
    });
  }


  /* ---------- 2. NEWS: LOAD OLDER ---------- */

  var olderBtn = document.getElementById('olderBtn');
  var updateList = document.getElementById('updateList');

  if (olderBtn && updateList) {
    if (!updateList.querySelector('.is-older')) olderBtn.hidden = true;
    olderBtn.addEventListener('click', function () {
      var open = updateList.classList.toggle('show-older');
      olderBtn.textContent = open ? '[ SHOW LESS ]' : '[ LOAD OLDER TRANSMISSIONS ]';
    });
  }


  /* ---------- 3. ONE-TIME SIGN-UP POP-UP ----------
     Shows once per visitor (then not again for 60 days), only after
     they've entered the site and either spent 35 seconds on it or
     scrolled halfway down. Never shows if they've already signed up
     with one of the other boxes. */

  var popup = document.getElementById('signalPopup');
  if (!popup) return;

  var KEY = 'ts_popup_seen';
  var DAYS = 60;

  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  var recently = function () {
    var t = parseInt(store.get(KEY) || '0', 10);
    return t && (Date.now() - t) < DAYS * 864e5;
  };

  var shown = false;
  var timer = null;

  function track(name) {
    var gc = window.goatcounter;
    if (gc && gc.count) {
      try { gc.count({ path: 'click/popup-' + name, title: 'Pop-up: ' + name, event: true }); } catch (e) {}
    }
  }

  function show() {
    if (shown || recently()) return;
    var site = document.getElementById('site');
    if (!site || site.classList.contains('hidden')) return;   // not entered yet
    shown = true;
    store.set(KEY, String(Date.now()));
    popup.hidden = false;
    requestAnimationFrame(function () { popup.classList.add('is-open'); });
    track('shown');
  }

  function hide() {
    popup.classList.remove('is-open');
    setTimeout(function () { popup.hidden = true; }, 250);
  }

  document.getElementById('popupClose').addEventListener('click', function () {
    hide();
    track('closed');
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !popup.hidden) hide();
  });

  /* Signed up anywhere on the site = never show the pop-up */
  document.addEventListener('submit', function (e) {
    if (e.target && e.target.classList && e.target.classList.contains('signal-form')) {
      store.set(KEY, String(Date.now() + 3650 * 864e5));
      if (!popup.contains(e.target)) clearTimeout(timer);
    }
  }, true);

  function arm() {
    if (recently()) return;
    timer = setTimeout(show, 35000);
    window.addEventListener('scroll', function onScroll() {
      var depth = (window.scrollY + window.innerHeight) / document.documentElement.scrollHeight;
      if (depth > 0.5) {
        window.removeEventListener('scroll', onScroll);
        show();
      }
    }, { passive: true });
  }

  var enter = document.getElementById('enterBtn');
  if (enter) enter.addEventListener('click', function () { setTimeout(arm, 1500); }, { once: true });

})();
