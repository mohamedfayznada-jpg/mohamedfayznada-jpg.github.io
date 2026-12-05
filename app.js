/* م/ محمد فايز أحمد — ستوديو محتوى
   حركة + مشغّل + هيرو. مفيش أي مكتبات خارجية. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var saveData = !!(navigator.connection && navigator.connection.saveData);

  /* ---------- 1. الهيرو: فيديو بيشتغل من أول ثانية ---------- */
  var heroV = $('#heroV');
  if (heroV) {
    var hp = heroV.play();
    if (hp && hp.catch) hp.catch(function () { /* المتصفح رفض التشغيل التلقائي */ });
  }

  /* ---------- 2. الهيدر + زر الرجوع لفوق ---------- */
  var topbar = $('#topbar');
  var totop = $('#totop');
  var grid = $('#grid');
  var lastY = -1;
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (y === lastY) return;
    lastY = y;
    if (topbar) topbar.classList.toggle('scrolled', y > 8);
    if (totop) totop.classList.toggle('show', y > 620);
    // الزرار مايقعدش فوق كابشن أي كارت: بيختفي طول ما شبكة الأعمال
    // واقفة في المنطقة اللي هو فيها تحت على اليمين
    if (totop && grid) {
      var gb = grid.getBoundingClientRect();
      var band = window.innerHeight - 72;
      totop.classList.toggle('inwork', gb.top < window.innerHeight - 8 && gb.bottom > band);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { lastY = -1; onScroll(); }, { passive: true });
  onScroll();

  /* زر الرجوع لفوق يختفي عند الفوتر */
  var ftr = $('.ftr');
  if ('IntersectionObserver' in window && totop) {
    if (ftr) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { totop.classList.toggle('atend', e.isIntersecting); });
      }, { threshold: 0.05 }).observe(ftr);
    }
  }

  /* ---------- 3. التبويب النشط ---------- */
  var tabs = $$('.tab');
  var map = {};
  tabs.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  var secs = ['work', 'about', 'clients', 'contact'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
  if ('IntersectionObserver' in window && secs.length) {
    var tabIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = e.target.id;
        tabs.forEach(function (a) { a.classList.remove('on'); });
        if (map[id]) map[id].classList.add('on');
        else if (id === 'hero') tabs.forEach(function (a) { a.classList.remove('on'); });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    secs.forEach(function (s) { tabIO.observe(s); });
  }

  /* ---------- 4. دخول العناصر ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var rIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); rIO.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) { rIO.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- 5. الأرقام ---------- */
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    if (reduce) { el.textContent = String(target); return; }
    var t0 = performance.now(), dur = 1250;
    function step(t) {
      var p = Math.min(1, (t - t0) / dur);
      var v = Math.round(target * (1 - Math.pow(1 - p, 3)));
      el.textContent = String(v);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = $$('[data-count]');
  if ('IntersectionObserver' in window) {
    var cIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { countUp(e.target); cIO.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cIO.observe(el); });
  } else {
    counters.forEach(countUp);
  }

  /* ---------- 6. كروت الشغل: بتشتغل لوحدها وهي في الشاشة ---------- */
  var tiles = $$('.tile');
  tiles.forEach(function (tile) {
    var v = $('.prev', tile);
    if (!v) return;
    // الفيديو مايظهرش غير لما يكون بيعرض فريم حقيقي فعلاً.
    // قبل كده المتصفح بيرسم أيقونة وسائط رمادية فوق البوستر، ودي اللي كانت بتظهر.
    function showTile() {
      if (v.paused || v.readyState < 2) return;
      tile.classList.add('playing');
    }
    v.addEventListener('playing', function () {
      if (tile.classList.contains('playing')) return;
      if (v.requestVideoFrameCallback) {
        v.requestVideoFrameCallback(function () { setTimeout(showTile, 140); });
      } else {
        setTimeout(showTile, 220);
      }
    });
    v.addEventListener('timeupdate', function () {
      if (!tile.classList.contains('playing') && v.currentTime > 0.25) showTile();
    });
    v.addEventListener('pause', function () { tile.classList.remove('playing'); });
  });
  function playTile(tile) {
    var v = $('.prev', tile);
    if (!v) return;
    if (!v.getAttribute('src') && v.getAttribute('data-src')) v.src = v.getAttribute('data-src');
    v.muted = true;
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }
  function stopTile(tile) {
    var v = $('.prev', tile);
    if (v) v.pause();
  }
  if (!saveData && 'IntersectionObserver' in window) {
    var tIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) playTile(e.target);
        else stopTile(e.target);
      });
    }, { rootMargin: '160px 0px', threshold: 0.3 });
    tiles.forEach(function (t) { tIO.observe(t); });
  }

  /* ---------- 7. المشغّل ---------- */
  var player = $('#player'), pv = $('#playerV');
  var pClient = $('#pClient'), pTitle = $('#pTitle'), pDesc = $('#pDesc');
  var lastFocus = null;

  function openPlayer(tile) {
    lastFocus = tile;
    pClient.textContent = tile.getAttribute('data-client') || '';
    pTitle.textContent = tile.getAttribute('data-title') || '';
    pDesc.textContent = tile.getAttribute('data-desc') || '';
    pv.poster = (tile.querySelector('.poster') || {}).src || '';
    pv.src = tile.getAttribute('data-full');
    player.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    tiles.forEach(stopTile);
    var p = pv.play();
    if (p && p.catch) p.catch(function () {});
    setTimeout(function () { var x = $('.player-x'); if (x) x.focus({ preventScroll: true }); }, 60);
  }
  function closePlayer() {
    if (player.hidden) return;
    player.hidden = true;
    pv.pause();
    pv.removeAttribute('src');
    try { pv.load(); } catch (e) {}
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  tiles.forEach(function (tile) {
    tile.addEventListener('click', function () { openPlayer(tile); });
  });
  $$('[data-close]').forEach(function (el) { el.addEventListener('click', closePlayer); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closePlayer();
  });

  /* ---------- 8. أزرار مغناطيسية ---------- */
  if (fine && !reduce) {
    $$('.mag').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        btn.style.transform = 'translate(' + (dx * 9).toFixed(2) + 'px,' + (dy * 7).toFixed(2) + 'px)';
      });
      btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
    });
  }

  /* ---------- 9. مؤشر الماوس ---------- */
  var cur = $('#cursor');
  if (cur && fine && !reduce) {
    var cx = 0, cy = 0, tx = 0, ty = 0, raf = null;
    function loop() {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      cur.style.transform = 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%)';
      raf = requestAnimationFrame(loop);
    }
    window.addEventListener('pointermove', function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!cur.classList.contains('on')) { cur.classList.add('on'); if (!raf) loop(); }
    }, { passive: true });
    document.addEventListener('pointerover', function (e) {
      var hot = e.target.closest ? e.target.closest('.tile,.btn,.tab,.wabtn,.totop,a,button') : null;
      cur.classList.toggle('big', !!hot);
    });
    document.addEventListener('mouseleave', function () { cur.classList.remove('on'); });
  }

  /* ---------- 10. إيقاف الفيديوهات لما الصفحة تختفي ---------- */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      tiles.forEach(stopTile);
      if (heroV) heroV.pause();
    } else {
      if (heroV) { var p = heroV.play(); if (p && p.catch) p.catch(function () {}); }
    }
  });

  /* ---------- 11. لينك مباشر لقسم ---------- */
  if (location.hash) {
    var target = document.getElementById(location.hash.slice(1));
    if (target) setTimeout(function () { target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }, 120);
  }
})();
