// Сезонний трек і інсайти навчання (чиста логіка).
import assert from "node:assert/strict";
import * as S from "../src/season-logic.ts";
const t = (n, f) => { f(); console.log("ok  -", n); };
const W = S.WINTER;

t("сезон: 20 нагород, рівні 1..20 підряд, 5 титулів на 1/5/10/15/20", () => {
  assert.deepEqual(W.rewards.map((r) => r.tier), Array.from({ length: 20 }, (_, i) => i + 1));
  assert.deepEqual(W.rewards.filter((r) => r.title).map((r) => r.tier), [1, 5, 10, 15, 20]);
  assert.equal(new Set(W.rewards.map((r) => r.t)).size, 20);
});
t("tierCost: зростає, перший 50, останній 2900", () => {
  assert.equal(S.tierCost(1), 50); assert.equal(S.tierCost(20), 2900);
  for (let i = 2; i <= 20; i++) assert.ok(S.tierCost(i) > S.tierCost(i - 1));
});
t("seasonOf: до старту, у сезоні (включно з останнім днем), після кінця", () => {
  assert.equal(S.seasonOf(new Date("2026-11-20T12:00:00Z")).state, "upcoming");
  assert.equal(S.seasonOf(new Date("2026-12-05T12:00:00Z")).state, "active");
  assert.equal(S.seasonOf(new Date("2027-01-31T23:00:00Z")).state, "active");
  assert.equal(S.seasonOf(new Date("2027-02-01T00:00:01Z")).state, "ended");
});
t("seasonPoints: 10 за дію + 20 за активний день, лише дні сезону", () => {
  const a = { "2026-12-01": 3, "2026-12-02": 1, "2026-11-30": 9, "2027-02-01": 9, "2026-12-03": 0 };
  assert.equal(S.seasonPoints(a, W), 3 * 10 + 20 + 1 * 10 + 20);
  assert.equal(S.seasonPoints({}, W), 0);
});
t("seasonPoints: сміття у даних (від'ємні, дробові) не ламає", () => {
  assert.equal(S.seasonPoints({ "2026-12-02": -5, "2026-12-03": 2.9 }, W), 2 * 10 + 20);
});
t("progressOf: межі рівнів, відсоток, завершення", () => {
  assert.deepEqual(S.progressOf(0, W), { tier: 0, points: 0, next: 50, need: 50, pct: 0, done: false });
  const p = S.progressOf(75, W); assert.equal(p.tier, 1); assert.equal(p.next, 110); assert.ok(p.pct > 0 && p.pct < 100);
  assert.equal(S.progressOf(50, W).tier, 1); assert.equal(S.progressOf(49, W).tier, 0);
  const d = S.progressOf(99999, W); assert.ok(d.done && d.tier === 20 && d.pct === 100 && d.next === null);
});
t("daysLeft і pacePerDay", () => {
  assert.equal(S.daysLeft(W, new Date("2027-01-31T10:00:00Z")), 1); assert.equal(S.daysLeft(W, new Date("2027-02-05T10:00:00Z")), 0);
  assert.equal(S.daysLeft(W, new Date("2026-12-01T10:00:00Z")), 62);
  assert.equal(S.pacePerDay(0, W, new Date("2026-12-01T10:00:00Z")), Math.ceil(2900 / 62));
  assert.equal(S.pacePerDay(3000, W, new Date("2026-12-05T10:00:00Z")), 0); assert.equal(S.pacePerDay(0, W, new Date("2027-03-01T00:00:00Z")), 0);
});
t("титули: відкриті за рівнем, validTitle відсікає чужі", () => {
  assert.deepEqual(S.unlockedTitles(W, 0), []); assert.deepEqual(S.unlockedTitles(W, 5), ["Сніжинка", "Зимовий кодер"]);
  assert.equal(S.validTitle(W, 5, "Зимовий кодер"), "Зимовий кодер"); assert.equal(S.validTitle(W, 4, "Зимовий кодер"), ""); assert.equal(S.validTitle(W, 20, 7), "");
});
t("weekdayOf: понеділок = 0, неділя = 6", () => { assert.equal(S.weekdayOf("2026-12-07"), 0); assert.equal(S.weekdayOf("2026-12-13"), 6); assert.equal(S.weekdayOf("2026-12-05"), 5); });
t("insights: порожні дані, найкращий день, тренд, активні дні", () => {
  const now = new Date("2026-12-05T12:00:00Z");
  assert.ok(S.insights({}, now).empty); assert.equal(S.insights({}, now).best, null);
  const a = { "2026-12-04": 2, "2026-11-27": 4, "2026-12-01": 1, "2026-10-20": 3 };
  const r = S.insights(a, now);
  assert.equal(r.last30, 7); assert.equal(r.activeDays30, 3); assert.equal(r.avgPerActive, 2.3);
  assert.equal(r.best, S.weekdayOf("2026-11-27")); assert.equal(r.weekdays.reduce((x, y) => x + y, 0), 10);
  assert.equal(r.prev30, 3); assert.equal(r.trend, 133);
});
t("insights: без попереднього періоду тренд null", () => { assert.equal(S.insights({ "2026-12-04": 1 }, new Date("2026-12-05T12:00:00Z")).trend, null); });
