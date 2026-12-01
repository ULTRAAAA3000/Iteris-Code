// Підказки до завдань глави 8 курсу HTML: показуються згорнутими й відкриваються за кліком. Тут лише напрямок думки, без готового рішення.
export const HINTS_08: Record<string, readonly string[]> = {
  "html-portfolio": [
    "Складіть сторінку з уже знайомих блоків: скелет документа (<code>lang</code>, <code>charset</code>, <code>title</code>, <code>viewport</code>), потім <code>&lt;header&gt;</code> з <code>&lt;h1&gt;</code> та <code>&lt;nav&gt;</code>, далі <code>&lt;main&gt;</code> і <code>&lt;footer&gt;</code>. Спершу напишіть порожній каркас, а потім наповнюйте його.",
    "Кожне посилання меню веде на якір (<code>#about</code> тощо), тож у відповідного розділу <code>&lt;section&gt;</code> має бути такий самий <code>id</code>. У розділі проєктів три <code>&lt;article&gt;</code> із заголовками <code>&lt;h3&gt;</code> (під <code>&lt;h2&gt;</code> розділу), а в контактах форма з полем пошти, міткою й кнопкою.",
  ],
};
