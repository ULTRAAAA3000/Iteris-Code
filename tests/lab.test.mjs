// Логіка «Лабораторії» без браузера: регулярні вирази, числення, кольори, Base64, JSON, час, друк, задача дня, серія, дані
import assert from "node:assert/strict";
import * as L from "../src/lab-logic.ts";
import { COMPARE, PUZZLES, TYPING } from "../src/lab-data-code.ts";
import { QUIZZES, ERRORS, CAREERS } from "../src/lab-data-learn.ts";
import { CMP_LANGS } from "../src/lab-types.ts";
import { C } from "../src/data.ts";
const t = (n, f) => { f(); console.log("ok  -", n); };

t("regex: збіги, групи, помилка шаблону, порожні збіги не зациклюють, ліміт", () => {
  const r = L.regexMatches("(\\w+)@(\\w+)\\.com", "i", "a@b.com, C@D.COM");
  assert.ok(r.ok && r.matches.length === 2 && r.matches[1].groups[0] === "C");
  assert.equal(L.regexMatches("(", "", "x").ok, false);
  const z = L.regexMatches("x*", "", "aaa"); assert.ok(z.ok && z.matches.length === 4);
  const big = L.regexMatches(".", "", "x".repeat(1000), 50); assert.ok(big.ok && big.matches.length === 50 && big.truncated);
  assert.equal(L.highlight("a<b>c", [{ i: 1, s: "<b>", groups: [] }]), "a<mark>&lt;b&gt;</mark>c");
});
t("числення: 255 у всіх системах, префікси, некоректне, великі числа", () => {
  assert.deepEqual(L.convertBase("255", 10), { bin: "11111111", oct: "377", dec: "255", hex: "FF" });
  assert.equal(L.convertBase("0xff", 16).dec, "255");
  assert.equal(L.convertBase("102", 2), null);
  assert.equal(L.convertBase("18446744073709551616", 10).hex, "10000000000000000");
});
t("кольори: розбір, перетворення, контраст", () => {
  assert.deepEqual(L.parseColor("#fff"), { r: 255, g: 255, b: 255 });
  assert.equal(L.toHex(L.parseColor("rgb(255, 224, 102)")), "#FFE066");
  assert.deepEqual(L.rgbToHsl({ r: 255, g: 0, b: 0 }), [0, 100, 50]);
  assert.deepEqual(L.parseColor("hsl(120, 100%, 50%)"), { r: 0, g: 255, b: 0 });
  assert.equal(L.contrast({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 }), 21);
  assert.equal(L.parseColor("rgb(300,0,0)"), null);
});
t("Base64 з юнікодом, URL, JSON", () => {
  assert.equal(L.b64dec(L.b64enc("Привіт, світе ✓")), "Привіт, світе ✓");
  assert.equal(L.b64dec("%%%"), null);
  assert.equal(L.urldec(L.urlenc("a b&ї")), "a b&ї");
  assert.equal(L.jsonFormat('{"a":[1,2]}', 2).out, '{\n  "a": [\n    1,\n    2\n  ]\n}');
  assert.equal(L.jsonFormat("{a:1}", 2).ok, false);
});
t("час: секунди, мілісекунди, ISO", () => {
  assert.equal(L.parseStamp("1700000000").iso, "2023-11-14T22:13:20.000Z");
  assert.equal(L.parseStamp("1700000000000").sec, 1700000000);
  assert.equal(L.parseStamp("2023-11-14T22:13:20Z").sec, 1700000000);
  assert.equal(L.parseStamp("abc"), null);
});
t("друк: швидкість, точність, стани символів", () => {
  const s = L.typingStats("hello", "hexlo", 6000);
  assert.equal(s.correct, 4); assert.equal(s.accuracy, 80); assert.equal(s.wpm, 8); assert.ok(s.done);
  assert.deepEqual(L.typingMarks("abc", "ax"), ["ok", "bad", "cur"]);
  assert.equal(L.typingStats("a", "", 100).accuracy, 100);
});
t("задача дня: індекс у межах, змінюється щодня, однаковий протягом доби", () => {
  const d = new Date(2026, 10, 29, 3), e = new Date(2026, 10, 29, 23), f = new Date(2026, 10, 30);
  assert.equal(L.dailyIndex(d, 30), L.dailyIndex(e, 30));
  assert.notEqual(L.dailyIndex(d, 30), L.dailyIndex(f, 30));
  const seen = new Set(); for (let i = 0; i < 30; i++) seen.add(L.dailyIndex(new Date(2026, 0, 1 + i), 30));
  assert.equal(seen.size, 30);
});
t("серія днів: продовження, повтор у той самий день, скидання", () => {
  const a = L.nextStreak(null, new Date(2026, 10, 28));
  assert.equal(a.streak, 1);
  assert.equal(L.nextStreak(a, new Date(2026, 10, 28)).streak, 1);
  const b = L.nextStreak(a, new Date(2026, 10, 29)); assert.equal(b.streak, 2);
  assert.equal(L.nextStreak(b, new Date(2026, 11, 2)).streak, 1);
  assert.equal(L.nextStreak({ last: "2026-12-31", streak: 4 }, new Date(2027, 0, 1)).streak, 5);
});
t("вікторини: рівні результату", () => {
  assert.deepEqual([L.tierOf(8, 8), L.tierOf(6, 8), L.tierOf(4, 8), L.tierOf(1, 8)], ["top", "good", "ok", "low"]);
});
t("дані: порівняння повне, задачі й вікторини коректні, помилки й професії валідні", () => {
  assert.equal(COMPARE.length, 12);
  for (const c of COMPARE) for (const k of CMP_LANGS) assert.ok(c.code[k]?.trim(), c.id + " " + k);
  assert.equal(new Set(PUZZLES.map((p) => p.id)).size, PUZZLES.length);
  for (const p of PUZZLES) { assert.equal(p.options.length, 4); assert.equal(new Set(p.options).size, 4); assert.ok(p.answer >= 0 && p.answer < 4); }
  assert.equal(new Set(TYPING.map((x) => x.id)).size, TYPING.length);
  for (const x of TYPING) assert.ok(/^[\x20-\x7E\n]+$/.test(x.code) && x.code.split("\n").every((l) => l.length <= 100), x.id);
  for (const q of QUIZZES) { assert.equal(q.qs.length, 8); for (const x of q.qs) assert.ok(x.answer >= 0 && x.answer < x.options.length && x.options.length >= 3, q.id); }
  assert.equal(new Set(ERRORS.map((e) => e.id)).size, ERRORS.length);
  for (const c of CAREERS) { assert.ok(["web", "data", "backend", "systems"].includes(c.route)); for (const k of c.courses) assert.ok(C[k], k); }
  const ban = ["профіл", "монет", "магазин", "пошт"], txt = JSON.stringify([COMPARE, PUZZLES, QUIZZES, ERRORS, CAREERS]).toLowerCase();
  for (const w of ban) assert.ok(!txt.includes(w), w);
});
console.log("\nУсі перевірки логіки «Лабораторії» пройдено");
