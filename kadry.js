(function () {
  'use strict';
  var V = '20261130f';
  var styles = ['kadry.css', 'kadry-reviews.css', 'kadry-sheet.css'];
  var modules = ['kadry-data.js', 'kadry-gallery.js', 'kadry-hero.js', 'opinion-dialog.js', 'kadry-reviews.js', 'kadry-sheet.js'];
  styles.forEach(function (file) {
    var css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = '/' + file + '?v=' + V;
    document.head.appendChild(css);
  });
  modules.forEach(function (file) {
    var s = document.createElement('script');
    s.src = '/' + file + '?v=' + V;
    s.async = false;
    document.head.appendChild(s);
  });
  function tidy() {
    var featured = document.querySelector('section.featured');
    if (featured) featured.remove();
    var work = document.querySelector('.work');
    if (work && !document.getElementById('work')) work.id = 'work';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tidy, { once: true });
  else tidy();
})();
