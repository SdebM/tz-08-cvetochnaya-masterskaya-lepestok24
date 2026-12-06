/* ==========================================================
   Лепесток 24 — доставка

   1. Данные: зоны и стоимость, порог бесплатной доставки,
      временные интервалы (ТЗ, раздел 2).
   2. Расчёт: calcDelivery() — единственное место, где считается
      стоимость доставки.
   3. Калькулятор, таблица зон и список интервалов выводятся из
      этих данных; цены в разметке не дублируются.
   4. Переход к оформлению: ссылка «Оформить заказ» передаёт способ,
      зону и сумму в форму заказа (contacts.html), а сумма букета,
      выбранного ранее, подставляется в калькулятор.

   Данные зон и интервалов использует и форма заказа (form.js).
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

  /* Самовывоз в форме заказа выбирается тем же списком, что и зона. */
  const PICKUP = { id: 'pickup', label: 'Самовывоз', price: 0 };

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
  const orderLink = document.getElementById('calc-order');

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

    if (orderLink) {
      const params = new URLSearchParams();
      params.set('zone', isPickup ? PICKUP.id : calcZone.value);
      if (r.bouquet) params.set('sum', String(r.bouquet));
      if (isPickup || calcZone.value) {
        orderLink.href = 'contacts.html?' + params.toString() + '#order';
      } else {
        params.delete('zone');
        orderLink.href = 'contacts.html' + (r.bouquet ? '?' + params.toString() : '') + '#order';
      }
    }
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

  /* Букет, выбранный ранее (каталог, конструктор), подставляет свою цену. */
  document.addEventListener('DOMContentLoaded', () => {
    if (!calcSum || calcSum.value !== '') return;
    try {
      const draft = JSON.parse(sessionStorage.getItem('lepestok_order') || '{}');
      const known = toSum(draft.price || draft.sum || 0);
      if (known) calcSum.value = String(known);
      if (draft.zone === 'pickup') calcMethod.value = 'pickup';
      else if (ZONES.some((z) => z.id === draft.zone)) calcZone.value = draft.zone;
    } catch (error) { /* хранилище недоступно: калькулятор работает без подстановки */ }
    renderCalc();
  });

  renderCalc();

  window.LepestokDelivery = { calcDelivery, ZONES, PICKUP, SLOTS, FREE_FROM };
})();
