/* ==========================================================
   Лепесток 24 — клиентская валидация и отправка форм

   Форма: <form data-form="имя-формы" novalidate>
   Поля с правилами: data-rule="required|phone|email|minlength:N"
   Ошибки выводятся в элемент .field__error внутри .field.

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

  var MESSAGES = {
    required: 'Заполните это поле.',
    phone: 'Укажите телефон в формате +7 900 000-00-00.',
    email: 'Укажите адрес электронной почты в формате name@example.ru.',
    minlength: function (n) { return 'Введите не менее ' + n + ' символов.'; },
    consent: 'Для отправки необходимо согласие на обработку персональных данных.'
  };

  function validateField(field) {
    var wrapper = field.closest('.field');
    var errorBox = wrapper ? wrapper.querySelector('.field__error') : null;
    var rules = (field.getAttribute('data-rule') || '').split('|').filter(Boolean);
    var value = field.type === 'checkbox' ? field.checked : field.value.trim();
    var message = '';

    for (var i = 0; i < rules.length && !message; i++) {
      var parts = rules[i].split(':');
      var name = parts[0];
      var arg = parts[1];

      if (name === 'required') {
        if (field.type === 'checkbox' ? !value : value === '') {
          message = field.type === 'checkbox' ? MESSAGES.consent : MESSAGES.required;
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

    if (wrapper) wrapper.classList.toggle('has-error', Boolean(message));
    if (errorBox) errorBox.textContent = message;
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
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

  function initForm(form) {
    var fields = form.querySelectorAll('[data-rule]');

    fields.forEach(function (field) {
      var eventName = field.type === 'checkbox' || field.tagName === 'SELECT' ? 'change' : 'blur';
      field.addEventListener(eventName, function () { validateField(field); });
      field.addEventListener('input', function () {
        if (field.getAttribute('aria-invalid') === 'true') validateField(field);
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var firstInvalid = null;
      fields.forEach(function (field) {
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

  document.querySelectorAll('form[data-form]').forEach(initForm);
})();
