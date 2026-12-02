// Блоки «повернення» в кабінеті: скриня дня, виклик дня, тиждень, цілі, звання (чиста логіка).
import assert from "node:assert/strict";
import * as L from "../src/return-logic.ts";
import { COLLECTION, QUIZ } from "../src/return-data.ts";
const t = (n, f) => { f(); console.log("ok  -", n); };
const D = (s) => new Date(s + "T12:00:00Z");

t("колекція: 36 унікальних предметів, рідкості 18/10/6/2", () => {
  assert.equal(COLLECTION.length, 36);
  assert.equal(new Set(COLLECTION.map((c) => c.id)).size, 36);
  assert.deepEqual([0, 1, 2, 3].map((r) => COLLECTION.filter((c) => c.r === r).length), [18, 10, 6, 2]);
});
t("вікторина: унікальні id, 4 різні варіанти, правильний індекс у межах, є пояснення", () => {
  assert.equal(new Set(QUIZ.map((q) => q.id)).size, QUIZ.length);
  for (const q of QUIZ) {
    assert.equal(new Set(q.a).size, 4, q.id);
    assert.ok([0, 1, 2, 3].includes(q.c), q.id);
    assert.ok(q.why.length > 15 && q.q.length > 8, q.id);
    assert.ok(q.a.every((x) => x.length > 0 && x.length < 70), q.id);
  }
  assert.ok(QUIZ.length >= 50);
});
t("кидок рідкості: межі 60/88/98", () => {
  assert.deepEqual([0, 59, 60, 87, 88, 97, 98, 99].map(L.rollRarity), [0, 0, 1, 1, 2, 2, 3, 3]);
});
t("скриня: детермінована, раз на день, дає нові предмети, до повної колекції", () => {
  let s = L.emptyState();
  const a = L.pickItem("u", "2026-01-01", 0, {}), b = L.pickItem("u", "2026-01-01", 0, {});
  assert.equal(a.id, b.id);
  assert.equal(L.openChest(L.openChest(s, "u", "2026-01-01").state, "u", "2026-01-01"), null);
  const seen = new Set();
  for (let i = 0; i < 36; i++) {
    const r = L.openChest(s, "u", "d" + i);
    assert.ok(r.isNew, "день " + i); seen.add(r.item.id); s = r.state;
  }
  assert.equal(seen.size, 36); assert.equal(L.itemsOwned(s), 36);
  const dup = L.openChest(s, "u", "d99");
  assert.equal(dup.isNew, false); assert.equal(dup.state.chest.opens, 37);
});
t("гарантія: кожна 7-ма скриня щонайменше рідкісна", () => {
  for (const uid of ["a", "b", "c", "d"]) for (let k = 0; k < 40; k++) assert.ok(L.pickItem(uid, "x" + k, 6, {}).r >= 1);
});
t("розподіл рідкостей на великій вибірці близький до 60/28/10/2", () => {
  const n = [0, 0, 0, 0]; for (let i = 0; i < 4000; i++) n[L.rollRarity(L.hash("u|k" + i + "|0"))]++;
  assert.ok(n[0] > 2200 && n[0] < 2600 && n[1] > 960 && n[1] < 1280 && n[2] > 280 && n[2] < 520 && n[3] > 30 && n[3] < 140, n.join());
});
t("питання дня: однакове для всіх, не повторюється, поки не пройде весь набір", () => {
  const ids = []; for (let i = 0; i < QUIZ.length; i++) ids.push(L.quizOfDay(new Date(Date.UTC(2026, 0, 1 + i, 12))).id);
  assert.equal(new Set(ids).size, QUIZ.length);
  assert.equal(L.quizOfDay(D("2026-05-05")).id, L.quizOfDay(new Date("2026-05-05T23:59:00Z")).id);
});
t("відповідь: рахується один раз на день, серія правильних по днях", () => {
  const q = QUIZ[0];
  let s = L.answerQuiz(L.emptyState(), q, q.c, "2026-01-01");
  assert.deepEqual([s.quiz.correct, s.quiz.total, s.quiz.run], [1, 1, 1]);
  assert.equal(L.answerQuiz(s, q, (q.c + 1) % 4, "2026-01-01"), s);
  s = L.answerQuiz(s, q, q.c, "2026-01-02"); assert.equal(s.quiz.run, 2);
  s = L.answerQuiz(s, q, q.c, "2026-01-05"); assert.equal(s.quiz.run, 1, "пропущені дні обривають серію");
  s = L.answerQuiz(s, q, (q.c + 1) % 4, "2026-01-06"); assert.deepEqual([s.quiz.run, s.quiz.correct, s.quiz.total], [0, 3, 4]);
});
t("тиждень: підсумок, минулий тиждень, найкращий день", () => {
  const now = D("2026-01-14"), a = {};
  for (let i = 0; i < 7; i++) a[L.dayKeyOf(new Date(now.getTime() - i * 864e5))] = i === 2 ? 5 : 1;
  for (let i = 7; i < 14; i++) a[L.dayKeyOf(new Date(now.getTime() - i * 864e5))] = 2;
  const w = L.weekStats(a, now);
  assert.deepEqual([w.total, w.prev, w.active, w.best.n, w.days.length], [11, 14, 7, 5, 7]);
  assert.equal(w.days[6].key, "2026-01-14");
  assert.deepEqual([L.weekStats({}, now).total, L.weekStats({}, now).best], [0, null]);
});
t("цілі: наступна позначка, відсоток, найближчі, кінець ряду", () => {
  const z = { lessons: 0, tasks: 0, streak: 0, activeDays: 0, level: 1, courses: 0, coursesDone: 0, items: 0, quiz: 0, quests: 0 };
  const g = Object.fromEntries(L.goalViews({ ...z, lessons: 7 }).map((x) => [x.id, x]));
  assert.deepEqual([g.lessons.goal, g.lessons.left, g.lessons.pct], [10, 3, Math.round((6 / 9) * 100)]);
  assert.equal(L.goalViews({ ...z, lessons: 9999 }).find((x) => x.id === "lessons").left, 0);
  const n = L.nearestGoals({ ...z, lessons: 9, tasks: 4 }, 2);
  assert.equal(n.length, 2); assert.ok(n[0].pct >= n[1].pct);
  assert.ok(L.nearestGoals({ ...z, lessons: 9999 }, 20).every((x) => x.left > 0));
});
t("звання за рівнем й найдовша серія", () => {
  assert.equal(L.rankOf(1).cur.t, "Новачок"); assert.equal(L.rankOf(12).cur.t, "Майстер");
  assert.deepEqual([L.rankOf(12).next.t, L.rankOf(12).toNext], ["Архітектор", 4]);
  assert.equal(L.rankOf(99).next, null);
  assert.equal(L.longestRun({ "2026-01-01": 1, "2026-01-02": 3, "2026-01-03": 0, "2026-01-04": 1, "2026-01-05": 1, "2026-01-06": 1 }), 3);
  assert.equal(L.longestRun({}), 0);
});
t("sanitize: сміття не ламає, чужі id відкидаються", () => {
  assert.deepEqual(L.sanitize(null), L.emptyState()); assert.deepEqual(L.sanitize("x"), L.emptyState());
  const s = L.sanitize({ chest: { last: 5, item: "nope", opens: -3, owned: { coffee: "d", zzz: "d" } }, quiz: { answers: { a: 9, b: 2 }, correct: "x", total: 4, run: 1.9 } });
  assert.deepEqual([s.chest.last, s.chest.item, s.chest.opens, Object.keys(s.chest.owned), s.quiz.answers, s.quiz.correct, s.quiz.total, s.quiz.run], ["", "", 0, ["coffee"], { b: 2 }, 0, 4, 1]);
});
