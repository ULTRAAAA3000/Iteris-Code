// Додаткові блоки публічних сторінок (крім головної): каталог, «Як це працює», «Про проєкт», довідник мови. Мета: щоб сайт виглядав і читався як справжня платформа.
// Чистий модуль (без DOM і мережі); стилі в home.css (префікси hm- і lp2-). Цифри беруться з каталогу курсів (data.ts).
import { C, CATS, landingKeys } from "./data.ts";
import { catTitle, courseName } from "./i18n-data.ts";
import { cnt, l, tr } from "./i18n.ts";
import { ico } from "./home-sections.ts";
import { esc } from "./util.ts";

const has = (k: string): boolean => !!C[k];

/** «Обери за метою»: чого хочеться досягти, і з яких курсів почати */
export const catalogGoalsHtml = (): string => {
  const goals: readonly (readonly [string, string, string, readonly string[]])[] = [
    ["globe", tr("Робити сайти", "Build websites"), tr("Від розмітки й оформлення до інтерактивності.", "From markup and styling to interactivity."), ["html", "css", "js"]],
    ["data", tr("Дані й автоматизація", "Data and automation"), tr("Скрипти, запити до баз даних, обробка файлів.", "Scripts, database queries, file processing."), ["python", "sql", "bash"]],
    ["server", tr("Сервери й сервіси", "Servers and services"), tr("Бекенд, мережеві програми й застосунки.", "Backends, network programs and applications."), ["go", "java", "php"]],
    ["bolt", tr("Швидкий код і ігри", "Fast code and games"), tr("Мови, де ви самі керуєте пам'яттю й швидкістю.", "Languages where you control memory and speed."), ["cpp", "c"]],
    ["flag", tr("Перший крок у програмуванні", "First step into programming"), tr("Прості мови з швидким видимим результатом.", "Simple languages with quick visible results."), ["python", "js"]],
  ];
  return `
  <section aria-labelledby="goals">
    <h2 class="section-title" id="goals">${tr("Оберіть за метою", "Choose by goal")}</h2>
    <p class="section-sub">${tr("Не знаєте, яка мова вам потрібна? Почніть з того, що хочете створити.", "Not sure which language you need? Start from what you want to make.")}</p>
    <div class="hm-grid">
      ${goals.map(([ic, t, d, ks]) => `<div class="hm-card">${ico(ic)}<h3>${t}</h3><p>${d}</p><p class="lp2-links">${ks.filter(has).map((k) => `<a href="${l("/ref/" + k)}">${courseName(k)}</a>`).join(" · ")}</p></div>`).join("")}
    </div>
  </section>`;
};

/** Як влаштований курс: два рівні, глави, завдання, проєкти */
export const catalogStructureHtml = (): string => {
  const big = Object.keys(C).filter((k) => !!C[k].base);
  return `
  <section aria-labelledby="struct">
    <h2 class="section-title" id="struct">${tr("Як влаштований курс", "How a course is built")}</h2>
    <ol class="lp2-steps">
      <li><b>${tr("Глави", "Chapters")}</b><span>${tr("Уроки йдуть від простого до складного й розбиті на глави з назвами.", "Lessons go from simple to advanced and are split into named chapters.")}</span></li>
      <li><b>${tr("Урок і приклад", "Lesson and example")}</b><span>${tr("Пояснення простими словами, одразу код, який можна запустити.", "A plain-words explanation, then code you can run right away.")}</span></li>
      <li><b>${tr("Завдання з перевіркою", "A checked task")}</b><span>${tr("Ви пишете код, а автоматичні тести кажуть, що виконано.", "You write code and automatic tests tell you what is done.")}</span></li>
      <li><b>${tr("Два рівні", "Two levels")}</b><span>${big.length ? tr(`У ${cnt(big.length, "course")} є базовий і просунутий шлях. Рівень можна змінити будь-коли.`, `${cnt(big.length, "course")} have a base and an advanced path. You can switch at any time.`) : tr("Базовий і просунутий шлях. Рівень можна змінити будь-коли.", "A base and an advanced path. You can switch at any time.")}</span></li>
    </ol>
  </section>`;
};

/** Схема «Як це працює»: чотири кроки й ілюстрація екрана уроку */
export const howFlowHtml = (): string => `
  <section aria-labelledby="flow">
    <h2 class="section-title" id="flow">${tr("Шлях від першого уроку до практики", "From the first lesson to practice")}</h2>
    <ol class="lp2-steps lp2-flow">
      <li><b>${tr("1. Оберіть мову", "1. Pick a language")}</b><span>${tr("І рівень: новачок, середній чи впевнений.", "And a level: beginner, intermediate or confident.")}</span></li>
      <li><b>${tr("2. Прочитайте урок", "2. Read a lesson")}</b><span>${tr("Коротко, з аналогією й прикладом коду.", "Short, with an analogy and a code example.")}</span></li>
      <li><b>${tr("3. Напишіть код", "3. Write code")}</b><span>${tr("У редакторі в браузері, нічого не встановлюючи.", "In the in-browser editor, with nothing to install.")}</span></li>
      <li><b>${tr("4. Отримайте результат", "4. Get the result")}</b><span>${tr("Вивід програми й галочки за кожну вимогу.", "Program output and a tick for every requirement.")}</span></li>
    </ol>
    <div class="lp2-screen" role="img" aria-label="${tr("Схема екрана: текст уроку ліворуч, редактор і термінал праворуч", "Screen sketch: lesson text on the left, editor and terminal on the right")}">
      <div class="lp2-pane lp2-lesson">
        <small>${tr("Урок 7 · Цикли", "Lesson 7 · Loops")}</small>
        <h3>${tr("Повторюємо дії", "Repeating actions")}</h3>
        <p>${tr("Цикл схожий на програвач: одна пісня грає, поки ви не зупините.", "A loop is like a music player: the same song plays until you stop it.")}</p>
        <i></i><i></i><i class="s"></i>
        <div class="lp2-note"><b>${tr("Запам'ятайте", "Remember")}</b> ${tr("цикл потребує умови зупинки.", "a loop needs a stop condition.")}</div>
      </div>
      <div class="lp2-pane lp2-code">
        <div class="lp2-bar"><span>main.py</span><span class="lp2-run">▶ ${tr("Запустити", "Run")}</span></div>
        <pre>for i in range(3):
    print("Hi", i)</pre>
        <div class="lp2-out"><span>Hi 0</span><span>Hi 1</span><span>Hi 2</span><b>✓ 2 / 2</b></div>
      </div>
    </div>
  </section>`;

/** Цифри платформи для «Про проєкт» */
export const aboutNumbersHtml = (): string => {
  const keys = landingKeys();
  const total = keys.reduce((n, k) => n + C[k].lessons, 0);
  const full = keys.filter((k) => C[k].lessons >= 100).length;
  return `
  <section class="hm-stats lp2-stats" aria-label="${tr("Платформа в цифрах", "The platform in numbers")}">
    <div><b>${keys.length}</b><span>${tr("мов і технологій", "languages and technologies")}</span></div>
    <div><b>${total}</b><span>${tr("уроків із прикладами", "lessons with examples")}</span></div>
    <div><b>${full}</b><span>${tr("повних курсів по 110 уроків", "full courses of 110 lessons")}</span></div>
    <div><b>${Object.keys(CATS).length}</b><span>${tr("напрямів у каталозі", "categories in the catalog")}</span></div>
  </section>`;
};

/** Що вже зроблено й що далі: чесно, без обіцянок дат */
export const aboutRoadmapHtml = (): string => {
  const done = landingKeys().filter((k) => C[k].lessons >= 100).map(courseName);
  const col = (title: string, cls: string, items: readonly string[]): string => `<div class="lp2-col ${cls}"><h3>${title}</h3><ul>${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
  return `
  <section aria-labelledby="road">
    <h2 class="section-title" id="road">${tr("Що вже є і що далі", "What exists and what is next")}</h2>
    <p class="section-sub">${tr("Платформа росте щотижня. Порядок планів може змінитися, дат не обіцяємо.", "The platform grows every week. The order of plans may change, and we do not promise dates.")}</p>
    <div class="lp2-road">
      ${col(tr("Уже працює", "Already working"), "done", [
        tr(`Повні курси: ${done.join(", ")}`, `Full courses: ${done.join(", ")}`),
        tr("Завдання з автоматичною перевіркою в браузері", "Tasks with automatic checking in the browser"),
        tr("Два рівні в великих курсах", "Two levels in the big courses"),
        tr("Довідник кожної мови без реєстрації", "A reference for every language without signing up"),
      ])}
      ${col(tr("Дописуємо", "In progress"), "now", [
        tr("Решта курсів до того ж обсягу", "The remaining courses to the same scope"),
        tr("Проєкти за технічним завданням для більшої кількості мов", "Specification projects for more languages"),
        tr("Новий вигляд публічних сторінок", "A refreshed look for the public pages"),
      ])}
      ${col(tr("Далі", "Next"), "next", [
        tr("Англійська версія уроків", "An English version of the lessons"),
        tr("Нові теми й напрямки за вашими побажаннями", "New topics and tracks based on your requests"),
      ])}
    </div>
  </section>`;
};

/** Низ сторінки довідника: що далі після нього, швидкі факти й сусідні мови */
export const refNextHtml = (k: string): string => {
  const c = C[k];
  const cat = c ? c.cat : undefined;
  const near = cat && CATS[cat] ? CATS[cat].courses.filter((x) => x !== k && has(x)).slice(0, 4) : [];
  const facts = c ? `<ul class="hm-ticks">
        <li>${tr(`${cnt(c.lessons, "lesson")}${c.base ? `, з них ${c.base} базових` : ""}`, `${cnt(c.lessons, "lesson")}${c.base ? `, ${c.base} of them base` : ""}`)}</li>
        <li>${tr("Завдання з перевіркою коду в браузері", "Tasks with in-browser code checking")}</li>
        ${c.projects ? `<li>${tr(`${cnt(c.projects, "project")} за технічним завданням з перевіркою кожної вимоги`, `${cnt(c.projects, "project")} from a specification, each requirement checked`)}</li>` : ""}
        <li>${tr("Безкоштовно, без встановлення чого-небудь", "Free, nothing to install")}</li>
      </ul>` : `<p>${tr("Курс із уроками для цієї мови ще готується, а довідник вже доступний.", "A lessons course for this language is on the way, and the reference is already available.")}</p>`;
  return `
  <section class="lp2-next" aria-labelledby="nx">
    <h2 id="nx">${c ? tr(`Вчіть ${courseName(k)} із практикою`, `Learn ${courseName(k)} with practice`) : tr("Що далі", "What is next")}</h2>
    ${facts}
    ${near.length ? `<p class="lp2-links"><b>${tr("Поруч у напрямі", "Nearby in")} «${catTitle(cat as string)}»:</b> ${near.map((x) => `<a href="${l("/ref/" + x)}">${courseName(x)}</a>`).join(" · ")}</p>` : ""}
    ${c?.req && has(c.req) ? `<p class="lp2-links"><b>${tr("Краще спершу знати", "Better to know first")}:</b> <a href="${l("/ref/" + c.req)}">${courseName(c.req)}</a></p>` : ""}
  </section>`;
};
