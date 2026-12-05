/* ==========================================================
   Лепесток 24 — каталог: данные и фильтрация по категориям

   ВНИМАНИЕ: позиции ниже — временные демонстрационные данные.
   Составы, цены и фотографии не указаны, их нужно внести по
   данным мастерской.
   ========================================================== */
(function () {
  'use strict';

  var CATEGORIES = [
    { id: 'all', label: 'Все' },
    { id: 'bouquets', label: 'Букеты' },
    { id: 'compositions', label: 'Композиции' },
    { id: 'plants', label: 'Растения' }
  ];

  var PRODUCTS = [
    { id: 1, category: 'bouquets', title: 'Букет из роз', text: 'Состав и стоимость уточняются.' },
    { id: 2, category: 'bouquets', title: 'Букет из пионов', text: 'Состав и стоимость уточняются.' },
    { id: 3, category: 'bouquets', title: 'Букет из тюльпанов', text: 'Состав и стоимость уточняются.' },
    { id: 4, category: 'compositions', title: 'Композиция в коробке', text: 'Состав и стоимость уточняются.' },
    { id: 5, category: 'compositions', title: 'Композиция в корзине', text: 'Состав и стоимость уточняются.' },
    { id: 6, category: 'plants', title: 'Растение в горшке', text: 'Вид и стоимость уточняются.' }
  ];

  var filtersHost = document.getElementById('catalog-filters');
  var listHost = document.getElementById('catalog-list');
  if (!filtersHost || !listHost) return;

  var active = 'all';

  function renderFilters() {
    filtersHost.innerHTML = CATEGORIES.map(function (cat) {
      return '<button class="chip" type="button" data-category="' + cat.id +
        '" aria-pressed="' + (cat.id === active) + '">' + cat.label + '</button>';
    }).join('');
  }

  function renderList() {
    var items = PRODUCTS.filter(function (p) {
      return active === 'all' || p.category === active;
    });

    listHost.innerHTML = items.map(function (p) {
      return '<article class="card">' +
        '<div class="media media--arch media--placeholder" role="img" aria-label="Место для фотографии: ' + p.title + '"></div>' +
        '<div class="card__body">' +
          '<h3 class="card__title">' + p.title + '</h3>' +
          '<p class="card__text">' + p.text + '</p>' +
          '<a class="link-arrow" href="contacts.html">Уточнить заказ</a>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  filtersHost.addEventListener('click', function (event) {
    var button = event.target.closest('[data-category]');
    if (!button) return;
    active = button.getAttribute('data-category');
    renderFilters();
    renderList();
  });

  renderFilters();
  renderList();
})();
