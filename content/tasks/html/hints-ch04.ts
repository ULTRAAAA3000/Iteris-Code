// Підказки до завдань глави 4 курсу HTML: показуються згорнутими й відкриваються за кліком. Тут лише напрямок думки, без готового рішення.
export const HINTS_04: Record<string, readonly string[]> = {
  "html-media": [
    "Кожне зображення — <code>&lt;img&gt;</code> з обов'язковими атрибутами <code>src</code> і <code>alt</code> (опис того, що на фото). Розміри <code>width</code> та <code>height</code> допомагають браузеру зарезервувати місце, поки фото вантажиться.",
    "Ліниве завантаження вмикає <code>loading=\"lazy\"</code>, а перше зображення зазвичай вантажать відразу, тому воно його не має. Суто декоративна картинка отримує порожній <code>alt=\"\"</code>, щоб скрінрідер її пропустив.",
  ],
  "html-figure-picture": [
    "Підписану ілюстрацію оформлюють парою <code>&lt;figure&gt;</code> і <code>&lt;figcaption&gt;</code>. Усередині <code>&lt;figure&gt;</code> лежить <code>&lt;picture&gt;</code>, а в ньому спершу кілька <code>&lt;source&gt;</code>, а останнім запасний <code>&lt;img&gt;</code> з <code>alt</code>.",
    "Браузер бере перший <code>&lt;source&gt;</code>, чия умова <code>media</code> і <code>type</code> підходить, тому широкий варіант ставте раніше за вузький. Для другої картинки <code>srcset</code> перелічує файли з шириною (<code>480w</code>), а <code>sizes</code> підказує, яку ширину вона займе на екрані.",
  ],
  "html-audio-video": [
    "У <code>&lt;video&gt;</code> джерела описують елементи <code>&lt;source&gt;</code> з різними форматами (браузер візьме перший підтримуваний), а субтитри окремим <code>&lt;track&gt;</code> із <code>kind</code>, <code>srclang</code> і <code>label</code>. Кнопки керування вмикає <code>controls</code>.",
    "Текст між тегами <code>&lt;video&gt;</code> показується лише старим браузерам, тому саме там потрібне посилання на файл. Аудіо влаштоване так само: <code>&lt;audio controls&gt;</code> зі вкладеним <code>&lt;source&gt;</code>, а <code>preload=\"none\"</code> не дає вантажити файл наперед.",
  ],
  "html-iframe": [
    "<code>&lt;iframe&gt;</code> вбудовує чужу сторінку. Обов'язково дайте йому <code>title</code>, що описує вміст (для скрінрідерів), а розмірам задайте <code>width</code> і <code>height</code>. Ліниве завантаження робить <code>loading=\"lazy\"</code>.",
    "Атрибут <code>sandbox</code> забороняє віджету майже все, а дозволи додаються через пробіл. Вкажіть лише потрібні (скрипти й форми), а <code>allow-same-origin</code> не додавайте. Приватність підсилює <code>referrerpolicy=\"no-referrer\"</code>.",
  ],
};
