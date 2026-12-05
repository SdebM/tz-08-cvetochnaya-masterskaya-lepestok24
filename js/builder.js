/* ==========================================================
   Лепесток 24 — конструктор букета: сводка выбранных параметров
   Стоимость не рассчитывается: цены мастерской пока не заданы.
   ========================================================== */
(function () {
  'use strict';

  var form = document.getElementById('builder-form');
  var summary = document.getElementById('builder-summary');
  if (!form || !summary) return;

  function selectedText(selector) {
    var select = form.querySelector(selector);
    if (!select || !select.value) return '';
    return select.options[select.selectedIndex].text;
  }

  function checkedValues(name) {
    return Array.prototype.map.call(
      form.querySelectorAll('input[name="' + name + '"]:checked'),
      function (input) { return input.value; }
    );
  }

  function row(term, value) {
    return '<dt>' + term + '</dt><dd>' + (value || 'Не выбрано') + '</dd>';
  }

  function update() {
    var flowers = checkedValues('flowers');
    var comment = (form.elements.wishes ? form.elements.wishes.value.trim() : '');

    summary.innerHTML =
      row('Размер', selectedText('[name="size"]')) +
      row('Цветы', flowers.join(', ')) +
      row('Оформление', selectedText('[name="wrap"]')) +
      row('Пожелания', comment);
  }

  form.addEventListener('input', update);
  form.addEventListener('change', update);
  update();
})();
