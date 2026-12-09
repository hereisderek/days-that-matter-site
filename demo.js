/*
  Ticks the day / hour / minute / second counts in the sample phones, once a second, so they move the
  way the app's own countdown does. It only reads and writes text that is already on the page. It does
  not store anything, does not read the page's cookies and makes no network requests; the page's
  Content-Security-Policy forbids them (connect-src 'none'). With prefers-reduced-motion it does nothing.
*/
(function () {
  'use strict';
  var nodes = document.querySelectorAll('.tk');
  if (!nodes.length) return;
  var motion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  var items = [];
  for (var i = 0; i < nodes.length; i++) {
    var el = nodes[i];
    var d = +el.getAttribute('data-d'), h = +el.getAttribute('data-h');
    var m = +el.getAttribute('data-m'), s = +el.getAttribute('data-s');
    items.push({
      el: el,
      first: el.textContent,
      base: ((d * 24 + h) * 60 + m) * 60 + s,
      sign: el.getAttribute('data-dir') === 'up' ? 1 : -1
    });
  }

  var started = Date.now();
  var timer = 0;

  function commas(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function paint() {
    var elapsed = Math.floor((Date.now() - started) / 1000);
    for (var i = 0; i < items.length; i++) {
      var total = Math.max(0, items[i].base + items[i].sign * elapsed);
      var days = Math.floor(total / 86400);
      var rest = total - days * 86400;
      items[i].el.textContent = commas(days) + 'd ' + Math.floor(rest / 3600) + 'h ' +
        Math.floor((rest % 3600) / 60) + 'm ' + (rest % 60) + 's';
    }
  }

  function schedule() {
    // wake just after the next whole second so the digits change together
    timer = window.setTimeout(function () {
      paint();
      schedule();
    }, 1000 - ((Date.now() - started) % 1000) + 20);
  }

  function start() {
    if (timer || (motion && motion.matches) || document.hidden) return;
    paint();
    schedule();
  }

  function stop() {
    window.clearTimeout(timer);
    timer = 0;
  }

  function reset() {
    stop();
    for (var i = 0; i < items.length; i++) items[i].el.textContent = items[i].first;
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else start();
  });
  if (motion && motion.addEventListener) {
    motion.addEventListener('change', function () {
      if (motion.matches) reset(); else start();
    });
  }
  start();
})();
