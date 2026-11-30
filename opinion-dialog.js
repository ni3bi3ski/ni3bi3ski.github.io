(function () {
  'use strict';
  var K = window.Kadry;
  if (!K) return;

  K.ready(function () {
    var form = document.getElementById('dodaj-opinie'), reviews = document.getElementById('opinie');
    if (!form || !reviews || typeof HTMLDialogElement === 'undefined' ||
        typeof HTMLDialogElement.prototype.showModal !== 'function') return;

    var dialog = document.createElement('dialog');
    dialog.id = 'opinion-dialog';
    var title = form.querySelector('.testimonial-form-title');
    if (title) {
      title.id = 'opinion-dialog-title';
      dialog.setAttribute('aria-labelledby', title.id);
    } else {
      dialog.setAttribute('aria-label', 'Dodaj opinię');
    }
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'opinion-close';
    close.textContent = '×';
    close.autofocus = true;
    close.setAttribute('aria-label', 'Zamknij formularz opinii');
    dialog.appendChild(close);
    dialog.appendChild(form);
    document.body.appendChild(dialog);
    if (reviews.parentElement) reviews.parentElement.classList.add('reviews-solo');

    var opener = document.createElement('button');
    opener.type = 'button';
    opener.id = 'opinion-open';
    opener.textContent = 'Dodaj opinię';
    opener.setAttribute('aria-haspopup', 'dialog');
    opener.setAttribute('aria-controls', dialog.id);
    document.body.appendChild(opener);
    K.hoverCursor(opener, 'on-link');

    var watched = null;
    var resizeWatcher = window.ResizeObserver ? new ResizeObserver(function () { place(); }) : null;
    function place() {
      opener.style.bottom = '';
      var bar = document.getElementById('cookie-bar');
      if (resizeWatcher && bar !== watched) {
        if (watched) resizeWatcher.unobserve(watched);
        if (bar) resizeWatcher.observe(bar);
        watched = bar;
      }
      if (!bar) return;
      var b = bar.getBoundingClientRect(), r = opener.getBoundingClientRect();
      if (b.height > 0 && b.left < r.right && b.right > r.left) {
        opener.style.bottom = Math.ceil(window.innerHeight - b.top + 12) + 'px';
      }
    }
    new MutationObserver(place).observe(document.body, { childList: true });
    window.addEventListener('resize', place);
    place();

    var previousOverflow = '', returnFocus = null;
    function show() {
      if (dialog.open) return;
      returnFocus = document.activeElement;
      previousOverflow = document.body.style.overflow;
      dialog.showModal();
      document.body.style.overflow = 'hidden';
      dialog.scrollTop = 0;
      opener.classList.add('is-hidden');
      K.resetCursor();
    }
    opener.addEventListener('click', show);
    close.addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (e) {
      var r = dialog.getBoundingClientRect();
      if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) dialog.close();
    });
    dialog.addEventListener('close', function () {
      document.body.style.overflow = previousOverflow;
      opener.classList.remove('is-hidden');
      place();
      if (returnFocus && returnFocus.isConnected) returnFocus.focus();
    });
    Array.prototype.forEach.call(document.querySelectorAll('a[href="#dodaj-opinie"]'), function (link) {
      link.addEventListener('click', function (e) { e.preventDefault(); show(); });
    });
    if (location.hash === '#dodaj-opinie') show();
  });
})();
