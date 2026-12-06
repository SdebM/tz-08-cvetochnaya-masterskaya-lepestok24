/* ==========================================================
   Лепесток 24 — доставка

   1. Данные: зоны и стоимость, порог бесплатной доставки,
      временные интервалы (ТЗ, раздел 2).
   2. Расчёт: calcDelivery() — единственное место, где считается
      стоимость доставки.
   3. Калькулятор, таблица зон и список интервалов выводятся из
      этих данных; цены в разметке не дублируются.
   4. Заявка на получение заказа: выбор способа, зоны и интервала
      синхронизирован с калькулятором.

   Подключается после form.js: правила и сброс ошибок
   обслуживает общий модуль LepestokForm.
   ========================================================== */
(function () {
  'use strict';

  /* ---------- 1. Данные ---------- */
  const FREE_FROM = 6000;

  const ZONES = [
    { id: 'center', label: 'Центр', price: 300 },
    { id: 'north', label: 'Северный район', price: 450 },
    { id: 'south', label: 'Южный район', price: 450 },
    { id: 'suburb', label: 'Пригород', price: 700 }
  ];

  /* Интервалы по два часа с 09:00 до 21:00. */
  const SLOT_START = 9;
  const SLOT_END = 21;
  const SLOT_LENGTH = 2;

  const pad = (n) => String(n).padStart(2, '0');
  const SLOTS = [];
  for (let from = SLOT_START; from + SLOT_LENGTH <= SLOT_END; from += SLOT_LENGTH) {
    SLOTS.push({
      id: pad(from) + '-' + pad(from + SLOT_LENGTH),
      label: pad(from) + ':00 – ' + pad(from + SLOT_LENGTH) + ':00'
    });
  }

  const formatPrice = (n) => n.toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₽';
  const toSum = (value) => {
    const n = Math.floor(Number(String(value).replace(/\D/g, '')));
    return Number.isFinite(n) && n > 0 ? n : 0;
  };

  /* ---------- 2. Расчёт ---------- */
  /* method: 'delivery' | 'pickup'; zone: id зоны или ''; sum: стоимость букета.
     Возвращает стоимость доставки (null, если её пока нельзя определить),
     причину бесплатной доставки и подсказку. */
  function calcDelivery(method, zone, sum) {
    const bouquet = toSum(sum);
    const zoneData = ZONES.find((z) => z.id === zone) || null;
    const result = { bouquet, delivery: null, total: null, free: false, reason: '', hint: '' };

    if (bouquet === 0) {
      result.hint = 'Укажите стоимость букета.';
      return result;
    }

    if (method === 'pickup') {
      result.delivery = 0;
      result.free = true;
      result.reason = 'Самовывоз бесплатный.';
    } else if (bouquet >= FREE_FROM) {
      result.delivery = 0;
      result.free = true;
      result.reason = 'Доставка бесплатная: стоимость букета от ' + formatPrice(FREE_FROM) + '.';
    } else if (zoneData) {
      result.delivery = zoneData.price;
      result.hint = 'До бесплатной доставки не хватает ' + formatPrice(FREE_FROM - bouquet) + '.';
    } else {
      result.hint = 'Выберите зону доставки.';
      return result;
    }

    result.total = bouquet + result.delivery;
    return result;
  }

  /* ---------- 3. Калькулятор ---------- */
  const calcMethod = document.getElementById('calc-method');
  const calcZone = document.getElementById('calc-zone');
  const calcZoneField = document.getElementById('calc-zone-field');
  const calcSum = document.getElementById('calc-sum');
  const calcSumError = document.getElementById('calc-sum-error');
  const outBouquet = document.getElementById('calc-out-bouquet');
  const outDelivery = document.getElementById('calc-out-delivery');
  const outTotal = document.getElementById('calc-out-total');
  const outHint = document.getElementById('calc-hint');

  const zoneOptions = (withPrice) => ZONES.map((z) => (
    '<option value="' + z.id + '">' + z.label + (withPrice ? ' — ' + formatPrice(z.price) : '') + '</option>'
  )).join('');

  function renderCalc() {
    if (!calcMethod || !calcZone || !calcSum || !outTotal) return;

    const isPickup = calcMethod.value === 'pickup';
    if (calcZoneField) calcZoneField.hidden = isPickup;

    const r = calcDelivery(calcMethod.value, calcZone.value, calcSum.value);

    outBouquet.textContent = r.bouquet ? formatPrice(r.bouquet) : '—';
    outDelivery.textContent = r.delivery === null ? '—' : (r.delivery === 0 ? 'Бесплатно' : formatPrice(r.delivery));
    outTotal.textContent = r.total === null ? '—' : formatPrice(r.total);
    outHint.textContent = r.reason || r.hint;
  }

  if (calcMethod && calcZone && calcSum) {
    calcZone.insertAdjacentHTML('beforeend', zoneOptions(true));

    calcSum.addEventListener('input', () => {
      /* Только цифры: минус, буквы и знаки отбрасываются. */
      const raw = calcSum.value;
      const digits = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
      calcSum.value = digits;
      calcSumError.textContent = raw !== digits && raw !== ''
        ? 'Укажите сумму целым числом, без знаков.' : '';
      renderCalc();
    });
    calcMethod.addEventListener('change', renderCalc);
    calcZone.addEventListener('change', renderCalc);
  }

  /* Таблица зон и список интервалов */
  const zonesHost = document.getElementById('zones-list');
  if (zonesHost) {
    zonesHost.innerHTML = ZONES.map((z) => (
      '<li><span>' + z.label + '</span><strong>' + formatPrice(z.price) + '</strong></li>'
    )).join('') + '<li><span>Самовывоз</span><strong>Бесплатно</strong></li>';
  }

  const freeHost = document.getElementById('free-from');
  if (freeHost) freeHost.textContent = formatPrice(FREE_FROM);

  const slotsHost = document.getElementById('slots-list');
  if (slotsHost) {
    slotsHost.innerHTML = SLOTS.map((s) => '<li>' + s.label + '</li>').join('');
  }

  /* ---------- 4. Заявка на получение заказа ---------- */
  const dateInput = document.getElementById('delivery-date');
  const methodSelect = document.getElementById('delivery-method');
  const deliveryOnly = document.getElementById('delivery-only');
  const addressInput = document.getElementById('delivery-address');
  const zoneSelect = document.getElementById('delivery-zone');
  const slotSelect = document.getElementById('delivery-slot');

  /* Дата получения — не раньше завтрашнего дня (ТЗ, раздел 3.3). */
  if (dateInput) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    dateInput.min = tomorrow.getFullYear() + '-' + pad(tomorrow.getMonth() + 1) + '-' + pad(tomorrow.getDate());
  }

  if (zoneSelect) zoneSelect.insertAdjacentHTML('beforeend', zoneOptions(false));
  if (slotSelect) {
    slotSelect.insertAdjacentHTML('beforeend', SLOTS.map((s) => (
      '<option value="' + s.id + '">' + s.label + '</option>'
    )).join(''));
  }

  const RULES = [
    [addressInput, 'required|minlength:5'],
    [zoneSelect, 'required'],
    [slotSelect, 'required']
  ];

  function toggleDeliveryFields() {
    const isDelivery = methodSelect.value === 'delivery';
    deliveryOnly.hidden = !isDelivery;

    RULES.forEach(([field, rule]) => {
      if (!field) return;
      if (isDelivery) {
        field.setAttribute('data-rule', rule);
      } else {
        field.removeAttribute('data-rule');
        field.value = '';
        window.LepestokForm.resetField(field);
      }
    });
  }

  if (methodSelect && deliveryOnly) {
    methodSelect.addEventListener('change', toggleDeliveryFields);
    toggleDeliveryFields();
  }

  /* Способ и зона в калькуляторе и в заявке совпадают: выбор в одном
     месте повторяется в другом (пустое значение заявки калькулятор не меняет). */
  function link(a, b) {
    if (!a || !b) return;
    a.addEventListener('change', () => {
      if (a.value === '' || a.value === b.value) return;
      b.value = a.value;
      b.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }
  link(calcMethod, methodSelect);
  link(methodSelect, calcMethod);
  link(calcZone, zoneSelect);
  link(zoneSelect, calcZone);

  renderCalc();

  window.LepestokDelivery = { calcDelivery, ZONES, SLOTS, FREE_FROM };
})();
