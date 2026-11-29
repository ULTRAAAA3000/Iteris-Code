// Глава 12 «Проєкти» (уроки 106–110). Тексти українською; у p, easy, note, work, tasks дозволені лише теги code, b, i, а < > & екрануємо.
const raw = String.raw;

export const LESSONS_12 = [
  {
    t: "Проєкт: аналіз тексту",
    ch: "Проєкти",
    easy: "Перший проєкт курсу це маленька програма, що читає текст і розповідає про нього: скільки слів і речень, яке слово найдовше, які слова трапляються найчастіше. Вона складається з кількох чистих функцій, які легко перевірити окремо.",
    p: [
      "Проєкт добре починати з <b>розбиття на кроки</b>. Аналіз тексту це конвеєр: розбити текст на слова (токенізація), порахувати частоти, прибрати службові слова, відсортувати, порахувати речення, зібрати підсумок. Кожен крок це окрема функція зі зрозумілим входом і виходом, без побічних ефектів. Така структура дозволяє тестувати кроки по одному й міняти їх незалежно.",
      "Токенізація визначає якість усього решту. Слова можуть містити апостроф, дефіс і літери будь-якої мови, тому клас <code>\\w</code> не годиться: він не знає кирилиці. Регулярний вираз із прапорцем <code>u</code> і класом <code>\\p{L}</code> знаходить літери будь-якого алфавіту, а додаткова група дозволяє апостроф і дефіс усередині слова. Перед розбором текст зводять до нижнього регістру, щоб «Дім» і «дім» були одним словом.",
      "Для частот природний вибір це <code>Map&lt;string, number&gt;</code>: ключ слово, значення кількість. Під час проходу по словах кожне збільшує свій лічильник, а службові слова (стоп-слова, як «і», «це», «той») пропускаються. Не забувайте, що <code>map.get</code> повертає <code>number | undefined</code>, тож перед додаванням потрібне значення за замовчуванням: <code>(freq.get(w) ?? 0) + 1</code>.",
      "Топ слів вимагає <b>детермінованого сортування</b>: за спаданням частоти, а при однаковій частоті за алфавітом із правилами української мови (<code>localeCompare</code> з мовою <code>uk</code>). Без другого критерію порядок слів з однаковою частотою залежить від порядку вставки, і тести стають крихкими. Результат зручно описати кортежем <code>[слово, кількість]</code>, а обмежити кількість методом <code>slice</code>.",
      "Підрахунок речень простий, але з нюансами: речення закінчуються крапкою, знаком оклику, питання чи трикрапкою, і кілька знаків підряд це один кінець. Розбиття за класом цих символів дає порожні шматки (наприклад, після останньої крапки), тому їх відфільтровують. Порожній текст має давати нуль речень і нуль слів, без винятків і без <code>NaN</code> у середній довжині слова.",
      "Підсумок збирає все в один об'єкт-звіт зі своїм типом: кількість слів і унікальних слів, речення, найдовше слово, середня довжина і топ. Середню довжину округлюють до одного знака для виведення, але рахують точно. Форматування звіту відокремте від обчислень: тоді функція <code>analyze</code> лишається чистою, а друкує її результат інший код. Це знайомий принцип розділення відповідальностей.",
      "Як перевіряти проєкт? Беріть невеликі тексти з відомою відповіддю й порівнюйте кожен крок: токени, частоти, топ, речення. Додайте крайні випадки: порожній рядок, текст без розділових знаків, слово з апострофом, великі літери. Далі можна розвивати: підтримка кількох мов, біграми (пари слів), пошук слів за префіксом, вивід гістограми. Усе це лише нові чисті функції поверх готового конвеєра.",
    ],
    code: [
      raw`function tokenize(text: string): string[] {
  return text.toLowerCase().match(/\p{L}[\p{L}'’-]*/gu) ?? [];
}

const words = tokenize("Мова — це дім людини. Дім будують із слів!");
console.log(words);
console.log(words.length, new Set(words).size);
`,
      raw`function tokenize(text: string): string[] {
  return text.toLowerCase().match(/\p{L}[\p{L}'’-]*/gu) ?? [];
}

function wordFrequency(words: string[], stopWords: Set<string>): Map<string, number> {
  const frequency = new Map<string, number>();
  for (const word of words) {
    if (stopWords.has(word)) {
      continue;
    }
    frequency.set(word, (frequency.get(word) ?? 0) + 1);
  }
  return frequency;
}

function topWords(frequency: Map<string, number>, limit: number): Array<[string, number]> {
  return [...frequency.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "uk"))
    .slice(0, limit);
}

const frequency = wordFrequency(tokenize("слово дім слово береже дім береже мова"), new Set(["мова"]));
console.log(topWords(frequency, 3));
`,
      raw`function sentenceCount(text: string): number {
  return text.split(/[.!?…]+/).filter((part) => part.trim() !== "").length;
}

console.log(sentenceCount("Один. Два! Три?.."), sentenceCount(""), sentenceCount("Без крапки"));
`,
      raw`// не компілюється: map.get повертає number | undefined, а не number
const frequency = new Map<string, number>([["дім", 4]]);
const count: number = frequency.get("дім");
console.log(count);
`,
      raw`function tokenize(text: string): string[] {
  return text.toLowerCase().match(/\p{L}[\p{L}'’-]*/gu) ?? [];
}

console.log(tokenize("Пам'ять і п’ять-шість"));
console.log("привіт world".match(/\w+/g));
`,
    ],
    note: "Проєкт це конвеєр чистих функцій: токенізація, частоти, топ, речення, підсумок. Для кирилиці беріть <code>\\p{L}</code> із прапорцем <code>u</code>, а топ сортуйте за частотою та алфавітом, щоб результат був детермінованим.",
    work: "Аналіз тексту лежить в основі пошукових систем, перевірки дублікатів, підказок і статистики для авторів. Такий проєкт показує, як із кількох простих функцій зібрати корисну програму й перевірити кожен її крок окремо.",
    tasks: [
      "Чому для кирилиці в токенізації використовують <code>\\p{L}</code> із прапорцем <code>u</code>, а не <code>\\w</code>?",
      "Навіщо в топі слів потрібен другий критерій сортування за алфавітом?",
    ],
  },
  {
    t: "Проєкт: сховище задач",
    ch: "Проєкти",
    easy: "Другий проєкт збирає разом шари, залежності й помилки як значення: сервіс керує задачами, не знаючи, де вони зберігаються й який зараз час. Те й інше йому видають ззовні, тому все легко перевіряється.",
    p: [
      "Сховище задач це типова навчальна програма, що об'єднує ідеї кількох розділів. Тут є <b>домен</b> (задача з назвою, датою створення й датою виконання), <b>порт</b> (інтерфейс репозиторію), <b>інфраструктура</b> (реалізація в пам'яті), <b>сценарії</b> (додати, виконати, показати, порахувати) та <b>залежності</b> (репозиторій і годинник), які сервіс отримує в конструкторі.",
      "Спершу визначте типи. Задача має <code>id</code>, <code>title</code>, <code>createdAt</code> і <code>completedAt</code>, що дорівнює <code>null</code>, поки задачу не виконано. Дати зберігаємо рядками у форматі ISO (перші десять символів <code>toISOString()</code>): їх легко порівнювати й виводити. Для результатів операцій використовуємо тип <code>Result</code>, з розділу про помилки: успіх зі значенням або помилка з текстом.",
      "Правила домену записують явно. Назва не може бути порожньою після обрізання пробілів. Серед <i>невиконаних</i> задач не повинно бути двох з однаковою назвою без урахування регістру: після виконання назву можна використати знову. Виконати можна лише існуючу задачу, і лише один раз. Кожне порушення дає окрему зрозумілу помилку, яку показують користувачу.",
      "Час це залежність. Сервіс не викликає <code>new Date()</code>, а питає <code>clock.now()</code>. У бойовому коді годинник справжній, а в тесті повертає фіксовану дату, і дата створення чи виконання в перевірках передбачувана. Саме так тестувати код, що залежить від часу, не вдаючись до очікування чи нестабільних порівнянь.",
      "Репозиторій приховує зберігання й віддає копії записів, як у розділі про архітектуру. Сервіс не змінює об'єкти напряму: щоб виконати задачу, він викликає <code>update</code> з потрібними полями. Завдяки цьому стан змінюється лише в одному місці, а помилки через спільні посилання не виникають. Лічильник ідентифікаторів живе в репозиторії й не повторює номери після видалень.",
      "Статистика це чиста обчислювальна функція над списком: усього, виконано, відкрито й відсоток виконаних. Відсоток округлюють до цілого, а при порожньому списку повертають нуль, а не <code>NaN</code>, який виникає при діленні нуля на нуль. Така тонкість легко пропускається, тому її обов'язково перевіряють окремим випадком у тестах.",
      "Перевіряйте проєкт сценарієм: додати кілька задач, спробувати порожню назву й дублікат, виконати задачу двічі й неіснуючу, показати відкриті та виконані, перевірити статистику. Далі можна розширювати: теги, терміни виконання, видалення, збереження у файл через інший репозиторій. Завдяки шарам усі ці зміни торкаються лише одного місця, а решта програми лишається незмінною.",
    ],
    code: [
      raw`type Result<T> = { ok: true; value: T } | { ok: false; error: string };

interface Task {
  id: number;
  title: string;
  createdAt: string;
  completedAt: string | null;
}

interface Clock {
  now(): Date;
}

function addTask(existing: Task[], title: string, clock: Clock): Result<Task> {
  const clean = title.trim();
  if (clean === "") {
    return { ok: false, error: "назва порожня" };
  }
  if (existing.some((task) => task.completedAt === null && task.title.toLowerCase() === clean.toLowerCase())) {
    return { ok: false, error: "така задача вже є" };
  }
  const createdAt = clock.now().toISOString().slice(0, 10);
  return { ok: true, value: { id: existing.length + 1, title: clean, createdAt, completedAt: null } };
}

const clock: Clock = { now: () => new Date("2024-03-15T10:00:00Z") };
const tasks: Task[] = [];
for (const title of ["  Купити хліб ", "   ", "купити ХЛІБ"]) {
  const result = addTask(tasks, title, clock);
  if (result.ok) {
    tasks.push(result.value);
    console.log("ok", result.value.id, result.value.title, result.value.createdAt);
  } else {
    console.log("помилка:", result.error);
  }
}
`,
      raw`type Result<T> = { ok: true; value: T } | { ok: false; error: string };

interface Task {
  id: number;
  title: string;
  completedAt: string | null;
}

function complete(tasks: Task[], id: number, today: string): Result<Task> {
  const task = tasks.find((candidate) => candidate.id === id);
  if (!task) {
    return { ok: false, error: "задачу " + id + " не знайдено" };
  }
  if (task.completedAt !== null) {
    return { ok: false, error: "задача " + id + " вже виконана" };
  }
  return { ok: true, value: { ...task, completedAt: today } };
}

const tasks: Task[] = [{ id: 2, title: "Вивчити TypeScript", completedAt: null }];
console.log(complete(tasks, 2, "2024-03-17"));
console.log(complete(tasks, 9, "2024-03-17"));
console.log(complete([{ id: 2, title: "x", completedAt: "2024-03-16" }], 2, "2024-03-17"));
`,
      raw`interface Task {
  completedAt: string | null;
}

function stats(tasks: Task[]): { total: number; done: number; open: number; percent: number } {
  const done = tasks.filter((task) => task.completedAt !== null).length;
  return {
    total: tasks.length,
    done,
    open: tasks.length - done,
    percent: tasks.length === 0 ? 0 : Math.round((done / tasks.length) * 100),
  };
}

console.log(stats([]));
console.log(stats([{ completedAt: "2024-03-17" }, { completedAt: null }, { completedAt: null }]));
`,
      raw`// не компілюється: до value можна звертатися лише після перевірки ok
type Result<T> = { ok: true; value: T } | { ok: false; error: string };

declare function addTask(title: string): Result<{ id: number }>;

const result = addTask("хліб");
console.log(result.value.id);
`,
      raw`console.log(Math.round((1 / 3) * 100), Math.round((2 / 3) * 100));
console.log(0 / 0, Number.isNaN(0 / 0));

const total = 0;
const percent = total === 0 ? 0 : Math.round((1 / total) * 100);
console.log("з перевіркою:", percent);
`,
    ],
    note: "У проєкті зустрічаються шари, залежності й помилки як значення: домен з правилами, порт-репозиторій, сервіс із годинником у конструкторі. Правила пишіть явно, час беріть із залежності, а статистику захищайте від ділення на нуль.",
    work: "Менеджери задач, списки справ і прості CRM побудовані саме так. Розділення шарів дозволяє замінити сховище, а чіткі правила й результати без винятків роблять поведінку зрозумілою для користувача й надійною для тестів.",
    tasks: [
      "Чому сервіс не повинен викликати <code>new Date()</code>, а має брати час із залежності?",
      "Що станеться з відсотком виконаних, якщо задач нема взагалі, і як цього уникнути?",
    ],
  },
  {
    t: "Проєкт: токенайзер і калькулятор",
    ch: "Проєкти",
    easy: "Калькулятор, що вміє дужки й пріоритет операцій, це класична задача про розбір мови. Спершу текст розбивають на токени, потім рекурсивно розбирають за граматикою й одразу обчислюють результат.",
    p: [
      "Вираз на кшталт «2 * (3 + 4) - 5» для програми це просто рядок символів. Щоб його обчислити, потрібні два кроки. <b>Токенізація</b> (лексичний аналіз) розбиває рядок на осмислені шматки: числа, оператори, дужки. <b>Розбір</b> (синтаксичний аналіз) визначає, як ці токени пов'язані: що кому «належить» і в якому порядку обчислювати. Так працюють калькулятори, компілятори й інтерпретатори.",
      "Токен описується типом і значенням, а для повідомлень про помилки й позицією в рядку: <code>{ type: 'number', text: '3.5', pos: 4 }</code>. Токенайзер проходить рядок символ за символом: пробіли пропускає, цифри й крапку збирає в число, символи <code>+ - * /</code> і дужки перетворює на окремі токени, а будь-який інший символ це помилка з указанням позиції. Тип токена зручно задати літеральним об'єднанням.",
      "Пріоритет операцій задають <b>граматикою</b>: вираз це доданки через плюс чи мінус, доданок це множники через множення чи ділення, множник це число, унарний мінус перед множником або вираз у дужках. Кожному правилу відповідає функція, що викликає функції нижчого рівня: <code>expression</code> викликає <code>term</code>, <code>term</code> викликає <code>factor</code>. Нижчі рівні зв'язують сильніше, тому множення виконується раніше за додавання.",
      "Такий підхід називають <b>рекурсивним спуском</b>. Дужки працюють завдяки рекурсії: коли <code>factor</code> зустрічає «(», він викликає <code>expression</code> для внутрішньої частини, а потім очікує «)». Лівоасоціативність (<code>10 - 3 - 2</code> дорівнює 5, а не 9) забезпечує цикл у <code>expression</code>: він накопичує результат зліва направо, а не викликає себе рекурсивно для правої частини.",
      "Помилки це частина продукту. Калькулятор має по-різному реагувати на «1 / 0» (ділення на нуль), «2 +» (несподіваний кінець виразу), «(1 + 2» (немає закритої дужки), «3 $ 4» (невідомий символ на позиції 2) і «2 3» (зайвий токен). Внутрішньо зручно кидати власний клас помилки, а на межі <code>calculate</code> ловити його й повертати <code>Result</code>, щоб назовні не проходили винятки.",
      "Типові пастки: число з двома крапками (<code>1.2.3</code>) проходить токенізацію як один токен, і лише перетворення <code>Number</code> видасть <code>NaN</code>, тому перевіряйте його; унарний мінус стоїть перед множником і може повторюватися (<code>--4</code>); порожній вираз і вираз із самими пробілами також несподіваний кінець. Позиції в повідомленнях рахуйте від нуля, послідовно, і одним правилом.",
      "Перевіряйте проєкт таблицею виразів: прості, зі змішаними пріоритетами, з дужками, з унарним мінусом, з дробами та з усіма видами помилок. Далі легко розширити: оператор піднесення до степеня з правою асоціативністю, функції на кшталт <code>sqrt</code>, змінні, запам'ятовування результатів. Принцип розбору однаковий для будь-якої мови, а ви тепер розумієте, як він працює зсередини.",
    ],
    code: [
      raw`interface Token {
  type: "number" | "op" | "lparen" | "rparen";
  text: string;
  pos: number;
}

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < source.length) {
    const ch = source[i];
    if (ch === " ") {
      i++;
    } else if (/[0-9.]/.test(ch)) {
      const start = i;
      while (i < source.length && /[0-9.]/.test(source[i])) {
        i++;
      }
      tokens.push({ type: "number", text: source.slice(start, i), pos: start });
    } else if ("+-*/".includes(ch)) {
      tokens.push({ type: "op", text: ch, pos: i++ });
    } else if (ch === "(") {
      tokens.push({ type: "lparen", text: ch, pos: i++ });
    } else if (ch === ")") {
      tokens.push({ type: "rparen", text: ch, pos: i++ });
    } else {
      throw new Error("неочікуваний символ " + ch + " на позиції " + i);
    }
  }
  return tokens;
}

console.log(tokenize("2 * (3.5 + 4)").map((token) => token.type + ":" + token.text).join(" "));
`,
      raw`interface Token {
  type: "number" | "op" | "lparen" | "rparen";
  text: string;
  pos: number;
}

class CalcError extends Error {}

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < source.length) {
    const ch = source[i];
    if (ch === " ") {
      i++;
    } else if (/[0-9.]/.test(ch)) {
      const start = i;
      while (i < source.length && /[0-9.]/.test(source[i])) {
        i++;
      }
      tokens.push({ type: "number", text: source.slice(start, i), pos: start });
    } else if ("+-*/".includes(ch)) {
      tokens.push({ type: "op", text: ch, pos: i++ });
    } else if (ch === "(") {
      tokens.push({ type: "lparen", text: ch, pos: i++ });
    } else if (ch === ")") {
      tokens.push({ type: "rparen", text: ch, pos: i++ });
    } else {
      throw new CalcError("неочікуваний символ " + ch + " на позиції " + i);
    }
  }
  return tokens;
}

class Parser {
  private index = 0;

  constructor(private tokens: Token[]) {}

  private peek(): Token | undefined {
    return this.tokens[this.index];
  }

  parse(): number {
    const value = this.expression();
    const extra = this.peek();
    if (extra) {
      throw new CalcError("зайвий токен " + extra.text + " на позиції " + extra.pos);
    }
    return value;
  }

  private expression(): number {
    let value = this.term();
    for (let t = this.peek(); t && t.type === "op" && (t.text === "+" || t.text === "-"); t = this.peek()) {
      this.index++;
      const right = this.term();
      value = t.text === "+" ? value + right : value - right;
    }
    return value;
  }

  private term(): number {
    let value = this.factor();
    for (let t = this.peek(); t && t.type === "op" && (t.text === "*" || t.text === "/"); t = this.peek()) {
      this.index++;
      const right = this.factor();
      if (t.text === "/" && right === 0) {
        throw new CalcError("ділення на нуль");
      }
      value = t.text === "*" ? value * right : value / right;
    }
    return value;
  }

  private factor(): number {
    const t = this.peek();
    if (!t) {
      throw new CalcError("неочікуваний кінець виразу");
    }
    this.index++;
    if (t.type === "number") {
      const n = Number(t.text);
      if (Number.isNaN(n)) {
        throw new CalcError("некоректне число " + t.text);
      }
      return n;
    }
    if (t.type === "op" && t.text === "-") {
      return -this.factor();
    }
    if (t.type === "lparen") {
      const inner = this.expression();
      const close = this.peek();
      if (!close || close.type !== "rparen") {
        throw new CalcError("очікувалась )");
      }
      this.index++;
      return inner;
    }
    throw new CalcError("неочікуваний токен " + t.text + " на позиції " + t.pos);
  }
}

function calculate(source: string): string {
  try {
    return String(new Parser(tokenize(source)).parse());
  } catch (error) {
    if (error instanceof CalcError) {
      return "помилка: " + error.message;
    }
    throw error;
  }
}

for (const expression of ["1 + 2 * 3", "(1 + 2) * 3", "10 - 3 - 2", "-3 + 5", "1 / 0", "(1 + 2", "3 $ 4"]) {
  console.log(expression, "=", calculate(expression));
}
`,
      raw`const numbers = [10, 3, 2];

let wrong = numbers[numbers.length - 1];
for (let i = numbers.length - 2; i >= 0; i--) {
  wrong = numbers[i] - wrong;
}

let right = numbers[0];
for (let i = 1; i < numbers.length; i++) {
  right = right - numbers[i];
}

console.log("правоасоціативно (хибно):", wrong);
console.log("лівоасоціативно (правильно):", right);
`,
      raw`// не компілюється: поле value є лише в токені-числі, тому спершу потрібно звузити тип
type Token = { type: "number"; value: number } | { type: "op"; op: string };

function valueOf(token: Token): number {
  return token.value;
}

console.log(valueOf({ type: "number", value: 5 }));
`,
    ],
    note: "Калькулятор складається з токенайзера й розбору рекурсивним спуском: <code>expression</code>, <code>term</code>, <code>factor</code>. Пріоритет задає вкладеність функцій, лівоасоціативність цикл, а помилки з позицією перетворюються на <code>Result</code> на межі.",
    work: "Розбір виразів потрібен у калькуляторах, формулах таблиць, фільтрах пошуку, мовах конфігурації й шаблонізаторах. Рекурсивний спуск простий для написання й розуміння, а помилки з позицією допомагають користувачам швидко знаходити описки.",
    tasks: [
      "Чим токенізація відрізняється від розбору і навіщо потрібні обидва кроки?",
      "Чому лівоасоціативність забезпечується циклом, а не рекурсивним викликом для правої частини?",
    ],
  },
  {
    t: "Проєкт: query builder на типах",
    ch: "Проєкти",
    adv: true,
    easy: "Query builder це конструктор запитів: ви збираєте запит із цеглинок («де», «сортувати», «обмежити», «вибрати поля»), а типи не дозволяють звернутися до неіснуючого поля й самі виводять форму результату.",
    p: [
      "Запити до даних зазвичай складають із кроків: відфільтрувати, відсортувати, обмежити кількість, вибрати поля. Рядкові запити, як-от SQL у лапках, компілятор не перевіряє: помилка в назві поля проявляється лише під час виконання. <b>Query builder</b> це бібліотека, що дозволяє збирати запит викликами методів, і тоді типи можуть перевіряти назви полів та типи значень ще до запуску.",
      "Основна ідея: builder узагальнений за типом рядка даних <code>Query&lt;T&gt;</code>. Метод <code>where&lt;K extends keyof T&gt;(field: K, op, value: T[K])</code> приймає лише існуючі поля, а значення мусить мати тип цього поля. Виклик з віком і рядком «двадцять» не скомпілюється, бо вік це число. Підказки редактора пропонують назви полів автоматично, і друкарські помилки зникають.",
      "<b>Незмінність</b>. Кожен метод повертає <i>новий</i> запит, не змінюючи поточного. Тоді базовий запит можна використати повторно для кількох гілок: від спільного запиту «дорослі» окремо будуються «дорослі з Києва» й «дорослі з Львова», і вони не заважають одне одному. Мутабельний builder, що змінює себе, породжує помилки, коли спільний запит «забруднюється» чужими умовами.",
      "Вибір полів змінює тип результату. Метод <code>select&lt;K extends keyof T&gt;(...fields: K[])</code> повертає <code>Query&lt;T, Pick&lt;T, K&gt;&gt;</code>: другий параметр типу описує форму рядка результату. Після вибору імені й віку метод <code>run()</code> повертає масив об'єктів лише з цими полями, і звернення до решти полів не скомпілюється. Це приклад того, як тип «тече» по ланцюжку викликів.",
      "Виконання. У навчальній версії запит виконується над масивом у пам'яті: <code>filter</code> за всіма умовами, <code>sort</code> за всіма сортуваннями (за першою, потім за другою при рівності), <code>slice</code> за ліміт, а потім вибір полів. Порядок важливий і збігається з порядком із уроку про пагінацію: фільтр, сортування, нарізання. Той самий інтерфейс можна було б реалізувати генерацією SQL, не змінюючи код, що викликає builder.",
      "Типи не вирішують усе. Оператори порівняння <code>&gt;</code> і <code>&lt;</code> мають зміст лише для чисел, рядків і дат, а для булевих значень чи об'єктів безглузді. Суворіший builder обмежує дозволені оператори залежно від типу поля. Також у реалізації часто потрібні приведення <code>as</code>, бо компілятор не бачить зв'язку між динамічним іменем поля та типом значення. Це допустимо, поки зовнішній інтерфейс лишається безпечним.",
      "Чому це варто вміти? Подібні конструктори запитів лежать в основі ORM, бібліотек роботи з таблицями, фільтрів в інтерфейсах. Вправа поєднує кілька ідей курсу: узагальнення з <code>keyof</code>, індексований доступ <code>T[K]</code>, утилітарний тип <code>Pick</code>, незмінність і виконання над даними. Для самостійної роботи: <code>offset</code>, групування, умови з «або», окремі типи операторів для чисел і рядків.",
    ],
    code: [
      raw`type Op = "=" | "!=" | ">" | ">=" | "<" | "<=";

function test(op: Op, a: unknown, b: unknown): boolean {
  if (op === "=") {
    return a === b;
  }
  if (op === "!=") {
    return a !== b;
  }
  const x = a as number;
  const y = b as number;
  switch (op) {
    case ">":
      return x > y;
    case ">=":
      return x >= y;
    case "<":
      return x < y;
    default:
      return x <= y;
  }
}

class Query<T, R = T> {
  private constructor(
    private rows: readonly T[],
    private filters: Array<(row: T) => boolean>,
    private sorts: Array<(a: T, b: T) => number>,
    private max: number | null,
    private fields: Array<keyof T> | null,
  ) {}

  static from<T>(rows: readonly T[]): Query<T> {
    return new Query<T>(rows, [], [], null, null);
  }

  where<K extends keyof T>(field: K, op: Op, value: T[K]): Query<T, R> {
    return new Query<T, R>(this.rows, [...this.filters, (row) => test(op, row[field], value)], this.sorts, this.max, this.fields);
  }

  orderBy<K extends keyof T>(field: K, direction: "asc" | "desc" = "asc"): Query<T, R> {
    const sign = direction === "asc" ? 1 : -1;
    const compare = (a: T, b: T): number => sign * (a[field] < b[field] ? -1 : a[field] > b[field] ? 1 : 0);
    return new Query<T, R>(this.rows, this.filters, [...this.sorts, compare], this.max, this.fields);
  }

  limit(count: number): Query<T, R> {
    return new Query<T, R>(this.rows, this.filters, this.sorts, count, this.fields);
  }

  select<K extends keyof T>(...fields: K[]): Query<T, Pick<T, K>> {
    return new Query<T, Pick<T, K>>(this.rows, this.filters, this.sorts, this.max, fields);
  }

  run(): R[] {
    let result = this.rows.filter((row) => this.filters.every((filter) => filter(row)));
    result = [...result].sort((a, b) => {
      for (const sort of this.sorts) {
        const order = sort(a, b);
        if (order !== 0) {
          return order;
        }
      }
      return 0;
    });
    if (this.max !== null) {
      result = result.slice(0, this.max);
    }
    const fields = this.fields;
    return result.map((row) => {
      if (!fields) {
        return row as unknown as R;
      }
      const picked: Partial<T> = {};
      for (const field of fields) {
        picked[field] = row[field];
      }
      return picked as unknown as R;
    });
  }
}

interface Person {
  id: number;
  name: string;
  age: number;
  city: string;
}

const people: Person[] = [
  { id: 1, name: "Олена", age: 31, city: "Київ" },
  { id: 2, name: "Ігор", age: 25, city: "Львів" },
  { id: 3, name: "Марія", age: 42, city: "Київ" },
  { id: 4, name: "Петро", age: 19, city: "Одеса" },
];

console.log(Query.from(people).where("city", "=", "Київ").orderBy("age", "desc").select("name", "age").run());
console.log(Query.from(people).where("age", ">=", 20).orderBy("name").limit(2).run().map((person) => person.id));
`,
      raw`// не компілюється: невідоме поле, значення неправильного типу і звернення до поля поза вибіркою
interface Person {
  id: number;
  name: string;
  age: number;
}

declare class Query<T, R = T> {
  static from<T>(rows: readonly T[]): Query<T>;
  where<K extends keyof T>(field: K, op: "=" | ">", value: T[K]): Query<T, R>;
  select<K extends keyof T>(...fields: K[]): Query<T, Pick<T, K>>;
  run(): R[];
}

declare const people: Person[];

Query.from(people).where("salary", ">", 10);
Query.from(people).where("age", ">", "двадцять");
console.log(Query.from(people).select("name").run()[0].age);
`,
      raw`// лише компіляція: тип результату виводиться з вибраних полів
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;

interface Person {
  id: number;
  name: string;
  age: number;
}

declare class Query<T, R = T> {
  static from<T>(rows: readonly T[]): Query<T>;
  select<K extends keyof T>(...fields: K[]): Query<T, Pick<T, K>>;
  run(): R[];
}

declare const people: Person[];

const picked = Query.from(people).select("name", "age").run();
const everything = Query.from(people).run();

type _t1 = Expect<Equal<typeof picked, Array<{ name: string; age: number }>>>;
type _t2 = Expect<Equal<(typeof picked)[number]["name"], string>>;
type _t3 = Expect<Equal<typeof everything, Person[]>>;
`,
      raw`class MutableFilter {
  private conditions: string[] = [];

  where(condition: string): this {
    this.conditions.push(condition);
    return this;
  }

  describe(): string {
    return this.conditions.join(" І ");
  }
}

class ImmutableFilter {
  constructor(private conditions: string[] = []) {}

  where(condition: string): ImmutableFilter {
    return new ImmutableFilter([...this.conditions, condition]);
  }

  describe(): string {
    return this.conditions.join(" І ");
  }
}

const mutableBase = new MutableFilter().where("вік >= 18");
mutableBase.where("місто = Київ");
const mutableLviv = mutableBase.where("місто = Львів");
console.log("мутабельний:", mutableLviv.describe());

const immutableBase = new ImmutableFilter().where("вік >= 18");
immutableBase.where("місто = Київ");
const immutableLviv = immutableBase.where("місто = Львів");
console.log("незмінний:", immutableLviv.describe());
`,
      raw`console.log("10" < "9", 10 < 9);
console.log([10, 9, 1].sort().join(","));
console.log([10, 9, 1].sort((a, b) => a - b).join(","));
`,
    ],
    note: "Builder, узагальнений за <code>T</code>, приймає лише існуючі поля й значення правильного типу. Кожен метод повертає новий запит, а <code>select</code> міняє тип результату через <code>Pick</code>. Виконання йде в порядку: фільтр, сортування, ліміт, вибір полів.",
    work: "Принцип конструктора запитів зустрічається в ORM, бібліотеках таблиць і складних фільтрах інтерфейсів. Типи ловлять друкарські помилки в назвах полів і значення неправильного типу ще до запуску, а підказки редактора пришвидшують роботу.",
    tasks: [
      "Навіщо кожен метод builder повертає новий запит, а не змінює поточний?",
      "Як <code>select</code> змінює тип результату <code>run()</code> і чому звернення до полів поза вибіркою не скомпілюється?",
    ],
  },
  {
    t: "Проєкт: планувальник задач і підсумок курсу",
    ch: "Проєкти",
    adv: true,
    easy: "Планувальник відповідає на запитання «що робити першим?»: бере задачі із залежностями й видає порядок виконання або каже, що залежності йдуть по колу. Це завершальний проєкт курсу, у якому зустрічаються майже всі його ідеї.",
    p: [
      "Багато систем мають задачі, що залежать одна від одної: збірка проєкту (спершу залежності, потім компіляція, потім тести), міграції бази, установлення пакетів, конвеєри даних. Потрібно визначити коректний <b>порядок виконання</b>: кожна задача виконується після всіх, від яких залежить. Така впорядкованість називається <b>топологічним сортуванням</b> графа залежностей.",
      "Модель проста: кожна задача має ім'я й список імен, після яких вона виконується. Це орієнтований граф: ребро йде від залежності до задачі. Не всі списки коректні: якщо <code>a</code> чекає на <code>b</code>, <code>b</code> на <code>c</code>, а <code>c</code> на <code>a</code>, порядку не існує: це <b>цикл</b>. Планувальник має не зависнути, а повідомити про цикл і показати його шлях, щоб людина могла виправити залежності.",
      "Алгоритм Кана будує порядок шарами. Спершу беремо всі задачі без невиконаних залежностей, це перший шар. Після їх «виконання» видаляємо їх із залежностей інших і знову беремо всі готові задачі: другий шар, і так далі. Задачі одного шару незалежні одна від одної, тож їх можна виконувати <b>паралельно</b>, що добре поєднується з пулом задач із розділу про асинхронність.",
      "Детермінованість. Коли готових задач кілька, порядок між ними довільний, але результат має бути однаковим при кожному запуску, інакше тести нестабільні. Тому готові задачі впорядковують за іменем через <code>localeCompare</code>. Те саме стосується пошуку циклу: обходимо вершини й залежності в алфавітному порядку та повертаємо перший знайдений цикл, тож відповідь завжди стабільна.",
      "Пошук циклу виконує обхід у глибину з трьома станами вершини: «не відвідана», «у стеку» (поточний шлях), «завершена». Якщо під час обходу зустрічаємо залежність у стані «у стеку», знайдено цикл: це частина стека від цієї вершини до поточної плюс повернення до неї. Такий результат зручно показати людині у вигляді «a → b → c → a». Перевіряти цикли краще перед побудовою порядку.",
      "Тип результату описуємо дискримінантним об'єднанням: успіх із порядком і шарами або невдача зі шляхом циклу. Компілятор змусить перевірити <code>ok</code> перед доступом до полів. Крайні випадки: порожній список задач (порядок порожній), задача, що залежить від неіснуючої (у нашій версії таку залежність ігноруємо, хоча можна вважати помилкою), задача, що залежить від самої себе (цикл довжини один).",
      "Підсумок курсу. Ви пройшли шлях від першої анотації типу до проєктів, що поєднують усе вивчене: систему типів і узагальнення, помилки як значення, асинхронність, стандартну бібліотеку, тести, мережеві шари й архітектуру. Далі корисно: прочитати документацію компілятора й бібліотек типів, перенести власний JavaScript-проєкт на TypeScript зі <code>strict</code>, спробувати фреймворки з типами й писати тести типів. Практика закріплює все краще за теорію.",
    ],
    code: [
      raw`interface Job {
  name: string;
  after: string[];
}

function levels(jobs: Job[]): string[][] {
  const remaining = new Map(jobs.map((job) => [job.name, new Set(job.after)] as const));
  const result: string[][] = [];
  while (remaining.size > 0) {
    const ready = [...remaining.entries()]
      .filter(([, deps]) => deps.size === 0)
      .map(([name]) => name)
      .sort((a, b) => a.localeCompare(b, "uk"));
    if (ready.length === 0) {
      throw new Error("цикл у залежностях");
    }
    result.push(ready);
    for (const name of ready) {
      remaining.delete(name);
    }
    for (const deps of remaining.values()) {
      for (const name of ready) {
        deps.delete(name);
      }
    }
  }
  return result;
}

const jobs: Job[] = [
  { name: "тести", after: ["збірка"] },
  { name: "збірка", after: ["залежності"] },
  { name: "залежності", after: [] },
  { name: "лінт", after: ["залежності"] },
  { name: "публікація", after: ["тести", "лінт"] },
  { name: "документація", after: [] },
];

console.log(levels(jobs).map((level) => level.join(", ")).join(" | "));
`,
      raw`interface Job {
  name: string;
  after: string[];
}

function findCycle(jobs: Job[]): string[] | null {
  const byName = new Map(jobs.map((job) => [job.name, job] as const));
  const state = new Map<string, "visiting" | "done">();
  const stack: string[] = [];

  const visit = (name: string): string[] | null => {
    state.set(name, "visiting");
    stack.push(name);
    for (const dep of [...(byName.get(name)?.after ?? [])].sort()) {
      if (!byName.has(dep)) {
        continue;
      }
      if (state.get(dep) === "visiting") {
        return [...stack.slice(stack.indexOf(dep)), dep];
      }
      if (!state.has(dep)) {
        const found = visit(dep);
        if (found) {
          return found;
        }
      }
    }
    stack.pop();
    state.set(name, "done");
    return null;
  };

  for (const name of [...byName.keys()].sort()) {
    if (!state.has(name)) {
      const found = visit(name);
      if (found) {
        return found;
      }
    }
  }
  return null;
}

const cyclic: Job[] = [
  { name: "a", after: ["b"] },
  { name: "b", after: ["c"] },
  { name: "c", after: ["a"] },
  { name: "d", after: [] },
];

console.log(findCycle(cyclic)?.join(" → "));
console.log(findCycle([{ name: "x", after: ["x"] }])?.join(" → "));
console.log(findCycle([{ name: "a", after: [] }]));
`,
      raw`// не компілюється: поле order є лише в успішному результаті, а перевірки ok немає
type Plan = { ok: true; order: string[] } | { ok: false; cycle: string[] };

declare function plan(): Plan;

const result = plan();
console.log(result.order.join(", "));
`,
      raw`const chapters = [
  "Початок",
  "Основи мови",
  "Колекції",
  "Типи користувача",
  "Абстракція: generics і система типів",
  "Помилки й безпека типів",
  "Асинхронність",
  "Стандартна бібліотека",
  "Тестування й якість",
  "Мережа й сервіси",
  "Архітектура",
  "Проєкти",
];

chapters.forEach((chapter, index) => {
  console.log(String(index + 1).padStart(2, "0") + ". " + chapter);
});
console.log("Пройдено розділів:", chapters.length);
`,
    ],
    note: "Порядок задач це топологічне сортування шарами: готові задачі без залежностей, потім наступний шар. Цикл ловить обхід у глибину зі станами вершин. Впорядковуйте задачі за іменем, щоб результат був детермінованим, а результат описуйте об'єднанням.",
    work: "Збирачі проєктів, менеджери пакетів, міграції баз і конвеєри даних вирішують саме цю задачу. Вміння знайти порядок і показати цикл у залежностях заощаджує години пошуку помилки в чужій конфігурації.",
    tasks: [
      "Чим топологічне сортування шарами корисне для паралельного виконання задач?",
      "Як обхід у глибину зі станами вершин знаходить цикл у залежностях?",
    ],
  },
];
