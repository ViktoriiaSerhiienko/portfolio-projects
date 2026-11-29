(function () {
  var g = document.querySelector('.wg'); if (!g) return;
  [].forEach.call(g.querySelectorAll('.wg_list li'), function (li, i) {
    li.addEventListener('mouseenter', function () { g.dataset.a = i; });
    li.addEventListener('focusin', function () { g.dataset.a = i; });
  });
})();
