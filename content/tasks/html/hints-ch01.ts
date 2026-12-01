// Підказки до завдань глави 1 курсу HTML: показуються згорнутими й відкриваються за кліком. Тут лише напрямок думки, без готового рішення.
export const HINTS_01: Record<string, readonly string[]> = {
  "html-first-page": [
    "Тег складається з відкривального й закривального варіантів: <code>&lt;h1&gt;…&lt;/h1&gt;</code>. Заголовок обгорніть в <code>&lt;h1&gt;</code>, а кожен із двох рядків окремо в <code>&lt;p&gt;</code>.",
    "Заголовок вкладки браузера задає <code>&lt;title&gt;</code>, і живе він у <code>&lt;head&gt;</code>, а видимий вміст сторінки лежить у <code>&lt;body&gt;</code>. Не змішуйте ці два розділи.",
  ],
  "html-skeleton": [
    "Документ починається з <code>&lt;!DOCTYPE html&gt;</code>, далі єдиний кореневий елемент <code>&lt;html&gt;</code> з атрибутом мови, а всередині нього два блоки: <code>&lt;head&gt;</code> і <code>&lt;body&gt;</code>.",
    "Кодування й viewport — це теги <code>&lt;meta&gt;</code> усередині <code>&lt;head&gt;</code>: у першого атрибут <code>charset</code>, у другого пара <code>name</code> і <code>content</code>. Закривального тега в них немає.",
  ],
  "html-elements-attrs": [
    "Атрибути пишуться в відкривальному тегу у вигляді <code>назва=\"значення\"</code>. Контейнеру потрібні два: <code>id</code> (унікальний) і <code>class</code>.",
    "Вкладеність означає, що внутрішній елемент повністю лежить між відкривальним і закривальним тегом зовнішнього: <code>&lt;span&gt;</code> із ціною стоїть всередині <code>&lt;p&gt;</code>. Булевий атрибут <code>disabled</code> пишеться без значення.",
  ],
  "html-fix-errors": [
    "Теги вкладаються як матрьошка: який відкрито останнім, той закривається першим. Якщо <code>&lt;i&gt;</code> відкритий всередині <code>&lt;b&gt;</code>, то й закрити його треба до <code>&lt;/b&gt;</code>.",
    "Решта виправлень: <code>lang</code> на <code>&lt;html&gt;</code>, <code>&lt;meta charset&gt;</code> у <code>&lt;head&gt;</code>, закритий <code>&lt;/p&gt;</code> і <code>alt</code> у зображення, що описує, що на ньому. Значення <code>id</code> мають бути унікальними на сторінці.",
  ],
};
