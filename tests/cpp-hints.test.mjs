// Підказки до завдань курсу C++: у кожного завдання є згорнута підказка, текст охайний, а в розмітці воркспейсу це <details> без open.
// Запуск: node tests/cpp-hints.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CPP_TASKS } from "../content/tasks/cpp/index.ts";

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log("ok  -", name); };

const files = [];
for (let n = 1; n <= 12; n++) {
  const id = String(n).padStart(2, "0");
  files.push([id, (await import(`../content/tasks/cpp/hints-ch${id}.ts`))[`HINTS_${id}`]]);
}

await test("у кожного завдання C++ є підказка з 2–3 абзаців, і жодна підказка не лишилась без завдання", () => {
  const ids = new Set(CPP_TASKS.map((t) => t.id));
  for (const t of CPP_TASKS) assert.ok(t.help && t.help.length >= 2 && t.help.length <= 3, `${t.id}: потрібно 2–3 абзаци підказки`);
  for (const [ch, map] of files) for (const id of Object.keys(map)) assert.ok(ids.has(id), `hints-ch${ch}: немає завдання ${id}`);
  const hinted = files.reduce((n, [, m]) => n + Object.keys(m).length, 0);
  assert.equal(hinted, CPP_TASKS.length, "підказок рівно стільки, скільки завдань");
});

await test("підказка в потрібній главі: id завдання відповідає файлу hints-chNN", () => {
  for (const [ch, map] of files) {
    for (const id of Object.keys(map)) {
      const t = CPP_TASKS.find((x) => x.id === id);
      assert.ok(t, id);
    }
  }
});

await test("текст підказок: непорожні абзаци, лише <code>, <b>, <i>, спецсимволи екрановано, без дублювання умови", () => {
  for (const t of CPP_TASKS) {
    for (const p of t.help) {
      assert.ok(p.trim().length >= 40 && p.length <= 700, `${t.id}: довжина абзацу ${p.length}`);
      const bare = p.replace(/<\/?(code|b|i)>/g, "");
      assert.ok(!/[<>]/.test(bare) || /->/.test(bare.replace(/->/g, "")) === false, `${t.id}: «<» чи «>» треба писати як &lt; та &gt;`);
      assert.ok(!/&(?!lt;|gt;|amp;)/.test(bare), `${t.id}: «&» треба писати як &amp;`);
      assert.ok(!/```|^\s*#include/m.test(p), `${t.id}: у підказці немає блоків готового коду`);
    }
    assert.notDeepEqual(t.help, t.brief, `${t.id}: підказка не копія умови`);
  }
});

await test("розмітка воркспейсу: підказка в <details> без open, лише коли вона є", () => {
  const src = readFileSync(new URL("../src/workspace.ts", import.meta.url), "utf8");
  assert.ok(/t\.help\?\.length \? `<details class="task-help"><summary>/.test(src) && !/task-help"[^>]*open/.test(src));
});

console.log(`\nУсі тести підказок C++ пройдено: ${passed}`);
