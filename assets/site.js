// =============================================================
// MENU SWITCH: which For Individuals page the menu links to.
//   'individuals.html'          = original version
//   'individuals-revised.html'  = December revision
// Change the value below, commit, and the site updates.
// =============================================================
var INDIVIDUALS_PAGE = 'individuals.html';

// LOG IN BUTTON: where the Log In button in the menu sends people
// (the Legacy Builder program login on Kajabi). Change, commit, done.
var LOGIN_URL = 'https://learn.globalwellbeinggroup.com/login';

// Google Apps Script web app that emails form submissions (see form-handler/Code.gs).
var FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbynfnmBzxwnEBLNjV6bA6sV0SKX1UaUE1bbfKWXZk55o4A00_JfYJX430U8Ilz4SBF9/exec';

(function () {
  document.querySelectorAll('a[data-login]').forEach(function (a) { a.setAttribute('href', LOGIN_URL); });
  document.querySelectorAll('a[data-individuals]').forEach(function (a) { a.setAttribute('href', INDIVIDUALS_PAGE); });
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  // Reveal on scroll
  var els = document.querySelectorAll('.rv');
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach(function (el) { el.classList.add('on'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  // Count-up numbers
  document.querySelectorAll('[data-countgroup]').forEach(function (group) {
    var nums = group.querySelectorAll('[data-count]');
    if (reduce || !('IntersectionObserver' in window) || !nums.length) return;
    nums.forEach(function (n) { n.textContent = '0'; });
    var so = new IntersectionObserver(function (entries) {
      if (!entries.some(function (e) { return e.isIntersecting; })) return;
      so.disconnect();
      var start = performance.now(), dur = 1400;
      (function step(now) {
        var k = Math.min(1, (now - start) / dur), ease = 1 - Math.pow(1 - k, 3);
        nums.forEach(function (n) { n.textContent = Math.round(+n.dataset.count * ease); });
        if (k < 1) requestAnimationFrame(step);
      })(start);
    }, { threshold: 0.4 });
    so.observe(group);
  });

  // Book a Call pop-up
  var dlg = document.getElementById('call-dialog');
  if (dlg && typeof dlg.showModal === 'function') {
    document.querySelectorAll('[data-open-call]').forEach(function (a) {
      a.addEventListener('click', function (ev) { ev.preventDefault(); dlg.showModal(); var f = dlg.querySelector('input'); if (f) f.focus(); });
    });
    dlg.querySelectorAll('[data-close-call]').forEach(function (b) { b.addEventListener('click', function () { dlg.close(); }); });
    dlg.addEventListener('click', function (ev) { if (ev.target === dlg) dlg.close(); });
  }

  // Forms
  var live = /(^|\.)globalwellbeinggroup\.com$/i.test(location.hostname);
  document.querySelectorAll('form.f').forEach(function (form) {
    var status = form.querySelector('.status');
    var btn = form.querySelector('button[type="submit"]');
    var label = btn.textContent;
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      status.className = 'status'; status.textContent = '';
      if (!form.checkValidity()) {
        status.className = 'status err';
        status.textContent = 'Please add your name and a valid email address.';
        form.reportValidity();
        return;
      }
      if (!live || FORM_ENDPOINT.indexOf('REPLACE') === 0) {
        status.className = 'status err';
        status.textContent = 'Online requests are opening soon. Please check back shortly.';
        return;
      }
      var fd = new FormData(form);
      var data = { form: form.dataset.form || 'contact' };
      fd.forEach(function (v, k) { if (k !== 'cf-turnstile-response') data[k] = String(v).trim(); });
      data.token = fd.get('cf-turnstile-response') || '';
      btn.disabled = true; btn.textContent = 'Sending...';
      fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.ok) throw new Error(j.error || 'Something went wrong.'); }); })
        .then(function () {
          form.innerHTML = '<div class="thanks"><h3>Thank <span class="coral">you.</span></h3><p>' + (form.dataset.thanks || 'We received your note and will be in touch soon.') + '</p></div>';
        })
        .catch(function (err) {
          status.className = 'status err';
          status.textContent = err.message + ' Please try again.';
          btn.disabled = false; btn.textContent = label;
          if (window.turnstile) { try { window.turnstile.reset(form.querySelector('.cf-turnstile')); } catch (e) {} }
        });
    });
  });
})();
