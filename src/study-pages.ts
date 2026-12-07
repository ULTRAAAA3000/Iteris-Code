// Сторінки «Студії»: хаб і шість інтерактивних сторінок (сортування, складність, шпаргалки, картки, фокус-таймер, ідеї проєктів).
// Чистий модуль (без DOM): розмітку малює і браузер, і збірка. Без JS сторінки читаються: інтерактив з'являється після підключення study-mount.ts.
import { C } from "./data.ts";
import { courseName } from "./i18n-data.ts";
import { l, tr } from "./i18n.ts";
import { ico } from "./home-sections.ts";
import { cta, head } from "./platform-pages.ts";
import { BIGO, BOX_DAYS, SORTS, fmtClock, fmtOps, opsAt, shuffled, weekTotals, type BigOId, type SortId } from "./study-logic.ts";
import { CARDS } from "./study-data-cards.ts";
import { IDEAS, SHEETS } from "./study-data-ref.ts";
import { IDEA_TOPICS } from "./study-types.ts";
import type { Bi } from "./study-types.ts";
import { esc, escA } from "./util.ts";

export const STUDY_PATHS: readonly string[] = ["/study", "/sorting", "/bigo", "/cheatsheets", "/flashcards", "/focus", "/ideas", "/maze", "/structures", "/git-lab", "/regex-quest"];
/** Код у розмітці: `{{` екранується, щоб не плутатися з токенами шаблонів; на екрані й при копіюванні текст той самий */
const cx = (s: string): string => esc(s).replace(/\{\{/g, "&#123;{");
const bi = (b: Bi): string => esc(tr(b[0], b[1]));
/** Текст із `кодом` у зворотних лапках → <code> */
const rich = (b: Bi): string => bi(b).replace(/`([^`]+)`/g, "<code>$1</code>");
const name = (k: string): string => (C[k] ? courseName(k) : k.toUpperCase());

interface Tool { path: string; icon: string; uk: string; en: string; dUk: string; dEn: string }
const TOOLS: readonly Tool[] = [
  { path: "/sorting", icon: "bolt", uk: "Візуалізатор сортувань", en: "Sorting visualizer", dUk: "П'ять алгоритмів у русі: порівняння, обміни, швидкість і покроковий режим.", dEn: "Five algorithms in motion: comparisons, swaps, speed control and a step mode." },
  { path: "/bigo", icon: "data", uk: "Складність алгоритмів", en: "Big-O chart", dUk: "Графік зростання O(1)…O(n!) і таблиця: що буде, коли даних стане більше.", dEn: "A growth chart from O(1) to O(n!) and a table: what happens as data grows." },
  { path: "/cheatsheets", icon: "keys", uk: "Шпаргалки", en: "Cheat sheets", dUk: "Git, Bash, Python, JavaScript, SQL, HTML, CSS і регулярні вирази з пошуком і копіюванням.", dEn: "Git, Bash, Python, JavaScript, SQL, HTML, CSS and regex with search and copy." },
  { path: "/flashcards", icon: "flask", uk: "Картки для повторення", en: "Flashcards", dUk: "Сто карток з інтервальним повторенням: що знаєте, відкладається, що ні, повертається.", dEn: "A hundred cards with spaced repetition: what you know is postponed, what you don't comes back." },
  { path: "/focus", icon: "flag", uk: "Таймер фокусу", en: "Focus timer", dUk: "Помодоро з журналом: скільки хвилин ви вчилися цього тижня.", dEn: "A Pomodoro timer with a log of how many minutes you studied this week." },
  { path: "/ideas", icon: "globe", uk: "Ідеї проєктів", en: "Project ideas", dUk: "Тридцять ідей за рівнем і напрямом, кожна з планом кроків.", dEn: "Thirty ideas by level and topic, each with a step plan." },
  { path: "/maze", icon: "bolt", uk: "Пошук шляху", en: "Pathfinding", dUk: "BFS, DFS, жадібний пошук і A* на сітці: малюйте стіни, генеруйте лабіринт і дивіться, як алгоритм шукає вихід.", dEn: "BFS, DFS, greedy search and A* on a grid: draw walls, generate a maze and watch the algorithm look for the exit." },
  { path: "/structures", icon: "data", uk: "Структури даних", en: "Data structures", dUk: "Стек, черга й двійкове дерево пошуку: додавайте, шукайте, видаляйте й дивіться обходи крок за кроком.", dEn: "A stack, a queue and a binary search tree: add, search, delete and watch the traversals step by step." },
  { path: "/git-lab", icon: "keys", uk: "Git-тренажер", en: "Git trainer", dUk: "Безпечний термінал з git: команди, граф комітів і гілок та місії від init до злиття.", dEn: "A safe git terminal: commands, a commit and branch graph and missions from init to merge." },
  { path: "/regex-quest", icon: "keys", uk: "Regex-квест", en: "Regex quest", dUk: "П'ятнадцять рівнів: напишіть регулярний вираз, що підходить одним рядкам і не підходить іншим.", dEn: "Fifteen levels: write a regular expression that matches some lines and not others." },
];
const SORT_META: Readonly<Record<SortId, { uk: string; en: string; best: string; avg: string; worst: string; mem: string; dUk: string; dEn: string }>> = {
  bubble: { uk: "Бульбашкове", en: "Bubble sort", best: "n", avg: "n²", worst: "n²", mem: "1", dUk: "Сусідні елементи міняються місцями, поки найбільший не «спливе» вгору.", dEn: "Neighbours swap places until the largest one bubbles to the end." },
  insertion: { uk: "Вставками", en: "Insertion sort", best: "n", avg: "n²", worst: "n²", mem: "1", dUk: "Кожен новий елемент вставляється на своє місце серед уже впорядкованих.", dEn: "Each new element is inserted into its place among the sorted ones." },
  selection: { uk: "Вибором", en: "Selection sort", best: "n²", avg: "n²", worst: "n²", mem: "1", dUk: "Знаходимо найменший елемент і ставимо його на початок, далі так само для решти.", dEn: "Find the smallest element, put it first, then repeat for the rest." },
  merge: { uk: "Злиттям", en: "Merge sort", best: "n log n", avg: "n log n", worst: "n log n", mem: "n", dUk: "Ділимо навпіл, сортуємо половини й зливаємо їх в один впорядкований масив.", dEn: "Split in half, sort the halves and merge them into one sorted array." },
  quick: { uk: "Швидке", en: "Quicksort", best: "n log n", avg: "n log n", worst: "n²", mem: "log n", dUk: "Обираємо опорний елемент, менші кладемо ліворуч, більші праворуч і повторюємо.", dEn: "Pick a pivot, put smaller ones left and larger ones right, then repeat." },
};
export const SORT_NAMES: Readonly<Record<SortId, Bi>> = Object.fromEntries(SORTS.map((k) => [k, [SORT_META[k].uk, SORT_META[k].en] as Bi])) as Record<SortId, Bi>;

/** Друга смуга переходів: сторінки Студії */
export const studyNav = (cur: string): string => `<nav class="pf-nav lab-nav" aria-label="${tr("Інструменти Студії", "Study tools")}">${TOOLS.map((t) => `<a href="${l(t.path)}"${t.path === cur ? ' aria-current="page"' : ""}>${tr(t.uk, t.en)}</a>`).join("")}</nav>`;
export const top = (crumbs: string, cur: string, uk: string, en: string, subUk: string, subEn: string): string => `${head(crumbs, "/study", tr(uk, en), tr(subUk, subEn))}\n  ${studyNav(cur)}`;
export const more = (cur: string): string => `<section aria-labelledby="mr-h"><h2 class="section-title" id="mr-h">${tr("Ще в Студії", "More in the Study")}</h2><div class="hm-grid">${TOOLS.filter((t) => t.path !== cur).slice(0, 3).map((t) => `<a class="hm-card pf-link" href="${l(t.path)}"><h3>${tr(t.uk, t.en)} →</h3><p>${tr(t.dUk, t.dEn)}</p></a>`).join("")}</div></section>`;
const chips = (id: string, attr: string, items: readonly (readonly [string, string])[], all: string): string => `<div class="hm-chips" id="${id}" role="group" hidden><button type="button" class="chip-btn" data-${attr}="" aria-pressed="true">${all}</button>${items.map(([k, t]) => `<button type="button" class="chip-btn" data-${attr}="${esc(k)}" aria-pressed="false">${t}</button>`).join("")}</div>`;

/* ---------- Хаб ---------- */
export const studyHtml = (crumbs: string, btn: string): string => {
  const nItems = SHEETS.reduce((n, s) => n + s.items.length, 0);
  const stats: readonly (readonly [number, string, string])[] = [[SORTS.length, "алгоритмів сортування в русі", "sorting algorithms in motion"], [nItems, "рядків у шпаргалках", "cheat sheet lines"], [CARDS.length, "карток для повторення", "flashcards"], [IDEAS.length, "ідей для власних проєктів", "ideas for your own projects"]];
  return `${head(crumbs, "/study", tr("Студія", "The Study"), tr("Інструменти для навчання між уроками: алгоритми наочно, шпаргалки, картки, таймер фокусу й ідеї проєктів. Без реєстрації, прогрес зберігається у вашому браузері.", "Tools for learning between lessons: algorithms made visible, cheat sheets, flashcards, a focus timer and project ideas. No signup, progress is saved in your browser."))}
  ${studyNav("")}
  <section class="hm-stats lp2-stats" aria-label="${tr("Студія в цифрах", "The Study in numbers")}">${stats.map(([n, uk, en]) => `<div><b>${n}</b><span>${tr(uk, en)}</span></div>`).join("")}</section>
  <section aria-labelledby="st-h"><h2 class="section-title" id="st-h">${tr("Оберіть інструмент", "Pick a tool")}</h2>
    <div class="hm-grid lab-cards">${TOOLS.map((t) => `<a class="hm-card pf-link" href="${l(t.path)}">${ico(t.icon)}<h3>${tr(t.uk, t.en)}</h3><p>${tr(t.dUk, t.dEn)}</p></a>`).join("")}</div></section>
  <section aria-labelledby="st-l"><h2 class="section-title" id="st-l">${tr("Є ще Лабораторія", "There is also the Lab")}</h2><p class="section-sub">${tr("Редактор коду, порівняння мов, тренажер друку, вікторини й інструменти для щоденної роботи.", "A code editor, language compare, a typing trainer, quizzes and tools for everyday work.")} <a href="${l("/lab")}">${tr("Перейти до Лабораторії", "Go to the Lab")} →</a></p></section>
  ${cta(btn, tr("Теорія тримається на практиці", "Theory sticks through practice"), tr("У курсах кожне завдання це живий код, який перевіряється автоматично, а XP й серія днів рахуються самі.", "In the courses every task is live code that is checked automatically, and XP and streaks count themselves."))}`;
};

/* ---------- Сортування ---------- */
export const BAR_N = 24;
export const barsHtml = (arr: readonly number[]): string => arr.map((v) => `<i style="height:${Math.round((v / Math.max(...arr, 1)) * 100)}%" data-v="${v}"></i>`).join("");
export const sortingHtml = (crumbs: string, btn: string): string => `${top(crumbs, "/sorting", "Візуалізатор сортувань", "Sorting visualizer", "Дивіться, як п'ять алгоритмів упорядковують масив: помаранчеві стовпчики порівнюються, червоні міняються місцями.", "Watch five algorithms order an array: orange bars are being compared, red bars are swapped.")}
  <section class="so" id="so" aria-labelledby="so-h">
    <h2 class="section-title" id="so-h">${tr("Анімація", "Animation")}</h2>
    <div class="so-bar" id="so-bar" hidden>
      <label>${tr("Алгоритм", "Algorithm")} <select id="so-algo">${SORTS.map((k) => `<option value="${k}">${tr(SORT_META[k].uk, SORT_META[k].en)}</option>`).join("")}</select></label>
      <label>${tr("Розмір", "Size")} <input type="range" id="so-size" min="8" max="60" value="${BAR_N}"></label>
      <label>${tr("Швидкість", "Speed")} <input type="range" id="so-speed" min="1" max="10" value="6"></label>
    </div>
    <div class="so-bars" id="so-bars" role="img" aria-label="${tr("Стовпчики, що впорядковуються", "Bars being sorted")}">${barsHtml(shuffled(BAR_N, 1))}</div>
    <div class="so-stats" id="so-stats" hidden><span>${tr("Порівнянь", "Comparisons")} <b id="so-cmp">0</b></span><span>${tr("Записів", "Writes")} <b id="so-wr">0</b></span><span id="so-state" role="status"></span></div>
    <div class="ty-actions" id="so-actions" hidden><button class="btn" id="so-play" type="button">${tr("Старт", "Start")}</button><button class="btn" id="so-step" type="button">${tr("Крок", "Step")}</button><button class="btn" id="so-shuffle" type="button">${tr("Перемішати", "Shuffle")}</button></div>
  </section>
  <section aria-labelledby="so-t"><h2 class="section-title" id="so-t">${tr("Порівняння алгоритмів", "Algorithms compared")}</h2>
    <div class="st-wrap"><table class="st-table"><thead><tr><th scope="col">${tr("Алгоритм", "Algorithm")}</th><th scope="col">${tr("Найкраще", "Best")}</th><th scope="col">${tr("Середнє", "Average")}</th><th scope="col">${tr("Найгірше", "Worst")}</th><th scope="col">${tr("Пам'ять", "Memory")}</th></tr></thead><tbody>${SORTS.map((k) => { const m = SORT_META[k]; return `<tr><th scope="row">${tr(m.uk, m.en)}<small>${tr(m.dUk, m.dEn)}</small></th><td>O(${m.best})</td><td>O(${m.avg})</td><td>O(${m.worst})</td><td>O(${m.mem})</td></tr>`; }).join("")}</tbody></table></div>
    <p class="section-sub">${tr("Для малих масивів різниця непомітна, а для мільйона елементів O(n²) означає трильйон кроків. Спробуйте збільшити розмір і порахувати порівняння.", "On small arrays the difference is invisible, but for a million items O(n²) means a trillion steps. Try raising the size and compare the counters.")}</p></section>
  ${more("/sorting")}
  ${cta(btn, tr("Алгоритми це не лише теорія", "Algorithms are not just theory"), tr("У курсах ви напишете їх самі й одразу побачите, чи працює код.", "In the courses you write them yourself and see at once whether the code works."))}`;

/* ---------- Складність ---------- */
export const BIGO_META: Readonly<Record<BigOId, { f: string; uk: string; en: string; eUk: string; eEn: string }>> = {
  "1": { f: "O(1)", uk: "Стала", en: "Constant", eUk: "Доступ до елемента масиву за індексом", eEn: "Reading an array item by index" },
  log: { f: "O(log n)", uk: "Логарифмічна", en: "Logarithmic", eUk: "Двійковий пошук у відсортованому списку", eEn: "Binary search in a sorted list" },
  n: { f: "O(n)", uk: "Лінійна", en: "Linear", eUk: "Один прохід по списку", eEn: "One pass over a list" },
  nlog: { f: "O(n log n)", uk: "Лінійно-логарифмічна", en: "Linearithmic", eUk: "Злиття, швидке сортування", eEn: "Merge sort, quicksort" },
  n2: { f: "O(n²)", uk: "Квадратична", en: "Quadratic", eUk: "Два вкладені цикли", eEn: "Two nested loops" },
  "2n": { f: "O(2ⁿ)", uk: "Експоненційна", en: "Exponential", eUk: "Перебір усіх підмножин", eEn: "Trying every subset" },
  "n!": { f: "O(n!)", uk: "Факторіальна", en: "Factorial", eUk: "Перебір усіх перестановок", eEn: "Trying every permutation" },
};
export const BO_W = 600, BO_H = 280;
/** Лінії графіка для n від 1 до maxN; вісь Y обмежена ymax, тож швидкі функції лишаються видимими */
export function bigoPaths(maxN: number, ymax: number): string {
  return BIGO.map((id, i) => {
    const pts: string[] = [];
    for (let n = 1; n <= maxN; n++) { const y = Math.min(opsAt(id, n), ymax); pts.push(`${(((n - 1) / Math.max(maxN - 1, 1)) * BO_W).toFixed(1)},${(BO_H - (y / ymax) * BO_H).toFixed(1)}`); }
    return `<polyline class="bo-l bo-l${i}" data-id="${id}" fill="none" points="${pts.join(" ")}"/>`;
  }).join("");
}
export const bigoHtml = (crumbs: string, btn: string): string => {
  const ns = [10, 100, 1000];
  return `${top(crumbs, "/bigo", "Складність алгоритмів", "Big-O chart", "Побачте, чому деякі програми працюють миттєво, а інші «зависають»: графік зростання кількості кроків і таблиця для n = 10, 100 і 1000.", "See why some programs finish instantly while others “hang”: a growth chart of step counts and a table for n = 10, 100 and 1000.")}
  <section class="bo" id="bo" aria-labelledby="bo-h">
    <h2 class="section-title" id="bo-h">${tr("Графік зростання", "Growth chart")}</h2>
    <div class="bo-bar" id="bo-bar" hidden><label>${tr("Розмір даних n", "Data size n")}: <b id="bo-n">20</b> <input type="range" id="bo-range" min="5" max="40" value="20"></label></div>
    <svg class="bo-svg" id="bo-svg" viewBox="0 0 ${BO_W} ${BO_H}" preserveAspectRatio="none" role="img" aria-label="${tr("Лінії зростання кількості кроків", "Growth lines of step counts")}"><line x1="0" y1="${BO_H}" x2="${BO_W}" y2="${BO_H}" class="bo-ax"/><line x1="0" y1="0" x2="0" y2="${BO_H}" class="bo-ax"/><g id="bo-lines">${bigoPaths(20, 400)}</g></svg>
    <div class="bo-legend" id="bo-legend">${BIGO.map((id, i) => `<button type="button" class="bo-key bo-k${i}" data-id="${id}" aria-pressed="true" disabled>${BIGO_META[id].f}</button>`).join("")}</div>
    <p class="section-sub" id="bo-note">${tr("Вісь Y обрізано на 400 кроках, щоб швидкі функції були помітні: O(n!) і O(2ⁿ) вилітають за межі вже при невеликому n.", "The Y axis is cut at 400 steps so the fast functions stay visible: O(n!) and O(2ⁿ) leave the chart already at a small n.")}</p>
  </section>
  <section aria-labelledby="bo-t"><h2 class="section-title" id="bo-t">${tr("Скільки кроків", "How many steps")}</h2>
    <div class="st-wrap"><table class="st-table"><thead><tr><th scope="col">${tr("Складність", "Complexity")}</th>${ns.map((n) => `<th scope="col">n = ${n}</th>`).join("")}<th scope="col">${tr("Приклад", "Example")}</th></tr></thead><tbody>${BIGO.map((id) => { const m = BIGO_META[id]; return `<tr><th scope="row">${m.f}<small>${tr(m.uk, m.en)}</small></th>${ns.map((n) => `<td>${fmtOps(opsAt(id, n))}</td>`).join("")}<td>${tr(m.eUk, m.eEn)}</td></tr>`; }).join("")}</tbody></table></div>
    <p class="section-sub">${tr("Якщо один крок триває мільярдну частку секунди, O(n²) для n = 1000 це соту частку секунди, а O(2ⁿ) для n = 100 більше, ніж існує Всесвіт.", "If a step takes a billionth of a second, O(n²) for n = 1000 is a hundredth of a second, while O(2ⁿ) for n = 100 takes longer than the universe has existed.")}</p></section>
  ${more("/bigo")}
  ${cta(btn, tr("Пишіть швидкий код", "Write fast code"), tr("Курси вчать не лише синтаксису, а й тому, як обирати правильний підхід.", "The courses teach not only syntax but how to choose the right approach."))}`;
};

/* ---------- Шпаргалки ---------- */
export const cheatsheetsHtml = (crumbs: string, btn: string): string => {
  const total = SHEETS.reduce((n, s) => n + s.items.length, 0);
  return `${top(crumbs, "/cheatsheets", "Шпаргалки", "Cheat sheets", "Найпотрібніші команди й конструкції на одній сторінці. Шукайте за словом, обирайте мову й копіюйте рядок одним кліком.", "The most needed commands and constructs on one page. Search by word, pick a language and copy a line with one click.")}
  <section class="sh" id="sh" aria-labelledby="sh-h">
    <h2 class="section-title" id="sh-h">${tr("Шпаргалки", "Cheat sheets")}</h2>
    <div class="sh-bar" id="sh-bar" hidden><input type="search" id="sh-q" placeholder="${tr("Пошук: commit, цикл, join…", "Search: commit, loop, join…")}" aria-label="${tr("Пошук у шпаргалках", "Search the cheat sheets")}"><span class="sh-count" id="sh-count" role="status">${tr(`${total} рядків`, `${total} lines`)}</span></div>
    ${chips("sh-chips", "s", SHEETS.map((s) => [s.id, esc(tr(s.title[0].split(":")[0], s.title[1].split(":")[0]))] as const), tr("Усі", "All"))}
    ${SHEETS.map((s) => `<section class="sh-sheet" data-s="${s.id}" aria-labelledby="sh-${s.id}"><h3 id="sh-${s.id}">${bi(s.title)}</h3><ul class="sh-list">${s.items.map((it) => `<li data-t="${escA((it.code + " " + tr(it.note[0], it.note[1])).toLowerCase())}"><code>${cx(it.code)}</code><span>${bi(it.note)}</span></li>`).join("")}</ul></section>`).join("\n    ")}
    <p class="sh-empty" id="sh-empty" hidden>${tr("Нічого не знайдено. Спробуйте інше слово.", "Nothing found. Try another word.")}</p>
  </section>
  ${more("/cheatsheets")}
  ${cta(btn, tr("Шпаргалка не замінює розуміння", "A cheat sheet is not understanding"), tr("Уроки пояснюють, чому команда працює саме так, а завдання дають її застосувати.", "Lessons explain why a command works that way, and tasks let you apply it."))}`;
};

/* ---------- Картки ---------- */
export const TOPIC_NAME = (k: string): string => (k === "cs" ? tr("Основи", "Fundamentals") : name(k));
export const flashcardsHtml = (crumbs: string, btn: string): string => {
  const topics = Array.from(new Set(CARDS.map((c) => c.topic)));
  return `${top(crumbs, "/flashcards", "Картки для повторення", "Flashcards", "Запитання на одній стороні, відповідь на іншій. Ті, що ви знаєте, повертаються рідше, а ті, що ні, ще сьогодні.", "A question on one side, the answer on the other. Cards you know come back less often, and those you don't come back today.")}
  <section class="fc" id="fc" aria-labelledby="fc-h">
    <h2 class="section-title" id="fc-h">${tr("Повторення", "Review")}</h2>
    ${chips("fc-chips", "t", topics.map((k) => [k, esc(TOPIC_NAME(k))] as const), tr("Усі теми", "All topics"))}
    <div class="ty-stats" id="fc-stats" hidden><span>${tr("Нові", "New")} <b id="fc-new">${CARDS.length}</b></span><span>${tr("Вчу", "Learning")} <b id="fc-lrn">0</b></span><span>${tr("Знаю", "Known")} <b id="fc-kn">0</b></span><span>${tr("На сьогодні", "Due today")} <b id="fc-due">${CARDS.length}</b></span></div>
    <div class="fc-card" id="fc-card" hidden><small id="fc-topic"></small><p class="fc-q" id="fc-q"></p><p class="fc-a" id="fc-a" hidden></p></div>
    <div class="ty-actions" id="fc-actions" hidden><button class="btn" id="fc-flip" type="button">${tr("Показати відповідь", "Show answer")}</button><button class="btn" id="fc-ok" type="button" hidden>${tr("Знаю", "I know it")}</button><button class="btn" id="fc-no" type="button" hidden>${tr("Ще ні", "Not yet")}</button><button class="btn" id="fc-reset" type="button">${tr("Скинути прогрес", "Reset progress")}</button></div>
    <p class="section-sub">${tr(`Скриньки Лейтнера: після «Знаю» картка повертається через ${BOX_DAYS.slice(1).join(", ")} днів, після «Ще ні» зразу в першу скриньку.`, `Leitner boxes: after “I know it” a card returns in ${BOX_DAYS.slice(1).join(", ")} days, after “Not yet” it goes straight back to the first box.`)}</p>
  </section>
  <section aria-labelledby="fc-all"><h2 class="section-title" id="fc-all">${tr("Усі картки", "All cards")}</h2>
    ${topics.map((k) => `<h3 class="fc-grp">${esc(TOPIC_NAME(k))}</h3><div class="fq-list">${CARDS.filter((c) => c.topic === k).map((c) => `<details class="fq-item"><summary>${rich(c.q)}</summary><p>${rich(c.a)}</p></details>`).join("")}</div>`).join("\n    ")}</section>
  ${more("/flashcards")}
  ${cta(btn, tr("Знання закріплюються повторенням", "Knowledge sticks through repetition"), tr("Курси повертають вас до пройденого, а серія днів допомагає не кидати.", "The courses bring you back to what you've covered, and the daily streak helps you keep going."))}`;
};

/* ---------- Фокус ---------- */
export const FOCUS_PRESETS: readonly (readonly [number, number])[] = [[25, 5], [50, 10], [15, 3]];
export const focusHtml = (crumbs: string, btn: string): string => {
  const week = weekTotals({}, new Date());
  return `${top(crumbs, "/focus", "Таймер фокусу", "Focus timer", "Метод помодоро: коротка робота без відволікань і відпочинок. Журнал показує, скільки хвилин ви вчилися за останній тиждень.", "The Pomodoro method: short, distraction-free work and a break. The log shows how many minutes you studied over the last week.")}
  <section class="fo" id="fo" aria-labelledby="fo-h">
    <h2 class="section-title" id="fo-h">${tr("Таймер", "Timer")}</h2>
    <div class="fo-panel">
      <div class="hm-chips" id="fo-presets" role="group" aria-label="${tr("Тривалість", "Length")}" hidden>${FOCUS_PRESETS.map(([w, b], i) => `<button type="button" class="chip-btn" data-w="${w}" data-b="${b}" aria-pressed="${i === 0}">${w} + ${b} ${tr("хв", "min")}</button>`).join("")}</div>
      <div class="fo-clock" id="fo-clock" role="timer" aria-live="off">${fmtClock(25 * 60)}</div>
      <p class="fo-mode" id="fo-mode" role="status">${tr("Робота", "Focus")}</p>
      <div class="fo-meter" aria-hidden="true"><i id="fo-bar" style="width:0%"></i></div>
      <div class="ty-actions" id="fo-actions" hidden><button class="btn" id="fo-go" type="button">${tr("Старт", "Start")}</button><button class="btn" id="fo-skip" type="button">${tr("Пропустити", "Skip")}</button><button class="btn" id="fo-reset" type="button">${tr("Скинути", "Reset")}</button></div>
    </div>
    <h3 class="fo-h3">${tr("Останні 7 днів", "Last 7 days")}: <span id="fo-total">0</span> ${tr("хв", "min")}</h3>
    <div class="fo-week" id="fo-week" role="img" aria-label="${tr("Хвилини навчання по днях", "Study minutes per day")}">${week.map((d) => `<div><i style="height:2%" title="${d.key}: 0"></i><span>${d.key.slice(8)}</span></div>`).join("")}</div>
  </section>
  <section aria-labelledby="fo-how"><h2 class="section-title" id="fo-how">${tr("Як це працює", "How it works")}</h2>
    <ol class="fo-steps"><li>${tr("Оберіть одну задачу й запустіть таймер на 25 хвилин.", "Pick one task and start the timer for 25 minutes.")}</li><li>${tr("Працюйте лише над нею: телефон осторонь, вкладки закриті.", "Work only on it: phone aside, tabs closed.")}</li><li>${tr("Коли таймер дзвенить, відпочиньте 5 хвилин: пройдіться, випийте води.", "When the timer rings, rest for 5 minutes: walk, drink water.")}</li><li>${tr("Після чотирьох циклів зробіть довшу перерву на 15–30 хвилин.", "After four cycles take a longer break of 15–30 minutes.")}</li></ol>
    <p class="section-sub">${tr("Хвилини зараховуються в журнал, коли робочий цикл дійшов до кінця. Дані лишаються в цьому браузері.", "Minutes count in the log when a focus cycle runs to the end. The data stays in this browser.")}</p></section>
  ${more("/focus")}
  ${cta(btn, tr("Двадцять п'ять хвилин щодня", "Twenty-five minutes a day"), tr("Короткі регулярні заняття працюють краще за марафони раз на тиждень.", "Short regular sessions beat a weekly marathon."))}`;
};

/* ---------- Ідеї ---------- */
const TOPIC_UK: Readonly<Record<string, readonly [string, string]>> = { web: ["Сайти", "Web"], data: ["Дані", "Data"], backend: ["Сервери", "Servers"], games: ["Ігри", "Games"], tools: ["Інструменти", "Tools"], automation: ["Автоматизація", "Automation"] };
const LEVEL: readonly (readonly [string, string])[] = [["", ""], ["Новачок", "Beginner"], ["Середній", "Intermediate"], ["Просунутий", "Advanced"]];
export const ideasHtml = (crumbs: string, btn: string): string => `${top(crumbs, "/ideas", "Ідеї проєктів", "Project ideas", "Не знаєте, що створити? Оберіть рівень і напрям, натисніть «Випадкова» або перегляньте всі ідеї з планом кроків.", "Not sure what to build? Pick a level and a topic, press “Random” or browse all ideas with a step plan.")}
  <section class="id" id="id" aria-labelledby="id-h">
    <h2 class="section-title" id="id-h">${tr("Оберіть ідею", "Choose an idea")}</h2>
    ${chips("id-level", "lv", [1, 2, 3].map((n) => [String(n), esc(tr(LEVEL[n][0], LEVEL[n][1]))] as const), tr("Усі рівні", "All levels"))}
    ${chips("id-topic", "tp", IDEA_TOPICS.map((k) => [k, esc(tr(TOPIC_UK[k][0], TOPIC_UK[k][1]))] as const), tr("Усі напрями", "All topics"))}
    <div class="ty-actions" id="id-actions" hidden><button class="btn" id="id-rand" type="button">${tr("Випадкова ідея", "Random idea")}</button><span class="sh-count" id="id-count" role="status">${tr(`${IDEAS.length} ідей`, `${IDEAS.length} ideas`)}</span></div>
    <div class="hm-grid id-grid" id="id-grid">${IDEAS.map((i) => `<article class="hm-card id-card" data-lv="${i.level}" data-tp="${i.topic}" data-id="${esc(i.id)}"><small>${esc(tr(LEVEL[i.level][0], LEVEL[i.level][1]))} · ${esc(tr(TOPIC_UK[i.topic][0], TOPIC_UK[i.topic][1]))}</small><h3>${bi(i.title)}</h3><p>${bi(i.summary)}</p><p class="id-langs">${i.langs.map((k) => `<span>${esc(name(k))}</span>`).join("")}</p><details><summary>${tr("План кроків", "Step plan")}</summary><ol>${i.steps.map((s) => `<li>${bi(s)}</li>`).join("")}</ol></details></article>`).join("")}</div>
    <p class="sh-empty" id="id-empty" hidden>${tr("За цими умовами ідей немає. Змініть рівень або напрям.", "No ideas match. Change the level or the topic.")}</p>
  </section>
  ${more("/ideas")}
  ${cta(btn, tr("Найкращий проєкт це той, який ви закінчите", "The best project is the one you finish"), tr("Починайте з малого: ідея на кілька вечорів дає більше, ніж велика, кинута на півдорозі.", "Start small: an idea for a few evenings teaches more than a big one abandoned halfway."))}`;
