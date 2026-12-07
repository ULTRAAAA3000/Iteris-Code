// Сторінки «Алгоритми наочно» у Студії: пошук шляху на сітці й структури даних. Розмітка чиста (без DOM); поведінка в algo-mount.ts.
// Без JS сторінки читаються: пояснення й порівняльні таблиці є одразу, а інтерактив з'являється після підключення скриптів.
import { tr } from "./i18n.ts";
import { cta } from "./platform-pages.ts";
import { more, top } from "./study-pages.ts";
import { PATH_ALGOS, SAMPLE, type PathAlgo } from "./algo-logic.ts";

const ALGO_META: Readonly<Record<PathAlgo, { uk: string; en: string; short: string; dUk: string; dEn: string }>> = {
  bfs: { uk: "BFS (у ширину)", en: "BFS (breadth-first)", short: "Так", dUk: "Розходиться хвилею від старту, тож першим знаходить найкоротший шлях.", dEn: "Spreads in a wave from the start, so it finds the shortest path first." },
  dfs: { uk: "DFS (у глибину)", en: "DFS (depth-first)", short: "Ні", dUk: "Іде в один бік до глухого кута, потім повертається. Шлях знаходить, але часто довгий.", dEn: "Goes one way to a dead end, then backtracks. It finds a path, but often a long one." },
  greedy: { uk: "Жадібний пошук", en: "Greedy best-first", short: "Ні", dUk: "Завжди йде до клітинки, що найближча до фінішу. Швидкий, але легко потрапляє в пастки.", dEn: "Always heads for the cell closest to the goal. Fast, but easily trapped." },
  astar: { uk: "A*", en: "A*", short: "Так", dUk: "Поєднує пройдену відстань і оцінку до фінішу: шлях найкоротший, а клітинок відвідує менше за BFS.", dEn: "Combines distance travelled with an estimate to the goal: shortest path, fewer cells than BFS." },
};

export const pathfindingHtml = (crumbs: string, btn: string): string => `${top(crumbs, "/maze", "Пошук шляху", "Pathfinding", "Малюйте стіни, перетягуйте старт і фініш, генеруйте лабіринт і дивіться, як чотири алгоритми шукають вихід.", "Draw walls, drag the start and the goal, generate a maze and watch four algorithms look for the exit.")}
  <section class="pth" id="pf" aria-labelledby="pf-h">
    <h2 class="section-title" id="pf-h">${tr("Сітка", "The grid")}</h2>
    <div class="so-bar" id="pf-bar" hidden>
      <label>${tr("Алгоритм", "Algorithm")} <select id="pf-algo">${PATH_ALGOS.map((k) => `<option value="${k}">${tr(ALGO_META[k].uk, ALGO_META[k].en)}</option>`).join("")}</select></label>
      <label>${tr("Швидкість", "Speed")} <input type="range" id="pf-speed" min="1" max="10" value="7"></label>
    </div>
    <div class="pth-grid" id="pf-grid" role="img" aria-label="${tr("Сітка для пошуку шляху: клітинки, стіни, старт і фініш", "Pathfinding grid: cells, walls, a start and a goal")}"></div>
    <div class="so-stats" id="pf-stats" hidden><span>${tr("Відвідано", "Visited")} <b id="pf-vis">0</b></span><span>${tr("Довжина шляху", "Path length")} <b id="pf-len">0</b></span><span id="pf-state" role="status"></span></div>
    <div class="ty-actions" id="pf-actions" hidden>
      <button class="btn" id="pf-run" type="button">${tr("Знайти шлях", "Find path")}</button>
      <button class="btn" id="pf-maze" type="button">${tr("Лабіринт", "Maze")}</button>
      <button class="btn" id="pf-clear" type="button">${tr("Очистити стіни", "Clear walls")}</button>
      <button class="btn" id="pf-reset" type="button">${tr("Скинути шлях", "Reset path")}</button>
    </div>
    <p class="section-sub">${tr("Натисніть і проведіть по сітці, щоб малювати стіни. Зелена клітинка це старт, червона це фініш: їх можна перетягувати.", "Press and drag across the grid to draw walls. The green cell is the start and the red one is the goal: you can drag them.")}</p>
    <noscript><p>${tr("Для візуалізації потрібен JavaScript.", "The visualization needs JavaScript.")}</p></noscript>
  </section>
  <section aria-labelledby="pf-t"><h2 class="section-title" id="pf-t">${tr("Чим відрізняються алгоритми", "How the algorithms differ")}</h2>
    <div class="st-wrap"><table class="st-table"><thead><tr><th scope="col">${tr("Алгоритм", "Algorithm")}</th><th scope="col">${tr("Найкоротший шлях", "Shortest path")}</th><th scope="col">${tr("Ідея", "Idea")}</th></tr></thead><tbody>${PATH_ALGOS.map((k) => `<tr><th scope="row">${tr(ALGO_META[k].uk, ALGO_META[k].en)}</th><td>${tr(ALGO_META[k].short, ALGO_META[k].short === "Так" ? "Yes" : "No")}</td><td>${tr(ALGO_META[k].dUk, ALGO_META[k].dEn)}</td></tr>`).join("")}</tbody></table></div>
    <p class="section-sub">${tr("Такі алгоритми керують навігаторами, штучним інтелектом у іграх і маршрутизацією в мережах.", "Algorithms like these power navigation apps, game AI and network routing.")}</p></section>
  ${more("/maze")}
  ${cta(btn, tr("Алгоритми це не лише теорія", "Algorithms are not just theory"), tr("У курсах ви напишете їх самі й одразу побачите, чи працює код.", "In the courses you write them yourself and see at once whether the code works."))}`;

export const structuresHtml = (crumbs: string, btn: string): string => `${top(crumbs, "/structures", "Структури даних", "Data structures", "Стек, черга й двійкове дерево пошуку: додавайте й видаляйте елементи та дивіться, що відбувається всередині.", "A stack, a queue and a binary search tree: add and remove items and see what happens inside.")}
  <section class="ds" id="ds-stack" aria-labelledby="ds-s">
    <h2 class="section-title" id="ds-s">${tr("Стек: останній прийшов, перший пішов", "Stack: last in, first out")}</h2>
    <div class="ds-ctl" data-ds="stack" hidden><input class="ds-in" type="number" min="0" max="99" value="7" aria-label="${tr("Число", "Number")}"><button class="btn small" data-op="add" type="button">push</button><button class="btn small" data-op="pop" type="button">pop</button><button class="btn small ghost" data-op="clear" type="button">${tr("Очистити", "Clear")}</button></div>
    <div class="ds-stack" id="ds-stack-v" role="img" aria-label="${tr("Стек", "Stack")}"></div>
    <p class="ds-msg" id="ds-stack-m" role="status"></p>
    <p class="section-sub">${tr("Так працює кнопка «Назад» і скасування дій: останнє, що додали, знімається першим.", "This is how the Back button and undo work: the last thing added is removed first.")}</p>
  </section>
  <section class="ds" id="ds-queue" aria-labelledby="ds-q">
    <h2 class="section-title" id="ds-q">${tr("Черга: перший прийшов, перший пішов", "Queue: first in, first out")}</h2>
    <div class="ds-ctl" data-ds="queue" hidden><input class="ds-in" type="number" min="0" max="99" value="3" aria-label="${tr("Число", "Number")}"><button class="btn small" data-op="add" type="button">enqueue</button><button class="btn small" data-op="pop" type="button">dequeue</button><button class="btn small ghost" data-op="clear" type="button">${tr("Очистити", "Clear")}</button></div>
    <div class="ds-queue" id="ds-queue-v" role="img" aria-label="${tr("Черга", "Queue")}"></div>
    <p class="ds-msg" id="ds-queue-m" role="status"></p>
    <p class="section-sub">${tr("Так працюють черги завдань і друку: хто став першим, того й обслуговують першим.", "This is how task and print queues work: whoever joined first is served first.")}</p>
  </section>
  <section class="ds" id="ds-tree" aria-labelledby="ds-t">
    <h2 class="section-title" id="ds-t">${tr("Двійкове дерево пошуку", "Binary search tree")}</h2>
    <div class="ds-ctl" data-ds="tree" hidden><input class="ds-in" type="number" min="0" max="99" value="45" aria-label="${tr("Число", "Number")}"><button class="btn small" data-op="add" type="button">${tr("Додати", "Insert")}</button><button class="btn small" data-op="find" type="button">${tr("Знайти", "Search")}</button><button class="btn small" data-op="del" type="button">${tr("Видалити", "Delete")}</button><button class="btn small ghost" data-op="sample" type="button">${tr("Приклад", "Sample")}</button><button class="btn small ghost" data-op="clear" type="button">${tr("Очистити", "Clear")}</button></div>
    <div class="ds-ctl" id="ds-trav" hidden><span class="dash-muted">${tr("Обхід:", "Traversal:")}</span><button class="btn small ghost" data-tr="in" type="button">in-order</button><button class="btn small ghost" data-tr="pre" type="button">pre-order</button><button class="btn small ghost" data-tr="post" type="button">post-order</button><button class="btn small ghost" data-tr="level" type="button">${tr("по рівнях", "level order")}</button></div>
    <div class="ds-tree" id="ds-tree-v" role="img" aria-label="${tr("Двійкове дерево пошуку", "Binary search tree")}"></div>
    <p class="ds-msg" id="ds-tree-m" role="status"></p>
    <p class="section-sub">${tr("Менші значення йдуть ліворуч, більші праворуч, тому пошук щоразу відкидає половину дерева. Додайте числа ", "Smaller values go left, larger go right, so every step of a search discards half of the tree. Try inserting ")}${SAMPLE.slice(0, 5).join(", ")}${tr(" і порівняйте обходи.", " and compare the traversals.")}</p>
  </section>
  ${more("/structures")}
  ${cta(btn, tr("Структури даних варто написати самому", "Data structures are worth writing yourself"), tr("У курсах ви реалізуєте їх у коді й перевірите автоматичними тестами.", "In the courses you implement them in code and check them with automatic tests."))}`;
