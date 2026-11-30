// Сторінки «Лабораторії»: хаб і сім інтерактивних сторінок (пісочниця, порівняння синтаксису, тренажер друку, інструменти, вікторини й задача дня, розбір помилок, професії).
// Чистий модуль (без DOM): розмітку малює і браузер, і збірка. Без JS сторінки читаються: інтерактив з'являється лише після підключення lab-mount.ts.
import { C } from "./data.ts";
import { courseName } from "./i18n-data.ts";
import { l, tr } from "./i18n.ts";
import { ico } from "./home-sections.ts";
import { CMP_LANGS } from "./lab-types.ts";
import { COMPARE, PUZZLES, TYPING } from "./lab-data-code.ts";
import { CAREERS, ERRORS, QUIZZES } from "./lab-data-learn.ts";
import { regexMatches, highlight, convertBase, parseColor, rgbToHsl, toHex, contrast, jsonFormat, parseStamp } from "./lab-logic.ts";
import { cta, head } from "./platform-pages.ts";
import { esc, escA } from "./util.ts";

export const LAB_PATHS: readonly string[] = ["/lab", "/playground", "/compare", "/typing", "/dev-tools", "/quiz", "/errors", "/careers"];
/** Код у розмітці: `{{` екранується, щоб не плутатися з токенами шаблонів; на екрані й при копіюванні текст той самий */
const cx = (s: string): string => esc(s).replace(/\{\{/g, "&#123;{");
const bi = (b: readonly [string, string]): string => esc(tr(b[0], b[1]));
const name = (k: string): string => (C[k] ? courseName(k) : k.toUpperCase());

interface Tool { path: string; icon: string; uk: string; en: string; dUk: string; dEn: string }
const TOOLS: readonly Tool[] = [
  { path: "/playground", icon: "play", uk: "Пісочниця", en: "Playground", dUk: "Пишіть HTML, CSS і JavaScript та одразу бачте результат поруч із консоллю.", dEn: "Write HTML, CSS and JavaScript and see the result next to a console right away." },
  { path: "/compare", icon: "scale", uk: "Порівняння синтаксису", en: "Syntax compare", dUk: "Те саме завдання в двох мовах поруч: цикли, функції, масиви, винятки.", dEn: "The same task in two languages side by side: loops, functions, arrays, exceptions." },
  { path: "/typing", icon: "keys", uk: "Тренажер друку коду", en: "Code typing trainer", dUk: "Друкуйте справжній код і міряйте швидкість та точність.", dEn: "Type real code and measure your speed and accuracy." },
  { path: "/dev-tools", icon: "wrench", uk: "Інструменти", en: "Tools", dUk: "Регулярні вирази, системи числення, кольори, Base64, JSON і час.", dEn: "Regular expressions, number bases, colours, Base64, JSON and time." },
  { path: "/quiz", icon: "trophy", uk: "Вікторини й задача дня", en: "Quizzes and daily puzzle", dUk: "Вісім вікторин і щоденна задача «Що виведе код?» з серією днів.", dEn: "Eight quizzes and a daily “What does this code print?” puzzle with a streak." },
  { path: "/errors", icon: "bug", uk: "Розбір помилок", en: "Error decoder", dUk: "Знайдіть повідомлення про помилку й дізнайтесь, що воно означає та як виправити.", dEn: "Find an error message and learn what it means and how to fix it." },
  { path: "/careers", icon: "user", uk: "Професії", en: "Careers", dUk: "Які навички потрібні в кожній ролі. Відмічайте, що вже вмієте.", dEn: "Which skills each role needs. Tick what you already know." },
];

/** Друга смуга переходів: інструменти Лабораторії */
export const labNav = (cur: string): string => `<nav class="pf-nav lab-nav" aria-label="${tr("Інструменти Лабораторії", "Lab tools")}">${TOOLS.map((t) => `<a href="${l(t.path)}"${t.path === cur ? ' aria-current="page"' : ""}>${tr(t.uk, t.en)}</a>`).join("")}</nav>`;
const top = (crumbs: string, cur: string, uk: string, en: string, subUk: string, subEn: string): string => `${head(crumbs, "/lab", tr(uk, en), tr(subUk, subEn))}\n  ${labNav(cur)}`;
const gridLinks = (items: readonly (readonly [string, string, string])[]): string => `<div class="hm-grid">${items.map(([p, t, d]) => `<a class="hm-card pf-link" href="${l(p)}"><h3>${t} →</h3><p>${d}</p></a>`).join("")}</div>`;
const more = (cur: string): string => `<section aria-labelledby="mr-h"><h2 class="section-title" id="mr-h">${tr("Ще в Лабораторії", "More in the Lab")}</h2>${gridLinks(TOOLS.filter((t) => t.path !== cur).slice(0, 3).map((t) => [t.path, tr(t.uk, t.en), tr(t.dUk, t.dEn)] as const))}</section>`;

/* ---------- Хаб ---------- */
export const labHtml = (crumbs: string, btn: string): string => {
  const nQ = QUIZZES.reduce((n, q) => n + q.qs.length, 0);
  const stats: readonly (readonly [number, string, string])[] = [[COMPARE.length * CMP_LANGS.length, "фрагментів коду в порівнянні", "code samples in the compare"], [PUZZLES.length, "задач «Що виведе код?»", "“What does this print?” puzzles"], [nQ, "питань вікторин", "quiz questions"], [ERRORS.length, "розборів помилок", "error write-ups"]];
  return `${head(crumbs, "/lab", tr("Лабораторія", "The Lab"), tr("Місце, де можна пограти з кодом без реєстрації: редактор, тренажери, вікторини й корисні інструменти.", "A place to play with code without signing up: an editor, trainers, quizzes and handy tools."))}
  <section class="hm-stats lp2-stats" aria-label="${tr("Лабораторія в цифрах", "The Lab in numbers")}">${stats.map(([n, uk, en]) => `<div><b>${n}</b><span>${tr(uk, en)}</span></div>`).join("")}</section>
  <section aria-labelledby="lab-h"><h2 class="section-title" id="lab-h">${tr("Оберіть, з чого почати", "Pick where to start")}</h2>
    <div class="hm-grid lab-cards">${TOOLS.map((t) => `<a class="hm-card pf-link" href="${l(t.path)}">${ico(t.icon)}<h3>${tr(t.uk, t.en)}</h3><p>${tr(t.dUk, t.dEn)}</p></a>`).join("")}</div></section>
  ${cta(btn, tr("Хочете більше практики?", "Want more practice?"), tr("У курсах сотні завдань з автоматичною перевіркою, а XP й серія днів рахуються самі.", "The courses have hundreds of tasks with automatic checking, and XP and streaks are counted for you."))}`;
};

/* ---------- Пісочниця ---------- */
export interface Preset { id: string; uk: string; en: string; html: string; css: string; js: string }
export const PRESETS: readonly Preset[] = [
  { id: "counter", uk: "Лічильник кліків", en: "Click counter", html: '<button id="b">Click me</button>\n<p>Clicks: <b id="n">0</b></p>', css: "body{font-family:sans-serif;text-align:center;padding:24px}\nbutton{font-size:18px;padding:10px 22px;border:2px solid #14213D;border-radius:10px;background:#FFE066;cursor:pointer}\nb{font-size:28px}", js: 'let n = 0;\ndocument.getElementById("b").onclick = () => {\n  n++;\n  document.getElementById("n").textContent = n;\n  console.log("click", n);\n};' },
  { id: "card", uk: "Картка з тінню", en: "Card with a shadow", html: '<div class="card">\n  <h2>Ada Lovelace</h2>\n  <p>The first programmer.</p>\n  <a href="#">Read more</a>\n</div>', css: "body{background:#f4f6fb;display:grid;place-items:center;height:100vh;margin:0;font-family:sans-serif}\n.card{background:#fff;border:2px solid #14213D;border-radius:16px;padding:20px 28px;box-shadow:6px 6px 0 #14213D}\n.card h2{margin:0 0 6px}\n.card a{color:#2F54EB;font-weight:700}", js: "" },
  { id: "light", uk: "Світлофор", en: "Traffic light", html: '<div class="box"><i id="r"></i><i id="y"></i><i id="g"></i></div>', css: "body{display:grid;place-items:center;height:100vh;margin:0;background:#14213D}\n.box{display:grid;gap:10px;padding:16px;background:#000;border-radius:14px}\ni{width:56px;height:56px;border-radius:50%;background:#333;transition:background .3s}\ni.on#r{background:#ff4d4f}i.on#y{background:#ffd666}i.on#g{background:#52c41a}", js: 'const ids = ["r", "y", "g"];\nlet k = 0;\nsetInterval(() => {\n  ids.forEach((id, i) => document.getElementById(id).classList.toggle("on", i === k));\n  k = (k + 1) % 3;\n}, 700);' },
  { id: "fizz", uk: "FizzBuzz у консолі", en: "FizzBuzz in the console", html: "<p>Open the console below.</p>", css: "body{font-family:sans-serif;padding:20px}", js: 'for (let i = 1; i <= 15; i++) {\n  let s = "";\n  if (i % 3 === 0) s += "Fizz";\n  if (i % 5 === 0) s += "Buzz";\n  console.log(s || i);\n}' },
];
export const playgroundHtml = (crumbs: string, btn: string): string => {
  const p = PRESETS[0];
  return `${top(crumbs, "/playground", "Пісочниця", "Playground", "Редактор HTML, CSS і JavaScript із живим переглядом. Код виконується лише у вашому браузері, у відокремленому вікні.", "An HTML, CSS and JavaScript editor with a live preview. Code runs only in your browser, inside an isolated frame.")}
  <section class="pg" id="pg" aria-labelledby="pg-h">
    <h2 class="section-title" id="pg-h">${tr("Редактор", "Editor")}</h2>
    <div class="pg-bar" hidden><label>${tr("Приклад", "Example")} <select id="pg-preset">${PRESETS.map((x) => `<option value="${x.id}">${tr(x.uk, x.en)}</option>`).join("")}</select></label><button class="btn primary" id="pg-run" type="button">▶ ${tr("Запустити", "Run")}</button><button class="btn" id="pg-copy" type="button">${tr("Копіювати посилання", "Copy link")}</button><span id="pg-status" aria-live="polite"></span></div>
    <div class="pg-grid">
      <div class="pg-edit">
        <label class="pg-ed"><span>HTML</span><textarea id="pg-html" spellcheck="false" rows="6">${cx(p.html)}</textarea></label>
        <label class="pg-ed"><span>CSS</span><textarea id="pg-css" spellcheck="false" rows="6">${cx(p.css)}</textarea></label>
        <label class="pg-ed"><span>JavaScript</span><textarea id="pg-js" spellcheck="false" rows="7">${cx(p.js)}</textarea></label>
      </div>
      <div class="pg-out"><div class="pg-prev" id="pg-prev"><p class="pg-nojs">${tr("Для живого перегляду потрібен JavaScript у браузері.", "A live preview needs JavaScript in your browser.")}</p></div>
        <div class="pg-con"><b>${tr("Консоль", "Console")}</b><pre id="pg-log" aria-live="polite"></pre></div></div>
    </div>
    <p class="section-sub">${tr("Посилання зберігає весь ваш код у собі: надішліть його другові, і він побачить те саме.", "The link keeps all your code inside it: send it to a friend and they will see the same thing.")}</p>
  </section>
  ${more("/playground")}
  ${cta(btn, tr("Готові до справжніх завдань?", "Ready for real tasks?"), tr("У курсах код перевіряють автоматичні тести.", "In the courses, automatic tests check your code."))}`;
};

/* ---------- Порівняння синтаксису ---------- */
export const compareHtml = (crumbs: string, btn: string): string => `${top(crumbs, "/compare", "Порівняння синтаксису", "Syntax compare", "Те саме завдання в семи мовах. Оберіть дві й дивіться, чим вони схожі та чим відрізняються.", "The same task in seven languages. Pick two and see how they are alike and how they differ.")}
  <section class="cp" id="cp" aria-labelledby="cp-h">
    <h2 class="section-title" id="cp-h">${tr("Дві мови поруч", "Two languages side by side")}</h2>
    <div class="cp-bar" hidden><label>${tr("Ліворуч", "Left")} <select id="cp-a">${CMP_LANGS.map((k) => `<option value="${k}">${esc(name(k))}</option>`).join("")}</select></label><label>${tr("Праворуч", "Right")} <select id="cp-b">${CMP_LANGS.map((k) => `<option value="${k}">${esc(name(k))}</option>`).join("")}</select></label></div>
    ${COMPARE.map((c) => `<article class="cp-topic"><h3>${bi(c.title)}</h3><p>${bi(c.note)}</p>
      <div class="cp-cols">${CMP_LANGS.map((k) => `<figure data-l="${k}"><figcaption>${esc(name(k))}</figcaption><pre><code>${cx(c.code[k])}</code></pre></figure>`).join("")}</div>
      <p class="cp-out"><b>${tr("Вивід", "Output")}:</b> <code>${cx(c.out.replace(/\n/g, " ⏎ "))}</code></p></article>`).join("")}
  </section>
  ${more("/compare")}
  ${cta(btn, tr("Вивчіть мову до кінця", "Learn a language end to end"), tr("Уроки, завдання й довідник для кожної з цих мов.", "Lessons, tasks and a reference for each of these languages."))}`;

/* ---------- Тренажер друку ---------- */
export const typingHtml = (crumbs: string, btn: string): string => {
  const langs = Array.from(new Set(TYPING.map((x) => x.lang)));
  const first = TYPING[0];
  return `${top(crumbs, "/typing", "Тренажер друку коду", "Code typing trainer", "Друкуйте справжній код: швидкість і точність рахуються наживо, а рекорд зберігається у вашому браузері.", "Type real code: speed and accuracy are counted live, and your record is kept in your browser.")}
  <section class="ty" id="ty" aria-labelledby="ty-h">
    <h2 class="section-title" id="ty-h">${tr("Вправа", "Exercise")}</h2>
    <div class="hm-chips" id="ty-chips" role="group" aria-label="${tr("Мова", "Language")}" hidden><button type="button" class="chip-btn" data-lang="" aria-pressed="true">${tr("Усі", "All")}</button>${langs.map((k) => `<button type="button" class="chip-btn" data-lang="${k}" aria-pressed="false">${esc(name(k))}</button>`).join("")}</div>
    <div class="ty-stats" id="ty-stats" hidden><span>${tr("Слів/хв", "WPM")} <b id="ty-wpm">0</b></span><span>${tr("Точність", "Accuracy")} <b id="ty-acc">100%</b></span><span>${tr("Час", "Time")} <b id="ty-time">0.0</b></span><span>${tr("Рекорд", "Best")} <b id="ty-best">—</b></span></div>
    <pre class="ty-target" id="ty-target" aria-label="${tr("Код для друку", "Code to type")}">${first ? cx(first.code) : ""}</pre>
    <textarea class="ty-input" id="ty-input" rows="5" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="${tr("Почніть друкувати тут", "Start typing here")}" aria-label="${tr("Поле для друку", "Typing field")}" hidden></textarea>
    <div class="ty-actions" id="ty-actions" hidden><button class="btn" id="ty-new" type="button">${tr("Нова вправа", "New exercise")}</button><button class="btn" id="ty-reset" type="button">${tr("Спочатку", "Restart")}</button></div>
    <p class="section-sub">${tr("Після Enter відступи вставляються самі. Швидкість: п'ять символів вважаємо одним словом.", "After Enter, indentation is inserted for you. Speed counts five characters as one word.")}</p>
  </section>
  ${more("/typing")}
  ${cta(btn, tr("Друк швидшає з практикою", "Typing gets faster with practice"), tr("У курсах кожне завдання це живий код, який ви пишете самі.", "In the courses, every task is live code that you write yourself."))}`;
};

/* ---------- Інструменти ---------- */
const SAMPLE_RX = { p: "\\b[\\w.]+@\\w+\\.\\w+\\b", f: "g", t: "Write to ana@example.com or bob@test.org today." };
const rxInitial = (): string => { const r = regexMatches(SAMPLE_RX.p, SAMPLE_RX.f, SAMPLE_RX.t); return r.ok ? highlight(SAMPLE_RX.t, r.matches) : ""; };
const bases = convertBase("255", 10);
const col = parseColor("#FFE066");
const colHsl = col ? rgbToHsl(col) : [0, 0, 0];
const SAMPLE_JSON = '{"name":"Ada","langs":["python","go"],"active":true}';
const jf = jsonFormat(SAMPLE_JSON, 2);
const ts = parseStamp("1700000000");
export const toolsHtml = (crumbs: string, btn: string): string => `${top(crumbs, "/dev-tools", "Інструменти", "Tools", "Шість маленьких інструментів, які щодня потрібні програмістам. Усе рахується у вашому браузері, дані нікуди не надсилаються.", "Six small tools programmers need every day. Everything is computed in your browser, and no data is sent anywhere.")}
  <section class="tl" id="tl" aria-labelledby="tl-h">
    <h2 class="section-title" id="tl-h">${tr("Оберіть інструмент", "Pick a tool")}</h2>
    <div class="tl-tabs" role="tablist" hidden>${[["rx", "Регулярні вирази", "Regex"], ["nb", "Числа", "Numbers"], ["cl", "Колір", "Colour"], ["b6", "Base64 і URL", "Base64 and URL"], ["js", "JSON", "JSON"], ["ts", "Час", "Time"]].map(([id, uk, en], i) => `<button type="button" role="tab" class="chip-btn" data-tl="${id}" aria-selected="${i === 0}">${tr(uk, en)}</button>`).join("")}</div>

    <div class="tl-panel" id="tl-rx" data-panel="rx"><h3>${tr("Регулярні вирази", "Regular expressions")}</h3>
      <div class="tl-row"><label class="hq-f"><span>${tr("Шаблон", "Pattern")}</span><input id="rx-p" value="${esc(SAMPLE_RX.p)}" spellcheck="false"></label><label class="hq-f tl-narrow"><span>${tr("Прапори", "Flags")}</span><input id="rx-f" value="${SAMPLE_RX.f}" spellcheck="false" maxlength="8"></label></div>
      <label class="hq-f"><span>${tr("Текст", "Text")}</span><textarea id="rx-t" rows="4" spellcheck="false">${esc(SAMPLE_RX.t)}</textarea></label>
      <div class="tl-out"><b id="rx-n"></b><div class="tl-hl" id="rx-h">${rxInitial()}</div><ol class="tl-list" id="rx-l"></ol></div></div>

    <div class="tl-panel" id="tl-nb" data-panel="nb"><h3>${tr("Системи числення", "Number bases")}</h3>
      <div class="tl-row"><label class="hq-f"><span>${tr("Число", "Number")}</span><input id="nb-v" value="255" spellcheck="false"></label><label class="hq-f tl-narrow"><span>${tr("Система", "Base")}</span><select id="nb-b"><option value="10">10</option><option value="2">2</option><option value="8">8</option><option value="16">16</option></select></label></div>
      <dl class="tl-kv" id="nb-o"><div><dt>2</dt><dd>${bases?.bin}</dd></div><div><dt>8</dt><dd>${bases?.oct}</dd></div><div><dt>10</dt><dd>${bases?.dec}</dd></div><div><dt>16</dt><dd>${bases?.hex}</dd></div></dl></div>

    <div class="tl-panel" id="tl-cl" data-panel="cl"><h3>${tr("Колір", "Colour")}</h3>
      <div class="tl-row"><label class="hq-f"><span>${tr("Колір (#hex, rgb() або hsl())", "Colour (#hex, rgb() or hsl())")}</span><input id="cl-v" value="#FFE066" spellcheck="false"></label><input id="cl-pick" type="color" value="#ffe066" aria-label="${tr("Вибір кольору", "Colour picker")}"></div>
      <div class="tl-sw" id="cl-sw" style="background:#FFE066"></div>
      <dl class="tl-kv" id="cl-o"><div><dt>HEX</dt><dd>${col ? toHex(col) : ""}</dd></div><div><dt>RGB</dt><dd>${col ? `${col.r}, ${col.g}, ${col.b}` : ""}</dd></div><div><dt>HSL</dt><dd>${colHsl[0]}, ${colHsl[1]}%, ${colHsl[2]}%</dd></div><div><dt>${tr("Контраст із чорним", "Contrast with black")}</dt><dd>${col ? contrast(col, { r: 0, g: 0, b: 0 }) : ""}</dd></div><div><dt>${tr("Контраст із білим", "Contrast with white")}</dt><dd>${col ? contrast(col, { r: 255, g: 255, b: 255 }) : ""}</dd></div></dl></div>

    <div class="tl-panel" id="tl-b6" data-panel="b6"><h3>Base64 ${tr("і URL", "and URL")}</h3>
      <label class="hq-f"><span>${tr("Текст", "Text")}</span><textarea id="b6-i" rows="3" spellcheck="false">Hello, world!</textarea></label>
      <div class="tl-btns"><button class="btn" type="button" data-b6="be">Base64 ${tr("кодувати", "encode")}</button><button class="btn" type="button" data-b6="bd">Base64 ${tr("розкодувати", "decode")}</button><button class="btn" type="button" data-b6="ue">URL ${tr("кодувати", "encode")}</button><button class="btn" type="button" data-b6="ud">URL ${tr("розкодувати", "decode")}</button></div>
      <pre class="tl-pre" id="b6-o" aria-live="polite"></pre></div>

    <div class="tl-panel" id="tl-js" data-panel="js"><h3>JSON</h3>
      <label class="hq-f"><span>JSON</span><textarea id="js-i" rows="5" spellcheck="false">${cx(SAMPLE_JSON)}</textarea></label>
      <div class="tl-btns"><button class="btn" type="button" data-js="2">${tr("Форматувати", "Format")}</button><button class="btn" type="button" data-js="0">${tr("Стиснути", "Minify")}</button></div>
      <pre class="tl-pre" id="js-o" aria-live="polite">${jf.ok ? cx(jf.out) : ""}</pre></div>

    <div class="tl-panel" id="tl-ts" data-panel="ts"><h3>${tr("Час", "Time")}</h3>
      <div class="tl-row"><label class="hq-f"><span>${tr("Unix-час (с або мс) чи дата ISO", "Unix time (s or ms) or an ISO date")}</span><input id="ts-v" value="1700000000" spellcheck="false"></label><button class="btn" id="ts-now" type="button" hidden>${tr("Зараз", "Now")}</button></div>
      <dl class="tl-kv" id="ts-o"><div><dt>ISO (UTC)</dt><dd>${ts?.iso}</dd></div><div><dt>${tr("Секунди", "Seconds")}</dt><dd>${ts?.sec}</dd></div><div><dt>${tr("Мілісекунди", "Milliseconds")}</dt><dd>${ts?.ms}</dd></div></dl></div>
  </section>
  ${more("/dev-tools")}
  ${cta(btn, tr("Інструменти для роботи, курси для навичок", "Tools for work, courses for skills"), tr("Реєстрація безкоштовна.", "Signing up is free."))}`;

/* ---------- Вікторини й задача дня ---------- */
const puzzleOpts = (n: number): string => PUZZLES[n].options.map((o, i) => `<button type="button" class="dz-opt" data-i="${i}"><code>${esc(o)}</code></button>`).join("");
export const quizHtml = (crumbs: string, btn: string): string => {
  const p = PUZZLES[0];
  return `${top(crumbs, "/quiz", "Вікторини й задача дня", "Quizzes and the daily puzzle", "Перевірте себе: щодня нова задача й вісім вікторин за мовами. Результати та серія днів зберігаються у вашому браузері.", "Test yourself: a new puzzle every day and eight quizzes by language. Results and your streak are kept in your browser.")}
  <section class="dz" id="daily" aria-labelledby="dz-h">
    <h2 class="section-title" id="dz-h">${tr("Задача дня", "Daily puzzle")} <span class="dz-streak" id="dz-streak" hidden></span></h2>
    <p class="section-sub">${tr("Що виведе цей код? Оберіть відповідь.", "What does this code print? Pick an answer.")}</p>
    <div class="dz-card"><small id="dz-lang">${esc(name(p.lang))}</small><pre><code id="dz-code">${cx(p.code)}</code></pre><div class="dz-opts" id="dz-opts">${puzzleOpts(0)}</div>
      <div class="dz-res" id="dz-res" aria-live="polite"></div><div class="dz-actions"><button class="btn" id="dz-more" type="button" hidden>${tr("Ще задача", "Another puzzle")}</button></div></div>
  </section>
  <section class="qz-sec" id="quizzes" aria-labelledby="qz-h">
    <h2 class="section-title" id="qz-h">${tr("Вікторини", "Quizzes")}</h2>
    <div class="qz-run" id="qz-run" aria-live="polite"></div>
    <div class="hm-grid qz-grid">${QUIZZES.map((q) => `<article class="hm-card qz" data-quiz="${q.id}"><h3>${bi(q.title)}</h3><p>${tr(`${q.qs.length} питань, близько ${Math.ceil(q.qs.length / 3)} хв`, `${q.qs.length} questions, about ${Math.ceil(q.qs.length / 3)} min`)}</p><p class="qz-best" data-best="${q.id}"></p><button class="btn primary qz-go" type="button" data-q="${q.id}" hidden>${tr("Почати", "Start")}</button>
      <details class="qz-key"><summary>${tr("Питання й відповіді", "Questions and answers")}</summary><ol>${q.qs.map((x) => `<li><b>${bi(x.q)}</b><ul>${x.options.map((o, i) => `<li${i === x.answer ? ' class="right"' : ""}>${bi(o)}${i === x.answer ? " ✓" : ""}</li>`).join("")}</ul><p>${bi(x.why)}</p></li>`).join("")}</ol></details></article>`).join("")}</div>
  </section>
  ${more("/quiz")}
  ${cta(btn, tr("Знаєте відповідь? Покажіть це в курсах", "Know the answer? Show it in the courses"), tr("За завдання нараховуються XP, а серія днів зростає.", "Tasks earn XP and your streak grows."))}`;
};

/* ---------- Розбір помилок ---------- */
export const errorsHtml = (crumbs: string, btn: string): string => {
  const langs = Array.from(new Set(ERRORS.map((e) => e.lang)));
  return `${top(crumbs, "/errors", "Розбір помилок", "Error decoder", "Скопіюйте повідомлення про помилку в пошук і дізнайтесь, чому воно з'явилось та як його виправити.", "Paste an error message into the search to learn why it appeared and how to fix it.")}
  <section class="er" id="er" aria-labelledby="er-h">
    <h2 class="section-title" id="er-h">${tr("Типові помилки", "Common errors")}</h2>
    <div class="pf-search" hidden><input id="er-q" type="search" placeholder="${tr("Пошук за текстом помилки", "Search by the error text")}" aria-label="${tr("Пошук помилки", "Search errors")}"><span id="er-n" aria-live="polite"></span></div>
    <div class="hm-chips" id="er-chips" role="group" aria-label="${tr("Мова", "Language")}" hidden><button type="button" class="chip-btn" data-l="" aria-pressed="true">${tr("Усі", "All")}</button>${langs.map((k) => `<button type="button" class="chip-btn" data-l="${k}" aria-pressed="false">${esc(name(k))}</button>`).join("")}</div>
    <div class="er-list">${ERRORS.map((e) => `<details class="er-item" data-l="${e.lang}" data-q="${escA((e.msg + " " + tr(e.title[0], e.title[1]) + " " + tr(e.cause[0], e.cause[1])).toLowerCase())}"><summary><span class="er-tag">${esc(name(e.lang))}</span><code>${esc(e.msg)}</code><span class="er-t">${bi(e.title)}</span></summary>
      <div class="er-body"><p><b>${tr("Чому так", "Why")}:</b> ${bi(e.cause)}</p><p><b>${tr("Як виправити", "How to fix")}:</b> ${bi(e.fix)}</p>
        <div class="er-code"><figure><figcaption>${tr("З помилкою", "With the error")}</figcaption><pre><code>${cx(e.bad)}</code></pre></figure><figure><figcaption>${tr("Виправлено", "Fixed")}</figcaption><pre><code>${cx(e.good)}</code></pre></figure></div></div></details>`).join("")}</div>
    <p class="gl-empty" id="er-empty" hidden>${tr("Такої помилки ще немає. Напишіть нам, і ми додамо.", "No such error yet. Write to us and we will add it.")}</p>
  </section>
  ${more("/errors")}
  ${cta(btn, tr("Помилки це частина навчання", "Errors are part of learning"), tr("У курсах біля кожної вимоги є підказка, а спроб скільки завгодно.", "Each requirement in the courses has a hint, and you can try as often as you like."))}`;
};

/* ---------- Професії ---------- */
export const careersHtml = (crumbs: string, btn: string): string => `${top(crumbs, "/careers", "Професії", "Careers", "Які навички потрібні в кожній ролі. Відмічайте те, що вже вмієте: наскільки ви близькі до ролі, видно одразу.", "Which skills each role needs. Tick what you already know and see how close you are to the role.")}
  <section class="cr" aria-labelledby="cr-h"><h2 class="section-title" id="cr-h">${tr("Ролі в ІТ", "Roles in IT")}</h2>
    <div class="cr-grid">${CAREERS.map((c) => `<article class="cr-card"><h3>${bi(c.title)}</h3><p>${bi(c.summary)}</p>
      <div class="rm-route" data-store="iteris-cr-${c.id}" data-n="${c.skills.length}" data-w="${tr("навичок", "skills")}"><div class="ck-meter"><div class="hq-meter" aria-hidden="true"><i class="ck-bar" style="width:0%"></i></div><span class="ck-count">${tr(`0 з ${c.skills.length} навичок`, `0 of ${c.skills.length} skills`)}</span></div>
        <ul class="cr-skills">${c.skills.map((s, i) => `<li><label><input type="checkbox" data-ck="${i}"><span>${bi(s)}</span></label></li>`).join("")}</ul></div>
      <h4>${tr("Що роблять щодня", "Day to day")}</h4><ul class="cr-daily">${c.daily.map((d) => `<li>${bi(d)}</li>`).join("")}</ul>
      <p class="lp2-links"><b>${tr("Курси", "Courses")}:</b> ${c.courses.filter((k) => C[k]).map((k) => `<a href="${l("/ref/" + k)}">${esc(courseName(k))}</a>`).join(" · ")}</p>
      <p class="lp2-links"><a href="${l("/roadmaps")}">${tr("Відкрити маршрути", "Open the roadmaps")} →</a></p></article>`).join("")}</div></section>
  ${more("/careers")}
  ${cta(btn, tr("Оберіть напрям і починайте", "Pick a track and start"), tr("Реєстрація безкоштовна, прогрес рахується сам.", "Signing up is free and progress is counted for you."))}`;
