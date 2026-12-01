// Підказки до завдань глави 5 курсу TypeScript: показуються згорнутими й відкриваються за кліком. Тут лише напрямок думки, без готового рішення.
export const HINTS_05: Record<string, readonly string[]> = {
  "ts-generics": [
    "Параметр типу оголошують у кутових дужках одразу після імені функції: <code>function firstItem&lt;T&gt;(...)</code>. Далі <code>T</code> можна вживати в типах параметрів і результату як звичайний тип.",
    "Для <code>firstItem</code> елемент має тип <code>T</code>, а результат може бути й порожнім: <code>T | undefined</code>. Пара в <code>swap</code> має тип <code>[T, T]</code>, і результат теж.",
  ],
  "ts-constraints": [
    "Обмеження <code>T extends { length: number }</code> каже, що підійде будь-який тип з полем <code>length</code>. Тоді в тілі функції можна читати <code>a.length</code> і порівнювати довжини, а результат зберігає точний тип <code>T</code>.",
    "Для <code>findById</code> обмеження таке саме, але для поля <code>id</code>. У <code>sumBy</code> обмеження не потрібне: функція, яку ви отримуєте, сама дістає число з елемента.",
  ],
  "ts-generic-classes": [
    "Параметр типу класу пишуть біля його імені: <code>class Stack&lt;T&gt;</code>. Приватний масив матиме тип <code>T[]</code>, а методи працюватимуть з <code>T</code>.",
    "<code>pop</code> і <code>peek</code> повертають <code>T | undefined</code>, бо стек може бути порожнім. Для цього зручні <code>pop()</code> і <code>at(-1)</code> з масиву. Геттер <code>size</code> повертає довжину масиву.",
  ],
  "ts-multi-generics": [
    "Параметрів типу може бути кілька через кому. У <code>mapArray</code> один тип описує елементи на вході, а другий на виході, тож функція-перетворювач переводить <code>T</code> у <code>U</code>.",
    "Тип за замовчуванням пишуть після знака рівності: <code>B = A</code> означає «якщо другого аргументу немає, візьми перший». У <code>zip</code> поєднуйте елементи за однаковим індексом.",
  ],
  "ts-keyof": [
    "Оператор <code>typeof</code> у позиції типу бере тип значення, а <code>keyof</code> з цього типу робить об'єднання назв полів. Разом <code>keyof typeof config</code> дають <code>\"host\" | \"port\" | \"debug\"</code>.",
    "<code>Object.keys</code> повертає <code>string[]</code>, а вам потрібен тип <code>(keyof T)[]</code>. Тут знадобиться приведення типу <code>as</code>, бо TypeScript не знає, що ключі точно відповідають <code>T</code>.",
  ],
  "ts-get-prop": [
    "Обмеження <code>K extends keyof T</code> дозволяє передати лише назву існуючого поля, а тип результату <code>T[K]</code> — це тип саме цього поля.",
    "<code>pluck</code> проходить усі елементи й для кожного бере поле за ключем (<code>item[key]</code>), тому результат має тип <code>T[K][]</code>.",
  ],
  "ts-utility-types": [
    "<code>Omit&lt;User, \"password\"&gt;</code> бере всі поля крім названих, а <code>Pick&lt;User, \"id\" | \"name\"&gt;</code> лише названі. <code>Partial&lt;User&gt;</code> робить усі поля необов'язковими.",
    "Прибрати поле з об'єкта зручно деструктуризацією з rest: витягніть <code>password</code> окремо, а решту поверніть. Зміни накладайте через spread, і вихідний користувач не змінюється.",
  ],
  "ts-satisfies": [
    "Анотація <code>Record&lt;string, Theme&gt;</code> розширює тип змінної до «будь-який рядковий ключ», тому <code>themes.ligth</code> компілюється. Оператор <code>satisfies</code> лише перевіряє відповідність, не розширюючи тип.",
    "Запишіть <code>satisfies Record&lt;string, Theme&gt;</code> після літерала об'єкта, без анотації змінної. Після цього компілятор знає точні ключі, і друкарська помилка у <code>ligth</code> стане помилкою компіляції.",
  ],
  "ts-mapped": [
    "Відображений тип проходить по всіх ключах: <code>{ [K in keyof T]: ... }</code>. У правій частині ви описуєте, у що перетворюється значення кожного поля <code>T[K]</code>.",
    "<code>Nullable</code> додає до типу поля <code>| null</code>, а <code>Getters</code> замінює поле на функцію без аргументів, що повертає <code>T[K]</code>. У <code>makeGetters</code> для кожного ключа створіть стрілкову функцію, яка читає це поле.",
  ],
  "ts-conditional": [
    "Умовний тип має вигляд <code>T extends U ? X : Y</code>. Для <code>Flatten</code> перевірте, чи <code>T</code> є масивом, і тоді візьміть тип елемента, наприклад через <code>T[number]</code>, а інакше поверніть сам <code>T</code>.",
    "У <code>compact</code> пройдіть масив і додавайте лише ті елементи, які не дорівнюють ні <code>null</code>, ні <code>undefined</code>. Після такої перевірки TypeScript сам зрозуміє, що тип звузився до <code>NonNullable</code>.",
  ],
  "ts-infer": [
    "Ключове слово <code>infer</code> дає змогу «витягти» частину типу в умові: <code>T extends (infer U)[] ? U : never</code> каже «якщо це масив чогось, то це щось і є результат».",
    "Для <code>ReturnOf</code> зіставте <code>T</code> із функцією, чий результат позначено через <code>infer R</code>. Для <code>FirstArg</code> зіставте з функцією, чий перший параметр позначено через <code>infer</code>, а решту параметрів можна не називати.",
  ],
  "ts-template-types": [
    "Шаблонні літеральні типи пишуть так само, як рядки в зворотних лапках: <code>`on${Capitalize&lt;T&gt;}`</code>. Допоміжний тип <code>Capitalize</code> робить першу літеру великою.",
    "Щоб перейменувати ключі у відображеному типі, додайте <code>as</code> після <code>in keyof T</code> і запишіть новий ключ шаблоном із префіксом <code>get</code>. Оскільки <code>K</code> може бути не лише рядком, обмежте його перетином з <code>string</code>.",
  ],
};
