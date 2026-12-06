/* ==========================================================
   Лепесток 24 — клиентская валидация и отправка форм

   Форма: <form data-form="имя-формы" novalidate>
   Поля с правилами: data-rule="required|phone|email|minlength:N"
   Ошибки выводятся в элемент .field__error внутри .field,
   состояние ошибки у поля — aria-invalid="true".

   Поля с правилами ищутся в момент события, поэтому правило
   можно добавлять и убирать у поля на лету (см. delivery.js).

   Приёмник заявок пока НЕ подключён. Чтобы подключить:
   задайте адрес в window.LEPESTOK_CONFIG.endpoint (до загрузки
   form.js) или замените функцию sendPayload(). Пока адреса нет,
   форма проверяет данные, но ничего не отправляет и честно
   сообщает об этом посетителю.
   ========================================================== */
(function () {
  'use strict';

  var config = window.LEPESTOK_CONFIG || {};
  var ENDPOINT = config.endpoint || '';
  var RULE_SELECTOR = '[data-rule]';

  var MESSAGES = {
    required: 'Заполните это поле.',
    phone: 'Укажите телефон в формате +7 900 000-00-00.',
    email: 'Укажите адрес электронной почты в формате name@example.ru.',
    minlength: function (n) { return 'Введите не менее ' + n + ' символов.'; },
    consent: 'Для отправки необходимо согласие на обработку персональных данных.'
  };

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

  function validateField(field) {
    var rules = (field.getAttribute('data-rule') || '').split('|').filter(Boolean);
    var isCheckbox = field.type === 'checkbox';
    var value = isCheckbox ? field.checked : field.value.trim();
    var message = '';

    for (var i = 0; i < rules.length && !message; i++) {
      var parts = rules[i].split(':');
      var name = parts[0];
      var arg = parts[1];

      if (name === 'required') {
        if (isCheckbox ? !value : value === '') {
          message = isCheckbox ? MESSAGES.consent : MESSAGES.required;
        }
      } else if (value !== '' && value !== false) {
        if (name === 'phone' && !/^\+?[0-9\s()\-]{10,18}$/.test(value)) {
          message = MESSAGES.phone;
        } else if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
          message = MESSAGES.email;
        } else if (name === 'minlength' && value.length < Number(arg)) {
          message = MESSAGES.minlength(arg);
        }
      }
    }

    showError(field, message);
    return !message;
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
    data.form = form.getAttribute('data-form');
    data.page = location.pathname;
    return data;
  }

  /* Единственная точка, которую нужно заменить при подключении приёмника. */
  function sendPayload(payload) {
    if (!ENDPOINT) {
      return Promise.reject(new Error('endpoint-not-configured'));
    }
    return fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (response) {
      if (!response.ok) throw new Error('http-' + response.status);
      return response;
    });
  }

  function showStatus(form, text) {
    var box = form.querySelector('.form__status');
    if (!box) return;
    box.textContent = text;
    box.hidden = false;
  }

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
        if (!validateField(field) && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        showStatus(form, 'Проверьте выделенные поля и попробуйте снова.');
        firstInvalid.focus();
        return;
      }

      var submitButton = form.querySelector('[type="submit"]');
      if (submitButton) submitButton.disabled = true;

      sendPayload(collectPayload(form))
        .then(function () {
          location.href = 'thanks.html';
        })
        .catch(function (error) {
          if (error.message === 'endpoint-not-configured') {
            showStatus(form, 'Данные заполнены верно, но приём заявок на сайте пока не подключён. Заявка не отправлена.');
          } else {
            showStatus(form, 'Не удалось отправить заявку. Попробуйте ещё раз позже.');
          }
        })
        .then(function () {
          if (submitButton) submitButton.disabled = false;
        });
    });
  }

  window.LepestokForm = { validateField: validateField, resetField: resetField };

  /* Букет, выбранный в каталоге: contacts.html?item=B-07.
     Принимается только артикул вида B-NN, остальное игнорируется. */
  (function () {
    var item = new URLSearchParams(location.search).get('item') || '';
    var field = document.getElementById('item-field');
    var note = document.getElementById('chosen-bouquet');
    var sku = document.getElementById('chosen-bouquet-sku');
    if (field && note && sku && /^B-\d{2}$/.test(item)) {
      field.value = item;
      sku.textContent = item;
      note.hidden = false;
    }
  })();

  document.querySelectorAll('form[data-form]').forEach(initForm);
})();
