/* ==========================================================
   Лепесток 24 — каталог букетов

1. Данные каталога (единственное место, где они хранятся).
2. Фильтры: категория, цена, цвет — работают совместно.
3. Карточки строятся из данных, в разметке их нет.
4. Увеличенное фото и переход к оформлению заказа.

   Как внести данные: см. docs/architecture.md, раздел «Каталог».
   Шаблон таблицы для менеджера: files/catalog-data-template.csv.
   ========================================================== */
(function () {
  'use strict';

  /* ---------- 1. ДАННЫЕ ---------- */

  /* Страница оформления заказа. Кнопка «Заказать» добавляет к адресу
     ?item=<артикул>#order. Чтобы сменить страницу — измените здесь. */
  const ORDER_URL = 'contacts.html';

  const CATEGORIES = [
    { id: 'mama', label: 'Маме', priceFrom: 2900 },
    { id: 'mono', label: 'Моно', priceFrom: 1900 },
    { id: 'author', label: 'Авторские', priceFrom: 4500 },
    { id: 'baskets', label: 'Корзины', priceFrom: 5900 }
  ];

  /* Словарь цветов. В фильтре показываются только те цвета, которые
     указаны хотя бы у одного букета. Недостающие цвета добавьте сюда. */
  const COLORS = [
    { id: 'white', label: 'Белый' },
    { id: 'pink', label: 'Розовый' },
    { id: 'red', label: 'Красный' },
    { id: 'yellow', label: 'Жёлтый' },
    { id: 'orange', label: 'Оранжевый' },
    { id: 'lilac', label: 'Сиреневый' },
    { id: 'blue', label: 'Синий' },
    { id: 'green', label: 'Зелёный' },
    { id: 'mixed', label: 'Разноцветный' }
  ];

  /* Поля букета:
       sku          артикул, B-01 … B-24 (обязательно);
       category     id категории из CATEGORIES (обязательно);
       name         название, строка или null (тогда «Букет B-01»);
       composition  состав, массив строк или null;
       size         размер, строка или null (например, «Высота 50 см»);
       price        цена в рублях, число или null;
       colors       цвета, массив id из COLORS (пустой массив — не указаны);
       photo        путь к фото, например 'img/catalog/B-01.jpg', или null;
       photoAlt     описание фото (необязательно, иначе строится из названия).

     Учебный демонстрационный ассортимент. Цены, составы и распределение
     придуманы для проекта и не являются прайсом реальной мастерской. */
  /* BOUQUETS:START */
  const BOUQUETS = [
    { sku: 'B-01', category: 'mama', name: 'Тёплое утро', composition: ['5 розовых пионов', '5 белых роз', 'эвкалипт', 'крафт'], size: 'Высота 50 см', price: 2900, colors: ['pink', 'white', 'green'], photo: 'img/catalog/B-01.jpeg' },
    { sku: 'B-02', category: 'mama', name: 'Нежный знак', composition: ['5 пионовидных роз', '3 эустомы', 'зелень', 'крафт'], size: 'Высота 48 см', price: 3400, colors: ['pink', 'white', 'green'], photo: 'img/catalog/B-02.jpeg' },
    { sku: 'B-03', category: 'mama', name: 'Персиковый рассвет', composition: ['9 персиковых роз', '3 ветви эвкалипта', 'плёнка'], size: 'Диаметр 34 см', price: 3900, colors: ['orange', 'pink', 'green'], photo: 'img/catalog/B-03.jpeg' },
    { sku: 'B-04', category: 'mama', name: 'Светлый день', composition: ['7 розовых пионов', '5 белых роз', 'крафт'], size: 'Высота 52 см', price: 4400, colors: ['pink', 'white', 'green'], photo: 'img/catalog/B-04.jpeg' },
    { sku: 'B-05', category: 'mama', name: 'Обнимая', composition: ['11 кустовых роз', '3 ветви эвкалипта', 'плёнка'], size: 'Диаметр 38 см', price: 4900, colors: ['pink', 'white', 'green'], photo: 'img/catalog/B-05.jpeg' },
    { sku: 'B-06', category: 'mama', name: 'Самой близкой', composition: ['15 роз', '5 хризантем', 'зелень', 'крафт'], size: 'Высота 55 см', price: 5600, colors: ['pink', 'white', 'green'], photo: 'img/catalog/B-06.jpeg' },
    { sku: 'B-07', category: 'mono', name: 'Белые хризантемы', composition: ['15 белых хризантем', 'крафт'], size: 'Высота 48 см', price: 2400, colors: ['white'], photo: 'img/catalog/B-07.jpeg' },
    { sku: 'B-08', category: 'mono', name: 'Фиолетовая эустома', composition: ['11 ветвей фиолетовой эустомы', 'крафт'], size: 'Высота 46 см', price: 2900, colors: ['lilac'], photo: 'img/catalog/B-08.jpeg' },
    { sku: 'B-09', category: 'mono', name: 'Жёлтые тюльпаны', composition: ['15 жёлтых тюльпанов', 'крафт'], size: 'Высота 42 см', price: 3100, colors: ['yellow'], photo: 'img/catalog/B-09.jpeg' },
    { sku: 'B-10', category: 'mono', name: 'Оранжевые герберы', composition: ['13 оранжевых гербер', 'крафт'], size: 'Высота 45 см', price: 3300, colors: ['orange'], photo: 'img/catalog/B-10.jpeg' },
    { sku: 'B-11', category: 'mono', name: 'Белые каллы', composition: ['9 белых калл', 'плёнка'], size: 'Высота 52 см', price: 3500, colors: ['white'], photo: 'img/catalog/B-11.jpeg' },
    { sku: 'B-12', category: 'mono', name: 'Алые розы', composition: ['15 красных роз', 'крафт'], size: 'Высота 52 см', price: 4200, colors: ['red'], photo: 'img/catalog/B-12.jpeg' },
    { sku: 'B-13', category: 'author', name: 'Белый сад', composition: ['11 белых роз', 'эвкалипт', 'папоротник'], size: 'Диаметр 38 см', price: 4500, colors: ['white', 'green'], photo: 'img/catalog/B-13.jpeg' },
    { sku: 'B-14', category: 'author', name: 'Медовый закат', composition: ['7 оранжевых гербер', '5 роз', 'зелень'], size: 'Высота 54 см', price: 4900, colors: ['orange', 'pink', 'green'], photo: 'img/catalog/B-14.jpeg' },
    { sku: 'B-15', category: 'author', name: 'Розовый шёлк', composition: ['7 роз', '5 пионовидных роз', 'эустома'], size: 'Диаметр 40 см', price: 5400, colors: ['pink', 'white', 'green'], photo: 'img/catalog/B-15.jpeg' },
    { sku: 'B-16', category: 'author', name: 'Тихий полдень', composition: ['9 роз', '5 хризантем', '3 эустомы', 'эвкалипт'], size: 'Диаметр 42 см', price: 5900, colors: ['pink', 'white', 'green'], photo: 'img/catalog/B-16.jpeg' },
    { sku: 'B-17', category: 'author', name: 'Рассветный букет', composition: ['11 роз', '5 эустом', 'зелень'], size: 'Высота 52 см', price: 6400, colors: ['pink', 'lilac', 'green'], photo: 'img/catalog/B-17.jpeg' },
    { sku: 'B-18', category: 'author', name: 'Бархатный вечер', composition: ['15 красных роз', '7 бордовых хризантем', 'эвкалипт'], size: 'Диаметр 45 см', price: 7900, colors: ['red', 'green'], photo: 'img/catalog/B-18.jpeg' },
    { sku: 'B-19', category: 'baskets', name: 'Корзина «Розовый сад»', composition: ['15 роз', '8 хризантем', 'зелень', 'плетёная корзина'], size: 'Корзина 30 см', price: 5900, colors: ['pink', 'white', 'green'], photo: 'img/catalog/B-19.jpeg' },
    { sku: 'B-20', category: 'baskets', name: 'Белая гортензия', composition: ['7 белых гортензий', 'декоративная чаша'], size: 'Композиция 32 см', price: 6500, colors: ['white', 'green'], photo: 'img/catalog/B-20.jpeg' },
    { sku: 'B-21', category: 'baskets', name: 'Солнечная корзина', composition: ['9 подсолнухов', '7 ромашек', 'плетёная корзина'], size: 'Корзина 35 см', price: 7100, colors: ['yellow', 'white', 'green'], photo: 'img/catalog/B-21.jpeg' },
    { sku: 'B-22', category: 'baskets', name: 'Пионы в корзине', composition: ['13 розовых пионов', 'плетёная корзина'], size: 'Корзина 34 см', price: 7800, colors: ['pink', 'green'], photo: 'img/catalog/B-22.jpeg' },
    { sku: 'B-23', category: 'baskets', name: 'Осеннее солнце', composition: ['11 оранжевых роз', '9 гербер', 'корзина'], size: 'Корзина 38 см', price: 8900, colors: ['orange', 'pink', 'green'], photo: 'img/catalog/B-23.jpeg' },
    { sku: 'B-24', category: 'baskets', name: 'Белая благодарность', composition: ['17 белых роз', 'эвкалипт', 'корзина'], size: 'Корзина 40 см', price: 10900, colors: ['white', 'green'], photo: 'img/catalog/B-24.jpeg' }
  ];
  /* BOUQUETS:END */

  /* Данные для других страниц (форма заказа находит букет по артикулу). */
  window.LepestokCatalog = {
    find: (sku) => BOUQUETS.find((b) => b.sku === sku) || null,
    bouquetName: (b) => b.name || 'Букет ' + b.sku,
    categoryLabel: (id) => (CATEGORIES.find((c) => c.id === id) || {}).label || ''
  };

  /* ---------- Элементы страницы ---------- */

  const els = {
    toggle: document.getElementById('filters-toggle'),
    panel: document.getElementById('filters-panel'),
    categoryHost: document.getElementById('filter-category'),
    colorHost: document.getElementById('filter-color'),
    colorHint: document.getElementById('color-hint'),
    priceMin: document.getElementById('price-min'),
    priceMax: document.getElementById('price-max'),
    priceError: document.getElementById('price-error'),
    priceHint: document.getElementById('price-hint'),
    reset: document.getElementById('filters-reset'),
    count: document.getElementById('catalog-count'),
    skipped: document.getElementById('catalog-skipped'),
    list: document.getElementById('catalog-list'),
    empty: document.getElementById('catalog-empty'),
    emptyReset: document.getElementById('catalog-empty-reset')
  };

  if (!els.list || !els.panel) return;

  /* ---------- Вспомогательные функции ---------- */

  const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (value) => String(value).replace(/[&<>"']/g, (ch) => ESCAPES[ch]);

  const categoryLabel = (id) => (CATEGORIES.find((c) => c.id === id) || {}).label || '';
  const bouquetName = (b) => b.name || 'Букет ' + b.sku;
  const hasPrice = (b) => typeof b.price === 'number';
  const categoryFrom = (id) => {
    const c = CATEGORIES.find((x) => x.id === id);
    return c && typeof c.priceFrom === 'number' ? c.priceFrom : null;
  };
  const hasColors = (b) => Array.isArray(b.colors) && b.colors.length > 0;
  const formatPrice = (value) => new Intl.NumberFormat('ru-RU').format(value) + '\u00A0₽';

  const photoAlt = (b) => b.photoAlt || bouquetName(b) + ', артикул ' + b.sku;

  const anyPrice = BOUQUETS.some(hasPrice);
  const presentColors = COLORS.filter((color) =>
    BOUQUETS.some((b) => hasColors(b) && b.colors.includes(color.id))
  );

  /* ---------- Состояние фильтров ---------- */

  const state = { category: 'all', colors: new Set() };

  /* Читает поля цены. Возвращает границы и текст ошибки (если есть). */
  function readPrice() {
    const parse = (input) => {
      const raw = input.value.trim();
      if (raw === '') return { value: null };
      const number = Number(raw);
      return Number.isFinite(number) && number >= 0 ? { value: number } : { invalid: true };
    };

    const min = parse(els.priceMin);
    const max = parse(els.priceMax);

    if (min.invalid || max.invalid) {
      return { min: null, max: null, error: 'Укажите цену числом не меньше нуля.' };
    }
    if (min.value !== null && max.value !== null && min.value > max.value) {
      return { min: null, max: null, error: 'Минимальная цена не может быть больше максимальной.' };
    }
    return { min: min.value, max: max.value, error: '' };
  }

  /* ---------- Фильтрация ---------- */

  /* Состояние условия для букета:
       'off'     — условие не задано;
       'ok'      — букет подходит;
       'fail'    — букет не подходит;
       'unknown' — данных для проверки нет (цена или цвет не указаны). */
  function priceState(b, price) {
    if (price.min === null && price.max === null) return 'off';
    if (!hasPrice(b)) return 'unknown';
    const inRange = (price.min === null || b.price >= price.min) &&
      (price.max === null || b.price <= price.max);
    return inRange ? 'ok' : 'fail';
  }

  function colorState(b) {
    if (state.colors.size === 0) return 'off';
    if (!hasColors(b)) return 'unknown';
    return b.colors.some((id) => state.colors.has(id)) ? 'ok' : 'fail';
  }

  function applyFilters(price) {
    const shown = [];
    let skippedPrice = 0;
    let skippedColor = 0;

    BOUQUETS.forEach((b) => {
      if (state.category !== 'all' && b.category !== state.category) return;

      const p = priceState(b, price);
      const c = colorState(b);

      if (p !== 'fail' && c !== 'fail') {
        if (p === 'unknown' || c === 'unknown') {
          /* Подходил бы, но данных нет: не показываем и сообщаем об этом. */
          if (p === 'unknown') skippedPrice += 1;
          if (c === 'unknown') skippedColor += 1;
        } else {
          shown.push(b);
        }
      }
    });

    return { shown, skippedPrice, skippedColor };
  }

  /* ---------- Отрисовка ---------- */

  const unknown = '<span class="is-unknown">Уточняется</span>';

  function renderMedia(b) {
    const name = bouquetName(b);

    if (!b.photo) {
      return '<div class="media media--portrait media--placeholder" role="img" ' +
        'aria-label="Место для фотографии: ' + esc(name) + '"></div>';
    }

    return '<div class="media media--portrait">' +
      '<img src="' + esc(b.photo) + '" alt="' + esc(photoAlt(b)) + '" width="960" height="1200" loading="lazy">' +
      '<button class="media__zoom" type="button" data-zoom="' + esc(b.sku) + '" ' +
        'aria-label="Увеличить фото: ' + esc(name) + '"></button>' +
    '</div>';
  }

  function renderCard(b) {
    const name = bouquetName(b);
    const composition = Array.isArray(b.composition) && b.composition.length
      ? esc(b.composition.join(', '))
      : unknown;
    const size = b.size ? esc(b.size) : unknown;
    const price = hasPrice(b)
      ? '<p class="card__price">' + formatPrice(b.price) + '</p>'
      : categoryFrom(b.category)
        ? '<p class="card__price">от ' + formatPrice(categoryFrom(b.category)) + '</p>' +
          '<p class="card__meta">Цена букета уточняется, указан минимум категории</p>'
        : '<p class="card__price card__price--unknown">Цена уточняется</p>';
    const orderHref = ORDER_URL + '?item=' + encodeURIComponent(b.sku) + '#order';

    return '<article class