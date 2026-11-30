// Інтерактивні блоки лендингу: підбір мови (тест), планувальник часу, мок кабінету. Чистий модуль (без DOM): дані й розмітка тут, поведінка в home-mount.ts.
// Без JS усе читається: тест показує питання з перемикачами, планувальник одразу має початковий розрахунок.
import { C } from "./data.ts";
import { courseName } from "./i18n-data.ts";
import { l, tr } from "./i18n.ts";

type Pts = Readonly<Record<string, number>>;
type Opt = readonly [id: string, uk: string, en: string, pts: Pts];
interface Question { id: string; uk: string; en: string; opts: readonly Opt[] }

/** Питання тесту: кожна відповідь додає бали курсам */
export const QUIZ: readonly Question[] = [
  { id: "goal", uk: "Що хочеться створювати?", en: "What do you want to build?", opts: [
    ["web", "Сайти й сторінки", "Websites and pages", { html: 3, css: 2, js: 3 }],
    ["data", "Скрипти, дані, автоматизацію", "Scripts, data, automation", { python: 3, sql: 3, bash: 1 }],
    ["server", "Сервери й сервіси", "Servers and services", { go: 3, java: 3, php: 2, sql: 1 }],
    ["fast", "Ігри й швидкий код", "Games and fast code", { cpp: 3, c: 2, go: 1 }],
    ["unsure", "Поки не знаю", "Not sure yet", { python: 2, js: 2 }],
  ] },
  { id: "exp", uk: "Який у вас досвід?", en: "What is your experience?", opts: [
    ["never", "Ніколи не програмував", "Never programmed", { python: 2, js: 1, html: 2 }],
    ["some", "Трохи пробував", "Tried a little", { js: 1, python: 1, go: 1 }],
    ["yes", "Уже вмію, хочу глибше", "I can code, want to go deeper", { cpp: 1, java: 1, go: 1, c: 1 }],
  ] },
  { id: "want", uk: "Що для вас найважливіше?", en: "What matters most to you?", opts: [
    ["quick", "Швидко побачити результат", "See results quickly", { python: 2, js: 2, html: 1, css: 1 }],
    ["base", "Міцна основа й розуміння", "A solid foundation", { c: 2, go: 1, java: 1, cpp: 1 }],
    ["job", "Знайти роботу", "Find a job", { js: 2, java: 2, python: 2, sql: 1, php: 1 }],
  ] },
];

/** До трьох найкращих курсів за відповідями (ключ питання → ключ відповіді). Порядок при рівності стабільний */
export function recommend(answers: Readonly<Record<string, string>>): string[] {
  const score: Record<string, number> = {};
  for (const q of QUIZ) {
    const o = q.opts.find((x) => x[0] === answers[q.id]);
    if (o) for (const [k, p] of Object.entries(o[3])) if (C[k]) score[k] = (score[k] ?? 0) + p;
  }
  const order = Object.keys(C);
  return Object.keys(score).sort((a, b) => score[b] - score[a] || order.indexOf(a) - order.indexOf(b)).slice(0, 3);
}

/** Орієнтовний час проходження: хвилин на урок із завданням, годин на тиждень */
export const MIN_PER_LESSON = 25;
export function estimate(lessons: number, hoursPerWeek: number, minPerLesson = MIN_PER_LESSON): { hours: number; weeks: number; months: number } {
  const hours = Math.round((lessons * minPerLesson) / 60);
  const weeks = Math.max(1, Math.ceil((lessons * minPerLesson) / 60 / Math.max(1, hoursPerWeek)));
  return { hours, weeks, months: Math.round((weeks / 4.345) * 10) / 10 };
}

/** Варіанти планувальника: «курс:рівень» → кількість уроків */
export function planOptions(): { id: string; label: string; lessons: number }[] {
  const out: { id: string; label: string; lessons: number }[] = [];
  for (const k of Object.keys(C)) {
    const c = C[k];
    if (c.lessons < 8) continue;
    if (c.base) {
      out.push({ id: k + ":base", label: `${courseName(k)}, ${tr("базовий", "base")}`, lessons: c.base });
      out.push({ id: k + ":full", label: `${courseName(k)}, ${tr("повний", "full")}`, lessons: c.lessons });
    } else out.push({ id: k, label: courseName(k), lessons: c.lessons });
  }
  return out;
}

const planText = (lessons: number, hpw: number): string => {
  const e = estimate(lessons, hpw);
  return tr(`≈ ${e.weeks} тиж. (${e.months} міс.), разом близько ${e.hours} год`, `≈ ${e.weeks} wk (${e.months} mo), about ${e.hours} h in total`);
};
export { planText };

/** Тест «Яка мова вам підходить» */
export const homeQuizHtml = (): string => `
  <section class="hq" id="quiz" aria-labelledby="quiz-h">
    <h2 class="section-title" id="quiz-h">${tr("Яка мова вам підходить", "Which language suits you")}</h2>
    <p class="section-sub">${tr("Три питання, і платформа підкаже, з чого почати. Нічого не зберігається.", "Three questions and the platform suggests where to start. Nothing is saved.")}</p>
    <div class="hq-box">
      ${QUIZ.map((q, i) => `<fieldset class="hq-q"><legend><span>${i + 1}</span>${tr(q.uk, q.en)}</legend>
        <div class="hq-opts">${q.opts.map(([id, uk, en]) => `<label><input type="radio" name="${q.id}" value="${id}"><span>${tr(uk, en)}</span></label>`).join("")}</div></fieldset>`).join("")}
      <div class="hq-res" id="quiz-res" aria-live="polite" hidden></div>
    </div>
  </section>`;

/** Планувальник «Скільки часу це займе» */
export const homePlannerHtml = (): string => {
  const opts = planOptions();
  const first = opts.find((o) => o.id === "python:base") ?? opts[0];
  return `
  <section class="hq" id="plan" aria-labelledby="plan-h">
    <h2 class="section-title" id="plan-h">${tr("Скільки часу це займе", "How long will it take")}</h2>
    <p class="section-sub">${tr(`Орієнтовно ${25} хвилин на урок із завданням. Оберіть курс і скільки часу на тиждень ви готові вчитись.`, `Roughly ${25} minutes per lesson with its task. Pick a course and how much time per week you can give.`)}</p>
    <div class="hq-box hq-plan">
      <label class="hq-f"><span>${tr("Курс", "Course")}</span><select id="plan-course">${opts.map((o) => `<option value="${o.id}" data-n="${o.lessons}"${o === first ? " selected" : ""}>${o.label} (${o.lessons})</option>`).join("")}</select></label>
      <label class="hq-f"><span>${tr("Годин на тиждень", "Hours per week")}: <b id="plan-hpw-v">5</b></span><input id="plan-hpw" type="range" min="1" max="20" value="5"></label>
      <div class="hq-out" aria-live="polite"><b id="plan-out">${planText(first.lessons, 5)}</b><div class="hq-meter" aria-hidden="true"><i id="plan-bar" style="width:${Math.min(100, Math.round((estimate(first.lessons, 5).weeks / 52) * 100))}%"></i></div><small>${tr("Смуга показує частку року. Темп у кожного свій, поспіху немає.", "The bar shows the share of a year. Everyone has their own pace, there is no rush.")}</small></div>
    </div>
  </section>`;
};

/** Мок кабінету: так виглядає прогрес після кількох днів навчання (приклад, не реальні дані) */
export const homeDashboardHtml = (): string => {
  const week = [40, 70, 55, 90, 30, 80, 65];
  const days = tr("Пн,Вт,Ср,Чт,Пт,Сб,Нд", "Mon,Tue,Wed,Thu,Fri,Sat,Sun").split(",");
  const ring = (pct: number, label: string, sub: string): string => `<div class="hd-ring"><svg viewBox="0 0 36 36" width="84" height="84" aria-hidden="true"><circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--line)" stroke-width="4"/><circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--ok)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(pct * 97.4) / 100} 97.4" transform="rotate(-90 18 18)"/></svg><b>${pct}%</b><span>${label}</span><small>${sub}</small></div>`;
  return `
  <section class="hd" aria-labelledby="dash-h">
    <h2 class="section-title" id="dash-h">${tr("Так виглядає ваш кабінет", "This is what your account looks like")}</h2>
    <p class="section-sub">${tr("Приклад: прогрес по курсах, серія днів і тиждень навчання. Усе рахується саме.", "An example: progress by course, day streak and a week of learning. It is all counted for you.")}</p>
    <div class="hd-card" role="img" aria-label="${tr("Приклад кабінету: прогрес Python 43%, JavaScript 15%, серія 7 днів, 1240 XP, 5 рівень", "Account example: Python 43%, JavaScript 15%, 7-day streak, 1240 XP, level 5")}">
      <div class="hd-top"><div><small>${tr("Рівень", "Level")}</small><b>5</b></div><div class="hd-xp"><span>1240 XP</span><div class="hq-meter"><i style="width:62%"></i></div><small>${tr("до 6 рівня ще 760 XP", "760 XP to level 6")}</small></div><div class="hd-streak">🔥 <b>7</b><small>${tr("днів поспіль", "days in a row")}</small></div></div>
      <div class="hd-body">
        ${ring(43, "Python", tr("34 з 80 уроків", "34 of 80 lessons"))}
        ${ring(15, "JavaScript", tr("12 з 80 уроків", "12 of 80 lessons"))}
        <div class="hd-week"><small>${tr("Цей тиждень", "This week")}</small><div class="hd-bars">${week.map((h, i) => `<div><i style="height:${h}%"></i><span>${days[i]}</span></div>`).join("")}</div></div>
      </div>
    </div>
    <p class="hd-link"><a href="${l("/how-it-works")}">${tr("Як це працює", "How it works")} →</a></p>
  </section>`;
};

/** Фільтр за напрямом для таблиці порівняння: ключі напрямів і курси в них */
export const FILTERS: readonly (readonly [id: string, uk: string, en: string, keys: readonly string[]])[] = [
  ["web", "Сайти", "Web", ["html", "css", "js", "php"]],
  ["data", "Дані", "Data", ["python", "sql", "bash"]],
  ["server", "Сервіси", "Services", ["go", "java", "php"]],
  ["fast", "Швидкий код", "Fast code", ["cpp", "c", "go"]],
];
export const filterTags = (k: string): string => FILTERS.filter((f) => f[3].includes(k)).map((f) => f[0]).join(" ");
export const filterChipsHtml = (): string => `<div class="hm-chips" role="group" aria-label="${tr("Фільтр за напрямом", "Filter by track")}" hidden><button type="button" class="chip-btn" data-f="" aria-pressed="true">${tr("Усі", "All")}</button>${FILTERS.map(([id, uk, en]) => `<button type="button" class="chip-btn" data-f="${id}" aria-pressed="false">${tr(uk, en)}</button>`).join("")}</div>`;
