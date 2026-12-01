// Підказки до завдань глави 8 курсу Java: показуються згорнутими й відкриваються за кліком. Тут лише напрямок думки, без готового рішення.
export const HINTS_08: Record<string, readonly string[]> = {
  "java-stringbuilder-report": [
    "<code>report +=</code> у циклі щоразу створює новий рядок, а <code>StringBuilder.append</code> дописує в один буфер.",
    "Текстовий блок у потрійних лапках зручний для багаторядкових рядків, а <code>formatted</code> працює як <code>String.format</code> і підставляє значення в <code>%d</code>.",
  ],
  "java-scanner-parse": [
    "<code>hasNextInt()</code> перевіряє, чи наступний токен є числом: якщо так, читайте <code>nextInt()</code>, інакше <code>next()</code> як слово.",
    "Для CSV роздільник задає регулярний вираз, у якому пробіли навколо коми теж входять до роздільника.",
  ],
  "java-time-dates": [
    "Типи <code>java.time</code> незмінні: <code>plusMonths</code> повертає нову дату, а не змінює стару.",
    "Додавання місяця до 31 січня дає останній день лютого, а не помилку.",
    "Шаблон формату чутливий до регістру: <code>MM</code> — місяць, <code>mm</code> — хвилини.",
  ],
  "java-bigdecimal-invoice": [
    "<code>BigDecimal</code> створюйте з рядків, бо з <code>double</code> переходять похибки. Арифметика йде через методи <code>multiply</code> і <code>add</code>, а не через оператори.",
    "Округлення задає <code>setScale(2, RoundingMode.HALF_UP)</code>. З фіксованим seed <code>Random</code> щоразу дає ту саму послідовність.",
  ],
  "java-optional-chain": [
    "Кожен <code>map</code> у ланцюжку пропускає далі значення лише тоді, коли воно є: якщо хоч одна ланка дала <code>null</code>, увесь ланцюжок стає порожнім і <code>orElse</code> підставляє запасне значення.",
    "<code>ifPresentOrElse</code> приймає дві дії: для наявного й для відсутнього значення.",
  ],
  "java-stream-basics": [
    "Конвеєр складається з джерела, проміжних операцій (<code>filter</code>, <code>map</code>, <code>sorted</code>) і термінальної (<code>collect</code>, <code>sum</code>, <code>anyMatch</code>). Без термінальної нічого не виконається.",
    "Для діапазону чисел зручний <code>IntStream.rangeClosed</code>.",
  ],
  "java-stream-collect": [
    "<code>groupingBy</code> розкладає елементи за ключем, а другий аргумент (<code>mapping</code>, <code>counting</code>, <code>averagingInt</code>) вирішує, що робити з кожною групою.",
    "<code>flatMap</code> розгортає вкладені списки в один потік, а <code>distinct</code> і <code>sorted</code> прибирають повтори й упорядковують.",
  ],
  "java-regex-extract": [
    "Групи в шаблоні виділяють круглими дужками, а <code>matcher.group(1)</code> повертає їхній вміст.",
    "Перед <code>group</code> треба викликати <code>find()</code> або <code>matches()</code>, інакше буде виняток.",
    "Для <code>replaceAll</code> цифри позначає клас <code>\\d</code>.",
  ],
  "java-json-build": [
    "Екранування робіть заміною: зворотну скісну чергу замінюйте <b>першою</b>, інакше подвоїте вже вставлені.",
    "У <code>toJson</code> порядок гілок switch за образцями має значення, а <code>null</code> розбирайте окремо.",
    "Для <code>Map</code> і <code>List</code> рекурсивно викликайте <code>toJson</code> на вкладених значеннях.",
  ],
  "java-json-parse": [
    "Рекурсивний спуск: за першим символом <code>parseValue</code> вирішує, що перед нами (<code>{</code>, <code>[</code>, лапка чи літерал), і викликає потрібний метод.",
    "<code>parseArray</code> і <code>parseObject</code> читають елементи через <code>parseValue</code>, а між ними пропускають коми.",
    "Після кожного елемента просувайте позицію в рядку.",
  ],
  "java-path-ops": [
    "<code>Path</code> — це лише імена, файлова система для них не потрібна.",
    "<code>resolve</code> з'єднує шляхи, <code>normalize</code> прибирає <code>..</code> і <code>.</code>, а <code>relativize</code> дає відносний шлях.",
    "Для безпеки нормалізуйте <b>результат</b> з'єднання й лише тоді перевіряйте, чи він досі починається з <code>base</code>.",
  ],
  "java-unicode-bytes": [
    "<code>length()</code> рахує одиниці UTF-16, а не символи: емодзі займає дві, але це один code point (<code>codePointCount</code>).",
    "Кількість байтів залежить від кодування, тож передавайте <code>StandardCharsets.UTF_8</code> явно.",
    "Для форматування за локаллю передайте <code>Locale</code> першим аргументом <code>String.format</code>.",
  ],
};
