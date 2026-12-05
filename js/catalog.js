/* ==========================================================
   Лепесток 24 — каталог: данные и фильтрация по категориям

   ВНИМАНИЕ: позиции ниже — временные демонстрационные данные.
   Составы, цены и фотографии не указаны, их нужно внести по
   данным мастерской.
   ========================================================== */
(function () {
  'use strict';

  /* Категории совпадают с блоком «Категории» на главной странице:
     ссылки вида catalog.html?category=mama открывают нужный раздел. */
  var CATEGORIES = [
    { id: 'all', label: 'Все' },
    { id: 'mama', label: 'Маме' },
    { id: 'mono', label: 'Моно' },
    { id: 'author', label: 'Авторские' },
    { id: 'baskets', label: 'Корзины' }
  ];

  var PRODUCTS = [
    { id: 1, category: 'mama', title: 'Позиция каталога 1', text: 'Состав и стоимость уточняются.' },
    { id: 2, category: 'mama', title: 'Позиция каталога 2', text: 'Состав и стоимость уточняются.' },
    { id: 3, category: 'mono', title: 'Позиция каталога 3', text: 'Состав и стоимость уточняются.' },
    { id: 4, category: 'mono', title: 'Позиция каталога 4', text: 'Состав и стоимость уточняются.' },
    { id: 5, category: 'author', title: 'Позиция каталога 5', text: 'Состав и стоимость уточняются.' },
    { id: 6, category: 'baskets', title: 'Позиция каталога 6', text: 'Состав и стоимость уточняются.' }
  ];

  var filtersHost = document.getElementById('catalog-filters');
  var listHost = document.getElementById('catalog-list');
  if (!filtersHost || !listHost) return;

  /* Начальная категория берётся из адреса; неизвестное значение — «Все». */
  var requested = new URLSearchParams(location.search).get('category');
  var active = CATEGORIES.some(function (cat) { return cat.id === requested; }) ? requested : 'all';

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
