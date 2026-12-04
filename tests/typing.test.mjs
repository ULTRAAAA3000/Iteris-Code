// «Код-друкарка»: підрахунок швидкості, точності, звання й вибір фрагмента (чиста логіка).
import assert from "node:assert/strict";
import * as T from "../src/typing-logic.ts";
const t = (n, f) => { f(); console.log("ok  -", n); };
t("фрагменти: унікальні id, один рядок, без табуляції, помірної довжини", () => {
  assert.equal(new Set(T.SNIPPETS.map((s) => s.id)).size, T.SNIPPETS.length);
  for (const s of T.SNIPPETS) { assert.ok(!/[\n\t]/.test(s.code), s.id); assert.ok(s.code.length >= 20 && s.code.length <= 90, s.id); }
});
t("score: без помилок 60 символів за 12 с = 60 сл/хв, 100%", () => {
  const c = "a".repeat(60), r = T.score(c, c, 12000);
  assert.equal(r.wpm, 60); assert.equal(r.acc, 100); assert.equal(r.errors, 0);
});
t("score: помилки знижують точність і швидкість", () => {
  const r = T.score("abcd", "abxd", 60000);
  assert.equal(r.errors, 1); assert.equal(r.acc, 75); assert.equal(r.correct, 3);
});
t("score: порожній ввід і нульовий час не дають NaN", () => {
  const r = T.score("abc", "", 0);
  assert.equal(r.acc, 100); assert.ok(Number.isFinite(r.wpm));
});
t("grade: сходинки за швидкістю й штраф за точність", () => {
  assert.equal(T.grade(10, 100).t, "Розігрів"); assert.equal(T.grade(55, 100).t, "Швидкий");
  assert.equal(T.grade(55, 80).t, "Розробник"); assert.equal(T.grade(5, 50).t, "Розігрів");
});
t("snippetOfDay: стабільний за день, змінюється щодня; nextSnippet обходить коло", () => {
  const a = new Date("2026-12-04T01:00:00Z"), b = new Date("2026-12-04T23:00:00Z"), c = new Date("2026-12-05T01:00:00Z");
  assert.equal(T.snippetOfDay(a).id, T.snippetOfDay(b).id); assert.notEqual(T.snippetOfDay(a).id, T.snippetOfDay(c).id);
  let s = T.SNIPPETS[0]; for (let i = 0; i < T.SNIPPETS.length; i++) s = T.nextSnippet(s.id);
  assert.equal(s.id, T.SNIPPETS[0].id);
});
t("isDone: завершення за довжиною", () => { assert.ok(T.isDone("ab", "ab")); assert.ok(!T.isDone("ab", "a")); });
t("score: стеля швидкості", () => { assert.equal(T.score("a".repeat(50), "a".repeat(50), 1).wpm, T.MAX_WPM); });
