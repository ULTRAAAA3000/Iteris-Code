// Нотатки, самооцінка й прогрес читання (чиста логіка).
import assert from "node:assert/strict";
import * as X from "../src/lesson-extras.ts";
const t = (n, f) => { f(); console.log("ok  -", n); };
t("ключі окремі для кожного уроку", () => { assert.notEqual(X.noteKey("js", 1), X.noteKey("js", 2)); assert.notEqual(X.noteKey("js", 1), X.rateKey("js", 1)); });
t("clampNote обмежує довжину", () => { assert.equal(X.clampNote("a".repeat(5000)).length, X.MAX_NOTE); assert.equal(X.clampNote("ok"), "ok"); });
t("isRating приймає лише відомі оцінки", () => { assert.ok(X.isRating("hard")); assert.ok(!X.isRating("meh")); assert.ok(!X.isRating(null)); });
t("readPct: 0 нагорі, 100 внизу, у межах", () => {
  assert.equal(X.readPct(800, 3000, 800), 0);
  assert.equal(X.readPct(-2200, 3000, 800), 100);
  assert.equal(X.readPct(-5000, 3000, 800), 100);
  const m = X.readPct(-700, 3000, 800); assert.ok(m > 0 && m < 100);
});
t("readPct: коротка стаття вважається прочитаною", () => { assert.equal(X.readPct(100, 400, 800), 100); });
t("hintFor: для кожної оцінки є порада, для null порожньо", () => { for (const [id] of X.RATINGS) assert.ok(X.hintFor(id).length > 20); assert.equal(X.hintFor(null), ""); });
