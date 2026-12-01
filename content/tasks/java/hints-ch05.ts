// Підказки до завдань глави 5 курсу Java: показуються згорнутими й відкриваються за кліком. Тут лише напрямок думки, без готового рішення.
export const HINTS_05: Record<string, readonly string[]> = {
  "java-shapes-interface": [
    "Клас реалізує інтерфейс через <code>implements</code> і мусить мати всі його методи з модифікатором <code>public</code>.",
    "Поліморфізм у тому, що цикл викликає <code>area()</code> через тип <code>Shape</code>, а Java сама вибирає версію конкретної фігури.",
    "Площа кола — <code>Math.PI * r * r</code>.",
  ],
  "java-default-methods": [
    "Метод <code>default</code> в інтерфейсі має готову реалізацію, яку клас може успадкувати або перевизначити.",
    "Статичний метод інтерфейсу викликають через ім'я інтерфейсу.",
    "Перевизначений в <code>Email</code> метод має ту саму сигнатуру, але обов'язково з <code>public</code>.",
  ],
  "java-iterable-range": [
    "Цикл for-each працює з будь-яким <code>Iterable</code>, що має метод <code>iterator()</code>.",
    "Ітератор тримає власний стан: <code>hasNext()</code> лише перевіряє й нічого не змінює, а <code>next()</code> повертає поточне значення й зсуває його на крок.",
    "Внутрішній клас бачить поля <code>Range</code>.",
  ],
  "java-sealed-shapes": [
    "У <code>sealed</code>-інтерфейсі компілятор знає всі дозволені типи, тож switch за образцями без <code>default</code> перевіряється на повноту.",
    "Образець має вигляд <code>case Circle c -&gt; ...</code>, а <code>when</code> додає умову.",
    "Гілку з <code>when</code> ставте раніше за загальну гілку цього ж типу.",
  ],
  "java-comparators": [
    "<code>Comparator.comparingInt(...)</code> задає головний ключ, а <code>thenComparing</code> додає другий для рівних.",
    "Для спадання за другим ключем передайте другим аргументом у <code>thenComparing</code> компаратор <code>Comparator.reverseOrder()</code>.",
  ],
  "java-lambdas-basic": [
    "Лямбда реалізує функціональний інтерфейс: ліворуч від <code>-&gt;</code> параметри, праворуч вираз.",
    "Тип змінної визначає, що вона робить: <code>Predicate</code> повертає <code>boolean</code>, <code>Function</code> — результат, <code>BinaryOperator</code> бере два аргументи, <code>Supplier</code> не бере жодного.",
  ],
  "java-function-compose": [
    "<code>f.andThen(g)</code> спершу застосовує <code>f</code>, а потім <code>g</code> до її результату, тож порядок у ланцюжку має значення.",
    "Посилання <code>String::trim</code> — це скорочений запис лямбди <code>s -&gt; s.trim()</code>.",
    "<code>Predicate.not</code> обертає предикат у його заперечення.",
  ],
  "java-generic-box": [
    "Параметри типу <code>A</code> і <code>B</code> пишуть у кутових дужках після імені класу, а <code>swap()</code> створює новий <code>Pair</code> з поміняними типами.",
    "Для <code>firstOrDefault</code> оголосіть параметр типу перед типом результату: <code>&lt;T&gt; T firstOrDefault(...)</code>.",
  ],
  "java-generic-bounds": [
    "<code>T extends Comparable&lt;T&gt;</code> дозволяє викликати <code>compareTo</code> для елементів.",
    "Правило PECS: із <code>? extends</code> читають, а до <code>? super</code> додають.",
    "Тому <code>sum</code> бере <code>doubleValue()</code> елементів, а <code>fillInts</code> лише додає числа.",
  ],
  "java-result-cache": [
    "Для switch за образцями розберіть обидва варіанти <code>Result</code>: успіх і помилку.",
    "Рядок із цифр перед перетворенням перевірте, наприклад, регулярним виразом <code>\\d+</code>.",
    "<code>computeIfAbsent</code> викликає завантажувач лише тоді, коли ключа немає, тож лічильник завантажень збільшуйте всередині нього.",
  ],
  "java-erasure-factory": [
    "Через стирання типів у <code>new T()</code> під час виконання немає відомостей про <code>T</code>, тому об'єкти створюють через <code>Supplier</code>: <code>factory.get()</code>.",
    "Цикл від 0 до <code>n - 1</code> збирає результати в список.",
    "Кожен виклик <code>get()</code> дає окремий об'єкт.",
  ],
  "java-reflection-inspect": [
    "<code>getDeclaredFields()</code> повертає всі поля, зокрема приватні, але читати їх можна лише після <code>setAccessible(true)</code>.",
    "Значення поля дає <code>field.get(o)</code>.",
    "Порядок полів не гарантований, тому список сортують перед виведенням.",
  ],
};
