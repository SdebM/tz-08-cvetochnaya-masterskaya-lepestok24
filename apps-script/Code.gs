/**
 * Учебный приёмник заказов Лепесток 24.
 * Перед развёртыванием замените SPREADSHEET_ID на ID своей таблицы.
 * Пароли, ключи доступа и личные данные в этот файл не добавлять.
 */
var SPREADSHEET_ID = 'PASTE_YOUR_GOOGLE_SHEETS_ID_HERE';
var SHEET_NAME = 'leads';
var HEADERS = [
  'request_id', 'created_at', 'name', 'phone', 'email', 'item_id',
  'delivery_date', 'delivery_zone', 'utm_source', 'utm_medium',
  'utm_campaign', 'utm_content', 'status'
];
var ZONES = ['center', 'north', 'south', 'suburb', 'pickup'];
var STATUSES = ['new', 'confirmed', 'paid', 'delivered', 'cancelled'];

function setupOrdersSheet() {
  var spreadsheet = openOrdersSpreadsheet_();
  var sheet = spreadsheet.getSheetByName(SHEET_NAME) || spreadsheet.insertSheet(SHEET_NAME);
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  sheet.setFrozenRows(1);
  sheet.getRange('M2:M').setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(false).build()
  );
  sheet.getRange('H2:H').setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(ZONES, true).setAllowInvalid(false).build()
  );
  var requiredRange = sheet.getRange('A2:M1000');
  var rules = [
    SpreadsheetApp.newConditionalFormatRule()
      .whenFormulaSatisfied('=COUNTIF($A$2:$A,$A2)>1')
      .setBackground('#FCE8E6').setRanges([sheet.getRange('A2:A1000')]).build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenFormulaSatisfied('=OR($A2="",$C2="",$D2="",$F2="",$G2="",$H2="")')
      .setBackground('#FFF2CC').setRanges([requiredRange]).build()
  ];
  sheet.setConditionalFormatRules(rules);
  sheet.autoResizeColumns(1, HEADERS.length);
  return 'Лист leads подготовлен';
}

function doPost(event) {
  var lock = LockService.getScriptLock();
  try {
    var payload = JSON.parse(event && event.postData && event.postData.contents || '{}');
    var validationError = validatePayload_(payload);
    if (validationError) return response_({ ok: false, error: validationError });

    lock.waitLock(10000);
    var sheet = openOrdersSpreadsheet_().getSheetByName(SHEET_NAME);
    if (!sheet) throw new Error('Сначала запустите setupOrdersSheet()');

    var lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      var ids = sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues().flat();
      if (ids.indexOf(payload.request_id) !== -1) {
        return response_({ ok: false, error: 'request_id уже существует' });
      }
    }

    sheet.appendRow([
      payload.request_id, new Date(), payload.name, payload.phone,
      payload.email || '', payload.item_id, payload.delivery_date,
      payload.delivery_zone, safeText_(payload.utm_source, 'direct'),
      safeText_(payload.utm_medium, 'none'),
      safeText_(payload.utm_campaign, 'not_set'),
      safeText_(payload.utm_content, 'not_set'), 'new'
    ]);
    return response_({ ok: true, order_id: payload.request_id });
  } catch (error) {
    return response_({ ok: false, error: String(error.message || error) });
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function validatePayload_(payload) {
  var required = ['request_id', 'name', 'phone', 'item_id', 'delivery_date', 'delivery_zone'];
  for (var i = 0; i < required.length; i++) {
    if (!String(payload[required[i]] || '').trim()) return 'Не заполнено поле ' + required[i];
  }
  if (payload.consent !== 'on') return 'Не получено согласие на обработку данных';
  if (!/^REQ-[A-Za-z0-9_-]{8,64}$/.test(payload.request_id)) return 'Неверный request_id';
  if (payload.name.length < 2 || payload.name.length > 60) return 'Имя должно содержать 2–60 символов';
  if (!/^\+7\d{10}$/.test(payload.phone)) return 'Телефон должен быть в формате +7 и 10 цифр';
  if (payload.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(payload.email)) return 'Неверный e-mail';
  if (!/^(B-\d{2}|CUSTOM)$/.test(payload.item_id)) return 'Неверный артикул';
  if (ZONES.indexOf(payload.delivery_zone) === -1) return 'Неверная зона доставки';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(payload.delivery_date)) return 'Неверная дата доставки';
  var selectedDate = new Date(payload.delivery_date + 'T00:00:00');
  var tomorrow = new Date();
  tomorrow.setHours(0, 0, 0, 0);
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (isNaN(selectedDate.getTime()) || selectedDate < tomorrow) return 'Дата должна быть не раньше завтрашнего дня';
  var fields = ['name', 'phone', 'email', 'item_id', 'delivery_date', 'delivery_zone',
    'utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
  for (var j = 0; j < fields.length; j++) {
    var value = payload[fields[j]] == null ? '' : String(payload[fields[j]]);
    if (value.length > 200) return 'Слишком длинное значение: ' + fields[j];
  }
  return '';
}

function safeText_(value, fallback) {
  var text = String(value || '').trim();
  return text || fallback;
}

function openOrdersSpreadsheet_() {
  if (SPREADSHEET_ID === 'PASTE_YOUR_GOOGLE_SHEETS_ID_HERE') {
    throw new Error('Впишите ID учебной Google Таблицы в SPREADSHEET_ID');
  }
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

function response_(body) {
  return ContentService.createTextOutput(JSON.stringify(body))
    .setMimeType(ContentService.MimeType.JSON);
}
