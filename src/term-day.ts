// «Термін дня» в кабінеті: одне програмістське слово щодня з поясненням і прикладом; позначка «Знаю» зберігається в браузері.
import { escA, store } from "./util.ts";

export interface Term { id: string; t: string; d: string; ex: string }
export const TERMS: readonly Term[] = [
  { id: "var", t: "Змінна", d: "Іменована комірка пам'яті для значення.", ex: "let age = 18;" },
  { id: "const", t: "Константа", d: "Значення, яке після створення не змінюється.", ex: "const PI = 3.14;" },
  { id: "func", t: "Функція", d: "Іменований блок коду, який можна викликати багато разів.", ex: "function sq(x) { return x * x; }" },
  { id: "param", t: "Параметр", d: "Ім'я, через яке функція отримує вхідне значення.", ex: "function hi(name) {}" },
  { id: "ret", t: "Повернення", d: "Результат, який функція віддає тому, хто її викликав.", ex: "return a + b;" },
  { id: "loop", t: "Цикл", d: "Повторення дій, поки виконується умова.", ex: "for (let i = 0; i < 3; i++) {}" },
  { id: "cond", t: "Умова", d: "Перевірка «так чи ні», що вибирає гілку виконання.", ex: "if (x > 0) { … } else { … }" },
  { id: "arr", t: "Масив", d: "Впорядкований список значень із номерами позицій.", ex: "const a = [10, 20, 30];" },
  { id: "obj", t: "Об'єкт", d: "Набір пар «ключ: значення» про одну річ.", ex: "{ name: 'Ola', age: 20 }" },
  { id: "str", t: "Рядок", d: "Послідовність символів, тобто текст.", ex: "'Привіт, світе'" },
  { id: "bool", t: "Булеве значення", d: "Лише два варіанти: істина або хибність.", ex: "true, false" },
  { id: "bug", t: "Баг", d: "Помилка в програмі, через яку вона працює не так, як задумано.", ex: "ціле ділиться на 0" },
  { id: "debug", t: "Налагодження", d: "Пошук і виправлення помилок крок за кроком.", ex: "console.log(x);" },
  { id: "algo", t: "Алгоритм", d: "Чітка послідовність кроків для розв'язання задачі.", ex: "бінарний пошук" },
  { id: "rec", t: "Рекурсія", d: "Коли функція викликає сама себе на меншій задачі.", ex: "fact(n) = n * fact(n - 1)" },
  { id: "api", t: "API", d: "Набір правил, за якими одна програма просить дані в іншої.", ex: "fetch('/api/me')" },
  { id: "json", t: "JSON", d: "Текстовий формат обміну даними між програмами.", ex: "{\"id\": 1, \"ok\": true}" },
  { id: "http", t: "HTTP", d: "Протокол, яким браузер спілкується із сайтами.", ex: "GET /courses" },
  { id: "dom", t: "DOM", d: "Дерево елементів сторінки, яким керує JavaScript.", ex: "document.querySelector('h1')" },
  { id: "css", t: "Селектор", d: "Правило в CSS, що вказує, до яких елементів застосувати стилі.", ex: ".card > h3 { … }" },
  { id: "sql", t: "Запит SQL", d: "Команда, що читає або змінює дані в базі.", ex: "SELECT * FROM users;" },
  { id: "idx", t: "Індекс", d: "Допоміжна структура, що пришвидшує пошук у базі чи масиві.", ex: "a[0] — перший елемент" },
  { id: "git", t: "Коміт", d: "Знімок змін у git із коротким поясненням.", ex: "git commit -m 'fix'" },
  { id: "branch", t: "Гілка", d: "Окрема лінія змін, щоб не ламати основний код.", ex: "git switch -c feature" },
  { id: "class", t: "Клас", d: "Шаблон для створення об'єктів з однаковою поведінкою.", ex: "class Cat { meow() {} }" },
  { id: "compile", t: "Компіляція", d: "Перетворення вихідного коду у виконуваний файл.", ex: "gcc main.c -o app" },
  { id: "type", t: "Тип даних", d: "Вид значення: число, рядок, список тощо.", ex: "number, string, boolean" },
  { id: "scope", t: "Область видимості", d: "Місце в коді, де змінна доступна.", ex: "let всередині { }" },
  { id: "null", t: "Null", d: "Спеціальне значення «тут нічого немає».", ex: "let x = null;" },
  { id: "test", t: "Тест", d: "Код, що автоматично перевіряє, чи інший код працює правильно.", ex: "assert.equal(sum(2, 3), 5)" },
];

export const termOfDay = (now: Date): Term => TERMS[Math.floor(now.getTime() / 86400000) % TERMS.length];

const KEY = (uid: string): string => "ic-terms-" + uid;
export const loadKnown = (uid: string): string[] => { const v = store.get<unknown>(KEY(uid), []); return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && TERMS.some((t) => t.id === x)) : []; };
export const markKnown = (known: readonly string[], id: string): string[] => (TERMS.some((t) => t.id === id) && !known.includes(id) ? [...known, id] : [...known]);

export function termCard(uid: string, now: Date = new Date(), known: readonly string[] = loadKnown(uid)): string {
  const t = termOfDay(now), has = known.includes(t.id);
  return `<section class="card term-card" data-term-card aria-label="Термін дня"><h3>Термін дня</h3>
    <p class="term-t">${escA(t.t)}</p><p>${escA(t.d)}</p><code class="term-ex">${escA(t.ex)}</code>
    <div class="term-foot"><span class="dash-muted">Вивчено: <b>${known.length}</b> з ${TERMS.length}</span>${has ? `<span class="term-ok">✓ Знаю</span>` : `<button type="button" class="btn small" data-term-known="${t.id}">Знаю</button>`}</div></section>`;
}

export function mountTerm(uid: string): void {
  const b = document.querySelector<HTMLButtonElement>("[data-term-known]");
  if (!b || b.dataset.ready) return;
  b.dataset.ready = "1";
  b.addEventListener("click", () => {
    store.set(KEY(uid), markKnown(loadKnown(uid), b.dataset.termKnown ?? ""));
    const el = document.querySelector<HTMLElement>("[data-term-card]");
    if (el) { const tmp = document.createElement("div"); tmp.innerHTML = termCard(uid); el.replaceWith(tmp.firstElementChild as Node); }
  }, { once: true });
}
