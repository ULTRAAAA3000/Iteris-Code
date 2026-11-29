// Еталони завдань глави 12 «Проєкти» курсу TypeScript
const raw = String.raw;

export const SOLUTIONS_12 = {
  "ts-text-analyzer": raw`const stopWords = new Set(["це", "і", "із", "той", "хто"]);

function tokenize(text: string): string[] {
  return text.toLowerCase().match(/\p{L}[\p{L}'’-]*/gu) ?? [];
}

function wordFrequency(words: string[], stops: Set<string>): Map<string, number> {
  const frequency = new Map<string, number>();
  for (const word of words) {
    if (stops.has(word)) {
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

function sentenceCount(text: string): number {
  return text.split(/[.!?…]+/).filter((part) => part.trim() !== "").length;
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
  const words = tokenize(text);
  const longest = words.reduce((best, word) => (word.length > best.length ? word : best), "");
  const total = words.reduce((sum, word) => sum + word.length, 0);
  return {
    words: words.length,
    unique: new Set(words).size,
    sentences: sentenceCount(text),
    longest,
    average: words.length === 0 ? 0 : total / words.length,
    top: topWords(wordFrequency(words, stops), 3),
  };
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
  "ts-task-service": raw`type Result<T> = { ok: true; value: T } | { ok: false; error: string };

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

  private today(): string {
    return this.clock.now().toISOString().slice(0, 10);
  }

  add(title: string): Result<Task> {
    const clean = title.trim();
    if (clean === "") {
      return { ok: false, error: "назва порожня" };
    }
    const duplicate = this.repo
      .list()
      .some((task) => task.completedAt === null && task.title.toLowerCase() === clean.toLowerCase());
    if (duplicate) {
      return { ok: false, error: "така задача вже є" };
    }
    return { ok: true, value: this.repo.add({ title: clean, createdAt: this.today(), completedAt: null }) };
  }

  complete(id: number): Result<Task> {
    const task = this.repo.get(id);
    if (!task) {
      return { ok: false, error: "задачу " + id + " не знайдено" };
    }
    if (task.completedAt !== null) {
      return { ok: false, error: "задача " + id + " вже виконана" };
    }
    const updated = this.repo.update(id, { completedAt: this.today() });
    return updated ? { ok: true, value: updated } : { ok: false, error: "задачу " + id + " не знайдено" };
  }

  list(filter: "all" | "open" | "done"): Task[] {
    const all = this.repo.list();
    if (filter === "all") {
      return all;
    }
    return all.filter((task) => (filter === "done") === (task.completedAt !== null));
  }

  stats(): { total: number; done: number; open: number; percent: number } {
    const all = this.repo.list();
    const done = all.filter((task) => task.completedAt !== null).length;
    return {
      total: all.length,
      done,
      open: all.length - done,
      percent: all.length === 0 ? 0 : Math.round((done / all.length) * 100),
    };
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
  "ts-calculator": raw`type Result<T> = { ok: true; value: T } | { ok: false; error: string };

interface Token {
  type: "number" | "op" | "lparen" | "rparen";
  text: string;
  pos: number;
}

class CalcError extends Error {}

function tokenizeExpr(source: string): Token[] {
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
  "ts-query-builder": raw`type Op = "=" | "!=" | ">" | ">=" | "<" | "<=";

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
  "ts-scheduler": raw`interface Job {
  name: string;
  after: string[];
}

type Plan = { ok: true; order: string[]; levels: string[][] } | { ok: false; cycle: string[] };

const byAlphabet = (a: string, b: string): number => a.localeCompare(b, "uk");

function plan(jobs: Job[]): Plan {
  const byName = new Map(jobs.map((job) => [job.name, job] as const));
  const names = [...byName.keys()].sort(byAlphabet);

  const state = new Map<string, "visiting" | "done">();
  const stack: string[] = [];

  const visit = (name: string): string[] | null => {
    state.set(name, "visiting");
    stack.push(name);
    for (const dep of [...(byName.get(name)?.after ?? [])].sort(byAlphabet)) {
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

  for (const name of names) {
    if (!state.has(name)) {
      const cycle = visit(name);
      if (cycle) {
        return { ok: false, cycle };
      }
    }
  }

  const remaining = new Map(names.map((name) => [name, new Set((byName.get(name)?.after ?? []).filter((dep) => byName.has(dep)))] as const));
  const order: string[] = [];
  const levels: string[][] = [];
  while (remaining.size > 0) {
    const ready = [...remaining.entries()].filter(([, deps]) => deps.size === 0).map(([name]) => name);
    levels.push(ready);
    for (const name of ready) {
      remaining.delete(name);
      order.push(name);
    }
    for (const deps of remaining.values()) {
      for (const name of ready) {
        deps.delete(name);
      }
    }
  }
  return { ok: true, order, levels };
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
};
