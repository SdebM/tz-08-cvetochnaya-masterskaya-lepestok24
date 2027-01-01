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

    return '<article class="card product" data-sku="' + esc(b.sku) + '">' +
      renderMedia(b) +
      '<div class="card__body">' +
        '<p class="card__meta">Артикул ' + esc(b.sku) + '</p>' +
        '<h3 class="card__title">' + esc(name) + '</h3>' +
        '<dl class="product__facts">' +
          '<div><dt>Категория</dt><dd>' + esc(categoryLabel(b.category)) + '</dd></div>' +
          '<div><dt>Состав</dt><dd>' + composition + '</dd></div>' +
          '<div><dt>Размер</dt><dd>' + size + '</dd></div>' +
        '</dl>' +
        price +
        '<a class="btn" href="' + orderHref + '">Заказать' +
          '<span class="visually-hidden">: ' + esc(name) + ', артикул ' + esc(b.sku) + '</span></a>' +
      '</div>' +
    '</article>';
  }

  function renderChips(host, items, key) {
    host.innerHTML = items.map((item) =>
      '<button class="chip" type="button" data-' + key + '="' + esc(item.id) + '" aria-pressed="false">' +
        esc(item.label) + '</button>'
    ).join('');
  }

  function syncChips() {
    els.categoryHost.querySelectorAll('[data-category]').forEach((chip) => {
      chip.setAttribute('aria-pressed', String(chip.dataset.category === state.category));
    });
    els.colorHost.querySelectorAll('[data-color]').forEach((chip) => {
      chip.setAttribute('aria-pressed', String(state.colors.has(chip.dataset.color)));
    });
  }

  /* Адрес страницы отражает фильтры: ссылкой можно поделиться. */
  function syncUrl(price) {
    const params = new URLSearchParams();
    new URLSearchParams(location.search).forEach((value, key) => {
      if (key.startsWith('utm_')) params.set(key, value);
    });
    if (state.category !== 'all') params.set('category', state.category);
    if (price.min !== null) params.set('price_min', String(price.min));
    if (price.max !== null) params.set('price_max', String(price.max));
    if (state.colors.size) params.set('color', Array.from(state.colors).join(','));

    const query = params.toString();
    try {
      history.replaceState(history.state, '', location.pathname + (query ? '?' + query : '') + location.hash);
    } catch (error) {
      /* Некоторые браузеры запрещают менять адрес у локальных файлов. */
    }
  }

  function update() {
    const price = readPrice();
    const result = applyFilters(price);
    const priceOn = price.min !== null || price.max !== null;

    /* Количество найденных */
    els.count.textContent = 'Найдено букетов: ' + result.shown.length + ' из ' + BOUQUETS.length;

    /* Букеты без данных, которые нельзя проверить фильтром */
    const notes = [];
    if (result.skippedPrice) notes.push('без указанной цены: ' + result.skippedPrice);
    if (result.skippedColor) notes.push('без указанного цвета: ' + result.skippedColor);
    els.skipped.textContent = notes.length ? 'Не показаны букеты ' + notes.join('; ') + '.' : '';
    els.skipped.hidden = notes.length === 0;

    /* Карточки и сообщение «ничего не найдено» */
    els.list.innerHTML = result.shown.map(renderCard).join('');
    els.empty.hidden = result.shown.length !== 0;
    observeCards();

    /* Ошибка в цене */
    els.priceError.textContent = price.error;
    [els.priceMin, els.priceMax].forEach((input) => {
      input.setAttribute('aria-invalid', price.error ? 'true' : 'false');
    });

    /* Сброс и счётчик активных фильтров */
    const active = (state.category !== 'all' ? 1 : 0) + (priceOn ? 1 : 0) + (state.colors.size ? 1 : 0);
    els.reset.setAttribute('aria-disabled', String(active === 0));
    els.toggle.querySelector('.catalog__toggle-count').textContent = active ? ' (' + active + ')' : '';

    syncChips();
    syncUrl(price);
  }

  function resetFilters() {
    state.category = 'all';
    state.colors.clear();
    els.priceMin.value = '';
    els.priceMax.value = '';
    update();
  }

  /* ---------- Увеличенное фото ---------- */
  /* Само окно общее для всех страниц: window.LepestokLightbox (main.js). */

  function openZoom(sku, trigger) {
    const b = BOUQUETS.find((item) => item.sku === sku);
    if (!b || !b.photo || !window.LepestokLightbox) return;
    window.LepestokLightbox.open(b.photo, photoAlt(b), bouquetName(b) + ', артикул ' + b.sku, trigger, b.sku);
  }

  /* ---------- Аналитика (GA4): открытие карточки и выбор букета ---------- */
  /* Сами вызовы gtag — в js/analytics.js, этот файл только сообщает о событии. */

  const viewedSkus = new Set();
  let viewObserver = null;

  function reportView(b) {
    document.dispatchEvent(new CustomEvent('lepestok:view_item', {
      detail: {
        items: [{ item_id: b.sku, item_name: bouquetName(b), price: b.price }],
        value: b.price
      }
    }));
  }

  function reportSelect(b) {
    document.dispatchEvent(new CustomEvent('lepestok:select_item', {
      detail: {
        items: [{ item_id: b.sku, item_name: bouquetName(b), price: b.price }],
        value: b.price
      }
    }));
  }

  /* Открытие карточки букета (view_item): карточка считается «открытой»,
     когда она наполовину показалась в области просмотра. Одна карточка
     отправляет событие не больше одного раза за время работы страницы. */
  function observeCards() {
    if (!('IntersectionObserver' in window)) return;
    if (!viewObserver) {
      viewObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          viewObserver.unobserve(entry.target);
          const sku = entry.target.dataset.sku;
          if (!sku || viewedSkus.has(sku)) return;
          viewedSkus.add(sku);
          const b = BOUQUETS.find((item) => item.sku === sku);
          if (b) reportView(b);
        });
      }, { threshold: 0.5 });
    }
    els.list.querySelectorAll('[data-sku]').forEach((card) => {
      if (!viewedSkus.has(card.dataset.sku)) viewObserver.observe(card);
    });
  }

  /* ---------- Начальное состояние и события ---------- */

  renderChips(els.categoryHost, [{ id: 'all', label: 'Все' }].concat(CATEGORIES), 'category');

  if (presentColors.length) {
    renderChips(els.colorHost, presentColors, 'color');
    els.colorHint.hidden = true;
  } else {
    els.colorHost.hidden = true;
    els.colorHint.hidden = false;
  }

  if (!anyPrice) {
    els.priceMin.disabled = true;
    els.priceMax.disabled = true;
    els.priceHint.textContent = 'Цены букетов уточняются. Фильтр станет доступен после их добавления.';
  }

  /* Фильтры из адреса, например catalog.html?category=mono */
  (function readUrl() {
    const params = new URLSearchParams(location.search);

    const category = params.get('category');
    if (CATEGORIES.some((c) => c.id === category)) state.category = category;

    (params.get('color') || '').split(',').forEach((id) => {
      if (presentColors.some((c) => c.id === id)) state.colors.add(id);
    });

    if (anyPrice) {
      const min = params.get('price_min');
      const max = params.get('price_max');
      if (min !== null && Number(min) >= 0) els.priceMin.value = Number(min);
      if (max !== null && Number(max) >= 0) els.priceMax.value = Number(max);
    }
  })();

  els.categoryHost.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-category]');
    if (!chip) return;
    state.category = chip.dataset.category;
    update();
    document.dispatchEvent(new CustomEvent('lepestok:catalog_filter', {
      detail: { filter_type: 'category', filter_value: chip.dataset.category }
    }));
  });

  els.colorHost.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-color]');
    if (!chip) return;
    const id = chip.dataset.color;
    if (state.colors.has(id)) state.colors.delete(id); else state.colors.add(id);
    update();
    document.dispatchEvent(new CustomEvent('lepestok:catalog_filter', {
      detail: { filter_type: 'color', filter_value: id }
    }));
  });

  [els.priceMin, els.priceMax].forEach((input) => input.addEventListener('input', update));

  /* Фильтр по цене отправляется не на каждую нажатую клавишу, а когда
     посетитель закончил вводить значение (уход из поля). */
  [els.priceMin, els.priceMax].forEach((input) => input.addEventListener('focusout', () => {
    const price = readPrice();
    if (price.min === null && price.max === null) return;
    document.dispatchEvent(new CustomEvent('lepestok:catalog_filter', {
      detail: {
        filter_type: 'price',
        filter_value: (price.min !== null ? price.min : '') + '-' + (price.max !== null ? price.max : '')
      }
    }));
  }));

  els.panel.addEventListener('submit', (event) => event.preventDefault());

  function handleReset() {
    if (els.reset.getAttribute('aria-disabled') === 'true' && els.empty.hidden) return;
    resetFilters();
    els.count.focus();
  }

  els.reset.addEventListener('click', handleReset);
  els.emptyReset.addEventListener('click', handleReset);

  els.toggle.addEventListener('click', () => {
    const open = els.panel.classList.toggle('is-open');
    els.toggle.setAttribute('aria-expanded', String(open));
  });

  els.list.addEventListener('click', (event) => {
    const zoomButton = event.target.closest('[data-zoom]');
    if (zoomButton) { openZoom(zoomButton.dataset.zoom, zoomButton); return; }

    const orderLink = event.target.closest('a.btn');
    if (!orderLink) return;
    const card = orderLink.closest('[data-sku]');
    const b = card ? BOUQUETS.find((item) => item.sku === card.dataset.sku) : null;
    if (b) reportSelect(b);
  });

  update();
})();
