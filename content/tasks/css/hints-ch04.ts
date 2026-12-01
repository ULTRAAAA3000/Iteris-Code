// Підказки до завдань глави 4 курсу CSS: показуються згорнутими й відкриваються за кліком. Тут лише напрямок думки, без готового рішення.
export const HINTS_04: Record<string, readonly string[]> = {
  "css-colors-units": [
    "Один колір можна записати по-різному: <code>#d32f2f</code>, <code>rgb(211, 47, 47)</code> або <code>hsl(210, 80%, 40%)</code>. У <code>hsl</code> три числа: відтінок у градусах, насиченість і яскравість у відсотках.",
    "Прозорість додає четверте число в <code>rgba(0, 0, 0, 0.5)</code> (або запис <code>rgb(0 0 0 / 50%)</code>). Це прозорий фон накладки, а не прозорість усього елемента, тому текст на ній не тьмяніє.",
  ],
  "css-length-units": [
    "Одиниця <code>rem</code> рахується від розміру шрифту кореневого елемента (звичайно 16px), тож <code>2.5rem</code> дає 40px. Одиниця <code>em</code> рахується від розміру шрифту самого елемента, і відступ у <code>em</code> росте разом із текстом.",
    "<code>vh</code> — це відсоток висоти вікна, тому <code>min-height: 60vh</code> робить банер висотою не менше 60% екрана. Тонкі лінії рамок залишайте в пікселях.",
  ],
  "css-fonts": [
    "<code>font-family</code> задає стек: браузер бере перший доступний шрифт зі списку. Закінчуйте його родовим ім'ям (<code>sans-serif</code>, <code>serif</code>, <code>monospace</code>), а назви з пробілом беріть у лапки.",
    "Власний шрифт підключає правило <code>@font-face</code> із <code>font-family</code>, <code>src: url(...)</code> і <code>font-display: swap</code> (текст показується відразу запасним шрифтом). Далі цю назву використовуйте в стеку першою. Тонкість задає <code>font-weight: 300</code>.",
  ],
  "css-text-spacing": [
    "Безодиничний <code>line-height: 1.6</code> множить розмір шрифту кожного елемента, тому його зручно задати один раз для <code>body</code>. Розрідження літер дає <code>letter-spacing</code>, вирівнювання <code>text-align</code>, а підкреслення прибирає <code>text-decoration: none</code>.",
    "Довгі слова розриває <code>overflow-wrap: break-word</code>. Обрізання одного рядка з трьома крапками працює лише тоді, коли діють усі три властивості разом: <code>white-space: nowrap</code>, <code>overflow: hidden</code> і <code>text-overflow: ellipsis</code>.",
  ],
  "css-text-backgrounds": [
    "Градієнт — це зображення, тому його задають у <code>background-image</code>: <code>linear-gradient(кут, колір1, колір2)</code> або <code>radial-gradient(форма, колір1, колір2)</code>. Запасний <code>background-color</code> показується, якщо зображення не завантажилось.",
    "Для фото підберіть три властивості: <code>background-size: cover</code> (заповнює блок), <code>background-position: center</code> і <code>background-repeat: no-repeat</code>. Білий текст на банері задає <code>color</code>.",
  ],
  "css-borders-shadows": [
    "Рамка записується скорочено: товщина, стиль, колір (<code>2px solid #1a237e</code>). Кути закруглює <code>border-radius</code>: <code>50%</code> перетворює квадрат на коло, а дуже велике значення (<code>999px</code>) на таблетку.",
    "Тінь <code>box-shadow</code> має зсув по x, зсув по y, розмиття й колір (зазвичай напівпрозорий). Контур <code>outline</code> не змінює розмірів блока, а <code>outline-offset</code> відсуває його від краю.",
  ],
};
