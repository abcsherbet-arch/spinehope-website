// SpineHope website: page switching, the airbag demo, team cards and the contact form.
(function () {
  'use strict';
  var EMAIL = 'spinehope2@gmail.com';
  var all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
  var one = function (sel) { return document.querySelector(sel); };

  // --- Phone menu ---
  function setMenu(open) {
    var b = one('.menu-btn');
    b.setAttribute('aria-expanded', open);
    b.textContent = open ? 'Close' : 'Menu';
    one('#main-menu').dataset.open = open ? 'yes' : 'no';
  }

  // --- Pages ---
  function go(page) {
    all('[data-page]').forEach(function (el) { el.hidden = el.dataset.page !== page; });
    all('[data-nav]').forEach(function (b) {
      var active = b.dataset.nav === page;
      var contact = b.dataset.nav === 'contact';
      b.setAttribute('aria-current', active ? 'page' : 'false');
      b.style.background = active ? (contact ? '#B04A6E' : '#CFE3F7') : (contact ? '#1B3A5C' : 'transparent');
      b.style.color = contact ? '#FFFFFF' : '#1B3A5C';
    });
    setMenu(false);
    window.scrollTo(0, 0);
  }

  // --- "Make the brace fit" demo (60 is the target) ---
  var levels = [28, 60, 86];
  var timer;
  function drawDemo() {
    levels.forEach(function (l, i) {
      var low = l < 57, high = l > 63;
      var row = one('[data-bladder="' + i + '"]');
      var shape = row.querySelector('[data-shape]');
      shape.style.width = (24 + l * 0.8) + '%';
      shape.style.background = low ? '#F9C9D6' : (high ? '#FFE08A' : '#CFE3F7');
      row.querySelector('[data-status]').textContent = low ? 'Below target' : (high ? 'Above target' : 'On target');
      row.querySelector('[data-response]').textContent = low ? 'Add air' : (high ? 'Release air' : 'No change');
      row.querySelector('input').value = l;
    });
    var fits = levels.every(function (l) { return l >= 57 && l <= 63; });
    var text = fits ? 'All three areas are on target.' : 'The fit is off.';
    var message = one('[data-demo-message]');
    if (message.textContent !== text) message.textContent = text;
  }
  function setLevels(next) { clearInterval(timer); levels = next; drawDemo(); }
  function adjust() {
    clearInterval(timer);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setLevels([60, 60, 60]); return; }
    timer = setInterval(function () {
      levels = levels.map(function (l) { return Math.abs(60 - l) <= 1 ? 60 : l + Math.sign(60 - l); });
      if (levels.every(function (l) { return l === 60; })) clearInterval(timer);
      drawDemo();
    }, 45);
  }

  // --- Team cards ---
  function flip(name) {
    var card = one('[data-card="' + name + '"]');
    var showBack = card.dataset.flipped !== 'true';
    card.dataset.flipped = showBack;
    card.style.transform = showBack ? 'rotateY(180deg)' : 'rotateY(0deg)';
    card.querySelector('[data-side="front"]').style.visibility = showBack ? 'hidden' : 'visible';
    card.querySelector('[data-side="back"]').style.visibility = showBack ? 'visible' : 'hidden';
  }

  // --- Contact page ---
  function pick(who) {
    all('[data-pick]').forEach(function (b) {
      var on = b.dataset.pick === who;
      b.setAttribute('aria-pressed', on);
      b.style.background = on ? '#FFE08A' : '#FFFFFF';
    });
    all('[data-fit]').forEach(function (el) { el.hidden = el.dataset.fit !== who; });
  }
  function updateMail() {
    var v = function (f) { return one('[data-field="' + f + '"]').value; };
    var body = 'Name: ' + v('name') + '\r\nOrganization: ' + v('org') + '\r\nEmail: ' + v('email') + '\r\n\r\nMessage:\r\n';
    one('[data-mail]').href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('SpineHope website inquiry') + '&body=' + encodeURIComponent(body);
  }
  function copyEmail(button) {
    var done = function () { button.textContent = 'Copied'; };
    var failed = function () { button.textContent = 'Select the address to copy it'; };
    try { navigator.clipboard.writeText(EMAIL).then(done, failed); } catch (e) { failed(); }
  }

  // --- Wire everything up ---
  one('.menu-btn').addEventListener('click', function () { setMenu(one('#main-menu').dataset.open !== 'yes'); });
  all('[data-go]').forEach(function (b) { b.addEventListener('click', function () { go(b.dataset.go); }); });
  all('[data-preset]').forEach(function (b) {
    b.addEventListener('click', function () { setLevels(b.dataset.preset.split(',').map(Number)); });
  });
  all('[data-bladder]').forEach(function (row) {
    row.querySelector('input').addEventListener('input', function (e) {
      var i = Number(row.dataset.bladder), value = Number(e.target.value);
      setLevels(levels.map(function (l, n) { return n === i ? value : l; }));
    });
  });
  one('[data-adjust]').addEventListener('click', adjust);
  all('[data-flip]').forEach(function (b) { b.addEventListener('click', function () { flip(b.dataset.flip); }); });
  all('[data-pick]').forEach(function (b) { b.addEventListener('click', function () { pick(b.dataset.pick); }); });
  all('[data-field]').forEach(function (i) { i.addEventListener('input', updateMail); });
  one('[data-copy]').addEventListener('click', function (e) { copyEmail(e.currentTarget); });
  one('form').addEventListener('submit', function (e) { e.preventDefault(); });

  go('home'); drawDemo(); pick('doctor'); updateMail();
})();
