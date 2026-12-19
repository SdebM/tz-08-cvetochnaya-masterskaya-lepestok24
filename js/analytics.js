/* ==========================================================
   Лепесток 24 — аналитика GA4

   Это единственный файл, где вызывается gtag('event', …).
   Сам тег gtag.js и gtag('config', …) подключены отдельным
   блоком в <head> каждой страницы (ресурс G-Q22F5WBZBR).

   Как устроена отправка событий:
   1. Клики по элементам с data-event. Разметке достаточно иметь
      data-event="имя_события" и нужные data-поля — этот файл
      сам найдёт такие элементы и отправит событие. Так устроены
      cta_click, messenger_click, social_click, map_open, promo_copy.
   2. Клики по ссылкам tel:/mailto: находятся автоматически —
      отдельная разметка для contact_click не нужна.
   3. События, которым нужны вычисленные значения (состав букета,
      стоимость доставки, список товаров и т. п.), соответствующие
      страницы (catalog.js, builder.js, delivery.js, form.js)
      сообщают через document.dispatchEvent(new CustomEvent('lepestok:…')).
      Этот файл их слушает и переводит в вызовы gtag. Так устроены
      catalog_filter, view_item, select_item, bouquet_build,
      delivery_calc, form_error, generate_lead, gallery_view.
   4. page_view, scroll (90%), click (по внешним ссылкам), file_download
      и form_start отправляются автоматически расширенной статистикой GA4
      (Enhanced measurement). form_submit для формы заказа отправляется
      через событие lepestok:form_submit из js/form.js.

   Правила именования (ТЗ): имена событий и параметров — латиница,
   snake_case, не длиннее 40 символов; значения параметров — не длиннее
   100 символов. Персональные данные посетителя (имя, телефон, e-mail)
   в события не передаются и не передавались раньше — ни в параметрах,
   ни в адресе страницы.

   Подробное описание каждого события: docs/events.md.
   ========================================================== */
(function () {
  'use strict';

  function gtagReady() {
    return typeof window.gtag === 'function';
  }

  function clampName(name) {
    return String(name).slice(0, 40);
  }

  function clampParamValue(value) {
    if (Array.isArray(value)) return value;
    return String(value).slice(0, 100);
  }

  /* Отправляет событие в GA4, отбрасывая пустые параметры и соблюдая
     ограничения длины имён и значений. */
  function send(name, params) {
    if (!gtagReady()) return;
    var clean = {};
    Object.keys(params || {}).forEach(function (key) {
      var value = params[key];
      if (value === undefined || value === null || value === '') return;
      clean[clampName(key)] = typeof value === 'number' ? value : clampParamValue(value);
    });
    window.gtag('event', clampName(name), clean);
  }

  /* ---------- 1–2. Клики: по data-event и по ссылкам tel:/mailto: ---------- */
  document.addEventListener('click', function (event) {
    var el = event.target.closest('[data-event]');

    if (!el) {
      var link = event.target.closest('a[href^="tel:"], a[href^="mailto:"]');
      if (link) {
        send('contact_click', { contact_type: link.href.indexOf('tel:') === 0 ? 'phone' : 'email' });
      }
      return;
    }

    var name = el.getAttribute('data-event');

    switch (name) {
      case 'cta_click':
        send('cta_click', {
          button_name: el.getAttribute('data-button-name') || '',
          page_section: el.getAttribute('data-page-section') || ''
        });
        break;
      case 'messenger_click':
        send('messenger_click', { messenger: el.getAttribute('data-messenger') || '' });
        break;
      case 'social_click':
        send('social_click', {
          network: el.getAttribute('data-network') || '',
          page_section: el.getAttribute('data-page-section') || ''
        });
        break;
      case 'map_open':
        send('map_open', { map_service: el.getAttribute('data-map-service') || '' });
        break;
      case 'promo_copy':
        send('promo_copy', { promo_code: el.getAttribute('data-copy') || '' });
        break;
      default:
        break;
    }
  });

  /* ---------- 3. Пользовательские события со страниц ---------- */

  document.addEventListener('lepestok:catalog_filter', function (event) {
    var d = event.detail || {};
    send('catalog_filter', { filter_type: d.filter_type, filter_value: d.filter_value });
  });

  document.addEventListener('lepestok:view_item', function (event) {
    var d = event.detail || {};
    send('view_item', { currency: 'RUB', value: d.value, items: d.items });
  });

  document.addEventListener('lepestok:select_item', function (event) {
    var d = event.detail || {};
    send('select_item', { currency: 'RUB', value: d.value, items: d.items });
  });

  document.addEventListener('lepestok:bouquet_build', function (event) {
    var d = event.detail || {};
    send('bouquet_build', {
      stems_count: d.stems_count,
      wrap_type: d.wrap_type || '',
      total_price: d.total_price
    });
  });

  document.addEventListener('lepestok:delivery_calc', function (event) {
    var d = event.detail || {};
    send('delivery_calc', { delivery_zone: d.delivery_zone || '', delivery_price: d.delivery_price });
  });

  document.addEventListener('lepestok:form_error', function (event) {
    var d = event.detail || {};
    send('form_error', { field_name: d.field_name || '', error_type: d.error_type || '' });
  });

  document.addEventListener('lepestok:form_submit', function (event) {
    var d = event.detail || {};
    send('form_submit', { form_id: d.form_id || '' });
  });

  document.addEventListener('lepestok:generate_lead', function (event) {
    var d = event.detail || {};
    send('generate_lead', {
      lead_item_id: d.lead_item_id || '',
      lead_zone: d.lead_zone || '',
      value: d.value,
      currency: 'RUB'
    });
  });

  document.addEventListener('lepestok:gallery_view', function (event) {
    var d = event.detail || {};
    send('gallery_view', { item_id: d.item_id || '' });
  });
})();
