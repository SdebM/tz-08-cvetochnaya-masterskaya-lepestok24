# Промты для генерации изображений

Справочный документ, не часть обязательной структуры проекта. Составлен по тому, что уже есть на сайте: фирменные цвета, категории и состав каталога (`js/catalog.js`), цветы конструктора (`js/builder.js`), разделы страниц. Названий, состава и реальных примет 24 букетов в данных нет (`null`), поэтому промты для каталога — общие по категории и приглушённому тону, а не по конкретному букету; после фотосъёмки или получения точных букетов их нужно будет уточнить под фактический товар.

Общее для всех промтов — стиль сайта: современный премиальный цветочный магазин, элегантный минимализм, много света и свободного пространства. Палитра — пыльная роза `#C2407A`, шалфей `#8FA88B`, кремовый `#FBF6F1`, графит `#2A2527`; тёплый, естественный свет, без ярких контрастных вспышек и без текста на изображении.

Требования к файлу после генерации — из ТЗ: формат WebP или JPEG, не больше 300 КБ, подготовлен `alt` на русском языке (примеры даны при каждом промте).

## 1. Каталог — 4 категории × 6 букетов (`img/catalog/B-01.jpg` … `B-24.jpg`)

Базовый промт (вставить вместо `{категория}` нужный вариант, вместо `{ракурс}` — чередовать варианты ракурса для разнообразия в категории):

```
Professional product photography of a single flower bouquet, {категория}, on a plain cream-beige background (#FBF6F1), soft natural daylight from the side, minimal elegant styling, shallow depth of field, {ракурс}, no text, no watermark, no people, no hands, high detail, realistic, premium floral shop aesthetic, square composition
```

Варианты `{категория}`:

- **Маме (B-01…B-06)** — `a warm, soft pastel bouquet of roses and peonies in pink and cream tones, wrapped in craft paper`
- **Моно (B-07…B-12)** — `a monochrome bouquet of a single flower type (vary: roses / chrysanthemums / eustoma / tulips) in one dominant color, tied with a thin ribbon`
- **Авторские (B-13…B-18)** — `an author's designer bouquet with mixed textures — roses, dried grass, eucalyptus and unusual accents — in a sophisticated muted color palette`
- **Корзины (B-19…B-24)** — `a lush flower arrangement in a natural wicker or ceramic basket, mixed seasonal flowers, generous and abundant composition`

Варианты `{ракурс}`: `front view`, `three-quarter angle view`, `top-down flat lay view`.

Чтобы шесть букетов внутри категории не выглядели одинаково, меняйте один параметр за раз: цветовой акцент (`pink and white`, `peach and ivory`, `burgundy and cream` и т. п. — в пределах пастельной палитры бренда), вид упаковки (`craft paper`, `thin ribbon only`, `tissue paper`, `wicker basket`, `ceramic vase`) и ракурс.

Пример `alt` (подставить реальное описание после генерации): «Букет из розовых роз и пионов в крафтовой бумаге».

## 2. Конструктор — превью цветов (`img/builder/*.jpg`, если решите добавить иконки-фото вместо текста)

Для каждого из четырёх цветов конструктора — отдельный крупный план одного стебля на том же кремовом фоне:

```
Close-up macro photography of a single {цветок} stem, isolated on a plain cream-beige background (#FBF6F1), soft natural light, no other objects, no text, realistic, premium floral shop aesthetic
```

`{цветок}`: `pink rose` · `peony-shaped rose (David Austin style)` · `white chrysanthemum` · `lisianthus (eustoma) flower`.

## 3. Главная страница — витрина и фон hero

```
Elegant flower shop interior or styling corner, soft morning light through a window, a wooden table with a few finished bouquets and loose flowers, cream and sage green color palette (#FBF6F1, #8FA88B), minimal premium aesthetic, shallow depth of field, no people, no text, no logos, wide horizontal composition
```

Запасной вариант (просто крупный план собранного букета без интерьера, если первый вариант получится слишком «ресторанным»):

```
A single elegant bouquet of roses and eucalyptus in dusty pink and sage tones, standing in a simple ceramic vase on a plain cream background, soft natural light, premium minimal style, wide horizontal composition, empty space on the left for text overlay, no text, no logos
```

`alt`: «Букет роз и эвкалипта на светлом фоне».

## 4. Уход за цветами (`img/care-vase.jpg` — уже есть заглушка, промт для замены)

```
A fresh bouquet of mixed flowers in a clear glass vase with clean water, standing on a light wooden surface near a window, soft natural daylight, droplets of water visible on petals, realistic, calm and fresh mood, cream and sage color accents, no text, no people
```

`alt`: «Букет в вазе со свежей водой».

## 5. og-cover.jpg (1200 × 630, для всех og:image)

Один статичный превью-баннер для соцсетей, с запасом пустого места под título/логотип (текст на сайт не накладывается генератором — добавляется отдельно слоем, либо используется само фото без текста, как сейчас):

```
Wide horizontal flat lay of flowers — roses, peonies and eucalyptus in dusty pink, sage green and cream tones — arranged on a plain cream-beige background (#FBF6F1), soft even natural light, symmetrical composition with empty breathing space around the edges, premium minimal floral aesthetic, no text, no logos, no watermark, 1200x630 aspect ratio
```

## 6. favicon

Уже реализован как SVG-значок (`img/favicon.svg`), генерация изображением не требуется; при желании заменить на фотографический значок нужен отдельный квадратный мотив (например, один лепесток), но для фавикона фотография обычно не подходит — лучше оставить векторный вариант.

## Как использовать

1. Сгенерировать по промту, выбрать подходящий результат.
2. Сжать до JPEG или WebP, проверить вес (до 300 КБ) и реальные пропорции (`og-cover.jpg` — ровно 1200×630).
3. Положить файл по пути из `js/catalog.js` (поле `photo`) или в `img/`.
4. Заполнить `alt` на русском языке, по-доброжелательному, без выдуманных характеристик товара, которых нет в данных.
5. Для каталога — одновременно заполнить `name`, `composition`, `size`, `price`, `colors` в `js/catalog.js` (иначе фото будет не соответствовать подписи «Уточняется»).

## Статус на сайте сейчас

В каталоге фото по-прежнему нет (цветные заглушки). В конструкторе фото уже выводятся и увеличиваются по клику, но это **не фото, а нарисованные иллюстрации** в фирменных цветах (`img/builder/rose.jpg`, `peony-rose.jpg`, `chrysanthemum.jpg`, `eustoma.jpg`) — временное решение, пока нет настоящих фото. Промты в разделе 2 этого документа подходят, чтобы сгенерировать или снять реальные фото взамен: новый файл с тем же именем по тому же пути заменит иллюстрацию без правки кода (см. `docs/architecture.md`, раздел «Фото цветов в конструкторе»).
