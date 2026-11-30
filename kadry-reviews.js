(function () {
  'use strict';
  var K = window.Kadry;
  if (!K) return;

  var SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var ICON_L = SVG + '<path d="M15 5l-7 7 7 7"/></svg>';
  var ICON_R = SVG + '<path d="M9 5l7 7-7 7"/></svg>';

  K.ready(function () {
    var section = document.getElementById('opinie');
    if (!section || !section.parentElement || !section.parentElement.classList.contains('reviews-solo')) return;
    var head = section.querySelector('.testimonials-head'), strip = section.querySelector('.testimonials-grid');
    if (!head || !strip) return;

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    strip.tabIndex = 0;
    strip.setAttribute('role', 'region');
    strip.setAttribute('aria-label', 'Opinie klientów, przewijany rząd');

    var nav = document.createElement('div');
    nav.className = 'reviews-nav';
    nav.innerHTML =
      '<button type="button" class="reviews-arrow" data-dir="-1" aria-label="Poprzednie opinie">' + ICON_L + '</button>' +
      '<button type="button" class="reviews-arrow" data-dir="1" aria-label="Następne opinie">' + ICON_R + '</button>';
    head.appendChild(nav);
    var prev = nav.children[0], next = nav.children[1];

    function step() {
      var card = strip.querySelector('.testimonial-card');
      var gap = parseFloat(getComputedStyle(strip).columnGap) || 12;
      return card ? card.getBoundingClientRect().width + gap : strip.clientWidth * 0.8;
    }
    function update() {
      var max = strip.scrollWidth - strip.clientWidth;
      nav.hidden = max <= 2;
      prev.disabled = strip.scrollLeft <= 2;
      next.disabled = strip.scrollLeft >= max - 2;
    }

    function enhance() {
      Array.prototype.forEach.call(strip.querySelectorAll('.testimonial-card'), function (card) {
        var quote = card.querySelector('.t-quote');
        if (!quote) return;
        var btn = card.querySelector('.reviews-more');
        var open = card.classList.contains('is-open');
        if (!btn) {
          if (open || quote.scrollHeight <= quote.clientHeight + 1) return;
          btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'reviews-more';
          btn.setAttribute('aria-expanded', 'false');
          btn.textContent = 'Czytaj całość';
          btn.addEventListener('click', function () {
            var isOpen = card.classList.toggle('is-open');
            btn.setAttribute('aria-expanded', String(isOpen));
            btn.textContent = isOpen ? 'Zwiń' : 'Czytaj całość';
            update();
          });
          quote.insertAdjacentElement('afterend', btn);
        } else if (!open) {
          btn.hidden = quote.scrollHeight <= quote.clientHeight + 1;
        }
      });
    }
    function refresh() {
      enhance();
      update();
    }

    nav.addEventListener('click', function (e) {
      var btn = e.target.closest('.reviews-arrow');
      if (!btn || btn.disabled) return;
      strip.scrollBy({ left: Number(btn.dataset.dir) * step(), behavior: reduce.matches ? 'auto' : 'smooth' });
    });
    strip.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', refresh);
    new MutationObserver(refresh).observe(strip, { childList: true });
    if (window.ResizeObserver) new ResizeObserver(refresh).observe(strip);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
    refresh();
  });
})();
