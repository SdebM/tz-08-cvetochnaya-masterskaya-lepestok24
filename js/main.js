/* ==========================================================
   Лепесток 24 — общие компоненты: шапка, меню, подвал
   Единый источник разметки: страницы содержат только
   контейнеры #site-header и #site-footer.
   ========================================================== */
(function () {
  'use strict';

  var NAV_ITEMS = [
    { href: 'index.html', label: 'Главная', page: 'home' },
    { href: 'catalog.html', label: 'Каталог', page: 'catalog' },
    { href: 'builder.html', label: 'Собрать букет', page: 'builder' },
    { href: 'delivery.html', label: 'Доставка', page: 'delivery' },
    { href: 'care.html', label: 'Уход за цветами', page: 'care' },
    { href: 'contacts.html', label: 'Контакты', page: 'contacts' }
  ];

  var currentPage = document.body.getAttribute('data-page') || '';

  function renderHeader() {
    var host = document.getElementById('site-header');
    if (!host) return;

    var links = NAV_ITEMS.map(function (item) {
      var current = item.page === currentPage ? ' aria-current="page"' : '';
      return '<li><a class="nav__link" href="' + item.href + '"' + current + '>' +
        item.label + '</a></li>';
    }).join('');

    host.innerHTML =
      '<a class="skip-link" href="#main">Перейти к содержимому</a>' +
      '<header class="site-header">' +
        '<div class="container site-header__inner">' +
          '<a class="logo" href="index.html" aria-label="Лепесток 24 — на главную">Лепесток <span>24</span></a>' +
          '<nav aria-label="Основное меню">' +
            '<button class="nav__toggle" type="button" aria-expanded="false" aria-controls="nav-list">Меню</button>' +
            '<ul class="nav__list" id="nav-list">' + links + '</ul>' +
          '</nav>' +
        '</div>' +
      '</header>';

    var toggle = host.querySelector('.nav__toggle');
    var list = host.querySelector('.nav__list');

    toggle.addEventListener('click', function () {
      var open = list.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && list.classList.contains('is-open')) {
        list.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  function renderFooter() {
    var host = document.getElementById('site-footer');
    if (!host) return;

    var links = NAV_ITEMS.map(function (item) {
      return '<li><a href="' + item.href + '">' + item.label + '</a></li>';
    }).join('');

    host.innerHTML =
      '<footer class="site-footer">' +
        '<div class="container">' +
          '<div class="site-footer__grid">' +
            '<div>' +
              '<p class="site-footer__title">Лепесток 24</p>' +
              '<p>Цветочная мастерская. Букеты и композиции для ваших событий.</p>' +
            '</div>' +
            '<nav aria-label="Меню в подвале">' +
              '<ul class="footer-nav">' + links + '</ul>' +
            '</nav>' +
            '<div>' +
              '<ul class="footer-nav">' +
                '<li><a href="privacy.html">Политика конфиденциальности</a></li>' +
              '</ul>' +
            '</div>' +
          '</div>' +
          '<p class="site-footer__copy">© ' + new Date().getFullYear() + ' Лепесток 24. Все права защищены.</p>' +
        '</div>' +
      '</footer>';
  }

  renderHeader();
  renderFooter();
})();
