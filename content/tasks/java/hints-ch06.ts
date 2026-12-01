// Підказки до завдань глави 6 курсу Java: показуються згорнутими й відкриваються за кліком. Тут лише напрямок думки, без готового рішення.
export const HINTS_06: Record<string, readonly string[]> = {
  "java-try-catch-parse": [
    "Усе, що може кинути виняток, ставте всередину <code>try</code>: додавання до суми має стояти <b>після</b> успішного <code>parseInt</code>, тоді воно не виконається для поганого рядка.",
    "У <code>catch</code> достатньо збільшити лічильник.",
    "Порожній рядок теж кидає <code>NumberFormatException</code>.",
  ],
  "java-checked-throws": [
    "Перевірюваний виняток треба або оголосити через <code>throws</code>, або спіймати.",
    "<code>loadOrDefault</code> ловить його, а <code>loadStrict</code> обгортає в <code>IllegalStateException</code> і передає початковий виняток другим аргументом, щоб не втратити причину.",
    "Її читають через <code>getCause()</code>.",
  ],
  "java-exceptions-custom": [
    "Власний виняток — це клас, що успадковує <code>Exception</code> і передає повідомлення в <code>super(message)</code>.",
    "Метод, який його кидає, оголошує <code>throws</code>, а той, хто викликає, мусить його спіймати.",
    "Блок <code>finally</code> виконується в обох випадках.",
  ],
  "java-exception-chain": [
    "Конструктор із двома параметрами викликає <code>super(message, cause)</code>: так причина зберігається в ланцюжку.",
    "Щоб знайти першопричину, йдіть за <code>getCause()</code>, доки не отримаєте <code>null</code>.",
    "Глибина — це кількість винятків, які ви пройшли, разом із початковим.",
  ],
  "java-try-resources": [
    "Ресурси в заголовку <code>try (...)</code> закриваються автоматично у <b>зворотному</b> порядку відкриття, і це відбувається ще до виконання <code>catch</code>.",
    "Клас ресурсу має реалізувати <code>AutoCloseable</code>.",
    "Блок <code>finally</code> виконується останнім.",
  ],
  "java-npe-asserts": [
    "<code>requireNonNullElse</code> підставляє значення за замовчуванням, а <code>requireNonNull</code> із повідомленням кидає <code>NullPointerException</code> уже з потрібним текстом.",
    "Для некоректного віку спершу розберіть рядок, а потім порівняйте з нулем; повідомлення збирайте з вхідного значення.",
  ],
  "java-optional-result": [
    "<code>Optional.ofNullable</code> перетворює можливий <code>null</code> на безпечний контейнер.",
    "Ланцюжок <code>map(...).orElse(...)</code> позбавляє ручних перевірок на <code>null</code>, а <code>orElseThrow</code> приймає постачальника винятку: <code>() -&gt; new IllegalArgumentException(...)</code>.",
  ],
};
