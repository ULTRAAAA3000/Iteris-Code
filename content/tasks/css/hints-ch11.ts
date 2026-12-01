// Підказки до завдань глави 11 курсу CSS: показуються згорнутими й відкриваються за кліком. Тут лише напрямок думки, без готового рішення.
export const HINTS_11: Record<string, readonly string[]> = {
  "css-portfolio-practice": [
    "Починайте з основи: у <code>:root</code> оголосіть три змінні (<code>--bg</code>, <code>--text</code>, <code>--accent</code>), а <code>body</code> зробіть залежним від них через <code>var()</code>. Потім додайте медіазапит <code>prefers-color-scheme: dark</code>, що перевизначає змінні на <code>:root</code>.",
    "Далі розкладіть макет по частинах: шапка з фоном, білим текстом і відступом, меню як flex із <code>gap</code>, проєкти як <code>grid</code> із <code>repeat(3, 1fr)</code>. Картці потрібні фон, відступ, кути, тінь і <code>transition: transform</code>, а підйом на 4px пишіть у <code>.card:hover</code>.",
    "Підвалу достатньо вирівнювання по центру. Адаптивність — це медіазапит <code>@media (max-width: 600px)</code> із правилом, яке повертає сітку проєктів до однієї колонки (<code>1fr</code>). Пишіть його після основних правил, щоб він їх перекрив.",
  ],
};
