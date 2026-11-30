// Сторінки-«платформа»: З чого почати, Маршрути, Спробувати, Словник, Часті запитання. Чистий модуль (без DOM): розмітку малює і браузер, і збірка.
// Поведінка (вкладки, відмітки прогресу, пошук) у platform-mount.ts; без JS кожна сторінка читається повністю.
import { C } from "./data.ts";
import { courseName } from "./i18n-data.ts";
import { l, tr, getLang } from "./i18n.ts";
import { demoHtml } from "./demo.ts";
import { homePlannerHtml, homeQuizHtml, estimate } from "./home-interactive.ts";
import { esc, escA } from "./util.ts";

export const PLATFORM_PATHS: readonly string[] = ["/getting-started", "/roadmaps", "/try", "/glossary", "/faq"];
const has = (k: string): boolean => !!C[k];

/** Смуга переходів між сторінками платформи: поточна позначена aria-current */
export const platformNav = (cur: string): string => {
  const items: readonly (readonly [string, string])[] = [
    ["/getting-started", tr("З чого почати", "Getting started")], ["/roadmaps", tr("Маршрути", "Roadmaps")], ["/try", tr("Спробувати", "Try it")], ["/lab", tr("Лабораторія", "Lab")], ["/study", tr("Студія", "Study")],
    ["/glossary", tr("Словник", "Glossary")], ["/faq", tr("Запитання", "FAQ")],
  ];
  return `<nav class="pf-nav" aria-label="${tr("Розділи платформи", "Platform sections")}">${items.map(([p, t]) => `<a href="${l(p)}"${p === cur ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>`;
};

export const head = (crumbs: string, cur: string, h1: string, sub: string): string => `
  ${crumbs}
  <h1 class="lp-h1">${h1}</h1>
  <p class="section-sub">${sub}</p>
  ${platformNav(cur)}`;
export const cta = (btn: string, h: string, p: string): string => `
  <section class="lp-cta"><h2>${h}</h2><p>${p}</p>${btn}</section>`;

/* ---------- Маршрути ---------- */

interface Route { id: string; uk: string; en: string; dUk: string; dEn: string; keys: readonly string[] }
const ROUTES: readonly Route[] = [
  { id: "web", uk: "Сайти", en: "Websites", dUk: "Від порожньої сторінки до живого інтерактивного сайту.", dEn: "From an empty page to a live, interactive website.", keys: ["html", "css", "js", "sql"] },
  { id: "data", uk: "Дані й автоматизація", en: "Data and automation", dUk: "Скрипти, що виконують нудну роботу, і запити до баз даних.", dEn: "Scripts that do the boring work, and database queries.", keys: ["python", "sql", "go"] },
  { id: "backend", uk: "Сервери й сервіси", en: "Servers and services", dUk: "Бекенд: логіка, дані й програми, які працюють у мережі.", dEn: "Backend: logic, data and programs that run on a network.", keys: ["python", "go", "java", "sql"] },
  { id: "systems", uk: "Швидкий код і ігри", en: "Fast code and games", dUk: "Як працює комп'ютер і як писати швидкі програми.", dEn: "How a computer works and how to write fast programs.", keys: ["c", "cpp", "go"] },
];
const WHY: Record<string, readonly [string, string]> = {
  html: ["Скелет сторінки: заголовки, списки, посилання, форми.", "The skeleton of a page: headings, lists, links, forms."],
  css: ["Колір, сітка й адаптивність: сторінка набуває вигляду.", "Colour, grid and responsiveness: the page gets its look."],
  js: ["Оживляє сторінку: кліки, форми, запити до сервера.", "Brings the page to life: clicks, forms, server requests."],
  sql: ["Зберігання й вибірка даних: запити до баз.", "Storing and selecting data: database queries."],
  python: ["Простий синтаксис: скрипти, дані, автоматизація.", "Simple syntax: scripts, data, automation."],
  go: ["Швидкі сервіси й мережеві програми, проста мова.", "Fast services and network programs in a simple language."],
  java: ["Великі застосунки: типи, класи, багата екосистема.", "Large applications: types, classes, a rich ecosystem."],
  c: ["Основи: пам'ять, вказівники, як працює комп'ютер.", "Fundamentals: memory, pointers, how a computer works."],
  cpp: ["Продуктивний код і ігри: ООП поверх C.", "High-performance code and games: OOP on top of C."],
};
const lessonsOf = (k: string): number => C[k].base ?? C[k].lessons;

export const roadmapsHtml = (crumbs: string, btn: string): string => `${head(crumbs, "/roadmaps", tr("Маршрути навчання", "Learning roadmaps"), tr("Оберіть мету й ідіть по кроках. Відмічайте пройдене: прогрес зберігається у вашому браузері.", "Pick a goal and follow the steps. Tick what you finish: progress is kept in your browser."))}
  <section class="rm" id="rm" aria-labelledby="rm-h">
    <h2 class="section-title" id="rm-h">${tr("Ваша мета", "Your goal")}</h2>
    <div class="rm-tabs" role="tablist" aria-label="${tr("Маршрут", "Roadmap")}" hidden>${ROUTES.map((r, i) => `<button type="button" role="tab" class="chip-btn" data-rm="${r.id}" aria-selected="${i === 0}">${tr(r.uk, r.en)}</button>`).join("")}</div>
    <label class="hq-f rm-hpw"><span>${tr("Годин на тиждень", "Hours per week")}: <b id="rm-hpw-v">5</b></span><input id="rm-hpw" type="range" min="1" max="20" value="5"></label>
    ${ROUTES.map((r) => {
      const ks = r.keys.filter(has), total = ks.reduce((n, k) => n + lessonsOf(k), 0), e = estimate(total, 5);
      return `<div class="rm-route" id="rm-${r.id}" data-route="${r.id}" data-store="iteris-rm-${r.id}" data-n="${total}">
      <div class="rm-sum"><div><h3>${tr(r.uk, r.en)}</h3><p>${tr(r.dUk, r.dEn)}</p></div>
        <div class="rm-stat"><b class="rm-time" data-n="${total}">${tr(`≈ ${e.weeks} тиж.`, `≈ ${e.weeks} wk`)}</b><small>${tr(`${total} уроків, близько ${e.hours} год`, `${total} lessons, about ${e.hours} h`)}</small></div></div>
      <div class="ck-meter"><div class="hq-meter" aria-hidden="true"><i class="ck-bar" style="width:0%"></i></div><span class="ck-count" data-total="${ks.length}">${tr(`0 з ${ks.length} кроків`, `0 of ${ks.length} steps`)}</span></div>
      <ol class="rm-steps">${ks.map((k, i) => `<li class="rm-step"><label class="rm-ck"><input type="checkbox" data-ck="${k}" aria-label="${tr("Пройдено", "Done")}: ${esc(courseName(k))}"><span aria-hidden="true">✓</span></label>
        <div class="rm-body"><small>${tr("Крок", "Step")} ${i + 1}</small><h4><a href="${l("/ref/" + k)}">${esc(courseName(k))}</a></h4><p>${tr(WHY[k]?.[0] ?? "", WHY[k]?.[1] ?? "")}</p><small>${tr(`${lessonsOf(k)} уроків`, `${lessonsOf(k)} lessons`)} · ${tr(`≈ ${estimate(lessonsOf(k), 5).hours} год`, `≈ ${estimate(lessonsOf(k), 5).hours} h`)}</small></div></li>`).join("")}</ol>
    </div>`;
    }).join("")}
  </section>
  <section class="rm-more" aria-labelledby="rm-m"><h2 class="section-title" id="rm-m">${tr("Не впевнені, що обрати?", "Not sure what to pick?")}</h2>
    <div class="hm-grid"><a class="hm-card pf-link" href="${l("/getting-started")}"><h3>${tr("З чого почати →", "Getting started →")}</h3><p>${tr("Тест із трьох питань і план на перший тиждень.", "A three-question quiz and a plan for your first week.")}</p></a>
    <a class="hm-card pf-link" href="${l("/try")}"><h3>${tr("Спробувати без входу →", "Try it without signing in →")}</h3><p>${tr("Маленьке завдання з автоматичною перевіркою.", "A small task with automatic checking.")}</p></a>
    <a class="hm-card pf-link" href="${l("/courses")}"><h3>${tr("Усі курси →", "All courses →")}</h3><p>${tr("Повний каталог із довідниками.", "The full catalog with references.")}</p></a></div></section>
  ${cta(btn, tr("Почніть із першого кроку", "Start with the first step"), tr("Реєстрація безкоштовна, прогрес по курсах рахується сам.", "Signing up is free and progress is counted for you."))}`;

/* ---------- З чого почати ---------- */

const WEEK: readonly (readonly [string, string, string])[] = [
  ["d1", "День 1: спробуйте демо-вправу", "Day 1: try the demo task"], ["d2", "День 2: пройдіть перший урок обраного курсу", "Day 2: finish the first lesson of your course"],
  ["d3", "День 3: виконайте перше завдання в терміналі", "Day 3: do your first task in the terminal"], ["d4", "День 4: повторіть слова зі словника", "Day 4: review the glossary terms"],
  ["d5", "День 5: ще два уроки поспіль", "Day 5: two more lessons in a row"], ["d6", "День 6: перегляньте довідник мови", "Day 6: look through the language reference"],
  ["d7", "День 7: підсумок тижня й план на наступний", "Day 7: wrap up the week and plan the next one"],
];
export const gettingStartedHtml = (crumbs: string, btn: string): string => `${head(crumbs, "/getting-started", tr("З чого почати", "Getting started"), tr("Три кроки: обрати мову, прикинути час і пройти свій перший тиждень.", "Three steps: pick a language, estimate the time and get through your first week."))}
  ${homeQuizHtml()}
  ${homePlannerHtml()}
  <section class="gs-week" aria-labelledby="gs-h">
    <h2 class="section-title" id="gs-h">${tr("Ваш перший тиждень", "Your first week")}</h2>
    <p class="section-sub">${tr("Короткі щоденні цілі. Відмічайте виконане: список зберігається у вашому браузері.", "Short daily goals. Tick what you finish: the list is kept in your browser.")}</p>
    <div class="rm-route" data-store="iteris-gs" data-n="7">
      <div class="ck-meter"><div class="hq-meter" aria-hidden="true"><i class="ck-bar" style="width:0%"></i></div><span class="ck-count" data-total="7">${tr("0 з 7 днів", "0 of 7 days")}</span></div>
      <ol class="rm-steps">${WEEK.map(([id, uk, en]) => `<li class="rm-step"><label class="rm-ck"><input type="checkbox" data-ck="${id}" aria-label="${tr(uk, en)}"><span aria-hidden="true">✓</span></label><div class="rm-body"><h4>${tr(uk, en)}</h4></div></li>`).join("")}</ol>
    </div>
  </section>
  <section aria-labelledby="gs-n"><h2 class="section-title" id="gs-n">${tr("Корисно під рукою", "Handy to have close")}</h2>
    <div class="hm-grid"><a class="hm-card pf-link" href="${l("/glossary")}"><h3>${tr("Словник →", "Glossary →")}</h3><p>${tr("Прості пояснення слів, які зустрінуться в перших уроках.", "Plain explanations of the words you will meet in the first lessons.")}</p></a>
    <a class="hm-card pf-link" href="${l("/roadmaps")}"><h3>${tr("Маршрути →", "Roadmaps →")}</h3><p>${tr("Що вчити далі, коли перша мова вже за плечима.", "What to learn next once your first language is behind you.")}</p></a>
    <a class="hm-card pf-link" href="${l("/faq")}"><h3>${tr("Запитання →", "FAQ →")}</h3><p>${tr("Відповіді про вартість, перевірку коду й дані.", "Answers about cost, code checking and data.")}</p></a></div></section>
  ${cta(btn, tr("Готові почати?", "Ready to start?"), tr("Зареєструйтесь безкоштовно й відкрийте перший урок.", "Sign up for free and open the first lesson."))}`;

/* ---------- Спробувати ---------- */

export const tryHtml = (crumbs: string, btn: string): string => `${head(crumbs, "/try", tr("Спробувати без входу", "Try it without signing in"), tr("Напишіть код у редакторі й одразу побачите перевірку: так само виглядають завдання в курсах.", "Write code in the editor and see the check right away: course tasks look exactly the same."))}
  ${demoHtml()}
  <section aria-labelledby="tr-n"><h2 class="section-title" id="tr-n">${tr("Що далі", "What next")}</h2>
    <div class="hm-grid"><a class="hm-card pf-link" href="${l("/getting-started")}"><h3>${tr("Обрати мову →", "Pick a language →")}</h3><p>${tr("Тест допоможе визначитись.", "The quiz helps you decide.")}</p></a>
    <a class="hm-card pf-link" href="${l("/how-it-works")}"><h3>${tr("Як це працює →", "How it works →")}</h3><p>${tr("Уроки, завдання, XP і серія днів.", "Lessons, tasks, XP and day streaks.")}</p></a>
    <a class="hm-card pf-link" href="${l("/courses")}"><h3>${tr("Каталог курсів →", "Course catalog →")}</h3><p>${tr("Усі мови з довідниками.", "Every language with references.")}</p></a></div></section>
  ${cta(btn, tr("Вам сподобалось?", "Did you like it?"), tr("У курсах таких завдань сотні, а XP за них нараховуються самі.", "The courses have hundreds of such tasks, and XP is awarded automatically."))}`;

/* ---------- Словник ---------- */

type Term = readonly [uk: string, en: string, dUk: string, dEn: string];
export const TERMS: readonly Term[] = [
  ["Алгоритм", "Algorithm", "Послідовність кроків, що веде до результату.", "A sequence of steps that leads to a result."],
  ["API", "API", "Набір правил, за якими одна програма просить щось в іншої.", "A set of rules for one program to ask another for something."],
  ["Аргумент", "Argument", "Значення, яке передають функції під час виклику.", "A value passed to a function when it is called."],
  ["Баг", "Bug", "Помилка в програмі, через яку вона працює не так, як задумано.", "A flaw that makes a program behave differently than intended."],
  ["Бібліотека", "Library", "Готовий код, який підключають замість того, щоб писати з нуля.", "Ready-made code you plug in instead of writing from scratch."],
  ["Булеве значення", "Boolean", "Значення «правда» або «неправда».", "A value that is either true or false."],
  ["Відлагодження", "Debugging", "Пошук і виправлення помилок у коді.", "Finding and fixing errors in code."],
  ["Вираз", "Expression", "Частина коду, яка обчислюється до значення.", "A piece of code that evaluates to a value."],
  ["Виняток", "Exception", "Подія-помилка, яку можна перехопити й обробити.", "An error event that can be caught and handled."],
  ["Git", "Git", "Система, що зберігає історію змін коду.", "A system that keeps the history of changes to code."],
  ["Запит", "Query", "Команда базі даних щось знайти чи змінити.", "A command asking a database to find or change something."],
  ["Змінна", "Variable", "Іменована комірка, у якій програма зберігає значення.", "A named box where a program keeps a value."],
  ["Індекс", "Index", "Допоміжна структура, що пришвидшує пошук у базі даних.", "A helper structure that speeds up lookups in a database."],
  ["Інтерпретатор", "Interpreter", "Програма, що виконує код рядок за рядком.", "A program that runs code line by line."],
  ["Клас", "Class", "Шаблон, за яким створюють об'єкти з однаковими властивостями й діями.", "A template for creating objects that share properties and actions."],
  ["Коментар", "Comment", "Текст у коді для людей: програма його ігнорує.", "Text in code meant for people: the program ignores it."],
  ["Компілятор", "Compiler", "Програма, що перетворює код на виконуваний файл.", "A program that turns code into an executable."],
  ["Консоль", "Console", "Вікно, де програма виводить текст і приймає ввід.", "A window where a program prints text and takes input."],
  ["Масив", "Array", "Впорядкований список значень, до яких звертаються за номером.", "An ordered list of values accessed by position."],
  ["Метод", "Method", "Функція, що належить об'єкту чи класу.", "A function that belongs to an object or class."],
  ["Область видимості", "Scope", "Місце в коді, де змінна доступна.", "The part of the code where a variable is available."],
  ["Об'єкт", "Object", "Набір даних і дій, об'єднаних під одним іменем.", "A bundle of data and actions under one name."],
  ["Оператор", "Operator", "Символ, що виконує дію над значеннями: +, -, ==.", "A symbol that acts on values: +, -, ==."],
  ["Параметр", "Parameter", "Ім'я для значення, яке функція очікує отримати.", "A name for a value a function expects to receive."],
  ["Покажчик", "Pointer", "Значення, що зберігає адресу іншого значення в пам'яті.", "A value that stores the memory address of another value."],
  ["Рекурсія", "Recursion", "Коли функція викликає сама себе.", "When a function calls itself."],
  ["Репозиторій", "Repository", "Сховище проєкту з історією змін.", "A project's storage with its change history."],
  ["Рефакторинг", "Refactoring", "Покращення коду без зміни його поведінки.", "Improving code without changing its behaviour."],
  ["Рядок", "String", "Текст як значення.", "Text as a value."],
  ["Синтаксис", "Syntax", "Правила запису коду мови.", "The rules for writing a language's code."],
  ["Словник даних", "Dictionary", "Структура «ключ і значення»: за ключем швидко знаходять значення.", "A key and value structure: you find a value quickly by its key."],
  ["Стек", "Stack", "Структура «останнім прийшов, першим вийшов».", "A last in, first out structure."],
  ["Структура даних", "Data structure", "Спосіб організувати дані так, щоб з ними було зручно працювати.", "A way of organising data so it is easy to work with."],
  ["Тест", "Test", "Код, що перевіряє, чи інший код працює правильно.", "Code that checks whether other code works correctly."],
  ["Тип даних", "Data type", "Вид значення: число, рядок, логічне значення тощо.", "The kind of a value: number, string, boolean and so on."],
  ["Умова", "Condition", "Перевірка «так чи ні», від якої залежить подальша робота програми.", "A yes or no check that decides what the program does next."],
  ["Функція", "Function", "Блок коду з іменем, який можна викликати багато разів.", "A named block of code you can call many times."],
  ["Фреймворк", "Framework", "Каркас, що задає структуру застосунку.", "A scaffold that gives an application its structure."],
  ["Цикл", "Loop", "Спосіб повторити дію кілька разів, не переписуючи код.", "A way to repeat an action without rewriting the code."],
  ["Черга", "Queue", "Структура «першим прийшов, першим вийшов».", "A first in, first out structure."],
];
export const glossaryHtml = (crumbs: string, btn: string): string => {
  const en = getLang() === "en";
  const items = TERMS.map((t) => ({ term: en ? t[1] : t[0], def: en ? t[3] : t[2] })).sort((a, b) => a.term.localeCompare(b.term, en ? "en" : "uk"));
  return `${head(crumbs, "/glossary", tr("Словник початківця", "Beginner's glossary"), tr(`${TERMS.length} слів, які зустрінуться в перших уроках будь-якої мови.`, `${TERMS.length} words you will meet in the first lessons of any language.`))}
  <section class="gl" id="gl-page" aria-labelledby="gl-h">
    <h2 class="section-title" id="gl-h">${tr("Терміни", "Terms")}</h2>
    <div class="pf-search" hidden><input id="gl-q" type="search" placeholder="${tr("Пошук слова", "Search a word")}" aria-label="${tr("Пошук у словнику", "Search the glossary")}"><span id="gl-n" aria-live="polite"></span></div>
    <dl class="gl-list">${items.map((x) => `<div class="gl-item" data-q="${escA((x.term + " " + x.def).toLowerCase())}"><dt id="t-${esc(x.term.toLowerCase().replace(/[^a-zа-яіїєґ0-9]+/gi, "-"))}">${esc(x.term)}</dt><dd>${esc(x.def)}</dd></div>`).join("")}</dl>
    <p class="gl-empty" id="gl-empty" hidden>${tr("Такого слова ще немає. Напишіть нам, і ми додамо.", "No such word yet. Write to us and we will add it.")}</p>
  </section>
  ${cta(btn, tr("Слова стануть звичними", "The words will become familiar"), tr("У кожному уроці вони зустрічаються в коді, який можна запустити.", "Every lesson uses them in code you can run."))}`;
};

/* ---------- Часті запитання ---------- */

type Faq = readonly [group: string, qUk: string, aUk: string, qEn: string, aEn: string];
const FAQ_GROUPS: readonly (readonly [string, string, string])[] = [["start", "Початок", "Getting started"], ["learn", "Навчання", "Learning"], ["site", "Платформа", "Platform"], ["data", "Дані й підтримка", "Data and support"]];
export const FAQ_PAGE: readonly Faq[] = [
  ["start", "Це справді безкоштовно?", "Так. Довідник відкритий усім, а уроки, завдання й кабінет безкоштовні. Вчитись можна без оплати.", "Is it really free?", "Yes. The reference is open to everyone, and lessons, tasks and your account are free. You can learn without paying."],
  ["start", "Чи потрібен досвід?", "Ні. Є рівень «Новачок»: пояснення простими словами й невеликі кроки. Починайте з першого уроку.", "Do I need experience?", "No. There is a Beginner level with plain explanations and small steps. Start with the first lesson."],
  ["start", "Яку мову обрати першою?", "Для швидкого результату беріть Python або JavaScript. Якщо не впевнені, пройдіть тест на сторінці «З чого почати».", "Which language should I pick first?", "For quick results take Python or JavaScript. If you are not sure, take the quiz on the Getting started page."],
  ["start", "Скільки часу займає курс?", "Орієнтовно 25 хвилин на урок із завданням. При п'яти годинах на тиждень базовий курс займає близько трьох місяців. Точніше підкаже планувальник.", "How long does a course take?", "Roughly 25 minutes per lesson with its task. At five hours a week a base course takes about three months. The planner gives a closer estimate."],
  ["learn", "Як працює перевірка коду?", "Автоматичні тести порівнюють результат вашої програми з вимогами. Ви бачите вивід і галочку чи хрестик за кожну вимогу. ШІ в перевірці не бере участі.", "How does code checking work?", "Automatic tests compare your program's result with the requirements. You see the output and a tick or a cross for each requirement. No AI takes part in the checking."],
  ["learn", "Що робити, якщо я застряг?", "Біля кожної невиконаної вимоги є підказка. Пробувати можна скільки завгодно, без штрафів. Допоможе й довідник мови, а ще можна написати в підтримку.", "What if I get stuck?", "Every unmet requirement has a hint. You can try as many times as you like, without penalties. The language reference helps, and you can write to support."],
  ["learn", "Чи можна змінити рівень або мову?", "Так, у будь-який момент. Блокувань немає: будь-який урок відкривається одразу.", "Can I change my level or language?", "Yes, at any time. Nothing is locked: any lesson opens right away."],
  ["learn", "Що таке XP і серія днів?", "XP нараховуються за уроки й завдання та показують прогрес. Серія днів рахує, скільки днів поспіль ви вчились.", "What are XP and day streaks?", "XP are awarded for lessons and tasks and show your progress. A streak counts how many days in a row you have studied."],
  ["site", "Чи потрібно щось встановлювати?", "Ні. Редактор, термінал і перевірка працюють у браузері.", "Do I need to install anything?", "No. The editor, terminal and checking all work in the browser."],
  ["site", "Чи працює сайт на телефоні?", "Так, сторінки перевірено на екранах від 360 пікселів. На телефоні замість важкого редактора відкривається простий.", "Does the site work on a phone?", "Yes, pages are tested on screens from 360 pixels. On a phone a simpler editor opens instead of the heavy one."],
  ["site", "Де виконується мій код?", "JavaScript виконується на вашому пристрої, код інших мов безпечно запускається на сервері.", "Where does my code run?", "JavaScript runs on your device, and code in other languages is safely run on a server."],
  ["site", "Мова інтерфейсу", "Публічні сторінки є українською й англійською. Уроки поки що українською.", "Interface language", "Public pages are available in Ukrainian and English. Lessons are in Ukrainian for now."],
  ["data", "Які дані ви збираєте?", "Мінімум: адресу для входу й ваш прогрес. Подробиці є на сторінці «Конфіденційність».", "What data do you collect?", "The minimum: the address you sign in with and your progress. Details are on the Privacy page."],
  ["data", "Як видалити акаунт чи вивантажити дані?", "У налаштуваннях кабінету є вивантаження всіх ваших даних і видалення акаунта.", "How do I delete my account or export my data?", "Your account settings have an export of all your data and an account deletion."],
  ["data", "Як написати в підтримку?", "Через сторінку «Підтримка»: опишіть помилку, ідею або побажання. Ми читаємо кожне звернення.", "How do I contact support?", "Through the Support page: describe a problem, an idea or a wish. We read every message."],
];
export const faqPageHtml = (crumbs: string, btn: string): string => `${head(crumbs, "/faq", tr("Часті запитання", "Frequently asked questions"), tr("Коротко про вартість, навчання, сайт і дані. Не знайшли відповідь? Напишіть нам.", "Briefly about cost, learning, the site and data. Did not find an answer? Write to us."))}
  <section class="fq" id="faq-page" aria-labelledby="fq-h">
    <h2 class="section-title" id="fq-h">${tr("Відповіді", "Answers")}</h2>
    <div class="pf-search" hidden><input id="faq-q" type="search" placeholder="${tr("Пошук за словами", "Search by words")}" aria-label="${tr("Пошук у запитаннях", "Search the questions")}"><span id="faq-n" aria-live="polite"></span></div>
    <div class="hm-chips" id="faq-chips" role="group" aria-label="${tr("Розділ", "Group")}" hidden><button type="button" class="chip-btn" data-g="" aria-pressed="true">${tr("Усі", "All")}</button>${FAQ_GROUPS.map(([id, uk, en]) => `<button type="button" class="chip-btn" data-g="${id}" aria-pressed="false">${tr(uk, en)}</button>`).join("")}</div>
    ${FAQ_GROUPS.map(([id, uk, en]) => `<div class="fq-group" data-g="${id}"><h3>${tr(uk, en)}</h3>${FAQ_PAGE.filter((f) => f[0] === id).map((f) => `<details class="fq-item" data-q="${escA(tr(f[1] + " " + f[2], f[3] + " " + f[4]).toLowerCase())}"><summary>${tr(f[1], f[3])}</summary><p>${tr(f[2], f[4])}</p></details>`).join("")}</div>`).join("")}
    <p class="gl-empty" id="faq-empty" hidden>${tr("Нічого не знайдено. Спробуйте інші слова або напишіть нам.", "Nothing found. Try other words or write to us.")}</p>
  </section>
  <section aria-labelledby="fq-s"><h2 class="section-title" id="fq-s">${tr("Не знайшли відповідь?", "Did not find your answer?")}</h2>
    <div class="hm-grid"><a class="hm-card pf-link" href="${l("/contact")}"><h3>${tr("Написати в підтримку →", "Write to support →")}</h3><p>${tr("Відповімо якнайшвидше.", "We will reply as soon as we can.")}</p></a>
    <a class="hm-card pf-link" href="${l("/how-it-works")}"><h3>${tr("Як це працює →", "How it works →")}</h3><p>${tr("Уроки, завдання й XP докладніше.", "Lessons, tasks and XP in more detail.")}</p></a>
    <a class="hm-card pf-link" href="${l("/privacy")}"><h3>${tr("Конфіденційність →", "Privacy →")}</h3><p>${tr("Які дані ми зберігаємо.", "What data we keep.")}</p></a></div></section>
  ${cta(btn, tr("Готові спробувати?", "Ready to try?"), tr("Реєстрація безкоштовна.", "Signing up is free."))}`;
