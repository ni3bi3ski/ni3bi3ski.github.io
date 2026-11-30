(function () {
  'use strict';
  var K = window.Kadry = window.Kadry || {};
  K.labels = {
    'portrety': 'Portrety', 'koncerty': 'Koncerty', 'sport': 'Sport', 'reportaz': 'Reportaż',
    'street': 'Street', 'dokumenty-spoleczne': 'Dokumenty społeczne', 'produkty': 'Produkty',
    'wnetrza': 'Wnętrza', 'moda-i-lookbook': 'Moda i lookbook'
  };
  K.ready = function (fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn, { once: true });
    else fn();
  };
  function shuffle(list) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = list[i];
      list[i] = list[j];
      list[j] = t;
    }
    return list;
  }
  function fromManifest(data) {
    var items = [];
    if (Array.isArray(data)) {
      items = data.filter(function (p) { return p && p.src; });
    } else {
      Object.keys(K.labels).forEach(function (cat) {
        (data[cat] || []).forEach(function (name, i) {
          var file = encodeURIComponent(name);
          items.push({
            src: '/kadry/' + cat + '/' + file,
            thumb: '/kadry/' + cat + '/thumbs/' + file,
            category: cat,
            alt: K.labels[cat] + ' — fotografia ' + (i + 1)
          });
        });
      });
    }
    return shuffle(items);
  }
  K.useThumbs = false;
  K.items = fetch('/kadry.json').then(function (r) {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }).then(function (data) {
    K.useThumbs = !Array.isArray(data) && data._thumbs === true;
    return fromManifest(data);
  });
  K.hoverCursor = function (el, cls) {
    var cur = document.getElementById('cur');
    if (!cur) return;
    el.addEventListener('mouseenter', function () { cur.classList.add(cls); });
    el.addEventListener('mouseleave', function () { cur.classList.remove(cls); });
  };
  K.resetCursor = function () {
    var cur = document.getElementById('cur');
    if (cur) cur.classList.remove('on-img', 'on-link');
  };
})();
