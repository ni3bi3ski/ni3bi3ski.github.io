(function () {
  'use strict';
  var K = window.Kadry;
  if (!K) return;

  var SVG = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var ICON_X = SVG + '<path d="M6 6l12 12M18 6L6 18"/></svg>';
  var ICON_L = SVG + '<path d="M15 5l-7 7 7 7"/></svg>';
  var ICON_R = SVG + '<path d="M9 5l7 7-7 7"/></svg>';

  function createLightbox() {
    var dlg = document.createElement('dialog');
    dlg.id = 'kadry-lightbox';
    dlg.setAttribute('aria-label', 'Podgląd zdjęcia');
    dlg.innerHTML =
      '<button type="button" class="lb-btn lb-close" aria-label="Zamknij podgląd" autofocus>' + ICON_X + '</button>' +
      '<button type="button" class="lb-btn lb-nav lb-prev" aria-label="Poprzednie zdjęcie">' + ICON_L + '</button>' +
      '<figure class="lb-stage"><img class="lb-img" alt="" decoding="async"></figure>' +
      '<button type="button" class="lb-btn lb-nav lb-next" aria-label="Następne zdjęcie">' + ICON_R + '</button>' +
      '<p class="lb-count" role="status" aria-live="polite"></p>';
    document.body.appendChild(dlg);

    var img = dlg.querySelector('.lb-img'), count = dlg.querySelector('.lb-count');
    var list = [], index = 0, trigger = null, previousOverflow = '', sx = 0, sy = 0;

    function preload(i) {
      if (list.length < 2) return;
      new Image().src = list[(i + list.length) % list.length].src;
    }
    function show(i) {
      index = (i + list.length) % list.length;
      var p = list[index];
      img.classList.add('is-loading');
      img.onload = img.onerror = function () { img.classList.remove('is-loading'); };
      img.alt = p.alt || '';
      img.src = p.src;
      count.textContent = (index + 1) + ' / ' + list.length;
      preload(index + 1);
      preload(index - 1);
    }

    dlg.addEventListener('click', function (e) {
      var t = e.target;
      if (t === dlg || t.classList.contains('lb-stage') || t.closest('.lb-close')) dlg.close();
      else if (t.closest('.lb-prev')) show(index - 1);
      else if (t.closest('.lb-next')) show(index + 1);
    });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
    });
    dlg.addEventListener('touchstart', function (e) {
      var t = e.changedTouches[0];
      sx = t.clientX;
      sy = t.clientY;
    }, { passive: true });
    dlg.addEventListener('touchend', function (e) {
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (list.length > 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(index + (dx < 0 ? 1 : -1));
    }, { passive: true });
    dlg.addEventListener('close', function () {
      document.body.style.overflow = previousOverflow;
      if (trigger && trigger.isConnected) trigger.focus();
    });

    return {
      open: function (items, i, opener) {
        list = items;
        trigger = opener || null;
        dlg.classList.toggle('is-single', list.length < 2);
        previousOverflow = document.body.style.overflow;
        dlg.showModal();
        document.body.style.overflow = 'hidden';
        K.resetCursor();
        show(i);
      }
    };
  }

  function build(items, useThumbs) {
    var anchor = document.querySelector('.split');
    if (!anchor) return;
    var sec = document.createElement('section');
    sec.className = 'kadry';
    sec.id = 'work';
    sec.setAttribute('aria-labelledby', 'kadry-title');
    sec.innerHTML =
      '<p class="sec-label">Portfolio</p><h2 class="sec-title" id="kadry-title">Wybrane kadry</h2>' +
      '<div class="kadry-filters" role="group" aria-label="Kategorie zdjęć"></div>' +
      '<p class="kadry-status" role="status" aria-live="polite"></p>' +
      '<div class="kadry-grid" id="kadry-grid"></div>' +
      '<div class="load-wrap"><button type="button" class="btn-more" aria-expanded="false" aria-controls="kadry-grid">Rozwiń galerię</button></div>';

    var filters = sec.querySelector('.kadry-filters'), grid = sec.querySelector('.kadry-grid');
    var status = sec.querySelector('.kadry-status'), toggle = sec.querySelector('.btn-more');
    var controls = sec.querySelector('.load-wrap');
    var mobile = window.matchMedia('(max-width:600px)'), tablet = window.matchMedia('(max-width:960px)');
    var expanded = false, active = 'all', current = [], lightbox = null;

    function rowSize() { return mobile.matches ? 2 : tablet.matches ? 4 : 6; }

    function render() {
      grid.replaceChildren();
      current = items.filter(function (p) { return active === 'all' || p.category === active; });
      var visible = expanded ? current : current.slice(0, rowSize());
      visible.forEach(function (p, i) {
        var fig = document.createElement('figure'), btn = document.createElement('button'), img = document.createElement('img');
        btn.type = 'button';
        btn.className = 'kadry-open';
        btn.dataset.index = String(i);
        btn.setAttribute('aria-label', 'Powiększ zdjęcie: ' + (p.alt || 'fotografia'));
        img.src = useThumbs && p.thumb ? p.thumb : p.src;
        img.alt = p.alt || '';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.addEventListener('error', function () {
          if (img.getAttribute('src') !== p.src) img.src = p.src;
        });
        K.hoverCursor(btn, 'on-img');
        btn.appendChild(img);
        fig.appendChild(btn);
        grid.appendChild(fig);
      });
      status.textContent = 'Wyświetlono ' + visible.length + ' z ' + current.length + ' zdjęć';
      controls.hidden = current.length <= rowSize();
      toggle.textContent = expanded ? 'Zwiń galerię' : 'Rozwiń galerię';
      toggle.setAttribute('aria-expanded', String(expanded));
      Array.prototype.forEach.call(filters.children, function (b) {
        b.setAttribute('aria-pressed', String(b.dataset.category === active));
      });
    }

    grid.addEventListener('click', function (e) {
      var btn = e.target.closest('.kadry-open');
      if (!btn) return;
      if (!lightbox) lightbox = createLightbox();
      lightbox.open(current, Number(btn.dataset.index), btn);
    });
    toggle.addEventListener('click', function () { expanded = !expanded; render(); });

    function addFilter(cat, label) {
      var b = document.createElement('button');
      b.type = 'button';
      b.dataset.category = cat;
      b.textContent = label;
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { active = cat; expanded = false; render(); });
      filters.appendChild(b);
    }
    addFilter('all', 'Wszystkie');
    Object.keys(K.labels).forEach(function (cat) {
      if (items.some(function (p) { return p.category === cat; })) addFilter(cat, K.labels[cat]);
    });

    var projects = document.querySelector('.work');
    if (projects && projects.id === 'work') projects.id = 'projekty';
    anchor.parentNode.insertBefore(sec, anchor);
    if (projects) sec.insertAdjacentElement('afterend', projects);
    render();
    mobile.addEventListener('change', render);
    tablet.addEventListener('change', render);
  }

  K.ready(function () {
    K.items.then(function (items) {
      if (items.length) build(items, K.useThumbs);
    }).catch(function (e) { console.warn('Galeria: nie można załadować zdjęć', e); });
  });
})();
