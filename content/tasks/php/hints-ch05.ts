// Підказки до завдань глави 5 курсу PHP: показуються згорнутими й відкриваються за кліком. Тут лише напрямок думки, без готового рішення.
export const HINTS_05: Record<string, readonly string[]> = {
  "php-interface-discount": [
    "Інтерфейс — це контракт: клас, що пише <code>implements Discount</code>, зобов'язаний мати всі його методи з тими самими сигнатурами.",
    "Для <code>FixedOff</code> результат не має опускатися нижче нуля: це зручно обмежити через <code>max(0, ...)</code>.",
    "Ім'я класу дає <code>get_class($d)</code>.",
  ],
  "php-abstract-employee": [
    "Абстрактний клас не можна створити через <code>new</code>: PHP кидає <code>Error</code>.",
    "Абстрактний метод не має тіла, і кожен нащадок зобов'язаний його реалізувати.",
    "Готовий <code>line()</code> у батьківському класі викликає <code>$this-&gt;pay()</code>, а реалізацію бере в нащадка.",
  ],
  "php-trait-tags": [
    "Трейт — це набір методів і властивостей, який підключають у клас рядком <code>use HasTags;</code>: так код використовується повторно без наслідування.",
    "Метод <code>addTag</code> повертає <code>$this</code>, тож виклики можна ланцюжити.",
    "Дублікат відсікайте перевіркою <code>in_array</code> перед додаванням.",
  ],
  "php-override-tax": [
    "Нащадок перевизначає метод тією самою назвою, а <code>total()</code> із батька викликає <code>$this-&gt;tax()</code>, тому він сам підхопить нову версію.",
    "<code>parent::tax()</code> дає значення батьківської реалізації, до якого можна додати своє.",
    "Захищену ціну в нащадках читають як <code>$this-&gt;price</code>.",
  ],
  "php-union-describe": [
    "Union-тип (<code>int|string|null</code>) дозволяє кілька типів, а розрізнити їх допомагають <code>is_int</code>, <code>is_string</code> або <code>match(true)</code>.",
    "Щоб передача <code>1.5</code> справді дала <code>TypeError</code>, перевірте, чи є на початку файла <code>declare(strict_types=1)</code>: інакше PHP тихо приведе число до рядка.",
    "<code>iterable</code> приймає і масив, і будь-який об'єкт, придатний для <code>foreach</code>.",
  ],
  "php-magic-config": [
    "<code>__get</code> спрацьовує, коли читають недоступну властивість, <code>__isset</code> — коли викликають <code>isset()</code> на ній, а <code>__call</code> — коли викликають неіснуючий метод.",
    "У <code>__call</code> з імені <code>getPort</code> відріжте префікс <code>get</code> і зробіть першу літеру малою через <code>lcfirst</code>.",
    "<code>__toString</code> дозволяє виводити об'єкт як рядок.",
  ],
  "php-arrayaccess-cart": [
    "<code>ArrayAccess</code> вимагає чотирьох методів: <code>offsetExists</code>, <code>offsetGet</code>, <code>offsetSet</code>, <code>offsetUnset</code>, а <code>Countable</code> — методу <code>count</code>.",
    "Саме вони викликаються за записами <code>$cart['apple']</code>, <code>isset</code>, <code>unset</code> і <code>count($cart)</code>.",
    "Для відсутнього ключа в <code>offsetGet</code> поверніть <code>0</code>.",
  ],
  "php-closure-counter": [
    "Щоб замикання змінювало захоплену змінну, а не її копію, захопіть її за посиланням: <code>use (&amp;$n)</code>.",
    "Кожен виклик <code>makeCounter</code> створює власну змінну, тож лічильники незалежні.",
    "Стрілкова функція бере зовнішнє значення за значенням, тому підходить лише для читання.",
  ],
  "php-typed-collection": [
    "Докблок <code>@template T</code> нічого не перевіряє під час виконання: це підказка для статичних аналізаторів і IDE.",
    "Реальну перевірку робить <code>instanceof</code> у методі <code>add</code>.",
    "Ім'я класу з рядкової змінної теж можна використовувати в <code>instanceof</code>.",
  ],
  "php-route-attributes": [
    "<code>ReflectionClass</code> дає методи класу, а в кожного методу є <code>getAttributes(Route::class)</code>.",
    "Щоб отримати сам об'єкт атрибута з його аргументами, викличте <code>newInstance()</code>.",
    "Рядки збирайте в масив і склейте через <code>implode</code>.",
  ],
  "php-reflect-ctor": [
    "<code>getConstructor()</code> повертає опис конструктора, а <code>getParameters()</code> — його параметри.",
    "На кожному параметрі <code>getType()</code> дає тип, а <code>isDefaultValueAvailable()</code> підкаже, чи є значення за замовчуванням.",
    "Тип приведіть до рядка, щоб його можна було вивести.",
  ],
  "php-never-intersection": [
    "Тип <code>never</code> означає, що функція ніколи не повертається нормально: вона завжди кидає виняток або завершує програму.",
    "Intersection-тип <code>A&amp;B</code> вимагає, щоб значення одночасно відповідало обом типам.",
    "Вираз <code>new Counter()</code> як значення за замовчуванням параметра дозволений із PHP 8.1.",
  ],
};
