// Фокус-таймер: форматування й розрахунок часу (чиста логіка).
import assert from "node:assert/strict";
const store = new Map(); globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
const F = await import("../src/focus-timer.ts");
const t = (n, f) => { f(); console.log("ok  -", n); };
t("fmt: хвилини й секунди з нулями, без від'ємних", () => { assert.equal(F.fmt(1500), "25:00"); assert.equal(F.fmt(65), "01:05"); assert.equal(F.fmt(-3), "00:00"); assert.equal(F.fmt(0.2), "00:01"); });
t("фази: 25/5 і перемикання", () => { assert.equal(F.len("work"), 1500); assert.equal(F.len("rest"), 300); assert.equal(F.other("work"), "rest"); assert.equal(F.other("rest"), "work"); });
t("left: рахується від кінця й не йде в мінус", () => { assert.equal(F.left(10000, 4000), 6); assert.equal(F.left(10000, 11000), 0); });
t("sessionsToday: читає лічильник дня, захищено від сміття", () => {
  const d = new Date("2026-12-05T10:00:00Z"); assert.equal(F.sessionsToday(d), 0);
  store.set(F.dayKey(d), "3"); assert.equal(F.sessionsToday(d), 3);
  store.set(F.dayKey(d), '"x"'); assert.equal(F.sessionsToday(d), 0);
});
