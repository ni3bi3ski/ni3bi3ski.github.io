(function () {
  'use strict';
  var K = window.Kadry;
  if (!K) return;

  K.ready(function () {
    K.items.then(function (items) {
      if (!items.length) return;
      var hero = document.getElementById('hero-img'), old = document.getElementById('hero-slide-img');
      if (!hero || !old) return;

      var img = old.cloneNode(false);
      img.id = 'hero-gallery-img';
      img.removeAttribute('src');
      img.removeAttribute('width');
      img.removeAttribute('height');
      img.style.opacity = '1';
      img.alt = '';
      img.setAttribute('aria-hidden', 'true');

      var current = 0, timer = null, busy = false;
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

      function next() { current = (current + 1) % items.length; busy = false; }
      function load(first) {
        if (busy) return;
        busy = true;
        var src = items[current].src, pre = new Image();
        pre.onload = function () {
          if (first) {
            img.src = src;
            old.replaceWith(img);
            hero.dataset.slides = '[]';
          } else {
            img.style.opacity = '0';
            setTimeout(function () { img.src = src; img.style.opacity = '1'; }, reduce.matches ? 0 : 450);
          }
          next();
        };
        pre.onerror = next;
        pre.src = src;
      }
      function start() {
        if (!timer && !document.hidden && !reduce.matches) timer = setInterval(function () { load(false); }, 6000);
      }
      function stop() { clearInterval(timer); timer = null; }

      load(true);
      start();
      document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
      reduce.addEventListener('change', function () { reduce.matches ? stop() : start(); });
    }).catch(function (e) { console.warn('Baner: nie można załadować zdjęć', e); });
  });
})();
