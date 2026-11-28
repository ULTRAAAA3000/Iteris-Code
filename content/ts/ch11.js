// Глава 11 «Архітектура» (уроки 100–105). Тексти українською; у p, easy, note, work, tasks дозволені лише теги code, b, i, а < > & екрануємо.
const raw = String.raw;

export const LESSONS_11 = [
  {
    t: "Шари й залежності: інтерфейси",
    ch: "Архітектура",
    easy: "Шари це поверхи будинку: нижні знають лише про себе, верхні спираються на нижні, і не навпаки. Інтерфейси це розетки між поверхами: верхній шар залежить від форми розетки, а не від того, що за нею стоїть.",
    p: [
      "Коли програма росте, код без структури перетворюється на клубок: усе викликає все. Архітектура додає правила: код ділять на <b>шари</b> з чіткою відповідальністю й напрямком залежностей. Типова схема: <i>домен</i> (правила предметної області), <i>застосунок</i> (сценарії на кшталт «створити замовлення»), <i>інфраструктура</i> (база, пошта, мережа) і <i>інтерфейс</i> (HTTP, консоль).",
      "Головне правило: <b>залежності спрямовані до домену</b>. Домен нічого не знає про базу чи HTTP. Сценарії застосунку знають про домен і про <i>інтерфейси</i> інфраструктури, але не про їхню реалізацію. Інфраструктура реалізує ці інтерфейси. Так зміна бази даних чи способу відправки листів не торкається бізнес-правил, і їх можна змінювати незалежно.",
      "Інтерфейс як «порт»: сценарій оголошує, що йому потрібно, наприклад репозиторій замовлень з методами збереження й пошуку, а інфраструктура надає реалізацію: сховище в пам'яті чи в базі даних. Це «інверсія залежностей»: інтерфейс належить тому, хто його використовує, а не тому, хто реалізує. Звідси й назва: напрямок залежності перевернуто відносно очевидного.",
      "Чому це корисно? <b>Тестованість</b>: сценарій тестують із репозиторієм у пам'яті, без бази. <b>Змінюваність</b>: заміна реалізації не вимагає змін у логіці. <b>Зрозумілість</b>: легко побачити, де живе яка відповідальність. Ціна: трохи більше коду на початку, тому для маленьких скриптів така структура зайва. Правильна глибина залежить від розміру задачі й від того, скільки житиме програма.",
      "Типи TypeScript роблять шари видимими. Інтерфейс описує контракт, і компілятор перевіряє, що кожна реалізація його виконує. Структурна типізація дозволяє не писати <code>implements</code>, але явний <code>implements</code> документує намір і дає раннє повідомлення, якщо контракт змінився. Тримайте інтерфейси <b>вузькими</b>: лише те, що справді потрібно споживачу, а не все, що вміє реалізація.",
      "Типові помилки: домен, що імпортує щось з інфраструктури (наприклад, тип запису бази); обмін DTO бази напряму, а не доменними сутностями; «жирні» інтерфейси на двадцять методів, яких ніхто не реалізує повністю; сценарії, що створюють залежності самі, як <code>new PostgresRepo()</code> усередині функції. Остання помилка веде до наступного уроку: залежності слід передавати ззовні.",
      "Практичний порядок побудови: спершу домен (типи й чисті функції без залежностей), потім інтерфейси сховищ і сервісів, потрібні сценаріям, потім самі сценарії, і лише наприкінці реалізації та «клей», що збирає все докупи. Така послідовність дозволяє тестувати кожен шар окремо й відкладати вибір технології до останнього, коли вже зрозуміло, що саме потрібно.",
    ],
    code: [
      raw`// домен
interface Order {
  id: number;
  items: Array<{ title: string; price: number }>;
}

function orderTotal(order: Order): number {
  return order.items.reduce((sum, item) => sum + item.price, 0);
}

// порт: інтерфейс належить шару застосунку
interface OrderRepository {
  save(order: Order): void;
  find(id: number): Order | undefined;
}

// сценарій застосунку
function placeOrder(repo: OrderRepository, order: Order): string {
  repo.save(order);
  return "замовлення " + order.id + " збережено, сума " + orderTotal(order);
}

// інфраструктура
class InMemoryOrderRepository implements OrderRepository {
  private orders = new Map<number, Order>();

  save(order: Order): void {
    this.orders.set(order.id, order);
  }

  find(id: number): Order | undefined {
    return this.orders.get(id);
  }
}

const repo = new InMemoryOrderRepository();
console.log(placeOrder(repo, { id: 1, items: [{ title: "хліб", price: 30 }, { title: "сир", price: 120 }] }));
console.log(repo.find(1)?.items.length, repo.find(2));
`,
      raw`interface Order {
  id: number;
}

interface OrderRepository {
  save(order: Order): void;
  find(id: number): Order | undefined;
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

class LoggingRepository implements OrderRepository {
  constructor(
    private inner: OrderRepository,
    private log: string[],
  ) {}

  save(order: Order): void {
    this.log.push("save " + order.id);
    this.inner.save(order);
  }

  find(id: number): Order | undefined {
    this.log.push("find " + id);
    return this.inner.find(id);
  }
}

function place(repo: OrderRepository, id: number): boolean {
  repo.save({ id });
  return repo.find(id) !== undefined;
}

const log: string[] = [];
console.log(place(new InMemoryOrderRepository(), 1));
console.log(place(new LoggingRepository(new InMemoryOrderRepository(), log), 2), log);
`,
      raw`class RealMailer {
  send(to: string): string {
    return "лист справді надіслано " + to;
  }
}

function badWelcome(email: string): string {
  const mailer = new RealMailer();
  return mailer.send(email);
}

interface Mailer {
  send(to: string): string;
}

function goodWelcome(mailer: Mailer, email: string): string {
  return mailer.send(email);
}

console.log(badWelcome("a@x.ua"));
console.log(goodWelcome({ send: (to) => "тестовий дубль: " + to }, "a@x.ua"));
`,
      raw`// не компілюється: клас заявляє implements, але не реалізує метод find
interface OrderRepository {
  save(order: { id: number }): void;
  find(id: number): { id: number } | undefined;
}

class BrokenRepository implements OrderRepository {
  save(order: { id: number }): void {
    console.log(order.id);
  }
}
`,
      raw`interface Order {
  id: number;
}

interface Repository {
  save(order: Order): void;
  find(id: number): Order | undefined;
}

function describe(reader: Pick<Repository, "find">, id: number): string {
  const order = reader.find(id);
  return order ? "знайдено " + order.id : "немає";
}

console.log(describe({ find: (id) => (id === 1 ? { id: 1 } : undefined) }, 1), describe({ find: () => undefined }, 2));
`,
    ],
    note: "Залежності спрямовані до домену. Сценарій оголошує потрібний йому інтерфейс, а інфраструктура його реалізує. Не створюйте залежності всередині сценаріїв і тримайте інтерфейси вузькими: так заміна реалізації й тестування стають простими.",
    work: "Розділення на шари дозволяє змінити базу даних, спосіб відправки листів чи інтерфейс користувача, не чіпаючи бізнес-правил. Саме так розвиваються проєкти, що живуть роками й переживають кілька технологічних змін.",
    tasks: [
      "У який бік мають бути спрямовані залежності між шарами і чому?",
      "Чому інтерфейс репозиторію оголошують у шарі застосунку, а не в інфраструктурі?",
    ],
  },
  {
    t: "Впровадження залежностей через конструктор",
    ch: "Архітектура",
    easy: "Об'єкт не повинен сам вигадувати собі помічників: їх йому видають ззовні, у конструкторі. Тоді в бойовому коді видають справжніх помічників, а в тесті підставних, і сам об'єкт цього не помічає.",
    p: [
      "<b>Впровадження залежностей</b> (dependency injection, DI) це прийом: об'єкт отримує свої залежності ззовні, а не створює їх сам. Найпростіша форма це <b>конструкторна ін'єкція</b>: залежності передаються як параметри конструктора й зберігаються в полях. Жодних фреймворків і магії: це лише передача аргументів, яку ви вже вмієте робити.",
      "Порівняйте. Без DI клас створює конкретну базу сам: він жорстко прив'язаний до неї, і тестувати його без бази неможливо. З DI клас приймає в конструкторі інтерфейс: він залежить від контракту, а хто його реалізує, вирішує той, хто створює клас. Параметри-властивості TypeScript, тобто модифікатор <code>private</code> перед параметром конструктора, роблять запис компактним.",
      "Місце, де залежності збирають докупи, називають <b>коренем композиції</b> (composition root). Зазвичай це одна функція на вході програми: вона створює репозиторій, сервіс поверх нього, контролер поверх сервісу. Усі решта класи не створюють залежностей і не знають про конкретні реалізації. Це єдине місце, де «брудні» деталі змішуються з абстракціями.",
      "Для тестів корінь композиції замінюють: підставляють дублі, описані в розділі про тести, замість справжніх залежностей. Тест створює сервіс із репозиторієм у пам'яті та шпигуном-поштою й перевіряє поведінку. Жодні глобальні змінні й підміни модулів не потрібні, а тести лишаються швидкими й ізольованими один від одного.",
      "Що вважати залежністю? Усе, що має побічні ефекти чи недетерміноване: час (годинник), випадковість, файли, мережа, база, пошта, журнал. Чисті функції без побічних ефектів, як обчислення чи форматування, залежністю не є: їх просто викликають. Коли в логіці з'являється <code>new Date()</code> чи <code>Math.random()</code>, це сигнал винести їх у залежність, яку можна підмінити.",
      "Ін'єкцію можна робити й параметрами функцій, і замиканнями: фабрична функція приймає залежності й повертає об'єкт із методами, що їх використовують. Це дає той самий ефект без класів. Вибір між класами й функціями це справа стилю команди. Важливо одне: залежності явні та видимі в сигнатурі, а не сховані в глобальних змінних чи імпортах з побічними ефектами.",
      "Ознаки поганого DI: конструктор на десять параметрів (клас робить забагато, його варто розділити); залежності, які використовують в одному-двох методах (можливо, їх треба передавати параметром методу); циклічні залежності між класами (потрібна третя абстракція). DI-контейнери автоматизують складання, але в невеликих проєктах ручного кореня композиції зазвичай достатньо, і він прозоріший за магію контейнера.",
    ],
    code: [
      raw`interface Clock {
  now(): Date;
}

class Greeter {
  constructor(private clock: Clock) {}

  greet(): string {
    return this.clock.now().getUTCHours() < 12 ? "Доброго ранку" : "Доброго дня";
  }
}

console.log(new Greeter({ now: () => new Date("2024-01-01T08:00:00Z") }).greet());
console.log(new Greeter({ now: () => new Date("2024-01-01T20:00:00Z") }).greet());
`,
      raw`interface UserRepository {
  add(name: string): number;
  names(): string[];
}

interface Mailer {
  send(to: string, text: string): void;
}

class InMemoryUsers implements UserRepository {
  private list: string[] = [];

  add(name: string): number {
    this.list.push(name);
    return this.list.length;
  }

  names(): string[] {
    return [...this.list];
  }
}

class RegistrationService {
  constructor(
    private users: UserRepository,
    private mailer: Mailer,
  ) {}

  register(name: string, email: string): number {
    const id = this.users.add(name);
    this.mailer.send(email, "Вітаємо, " + name);
    return id;
  }
}

function buildApp(mailer: Mailer) {
  const users = new InMemoryUsers();
  return { service: new RegistrationService(users, mailer), users };
}

const sent: string[] = [];
const app = buildApp({ send: (to, text) => sent.push(to + ": " + text) });
app.service.register("Олена", "o@x.ua");
app.service.register("Ігор", "i@x.ua");
console.log(app.users.names(), sent);
`,
      raw`interface Store {
  get(): number;
  set(value: number): void;
}

function makeCounterService(store: Store) {
  return {
    increment(): number {
      const next = store.get() + 1;
      store.set(next);
      return next;
    },
  };
}

let value = 0;
const service = makeCounterService({
  get: () => value,
  set: (n) => {
    value = n;
  },
});

console.log(service.increment(), service.increment(), value);
`,
      raw`// не компілюється: замість UserRepository передали об'єкт Mailer
interface UserRepository {
  add(name: string): number;
}

interface Mailer {
  send(to: string, text: string): void;
}

class RegistrationService {
  constructor(private users: UserRepository) {}

  count(): number {
    return this.users.add("x");
  }
}

const mailer: Mailer = { send: () => {} };
console.log(new RegistrationService(mailer).count());
`,
      raw`function pickBad(items: string[]): string {
  return items[Math.floor(Math.random() * items.length)];
}

function pickGood(items: string[], random: () => number): string {
  return items[Math.floor(random() * items.length)];
}

const letters = ["a", "b", "c"];
console.log(pickGood(letters, () => 0), pickGood(letters, () => 0.5), pickGood(letters, () => 0.99));
console.log(typeof pickBad(letters));
`,
    ],
    note: "Передавайте залежності ззовні, у конструкторі чи параметрах, а не створюйте їх усередині. Збирайте їх в одному місці, корені композиції. Час, випадковість, пошта й база це залежності, чисті функції ні.",
    work: "Завдяки DI той самий сервіс працює з реальною базою у продакшені й з сховищем у пам'яті в тестах без жодних змін. Заміна реалізації стає питанням однієї функції, що збирає програму докупи.",
    tasks: [
      "Що таке корінь композиції і чому він має бути єдиним місцем створення залежностей?",
      "Чому час і випадковість варто вважати залежностями?",
    ],
  },
  {
    t: "Репозиторій у пам'яті й generics",
    ch: "Архітектура",
    easy: "Репозиторій це «шафа з записами»: можна покласти, знайти, оновити, видалити. Узагальнений репозиторій <code>Repository&lt;T&gt;</code> пишуть один раз для будь-якої сутності з ідентифікатором.",
    p: [
      "<b>Репозиторій</b> (repository) приховує спосіб зберігання за простим інтерфейсом, схожим на колекцію: додати, знайти за ідентифікатором, отримати всі, оновити, видалити. Код застосунку працює з ним як зі списком сутностей, не знаючи, чи за ним база, файл чи пам'ять. Це класичний «порт», про який ми говорили в уроці про шари.",
      "Більшість сутностей мають спільну форму: поле <code>id</code> і набір власних полів. Тому репозиторій зручно описати <b>узагальненим інтерфейсом</b> <code>Repository&lt;T extends Entity&gt;</code>, де <code>Entity</code> це тип із числовим <code>id</code>. Метод створення приймає <code>Omit&lt;T, 'id'&gt;</code>, бо ідентифікатор видає сам репозиторій, а оновлення приймає <code>Partial&lt;Omit&lt;T, 'id'&gt;&gt;</code>, бо змінювати <code>id</code> не можна.",
      "Реалізація в пам'яті на <code>Map&lt;number, T&gt;</code> займає кілька десятків рядків і працює для будь-якої сутності. Лічильник видає ідентифікатори; метод створення складає сутність із переданих полів та нового <code>id</code>. Така версія детермінована, швидка й ідеальна для тестів і прототипів. Коли настане час, її замінюють реалізацією з базою, а споживачі лишаються незмінними.",
      "Тут є тонкість із узагальненнями: компілятор не може довести, що об'єкт, складений розгортанням <code>{ ...item, id }</code>, має тип <code>T</code>, тому потрібне приведення <code>as T</code>. Це допустиме місце для приведення, якщо інваріант вам відомий, а ззовні інтерфейс лишається безпечним: споживачі отримують справжній <code>T</code> і не можуть передати <code>id</code> під час створення.",
      "Захист від побічних ефектів. Якщо репозиторій віддає той самий об'єкт, який зберігає, споживач може змінити його напряму, оминувши метод оновлення. Надійніше віддавати <b>копії</b> (розгортання чи <code>structuredClone</code>) і приймати копії. Тоді стан сховища змінюється лише через його методи, а не випадковим присвоєнням у чужому коді, і помилки такого роду зникають.",
      "Специфічні запити виходять за межі узагальненого інтерфейсу: «знайти користувача за поштою», «замовлення за період». Для них створюють <b>розширений інтерфейс</b>: <code>UserRepository extends Repository&lt;User&gt;</code> з додатковим методом <code>findByEmail</code>. Загальна частина реалізується один раз, а специфічні методи додаються до конкретного класу.",
      "Для швидкого пошуку без повного перебору реалізація в пам'яті може вести додатковий індекс, наприклад словник за поштою. Не ускладнюйте, поки не буде потреби: у навчальних і тестових сховищах повний перебір цілком нормальний. Головне, що інтерфейс однаковий, і при переході на базу з індексами споживачі не змінюються й нічого не помічають.",
    ],
    code: [
      raw`interface Entity {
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

const books = new InMemoryRepository<Book>();
books.add({ title: "Кобзар", year: 1840 });
books.add({ title: "Лісова пісня", year: 1911 });
console.log(books.update(2, { year: 1912 }));
console.log(books.remove(1), books.get(1));
console.log(books.list());
`,
      raw`const store = new Map<number, { title: string }>();
store.set(1, { title: "до" });

const leaked = store.get(1);
if (leaked) {
  leaked.title = "змінено ззовні";
}
console.log("без копії:", store.get(1));

const safeStore = new Map<number, { title: string }>();
safeStore.set(1, { title: "до" });

const copy = safeStore.get(1);
if (copy) {
  const changed = { ...copy, title: "змінено в копії" };
  console.log("копія:", changed);
}
console.log("зі сховищем:", safeStore.get(1));
`,
      raw`interface Entity {
  id: number;
}

interface Repository<T extends Entity> {
  add(item: Omit<T, "id">): T;
  list(): T[];
}

interface User extends Entity {
  email: string;
}

interface UserRepository extends Repository<User> {
  findByEmail(email: string): User | undefined;
}

class InMemoryUserRepository implements UserRepository {
  private users: User[] = [];

  add(item: Omit<User, "id">): User {
    const user = { ...item, id: this.users.length + 1 };
    this.users.push(user);
    return user;
  }

  list(): User[] {
    return [...this.users];
  }

  findByEmail(email: string): User | undefined {
    return this.users.find((user) => user.email === email);
  }
}

const users = new InMemoryUserRepository();
users.add({ email: "o@x.ua" });
users.add({ email: "i@x.ua" });
console.log(users.findByEmail("i@x.ua"), users.findByEmail("no@x.ua"));
`,
      raw`// не компілюється: id видає сам репозиторій, тому передати його при оновленні не можна
interface Entity {
  id: number;
}

interface Repository<T extends Entity> {
  update(id: number, patch: Partial<Omit<T, "id">>): T | undefined;
}

interface Book extends Entity {
  title: string;
}

declare const books: Repository<Book>;
books.update(1, { id: 5 });
`,
    ],
    note: "Узагальнений <code>Repository&lt;T&gt;</code> описує додавання, пошук, оновлення й видалення для будь-якої сутності з <code>id</code>. Приймайте <code>Omit&lt;T, 'id'&gt;</code>, віддавайте копії, а специфічні запити додавайте розширеним інтерфейсом.",
    work: "Сховища в пам'яті стають основою тестів і прототипів, а при зростанні проєкту їх замінюють реалізаціями з базою даних. Той самий узагальнений інтерфейс економить сотні рядків дублювання для кожної нової сутності.",
    tasks: [
      "Чому метод створення приймає <code>Omit&lt;T, 'id'&gt;</code>, а не <code>T</code>?",
      "Навіщо репозиторій віддає й приймає копії об'єктів, а не самі збережені об'єкти?",
    ],
  },
  {
    t: "Брендовані типи й доменні значення",
    ch: "Архітектура",
    adv: true,
    easy: "Два числа можуть бути ідентифікаторами користувача й замовлення, і компілятор не відрізнить їх. Брендований тип клеїть на число «етикетку», і переплутати їх уже не вийде.",
    p: [
      "TypeScript типізує <b>структурно</b>: два типи з однаковою формою взаємозамінні. Для ідентифікаторів це недолік: <code>UserId</code> і <code>OrderId</code> обидва є <code>number</code>, і виклик функції пошуку замовлення з ідентифікатором користувача спокійно скомпілюється, хоч це очевидна помилка. Така плутанина дає справжні баги: видалили не того користувача, показали чуже замовлення, списали гроші не з того рахунку.",
      "Рішення: <b>брендований тип</b> (branded, nominal). До базового типу додають вигаданий «бренд», який існує лише в типах: <code>type UserId = number &amp; { readonly __brand: 'UserId' }</code>. Звичайне число не належить цьому типу, а <code>UserId</code> не належить типу <code>OrderId</code>. Під час виконання це все ще звичайне число: бренду немає в JavaScript, тож жодних накладних витрат на пам'ять чи швидкість немає.",
      "Як створити значення брендованого типу? Лише через <b>конструктор-перевірку</b>: функцію <code>toUserId(n: number): UserId</code>, що перевіряє значення (ціле додатне) і робить єдине дозволене приведення <code>n as UserId</code>. Решта коду не вміє створювати <code>UserId</code> з довільного числа, тож усі існуючі значення вже пройшли перевірку. Так валідація перетворюється на властивість самого типу.",
      "Ідея <b>«розбирай, а не перевіряй»</b> з попередніх уроків продовжується: на межі парсер перетворює <code>unknown</code> на <code>UserId</code>, <code>Email</code>, <code>PositiveInt</code>. Усередині програми функції приймають ці типи й не повторюють перевірок, бо тип уже гарантує коректність. Рядок типу <code>Email</code> не може бути порожнім чи без <code>@</code>, адже інакше його не вдалося б створити.",
      "Брендовані типи придатні не лише для ідентифікаторів. Типи <code>Meters</code> і <code>Feet</code> захистять від додавання різних одиниць виміру. <code>NonEmptyString</code>, <code>Percentage</code> (від 0 до 100), <code>SafeHtml</code> (рядок, що пройшов очищення) закріплюють інваріанти. Функція виведення HTML, що приймає лише <code>SafeHtml</code>, не прийме звичайний рядок, і забути очищення стає неможливо.",
      "Обмеження: бренд існує лише на рівні типів. Приведення <code>as UserId</code> у чужому коді обходить захист, тому такі приведення тримають в одному місці, у конструкторі. Арифметика теж втрачає бренд: <code>userId + 1</code> дає звичайне <code>number</code>. Якщо арифметика потрібна, обгорніть її функціями, що повертають брендований результат. Для сутностей складніших за примітив використовують класи з приватними полями.",
      "Кілька порад. Називайте бренди так само, як і тип. Тримайте конструктори поруч із типом. Не брендуйте все підряд: для локальних змінних і тимчасових значень це зайве. Користь найбільша там, де різні значення одного примітивного типу легко переплутати: ідентифікатори, суми в різних валютах, одиниці виміру, рядки з різним статусом, наприклад сирий і очищений текст.",
    ],
    code: [
      raw`type UserId = number & { readonly __brand: "UserId" };

function toUserId(n: number): UserId {
  if (!Number.isInteger(n) || n <= 0) {
    throw new RangeError("некоректний UserId: " + n);
  }
  return n as UserId;
}

function describeUser(id: UserId): string {
  return "користувач №" + id;
}

const userId = toUserId(7);
console.log(describeUser(userId), userId + 1, typeof userId);

try {
  toUserId(-5);
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}
`,
      raw`// не компілюється: OrderId не можна передати там, де чекають UserId, а звичайне число теж не підходить
type UserId = number & { readonly __brand: "UserId" };
type OrderId = number & { readonly __brand: "OrderId" };

declare function getUser(id: UserId): string;
declare const orderId: OrderId;

getUser(orderId);
getUser(5);
`,
      raw`type Email = string & { readonly __brand: "Email" };

function parseEmail(text: string): Email | null {
  const normalized = text.trim().toLowerCase();
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(normalized) ? (normalized as Email) : null;
}

function send(to: Email, text: string): string {
  return "лист → " + to + ": " + text;
}

const email = parseEmail("  Olena@Example.COM ");
console.log(email ? send(email, "привіт") : "некоректна пошта");
console.log(parseEmail("oops"));
`,
      raw`type Meters = number & { readonly __unit: "m" };
type Feet = number & { readonly __unit: "ft" };

const meters = (n: number): Meters => n as Meters;
const feet = (n: number): Feet => n as Feet;

function feetToMeters(value: Feet): Meters {
  return meters(Math.round(value * 0.3048 * 100) / 100);
}

function addMeters(a: Meters, b: Meters): Meters {
  return meters(Math.round((a + b) * 100) / 100);
}

console.log(addMeters(meters(10), feetToMeters(feet(100))));
`,
      raw`type UserId = number & { readonly __brand: "UserId" };

const id = 5 as UserId;
const next = id + 1;

console.log(typeof next, id === (5 as UserId));
console.log("арифметика повертає звичайне number, а приведення as обходить перевірку");
`,
    ],
    note: "Брендований тип це базовий тип плюс вигаданий бренд: <code>number &amp; { __brand }</code>. Створюйте значення лише через функцію-перевірку з єдиним приведенням. Бренд існує тільки в типах, а арифметика його втрачає.",
    work: "Ідентифікатори, суми в різних валютах, одиниці виміру й очищені рядки перестають плутатися між собою. Компілятор ловить помилки, які раніше проявлялися лише в продакшені, коли хтось передав не те значення не туди.",
    tasks: [
      "Яку проблему розв'язують брендовані типи і чому звичайні <code>type UserId = number</code> її не розв'язують?",
      "Чому всі приведення до брендованого типу варто тримати в одній функції-конструкторі?",
    ],
  },
  {
    t: "Конфігурація: парсинг і валідація",
    ch: "Архітектура",
    adv: true,
    easy: "Конфігурація це налаштування, що приходять ззовні: змінні середовища, файли. Це ті самі «запечатані пакети», що й відповіді мережі: їх треба розібрати один раз на старті й далі працювати з надійним типом.",
    p: [
      "Налаштування програми, такі як порт, адреса бази, режим роботи й прапорці, приходять ззовні: зі змінних середовища, файлів, аргументів командного рядка. Усе це тексти без жодних типів. Типова помилка: розкидати читання змінних середовища по коду й щоразу перетворювати їх. Натомість конфігурацію <b>розбирають один раз на старті</b> в єдиний типізований об'єкт.",
      "Принцип <b>fail fast</b> («падай швидко»): якщо конфігурація некоректна, програма має відмовитися стартувати зі зрозумілим повідомленням, а не працювати з порожнім портом і впасти через годину в несподіваному місці. Парсер конфігурації збирає <i>всі</i> проблеми й показує їх разом: «PORT: очікувалось число; MODE: допустимі dev, prod, test». Так адміністратор виправляє все за один захід.",
      "Вхід це словник <code>Record&lt;string, string | undefined&gt;</code>: змінні середовища, де кожне значення рядок чи відсутнє. Парсер перетворює їх: порт у ціле від 1 до 65535, режим у літеральний тип <code>'dev' | 'prod' | 'test'</code>, прапорець відладки у булеве значення, список адрес в масив через роздільник. Результат це об'єкт <code>Config</code> із точними типами, з якими приємно працювати далі.",
      "Значення за замовчуванням і обов'язкові поля. Для частини налаштувань є розумні значення за замовчуванням (порт 3000), інші обов'язкові (адреса бази). Парсер відрізняє «не задано» від «задано некоректно»: перше бере значення за замовчуванням або повідомляє про відсутність, друге завжди помилка. Не підставляйте мовчки значення за замовчуванням для некоректних даних: це ховає помилки та дивує через місяці.",
      "Типи допомагають, коли схема опису одна: опис полів містить і тип, і спосіб розбору. Тоді <code>Config</code> виводиться з описів автоматично, як у бібліотеці zod. Вручну достатньо кількох функцій розбору й однієї функції <code>loadConfig</code>, що викликає їх і складає об'єкт. Результат типу «успіх із конфігурацією або список помилок» змушує викликача обробити невдачу.",
      "Безпека: не друкуйте секрети в журнал і в повідомленнях про помилки. Повідомлення «DATABASE_URL: порожньо» корисне, а повідомлення з повним рядком підключення з паролем це витік. Також вимикайте відладку за замовчуванням, а небезпечні значення, як-от відкритий доступ з будь-яких адрес чи вимкнена автентифікація, вимагайте явно й документуйте.",
      "Залежності конфігурації передавайте явно: <code>loadConfig(env)</code> приймає словник параметром, а не читає глобальне середовище. Тоді тест просто передає потрібний об'єкт. Готовий <code>Config</code> передають у корінь композиції з попереднього уроку, а решта коду отримує вже розібрані значення й нічого не знає про змінні середовища.",
    ],
    code: [
      raw`type Mode = "dev" | "prod" | "test";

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

  const debug = env.DEBUG === "true" || env.DEBUG === "1";
  const origins = (env.ORIGINS ?? "").split(",").map((origin) => origin.trim()).filter(Boolean);

  if (errors.length > 0 || !mode) {
    return { ok: false, errors };
  }
  return { ok: true, config: { port, mode, debug, origins } };
}

console.log(loadConfig({}));
console.log(loadConfig({ PORT: "8080", MODE: "prod", DEBUG: "1", ORIGINS: "https://a.ua, https://b.ua" }));
console.log(loadConfig({ PORT: "abc", MODE: "staging" }));
`,
      raw`// не компілюється: MODE має літеральний тип Mode, а рядок із середовища не підходить без перевірки
type Mode = "dev" | "prod" | "test";

const raw: string = "prod";
const mode: Mode = raw;
console.log(mode);
`,
      raw`console.log(Number(""), Number("  "), parseInt("8080abc", 10), Number("8080abc"));

const port = Number("");
console.log("порт з порожнього рядка:", port, Number.isInteger(port) && port >= 1);
`,
      raw`function parseBool(text: string | undefined, fallback: boolean): boolean | null {
  if (text === undefined) {
    return fallback;
  }
  const value = text.trim().toLowerCase();
  if (["true", "1", "yes"].includes(value)) {
    return true;
  }
  if (["false", "0", "no"].includes(value)) {
    return false;
  }
  return null;
}

console.log(["true", "1", "YES", "false", "0", "maybe"].map((value) => parseBool(value, false)).join(","));
console.log(parseBool(undefined, true));
`,
      raw`function mask(url: string): string {
  return url.replace(/:\/\/([^:@/]+):([^@/]+)@/, "://$1:***@");
}

console.log(mask("postgres://admin:secret123@db.example/app"));
console.log(mask("postgres://db.example/app"));
`,
    ],
    note: "Розбирайте конфігурацію один раз на старті в типізований об'єкт і збирайте всі помилки разом. Розрізняйте «не задано» й «задано некоректно», не підставляйте значення мовчки й не друкуйте секрети. Передавайте словник середовища параметром.",
    work: "Некоректний порт чи режим, що виявилися лише в бойовому режимі, коштують дорого. Швидке падіння на старті зі зрозумілим переліком проблем дозволяє виправити все за один раз і не шукати причину довго.",
    tasks: [
      "Що означає принцип fail fast для конфігурації і навіщо збирати всі помилки разом?",
      "Чому <code>Number('')</code> небезпечне при розборі числових налаштувань?",
    ],
  },
  {
    t: "Скінченні автомати на типах",
    ch: "Архітектура",
    adv: true,
    easy: "Скінченний автомат це схема станів і дозволених переходів між ними, як світлофор: з червоного можна лише в зелений. Типи можуть заборонити неможливі переходи ще до запуску програми.",
    p: [
      "Багато об'єктів мають <b>життєвий цикл</b>: замовлення (нове, оплачене, відправлене, доставлене), з'єднання (закрите, відкривається, відкрите), форма (редагується, надсилається, успіх, помилка). Скінченний автомат (finite state machine) описує це явно: перелік <b>станів</b>, <b>подій</b> і дозволені <b>переходи</b>. Усе, чого немає в таблиці переходів, заборонено, і це легко перевірити.",
      "Без автомата стан зазвичай розмазаний по булевих полях: «завантажується», «помилка», «готово», і можливі безглузді комбінації, як-от «завантажується й помилка водночас». Автомат замінює їх одним полем стану з <b>дискримінантним об'єднанням</b>: кожен стан має власний набір даних, а неможливі комбінації неможливо записати.",
      "Таблицю переходів описують об'єктом: для кожного стану подія веде до наступного стану. Приклад: з <code>idle</code> подія <code>start</code> веде в <code>running</code>, з <code>running</code> подія <code>pause</code> веде в <code>paused</code>, а з <code>done</code> немає виходів. Функція переходу дивиться в таблицю й повертає новий стан або повідомляє, що перехід недозволений. Вся логіка переходів живе в одному місці, і щоб додати новий стан чи подію, достатньо змінити таблицю, а не шукати розкидані по коду умови.",
      "Типи можуть <b>перевіряти переходи під час компіляції</b>. З таблиці, оголошеної через <code>as const</code>, виводять допустимі події для кожного стану за допомогою <code>keyof</code> та індексованого доступу. Функція переходу приймає стан і подію, що має належати цьому стану; тоді виклик із подією, якої стан не знає, не скомпілюється. Так документація переходів стає правилом, яке перевіряє компілятор.",
      "Дані станів. Різні стани несуть різні дані: у <code>running</code> є час старту, у <code>done</code> результат, у <code>failed</code> повідомлення про помилку. Дискримінантне об'єднання за полем <code>kind</code> описує це точно. Звуження за <code>kind</code> дає доступ лише до полів, що існують у цьому стані, а вичерпний <code>switch</code> із <code>never</code> нагадає обробити новий стан.",
      "Автомати легко тестувати, бо вони детерміновані: послідовність подій дає один і той самий кінцевий стан. Типова перевірка: пройти шлях подій і порівняти стан; перевірити, що недозволений перехід відхиляється; перевірити, що з кінцевого стану виходу нема. Табличні тести з розділу про тестування підходять ідеально: рядок таблиці це «початковий стан, подія, очікуваний результат».",
      "Коли автомат доречний: протоколи (з'єднання, автентифікація), майстри з кроками, обробка замовлень, інтерфейси з нетривіальними станами. Коли надмірний: два стани без складних правил, де звичайного булевого поля вистачає. Не бійтеся слова «автомат»: це лише акуратний спосіб записати правила, які вже є в голові розробника. Для великих систем існують бібліотеки на кшталт XState, але розуміння базової моделі з таблицею переходів і дискримінантним об'єднанням є основою всього.",
    ],
    code: [
      raw`const transitions = {
  idle: { start: "running" },
  running: { pause: "paused", finish: "done" },
  paused: { resume: "running" },
  done: {},
} as const;

type State = keyof typeof transitions;
type EventOf<S extends State> = keyof (typeof transitions)[S];

function next<S extends State>(state: S, event: EventOf<S>): State {
  const table: Record<string, string> = transitions[state];
  return table[String(event)] as State;
}

console.log(next("idle", "start"));
console.log(next("running", "finish"));
`,
      raw`// не компілюється: зі стану done немає події start, а зі стану idle немає події finish
const transitions = {
  idle: { start: "running" },
  running: { pause: "paused", finish: "done" },
  paused: { resume: "running" },
  done: {},
} as const;

type State = keyof typeof transitions;
type EventOf<S extends State> = keyof (typeof transitions)[S];

declare function next<S extends State>(state: S, event: EventOf<S>): State;

next("done", "start");
next("idle", "finish");
`,
      raw`type Job =
  | { kind: "queued" }
  | { kind: "running"; startedAt: number }
  | { kind: "done"; result: string }
  | { kind: "failed"; error: string };

function describe(job: Job): string {
  switch (job.kind) {
    case "queued":
      return "у черзі";
    case "running":
      return "виконується з " + job.startedAt;
    case "done":
      return "готово: " + job.result;
    case "failed":
      return "помилка: " + job.error;
  }
}

const jobs: Job[] = [
  { kind: "queued" },
  { kind: "running", startedAt: 5 },
  { kind: "done", result: "42" },
  { kind: "failed", error: "тайм-аут" },
];
console.log(jobs.map(describe).join(" | "));
`,
      raw`type Transitions = Record<string, Record<string, string>>;

const table: Transitions = {
  idle: { start: "running" },
  running: { pause: "paused", finish: "done" },
  paused: { resume: "running" },
  done: {},
};

function run(start: string, events: string[]): string[] {
  const path = [start];
  let state = start;
  for (const event of events) {
    const target = table[state]?.[event];
    if (target === undefined) {
      path.push("✗ " + event);
      break;
    }
    state = target;
    path.push(state);
  }
  return path;
}

console.log(run("idle", ["start", "pause", "resume", "finish"]).join(" → "));
console.log(run("idle", ["start", "start"]).join(" → "));
console.log(run("done", ["start"]).join(" → "));
`,
      raw`const table: Record<string, Record<string, string>> = {
  idle: { start: "running" },
  running: { pause: "paused", finish: "done" },
  paused: { resume: "running" },
  done: {},
};

const cases: Array<[from: string, event: string, expected: string | null]> = [
  ["idle", "start", "running"],
  ["running", "pause", "paused"],
  ["paused", "finish", null],
  ["done", "start", null],
];

for (const [from, event, expected] of cases) {
  const actual = table[from]?.[event] ?? null;
  console.log(actual === expected ? "ok  " : "FAIL", from, event, "→", actual);
}
`,
    ],
    note: "Автомат це стани, події й таблиця дозволених переходів. Дискримінантне об'єднання дає кожному стану власні дані, а типи з таблиці <code>as const</code> забороняють недозволені події. Тестуйте шлях подій, відхилення переходів і кінцеві стани.",
    work: "Замовлення, платежі, з'єднання й майстри з кроками мають життєвий цикл. Явна таблиця переходів не дозволяє, наприклад, відправити неоплачене замовлення чи двічі скасувати вже скасоване, і ці правила перевіряє компілятор.",
    tasks: [
      "Чим автомат зі станами-об'єднанням кращий за набір булевих полів?",
      "Як таблиця переходів з <code>as const</code> дозволяє компілятору заборонити недозволені події?",
    ],
  },
];
