/* ==========================================================
   Лепесток 24 — форма заказа: проверка, данные, отправка

1. Правила проверки полей.
2. Состояния формы и отправка через Apps Script.
3. Форма заказа на contacts.html: букет, доставка, итог.
4. Страница благодарности thanks.html: номер заказа.

   Форма: <form data-form="имя-формы" novalidate>
   Поля с правилами: data-rule="required|phone|email|futuredate|minlength:N"
   Ошибки выводятся в элемент .field__error внутри .field,
   состояние ошибки у поля — aria-invalid="true".
   Правило можно добавлять и убирать у поля на лету.

   ПРИЁМНИК: Google-таблица через Apps Script (код и инструкция —
   docs/google-sheets.md). По умолчанию используется ранее заданный URL
   веб-приложения; его можно переопределить в window.LEPESTOK_CONFIG.endpoint
   до загрузки form.js. Приёмник должен ответить JSON {"ok": true}; только
   после этого посетитель попадает на thanks.html. Без адреса форма проверяет
   данные, ничего не отправляет и сообщает об этом.

   Зависимости формы заказа (подключаются раньше form.js):
   catalog.js (LepestokCatalog), builder.js (LepestokBuilder),
   delivery.js (LepestokDelivery).
   ========================================================== */
(function () {
  'use strict';

  var config = window.LEPESTOK_CONFIG || {};
  var ENDPOINT = config.endpoint || 'https://script.google.com/macros/s/AKfycbzmd5wPc2awkwLHlZGoCPMZHnrrnjqpRgUKv7zjK3QPBnXF5FTrHXo812nWAYuFG2qwaw/exec';
  var RULE_SELECTOR = '[data-rule]';
  var ORDER_NUMBER = /^[A-Za-z0-9][A-Za-z0-9_-]{3,63}$/;
  var CONFIRMED_KEY = 'lepestok_confirmed';

  /* ---------- 1. Правила проверки ---------- */
  var MESSAGES = {
    required: 'Заполните это поле.',
    phone: 'Укажите телефон в формате +7 900 000-00-00.',
    email: 'Укажите адрес электронной почты в формате name@example.ru.',
    minlength: function (n) { return 'Введите не менее ' + n + ' символов.'; },
    consent: 'Для отправки необходимо согласие на обработку персональных данных.',
    futuredate: 'Выберите дату не раньше завтрашнего дня.'
  };

  /* Только цифры номера: +7 900 000-00-00, 8 (900) 000-00-00 и 900 000-00-00
     приводятся к 10 цифрам без кода страны; иначе null. */
  function phoneDigits(value) {
    if (!/^\+?[0-9\s()\-]+$/.test(value) || value.indexOf('+') > 0) return null;
    var digits = value.replace(/\D/g, '');
    if (digits.length === 11 && (digits[0] === '7' || digits[0] === '8') && value.charAt(0) !== '+') {
      return digits.slice(1);
    }
    if (digits.length === 11 && digits[0] === '7') return digits.slice(1);
    /* Десять цифр без кода страны — только мобильный номер (начинается с 9):
       так «8 900 123-45-6» с пропущенной цифрой не принимается за номер. */
    if (digits.length === 10 && value.charAt(0) !== '+' && digits[0] === '9') return digits;
    return null;
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* Завтрашний день в формате ГГГГ-ММ-ДД по местному времени. */
  function tomorrow() {
    var d = new Date();
    d.setDate(d.getDate() + 1);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function showError(field, message) {
    var wrapper = field.closest('.field');
    var errorBox = wrapper ? wrapper.querySelector('.field__error') : null;
    if (errorBox) errorBox.textContent = message;
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  /* Снимает ошибку с поля (например, когда поле скрыто или очищено). */
  function resetField(field) {
    showError(field, '');
  }

  /* reportErrors (необязательно) — true только при попытке отправки формы:
     тогда ошибка поля сообщается событием lepestok:form_error (GA4,
     js/analytics.js). При проверке на лету (уход из поля, ввод) событие
     не отправляется, иначе оно дублировалось бы на каждое нажатие клавиши. */
  function validateField(field, reportErrors) {
    var rules = (field.getAttribute('data-rule') || '').split('|').filter(Boolean);
    var isCheckbox = field.type === 'checkbox';
    var value = isCheckbox ? field.checked : field.value.trim();
    var message = '';
    var errorType = '';

    for (var i = 0; i < rules.length && !message; i++) {
      var parts = rules[i].split(':');
      var name = parts[0];
      var arg = parts[1];

      if (name === 'required') {
        if (isCheckbox ? !value : value === '') {
          message = isCheckbox ? MESSAGES.consent : MESSAGES.required;
          errorType = isCheckbox ? 'consent' : 'required';
        }
      } else if (value !== '' && value !== false) {
        if (name === 'phone' && phoneDigits(value) === null) {
          message = MESSAGES.phone;
          errorType = 'phone';
        } else if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
          message = MESSAGES.email;
          errorType = 'email';
        } else if (name === 'minlength' && value.length < Number(arg)) {
          message = MESSAGES.minlength(arg);
          errorType = 'minlength';
        } else if (name === 'futuredate' && !(/^\d{4}-\d{2}-\d{2}$/.test(value) && value >= tomorrow())) {
          message = MESSAGES.futuredate;
          errorType = 'futuredate';
        }
      }
    }

    if (message && reportErrors) {
      document.dispatchEvent(new CustomEvent('lepestok:form_error', {
        detail: { field_name: field.name || field.id || '', error_type: errorType }
      }));
    }

    showError(field, message);
    return !message;
  }

  /* ---------- 2. Отправка и состояния формы ---------- */
  function newRequestId() {
    if (window.crypto && window.crypto.randomUUID) return 'REQ-' + window.crypto.randomUUID();
    return 'REQ-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }

  function collectPayload(form) {
    var data = {};
    new FormData(form).forEach(function (value, key) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        data[key] = [].concat(data[key], value);
      } else {
        data[key] = value;
      }
    });

    /* Телефоны уходят в одном формате: +7 и 10 цифр. */
    form.querySelectorAll('[data-normalize="phone"]').forEach(function (field) {
      var digits = phoneDigits(field.value.trim());
      data[field.name] = digits ? '+7' + digits : '';
    });

    data.request_id = form.getAttribute('data-request-id') || newRequestId();
    form.setAttribute('data-request-id', data.request_id);
    data.form = form.getAttribute('data-form');
    data.page = location.pathname;

    /* Метки перехода (utm_source и т. д.) — для столбцов таблицы заявок;
       не из полей формы, а из window.LepestokUTM (js/main.js). */
    if (window.LepestokUTM) {
      var utm = window.LepestokUTM.read();
      data.utm_source = utm.utm_source;
      data.utm_medium = utm.utm_medium;
      data.utm_campaign = utm.utm_campaign;
      data.utm_content = utm.utm_content;
    }

    return data;
  }

  /* Единственная точка, которую нужно заменить при подключении другого
     приёмника. Content-Type: text/plain — так и должно быть для Google
     Apps Script: при application/json браузер отправит предварительный
     запрос (CORS preflight), на который веб-приложение Apps Script не
     умеет корректно отвечать, и отправка не пройдёт. Тело запроса при
     этом остаётся обычным JSON-текстом, Apps Script разбирает его сам
     (см. docs/google-sheets.md). */
  function sendPayload(payload) {
    if (!ENDPOINT) {
      return Promise.reject(new Error('endpoint-not-configured'));
    }
    return fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).then(function (response) {
      if (!response.ok) throw new Error('http-' + response.status);
      return response.json();
    }).then(function (answer) {
      if (!answer || answer.ok !== true) throw new Error('not-accepted');
      return answer;
    });
  }

  /* Состояния блока .form__status (data-state):
     invalid — есть ошибки в полях;
     sending — идёт отправка;
     pending — приёмник не подключён, заявка не отправлена;
     error — приёмник не принял заявку. */
  function showStatus(form, state, text) {
    var box = form.querySelector('.form__status');
    if (!box) return;
    box.setAttribute('data-state', state);
    box.textContent = text;
    box.hidden = false;
  }

  function hideStatus(form) {
    var box = form.querySelector('.form__status');
    if (box) { box.hidden = true; box.removeAttribute('data-state'); }
  }

  /* Дополнительные проверки формы (например, выбран ли букет):
     функция возвращает текст проблемы или пустую строку. */
  var extraChecks = {};

  function isChoiceField(field) {
    return field.type === 'checkbox' || field.tagName === 'SELECT' || field.type === 'date';
  }

  function initForm(form) {
    /* Текстовые поля проверяются при уходе из поля,
       флажки, списки и даты — при изменении значения. */
    form.addEventListener('focusout', function (event) {
      var field = event.target;
      if (field.matches(RULE_SELECTOR) && !isChoiceField(field)) validateField(field);
    });

    form.addEventListener('change', function (event) {
      var field = event.target;
      if (field.matches(RULE_SELECTOR) && isChoiceField(field)) validateField(field);
    });

    form.addEventListener('input', function (event) {
      var field = event.target;
      if (field.matches(RULE_SELECTOR) && field.getAttribute('aria-invalid') === 'true') {
        validateField(field);
      }
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var firstInvalid = null;
      form.querySelectorAll(RULE_SELECTOR).forEach(function (field) {
        if (!validateField(field, true) && !firstInvalid) firstInvalid = field;
      });

      var check = extraChecks[form.getAttribute('data-form')];
      var problem = check ? check() : '';

      if (problem) {
        document.dispatchEvent(new CustomEvent('lepestok:form_error', {
          detail: { field_name: 'item_id', error_type: 'required' }
        }));
      }

      if (firstInvalid || problem) {
        showStatus(form, 'invalid', problem || 'Проверьте выделенные поля и попробуйте снова.');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      /* Enhanced Measurement может не увидеть отправку, потому что ниже
         submit перехватывается и отправляется через JavaScript. Сообщаем
         об успешной клиентской проверке без передачи данных полей. */
      document.dispatchEvent(new CustomEvent('lepestok:form_submit', {
        detail: { form_id: form.id || '' }
      }));

      var submitButton = form.querySelector('[type="submit"]');
      if (submitButton) submitButton.disabled = true;
      showStatus(form, 'sending', 'Отправляем заказ…');

      var payload = collectPayload(form);

      sendPayload(payload)
        .then(function (answer) {
          /* Заявка принята приёмником ({"ok": true}) — это и есть лид для GA4.
             Личные данные (имя, телефон, e-mail) в событие не передаются. */
          document.dispatchEvent(new CustomEvent('lepestok:generate_lead', {
            detail: {
              lead_item_id: payload.item_id || '',
              lead_zone: payload.delivery_zone || '',
              value: Number(payload.total_price) || undefined
            }
          }));
          /* Номер заказа: тот, что вернул приёмник (order_id), иначе номер
             заявки request_id, который форма создала сама (ТЗ, раздел 6). */
          var number = answer && typeof answer.order_id === 'string' && ORDER_NUMBER.test(answer.order_id)
            ? answer.order_id : payload.request_id;
          form.removeAttribute('data-request-id');
          try {
            sessionStorage.setItem(CONFIRMED_KEY, number);
            if (window.LepestokOrder) window.LepestokOrder.clear();
          } catch (error) { /* хранилище недоступно */ }
          location.href = 'thanks.html?order=' + encodeURIComponent(number);
        })
        .catch(function (error) {
          if (submitButton) submitButton.disabled = false;
          if (error.message === 'endpoint-not-configured') {
            showStatus(form, 'pending', 'Данные заполнены верно, но отправка заказов в учебном макете не настроена. Заказ не отправлен. Чтобы включить отправку, подключите веб-приложение Apps Script к форме.');
          } else {
            showStatus(form, 'error', 'Не удалось отправить заказ. Попробуйте ещё раз позже или свяжитесь с нами по контактам ниже.');
            document.dispatchEvent(new CustomEvent('lepestok:form_error', {
              detail: { field_name: '', error_type: 'server' }
            }));
          }
        });
    });

    /* При возврате из кэша браузера («Назад») разблокируем кнопку отправки. */
    window.addEventListener('pageshow', function (event) {
      if (!event.persisted) return;
      var submitButton = form.querySelector('[type="submit"]');
      if (submitButton) submitButton.disabled = false;
    });

    /* Любое изменение данных снимает прежнее сообщение о состоянии. */
    form.addEventListener('input', function () { hideStatus(form); });
    form.addEventListener('change', function () { hideStatus(form); });
  }

  /* ---------- 3. Форма заказа (contacts.html) ---------- */
  var SKU_PATTERN = /^B-\d{2}$/;

  /* Выбор посетителя (букет, зона, сумма) хранится в общем хранилище
     window.LepestokOrder (main.js), чтобы не потеряться при переходе между
     страницами. Личные данные не сохраняются. */
  function loadDraft() {
    return window.LepestokOrder ? window.LepestokOrder.load() : {};
  }

  function saveDraft(draft) {
    if (window.LepestokOrder) window.LepestokOrder.save(draft);
  }

  function money(n) {
    return n.toLocaleString('ru-RU').replace(/\s/g, '\u00A0') + '\u00A0₽';
  }

  function initOrderForm(form) {
    var Catalog = window.LepestokCatalog;
    var Builder = window.LepestokBuilder;
    var Delivery = window.LepestokDelivery;
    if (!Catalog || !Builder || !Delivery) return;

    var el = function (id) { return document.getElementById(id); };
    var zoneSelect = el('o-zone');
    var slotSelect = el('o-slot');
    var dateInput = el('o-date');
    var addressField = el('o-address-field');
    var addressInput = el('o-address');

    /* --- Выбор из других страниц: адрес сильнее сохранённого --- */
    var draft = loadDraft();
    var zoneIds = Delivery.ZONES.concat([Delivery.PICKUP]).map(function (z) { return z.id; });

    /* Адрес страницы отражает выбор (букет, состав, зона, сумма), поэтому
       кнопки «Назад» и «Вперёд» возвращают именно тот выбор, который был
       на этой странице. Повторное чтение того же адреса ничего не добавляет:
       в заказе всегда один букет. */
    function applyUrl() {
      var params = new URLSearchParams(location.search);
      var item = params.get('item') || '';

      if (SKU_PATTERN.test(item) && Catalog.find(item)) {
        draft.item = item;
        delete draft.custom;
      } else if (item === Builder.SKU) {
        var built = Builder.fromQuery(location.search);
        if (built) {
          draft.item = Builder.SKU;
          draft.custom = Builder.toQuery(built);
        }
      }

      var zoneParam = params.get('zone') || '';
      if (zoneIds.indexOf(zoneParam) !== -1) draft.zone = zoneParam;
      if (params.get('method') === 'pickup') draft.zone = Delivery.PICKUP.id;

      var sumParam = params.get('sum') || '';
      if (/^\d{1,7}$/.test(sumParam) && Number(sumParam) > 0) draft.sum = Number(sumParam);
    }
    applyUrl();

    /* --- Списки зон и интервалов из данных доставки --- */
    zoneSelect.insertAdjacentHTML('beforeend', Delivery.ZONES.concat([Delivery.PICKUP]).map(function (z) {
      return '<option value="' + z.id + '">' + z.label + ' — ' + (z.price ? money(z.price) : 'бесплатно') + '</option>';
    }).join(''));
    slotSelect.insertAdjacentHTML('beforeend', Delivery.SLOTS.map(function (s) {
      return '<option value="' + s.id + '">' + s.label + '</option>';
    }).join(''));
    dateInput.min = tomorrow();
    function applyZone() {
      zoneSelect.value = draft.zone && zoneIds.indexOf(draft.zone) !== -1 ? draft.zone : '';
    }
    applyZone();

    /* --- Данные о букете --- */
    function currentBouquet() {
      if (draft.item === Builder.SKU && draft.custom) {
        var state = Builder.fromQuery('?' + draft.custom);
        if (!state) return null;
        var r = Builder.calc(state);
        return {
          sku: Builder.SKU,
          name: 'Собранный в конструкторе букет',
          composition: r.items.map(function (i) { return i.label + ' × ' + i.qty; }).join(', ') +
            (state.greenery ? '; зелень' : '') + '; упаковка: ' + r.wrap.label.toLowerCase(),
          compositionData: JSON.stringify(Builder.serialize(state)),
          price: r.total,
          priceNote: ''
        };
      }
      var b = SKU_PATTERN.test(draft.item || '') ? Catalog.find(draft.item) : null;
      if (!b) return null;
      return {
        sku: b.sku,
        name: Catalog.bouquetName(b),
        composition: b.composition && b.composition.length ? [].concat(b.composition).join(', ') : '',
        compositionData: b.composition && b.composition.length ? [].concat(b.composition).join(', ') : '',
        price: typeof b.price === 'number' ? b.price : null,
        priceNote: ''
      };
    }

    var summary = {
      empty: el('order-empty'),
      list: el('order-summary'),
      sku: el('os-sku'),
      name: el('os-name'),
      composition: el('os-composition'),
      bouquet: el('os-bouquet'),
      delivery: el('os-delivery'),
      total: el('os-total'),
      change: el('os-change')
    };

    function setHidden(id, value) {
      var node = el(id);
      if (node) node.value = value === null || value === undefined ? '' : String(value);
    }

    /* Пересчёт сводки и скрытых полей. */
    function render() {
      var bouquet = currentBouquet();
      var zone = zoneSelect.value;

      summary.empty.hidden = Boolean(bouquet);
      summary.list.hidden = !bouquet;
      summary.change.textContent = bouquet ? 'Выбрать другой букет' : 'Выбрать букет в каталоге';

      var price = bouquet && bouquet.price !== null ? bouquet.price : null;
      var priceOwn = price !== null;
      if (price === null && draft.sum) price = draft.sum;

      var deliveryCost = null;
      if (zone === Delivery.PICKUP.id) {
        deliveryCost = 0;
      } else if (zone && price !== null) {
        deliveryCost = Delivery.calcDelivery('delivery', zone, price).delivery;
      }
      var total = price !== null && deliveryCost !== null ? price + deliveryCost : null;

      if (bouquet) {
        summary.sku.textContent = bouquet.sku;
        summary.name.textContent = bouquet.name;
        summary.composition.textContent = bouquet.composition || 'Уточняется';
        summary.bouquet.textContent = price === null ? 'Уточняется'
          : money(price) + (priceOwn ? '' : ' (указана вами в калькуляторе)');
      }
      summary.delivery.textContent = deliveryCost === null
        ? (zone ? 'Уточняется' : 'Выберите зону')
        : (deliveryCost === 0 ? 'Бесплатно' : money(deliveryCost));
      summary.total.textContent = total === null ? 'Уточняется' : money(total);

      setHidden('f-item', bouquet ? bouquet.sku : '');
      setHidden('f-name', bouquet ? bouquet.name : '');
      setHidden('f-composition', bouquet ? bouquet.compositionData : '');
      setHidden('f-bouquet-price', price);
      setHidden('f-delivery-price', deliveryCost);
      setHidden('f-total', total);

      draft.price = priceOwn ? price : null;
      draft.zone = zone || draft.zone;
      saveDraft(draft);
      syncUrl(bouquet, priceOwn);
    }

    /* Приводит адрес страницы к текущему выбору без новой записи в истории,
       сохраняя UTM-метки в адресной строке. */
    function syncUrl(bouquet, priceOwn) {
      var params = new URLSearchParams();
      new URLSearchParams(location.search).forEach(function (value, key) {
        if (key.indexOf('utm_') === 0) params.set(key, value);
      });
      if (bouquet && bouquet.sku === Builder.SKU && draft.custom) {
        new URLSearchParams(draft.custom).forEach(function (value, key) { params.set(key, value); });
      } else if (bouquet) {
        params.set('item', bouquet.sku);
      }
      if (draft.zone) params.set('zone', draft.zone);
      if (draft.sum && !priceOwn) params.set('sum', String(draft.sum));
      var query = params.toString();
      try {
        history.replaceState(history.state, '', location.pathname + (query ? '?' + query : '') + location.hash);
      } catch (error) { /* адрес не меняется, например, у локальных файлов */ }
    }

    /* Адрес нужен только для доставки. */
    function toggleAddress() {
      var pickup = zoneSelect.value === Delivery.PICKUP.id;
      addressField.hidden = pickup;
      if (pickup) {
        addressInput.removeAttribute('data-rule');
        addressInput.value = '';
        resetField(addressInput);
      } else {
        addressInput.setAttribute('data-rule', 'required|minlength:5');
      }
    }

    zoneSelect.addEventListener('change', function () {
      draft.zone = zoneSelect.value;
      toggleAddress();
      render();
    });

    extraChecks.order = function () {
      return currentBouquet() ? '' : 'Выберите букет в каталоге или соберите его в конструкторе: без букета заказ оформить нельзя.';
    };

    toggleAddress();
    render();

    /* Возврат на страницу из кэша браузера («Назад», «Вперёд»): выбор берётся
       из адреса этой записи истории, а не из последнего, что менялось в других
       записях. Введённые в форму поля браузер сохраняет сам. */
    window.addEventListener('pageshow', function (event) {
      if (!event.persisted) return;
      draft = loadDraft();
      applyUrl();
      applyZone();
      toggleAddress();
      render();
    });
  }

  /* ---------- 4. Страница благодарности (thanks.html) ---------- */
  /* Подтверждение показывается, только если номер из адреса совпадает с
     номером, который форма сохранила после ответа приёмника {"ok": true}.
     Открытая напрямую страница или адрес с чужим номером дают нейтральное
     состояние. Если хранилище недоступно, проверить нечем: показывается
     подтверждение по номеру нужного вида. */
  function initThanks(box) {
    var number = new URLSearchParams(location.search).get('order') || '';
    var confirmed = false;

    if (ORDER_NUMBER.test(number)) {
      try {
        confirmed = sessionStorage.getItem(CONFIRMED_KEY) === number;
      } catch (error) {
        confirmed = true;
      }
    }

    var done = document.getElementById('thanks-confirmed');
    var neutral = document.getElementById('thanks-neutral');
    if (!confirmed || !done || !neutral) return;

    document.getElementById('order-number').textContent = number;
    document.getElementById('order-copy').setAttribute('data-copy', number);
    done.hidden = false;
    neutral.hidden = true;
    document.title = 'Заказ принят — Лепесток 24';
  }

  window.LepestokForm = { validateField: validateField, resetField: resetField };

  var thanksBox = document.getElementById('thanks-state');
  if (thanksBox) initThanks(thanksBox);

  document.querySelectorAll('form[data-form]').forEach(function (form) {
    if (form.getAttribute('data-form') === 'order') initOrderForm(form);
    initForm(form);
  });
})();