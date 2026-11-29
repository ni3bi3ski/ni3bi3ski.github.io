(function () {
  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/kadry.css';
  document.head.appendChild(css);

  var KATEGORIE = ['Portrety', 'Koncerty', 'Sport', 'Reportaż', 'Street', 'Dokumenty społeczne', 'Produkty', 'Wnętrza', 'Moda i lookbook'];

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  fetch('/kadry.json')
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (list) {
      var items = shuffle(list.filter(function (p) { return p && p.src; }));
      if (!items.length) return;
      var anchor = document.querySelector('.split');
      if (!anchor) return;

      var uzyte = KATEGORIE.filter(function (k) {
        return items.some(function (p) { return p.kategoria === k; });
      });

      var filtry = uzyte.length > 1
        ? '<div class="kadry-filtry" role="group" aria-label="Kategorie zdjęć">' +
          ['Wszystkie'].concat(uzyte).map(function (k, i) {
            return '<button type="button" class="kadry-filtr" data-kat="' + (i ? esc(k) : '') + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + esc(k) + '</button>';
          }).join('') + '</div>'
        : '';

      var sec = document.createElement('section');
      sec.className = 'kadry';
      sec.id = 'kadry';
      sec.innerHTML = '<p class="sec-label">Portfolio</p><h2 class="sec-title">Wybrane kadry</h2>' + filtry +
        '<div class="kadry-grid">' +
        items.map(function (p) {
          return '<figure data-kat="' + esc(p.kategoria || '') + '"><img src="' + esc(p.src) + '" alt="' + esc(p.alt) + '" loading="lazy"' +
            (p.width && p.height ? ' width="' + esc(p.width) + '" height="' + esc(p.height) + '"' : '') + '>' +
            (p.place ? '<figcaption>' + esc(p.place) + '</figcaption>' : '') + '</figure>';
        }).join('') + '</div>';
      anchor.parentNode.insertBefore(sec, anchor);

      Array.prototype.forEach.call(document.querySelectorAll('a[href="#work"]'), function (a) {
        a.setAttribute('href', '#kadry');
      });

      var przyciski = sec.querySelectorAll('.kadry-filtr');
      var figury = sec.querySelectorAll('.kadry-grid figure');
      Array.prototype.forEach.call(przyciski, function (b) {
        b.addEventListener('click', function () {
          var kat = b.getAttribute('data-kat');
          Array.prototype.forEach.call(przyciski, function (x) {
            x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
          });
          Array.prototype.forEach.call(figury, function (f) {
            f.hidden = !!kat && f.getAttribute('data-kat') !== kat;
          });
        });
      });
    })
    .catch(function (e) { console.warn('Kadry: nie można załadować', e); });
})();
