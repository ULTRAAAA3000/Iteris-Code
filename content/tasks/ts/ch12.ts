// Завдання глави 12 «Проєкти» (уроки 106–110). Еталони: tests/solutions/ts-ch12.mjs
import type { RemoteTask } from "../../../src/tasks/types.ts";
import { base } from "./base.ts";

const raw = String.raw;

export const TASKS_12: readonly RemoteTask[] = [
  {
    ...base, id: "ts-text-analyzer", lesson: "ts/106", xp: 50,
    title: "Аналізатор тексту",
    context: "Аналіз тексту це конвеєр чистих функцій: токенізація, частоти, топ, речення і підсумок. Кожен крок перевіряється окремо, а крайні випадки, як порожній текст, не дають NaN чи винятків.",
    brief: [
      "Допишіть <code>tokenize</code> (слова в нижньому регістрі виразом <code>/\\p{L}[\\p{L}'’-]*/gu</code>), <code>wordFrequency</code> (<code>Map</code> лічильників без службових слів), <code>topWords</code> (за спаданням частоти, при рівності за алфавітом <code>localeCompare(..., \"uk\")</code>) і <code>sentenceCount</code> (розбиття за <code>.!?…</code> без порожніх шматків).",
      "Допишіть <code>analyze</code>: кількість слів і унікальних, речень, найдовше слово (перше з найдовших), середня довжина слова (для порожнього тексту <code>0</code>, не <code>NaN</code>) і топ-3 без службових слів.",
    ],
    starter: raw`const stopWords = new Set(["це", "і", "із", "той", "хто"]);

function tokenize(text: string): string[] {
  // TODO: text.toLowerCase().match(/\p{L}[\p{L}'’-]*/gu) ?? []
  return [];
}

function wordFrequency(words: string[], stops: Set<string>): Map<string, number> {
  // TODO: лічильники слів, службові слова пропускаємо
  return new Map();
}

function topWords(frequency: Map<string, number>, limit: number): Array<[string, number]> {
  // TODO: сортування за частотою (спадання), потім за алфавітом (uk); slice(0, limit)
  return [];
}

function sentenceCount(text: string): number {
  // TODO: split(/[.!?…]+/) і відкинути порожні шматки
  return 0;
}

interface TextReport {
  words: number;
  unique: number;
  sentences: number;
  longest: string;
  average: number;
  top: Array<[string, number]>;
}

function analyze(text: string, stops: Set<string>): TextReport {
  // TODO: зберіть звіт; середня довжина без NaN для порожнього тексту
  return { words: 0, unique: 0, sentences: 0, longest: "", average: 0, top: [] };
}

const sample = "Мова — це дім людини. Дім будують із слів! Хто береже слово, той береже дім? Слово і дім.";
const report = analyze(sample, stopWords);

console.log("слів: " + report.words + ", унікальних: " + report.unique + ", речень: " + report.sentences);
console.log("найдовше: " + report.longest);
console.log("середня довжина: " + report.average.toFixed(1));
console.log("топ: " + report.top.map(([word, count]) => word + " " + count).join(", "));

const empty = analyze("", stopWords);
console.log(empty.words, empty.average, JSON.stringify(empty.top), JSON.stringify(empty.longest));
`,
    checks: [
      { on: "stdout", name: "Звіт про текст і порожній текст", equals: "слів: 17, унікальних: 12, речень: 4\nнайдовше: будують\nсередня довжина: 3.9\nтоп: дім 4, береже 2, слово 2\n0 0 [] \"\"", hint: "Службові слова не потрапляють у топ, але враховуються в загальній кількості слів; для порожнього тексту середня довжина 0." },
      { on: "source", name: "Літери будь-якого алфавіту", matches: "\\\\p\\{L\\}", hint: "Токенізуйте регулярним виразом із \\p{L} і прапорцем u." },
      { on: "source", name: "Сортування за алфавітом uk", matches: "localeCompare\\s*\\([^)]*[\"']uk[\"']", hint: "При однаковій частоті порівнюйте слова через localeCompare(..., \"uk\")." },
    ],
  },
  {
    ...base, id: "ts-task-service", lesson: "ts/107", xp: 55,
    title: "Сервіс задач із репозиторієм і годинником",
    context: "Сервіс задач об'єднує домен, порт-репозиторій і залежність від часу. Правила домену дають зрозумілі помилки, а підставний годинник робить дати у виводі передбачуваними.",
    brief: [
      "Допишіть <code>TaskService</code>. <code>add</code>: назва без пробілів по краях не порожня (інакше <code>назва порожня</code>) і не збігається без урахування регістру з іншою <b>невиконаною</b> задачею (<code>така задача вже є</code>); дата створення це перші 10 символів ISO-дати з годинника.",
      "<code>complete</code>: <code>задачу N не знайдено</code> або <code>задача N вже виконана</code>, інакше записує <code>completedAt</code>. <code>list(filter)</code>: <code>all</code>, <code>open</code>, <code>done</code>. <code>stats</code>: <code>total</code>, <code>done</code>, <code>open</code> і <code>percent</code> (округлений, для порожнього списку 0).",
    ],
    starter: raw`type Result<T> = { ok: true; value: T } | { ok: false; error: string };

interface Task {
  id: number;
  title: string;
  createdAt: string;
  completedAt: string | null;
}

interface Clock {
  now(): Date;
}

interface TaskRepository {
  add(task: Omit<Task, "id">): Task;
  get(id: number): Task | undefined;
  update(id: number, patch: Partial<Omit<Task, "id">>): Task | undefined;
  list(): Task[];
}

class InMemoryTaskRepository implements TaskRepository {
  private items = new Map<number, Task>();
  private nextId = 1;

  add(task: Omit<Task, "id">): Task {
    const created: Task = { ...task, id: this.nextId++ };
    this.items.set(created.id, created);
    return { ...created };
  }

  get(id: number): Task | undefined {
    const found = this.items.get(id);
    return found ? { ...found } : undefined;
  }

  update(id: number, patch: Partial<Omit<Task, "id">>): Task | undefined {
    const current = this.items.get(id);
    if (!current) {
      return undefined;
    }
    const next: Task = { ...current, ...patch, id };
    this.items.set(id, next);
    return { ...next };
  }

  list(): Task[] {
    return [...this.items.values()].map((task) => ({ ...task }));
  }
}

class TaskService {
  constructor(
    private repo: TaskRepository,
    private clock: Clock,
  ) {}

  add(title: string): Result<Task> {
    // TODO: порожня назва; дублікат серед невиконаних (без урахування регістру); repo.add з createdAt із годинника
    return { ok: false, error: "не реалізовано" };
  }

  complete(id: number): Result<Task> {
    // TODO: не знайдено / вже виконана / repo.update(id, { completedAt: сьогодні })
    return { ok: false, error: "не реалізовано" };
  }

  list(filter: "all" | "open" | "done"): Task[] {
    // TODO
    return [];
  }

  stats(): { total: number; done: number; open: number; percent: number } {
    // TODO
    return { total: 0, done: 0, open: 0, percent: 0 };
  }
}

function show<T>(result: Result<T>, format: (value: T) => string): void {
  console.log(result.ok ? "ok " + format(result.value) : "помилка: " + result.error);
}

let day = 15;
const service = new TaskService(new InMemoryTaskRepository(), { now: () => new Date(Date.UTC(2024, 2, day)) });

show(service.add("  Купити хліб "), (task) => task.id + " " + task.title + " " + task.createdAt);
show(service.add("   "), () => "");
show(service.add("купити ХЛІБ"), () => "");
day = 16;
show(service.add("Вивчити TypeScript"), (task) => task.id + " " + task.title + " " + task.createdAt);
show(service.add("Написати тести"), (task) => task.id + " " + task.title);
day = 17;
show(service.complete(2), (task) => task.id + " виконано " + task.completedAt);
show(service.complete(2), () => "");
show(service.complete(9), () => "");
console.log(service.list("open").map((task) => task.title).join(", "));
console.log(service.list("done").map((task) => task.title).join(", "));
console.log(JSON.stringify(service.stats()));
show(service.add("Вивчити typescript"), (task) => String(task.id));
`,
    checks: [
      { on: "stdout", name: "Сценарій роботи із задачами", equals: "ok 1 Купити хліб 2024-03-15\nпомилка: назва порожня\nпомилка: така задача вже є\nok 2 Вивчити TypeScript 2024-03-16\nok 3 Написати тести\nok 2 виконано 2024-03-17\nпомилка: задача 2 вже виконана\nпомилка: задачу 9 не знайдено\nКупити хліб, Написати тести\nВивчити TypeScript\n{\"total\":3,\"done\":1,\"open\":2,\"percent\":33}\nok 4", hint: "Дублікат перевіряється лише серед невиконаних, тому після виконання назву можна додати знову." },
      { on: "source", name: "Час із залежності", matches: "this\\.clock\\.now\\s*\\(", hint: "Дату беріть із this.clock.now(), а не з new Date()." },
      { on: "source", name: "Оновлення через репозиторій", matches: "this\\.repo\\.update\\s*\\(", hint: "Виконання задачі записуйте через this.repo.update(...)." },
    ],
  },
  {
    ...base, id: "ts-calculator", lesson: "ts/108", xp: 60,
    title: "Калькулятор: токенайзер і рекурсивний спуск",
    context: "Калькулятор розбирає вираз у два кроки: токенізація й рекурсивний спуск за граматикою. Пріоритет задає вкладеність функцій, а помилки з позицією перетворюються на результат без винятків.",
    brief: [
      "Допишіть <code>tokenizeExpr</code>: пропускає пробіли, збирає число з цифр і крапки (<code>pos</code> початок), оператори <code>+ - * /</code> і дужки дають окремі токени, інший символ це <code>CalcError(\"неочікуваний символ X на позиції N\")</code>.",
      "Допишіть <code>Parser</code> за граматикою: <code>expression</code> це доданки через <code>+</code> чи <code>-</code>; <code>term</code> це множники через <code>*</code> чи <code>/</code> (<code>ділення на нуль</code>); <code>factor</code> це число (<code>некоректне число X</code>), унарний <code>-</code> або вираз у дужках (<code>очікувалась )</code>). Кінець замість множника це <code>неочікуваний кінець виразу</code>, зайвий токен після виразу <code>зайвий токен X на позиції N</code>, а інший токен у множнику <code>неочікуваний токен X на позиції N</code>.",
    ],
    starter: raw`type Result<T> = { ok: true; value: T } | { ok: false; error: string };

interface Token {
  type: "number" | "op" | "lparen" | "rparen";
  text: string;
  pos: number;
}

class CalcError extends Error {}

function tokenizeExpr(source: string): Token[] {
  // TODO: цикл по символах: пробіл, число ([0-9.]), оператор, дужка; інакше throw new CalcError(...)
  return [];
}

class Parser {
  private index = 0;

  constructor(private tokens: Token[]) {}

  private peek(): Token | undefined {
    return this.tokens[this.index];
  }

  parse(): number {
    // TODO: value = this.expression(); якщо лишились токени → CalcError("зайвий токен ...")
    return 0;
  }

  // TODO: private expression(): number — term (("+" | "-") term)*
  // TODO: private term(): number — factor (("*" | "/") factor)*
  // TODO: private factor(): number — число | "-" factor | "(" expression ")"
}

function calculate(source: string): Result<number> {
  try {
    return { ok: true, value: new Parser(tokenizeExpr(source)).parse() };
  } catch (error) {
    if (error instanceof CalcError) {
      return { ok: false, error: error.message };
    }
    throw error;
  }
}

const expressions = [
  "1 + 2 * 3",
  "(1 + 2) * 3",
  "10 / 4",
  "-3 + 5",
  "2 * (3 + 4) - 5",
  "1.5 * 4",
  "1 / 0",
  "2 +",
  "3 $ 4",
  "(1 + 2",
  "2 3",
  "1.2.3 + 1",
  "--4",
  "*5",
];

for (const expression of expressions) {
  const result = calculate(expression);
  console.log(expression + (result.ok ? " = " + result.value : " → помилка: " + result.error));
}
`,
    checks: [
      { on: "stdout", name: "Результати й повідомлення про помилки", equals: "1 + 2 * 3 = 7\n(1 + 2) * 3 = 9\n10 / 4 = 2.5\n-3 + 5 = 2\n2 * (3 + 4) - 5 = 9\n1.5 * 4 = 6\n1 / 0 → помилка: ділення на нуль\n2 + → помилка: неочікуваний кінець виразу\n3 $ 4 → помилка: неочікуваний символ $ на позиції 2\n(1 + 2 → помилка: очікувалась )\n2 3 → помилка: зайвий токен 3 на позиції 2\n1.2.3 + 1 → помилка: некоректне число 1.2.3\n--4 = 4\n*5 → помилка: неочікуваний токен * на позиції 0", hint: "Множення й ділення зв'язують сильніше за додавання; унарний мінус може повторюватися; всі помилки проходять через CalcError." },
      { on: "source", name: "Ділення на нуль", has: "ділення на нуль", hint: "Перед діленням перевірте, що дільник не дорівнює нулю." },
      { on: "source", name: "Перетворення числа", matches: "Number\\s*\\(", hint: "Текст числа перетворюйте через Number(...) і перевіряйте на NaN." },
    ],
  },
  {
    ...base, id: "ts-query-builder", lesson: "ts/109", xp: 60,
    title: "Типізований query builder",
    context: "Builder, узагальнений за типом рядка, приймає лише існуючі поля й значення правильного типу. Кожен метод повертає новий запит, а вибір полів змінює тип результату через Pick.",
    brief: [
      "Допишіть <code>where</code> (додає умову через готову функцію <code>test</code>), <code>orderBy</code> (додає сортування за полем у напрямку <code>asc</code>/<code>desc</code>), <code>limit</code> і <code>select</code> (запам'ятовує поля). Кожен метод повертає <b>новий</b> <code>Query</code>, а не змінює поточний.",
      "Допишіть <code>run</code>: відфільтруйте рядки за всіма умовами, відсортуйте (перше сортування, за рівності друге), обріжте за <code>limit</code>, а якщо задано поля, залиште лише їх. Результат <code>select</code> має тип <code>Pick</code>, тому звернення до <code>.name</code> у кінці програми компілюється.",
    ],
    starter: raw`type Op = "=" | "!=" | ">" | ">=" | "<" | "<=";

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
    // TODO: new Query<T, R>(rows, [...filters, (row) => test(op, row[field], value)], sorts, max, fields)
    return this;
  }

  orderBy<K extends keyof T>(field: K, direction: "asc" | "desc" = "asc"): Query<T, R> {
    // TODO: нова функція порівняння: sign * (a[field] < b[field] ? -1 : a[field] > b[field] ? 1 : 0), sign = 1 або -1
    return this;
  }

  limit(count: number): Query<T, R> {
    // TODO
    return this;
  }

  select<K extends keyof T>(...fields: K[]): Query<T, Pick<T, K>> {
    // TODO: new Query<T, Pick<T, K>>(rows, filters, sorts, max, fields)
    return this as unknown as Query<T, Pick<T, K>>;
  }

  run(): R[] {
    // TODO: filter → sort (по всіх сортуваннях) → slice(0, max) → вибір полів, якщо задано
    return [];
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
  { id: 5, name: "Анна", age: 31, city: "Львів" },
];

console.log(JSON.stringify(Query.from(people).where("city", "=", "Київ").orderBy("age", "desc").select("name", "age").run()));
console.log(JSON.stringify(Query.from(people).where("age", ">=", 25).orderBy("age").orderBy("name").limit(3).select("id", "name").run()));
console.log(Query.from(people).where("age", "<", 20).run().length, JSON.stringify(Query.from(people).where("city", "!=", "Київ").select("name").run()));

const base = Query.from(people).where("age", ">=", 18);
const kyiv = base.where("city", "=", "Київ");
console.log(base.run().length, kyiv.run().length);

const firstName: string = Query.from(people).select("name", "age").run()[0].name;
console.log(firstName);
`,
    checks: [
      { on: "stdout", name: "Запити, незмінність і тип результату", equals: "[{\"name\":\"Марія\",\"age\":42},{\"name\":\"Олена\",\"age\":31}]\n[{\"id\":2,\"name\":\"Ігор\"},{\"id\":5,\"name\":\"Анна\"},{\"id\":1,\"name\":\"Олена\"}]\n1 [{\"name\":\"Ігор\"},{\"name\":\"Петро\"},{\"name\":\"Анна\"}]\n5 2\nОлена", hint: "Базовий запит не змінюється гілками (5 і 2), порядок сортувань важливий, а select лишає лише вибрані поля." },
      { on: "source", name: "Нові запити замість мутації", matches: "new\\s+Query\\s*<", hint: "Кожен метод повертає new Query<...>(...) зі скопійованими масивами умов." },
      { on: "source", name: "Умови через test", matches: "test\\s*\\(\\s*op", hint: "Умову будуйте через функцію test(op, row[field], value)." },
    ],
  },
  {
    ...base, id: "ts-scheduler", lesson: "ts/110", xp: 60,
    title: "Планувальник задач: порядок, шари й цикли",
    context: "Планувальник упорядковує задачі із залежностями шарами й показує цикл, якщо він є. Результат описаний об'єднанням, а порядок готових задач за алфавітом робить відповідь детермінованою.",
    brief: [
      "Допишіть <code>plan(jobs)</code>. Спершу знайдіть цикл обходом у глибину: вершини обходьте за алфавітом (<code>localeCompare(..., \"uk\")</code>), залежності теж за алфавітом; залежності від неіснуючих задач ігноруйте. Цикл повертайте як <code>{ ok: false, cycle }</code> від першої вершини циклу до повернення в неї (<code>a, b, c, a</code>).",
      "Якщо циклів нема, будуйте шари алгоритмом Кана: кожен шар це всі задачі без невиконаних залежностей, відсортовані за алфавітом. Поверніть <code>{ ok: true, order, levels }</code>, де <code>order</code> це шари, зібрані підряд.",
    ],
    starter: raw`interface Job {
  name: string;
  after: string[];
}

type Plan = { ok: true; order: string[]; levels: string[][] } | { ok: false; cycle: string[] };

function plan(jobs: Job[]): Plan {
  // TODO 1: знайти цикл обходом у глибину (стани "відвідується" / "завершено", стек) → { ok: false, cycle }
  // TODO 2: інакше шарами за алгоритмом Кана: готові = задачі без залежностей, відсортовані за алфавітом
  return { ok: true, order: [], levels: [] };
}

const demo: Job[] = [
  { name: "тести", after: ["збірка"] },
  { name: "збірка", after: ["залежності"] },
  { name: "залежності", after: [] },
  { name: "лінт", after: ["залежності"] },
  { name: "публікація", after: ["тести", "лінт"] },
  { name: "документація", after: [] },
];

console.log(JSON.stringify(plan(demo)));
console.log(JSON.stringify(plan([
  { name: "a", after: ["b"] },
  { name: "b", after: ["c"] },
  { name: "c", after: ["a"] },
  { name: "d", after: [] },
])));
console.log(JSON.stringify(plan([{ name: "x", after: ["x"] }])), JSON.stringify(plan([])));
`,
    checks: [
      { on: "stdout", name: "Порядок, шари й цикли", equals: "{\"ok\":true,\"order\":[\"документація\",\"залежності\",\"збірка\",\"лінт\",\"тести\",\"публікація\"],\"levels\":[[\"документація\",\"залежності\"],[\"збірка\",\"лінт\"],[\"тести\"],[\"публікація\"]]}\n{\"ok\":false,\"cycle\":[\"a\",\"b\",\"c\",\"a\"]}\n{\"ok\":false,\"cycle\":[\"x\",\"x\"]} {\"ok\":true,\"order\":[],\"levels\":[]}", hint: "Задача на самій собі це цикл довжини один, а порожній список дає порожній порядок; шари впорядковані за алфавітом." },
      { on: "source", name: "Алфавітний порядок uk", matches: "localeCompare\\s*\\([^)]*[\"']uk[\"']", hint: "Готові задачі й залежності впорядковуйте через localeCompare(..., \"uk\")." },
      { on: "source", name: "Цикл у результаті", matches: "ok:\\s*false", hint: "Для циклу повертайте { ok: false, cycle } із шляхом, що повертається в першу вершину." },
    ],
  },
];
