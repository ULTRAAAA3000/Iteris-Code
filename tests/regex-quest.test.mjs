// «Regex-квест»: еталонні відповіді проходять свої рівні, тривіальні вирази не проходять, захист від катастрофічного відкату.
import assert from "node:assert/strict";
import * as Q from "../src/regex-quest-logic.ts";
const t = (n, f) => { f(); console.log("ok  -", n); };

t("15 рівнів: унікальні id, у кожному щонайменше 3 рядки «так» і 3 «ні», дві мови", () => {
  assert.equal(Q.LEVELS.length, 15); assert.equal(new Set(Q.LEVELS.map((l) => l.id)).size, 15);
  for (const l of Q.LEVELS) { assert.ok(l.match.length >= 3 && l.avoid.length >= 3, l.id); for (const k of ["uk", "en", "goalUk", "goalEn", "hintUk", "hintEn"]) assert.ok(l[k], l.id + k); assert.ok(!/[А-Яа-яІіЇїЄє]/.test(l.en + l.goalEn + l.hintEn), l.id + " en без кирилиці"); }
});
t("еталонна відповідь розв'язує свій рівень", () => { for (const l of Q.LEVELS) { const r = Q.evaluate(l, l.sol); assert.equal(r.error, null, l.id); assert.ok(r.solved, l.id + ": " + r.rows.filter((x) => !x.pass).map((x) => x.text)); } });
t("тривіальні відповіді (.*, ^$, .) не розв'язують жодного рівня", () => { for (const l of Q.LEVELS) for (const p of [".*", "^$", ".", "^.*$", ".+"]) assert.ok(!Q.evaluate(l, p).solved, l.id + " " + p); });
t("рядки рівнів короткі: захист від повільних відкатів", () => { for (const l of Q.LEVELS) for (const s of [...l.match, ...l.avoid]) assert.ok(s.length <= 24, l.id + " " + s); });
t("evaluate: порожній вираз, помилка синтаксису, рядки без результату", () => {
  const l = Q.LEVELS[0];
  const e = Q.evaluate(l, ""); assert.equal(e.error, null); assert.ok(!e.solved); assert.ok(e.rows.every((r) => r.got === null));
  const s = Q.evaluate(l, "(abc"); assert.match(s.error, /^syntax:/); assert.ok(!s.solved);
});
t("evaluate: часткове проходження позначає рядки окремо", () => {
  const r = Q.evaluate(Q.LEVELS[0], "c"); assert.ok(!r.solved); assert.ok(r.rows.some((x) => x.pass) && r.rows.some((x) => !x.pass));
});
t("прапорець i застосовується лише там, де вказано", () => { assert.ok(Q.evaluate(Q.LEVELS.find((l) => l.id === "case"), "javascript").solved); assert.ok(!Q.evaluate(Q.LEVELS[0], "CAT").solved); });
t("unsafe: вкладені квантифікатори й довгий шаблон відсікаються, звичайні проходять", () => {
  for (const p of ["(a+)+", "(.*)*", "(\\w+)*$", "(a|b*)+"]) assert.equal(Q.unsafe(p), "nested", p);
  assert.equal(Q.unsafe("a".repeat(121)), "long");
  for (const p of ["^(\\d{1,3}\\.){3}\\d{1,3}$", "(\\w)\\1", "^(?=.*\\d).{8,}$", "colou?r", "^([01]\\d|2[0-3]):[0-5]\\d$"]) assert.equal(Q.unsafe(p), null, p);
});
t("evaluate блокує небезпечний вираз без виконання", () => { const t0 = Date.now(); const r = Q.evaluate(Q.LEVELS[0], "(a+)+$"); assert.equal(r.error, "nested"); assert.ok(Date.now() - t0 < 100); });
t("stars: 3 без підказок, 2 з підказкою, 1 з відповіддю", () => { assert.equal(Q.stars(false, false), 3); assert.equal(Q.stars(true, false), 2); assert.equal(Q.stars(true, true), 1); assert.equal(Q.stars(false, true), 1); });
