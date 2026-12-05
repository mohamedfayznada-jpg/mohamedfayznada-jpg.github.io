(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* hero word reveal */
  document.querySelectorAll('[data-hero]').forEach(function (el, i) { el.style.setProperty('--d', 120 + i * 110); });
  function ready() { document.body.classList.add('ready'); }
  if (document.readyState === 'complete') ready();
  window.addEventListener('load', ready);
  setTimeout(ready, 600);

  /* header + progress */
  var hdr = document.getElementById('hdr');
  var bar = document.querySelector('.progress i');
  var lastY = 0;
  function onScroll() {
    var y = window.scrollY || 0;
    hdr.classList.toggle('scrolled', y > 20);
    if (y > 300 && y > lastY + 8) hdr.classList.add('hide');
    else if (y < lastY - 8) hdr.classList.remove('hide');
    lastY = y;
    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    }
  }
  onScroll();

  /* hero montage */
  var slides = Array.prototype.slice.call(document.querySelectorAll('.hero .media-wrap video'));
  var cur = 0;
  function showSlide(n) {
    slides.forEach(function (v, i) {
      v.classList.toggle('on', i === n);
      if (i === n) {
        if (!v.getAttribute('src') && v.dataset.src) v.setAttribute('src', v.dataset.src);
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      }
    });
  }
  if (slides.length) {
    showSlide(0);
    if (!reduce) setInterval(function () { cur = (cur + 1) % slides.length; showSlide(cur); }, 5600);
  }

  /* scenes: wipe transition + media scale + active index */
  var scenes = Array.prototype.slice.call(document.querySelectorAll('.scene'));
  var indexNav = document.querySelector('.index');
  if (indexNav) {
    indexNav.innerHTML = '';
    scenes.forEach(function (s, i) {
      var b = document.createElement('b');
      if (i === 0) b.className = 'on';
      indexNav.appendChild(b);
    });
  }
  var dots = indexNav ? Array.prototype.slice.call(indexNav.children) : [];
  var vh = window.innerHeight;

  function sceneTick() {
    vh = window.innerHeight;
    var active = 0;
    scenes.forEach(function (s, i) {
      var r = s.getBoundingClientRect();
      var entering = 1 - (r.top / vh);
      var p = Math.max(0, Math.min(1, entering));
      if (i > 0 && !reduce) {
        if (p < 1) s.style.clipPath = 'inset(' + ((1 - p) * 100).toFixed(2) + '% 0 0 0)';
        else if (s.style.clipPath) s.style.clipPath = '';
        var m = s.querySelector('.media');
        var v = s.querySelector('.media-wrap video');
        var sc = (1.08 - 0.08 * p).toFixed(3);
        if (m) m.style.transform = 'scale(' + sc + ')';
        if (v) v.style.transform = 'scale(' + sc + ')';
      }
      if (r.top <= vh * 0.45) active = i;
    });
    dots.forEach(function (d, i) { d.classList.toggle('on', i === active); });
    sceneTickBusy = false;
  }
  var sceneTickBusy = false;
  function requestSceneTick() {
    if (sceneTickBusy) return;
    sceneTickBusy = true;
    requestAnimationFrame(sceneTick);
  }
  sceneTick();

  /* in-view video playback for work scenes */
  var clips = Array.prototype.slice.call(document.querySelectorAll('.scene.work'));
  if ('IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target.querySelector('.clip');
        if (!v) return;
        if (e.intersectionRatio > 0.6) {
          if (!v.getAttribute('src') && v.dataset.src) v.setAttribute('src', v.dataset.src);
          var p = v.play(); if (p && p.catch) p.catch(function () {});
          v.classList.add('on');
        } else {
          v.pause();
          v.classList.remove('on');
        }
      });
    }, { threshold: [0, 0.6, 1] });
    clips.forEach(function (s) { vio.observe(s); });
  }

  window.addEventListener('scroll', function () { onScroll(); requestSceneTick(); }, { passive: true });
  window.addEventListener('resize', requestSceneTick);

  /* magnetic buttons */
  if (fine && !reduce) {
    document.querySelectorAll('.btn, .playbtn').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.16).toFixed(1) + 'px,' +
          ((e.clientY - r.top - r.height / 2) * 0.22).toFixed(1) + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* cursor */
  if (fine && !reduce) {
    var dot = document.createElement('div');
    dot.className = 'cursor';
    document.body.appendChild(dot);
    var cx = -100, cy = -100, tx = -100, ty = -100, seen = false;
    document.addEventListener('mousemove', function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!seen) { seen = true; dot.classList.add('on'); }
    });
    (function loop() {
      cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18;
      dot.style.transform = 'translate3d(' + (cx - 5) + 'px,' + (cy - 5) + 'px,0)';
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll('a, button').forEach(function (el) {
      el.addEventListener('mouseenter', function () { dot.classList.add('big'); });
      el.addEventListener('mouseleave', function () { dot.classList.remove('big'); });
    });
  }

  /* lightbox */
  var lb = document.getElementById('lb');
  var lbVideo = document.getElementById('lb-video');
  var lbClient = document.getElementById('lb-client');
  var lbTitle = document.getElementById('lb-title');
  var lbDesc = document.getElementById('lb-desc');
  var lastFocus = null;
  function openLb(data) {
    lastFocus = document.activeElement;
    lbClient.textContent = data.client || '';
    lbTitle.textContent = data.title || '';
    lbDesc.textContent = data.desc || '';
    lbVideo.src = data.video;
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lb-open');
    var p = lbVideo.play(); if (p && p.catch) p.catch(function () {});
    lb.querySelector('.lb-close').focus();
  }
  function closeLb() {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lb-open');
    lbVideo.pause(); lbVideo.removeAttribute('src'); lbVideo.load();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.querySelectorAll('.playbtn').forEach(function (b) {
    b.addEventListener('click', function () { openLb(b.dataset); });
  });
  if (lb) {
    lb.querySelectorAll('[data-close]').forEach(function (el) { el.addEventListener('click', closeLb); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lb.classList.contains('open')) closeLb();
    });
  }

  /* anchors */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY, behavior: reduce ? 'auto' : 'smooth' });
    });
  });
})();
