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
      выбранного ранее, подставляется в калькулятор. Выбор хранится в
      общем хранилище window.LepestokOrder (main.js).
      Если у выбранного букета есть собственная цена (собран в конструкторе
      или указана в каталоге), калькулятор берёт её и не даёт изменить,
      чтобы сумма в калькуляторе и в форме заказа не расходилась.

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

  const formatPrice = (n) => n.toLocaleString('ru-RU').replace(/\s/g, '\u00A0') + '\u00A0₽';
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
  const calcLock = document.getElementById('calc-lock');
  const Order = window.LepestokOrder;
  let lockedSum = 0;
  /* Аналитика (GA4): событие delivery_calc не отправляется на каждое
     нажатие клавиши, а только когда расчёт перестал меняться. */
  let calcTimer = null;

  const zoneOptions = (withPrice) => ZONES.map((z) => (
    '<option value="' + z.id + '">' + z.label + (withPrice ? ' — ' + formatPrice(z.price) : '') + '</option>'
  )).join('');

  function renderCalc(track = true) {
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
      const currentParams = new URLSearchParams(location.search);
      let hasVisibleUTM = false;
      currentParams.forEach((value, key) => {
        if (key.startsWith('utm_')) {
          params.set(key, value);
          hasVisibleUTM = true;
        }
      });
      if (!hasVisibleUTM && window.LepestokUTM) {
        const savedUTM = window.LepestokUTM.read();
        ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach((key) => {
          if (savedUTM[key]) params.set(key, savedUTM[key]);
        });
      }
      params.set('zone', isPickup ? PICKUP.id : calcZone.value);
      if (r.bouquet && !lockedSum) params.set('sum', String(r.bouquet));
      if (!isPickup && !calcZone.value) params.delete('zone');
      const query = params.toString();
      orderLink.href = 'contacts.html' + (query ? '?' + query : '') + '#order';
    }

    clearTimeout(calcTimer);
    const zoneValue = isPickup ? PICKUP.id : calcZone.value;
    if (track && r.delivery !== null && zoneValue) {
      calcTimer = setTimeout(() => {
        document.dispatchEvent(new CustomEvent('lepestok:delivery_calc', {
          detail: { delivery_zone: zoneValue, delivery_price: r.delivery }
        }));
      }, 600);
    }
  }

  if (calcMethod && calcZone && calcSum) {
    calcZone.insertAdjacentHTML('beforeend', zoneOptions(true));

    /* Выбор зоны и суммы запоминается: калькулятор и форма заказа читают одно и то же. */
    const remember = () => {
      if (!Order) return;
      const patch = { zone: calcMethod.value === 'pickup' ? PICKUP.id : (calcZone.value || null) };
      if (!lockedSum) patch.sum = toSum(calcSum.value) || null;
      Order.update(patch);
    };

    calcSum.addEventListener('input', () => {
      /* Только цифры: минус, буквы и знаки отбрасываются. */
      const raw = calcSum.value;
      const digits = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
      calcSum.value = digits;
      calcSumError.textContent = raw !== digits && raw !== ''
        ? 'Укажите сумму целым числом, без знаков.' : '';
      renderCalc();
      remember();
    });
    calcMethod.addEventListener('change', () => { renderCalc(); remember(); });
    calcZone.addEventListener('change', () => { renderCalc(); remember(); });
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

  /* Выбор, сделанный ранее (каталог, конструктор, форма заказа), подставляется
     в калькулятор. Вызывается и при возврате по истории из кэша браузера. */
  function restore() {
    if (!calcSum || !calcMethod || !calcZone) return;
    const draft = Order ? Order.load() : {};

    lockedSum = toSum(draft.price);
    const known = lockedSum || toSum(draft.sum);
    if (lockedSum || calcSum.value === '' || toSum(calcSum.value) !== known) {
      calcSum.value = known ? String(known) : '';
    }
    calcSum.readOnly = Boolean(lockedSum);
    if (calcLock) calcLock.hidden = !lockedSum;

    if (draft.zone === 'pickup') {
      calcMethod.value = 'pickup';
    } else {
      calcMethod.value = 'delivery';
      calcZone.value = ZONES.some((z) => z.id === draft.zone) ? draft.zone : '';
    }
    renderCalc();
  }

  restore();
  window.addEventListener('pageshow', (event) => { if (event.persisted) restore(); });

  window.LepestokDelivery = { calcDelivery, ZONES, PICKUP, SLOTS, FREE_FROM };
})();
