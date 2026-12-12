/* Balaji Car Care — v3 interactions (no libraries) */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, el) { return (el || d).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || d).querySelectorAll(s)); };

  /* ---------- live open / closed status (India time) ---------- */
  // minutes from midnight: [opens, closes]; 0 = Sunday
  var HOURS = { 0: [420, 1320], 1: [420, 1320], 2: [420, 1320], 3: [420, 1320], 4: [420, 1350], 5: [420, 1320], 6: [450, 1320] };
  function ist() { var n = new Date(); return new Date(n.getTime() + (330 + n.getTimezoneOffset()) * 60000); }
  function fmt(m, long) { var h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + (mm || long ? ':' + (mm < 10 ? '0' : '') + mm : '') + ' ' + ap; }
  function paint() {
    var t = ist(), day = t.getDay(), m = t.getHours() * 60 + t.getMinutes(), h = HOURS[day], k, txt, short;
    if (m >= h[0] && m < h[1]) {
      if (h[1] - m <= 30) { k = 'is-soon'; txt = 'Closes soon · ' + fmt(h[1]); short = 'Closing soon'; } else { k = 'is-open'; txt = 'Open now · till ' + fmt(h[1]); short = 'Open now'; }
    } else { k = 'is-closed'; txt = 'Closed · opens ' + fmt(m < h[0] ? h[0] : HOURS[(day + 1) % 7][0]); short = 'Closed'; }
    $$('[data-status-short]').forEach(function (s) { s.textContent = short; });
    $$('[data-status-pill]').forEach(function (p) { p.classList.remove('is-open', 'is-soon', 'is-closed'); p.classList.add(k); });
    $$('[data-status]').forEach(function (s) { s.textContent = txt; });
    $$('[data-today-hours]').forEach(function (s) { s.textContent = fmt(h[0], 1) + ' – ' + fmt(h[1], 1); });
    $$('.hours tr[data-day]').forEach(function (r) { r.classList.toggle('today', +r.getAttribute('data-day') === day); });
  }
  paint(); setInterval(paint, 60000);
  $$('[data-year]').forEach(function (y) { y.textContent = ist().getFullYear(); });

  /* ---------- haptic tap on contact buttons (Android) ---------- */
  d.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-haptic]');
    if (b && navigator.vibrate) { try { navigator.vibrate(b.classList.contains('dk-call') || b.href && b.href.indexOf('tel:') === 0 ? [30, 40, 30] : 25); } catch (er) {} }
  });

  /* ---------- app bar ---------- */
  var bar = $('[data-appbar]');
  function onScroll() { if (bar) bar.classList.toggle('scrolled', window.scrollY > 4); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- lazy image fade-in ---------- */
  $$('img[loading=lazy]').forEach(function (im) {
    if (im.complete && im.naturalWidth) im.classList.add('ld');
    else { im.addEventListener('load', function () { im.classList.add('ld'); }); im.addEventListener('error', function () { im.classList.add('ld'); }); }
  });

  /* ---------- toast ---------- */
  var toastEl = $('.toast'), toastT;
  function toast(msg) { if (!toastEl) return; toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 2600); }

  /* ---------- dialogs ---------- */
  function openDlg(dlg) {
    if (!dlg || dlg.open) return;
    if (typeof dlg.showModal !== 'function') { dlg.setAttribute('open', ''); dlg.classList.add('show'); return; }
    dlg.showModal(); root.classList.add('modal-open');
    requestAnimationFrame(function () { requestAnimationFrame(function () { dlg.classList.add('show'); }); });
  }
  function closeDlg(dlg) {
    if (!dlg || !dlg.open) return;
    dlg.classList.remove('show');
    var done = function () { if (dlg.open) dlg.close(); root.classList.remove('modal-open'); };
    if (reduce) done(); else setTimeout(done, 280);
  }
  $$('dialog').forEach(function (dlg) {
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-close]')) closeDlg(dlg); });
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); closeDlg(dlg); });
    dlg.addEventListener('close', function () { dlg.classList.remove('show'); root.classList.remove('modal-open'); });
  });
  $$('[data-open]').forEach(function (b) { b.addEventListener('click', function () { openDlg(d.getElementById(b.getAttribute('data-open'))); }); });

  /* ---------- service sheet ---------- */
  var sheet = d.getElementById('sheet'), data = {};
  try { data = JSON.parse(($('#svc-data') || {}).textContent || '{}'); } catch (e) { data = {}; }
  function openService(id) {
    var s = data[id]; if (!s || !sheet) return false;
    var im = $('.sh-media img', sheet);
    im.src = 'assets/photos/' + s.photo + '-' + s.pw + '.webp';
    im.srcset = 'assets/photos/' + s.photo + '-480.webp 480w, assets/photos/' + s.photo + '-' + s.pw + '.webp ' + s.pw + 'w';
    im.sizes = '(min-width:900px) 500px, 100vw'; im.alt = s.name.replace(/&amp;/g, '&');
    $('.sh-badge', sheet).innerHTML = '<svg class="ico" aria-hidden="true"><use href="#i-' + s.icon + '"/></svg>';
    var tmp = d.createElement('span');
    tmp.innerHTML = s.name; $('#sh-t', sheet).textContent = tmp.textContent;
    $('.sh-desc', sheet).textContent = s.desc;
    var ul = $('.sh-ticks', sheet); ul.innerHTML = '';
    s.ticks.forEach(function (t) { var li = d.createElement('li'); li.innerHTML = '<svg class="ico" aria-hidden="true"><use href="#i-check"/></svg>'; tmp.innerHTML = t; li.appendChild(d.createTextNode(tmp.textContent)); ul.appendChild(li); });
    $('.sh-wa', sheet).href = s.wa;
    openDlg(sheet); return true;
  }
  $$('[data-svc]').forEach(function (a) {
    a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; if (openService(a.getAttribute('data-svc'))) e.preventDefault(); });
  });
  if (sheet) { // swipe down to close
    var inner = $('.sh-in', sheet), y0 = null, dy = 0;
    inner.addEventListener('touchstart', function (e) { if (inner.scrollTop > 0) return; y0 = e.touches[0].clientY; dy = 0; inner.classList.add('drag'); }, { passive: true });
    inner.addEventListener('touchmove', function (e) { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); inner.style.transform = 'translateY(' + dy + 'px)'; }, { passive: true });
    inner.addEventListener('touchend', function () { if (y0 === null) return; inner.classList.remove('drag'); inner.style.transform = ''; if (dy > 90) closeDlg(sheet); y0 = null; });
  }

  /* ---------- filters (services + gallery) ---------- */
  function filter(btnAttr, itemSel) {
    var chips = $$('[' + btnAttr + ']');
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var f = c.getAttribute(btnAttr);
        chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
        $$(itemSel).forEach(function (it) { it.hidden = !(f === 'all' || it.getAttribute('data-cat') === f); if (!it.hidden) it.classList.add('in'); });
      });
    });
  }
  filter('data-filter', '.scard'); filter('data-gfilter', '.masonry .m-item');

  /* ---------- lightbox ---------- */
  var lb = d.getElementById('lb'), group = [], gi = 0;
  function showLb(n) {
    gi = (n + group.length) % group.length; var a = group[gi], im = $('img', lb), tmp = d.createElement('span');
    im.src = a.getAttribute('href'); im.alt = (($('img', a) || {}).alt) || '';
    tmp.innerHTML = a.getAttribute('data-cap') || ''; $('figcaption', lb).textContent = tmp.textContent;
    $('.lb-c', lb).textContent = (gi + 1) + ' / ' + group.length;
    $('.lb-p', lb).hidden = $('.lb-n', lb).hidden = group.length < 2;
  }
  $$('[data-lb]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (!lb || e.metaKey || e.ctrlKey) return; e.preventDefault();
      group = $$('[data-lb="' + a.getAttribute('data-lb') + '"]').filter(function (x) { return !x.hidden; });
      showLb(group.indexOf(a)); openDlg(lb);
    });
  });
  if (lb) {
    $('.lb-p', lb).addEventListener('click', function () { showLb(gi - 1); });
    $('.lb-n', lb).addEventListener('click', function () { showLb(gi + 1); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') showLb(gi + 1); if (e.key === 'ArrowLeft') showLb(gi - 1); });
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) showLb(gi + (dx < 0 ? 1 : -1)); sx = null; });
  }

  /* ---------- reveal on scroll ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var ro = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }); }, { rootMargin: '0px 0px -5% 0px', threshold: 0.05 });
    rv.forEach(function (el) { ro.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  /* ---------- enquiry form -> WhatsApp ---------- */
  var form = $('[data-enquiry]');
  if (form) {
    var q = new URLSearchParams(location.search).get('service'), sel = form.elements.service;
    if (q && sel && $('option[value="' + q.replace(/[^a-z-]/g, '') + '"]', sel)) sel.value = q;
    var check = function (name, ok) { form.elements[name].closest('.fld').classList.toggle('bad', !ok); return ok; };
    form.addEventListener('input', function (e) { var f = e.target.closest('.fld'); if (f) f.classList.remove('bad'); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var el = form.elements;
      var name = el.name.value.trim(), phone = el.phone.value.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
      var ok = [check('name', name.length > 1), check('phone', /^[6-9]\d{9}$/.test(phone)), check('service', !!el.service.value)];
      if (ok.indexOf(false) > -1) { var bad = $('.fld.bad input, .fld.bad select', form); if (bad) bad.focus(); return; }
      var lines = ['Hello Balaji Car Care,', 'Service: ' + el.service.options[el.service.selectedIndex].text, 'Name: ' + name, 'Mobile: ' + phone];
      if (el.car.value.trim()) lines.push('Car: ' + el.car.value.trim());
      if (el.msg.value.trim()) lines.push('Note: ' + el.msg.value.trim());
      var url = 'https://wa.me/919983322566?text=' + encodeURIComponent(lines.join('\n'));
      var fb = d.getElementById('wa-fallback'); if (fb) { $('a', fb).href = url; fb.hidden = false; }
      var w = window.open(url, '_blank'); if (w) { try { w.opener = null; } catch (er) {} }
      toast(w ? 'Opening WhatsApp…' : 'Tap the link below to send');
    });
  }
})();
