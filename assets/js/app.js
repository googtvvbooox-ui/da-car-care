/* DA site — motion + interaction */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var EN = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
  var T = function (ar, en) { return EN ? en : ar; };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- loader ---------- */
  var loader = $('#loader');
  function hideLoader() {
    if (!loader) return;
    loader.classList.add('is-done');
    setTimeout(function () { loader.style.display = 'none'; }, 700);
  }
  if (reduce) { hideLoader(); } else { setTimeout(hideLoader, 900); }
  window.addEventListener('load', function () { setTimeout(hideLoader, 500); });

  /* ---------- split text into words (Arabic-safe: words stay whole) ---------- */
  $$('[data-split]').forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach(function (word, i) {
      var w = document.createElement('span');
      w.className = 'w';
      var inner = document.createElement('i');
      inner.textContent = word;
      w.appendChild(inner);
      el.appendChild(w);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
      inner.style.transitionDelay = (reduce ? 0 : i * 0.055) + 's';
    });
  });

  /* ---------- reveal ---------- */
  var pending = $$('[data-reveal], [data-split]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    pending.forEach(function (el) { io.observe(el); });
  }
  function revealInView() {
    if (!pending.length) return;
    var h = window.innerHeight;
    pending = pending.filter(function (el) {
      if (el.classList.contains('in')) return false;
      var r = el.getBoundingClientRect();
      if (r.top < h * 0.92 && r.bottom > 0) { el.classList.add('in'); return false; }
      return true;
    });
  }

  /* ---------- manifesto word highlight ---------- */
  var mtext = $('[data-words]');
  var mwords = [];
  if (mtext) {
    var parts = mtext.textContent.trim().split(/\s+/);
    mtext.textContent = '';
    parts.forEach(function (word, i) {
      var s = document.createElement('span');
      s.className = 'w';
      s.textContent = word;
      mtext.appendChild(s);
      if (i < parts.length - 1) mtext.appendChild(document.createTextNode(' '));
      mwords.push(s);
    });
  }

  /* ---------- hex grids ---------- */
  function buildHex(el, opts) {
    if (!el) return [];
    opts = opts || {};
    var W = el.clientWidth || 1200, H = el.clientHeight || 800;
    var R = Math.max(30, Math.min(W, 1400) / (opts.divisor || 13));
    var hh = Math.sqrt(3) * R;
    var cols = Math.ceil(W / (1.5 * R)) + 1, rows = Math.ceil(H / hh) + 2;
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    var cells = [];
    for (var c = 0; c < cols; c++) {
      for (var r = 0; r < rows; r++) {
        var cx = c * 1.5 * R, cy = r * hh + (c % 2 ? hh / 2 : 0);
        var pts = [];
        for (var a = 0; a < 6; a++) {
          var ang = Math.PI / 180 * (60 * a);
          pts.push((cx + R * Math.cos(ang)).toFixed(1) + ',' + (cy + R * Math.sin(ang)).toFixed(1));
        }
        var poly = document.createElementNS(ns, 'polygon');
        poly.setAttribute('points', pts.join(' '));
        poly.setAttribute('class', 'hex-cell' + (opts.red && ((c * 7 + r * 3) % 11 === 0) ? ' red' : ''));
        svg.appendChild(poly);
        cells.push({ el: poly, order: cx * 0.6 + cy });
      }
    }
    el.innerHTML = '';
    el.appendChild(svg);
    cells.sort(function (a, b) { return a.order - b.order; });
    return cells;
  }

  function ignite(cells, step) {
    if (!cells.length) return;
    if (reduce) { cells.forEach(function (c) { c.el.classList.add('on'); }); return; }
    cells.forEach(function (c, i) {
      setTimeout(function () { c.el.classList.add('on'); }, Math.min(i * (step || 26), 2600));
    });
  }

  var heroCells = buildHex($('#heroHex'), { divisor: 12 });
  ignite(heroCells, 30);
  var teaserCells = buildHex($('#teaserHex'), { divisor: 10, red: true });
  var teaserEl = $('#teaser');
  if (teaserEl && 'IntersectionObserver' in window) {
    var tio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { ignite(teaserCells, 34); tio.disconnect(); } });
    }, { threshold: 0.25 });
    tio.observe(teaserEl);
  }

  /* ---------- nav ---------- */
  var nav = $('#nav'), burger = $('#burger');
  var lastY = 0;
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    nav.classList.toggle('is-stuck', y > 40);
    var docH = document.documentElement.scrollHeight - window.innerHeight;
    var bar = $('.progress span');
    if (bar) bar.style.width = (docH > 0 ? (y / docH) * 100 : 0) + '%';

    /* hero parallax */
    if (!reduce && y < window.innerHeight * 1.4) {
      var img = $('.hero__media img');
      if (img) img.style.transform = 'scale(1.06) translateY(' + (y * 0.16).toFixed(1) + 'px)';
      var hc = $('.hero__content');
      if (hc) { hc.style.transform = 'translateY(' + (y * -0.06).toFixed(1) + 'px)'; hc.style.opacity = String(Math.max(0, 1 - y / (window.innerHeight * 0.9))); }
    }

    revealInView();

    /* manifesto words */
    if (mwords.length) {
      var rect = mtext.getBoundingClientRect();
      var vh = window.innerHeight;
      /* read line at 78% of the viewport: the whole paragraph is lit before it leaves */
      var line = vh * 0.78;
      var p = (line - rect.top) / Math.max(1, rect.height);
      p = Math.max(0, Math.min(1, p));
      var on = Math.round(p * mwords.length);
      mwords.forEach(function (w, i) {
        w.classList.toggle('on', i < on);
        w.classList.toggle('hot', i === on - 1 && on < mwords.length);
      });
    }

    /* section parallax figures */
    if (!reduce) {
      $$('[data-parallax]').forEach(function (fig) {
        var r = fig.getBoundingClientRect();
        if (r.top < vh && r.bottom > 0) {
          var mid = (r.top + r.height / 2 - vh / 2) / vh;
          fig.style.transform = 'translateY(' + (mid * parseFloat(fig.dataset.parallax) * 100).toFixed(1) + 'px)';
        }
      });
    }
    lastY = y;
  }
  var vh = window.innerHeight;
  revealInView();
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { onScroll(); ticking = false; }); }
  }, { passive: true });
  onScroll();

  /* active nav link */
  var sections = ['services', 'space', 'work', 'contact'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var nio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        $$('[data-nav]').forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { nio.observe(s); });
  }

  /* mobile menu */
  if (burger) {
    burger.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      $('#menu').setAttribute('aria-hidden', open ? 'false' : 'true');
      document.body.classList.toggle('is-locked', open);
    });
    $$('#menu a').forEach(function (a) {
      a.addEventListener('click', function () {
        document.body.classList.remove('menu-open', 'is-locked');
        burger.setAttribute('aria-expanded', 'false');
        $('#menu').setAttribute('aria-hidden', 'true');
      });
    });
  }

  /* ---------- services hover preview ---------- */
  var slist = $('#slist'), prev = $('#sPreview');
  if (slist && prev) {
    var prevImg = prev.querySelector('img');
    slist.addEventListener('mousemove', function (e) {
      var row = e.target.closest('.srow');
      if (!row) return;
      $$('.srow', slist).forEach(function (r) { r.classList.toggle('is-hot', r === row); });
      if (prevImg.getAttribute('src') !== row.dataset.img) prevImg.src = row.dataset.img;
      var parent = prev.offsetParent || slist;
      var pr = parent.getBoundingClientRect();
      prev.style.left = Math.max(24, Math.min(90, pr.width * 0.06)) + 'px';
      prev.style.top = (e.clientY - pr.top) + 'px';
      prev.classList.add('on');
    });
    slist.addEventListener('mouseleave', function () {
      prev.classList.remove('on');
      $$('.srow', slist).forEach(function (r) { r.classList.remove('is-hot'); });
    });
    $$('.srow', slist).forEach(function (row) {
      row.addEventListener('focus', function () { $$('.srow', slist).forEach(function (r) { r.classList.toggle('is-hot', r === row); }); });
      row.addEventListener('blur', function () { row.classList.remove('is-hot'); });
    });
  }

  /* ---------- before / after slider ---------- */
  var ba = $('#ba'), handle = $('#baHandle'), after = $('#baAfter');
  if (ba && handle && after) {
    var dragging = false;
    function setP(clientX) {
      var r = ba.getBoundingClientRect();
      var x = clientX - r.left;
      /* RTL: keep the reveal anchored to the physical left edge */
      var p = Math.max(2, Math.min(98, (x / r.width) * 100));
      ba.style.setProperty('--p', p + '%');
      handle.setAttribute('aria-valuenow', Math.round(p));
    }
    ba.addEventListener('pointerdown', function (e) { dragging = true; ba.setPointerCapture(e.pointerId); setP(e.clientX); });
    ba.addEventListener('pointermove', function (e) { if (dragging) setP(e.clientX); });
    window.addEventListener('pointerup', function () { dragging = false; });
    handle.addEventListener('keydown', function (e) {
      var cur = parseFloat(getComputedStyle(ba).getPropertyValue('--p')) || 50;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); ba.style.setProperty('--p', Math.min(98, cur + 4) + '%'); handle.setAttribute('aria-valuenow', Math.round(Math.min(98, cur + 4))); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); ba.style.setProperty('--p', Math.max(2, cur - 4) + '%'); handle.setAttribute('aria-valuenow', Math.round(Math.max(2, cur - 4))); }
    });
  }

  /* ---------- cursor ---------- */
  var cur = $('.cursor');
  if (cur && window.matchMedia('(pointer:fine)').matches && !reduce) {
    document.body.classList.add('has-cursor');
    var cx = 0, cy = 0, rx = 0, ry = 0;
    window.addEventListener('mousemove', function (e) { cx = e.clientX; cy = e.clientY; }, { passive: true });
    (function loop() {
      rx += (cx - rx) * 0.18; ry += (cy - ry) * 0.18;
      cur.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
      requestAnimationFrame(loop);
    })();
    document.addEventListener('mouseover', function (e) {
      var hot = e.target.closest('a,button,.srow,.ba,.nav__links a');
      cur.classList.toggle('is-hot', !!hot);
    });
  }

  /* ---------- rebuild hex on big resize ---------- */
  var lastW = window.innerWidth;
  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      if (Math.abs(window.innerWidth - lastW) < 140) return;
      lastW = window.innerWidth;
      ignite(buildHex($('#heroHex'), { divisor: 12 }), 6);
      ignite(buildHex($('#teaserHex'), { divisor: 10, red: true }), 6);
    }, 350);
  });
  /* ---------- theme ---------- */
  var root = document.documentElement;
  var tbtns = $$('[data-theme-toggle]');
  var tmeta = document.querySelector('meta[name="theme-color"]');
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    if (tmeta) tmeta.setAttribute('content', t === 'light' ? '#f5f4f1' : '#0a0a0a');
    tbtns.forEach(function (b) {
      b.setAttribute('aria-pressed', t === 'light' ? 'true' : 'false');
      b.setAttribute('aria-label', t === 'light' ? T('التبديل إلى الوضع الداكن', 'Switch to dark mode') : T('التبديل إلى الوضع الفاتح', 'Switch to light mode'));
    });
  }
  if (tbtns.length) {
    setTheme(root.getAttribute('data-theme') || 'dark');
    tbtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        setTheme(next);
        try { localStorage.setItem('da-theme', next); } catch (e) {}
      });
    });
  }

  /* ---------- language switch keeps the current section ---------- */
  var lsws = $$('[data-lang]');
  if (lsws.length) {
    var syncLang = function () {
      lsws.forEach(function (a) { a.setAttribute('href', a.getAttribute('data-base') + (location.hash || '')); });
    };
    syncLang();
    window.addEventListener('hashchange', syncLang);
  }

  /* ---------- gallery lightbox ---------- */
  var figs = $$('.space__fig[data-full]');
  if (figs.length) {
    var lb = document.createElement('div');
    lb.className = 'lb';
    lb.id = 'lb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', T('عارض الصور', 'Image viewer'));
    lb.setAttribute('aria-hidden', 'true');
    lb.innerHTML =
      '<button class="lb__close" type="button" aria-label="' + T('إغلاق', 'Close') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '<button class="lb__nav lb__nav--next" type="button" aria-label="' + T('الصورة التالية', 'Next image') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg></button>' +
      '<img class="lb__img" alt="">' +
      '<button class="lb__nav lb__nav--prev" type="button" aria-label="' + T('الصورة السابقة', 'Previous image') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 6l6 6-6 6"/></svg></button>' +
      '<div class="lb__count mono" aria-live="polite"></div>';
    document.body.appendChild(lb);
    var lbImg = $('.lb__img', lb), lbCount = $('.lb__count', lb);
    var lbClose = $('.lb__close', lb), lbNext = $('.lb__nav--next', lb), lbPrev = $('.lb__nav--prev', lb);
    var lbIndex = 0, lbLast = null;
    function lbShow(i) {
      lbIndex = (i + figs.length) % figs.length;
      var fig = figs[lbIndex];
      var inner = fig.querySelector('img');
      lbImg.src = fig.getAttribute('data-full');
      lbImg.alt = inner ? inner.alt : '';
      lbCount.textContent = (lbIndex + 1) + ' / ' + figs.length;
    }
    function lbOpen(i) {
      lbLast = document.activeElement;
      lbShow(i);
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-locked');
      lbClose.focus();
    }
    function lbCloseFn() {
      lb.classList.remove('is-open');
      lb.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
      if (lbLast && lbLast.focus) lbLast.focus();
    }
    figs.forEach(function (fig, i) {
      fig.addEventListener('click', function () { lbOpen(i); });
      fig.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lbOpen(i); }
      });
    });
    lbClose.addEventListener('click', lbCloseFn);
    lbNext.addEventListener('click', function () { lbShow(lbIndex + 1); });
    lbPrev.addEventListener('click', function () { lbShow(lbIndex - 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lbCloseFn(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') { e.preventDefault(); lbCloseFn(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); lbShow(lbIndex + 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); lbShow(lbIndex - 1); }
      else if (e.key === 'Tab') {
        var f = [lbClose, lbNext, lbPrev], k = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(k + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
      }
    });
  }

  /* ---------- before / after: slow autoplay ---------- */
  if (ba && handle && after && !reduce) {
    var baAuto = true, baRaf = null, baPhase = 0;
    function baTo(target) {
      var start = parseFloat(ba.style.getPropertyValue('--p')) || 50;
      var t0 = 0, dur = 1500;
      if (baRaf) cancelAnimationFrame(baRaf);
      function step(t) {
        if (!t0) t0 = t;
        var k = Math.min(1, (t - t0) / dur);
        var e = 1 - Math.pow(1 - k, 3);
        var v = start + (target - start) * e;
        ba.style.setProperty('--p', v.toFixed(2) + '%');
        handle.setAttribute('aria-valuenow', Math.round(v));
        if (k < 1) baRaf = requestAnimationFrame(step);
      }
      baRaf = requestAnimationFrame(step);
    }
    var baTimer = setInterval(function () {
      if (!baAuto) return;
      var r = ba.getBoundingClientRect();
      if (r.top > window.innerHeight || r.bottom < 0) return;
      baPhase = baPhase ? 0 : 1;
      baTo(baPhase ? 63 : 37);
    }, 6200);
    function stopAuto() {
      baAuto = false;
      clearInterval(baTimer);
      if (baRaf) cancelAnimationFrame(baRaf);
    }
    ba.addEventListener('pointerdown', stopAuto, { passive: true });
    ba.addEventListener('mouseenter', stopAuto);
    ba.addEventListener('focusin', stopAuto);
  }


})();
