// Сторінки платформи: З чого почати, Маршрути, Спробувати, Словник, Запитання. Розмітка, посилання й англійська версія без браузера
import assert from "node:assert/strict";
import { PLATFORM_PATHS, TERMS, FAQ_PAGE, platformNav } from "../src/platform-pages.ts";
import { findPage, publicPages } from "../src/pages.ts";
import { inLang } from "../src/i18n.ts";
import { C } from "../src/data.ts";
const t = (n, f) => { f(); console.log("ok  -", n); };

t("усі п'ять сторінок зареєстровані, мають унікальні заголовки й описи, обидві мови", () => {
  for (const lang of ["uk", "en"]) {
    const all = publicPages(lang);
    for (const p of PLATFORM_PATHS) assert.ok(all.find((x) => x.path === p), lang + " " + p);
    for (const k of ["title", "desc"]) assert.equal(new Set(all.map((x) => x[k])).size, all.length, k);
  }
});
t("кожна сторінка має один h1, смугу переходів і заклик", () => {
  for (const p of PLATFORM_PATHS) {
    const h = findPage(p, "uk").html(false);
    assert.equal((h.match(/<h1 /g) || []).length, 1, p);
    assert.ok(h.includes("pf-nav") && h.includes("lp-cta"), p);
  }
});
t("смуга переходів веде лише на наявні публічні сторінки", () => {
  const links = [...platformNav("/faq").matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(links.length, PLATFORM_PATHS.length + 2);
  for (const h of links) assert.ok(findPage(h, "uk"), h);
});
t("внутрішні посилання сторінок ведуть на наявні публічні сторінки й довідники", () => {
  for (const p of PLATFORM_PATHS) for (const m of findPage(p, "uk").html(false).matchAll(/href="(\/[^"#]*)"/g)) assert.ok(findPage(m[1], "uk") || ["/path", "/register"].includes(m[1]), p + " → " + m[1]);
});
t("маршрути: курси існують, кроки позначені, перемикачі приховані до JS", () => {
  const h = findPage("/roadmaps", "uk").html(false);
  assert.equal((h.match(/class="rm-route"/g) || []).length, 4);
  assert.ok(/class="rm-tabs"[^>]*hidden/.test(h));
  for (const m of h.matchAll(/data-ck="([a-z]+)"/g)) assert.ok(C[m[1]], m[1]);
});
t("словник: терміни унікальні в обох мовах, пошук прихований до JS", () => {
  assert.equal(new Set(TERMS.map((x) => x[0])).size, TERMS.length);
  assert.equal(new Set(TERMS.map((x) => x[1])).size, TERMS.length);
  const h = findPage("/glossary", "uk").html(false);
  assert.equal((h.match(/class="gl-item"/g) || []).length, TERMS.length);
  assert.ok(/class="pf-search" hidden/.test(h));
});
t("запитання: групи існують, відповіді непорожні, без слів, заборонених на публічних сторінках (D15)", () => {
  const groups = new Set(["start", "learn", "site", "data"]);
  for (const f of FAQ_PAGE) { assert.ok(groups.has(f[0]) && f.every((x) => x.length > 3), f[1]); }
  const h = findPage("/faq", "uk").html(false).toLowerCase();
  for (const w of ["профіл", "монет", "магазин", "пошт"]) assert.ok(!h.includes(w), w);
  assert.equal((h.match(/class="fq-item"/g) || []).length, FAQ_PAGE.length);
});
t("англійська версія без кирилиці", () => {
  for (const p of PLATFORM_PATHS) {
    const txt = inLang("en", () => findPage(p, "en").html(false)).replace(/<[^>]+>/g, " ");
    assert.ok(!/[А-Яа-яІіЇїЄє]/.test(txt), p + ": " + txt.match(/[А-Яа-яІіЇїЄє]+/)?.[0]);
  }
});
console.log("\nУсі перевірки сторінок платформи пройдено");
