// Завдання глави 11 «Архітектура» (уроки 100–105). Еталони: tests/solutions/ts-ch11.mjs
import type { RemoteTask } from "../../../src/tasks/types.ts";
import { base } from "./base.ts";

const raw = String.raw;

export const TASKS_11: readonly RemoteTask[] = [
  {
    ...base, id: "ts-layers", lesson: "ts/100", xp: 40,
    title: "Шари: домен, порт і сценарій",
    context: "Сценарій замовлення залежить від інтерфейсів сховища й сповіщувача, а не від їхніх реалізацій. Домен нічого не знає про інфраструктуру, а сховище в пам'яті легко підмінити іншим.",
    brief: [
      "Допишіть домен <code>orderTotal</code> (сума цін позицій) і сховище <code>InMemoryOrderRepository</code> на <code>Map</code>: клас реалізує інтерфейс <code>OrderRepository</code>.",
      "Допишіть сценарій <code>placeOrder(repo, notifier, order)</code>: порожнє замовлення (без позицій) сповіщає <code>порожнє замовлення</code> і повертає <code>false</code>; інакше зберігає замовлення, сповіщає <code>замовлення N: сума S</code> і повертає <code>true</code>.",
    ],
    starter: raw`interface Item {
  title: string;
  price: number;
}

interface Order {
  id: number;
  items: Item[];
}

interface OrderRepository {
  save(order: Order): void;
  find(id: number): Order | undefined;
}

interface Notifier {
  notify(message: string): void;
}

function orderTotal(order: Order): number {
  // TODO: сума цін усіх позицій
  return 0;
}

class InMemoryOrderRepository implements OrderRepository {
  // TODO: private orders = new Map<number, Order>();

  save(order: Order): void {
    // TODO
  }

  find(id: number): Order | undefined {
    // TODO
    return undefined;
  }
}

function placeOrder(repo: OrderRepository, notifier: Notifier, order: Order): boolean {
  // TODO: порожнє замовлення → notifier.notify("порожнє замовлення"), false;
  // інакше repo.save(order); notifier.notify("замовлення " + id + ": сума " + сума); true
  return false;
}

const messages: string[] = [];
const notifier: Notifier = { notify: (message) => messages.push(message) };
const repo = new InMemoryOrderRepository();

console.log(placeOrder(repo, notifier, { id: 1, items: [{ title: "хліб", price: 30 }, { title: "сир", price: 120 }] }));
console.log(placeOrder(repo, notifier, { id: 2, items: [] }));
console.log(repo.find(1)?.items.length, repo.find(2));
console.log(messages.join(" | "));
`,
    checks: [
      { on: "stdout", name: "Сценарій, сховище й повідомлення", equals: "true\nfalse\n2 undefined\nзамовлення 1: сума 150 | порожнє замовлення", hint: "Порожнє замовлення не зберігається, а сповіщення містить суму, обчислену доменною функцією." },
      { on: "source", name: "Сховище в Map", matches: "new\\s+Map\\s*<", hint: "Зберігайте замовлення в Map<number, Order>." },
      { on: "source", name: "Реалізує інтерфейс", matches: "implements\\s+OrderRepository", hint: "Клас має реалізувати OrderRepository." },
    ],
  },
  {
    ...base, id: "ts-di-service", lesson: "ts/101", xp: 40,
    title: "Сервіс реєстрації з ін'єкцією залежностей",
    context: "Сервіс отримує сховище, пошту й годинник у конструкторі та не знає, чи вони справжні. У тесті годинник показує фіксований час, тож дата реєстрації в листі передбачувана.",
    brief: [
      "Перетворіть параметри конструктора <code>RegistrationService</code> на параметри-властивості (<code>private users</code>, <code>private mailer</code>, <code>private clock</code>).",
      "Допишіть <code>register(name, email)</code>: дата реєстрації це перші 10 символів <code>clock.now().toISOString()</code>; додайте користувача в сховище; надішліть лист <code>Вітаємо, Ім'я! Реєстрація ДАТА</code> на пошту; поверніть <code>id</code>.",
    ],
    starter: raw`interface UserRepository {
  add(name: string, email: string, createdAt: string): number;
  count(): number;
}

interface Mailer {
  send(to: string, text: string): void;
}

interface Clock {
  now(): Date;
}

class InMemoryUsers implements UserRepository {
  private rows: Array<{ name: string; email: string; createdAt: string }> = [];

  add(name: string, email: string, createdAt: string): number {
    this.rows.push({ name, email, createdAt });
    return this.rows.length;
  }

  count(): number {
    return this.rows.length;
  }
}

class RegistrationService {
  // TODO: зробіть параметри властивостями: private users, private mailer, private clock
  constructor(users: UserRepository, mailer: Mailer, clock: Clock) {}

  register(name: string, email: string): number {
    // TODO: createdAt = clock.now().toISOString().slice(0, 10); id = users.add(...);
    // mailer.send(email, "Вітаємо, " + name + "! Реєстрація " + createdAt); return id
    return 0;
  }
}

const sent: string[] = [];
const users = new InMemoryUsers();
const service = new RegistrationService(
  users,
  { send: (to, text) => sent.push(to + " <- " + text) },
  { now: () => new Date("2024-03-15T10:00:00Z") },
);

console.log(service.register("Олена", "o@x.ua"), service.register("Ігор", "i@x.ua"));
console.log(users.count());
console.log(sent.join("\n"));
`,
    checks: [
      { on: "stdout", name: "Ідентифікатори, кількість і листи", equals: "1 2\n2\no@x.ua <- Вітаємо, Олена! Реєстрація 2024-03-15\ni@x.ua <- Вітаємо, Ігор! Реєстрація 2024-03-15", hint: "Сервіс використовує лише передані залежності: сховище додає користувача, пошта надсилає лист, годинник дає дату." },
      { on: "source", name: "Параметри-властивості", matches: "private\\s+(readonly\\s+)?users", hint: "Оголосіть залежності в конструкторі як private users: UserRepository тощо." },
      { on: "source", name: "Дата з годинника", matches: "clock\\.now\\s*\\(", hint: "Беріть дату з this.clock.now(), а не з new Date()." },
    ],
  },
  {
    ...base, id: "ts-repository", lesson: "ts/102", xp: 45,
    title: "Узагальнений репозиторій у пам'яті",
    context: "Один узагальнений репозиторій обслуговує будь-яку сутність з id. Він видає ідентифікатори, не дозволяє змінювати id при оновленні й віддає копії, щоб стан змінювався лише через його методи.",
    brief: [
      "Допишіть <code>InMemoryRepository&lt;T extends Entity&gt;</code> на <code>Map</code> із лічильником id. <code>add</code> приймає <code>Omit&lt;T, \"id\"&gt;</code>, зберігає об'єкт з новим <code>id</code> і повертає <b>копію</b>. <code>get</code> і <code>list</code> теж віддають копії.",
      "<code>update(id, patch)</code> зливає поля (<code>id</code> лишається попереднім) і повертає копію або <code>undefined</code>, якщо запису нема. <code>remove</code> повертає, чи видалено запис. Лічильник не повертається назад після видалення.",
    ],
    starter: raw`interface Entity {
  id: number;
}

interface Repository<T extends Entity> {
  add(item: Omit<T, "id">): T;
  get(id: number): T | undefined;
  list(): T[];
  update(id: number, patch: Partial<Omit<T, "id">>): T | undefined;
  remove(id: number): boolean;
}

class InMemoryRepository<T extends Entity> implements Repository<T> {
  // TODO: private items = new Map<number, T>(); private nextId = 1;

  add(item: Omit<T, "id">): T {
    // TODO: { ...item, id: this.nextId++ } as T; зберегти; повернути копію
    return {} as T;
  }

  get(id: number): T | undefined {
    // TODO: копія знайденого або undefined
    return undefined;
  }

  list(): T[] {
    // TODO: копії всіх записів
    return [];
  }

  update(id: number, patch: Partial<Omit<T, "id">>): T | undefined {
    // TODO: { ...current, ...patch, id } as T; зберегти; повернути копію
    return undefined;
  }

  remove(id: number): boolean {
    // TODO
    return false;
  }
}

interface Book extends Entity {
  title: string;
  year: number;
}

const repo = new InMemoryRepository<Book>();
const first = repo.add({ title: "Кобзар", year: 1840 });
repo.add({ title: "Тіні забутих предків", year: 1911 });
first.title = "змінено ззовні";

console.log(repo.get(1)?.title);
console.log(JSON.stringify(repo.update(2, { year: 1912 })));
console.log(repo.update(9, { year: 1 }));
console.log(repo.remove(1), repo.remove(1));
console.log(repo.list().map((book) => book.id + ":" + book.title).join(","));
console.log(repo.add({ title: "Лісова пісня", year: 1911 }).id);
`,
    checks: [
      { on: "stdout", name: "Копії, оновлення й лічильник", equals: "Кобзар\n{\"title\":\"Тіні забутих предків\",\"year\":1912,\"id\":2}\nundefined\ntrue false\n2:Тіні забутих предків\n3", hint: "Зміна повернутого об'єкта не торкається сховища, а лічильник id не відкочується після видалення." },
      { on: "source", name: "Сховище на Map", matches: "new\\s+Map\\s*<", hint: "Зберігайте записи в Map<number, T>." },
      { on: "source", name: "Копіювання розгортанням", matches: "\\{\\s*\\.\\.\\.", hint: "Віддавайте копії через { ...item }." },
    ],
  },
  {
    ...base, id: "ts-branded", lesson: "ts/103", xp: 40,
    title: "Брендовані ідентифікатори й пошта",
    context: "Брендовані типи не дозволяють переплутати ідентифікатор користувача із замовленням, а єдина функція-конструктор гарантує, що кожне значення пройшло перевірку.",
    brief: [
      "Допишіть <code>toUserId</code> і <code>toOrderId</code>: число має бути цілим і більшим за нуль, інакше <code>RangeError</code> з текстом <code>некоректний UserId: значення</code> (для замовлення <code>некоректний OrderId: ...</code>). Єдине приведення <code>as</code> живе саме тут.",
      "Допишіть <code>parseEmail</code>: обріжте пробіли, приведіть до нижнього регістру й перевірте регулярним виразом <code>/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/</code>; при невдачі поверніть <code>null</code>. Рядок з директивою <code>@ts-expect-error</code> перевіряє, що ідентифікатори не взаємозамінні.",
    ],
    starter: raw`type UserId = number & { readonly __brand: "UserId" };
type OrderId = number & { readonly __brand: "OrderId" };
type Email = string & { readonly __brand: "Email" };

function toUserId(n: number): UserId {
  // TODO: Number.isInteger(n) і n > 0, інакше throw new RangeError("некоректний UserId: " + n)
  return n as UserId;
}

function toOrderId(n: number): OrderId {
  // TODO: так само, повідомлення "некоректний OrderId: " + n
  return n as OrderId;
}

function parseEmail(text: string): Email | null {
  // TODO: trim, toLowerCase, регулярний вираз; інакше null
  return null;
}

const userNames = new Map<UserId, string>();
const orderOwners = new Map<OrderId, UserId>();
userNames.set(toUserId(1), "Олена");
userNames.set(toUserId(2), "Ігор");
orderOwners.set(toOrderId(10), toUserId(1));
orderOwners.set(toOrderId(11), toUserId(2));

function ownerName(order: OrderId): string {
  const owner = orderOwners.get(order);
  return owner === undefined ? "невідомо" : (userNames.get(owner) ?? "невідомо");
}

function tryId(n: number): string {
  try {
    return "id " + toUserId(n);
  } catch (error) {
    return error instanceof Error ? error.message : "невідома помилка";
  }
}

// @ts-expect-error UserId і OrderId не взаємозамінні
ownerName(toUserId(1));

console.log(ownerName(toOrderId(10)), ownerName(toOrderId(11)), ownerName(toOrderId(99)));
console.log(tryId(5), "|", tryId(0), "|", tryId(1.5));
console.log(parseEmail("  Olena@Example.COM "), parseEmail("oops"), parseEmail("a@b"));
`,
    checks: [
      { on: "stdout", name: "Власники, помилки й пошта", equals: "Олена Ігор невідомо\nid 5 | некоректний UserId: 0 | некоректний UserId: 1.5\nolena@example.com null null", hint: "Некоректні числа відхиляються з RangeError, а пошта нормалізується й перевіряється регулярним виразом." },
      { on: "source", name: "Перевірка цілого числа", matches: "Number\\.isInteger\\s*\\(", hint: "Перевіряйте число через Number.isInteger(n) && n > 0." },
      { on: "source", name: "Бренд у типі", matches: "readonly\\s+__brand", hint: "Бренд описується полем readonly __brand у типі-перетині." },
    ],
  },
  {
    ...base, id: "ts-config-loader", lesson: "ts/104", xp: 45,
    title: "Завантаження конфігурації з усіма помилками",
    context: "Конфігурацію розбирають один раз на старті. Парсер збирає всі проблеми разом і відрізняє «не задано» (значення за замовчуванням) від «задано некоректно» (помилка), щоб не ховати помилки.",
    brief: [
      "Допишіть <code>loadConfig(env)</code>. <code>PORT</code>: за замовчуванням <code>3000</code>, має бути цілим від 1 до 65535. <code>MODE</code>: <code>dev</code>, <code>prod</code> або <code>test</code> (за замовчуванням <code>dev</code>). <code>DEBUG</code>: <code>true</code>/<code>1</code> або <code>false</code>/<code>0</code>, не задано це <code>false</code>. <code>ORIGINS</code>: список через кому з обрізаними пробілами без порожніх елементів.",
      "Повідомлення помилок: <code>PORT: очікувалось ціле від 1 до 65535, отримано X</code>, <code>MODE: допустимі dev, prod, test, отримано X</code>, <code>DEBUG: очікувалось true або false, отримано X</code>. Усі помилки збирайте разом у порядку PORT, MODE, DEBUG.",
    ],
    starter: raw`type Mode = "dev" | "prod" | "test";

interface Config {
  port: number;
  mode: Mode;
  debug: boolean;
  origins: string[];
}

type Env = Record<string, string | undefined>;
type Loaded = { ok: true; config: Config } | { ok: false; errors: string[] };

function loadConfig(env: Env): Loaded {
  // TODO: розберіть PORT, MODE, DEBUG, ORIGINS; збирайте помилки в масив errors;
  // за наявності помилок повертайте { ok: false, errors }, інакше { ok: true, config }
  return { ok: false, errors: ["не реалізовано"] };
}

const inputs: Env[] = [
  {},
  { PORT: "8080", MODE: "prod", DEBUG: "1", ORIGINS: "https://a.ua, https://b.ua" },
  { PORT: "abc", MODE: "staging" },
  { PORT: "70000", DEBUG: "maybe" },
];

for (const env of inputs) {
  console.log(JSON.stringify(loadConfig(env)));
}
`,
    checks: [
      { on: "stdout", name: "Конфігурації й помилки", equals: "{\"ok\":true,\"config\":{\"port\":3000,\"mode\":\"dev\",\"debug\":false,\"origins\":[]}}\n{\"ok\":true,\"config\":{\"port\":8080,\"mode\":\"prod\",\"debug\":true,\"origins\":[\"https://a.ua\",\"https://b.ua\"]}}\n{\"ok\":false,\"errors\":[\"PORT: очікувалось ціле від 1 до 65535, отримано abc\",\"MODE: допустимі dev, prod, test, отримано staging\"]}\n{\"ok\":false,\"errors\":[\"PORT: очікувалось ціле від 1 до 65535, отримано 70000\",\"DEBUG: очікувалось true або false, отримано maybe\"]}", hint: "Не задано означає значення за замовчуванням, а задано некоректно це помилка. Помилки збираються разом, а не лише перша." },
      { on: "source", name: "Перевірка цілого числа", matches: "Number\\.isInteger\\s*\\(", hint: "Порт має бути цілим числом: Number.isInteger(port)." },
      { on: "source", name: "Список адрес", matches: "split\\s*\\(\\s*[\"'],[\"']\\s*\\)", hint: "ORIGINS розбивайте по комі: split(\",\"), обрізайте пробіли й відкидайте порожні." },
    ],
  },
  {
    ...base, id: "ts-state-machine", lesson: "ts/105", xp: 45,
    title: "Скінченний автомат життєвого циклу замовлення",
    context: "Замовлення має життєвий цикл: нове, оплачене, відправлене, доставлене чи скасоване. Таблиця переходів задає дозволене, а все інше відхиляється, тому відправити неоплачене замовлення не вийде.",
    brief: [
      "Заповніть таблицю <code>orderTransitions</code>: <code>new</code> має <code>pay</code> (у <code>paid</code>) і <code>cancel</code> (у <code>cancelled</code>); <code>paid</code> має <code>ship</code> (у <code>shipped</code>) і <code>cancel</code>; <code>shipped</code> має <code>deliver</code> (у <code>delivered</code>); <code>delivered</code> і <code>cancelled</code> без виходів.",
      "Допишіть <code>transition(state, event)</code> (новий стан або <code>null</code>), <code>run(events)</code> (шлях станів від <code>new</code>; на недозволеній події додати <code>✗ подія</code> і зупинитися) і <code>canFinish(state)</code> (<code>true</code> для кінцевого стану без виходів).",
    ],
    starter: raw`type OrderState = "new" | "paid" | "shipped" | "delivered" | "cancelled";
type OrderEvent = "pay" | "ship" | "deliver" | "cancel";

// TODO: заповніть переходи для кожного стану
const orderTransitions: Record<OrderState, Partial<Record<OrderEvent, OrderState>>> = {
  new: {},
  paid: {},
  shipped: {},
  delivered: {},
  cancelled: {},
};

function transition(state: OrderState, event: OrderEvent): OrderState | null {
  // TODO: orderTransitions[state][event] ?? null
  return null;
}

function run(events: OrderEvent[]): string[] {
  // TODO: path = ["new"]; для кожної події transition; null → path.push("✗ " + event) і зупинка; інакше path.push(новий стан)
  return ["new"];
}

function canFinish(state: OrderState): boolean {
  // TODO: у стану немає жодного виходу (Object.keys)
  return false;
}

console.log(run(["pay", "ship", "deliver"]).join(" → "));
console.log(run(["pay", "cancel"]).join(" → "));
console.log(run(["ship"]).join(" → "));
console.log(run(["cancel", "pay"]).join(" → "));
console.log(canFinish("new"), canFinish("shipped"), canFinish("delivered"));
`,
    checks: [
      { on: "stdout", name: "Шляхи станів і кінцеві стани", equals: "new → paid → shipped → delivered\nnew → paid → cancelled\nnew → ✗ ship\nnew → cancelled → ✗ pay\nfalse false true", hint: "Після скасування немає виходів, а відправити неоплачене замовлення не можна." },
      { on: "source", name: "Таблиця переходів", matches: "orderTransitions\\s*\\[", hint: "Шукайте перехід через orderTransitions[state][event]." },
      { on: "source", name: "Кінцевий стан через Object.keys", matches: "Object\\.keys\\s*\\(", hint: "Кінцевий стан це такий, у якого Object.keys(таблиця) порожній." },
    ],
  },
];
