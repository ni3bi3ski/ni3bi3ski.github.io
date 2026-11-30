(function () {
  'use strict';
  var K = window.Kadry;
  if (!K) return;

  K.ready(function () {
    var heading = document.getElementById('about-h');
    if (heading && /zanim znikn/.test(heading.textContent)) heading.textContent = 'Fotograf z Bielska-Białej';

    var sub = document.getElementById('about-s');
    if (sub && /zapadają w pamięć/.test(sub.textContent)) {
      sub.textContent = 'Najbardziej interesują mnie naturalne, nieinscenizowane kadry: światło, gest i atmosfera miejsca.';
    }

    var eyebrow = document.getElementById('c-eye');
    if (eyebrow && eyebrow.textContent.trim() === 'Zacznijmy rozmawiać') eyebrow.textContent = 'Kontakt';

    Array.prototype.forEach.call(document.querySelectorAll('#faq summary'), function (summary) {
      var node = summary.firstChild;
      if (node && node.nodeType === 3 && node.nodeValue.indexOf('poza Bielską-Białą') !== -1) {
        node.nodeValue = 'Czy pracujesz poza Bielskiem-Białą? ';
      }
    });
  });
})();
