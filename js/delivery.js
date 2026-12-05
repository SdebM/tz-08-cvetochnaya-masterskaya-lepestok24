/* ==========================================================
   Лепесток 24 — доставка: поведение формы запроса доставки
   Стоимость и зоны не рассчитываются: условия мастерской
   пока не заданы.
   ========================================================== */
(function () {
  'use strict';

  var dateInput = document.getElementById('delivery-date');
  var methodSelect = document.getElementById('delivery-method');
  var addressField = document.getElementById('delivery-address-field');
  var addressInput = document.getElementById('delivery-address');

  if (dateInput) {
    var now = new Date();
    var pad = function (n) { return String(n).padStart(2, '0'); };
    dateInput.min = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  }

  if (methodSelect && addressField && addressInput) {
    var toggleAddress = function () {
      var isDelivery = methodSelect.value === 'delivery';
      addressField.hidden = !isDelivery;
      if (isDelivery) {
        addressInput.setAttribute('data-rule', 'required|minlength:5');
      } else {
        addressInput.removeAttribute('data-rule');
        addressInput.value = '';
        addressInput.setAttribute('aria-invalid', 'false');
        addressField.classList.remove('has-error');
        var err = addressField.querySelector('.field__error');
        if (err) err.textContent = '';
      }
    };

    methodSelect.addEventListener('change', toggleAddress);
    toggleAddress();
  }
})();
