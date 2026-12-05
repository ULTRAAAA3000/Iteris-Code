// Термін дня й Konami-код (чиста логіка).
import assert from "node:assert/strict";
import * as T from "../src/term-day.ts";
import * as E from "../src/easter.ts";
const t = (n, f) => { f(); console.log("ok  -", n); };
t("терміни: унікальні id, повні поля", () => {
  assert.equal(new Set(T.TERMS.map((x) => x.id)).size, T.TERMS.length);
  for (const x of T.TERMS) { assert.ok(x.t && x.d.length > 15 && x.ex, x.id); }
});
t("termOfDay: стабільний за день, змінюється наступного", () => {
  assert.equal(T.termOfDay(new Date("2026-12-04T01:00:00Z")).id, T.termOfDay(new Date("2026-12-04T23:00:00Z")).id);
  assert.notEqual(T.termOfDay(new Date("2026-12-04T12:00:00Z")).id, T.termOfDay(new Date("2026-12-05T12:00:00Z")).id);
});
t("markKnown: без дублів і без чужих id", () => {
  assert.deepEqual(T.markKnown(["var"], "var"), ["var"]);
  assert.deepEqual(T.markKnown(["var"], "zzz"), ["var"]);
  assert.deepEqual(T.markKnown([], "bug"), ["bug"]);
});
t("Konami: спрацьовує на повній послідовності (B/A без урахування регістру)", () => {
  let buf = [], hit = false;
  for (const k of ["x", ...E.KONAMI.slice(0, 8), "B", "A"]) { const r = E.feed(buf, k); buf = r.buf; hit = r.hit; }
  assert.ok(hit);
});
t("Konami: не спрацьовує на неповній або хибній", () => {
  let buf = [], any = false;
  for (const k of E.KONAMI.slice(0, 9)) { const r = E.feed(buf, k); buf = r.buf; any = any || r.hit; }
  assert.ok(!any);
  assert.ok(!E.feed(["ArrowUp"], "q").hit);
});
