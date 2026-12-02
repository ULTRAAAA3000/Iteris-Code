// Підказки до завдань глави 6 курсу PHP: показуються згорнутими й відкриваються за кліком. Тут лише напрямок думки, без готового рішення.
export const HINTS_06: Record<string, readonly string[]> = {
  "php-error-handler": [
    "<code>set_error_handler</code> перехоплює попередження й сповіщення PHP та передає їх вашій функції; повернути <code>true</code> означає «я обробив, стандартний обробник не потрібен».",
    "Номер помилки зручно розібрати через <code>match</code> за константами <code>E_WARNING</code> та <code>E_USER_NOTICE</code>.",
    "<code>trigger_error</code> дозволяє породити власне сповіщення.",
  ],
  "php-try-catch-parse": [
    "Спершу перевіряйте, чи це число (<code>is_numeric</code>), а потім чи воно додатне: від порядку залежить, яке виключення побачить користувач.",
    "Рядок «ok» виводьте вже після виклику функції, у <code>try</code>: якщо виняток спрацює, до нього справа не дійде.",
    "Повідомлення в <code>catch</code> бере <code>getMessage()</code>.",
  ],
  "php-throwable-catch": [
    "<code>Exception</code> і <code>Error</code> — окремі гілки, а спільний інтерфейс для обох — <code>Throwable</code>.",
    "Тому <code>catch (Exception $e)</code> не зловить <code>DivisionByZeroError</code> чи <code>TypeError</code>, а <code>catch (Throwable $e)</code> зловить усе.",
    "Ім'я класу винятку дає <code>get_class($e)</code>.",
  ],
  "php-finally-cleanup": [
    "Блок <code>finally</code> виконується завжди: і після успішного <code>try</code>, і після <code>catch</code>, і навіть коли в <code>try</code> є <code>return</code>. Тому саме там закривають ресурси.",
    "Простежте порядок рядків для обох викликів, щоб «закрито» стояло останнім.",
  ],
  "php-custom-exception": [
    "Власне виключення успадковує <code>Exception</code>, а його конструктор формує текст і викликає <code>parent::__construct</code>.",
    "Третій аргумент конструктора виключення (<code>previous</code>) зберігає причину, яку потім читає <code>getPrevious()</code>.",
    "Так у ланцюжку не губиться початкова помилка.",
  ],
  "php-validate-input": [
    "<code>filter_var($raw, FILTER_VALIDATE_INT)</code> повертає <code>false</code>, якщо рядок не є цілим числом, але й число 0 теж «хибне», тому порівнюйте строго: <code>=== false</code>.",
    "Діапазон перевіряйте вже після успішного розбору.",
    "Назву класу в <code>catch</code> дає <code>get_class($e)</code>.",
  ],
  "php-assert-contract": [
    "<code>assert</code> перевіряє припущення розробника: коли умова хибна, кидається <code>AssertionError</code> із вашим повідомленням.",
    "У виробничому режимі такі перевірки зазвичай вимикають, тому вони не замінюють валідацію вхідних даних.",
    "Ловіть саме <code>AssertionError</code>, а не <code>Exception</code>: це гілка <code>Error</code>.",
  ],
};
