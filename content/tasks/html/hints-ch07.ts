// Підказки до завдань глави 7 курсу HTML: показуються згорнутими й відкриваються за кліком. Тут лише напрямок думки, без готового рішення.
export const HINTS_07: Record<string, readonly string[]> = {
  "html-semantic": [
    "Кожна частина сторінки має свій смисловий тег: <code>&lt;header&gt;</code> (шапка), <code>&lt;nav&gt;</code> (меню), <code>&lt;main&gt;</code> (основний вміст), <code>&lt;article&gt;</code> (самостійний матеріал), <code>&lt;aside&gt;</code> (бічна колонка), <code>&lt;footer&gt;</code> (підвал). Просто замініть кожен <code>&lt;div&gt;</code> відповідним.",
    "<code>&lt;main&gt;</code> на сторінці має бути один. Меню зберіть із посилань <code>&lt;a&gt;</code> всередині <code>&lt;nav&gt;</code>, а новину й бічну колонку покладіть у <code>&lt;main&gt;</code> поруч одна з одною.",
  ],
  "html-a11y": [
    "Перегляньте код як скрінрідер: мова документа береться з <code>lang</code> на <code>&lt;html&gt;</code>, зображенню потрібен <code>alt</code>, полю введення потрібна зв'язана мітка (<code>&lt;label for&gt;</code> з тим самим <code>id</code>), а кнопці доступна назва.",
    "Заголовок головної частини сторінки має бути першого рівня <code>&lt;h1&gt;</code>, а не <code>&lt;h3&gt;</code>: рівні відображають структуру, а не розмір шрифту. Кнопка без видимого тексту отримує <code>aria-label</code>, а з текстом назва вже є.",
  ],
  "html-seo-meta": [
    "Усі теги живуть у <code>&lt;head&gt;</code>. Опис сторінки — <code>&lt;meta name=\"description\" content=\"…\"&gt;</code> довжиною від 50 до 160 символів: порахуйте, щоб не вийти за межі.",
    "У тегів Open Graph замість <code>name</code> використовують <code>property</code>: <code>og:title</code>, <code>og:description</code>, <code>og:image</code>. Канонічна адреса — це <code>&lt;link rel=\"canonical\"&gt;</code> із повною адресою сторінки.",
  ],
  "html-modern-elements": [
    "Блок, що розкривається, — це <code>&lt;details&gt;</code> із першим дочірнім <code>&lt;summary&gt;</code>. Розкритим його робить булевий атрибут <code>open</code>, який поставте лише на першому. <code>&lt;progress&gt;</code> і <code>&lt;meter&gt;</code> відрізняються тим, що другий має зони <code>low</code>, <code>high</code>, <code>optimum</code>.",
    "Діалог — <code>&lt;dialog open&gt;</code>, а форма всередині нього з <code>method=\"dialog\"</code> закриває його при натисканні кнопки. Для списку підказок поле вводу отримує <code>list=\"cities\"</code>, а <code>&lt;datalist id=\"cities\"&gt;</code> з трьома <code>&lt;option&gt;</code> описує варіанти.",
  ],
};
