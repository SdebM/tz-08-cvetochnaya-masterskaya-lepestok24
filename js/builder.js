/* ==========================================================
   Лепесток 24 — конструктор букета

   1. Данные: цветы, зелень и упаковка (цены из ТЗ, раздел 2).
   2. Расчёт: calc() — единственное место, где считается цена.
   3. Передача: serialize() / toQuery() / fromQuery().
   4. Страница builder.html: интерфейс.
   5. Страница contacts.html: приём собранного букета (item=CUSTOM).

   Цена букета = цветы + зелень + упаковка.
   Зелень добавляется один раз на букет и в число стеблей не входит.
   Артикул собранного букета — CUSTOM.
   Расчёт на странице служит для показа; приёмник заявок должен
   пересчитывать цену сам по составу, а не доверять total_price.
   ========================================================== */
(function () {
  'use strict';

  /* ---------- 1. Данные ---------- */
  const SKU = 'CUSTOM';
  const MIN_STEMS = 5;
  const MAX_STEMS = 51;

  const FLOWERS = [
    { id: 'rose', label: 'Розы', price: 190 },
    { id: 'peony-rose', label: 'Пионовидные розы', price: 260 },
    { id: 'chrysanthemum', label: 'Хризантемы', price: 150 },
    { id: 'eustoma', label: 'Эустома', price: 220 }
  ];
  const GREENERY = { label: 'Зелень', price: 300 };
  const WRAPS = [
    { id: 'kraft', label: 'Крафт', price: 250 },
    { id: 'film', label: 'Плёнка', price: 350 },
    { id: 'hatbox', label: 'Шляпная коробка', price: 900 }
  ];

  /* ---------- 2. Расчёт ---------- */
  const formatPrice = (n) => n.toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₽';

  /* Любое значение превращается в целое число не меньше нуля. */
  function toCount(value) {
    const n = Math.floor(Number(value));
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  function emptyState() {
    const stems = {};
    FLOWERS.forEach((f) => { stems[f.id] = 0; });
    return { stems, greenery: false, wrap: null };
  }

  function calc(state) {
    const items = FLOWERS
      .map((f) => {
        const qty = toCount(state.stems[f.id]);
        return { id: f.id, label: f.label, price: f.price, qty, sum: qty * f.price };
      })
      .filter((item) => item.qty > 0);

    const stems = items.reduce((total, item) => total + item.qty, 0);
    const flowersCost = items.reduce((total, item) => total + item.sum, 0);
    const greeneryCost = state.greenery ? GREENERY.price : 0;
    const wrap = WRAPS.find((w) => w.id === state.wrap) || null;
    const wrapCost = wrap ? wrap.price : 0;

    let problem = '';
    if (stems < MIN_STEMS) {
      const left = MIN_STEMS - stems;
      problem = stems === 0
        ? 'Выберите цветы: в букете должно быть не менее ' + MIN_STEMS + ' стеблей.'
        : 'Добавьте ещё ' + left + ' ' + plural(left, 'стебель', 'стебля', 'стеблей') + ': в букете должно быть не менее ' + MIN_STEMS + '.';
    } else if (stems > MAX_STEMS) {
      problem = 'В букете не может быть больше ' + MAX_STEMS + ' стебля.';
    } else if (!wrap) {
      problem = 'Выберите упаковку.';
    }

    return {
      items, stems, flowersCost, greeneryCost, wrap, wrapCost,
      total: flowersCost + greeneryCost + wrapCost,
      problem,
      valid: problem === ''
    };
  }

  function plural(n, one, few, many) {
    const m10 = n % 10;
    const m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }

  /* ---------- 3. Передача в форму заказа ---------- */
  /* Структура результата: её же получит будущий приёмник заявок. */
  function serialize(state) {
    const r = calc(state);
    return {
      item_id: SKU,
      currency: 'RUB',
      flowers: r.items.map((i) => ({ id: i.id, name: i.label, qty: i.qty, price: i.price })),
      stems_count: r.stems,
      greenery: state.greenery ? { price: GREENERY.price } : null,
      wrap: r.wrap ? { id: r.wrap.id, name: r.wrap.label, price: r.wrap.price } : null,
      flowers_cost: r.flowersCost,
      greenery_cost: r.greeneryCost,
      wrap_cost: r.wrapCost,
      total_price: r.total
    };
  }

  /* Адрес вида ?item=CUSTOM&build=rose.11,eustoma.2&green=1&wrap=kraft */
  function toQuery(state) {
    const build = FLOWERS
      .filter((f) => toCount(state.stems[f.id]) > 0)
      .map((f) => f.id + '.' + toCount(state.stems[f.id]))
      .join(',');
    const params = new URLSearchParams();
    params.set('item', SKU);
    params.set('build', build);
    if (state.greenery) params.set('green', '1');
    if (state.wrap) params.set('wrap', state.wrap);
    return params.toString();
  }

  /* Читает состав из адреса. Неизвестное игнорируется; null, если
     собранный букет некорректен (меньше 5 или больше 51 стебля, нет упаковки). */
  function fromQuery(search) {
    const params = new URLSearchParams(search);
    if (params.get('item') !== SKU) return null;

    const state = emptyState();
    (params.get('build') || '').split(',').forEach((pair) => {
      const parts = pair.split('.');
      if (parts.length === 2 && /^\d{1,2}$/.test(parts[1]) && parts[0] in state.stems) {
        state.stems[parts[0]] = toCount(parts[1]);
      }
    });
    state.greenery = params.get('green') === '1';
    const wrap = params.get('wrap');
    state.wrap = WRAPS.some((w) => w.id === wrap) ? wrap : null;

    return calc(state).valid ? state : null;
  }

  const esc = (text) => String(text).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

  /* ---------- 4. builder.html ---------- */
  function initBuilder(form) {
    const flowersHost = document.getElementById('builder-flowers');
    const greeneryHost = document.getElementById('builder-greenery');
    const wrapsHost = document.getElementById('builder-wraps');
    const summary = document.getElementById('builder-summary');
    const hint = document.getElementById('builder-hint');
    const barTotal = document.getElementById('bar-total');
    const resetButton = document.getElementById('builder-reset');
    const orderButtons = document.querySelectorAll('.builder__order');
    if (!flowersHost || !greeneryHost || !wrapsHost || !summary || !hint) return;

    let state = fromQuery(location.search) || emptyState();

    flowersHost.innerHTML = FLOWERS.map((f) => (
      '<div class="builder-row">' +
        '<div class="builder-row__info">' +
          '<label class="builder-row__name" for="qty-' + f.id + '">' + esc(f.label) + '</label>' +
          '<span class="builder-row__price">' + formatPrice(f.price) + ' за стебель</span>' +
        '</div>' +
        '<div class="stepper" role="group" aria-label="' + esc(f.label) + ': количество стеблей">' +
          '<button class="stepper__btn" type="button" data-id="' + f.id + '" data-step="-1" aria-label="Убавить: ' + esc(f.label) + '">−</button>' +
          '<input class="stepper__input" id="qty-' + f.id + '" data-id="' + f.id + '" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" value="0">' +
          '<button class="stepper__btn" type="button" data-id="' + f.id + '" data-step="1" aria-label="Добавить: ' + esc(f.label) + '">+</button>' +
        '</div>' +
      '</div>'
    )).join('');

    greeneryHost.innerHTML =
      '<label class="option"><input type="checkbox" id="builder-green"> ' +
      esc(GREENERY.label) + ', ' + formatPrice(GREENERY.price) + ' на букет</label>';

    wrapsHost.innerHTML = WRAPS.map((w) => (
      '<label class="option"><input type="radio" name="wrap" value="' + w.id + '"> ' +
      esc(w.label) + ', ' + formatPrice(w.price) + '</label>'
    )).join('');

    const green = document.getElementById('builder-green');
    const inputs = () => flowersHost.querySelectorAll('.stepper__input');
    const wrapRadios = () => wrapsHost.querySelectorAll('input[name="wrap"]');

    const stemsTotal = () => FLOWERS.reduce((t, f) => t + toCount(state.stems[f.id]), 0);

    /* Сколько стеблей ещё можно добавить к этому виду. */
    const capacityFor = (id) => MAX_STEMS - (stemsTotal() - toCount(state.stems[id]));

    /* Ставит количество с учётом границ; возвращает true, если пришлось ограничить. */
    function setQty(id, raw) {
      const wanted = toCount(raw);
      const allowed = Math.min(wanted, capacityFor(id));
      state.stems[id] = allowed;
      return allowed < wanted;
    }

    function renderSummary(r) {
      const rows = [];
      rows.push('<div class="summary__row summary__row--block"><dt>Цветы</dt><dd>' + (r.items.length
        ? '<ul class="summary__list">' + r.items.map((i) => (
            '<li><span>' + esc(i.label) + ' × ' + i.qty + '</span><span>' + formatPrice(i.sum) + '</span></li>'
          )).join('') + '</ul>'
        : 'Не выбрано') + '</dd></div>');
      rows.push('<div class="summary__row"><dt>Всего стеблей</dt><dd>' + r.stems + '</dd></div>');
      rows.push('<div class="summary__row"><dt>Зелень</dt><dd>' + (state.greenery ? formatPrice(r.greeneryCost) : 'Нет') + '</dd></div>');
      rows.push('<div class="summary__row"><dt>Упаковка</dt><dd>' + (r.wrap ? esc(r.wrap.label) : 'Не выбрана') + '</dd></div>');
      rows.push('<div class="summary__row"><dt>Стоимость цветов</dt><dd>' + formatPrice(r.flowersCost) + '</dd></div>');
      rows.push('<div class="summary__row"><dt>Стоимость упаковки</dt><dd>' + formatPrice(r.wrapCost) + '</dd></div>');
      rows.push('<div class="summary__row summary__row--total"><dt>Итоговая цена</dt><dd id="builder-total">' + formatPrice(r.total) + '</dd></div>');
      summary.innerHTML = rows.join('');
    }

    function render(notice) {
      const r = calc(state);

      inputs().forEach((input) => {
        const id = input.getAttribute('data-id');
        if (document.activeElement !== input || input.value !== '') {
          input.value = String(toCount(state.stems[id]));
        }
        const dec = flowersHost.querySelector('[data-id="' + id + '"][data-step="-1"]');
        const inc = flowersHost.querySelector('[data-id="' + id + '"][data-step="1"]');
        dec.setAttribute('aria-disabled', String(toCount(state.stems[id]) <= 0));
        inc.setAttribute('aria-disabled', String(capacityFor(id) <= 0));
      });
      green.checked = state.greenery;
      wrapRadios().forEach((radio) => { radio.checked = radio.value === state.wrap; });

      renderSummary(r);
      if (barTotal) barTotal.textContent = formatPrice(r.total);

      hint.textContent = notice || r.problem || 'Букет собран. Можно переходить к заказу.';
      hint.classList.toggle('is-problem', !r.valid);
      orderButtons.forEach((button) => button.setAttribute('aria-disabled', String(!r.valid)));
      if (resetButton) resetButton.setAttribute('aria-disabled', String(!r.stems && !state.greenery && !state.wrap));
    }

    flowersHost.addEventListener('input', (event) => {
      const input = event.target;
      if (!input.classList.contains('stepper__input')) return;
      /* Только цифры: минус, буквы и знаки отбрасываются. */
      const digits = input.value.replace(/\D/g, '');
      const limited = setQty(input.getAttribute('data-id'), digits);
      input.value = digits === '' ? '' : String(toCount(state.stems[input.getAttribute('data-id')]));
      render(limited ? 'В букете не больше ' + MAX_STEMS + ' стеблей: значение уменьшено.' : '');
    });

    flowersHost.addEventListener('focusout', (event) => {
      if (event.target.classList.contains('stepper__input')) render();
    });

    flowersHost.addEventListener('click', (event) => {
      const button = event.target.closest('.stepper__btn');
      if (!button || button.getAttribute('aria-disabled') === 'true') return;
      const id = button.getAttribute('data-id');
      const step = Number(button.getAttribute('data-step'));
      const limited = setQty(id, toCount(state.stems[id]) + step);
      render(limited ? 'В букете не больше ' + MAX_STEMS + ' стеблей.' : '');
    });

    green.addEventListener('change', () => { state.greenery = green.checked; render(); });
    wrapsHost.addEventListener('change', (event) => {
      if (event.target.name === 'wrap') { state.wrap = event.target.value; render(); }
    });

    resetButton.addEventListener('click', () => {
      state = emptyState();
      render('Выбор сброшен.');
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const r = calc(state);
      if (!r.valid) {
        render();
        const target = r.stems < MIN_STEMS || r.stems > MAX_STEMS ? inputs()[0] : wrapRadios()[0];
        target.focus();
        return;
      }
      location.href = 'contacts.html?' + toQuery(state) + '#order';
    });

    render();
  }

  /* ---------- 5. contacts.html ---------- */
  function initOrderForm() {
    const field = document.getElementById('item-field');
    const note = document.getElementById('chosen-bouquet');
    const sku = document.getElementById('chosen-bouquet-sku');
    const details = document.getElementById('chosen-bouquet-details');
    const link = document.getElementById('chosen-bouquet-link');
    const composition = document.getElementById('composition-field');
    const total = document.getElementById('total-field');
    if (!field || !note || !sku || !details || !link || !composition || !total) return;

    const state = fromQuery(location.search);
    if (!state) return;

    const r = calc(state);
    field.value = SKU;
    composition.value = JSON.stringify(serialize(state));
    total.value = String(r.total);

    sku.textContent = SKU + ' — собранный вами букет';
    details.textContent = r.items.map((i) => i.label + ' × ' + i.qty).join(', ') +
      (state.greenery ? '; зелень' : '') + '; упаковка: ' + r.wrap.label.toLowerCase() +
      '. Итого: ' + formatPrice(r.total) + '.';
    details.hidden = false;
    link.textContent = 'Изменить состав';
    link.href = 'builder.html?' + toQuery(state);
    note.hidden = false;
  }

  window.LepestokBuilder = { calc, serialize, toQuery, fromQuery, MIN_STEMS, MAX_STEMS, SKU };

  const builderForm = document.getElementById('builder-form');
  if (builderForm) initBuilder(builderForm);
  initOrderForm();
})();
