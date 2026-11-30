// Логіка й дані «Студії»: сортування, складність, інтервальне повторення, фокус-журнал, ідеї, шпаргалки.
import assert from "node:assert/strict";
import * as S from "../src/study-logic.ts";
import { CARDS } from "../src/study-data-cards.ts";
import { IDEAS, SHEETS } from "../src/study-data-ref.ts";
import { IDEA_TOPICS } from "../src/study-types.ts";
const t = (n, f) => { f(); console.log("ok  -", n); };
const CYR = /[А-Яа-яІіЇїЄєҐґ]/;

t("сортування: кожен алгоритм впорядковує масиви різних розмірів і насіння", () => {
  for (const id of S.SORTS) for (const n of [0, 1, 2, 5, 12, 30, 60]) for (const seed of [1, 7, 99, 12345]) {
    const a = S.shuffled(n, seed);
    assert.deepEqual(S.applyOps(a, S.sortOps(id, a)), [...a].sort((x, y) => x - y), `${id} n=${n} seed=${seed}`);
  }
  const sorted = [1, 2, 3, 4, 5], rev = [5, 4, 3, 2, 1];
  for (const id of S.SORTS) { assert.deepEqual(S.applyOps(sorted, S.sortOps(id, sorted)), sorted); assert.deepEqual(S.applyOps(rev, S.sortOps(id, rev)), sorted); }
  assert.deepEqual(S.applyOps([3, 3, 1, 2, 1], S.sortOps("quick", [3, 3, 1, 2, 1])), [1, 1, 2, 3, 3]);
});
t("сортування: насіння детерміноване, масив це перестановка 1..n, лічильники сходяться", () => {
  assert.deepEqual(S.shuffled(24, 1), S.shuffled(24, 1));
  assert.notDeepEqual(S.shuffled(24, 1), S.shuffled(24, 2));
  assert.deepEqual([...S.shuffled(30, 5)].sort((a, b) => a - b), Array.from({ length: 30 }, (_, i) => i + 1));
  const ops = S.sortOps("bubble", [3, 2, 1]), c = S.opCounts(ops);
  assert.equal(c.cmp + c.write, ops.length);
  const a = S.shuffled(40, 3), bub = S.opCounts(S.sortOps("bubble", a)).cmp, mer = S.opCounts(S.sortOps("merge", a)).cmp;
  assert.ok(mer < bub, "злиттям робить менше порівнянь, ніж бульбашкове");
  assert.equal(S.opCounts(S.sortOps("bubble", [1, 2, 3, 4, 5])).cmp, 4, "уже впорядковане: один прохід");
});
t("складність: значення функцій і форматування", () => {
  assert.equal(S.opsAt("1", 99), 1); assert.equal(S.opsAt("n", 10), 10); assert.equal(S.opsAt("n2", 10), 100);
  assert.equal(S.opsAt("2n", 10), 1024); assert.equal(S.opsAt("n!", 5), 120); assert.equal(Math.round(S.opsAt("log", 1024)), 10);
  assert.ok(Math.abs(S.opsAt("nlog", 8) - 24) < 1e-9);
  for (let n = 5; n < 30; n++) for (let i = 1; i < S.BIGO.length; i++) assert.ok(S.opsAt(S.BIGO[i], n) >= S.opsAt(S.BIGO[i - 1], n), `порядок зростання ${S.BIGO[i]} n=${n}`);
  assert.equal(S.fmtOps(100), "100"); assert.equal(S.fmtOps(1e6), "1M"); assert.equal(S.fmtOps(2 ** 100), "≈10^30"); assert.equal(S.fmtOps(Infinity), "∞");
  assert.equal(S.fmtOps(12345), "12 345");
});
t("картки: скриньки Лейтнера, відповідь «ні» повертає в початок, прострочені й нові", () => {
  let d = {};
  d = S.review(d, "a", true, 10); assert.deepEqual(d.a, { box: 1, due: 11 });
  d = S.review(d, "a", true, 11); assert.deepEqual(d.a, { box: 2, due: 14 });
  for (let i = 0; i < 6; i++) d = S.review(d, "a", true, 20); assert.equal(d.a.box, 4); assert.equal(d.a.due, 34);
  d = S.review(d, "a", false, 40); assert.deepEqual(d.a, { box: 0, due: 40 });
  assert.equal(S.review({}, "x", false, 5).x.box, 0);
  const cards = [{ id: "n", topic: "py" }, { id: "k", topic: "py" }, { id: "w", topic: "js" }, { id: "l", topic: "js" }];
  const deck = { k: { box: 2, due: 20 }, w: { box: 1, due: 5 }, l: { box: 0, due: 9 } };
  assert.deepEqual(S.dueCards(cards, deck, 10).map((c) => c.id), ["n", "l", "w"], "нові першими, потім за скринькою; k ще не прийшов");
  assert.deepEqual(S.dueCards(cards, deck, 10, "js").map((c) => c.id), ["l", "w"]);
  assert.deepEqual(S.deckStats(cards, { k: { box: 4, due: 99 }, w: { box: 1, due: 5 } }, 10), { fresh: 2, learning: 1, known: 1, due: 3 });
});
t("фокус: годинник, тиждень із нулями, додавання хвилин", () => {
  assert.equal(S.fmtClock(1500), "25:00"); assert.equal(S.fmtClock(65), "01:05"); assert.equal(S.fmtClock(-3), "00:00"); assert.equal(S.fmtClock(0.4), "00:00");
  const today = new Date(2026, 10, 30), w = S.weekTotals({ "2026-11-30": 25, "2026-11-24": 50, "2026-11-23": 99 }, today);
  assert.equal(w.length, 7); assert.equal(w[0].key, "2026-11-24"); assert.equal(w[6].key, "2026-11-30");
  assert.deepEqual(w.map((d) => d.min), [50, 0, 0, 0, 0, 0, 25], "28 день місяця не плутається, 23-тє вже поза тижнем");
  assert.equal(S.weekTotals({}, new Date(2026, 2, 3))[0].key, "2026-02-25", "перехід через місяць");
  const log = S.addMinutes({ a: 5 }, "a", 25); assert.equal(log.a, 30); assert.equal(S.addMinutes({}, "b", 25).b, 25);
});
t("множина: 1 рядок, 2 рядки, 5, 11, 21, 112", () => { const f = ["рядок", "рядки", "рядків"]; assert.deepEqual([1, 2, 4, 5, 11, 12, 21, 22, 25, 111, 112, 0].map((n) => S.plural(n, f)), ["рядок", "рядки", "рядки", "рядків", "рядків", "рядків", "рядок", "рядки", "рядків", "рядків", "рядків", "рядків"]); });
t("ідеї: фільтр за рівнем і напрямом, ідея дня змінюється щодня", () => {
  assert.equal(S.filterIdeas(IDEAS, 0, "").length, IDEAS.length);
  assert.ok(S.filterIdeas(IDEAS, 1, "").every((i) => i.level === 1));
  assert.ok(S.filterIdeas(IDEAS, 0, "games").every((i) => i.topic === "games"));
  assert.ok(S.filterIdeas(IDEAS, 2, "web").every((i) => i.level === 2 && i.topic === "web"));
  assert.notEqual(S.ideaOfDay(IDEAS, new Date(2026, 10, 30)).id, S.ideaOfDay(IDEAS, new Date(2026, 11, 1)).id);
});
t("дані: шпаргалки (8×14+), картки (100, унікальні), ідеї (30, усі рівні й напрями); англійська без кирилиці", () => {
  assert.equal(SHEETS.length, 8);
  for (const s of SHEETS) { assert.ok(s.items.length >= 14, s.id); assert.ok(!CYR.test(s.title[1]), s.id); for (const it of s.items) { assert.ok(it.code && !it.code.includes("\n") && !CYR.test(it.code), it.code); assert.ok(it.note[0] && it.note[1] && !CYR.test(it.note[1]), it.code); } }
  assert.equal(new Set(SHEETS.map((s) => s.id)).size, 8);
  assert.equal(CARDS.length, 100); assert.equal(new Set(CARDS.map((c) => c.id)).size, 100);
  const per = {}; for (const c of CARDS) { per[c.topic] = (per[c.topic] || 0) + 1; assert.ok(c.q[0] && c.q[1] && c.a[0] && c.a[1], c.id); assert.ok(!CYR.test(c.q[1] + c.a[1]), c.id); assert.ok(c.q[0].length <= 100, c.id); }
  assert.deepEqual(Object.values(per), Array(10).fill(10));
  assert.equal(IDEAS.length, 30); assert.equal(new Set(IDEAS.map((i) => i.id)).size, 30);
  for (const lv of [1, 2, 3]) assert.ok(IDEAS.some((i) => i.level === lv));
  for (const tp of IDEA_TOPICS) assert.ok(IDEAS.filter((i) => i.topic === tp).length >= 3, tp);
  for (const i of IDEAS) { assert.ok(i.steps.length >= 3 && i.steps.length <= 5, i.id); assert.ok(i.langs.length >= 1); assert.ok(!CYR.test(i.title[1] + i.summary[1] + i.steps.map((s) => s[1]).join("")), i.id); }
  const all = JSON.stringify([SHEETS, CARDS, IDEAS]); assert.ok(!/герої|heroes/i.test(all));
});
console.log("\nУсі перевірки логіки «Студії» пройдено");
