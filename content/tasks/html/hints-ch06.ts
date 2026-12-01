// Підказки до завдань глави 6 курсу HTML: показуються згорнутими й відкриваються за кліком. Тут лише напрямок думки, без готового рішення.
export const HINTS_06: Record<string, readonly string[]> = {
  "html-table-form": [
    "Форма — це <code>&lt;form&gt;</code> із <code>action</code> (куди надсилати) і <code>method</code> (<code>get</code> або <code>post</code>). Кожному полю потрібні <code>id</code> (для зв'язку з міткою) і <code>name</code> (ім'я, під яким дані підуть на сервер).",
    "Мітка зв'язується з полем так: у <code>&lt;label&gt;</code> атрибут <code>for</code> має збігатися з <code>id</code> поля. Тип <code>type</code> визначає вигляд і перевірку: <code>search</code>, <code>email</code>, <code>password</code>. Кнопку відправки робить <code>&lt;button type=\"submit\"&gt;</code>.",
  ],
  "html-form-fields": [
    "Для кожного значення є свій тип поля: <code>email</code>, <code>tel</code>, <code>url</code>, <code>number</code>, <code>date</code>, <code>range</code>, <code>color</code>, <code>file</code>. Звужувальні атрибути <code>min</code> і <code>max</code> ставляться тільки там, де їх просять.",
    "Обмеження типів файлів задає <code>accept=\"image/*\"</code>. Кожне з восьми полів має мати власний <code>&lt;label for&gt;</code> і унікальний <code>id</code>, тоді мітки потраплять у підрахунок.",
  ],
  "html-select-radio": [
    "Випадний список — <code>&lt;select&gt;</code> із <code>&lt;option&gt;</code>. Перший варіант-підказка має порожній <code>value=\"\"</code>, а решта значення з реальними значеннями. Мітку зв'яжіть через <code>for</code> та <code>id</code>.",
    "Радіокнопки однієї групи мають однакове <code>name</code>, і обрати можна лише одну. Початковий вибір задає булевий атрибут <code>checked</code>. Групу позначають парою <code>&lt;fieldset&gt;</code> і <code>&lt;legend&gt;</code>; прапорці (<code>checkbox</code>) теж ділять одне <code>name</code>.",
    "Багаторядкове поле — <code>&lt;textarea&gt;</code>, його висоту задає <code>rows</code>, а обмеження довжини <code>maxlength</code>. У нього теж має бути мітка.",
  ],
  "html-form-validation": [
    "Браузер сам перевіряє поле, якщо описати правила атрибутами: <code>required</code> (обов'язкове), <code>minlength</code> та <code>maxlength</code> (довжина тексту), <code>min</code> та <code>max</code> (діапазон числа). Вказуйте кожне тільки там, де воно потрібне.",
    "Підказки менеджерам паролів і автозаповненню дає <code>autocomplete</code>: <code>name</code>, <code>email</code>, <code>new-password</code>. Для телефону з рівно десяти цифр знадобиться <code>pattern</code> із регулярним виразом, а в <code>title</code> поясніть користувачу, який формат очікується.",
  ],
  "html-form-a11y": [
    "Атрибут <code>aria-describedby</code> зв'язує поле з пояснювальним елементом за його <code>id</code>, тому скрінрідер прочитає підказку разом із полем. Значенням атрибута стає саме <code>id</code> підказки, без решітки.",
    "Для поля з помилкою додайте <code>aria-invalid=\"true\"</code> і зв'яжіть його з повідомленням про помилку, яке має <code>role=\"alert\"</code>. Замість <code>placeholder</code> використовуйте справжній <code>&lt;label&gt;</code>: підказка зникає, коли користувач починає вводити текст.",
  ],
};
