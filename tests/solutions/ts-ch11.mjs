// Еталони завдань глави 11 «Архітектура» курсу TypeScript
const raw = String.raw;

export const SOLUTIONS_11 = {
  "ts-layers": raw`interface Item {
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
  return order.items.reduce((sum, item) => sum + item.price, 0);
}

class InMemoryOrderRepository implements OrderRepository {
  private orders = new Map<number, Order>();

  save(order: Order): void {
    this.orders.set(order.id, order);
  }

  find(id: number): Order | undefined {
    return this.orders.get(id);
  }
}

function placeOrder(repo: OrderRepository, notifier: Notifier, order: Order): boolean {
  if (order.items.length === 0) {
    notifier.notify("порожнє замовлення");
    return false;
  }
  repo.save(order);
  notifier.notify("замовлення " + order.id + ": сума " + orderTotal(order));
  return true;
}

const messages: string[] = [];
const notifier: Notifier = { notify: (message) => messages.push(message) };
const repo = new InMemoryOrderRepository();

console.log(placeOrder(repo, notifier, { id: 1, items: [{ title: "хліб", price: 30 }, { title: "сир", price: 120 }] }));
console.log(placeOrder(repo, notifier, { id: 2, items: [] }));
console.log(repo.find(1)?.items.length, repo.find(2));
console.log(messages.join(" | "));
`,
  "ts-di-service": raw`interface UserRepository {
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
  constructor(
    private users: UserRepository,
    private mailer: Mailer,
    private clock: Clock,
  ) {}

  register(name: string, email: string): number {
    const createdAt = this.clock.now().toISOString().slice(0, 10);
    const id = this.users.add(name, email, createdAt);
    this.mailer.send(email, "Вітаємо, " + name + "! Реєстрація " + createdAt);
    return id;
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
  "ts-repository": raw`interface Entity {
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
  private items = new Map<number, T>();
  private nextId = 1;

  add(item: Omit<T, "id">): T {
    const created = { ...item, id: this.nextId++ } as T;
    this.items.set(created.id, created);
    return { ...created };
  }

  get(id: number): T | undefined {
    const found = this.items.get(id);
    return found ? { ...found } : undefined;
  }

  list(): T[] {
    return [...this.items.values()].map((item) => ({ ...item }));
  }

  update(id: number, patch: Partial<Omit<T, "id">>): T | undefined {
    const current = this.items.get(id);
    if (!current) {
      return undefined;
    }
    const next = { ...current, ...patch, id } as T;
    this.items.set(id, next);
    return { ...next };
  }

  remove(id: number): boolean {
    return this.items.delete(id);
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
  "ts-branded": raw`type UserId = number & { readonly __brand: "UserId" };
type OrderId = number & { readonly __brand: "OrderId" };
type Email = string & { readonly __brand: "Email" };

function toUserId(n: number): UserId {
  if (!Number.isInteger(n) || n <= 0) {
    throw new RangeError("некоректний UserId: " + n);
  }
  return n as UserId;
}

function toOrderId(n: number): OrderId {
  if (!Number.isInteger(n) || n <= 0) {
    throw new RangeError("некоректний OrderId: " + n);
  }
  return n as OrderId;
}

function parseEmail(text: string): Email | null {
  const normalized = text.trim().toLowerCase();
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(normalized) ? (normalized as Email) : null;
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
  "ts-config-loader": raw`type Mode = "dev" | "prod" | "test";

interface Config {
  port: number;
  mode: Mode;
  debug: boolean;
  origins: string[];
}

type Env = Record<string, string | undefined>;
type Loaded = { ok: true; config: Config } | { ok: false; errors: string[] };

function loadConfig(env: Env): Loaded {
  const errors: string[] = [];

  const portText = env.PORT ?? "3000";
  const port = Number(portText);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    errors.push("PORT: очікувалось ціле від 1 до 65535, отримано " + portText);
  }

  const modeText = env.MODE ?? "dev";
  const mode = (["dev", "prod", "test"] as const).find((candidate) => candidate === modeText);
  if (!mode) {
    errors.push("MODE: допустимі dev, prod, test, отримано " + modeText);
  }

  let debug = false;
  if (env.DEBUG !== undefined) {
    if (env.DEBUG === "true" || env.DEBUG === "1") {
      debug = true;
    } else if (env.DEBUG !== "false" && env.DEBUG !== "0") {
      errors.push("DEBUG: очікувалось true або false, отримано " + env.DEBUG);
    }
  }

  const origins = (env.ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (errors.length > 0 || !mode) {
    return { ok: false, errors };
  }
  return { ok: true, config: { port, mode, debug, origins } };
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
  "ts-state-machine": raw`type OrderState = "new" | "paid" | "shipped" | "delivered" | "cancelled";
type OrderEvent = "pay" | "ship" | "deliver" | "cancel";

const orderTransitions: Record<OrderState, Partial<Record<OrderEvent, OrderState>>> = {
  new: { pay: "paid", cancel: "cancelled" },
  paid: { ship: "shipped", cancel: "cancelled" },
  shipped: { deliver: "delivered" },
  delivered: {},
  cancelled: {},
};

function transition(state: OrderState, event: OrderEvent): OrderState | null {
  return orderTransitions[state][event] ?? null;
}

function run(events: OrderEvent[]): string[] {
  const path: string[] = ["new"];
  let state: OrderState = "new";
  for (const event of events) {
    const target = transition(state, event);
    if (target === null) {
      path.push("✗ " + event);
      break;
    }
    state = target;
    path.push(state);
  }
  return path;
}

function canFinish(state: OrderState): boolean {
  return Object.keys(orderTransitions[state]).length === 0;
}

console.log(run(["pay", "ship", "deliver"]).join(" → "));
console.log(run(["pay", "cancel"]).join(" → "));
console.log(run(["ship"]).join(" → "));
console.log(run(["cancel", "pay"]).join(" → "));
console.log(canFinish("new"), canFinish("shipped"), canFinish("delivered"));
`,
};
