// Підказки до завдань глави 2 курсу HTML: показуються згорнутими й відкриваються за кліком. Тут лише напрямок думки, без готового рішення.
export const HINTS_02: Record<string, readonly string[]> = {
  "html-headings-paragraphs": [
    "Рівні заголовків ідуть по порядку й не пропускаються: після <code>&lt;h1&gt;</code> розділи мають бути <code>&lt;h2&gt;</code>, а підрозділи під ними <code>&lt;h3&gt;</code>. Рівнів <code>&lt;h4&gt;</code> і далі тут немає.",
    "Підрозділи «Одяг» і «Спорядження» розташуйте безпосередньо під розділом «Підготовка», до заголовка «Маршрут». Під кожним заголовком додайте абзаци <code>&lt;p&gt;</code>, у сумі щонайменше чотири.",
  ],
  "html-text-format": [
    "Для кожного фрагмента є свій смисловий тег: <code>&lt;strong&gt;</code> для важливого, <code>&lt;em&gt;</code> для наголосу, <code>&lt;code&gt;</code> для команди, <code>&lt;del&gt;</code> і <code>&lt;ins&gt;</code> для старого й нового. Обгортайте лише потрібні слова, а не все речення.",
    "У <code>&lt;abbr&gt;</code> розшифровка скорочення пишеться атрибутом <code>title</code>: <code>&lt;abbr title=\"…\"&gt;HTML&lt;/abbr&gt;</code>.",
  ],
  "html-quotes-code": [
    "Довга цитата — це <code>&lt;blockquote&gt;</code> з атрибутом <code>cite</code> (адреса джерела), а автора позначають окремим елементом <code>&lt;cite&gt;</code>. Коротка цитата в тексті — <code>&lt;q&gt;</code>.",
    "Щоб показати теги як текст, а не створити їх, замініть <code>&lt;</code> на <code>&amp;lt;</code>, а <code>&gt;</code> на <code>&amp;gt;</code>. Блок коду складається з <code>&lt;pre&gt;</code> зовні й <code>&lt;code&gt;</code> усередині, а клавішу позначає <code>&lt;kbd&gt;</code>.",
  ],
  "html-headings-lists": [
    "Три види списків: <code>&lt;ul&gt;</code> (маркований), <code>&lt;ol&gt;</code> (нумерований) і <code>&lt;dl&gt;</code> (визначення), у перших двох кожен пункт — <code>&lt;li&gt;</code>, а в третьому пари <code>&lt;dt&gt;</code> і <code>&lt;dd&gt;</code>.",
    "Вкладений список лежить усередині <code>&lt;li&gt;</code> першого кроку, а не поруч з ним: закрийте тег <code>&lt;/li&gt;</code> лише після вкладеного <code>&lt;ul&gt;</code>.",
  ],
  "html-special-chars": [
    "Перенос рядка всередині одного абзацу робить <code>&lt;br&gt;</code>, а горизонтальну лінію <code>&lt;hr&gt;</code>. Обидва теги порожні й не мають закривального варіанта.",
    "Спецсимволи записують сутностями: <code>&amp;nbsp;</code> (нерозривний пробіл), <code>&amp;copy;</code> (знак ©), <code>&amp;lt;</code> і <code>&amp;gt;</code> для кутових дужок та <code>&amp;amp;</code> для амперсанда. Саме такий запис покаже тег текстом, а не створить елемент.",
  ],
};
