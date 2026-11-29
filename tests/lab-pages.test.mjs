// Сторінки «Лабораторії»: реєстрація, розмітка, посилання, екранування коду, англійська версія, відсутність заборонених слів
import assert from "node:assert/strict";
import { LAB_PATHS, PRESETS } from "../src/lab-pages.ts";
import { findPage, publicPages } from "../src/pages.ts";
import { inLang } from "../src/i18n.ts";
import { COMPARE, PUZZLES } from "../src/lab-data-code.ts";
import { ERRORS, QUIZZES, CAREERS } from "../src/lab-data-learn.ts";
const t = (n, f) => { f(); console.log("ok  -", n); };
const page = (p, lang = "uk") => inLang(lang, () => findPage(p, lang).html(false));

t("усі вісім сторінок зареєстровані в обох мовах, заголовки й описи унікальні", () => {
  for (const lang of ["uk", "en"]) {
    const all = publicPages(lang);
    for (const p of LAB_PATHS) assert.ok(all.find((x) => x.path === p), lang + " " + p);
    for (const k of ["title", "desc"]) assert.equal(new Set(all.map((x) => x[k])).size, all.length, k);
  }
});
t("кожна сторінка має один h1, дві смуги переходів і заклик; хаб ще й цифри", () => {
  for (const p of LAB_PATHS) { const h = page(p); assert.equal((h.match(/<h1 /g) || []).length, 1, p); assert.ok(h.includes("pf-nav") && h.includes("lp-cta"), p); if (p !== "/lab") assert.ok(h.includes("lab-nav"), p); }
  assert.ok(page("/lab").includes("hm-stats"));
});
t("внутрішні посилання ведуть на наявні сторінки", () => {
  for (const p of LAB_PATHS) for (const m of page(p).matchAll(/href="(\/[^"#]*)"/g)) assert.ok(findPage(m[1], "uk") || ["/register"].includes(m[1]), p + " → " + m[1]);
});
t("порівняння: 12 тем по 7 мов у розмітці; {{ екранується; приховані до JS керування", () => {
  const h = page("/compare");
  assert.equal((h.match(/class="cp-topic"/g) || []).length, 12);
  assert.equal((h.match(/<figure data-l=/g) || []).length, 84);
  assert.ok(!h.includes("{{"));
  assert.ok(/class="cp-bar" hidden/.test(h));
});
t("пісочниця: три редактори, приклади, перегляд додає JS; код у розмітці екранований", () => {
  const h = page("/playground");
  for (const id of ["pg-html", "pg-css", "pg-js", "pg-preset", "pg-run", "pg-log"]) assert.ok(h.includes(`id="${id}"`), id);
  assert.ok(PRESETS.length >= 4 && PRESETS.every((p) => p.id && p.html && !/[А-Яа-яІіЇїЄє]/.test(p.html + p.css + p.js)));
  assert.ok(!h.includes("<button id=\"b\">"), "код прикладу не має потрапити в розмітку сирим");
});
t("вікторини, задача дня, помилки, професії: повний вміст у розмітці", () => {
  const q = page("/quiz");
  assert.equal((q.match(/class="hm-card qz"/g) || []).length, QUIZZES.length);
  assert.ok(q.includes('id="dz-opts"') && q.includes('id="qz-run"'));
  const e = page("/errors"); assert.equal((e.match(/class="er-item"/g) || []).length, ERRORS.length);
  const c = page("/careers"); assert.equal((c.match(/class="cr-card"/g) || []).length, CAREERS.length);
  assert.ok(PUZZLES.length >= 30);
});
t("інструменти: початкові значення пораховані, JS додає вкладки", () => {
  const h = page("/dev-tools");
  assert.ok(h.includes("11111111") && h.includes("#FFE066") && h.includes("2023-11-14T22:13:20.000Z") && h.includes("<mark>ana@example.com</mark>"));
  assert.ok(/class="tl-tabs" role="tablist" hidden/.test(h));
});
t("англійська версія без кирилиці й без заборонених слів у ukr", () => {
  for (const p of LAB_PATHS) { const txt = page(p, "en").replace(/<[^>]+>/g, " "); assert.ok(!/[А-Яа-яІіЇїЄє]/.test(txt), p + ": " + txt.match(/[А-Яа-яІіЇїЄє]+/)?.[0]); }
  for (const p of LAB_PATHS) { const h = page(p).toLowerCase(); for (const w of ["профіл", "монет", "магазин", "пошт"]) assert.ok(!h.includes(w), p + " " + w); }
});
console.log("\nУсі перевірки сторінок «Лабораторії» пройдено");
