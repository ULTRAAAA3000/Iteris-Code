// Інтерактивні блоки лендингу: підбір мови, планувальник, розмітка без запуску браузера
import assert from "node:assert/strict";
import { QUIZ, estimate, recommend, planOptions, homeQuizHtml, homePlannerHtml, homeDashboardHtml, filterTags } from "../src/home-interactive.ts";
import { C } from "../src/data.ts";
import { inLang } from "../src/i18n.ts";
const t = (n, f) => { f(); console.log("ok  -", n); };

t("підбір: усі рекомендації існують у каталозі, їх 1-3, без дублів", () => {
  for (const g of QUIZ[0].opts) for (const e of QUIZ[1].opts) for (const w of QUIZ[2].opts) {
    const r = recommend({ goal: g[0], exp: e[0], want: w[0] });
    assert.ok(r.length >= 1 && r.length <= 3 && new Set(r).size === r.length);
    for (const k of r) assert.ok(C[k], k);
  }
});
t("підбір: сайти → веб-мова першою, дані → Python чи SQL, ігри → C++ чи C", () => {
  assert.ok(["js", "html"].includes(recommend({ goal: "web", exp: "never", want: "quick" })[0]));
  assert.ok(["python", "sql"].includes(recommend({ goal: "data", exp: "some", want: "job" })[0]));
  assert.ok(["cpp", "c"].includes(recommend({ goal: "fast", exp: "yes", want: "base" })[0]));
  assert.deepEqual(recommend({}), []);
});
t("планувальник: більше годин на тиждень дає менше тижнів, мінімум 1", () => {
  assert.ok(estimate(80, 10).weeks < estimate(80, 2).weeks);
  assert.equal(estimate(1, 20).weeks, 1);
  assert.equal(estimate(80, 5).hours, 33);
  assert.ok(planOptions().every((o) => o.lessons >= 8 && o.id.length));
});
t("розмітка: тест має 3 групи перемикачів, планувальник початковий розрахунок, кабінет підпис для читачів екрана", () => {
  const q = homeQuizHtml();
  assert.equal((q.match(/<fieldset/g) || []).length, 3);
  assert.ok(q.includes('id="quiz-res"') && q.includes('aria-live="polite"'));
  const p = homePlannerHtml();
  assert.ok(p.includes('id="plan-out"') && /≈ \d+ тиж\./.test(p));
  assert.ok(homeDashboardHtml().includes('role="img"'));
  assert.ok(filterTags("python").includes("data") && filterTags("cpp").includes("fast"));
});
t("англійська версія без кирилиці", () => {
  const h = inLang("en", () => homeQuizHtml() + homePlannerHtml() + homeDashboardHtml()).replace(/<[^>]+>/g, " ");
  assert.ok(!/[А-Яа-яІіЇїЄє]/.test(h), h.match(/[А-Яа-яІіЇїЄє]+/)?.[0]);
});
t("слова, заборонені на публічних сторінках (D15), не потрапили в блоки", () => {
  const h = (homeQuizHtml() + homePlannerHtml() + homeDashboardHtml()).toLowerCase();
  for (const w of ["профіл", "монет", "магазин", "пошт"]) assert.ok(!h.includes(w), w);
});
console.log("\nУсі перевірки інтерактивних блоків пройдено");
