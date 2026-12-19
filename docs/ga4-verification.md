# Проверка Google Analytics 4 в DebugView

## Подготовка

1. Опубликовать актуальную версию сайта, включая ручной `form_submit`.
2. Открыть сайт через Google Tag Assistant и включить Preview для домена Vercel.
3. В GA4 открыть нужный ресурс → **Администратор → DebugView** и выбрать тестовое устройство.
4. Для каждого события выполнить действие из таблицы. В DebugView выбрать событие и раскрыть параметры.
5. Сохранить скриншот так, чтобы были видны имя события и значения параметров. Имена файлов — из последнего столбца. Сохранить файлы в `screens/ga4/`.

Для `form_submit` и `generate_lead` отправка формы может создать реальную заявку в Apps Script. Проверять их следует только после согласования тестовой заявки с владельцем приёмника. Не вводить реальные персональные данные в демонстрационные заявки.

## События

| № | Событие | Действие для проверки | Что должно быть видно в параметрах | Скриншот |
|---|---|---|---|---|
| 1 | `page_view` | Открыть любую страницу сайта | `page_location`, `page_title` | `page_view.png` |
| 2 | `scroll` | Прокрутить страницу почти до конца (90%) | `percent_scrolled = 90` | `scroll.png` |
| 3 | `click` | Нажать на внешнюю ссылку (например, соцсеть) | `link_url`, `outbound = true` | `click.png` |
| 4 | `file_download` | На странице ухода нажать «Скачать памятку» | `file_name`, `file_extension = pdf` | `file_download.png` |
| 5 | `form_start` | Начать ввод в поле формы заказа | `form_id = order-form` | `form_start.png` |
| 6 | `form_submit` | После согласования тестовой заявки отправить корректно заполненную форму | `form_id = order-form` | `form_submit.png` |
| 7 | `generate_lead` | Использовать ту же заявку, если приёмник вернул `ok: true` | `lead_item_id`, `lead_zone`, `value`, `currency = RUB` | `generate_lead.png` |
| 8 | `cta_click` | Нажать «Выбрать букет» на главной | `button_name = hero_catalog`, `page_section = hero` | `cta_click.png` |
| 9 | `catalog_filter` | Изменить категорию или цвет в каталоге | `filter_type`, `filter_value` | `catalog_filter.png` |
| 10 | `view_item` | Прокрутить каталог, чтобы карточка букета появилась в области просмотра | `items`, `currency = RUB`, `value` (если есть цена) | `view_item.png` |
| 11 | `select_item` | На карточке букета нажать «Заказать» | `items`, `currency = RUB`, `value` (если есть цена) | `select_item.png` |
| 12 | `bouquet_build` | В конструкторе изменить состав, затем подождать 1 секунду | `stems_count`, `wrap_type`, `total_price` | `bouquet_build.png` |
| 13 | `delivery_calc` | На странице доставки ввести сумму 1000 ₽ и выбрать зону «Центр», подождать 1 секунду | `delivery_zone = center`, `delivery_price = 300` | `delivery_calc.png` |
| 14 | `promo_copy` | На странице ухода нажать «Скопировать» у промокода | `promo_code = MAMA10` | `promo_copy.png` |
| 15 | `contact_click` | Нажать ссылку телефона или e-mail; не совершать вызов/отправку письма | `contact_type = phone` или `email` | `contact_click.png` |
| 16 | `messenger_click` | Нажать «Написать в Telegram» или WhatsApp | `messenger = telegram` или `whatsapp` | `messenger_click.png` |
| 17 | `social_click` | Нажать иконку соцсети в подвале | `network`, `page_section = footer` | `social_click.png` |
| 18 | `form_error` | На форме заказа нажать отправку с незаполненным обязательным полем | `field_name`, `error_type` | `form_error.png` |
| 19 | `map_open` | На странице контактов нажать «Открыть на карте» | `map_service = yandex` | `map_open.png` |
| 20 | `gallery_view` | Открыть увеличенное изображение цветка в конструкторе | `item_id` | `gallery_view.png` |

## Завершение

- Убедиться, что для `generate_lead`, `contact_click`, `messenger_click` в DebugView показан признак ключевого события.
- Проверить, что тестовые данные не содержат имя, телефон, e-mail, адрес или комментарий посетителя.
- Завершить Preview/отладочную сессию Tag Assistant.
- Сверить, что в `screens/ga4/` лежат снимки всех 20 событий. Если событие не появилось, сохранить снимок экрана с DebugView и описать действие, которое выполнялось.

Примечание: `form_submit` в текущей реализации отправляется кодом после клиентской проверки формы; `generate_lead` — только после успешного ответа приёмника. Событие `purchase` сайт не отправляет.
