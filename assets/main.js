(function () {
  // Mobile menu
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
  }

  // Dropdowns: click/keyboard toggle (hover handled in CSS on desktop)
  document.querySelectorAll('.has-sub > .nav-top').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var li = btn.parentElement;
      var open = !li.classList.contains('open');
      document.querySelectorAll('.has-sub.open').forEach(function (o) {
        if (o !== li) { o.classList.remove('open'); o.querySelector('.nav-top').setAttribute('aria-expanded', 'false'); }
      });
      li.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open);
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.has-sub') && window.innerWidth > 1080) {
      document.querySelectorAll('.has-sub.open').forEach(function (o) { o.classList.remove('open'); });
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      document.querySelectorAll('.has-sub.open').forEach(function (o) { o.classList.remove('open'); });
      closeLightbox();
    }
  });

  // Hero slider
  var hero = document.querySelector('.carousel');
  if (hero) {
    var slides = hero.querySelectorAll('.slide');
    var tabs = hero.querySelectorAll('.car-tabs button');
    var current = 0, timer = null;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function show(i) {
      slides[current].classList.remove('active');
      slides[current].setAttribute('aria-hidden', 'true');
      tabs[current].setAttribute('aria-selected', 'false');
      current = (i + slides.length) % slides.length;
      slides[current].classList.add('active');
      slides[current].removeAttribute('aria-hidden');
      var bar = tabs[current].querySelector('.bar');
      tabs[current].setAttribute('aria-selected', 'true');
      if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
    }
    function start() { if (reduce) return; stop(); hero.classList.add('autoplay'); timer = setInterval(function () { show(current + 1); }, 7000); }
    function stop() { clearInterval(timer); hero.classList.remove('autoplay'); }
    tabs.forEach(function (t, i) { t.addEventListener('click', function () { show(i); start(); }); });
    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', start);
    hero.addEventListener('focusin', stop);
    start();
  }

  // About page: highlight current section in the sub-navigation
  var subLinks = document.querySelectorAll('.subnav a');
  if (subLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    subLinks.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          subLinks.forEach(function (a) { a.classList.remove('active'); });
          var a = map[en.target.id];
          if (a) { a.classList.add('active'); var ul = a.closest('ul'); if (ul && ul.scrollWidth > ul.clientWidth) ul.scrollTo({ left: a.parentElement.offsetLeft - 16, behavior: 'smooth' }); }
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  // Lightbox for gallery images
  var lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.innerHTML = '<button type="button" aria-label="Close">&times;</button><img alt="">';
  document.body.appendChild(lb);
  var lbImg = lb.querySelector('img');
  var lastFocus = null;
  function closeLightbox() { if (lb.classList.contains('open')) { lb.classList.remove('open'); if (lastFocus) lastFocus.focus(); } }
  lb.addEventListener('click', function (e) { if (e.target !== lbImg) closeLightbox(); });
  document.querySelectorAll('a[data-zoom]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      if (a.classList.contains('img-missing')) return;
      lastFocus = a;
      lbImg.style.display = '';
      delete lbImg.dataset.missing;
      lb.classList.remove('img-missing');
      lbImg.src = a.getAttribute('href');
      lbImg.alt = (a.querySelector('img') || {}).alt || '';
      lb.classList.add('open');
      lb.querySelector('button').focus();
    });
  });

  // Radiation passport order total
  var qty = document.getElementById('pp-qty');
  if (qty) {
    var out = document.getElementById('pp-total');
    var unit = parseFloat(qty.getAttribute('data-unit'));
    var upd = function () {
      var n = Math.max(0, parseInt(qty.value || '0', 10));
      out.textContent = (n * unit).toFixed(2);
    };
    qty.addEventListener('input', upd); upd();
  }

  // Demo forms: these need to be connected to the site's mail handler
  document.querySelectorAll('form[data-demo]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!f.reportValidity()) return;
      var s = f.querySelector('.form-status');
      if (s) { s.classList.add('show'); s.focus(); }
    });
  });

  // Mark images that already failed before this script ran
  document.querySelectorAll('img').forEach(function (img) {
    if (img.closest('.lightbox')) return;
    if (img.complete && img.naturalWidth === 0 && window.thetaMissing) window.thetaMissing(img);
  });

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();

/* ===================== Animations ===================== */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var doc = document.documentElement;
  doc.classList.add('js');

  // Reading progress bar + header state
  var bar = document.createElement('div');
  bar.className = 'progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  var header = document.querySelector('.site-header');
  var ticking = false;
  function onScroll() {
    var h = doc.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ')';
    if (header) header.classList.toggle('scrolled', window.scrollY > 12);
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  if (reduce || !('IntersectionObserver' in window)) return;

  // Scroll reveal: content rises in, images wipe in, siblings stagger
  var TEXT = '.sec-head > *, .leader-card, .team-card, .area, .values > div, .news-card, .doc-card, .tiles > article, .logos > div, .quote, .checklist li, .numbered li, .bio, .slogan, .callout, .contact-list > div, .map-card, .cta-band .wrap > *, .band-orange .wrap > *, .facts > div, .article-body > p, .article-body > h2, .article-body > ul, .form-panel, .pager, .split > .prose, .split > div:not(.gallery):not(.stack), .statement > *';
  var IMG = '.figure, .gallery figure, .photo-cards figure, .who-img';
  function mark(sel, cls) {
    document.querySelectorAll(sel).forEach(function (el) {
      if (el.closest('.intro-text, .carousel, .page-head, .site-header, .lightbox') || el.classList.contains('rv')) return;
      el.classList.add('rv', cls);
      var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains('rv'); });
      el.style.setProperty('--d', Math.min(sibs.indexOf(el), 7) * 80 + 'ms');
    });
  }
  mark(IMG, 'rv-img');
  mark(TEXT, 'rv-up');

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  document.querySelectorAll('.rv').forEach(function (el) { io.observe(el); });

  // Count-up for the key figures (1994, 40+, 4 ISO)
  var counters = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      counters.unobserve(en.target);
      var el = en.target, m = el.textContent.match(/^(\d+)(.*)$/);
      if (!m) return;
      var end = parseInt(m[1], 10), rest = m[2], start = end > 1000 ? end - 60 : 0, t0 = null, dur = 1400;
      function step(t) {
        if (!t0) t0 = t;
        var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(start + (end - start) * e) + rest;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('.facts dt, .stats strong').forEach(function (el) { counters.observe(el); });

  // Hero: soft light that follows the pointer
  var hero = document.querySelector('.intro-hero');
  if (hero && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      hero.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
  }

  // Subtle tilt on cards that open something
  if (window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.doc-card, .news-card .img').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--rx', (-y * 4).toFixed(2) + 'deg');
        card.style.setProperty('--ry', (x * 5).toFixed(2) + 'deg');
      });
      card.addEventListener('pointerleave', function () { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
    });
  }
})();
