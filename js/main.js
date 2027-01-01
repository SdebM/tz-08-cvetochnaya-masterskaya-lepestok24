/* ==========================================================
   Лепесток 24 — общие компоненты: шапка, меню, подвал
   Единый источник разметки: страницы содержат только
   контейнеры #site-header и #site-footer, а активный пункт
   определяется по атрибуту data-page у <body>.

   Здесь же — единое хранилище выбора посетителя (window.LepestokOrder):
   букет, зона доставки, сумма и состав собранного букета. Им пользуются
   каталог, конструктор, доставка и форма заказа, поэтому выбор не теряется
   при переходах. Личные данные в хранилище не попадают.
   ========================================================== */
(function () {
  'use strict';

  /* Источник перехода читается из UTM-параметров или document.referrer.
     Если браузер не передал реферер, используется direct / none. Значения
     сохраняются на внутренних страницах до отправки заявки. */
  var UTM_KEY = 'lepestok_utm';
  var UTM_FIELDS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];

  function getStoredUTM() {
    var stored = {};
    try { stored = JSON.parse(localStorage.getItem(UTM_KEY) || '{}'); } catch (error) { /* недоступно */ }
    try {
      var session = JSON.parse(sessionStorage.getItem(UTM_KEY) || '{}');
      UTM_FIELDS.forEach(function (key) { if (!stored[key] && session[key]) stored[key] = session[key]; });
    } catch (error) { /* недоступно */ }
    return stored;
  }

  function saveUTM(value) {
    try { localStorage.setItem(UTM_KEY, JSON.stringify(value)); } catch (error) { /* недоступно */ }
    try { sessionStorage.setItem(UTM_KEY, JSON.stringify(value)); } catch (error) { /* недоступно */ }
  }

  function hasSessionAttribution() {
    try {
      var session = JSON.parse(sessionStorage.getItem(UTM_KEY) || '{}');
      return UTM_FIELDS.some(function (key) { return !!session[key]; });
    } catch (error) { return false; }
  }

  function inferAttribution(params) {
    if (params.has('gclid') || params.has('gbraid') || params.has('wbraid')) {
      return { utm_source: 'google', utm_medium: 'cpc' };
    }
    if (params.has('msclkid')) return { utm_source: 'bing', utm_medium: 'cpc' };
    if (!document.referrer) return { utm_source: 'direct', utm_medium: 'none' };

    var referrer = new URL(document.referrer);
    if (referrer.origin === location.origin) return null;

    var host = referrer.hostname.toLowerCase().replace(/^www\./, '');
    if (/^google\.(?:[a-z]{2,3})(?:\.[a-z]{2})?$/.test(host)) {
      return { utm_source: 'google', utm_medium: 'organic' };
    }
    if (/^bing\.com$/.test(host)) return { utm_source: 'bing', utm_medium: 'organic' };
    if (/^(?:yandex\.[a-z.]+|ya\.ru)$/.test(host)) return { utm_source: 'yandex', utm_medium: 'organic' };
    if (/^duckduckgo\.com$/.test(host)) return { utm_source: 'duckduckgo', utm_medium: 'organic' };

    return { utm_source: host.slice(0, 100), utm_medium: 'referral' };
  }

  function captureUTM() {
    try {
      var params = new URLSearchParams(location.search);
      var found = getStoredUTM();
      var hasExplicitUTM = false;
      params.forEach(function (value, key) {
        if (/^utm_/i.test(key)) hasExplicitUTM = true;
      });
      if (hasExplicitUTM) found = {};
      UTM_FIELDS.forEach(function (key) {
        var value = params.get(key);
        if (value) found[key] = value.slice(0, 100);
      });
      if (!hasExplicitUTM) {
        var inferred = inferAttribution(params);
        if (inferred && (document.referrer || !hasSessionAttribution())) {
          found = inferred;
          /* Показываем метки внешнего перехода в адресе. Это особенно
             полезно для коротких ссылок, которые сами не добавляют UTM. */
          if (document.referrer) {
            UTM_FIELDS.forEach(function (key) {
              if (inferred[key]) params.set(key, inferred[key]);
            });
            var visibleQuery = params.toString();
            try {
              history.replaceState(history.state, '', location.pathname +
                (visibleQuery ? '?' + visibleQuery : '') + location.hash);
            } catch (error) { /* адрес может быть недоступен для изменения */ }
          }
        }
      }
      if (hasExplicitUTM || found.utm_source || found.utm_medium || found.utm_campaign || found.utm_content) saveUTM(found);
    } catch (error) { /* хранилище недоступно */ }
  }

  function readUTM() {
    var result = {};
    UTM_FIELDS.forEach(function (key) { result[key] = ''; });
    try {
      var stored = getStoredUTM();
      UTM_FIELDS.forEach(function (key) { if (stored[key]) result[key] = stored[key]; });
    } catch (error) { /* хранилище недоступно или испорчено */ }
    return result;
  }

  captureUTM();
  window.LepestokUTM = { read: readUTM };

  var NAV_ITEMS = [
    { href: 'index.html', label: 'Главная', page: 'home' },
    { href: 'catalog.html', label: 'Каталог', page: 'catalog' },
    { href: 'builder.html', label: 'Собрать букет', page: 'builder' },
    { href: 'delivery.html', label: 'Доставка', page: 'delivery' },
    { href: 'care.html', label: 'Уход за цветами', page: 'care' },
    { href: 'contacts.html', label: 'Контакты', page: 'contacts' }
  ];

  var INFO_ITEMS = [
    { href: 'privacy.html', label: 'Политика конфиденциальности', page: 'privacy' }
  ];

  /* Контакты мастерской — единственное место, где они задаются.
     Пустые значения не выводятся; блок «Контакты» в подвале
     появится, как только будет заполнено хотя бы одно поле.
     Контакты учебные; ссылки на мессенджеры не ведут в реальные аккаунты. */
  var CONTACTS = {
    phone: '+7 (900) 824-24-24',
    email: 'order@lepestok24.example',
    address: '614102, г. Новоозёрск, ул. Цветочная, д. 24',
    telegram: 'demo_manager',
    whatsapp: 'demo',
    hours: ''
  };


  /* ---------- Выбор посетителя (sessionStorage) ---------- */
  var ORDER_KEY = 'lepestok_order';

  function loadOrder() {
    try {
      var data = JSON.parse(sessionStorage.getItem(ORDER_KEY) || '{}');
      return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
    } catch (error) {
      return {};
    }
  }

  function saveOrder(data) {
    try { sessionStorage.setItem(ORDER_KEY, JSON.stringify(data)); } catch (error) { /* хранилище недоступно */ }
  }

  /* Меняет только указанные ключи; null и undefined удаляют ключ. */
  function updateOrder(patch) {
    var data = loadOrder();
    Object.keys(patch).forEach(function (key) {
      if (patch[key] === null || patch[key] === undefined) delete data[key];
      else data[key] = patch[key];
    });
    saveOrder(data);
    return data;
  }

  function clearOrder() {
    try { sessionStorage.removeItem(ORDER_KEY); } catch (error) { /* хранилище недоступно */ }
  }

  window.LepestokOrder = { load: loadOrder, save: saveOrder, update: updateOrder, clear: clearOrder, KEY: ORDER_KEY };

  /* Ссылка «вернуться» ([data-back]) возвращает на предыдущую страницу
     сайта, если посетитель пришёл с неё: так сохраняются введённые в форму
     данные. Если страница открыта напрямую, работает обычная ссылка. */
  function initBackLinks() {
    document.querySelectorAll('[data-back]').forEach(function (link) {
      link.addEventListener('click', function (event) {
        var from = '';
        try { from = new URL(document.referrer).pathname; } catch (error) { return; }
        var sameSite = document.referrer.indexOf(location.origin) === 0;
        var target = new URL(link.href, location.href).pathname;
        if (sameSite && from === target && history.length > 1) {
          event.preventDefault();
          history.back();
        }
      });
    });
  }

  var DESKTOP_QUERY = '(min-width: 1024px)';
  var currentPage = document.body.getAttribute('data-page') || '';

  /* Список ссылок с отметкой текущей страницы (шапка и подвал). */
  function renderLinks(items, linkClass) {
    return items.map(function (item) {
      var current = item.page === currentPage ? ' aria-current="page"' : '';
      var cls = linkClass ? ' class="' + linkClass + '"' : '';
      return '<li><a' + cls + ' href="' + item.href + '"' + current + '>' + item.label + '</a></li>';
    }).join('');
  }

  /* Блок контактов для подвала; пустая строка, если данных нет. */
  function renderContacts() {
    var rows = [];

    if (CONTACTS.phone) {
      rows.push('<li><a href="tel:' + CONTACTS.phone.replace(/[^\d+]/g, '') + '">' + CONTACTS.phone + '</a></li>');
    }
    if (CONTACTS.email) {
      rows.push('<li><a href="mailto:' + CONTACTS.email + '">' + CONTACTS.email + '</a></li>');
    }
    if (CONTACTS.address) {
      rows.push('<li class="footer-nav__text">' + CONTACTS.address + '</li>');
    }
    if (CONTACTS.hours) {
      rows.push('<li class="footer-nav__text">' + CONTACTS.hours + '</li>');
    }

    if (!rows.length) return '';

    return '<div>' +
      '<h2 class="site-footer__heading">Контакты</h2>' +
      '<ul class="footer-nav">' + rows.join('') + '</ul>' +
    '</div>';
  }

  function renderHeader() {
    var host = document.getElementById('site-header');
    if (!host) return;

    host.innerHTML =
      '<a class="skip-link" href="#main">Перейти к содержимому</a>' +
      '<header class="site-header">' +
        '<div class="container site-header__inner">' +
          '<a class="logo" href="index.html" aria-label="Лепесток 24 — на главную">Лепесток <span>24</span></a>' +
          '<nav aria-label="Основное меню">' +
            '<button class="nav__toggle" type="button" aria-expanded="false" aria-controls="nav-list">' +
              '<span class="nav__toggle-icon" aria-hidden="true"></span>Меню' +
            '</button>' +
            '<ul class="nav__list" id="nav-list">' + renderLinks(NAV_ITEMS, 'nav__link') + '</ul>' +
          '</nav>' +
        '</div>' +
      '</header>';

    var toggle = host.querySelector('.nav__toggle');
    var list = host.querySelector('.nav__list');

    function setOpen(open) {
      list.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    }

    toggle.addEventListener('click', function () {
      setOpen(!list.classList.contains('is-open'));
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && list.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    window.matchMedia(DESKTOP_QUERY).addEventListener('change', function (event) {
      if (event.matches) setOpen(false);
    });
  }

  function renderFooter() {
    var host = document.getElementById('site-footer');
    if (!host) return;

    var contacts = renderContacts();

    host.innerHTML =
      '<footer class="site-footer on-dark">' +
        '<div class="container">' +
          '<div class="site-footer__grid' + (contacts ? ' site-footer__grid--contacts' : '') + '">' +
            '<div>' +
              '<p class="site-footer__title">Лепесток <span>24</span></p>' +
              '<p>Цветочная мастерская. Букеты и композиции для ваших событий.</p>' +
            '</div>' +
            '<nav aria-labelledby="footer-nav-title">' +
              '<h2 class="site-footer__heading" id="footer-nav-title">Разделы</h2>' +
              '<ul class="footer-nav">' + renderLinks(NAV_ITEMS) + '</ul>' +
            '</nav>' +
            '<nav aria-labelledby="footer-info-title">' +
              '<h2 class="site-footer__heading" id="footer-info-title">Информация</h2>' +
              '<ul class="footer-nav">' + renderLinks(INFO_ITEMS) + '</ul>' +
            '</nav>' +
            contacts +
          '</div>' +
          '<div class="footer-social" role="group" aria-labelledby="footer-social-title">' +
            '<h2 class="site-footer__heading" id="footer-social-title">Подписывайтесь на нас</h2>' +
            '<ul class="footer-social__list" id="footer-social"></ul>' +
          '</div>' +
          '<p class="site-footer__copy">Учебный проект: ассортимент, цены, реквизиты и ссылки демонстрационные.</p>' +
          '<p class="site-footer__copy">© ' + new Date().getFullYear() + ' Лепесток 24.</p>' +
        '</div>' +
      '</footer>';
  }

  /* Увеличенное фото: общий диалог <dialog id="lightbox"> создаётся один раз
     и используется и каталогом, и конструктором, чтобы не дублировать
     разметку и код. window.LepestokLightbox.open(src, alt, caption, trigger, itemId)
     открывает фото; trigger — элемент, на который вернётся фокус при закрытии;
     itemId — необязательный артикул или id цветка: если передан, открытие
     сообщается событием lepestok:gallery_view для js/analytics.js (GA4).
     Если <dialog> не поддерживается браузером, фото открывается в новой вкладке. */
  var lightboxNode = null;
  var lightboxTrigger = null;

  function ensureLightbox() {
    if (lightboxNode) return lightboxNode;
    var host = document.createElement('div');
    host.innerHTML =
      '<dialog class="lightbox on-dark" id="lightbox" aria-label="Увеличенное фото">' +
        '<div class="lightbox__inner">' +
          '<button class="btn btn--light lightbox__close" type="button" data-close autofocus>Закрыть</button>' +
          '<img class="lightbox__img" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" alt="">' +
          '<p class="lightbox__caption"></p>' +
        '</div>' +
      '</dialog>';
    lightboxNode = host.firstElementChild;
    document.body.appendChild(lightboxNode);

    lightboxNode.addEventListener('close', function () {
      document.documentElement.classList.remove('is-locked');
      if (lightboxTrigger) lightboxTrigger.focus();
      lightboxTrigger = null;
    });
    lightboxNode.addEventListener('click', function (event) {
      if (event.target === lightboxNode) lightboxNode.close();
    });
    lightboxNode.querySelector('[data-close]').addEventListener('click', function () {
      lightboxNode.close();
    });
    return lightboxNode;
  }

  function openLightbox(src, alt, caption, trigger, itemId) {
    if (!src) return;
    var dialog = ensureLightbox();
    if (typeof dialog.showModal !== 'function') {
      window.open(src, '_blank', 'noopener');
      return;
    }
    lightboxTrigger = trigger || null;
    var image = dialog.querySelector('.lightbox__img');
    image.src = src;
    image.alt = alt || '';
    dialog.querySelector('.lightbox__caption').textContent = caption || '';
    document.documentElement.classList.add('is-locked');
    dialog.showModal();
    if (itemId) {
      document.dispatchEvent(new CustomEvent('lepestok:gallery_view', { detail: { item_id: itemId } }));
    }
  }

  window.LepestokLightbox = { open: openLightbox };

  /* Карточка контактов на странице оформления заказа: <div id="contacts-card">.
     Данные берутся из CONTACTS, поэтому в разметке они не дублируются. */
  var NEW_TAB = '<span class="visually-hidden"> (откроется в новой вкладке)</span>';

  function renderContactCard() {
    var host = document.getElementById('contacts-card');
    if (!host) return;

    var rows = [];
    if (CONTACTS.phone) {
      rows.push('<div><dt>Телефон</dt><dd><a href="tel:' + CONTACTS.phone.replace(/[^\d+]/g, '') + '">' + CONTACTS.phone + '</a></dd></div>');
    }
    if (CONTACTS.email) {
      rows.push('<div><dt>Электронная почта</dt><dd><a href="mailto:' + CONTACTS.email + '">' + CONTACTS.email + '</a></dd></div>');
    }
    if (CONTACTS.address) {
      var map = 'https://yandex.ru/maps/?text=' + encodeURIComponent(CONTACTS.address);
      rows.push('<div><dt>Адрес мастерской</dt><dd>' + CONTACTS.address +
        '<br><a class="link-arrow" href="' + map + '" target="_blank" rel="noopener noreferrer" data-event="map_open" data-map-service="yandex">Открыть на карте' + NEW_TAB + '</a></dd></div>');
    }
    if (CONTACTS.hours) {
      rows.push('<div><dt>Часы работы</dt><dd>' + CONTACTS.hours + '</dd></div>');
    }

    var buttons = [];
    if (CONTACTS.telegram) {
      buttons.push('<a class="btn btn--ghost" href="https://social.example/lepestok24/telegram" target="_blank" rel="noopener noreferrer" data-event="messenger_click" data-messenger="telegram">Написать в Telegram' + NEW_TAB + '</a>');
    }
    if (CONTACTS.whatsapp) {
      buttons.push('<a class="btn btn--ghost" href="https://social.example/lepestok24/whatsapp" target="_blank" rel="noopener noreferrer" data-event="messenger_click" data-messenger="whatsapp">Написать в WhatsApp' + NEW_TAB + '</a>');
    }

    host.innerHTML = '<dl class="contact-list">' + rows.join('') + '</dl>' +
      (buttons.length ? '<div class="btn-row">' + buttons.join('') + '</div>' : '');
  }

  /* Контакты в тексте страниц: <a data-contact="phone|email"> и <span data-contact="address">.
     Значения берутся из CONTACTS, поэтому в разметке они не повторяются. */
  function fillContacts() {
    document.querySelectorAll('[data-contact]').forEach(function (node) {
      var kind = node.getAttribute('data-contact');
      var value = CONTACTS[kind];
      if (!value) { node.hidden = true; return; }
      node.textContent = value;
      if (kind === 'phone') node.setAttribute('href', 'tel:' + value.replace(/[^\d+]/g, ''));
      if (kind === 'email') node.setAttribute('href', 'mailto:' + value);
    });
  }

  /* Социальные сети: <ul id="social-links">. Ссылки задаются здесь; сеть
     без адреса не выводится. Telegram берётся из CONTACTS. Адрес YouTube
     с кириллицей кодируется для ссылки. network — короткий идентификатор
     сети для события social_click (GA4, js/analytics.js). */
  var SOCIALS = [
    { label: 'Telegram', network: 'telegram', subscribe: 'Подписаться в Telegram', url: 'https://social.example/lepestok24/telegram' },
    { label: 'Instagram', network: 'instagram', subscribe: 'Подписаться в Instagram', url: 'https://social.example/lepestok24/instagram' },
    { label: 'ВКонтакте', network: 'vk', subscribe: 'Подписаться во ВКонтакте', url: 'https://social.example/lepestok24/vk' },
    { label: 'YouTube', network: 'youtube', subscribe: 'Подписаться на YouTube', url: 'https://social.example/lepestok24/youtube' }
  ];

  /* Кнопки подписки; используются в подвале и на странице благодарности.
     pageSection попадает в событие social_click (GA4): 'footer' или 'thanks'. */
  function renderSubscribeLinks(buttonClass, pageSection) {
    var section = pageSection || 'footer';
    return SOCIALS.filter(function (item) { return item.url; }).map(function (item) {
      return '<li><a class="' + buttonClass + '" href="' + item.url + '" target="_blank" rel="noopener noreferrer" ' +
        'data-event="social_click" data-network="' + item.network + '" data-page-section="' + section + '">' +
        item.subscribe + NEW_TAB + '</a></li>';
    }).join('');
  }

  function renderSocials() {
    var host = document.getElementById('social-links');
    if (!host) return;
    host.innerHTML = renderSubscribeLinks('btn btn--ghost', 'thanks');
  }

  /* Кнопки «Скопировать»: <button data-copy="текст" data-copy-status="id">.
     Уведомление выводится в элемент с указанным id (role="status").
     Необязательно: data-copy-label (по умолчанию «Промокод»), data-copy-note. */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var done = false;
      try { done = document.execCommand('copy'); } catch (error) { done = false; }
      document.body.removeChild(area);
      if (done) resolve(); else reject(new Error('copy-failed'));
    });
  }

  function initCopyButtons() {
    document.querySelectorAll('[data-copy]').forEach(function (button) {
      var status = document.getElementById(button.getAttribute('data-copy-status'));
      var timer = null;

      function say(message, isError) {
        if (!status) return;
        status.textContent = message;
        status.classList.toggle('is-error', Boolean(isError));
        clearTimeout(timer);
        timer = setTimeout(function () { status.textContent = ''; }, 5000);
      }

      button.addEventListener('click', function () {
        var text = button.getAttribute('data-copy');
        copyText(text).then(function () {
          var label = button.getAttribute('data-copy-label') || 'Промокод';
          var note = button.getAttribute('data-copy-note');
          say(label + ' ' + text + ' скопирован.' + (note ? ' ' + note : ''), false);
        }).catch(function () {
          say('Не удалось скопировать автоматически. Выделите промокод и скопируйте его вручную.', true);
        });
      });
    });
  }

  renderHeader();
  renderFooter();
  initCopyButtons();
  renderContactCard();
  renderSocials();
  var footerSocial = document.getElementById('footer-social');
  if (footerSocial) footerSocial.innerHTML = renderSubscribeLinks('btn btn--ghost btn--on-dark', 'footer');
  fillContacts();
  initBackLinks();
})();
