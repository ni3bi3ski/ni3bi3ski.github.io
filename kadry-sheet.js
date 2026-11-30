(function () {
  'use strict';
  var K = window.Kadry;
  if (!K) return;

  var PANELS = [
    { id: 'about', label: 'O mnie', cta: false },
    { id: 'services', label: 'Usługi i cennik', cta: true },
    { id: 'trust', label: 'Współpraca', cta: true },
    { id: 'faq', label: 'FAQ', cta: false }
  ];

  K.ready(function () {
    if (typeof HTMLDialogElement === 'undefined' || typeof HTMLDialogElement.prototype.showModal !== 'function') return;
    var found = PANELS.filter(function (p) { return document.getElementById(p.id); });
    if (!found.length) return;

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var dialog = document.createElement('dialog');
    dialog.id = 'topsheet';
    dialog.setAttribute('aria-label', 'O mnie, usługi, współpraca i FAQ');

    var bar = document.createElement('div');
    bar.className = 'sheet-bar';
    var tabs = document.createElement('div');
    tabs.className = 'sheet-tabs';
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', 'Sekcje');
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'sheet-close';
    close.textContent = '×';
    close.setAttribute('aria-label', 'Zamknij panel');
    bar.appendChild(tabs);
    bar.appendChild(close);
    var body = document.createElement('div');
    body.className = 'sheet-body';
    dialog.appendChild(bar);
    dialog.appendChild(body);

    var entries = {};
    found.forEach(function (p) {
      var section = document.getElementById(p.id);
      var oldParent = section.parentElement;
      var panel = document.createElement('div');
      panel.className = 'sheet-panel';
      panel.hidden = true;
      panel.setAttribute('aria-labelledby', 'sheet-tab-' + p.id);
      panel.appendChild(section);
      if (p.cta) {
        var foot = document.createElement('div');
        foot.className = 'sheet-foot';
        foot.innerHTML = '<a class="sheet-cta" href="#contact">Zapytaj o termin</a>';
        panel.appendChild(foot);
      }
      body.appendChild(panel);
      if (oldParent && oldParent.classList.contains('split') && !oldParent.firstElementChild) oldParent.remove();

      var tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'sheet-tab';
      tab.id = 'sheet-tab-' + p.id;
      tab.textContent = p.label;
      tab.addEventListener('click', function () { open(p.id); });
      tabs.appendChild(tab);
      entries[p.id] = { panel: panel, tab: tab };
    });
    document.body.appendChild(dialog);

    var navServices = document.querySelector('.nav-links a[href="#services"]');
    if (navServices && entries.trust && !document.querySelector('.nav-links a[href="#trust"]')) {
      var link = document.createElement('a');
      link.href = '#trust';
      link.textContent = 'Współpraca';
      navServices.insertAdjacentElement('afterend', link);
    }

    var current = null, returnFocus = null, previousOverflow = '';
    var pushed = false, fromPop = false, closing = false, pending = null;

    function hashId() {
      var id = location.hash.replace('#', '');
      return entries[id] ? id : null;
    }
    function activate(id) {
      Object.keys(entries).forEach(function (key) {
        var on = key === id;
        entries[key].panel.hidden = !on;
        if (on) entries[key].tab.setAttribute('aria-current', 'true');
        else entries[key].tab.removeAttribute('aria-current');
      });
      body.scrollTop = 0;
      current = id;
      var active = entries[id].tab;
      if (active.scrollIntoView) active.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
    function open(id, push, trigger) {
      if (!entries[id]) return;
      if (!dialog.open) {
        returnFocus = trigger || document.activeElement;
        previousOverflow = document.body.style.overflow;
        closing = false;
        dialog.classList.remove('is-closing');
        activate(id);
        dialog.showModal();
        document.body.style.overflow = 'hidden';
        K.resetCursor();
        if (push !== false && location.hash !== '#' + id) {
          history.pushState(null, '', '#' + id);
          pushed = true;
        }
        entries[id].tab.focus({ preventScroll: true });
      } else if (id !== current) {
        activate(id);
        if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
      }
    }
    function hide(done) {
      if (!dialog.open) { if (done) done(); return; }
      if (closing) { if (done) pending = done; return; }
      closing = true;
      pending = done || null;
      if (reduce.matches) { dialog.close(); return; }
      dialog.classList.add('is-closing');
      window.setTimeout(function () { dialog.close(); }, 230);
    }

    dialog.addEventListener('close', function () {
      closing = false;
      dialog.classList.remove('is-closing');
      document.body.style.overflow = previousOverflow;
      K.resetCursor();
      var after = pending;
      pending = null;
      if (!after && returnFocus && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
      if (pushed && !fromPop) {
        pushed = false;
        var done = false;
        var run = function () {
          if (done) return;
          done = true;
          window.removeEventListener('popstate', run);
          if (after) after();
        };
        var restore = history.scrollRestoration;
        try { history.scrollRestoration = 'manual'; } catch (err) {}
        window.addEventListener('popstate', run);
        window.setTimeout(run, 150);
        window.setTimeout(function () {
          try { history.scrollRestoration = restore; } catch (err) {}
        }, 600);
        history.back();
      } else {
        pushed = false;
        if (!fromPop && hashId()) history.replaceState(null, '', location.pathname + location.search);
        fromPop = false;
        if (after) after();
      }
    });
    dialog.addEventListener('cancel', function (e) { e.preventDefault(); hide(); });
    close.addEventListener('click', function () { hide(); });
    dialog.addEventListener('click', function (e) {
      var r = dialog.getBoundingClientRect();
      if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) hide();
    });
    dialog.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[href="#contact"]') : null;
      if (!a) return;
      e.preventDefault();
      hide(function () {
        window.setTimeout(function () {
          var c = document.getElementById('contact');
          if (c) c.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth' });
        }, 120);
      });
    });

    window.addEventListener('popstate', function () {
      if (dialog.open && !hashId()) {
        fromPop = true;
        pushed = false;
        hide();
      } else if (!dialog.open && hashId()) {
        open(hashId(), false);
        pushed = true;
      }
    });

    Object.keys(entries).forEach(function (id) {
      Array.prototype.forEach.call(document.querySelectorAll('.nav-links a[href="#' + id + '"], a.sheet-link[href="#' + id + '"]'), function (a) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          open(id, true, a);
        });
      });
    });
    if (hashId()) open(hashId(), false);
  });
})();
