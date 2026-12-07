// «Алгоритми наочно»: пошук шляху, лабіринт, стек/черга, дерево пошуку.
import assert from "node:assert/strict";
import * as A from "../src/algo-logic.ts";
const t = (n, f) => { f(); console.log("ok  -", n); };
const grid = (rows, cols, walls, s, e) => ({ rows, cols, walls: new Set(walls), start: s, end: e });

t("BFS і A* знаходять найкоротший шлях на відкритій сітці (довжина = манхеттен + 1)", () => {
  const g = grid(5, 5, [], A.idx({ cols: 5 }, 0, 0), A.idx({ cols: 5 }, 4, 4));
  for (const a of ["bfs", "astar"]) { const r = A.findPath(g, a); assert.equal(r.path.length, 9, a); assert.equal(r.path[0], g.start); assert.equal(r.path.at(-1), g.end); }
});
t("A* відвідує не більше клітинок, ніж BFS", () => {
  const g = grid(9, 9, [], 0, 80);
  assert.ok(A.findPath(g, "astar").visited.length <= A.findPath(g, "bfs").visited.length);
});
t("шлях обходить стіни й складається з сусідніх клітинок", () => {
  const g = grid(5, 5, [1, 6, 11], 0, 2), r = A.findPath(g, "bfs");
  assert.ok(r.path); for (const i of r.path) assert.ok(!g.walls.has(i));
  for (let i = 1; i < r.path.length; i++) assert.equal(Math.abs(Math.floor(r.path[i] / 5) - Math.floor(r.path[i - 1] / 5)) + Math.abs((r.path[i] % 5) - (r.path[i - 1] % 5)), 1);
});
t("DFS і жадібний теж знаходять шлях, коли він є", () => {
  const g = grid(6, 6, [7, 8, 9, 13], 0, 35);
  for (const a of ["dfs", "greedy"]) { const r = A.findPath(g, a); assert.ok(r.path, a); assert.equal(r.path.at(-1), 35); }
});
t("замкнений фініш: шляху немає, null для всіх алгоритмів", () => {
  const g2 = grid(4, 4, [11, 14], 0, 15);
  for (const a of A.PATH_ALGOS) assert.equal(A.findPath(g2, a).path, null, a);
});
t("старт або фініш у стіні: шляху немає", () => { assert.equal(A.findPath(grid(3, 3, [0], 0, 8), "bfs").path, null); });
t("старт = фініш: шлях з однієї клітинки", () => { assert.deepEqual(A.findPath(grid(3, 3, [], 4, 4), "bfs").path, [4]); });
t("лабіринт: детермінований, зв'язний, відкриті клітинки (1,1) і непарні кути", () => {
  const w1 = A.maze(15, 31, 7), w2 = A.maze(15, 31, 7), w3 = A.maze(15, 31, 8);
  assert.deepEqual([...w1], [...w2]); assert.notDeepEqual([...w1], [...w3]);
  const g = { rows: 15, cols: 31, walls: w1, start: A.idx({ cols: 31 }, 1, 1), end: A.idx({ cols: 31 }, 13, 29) };
  assert.ok(A.findPath(g, "bfs").path, "лабіринт має розв'язок");
});
t("стек: LIFO, переповнення й порожній стек", () => {
  let s = []; for (let i = 1; i <= 3; i++) s = A.stackPush(s, i).items;
  const p = A.stackPop(s); assert.equal(p.out, 3); assert.deepEqual(p.items, [1, 2]);
  assert.equal(A.stackPop([]).msg, "empty");
  assert.equal(A.stackPush(Array(A.CAP).fill(1), 9).msg, "overflow");
});
t("черга: FIFO, переповнення й порожня черга", () => {
  let q = []; for (let i = 1; i <= 3; i++) q = A.queuePush(q, i).items;
  const p = A.queuePop(q); assert.equal(p.out, 1); assert.deepEqual(p.items, [2, 3]);
  assert.equal(A.queuePop([]).msg, "empty");
  assert.equal(A.queuePush(Array(A.CAP).fill(1), 9).msg, "overflow");
});
t("дерево: вставка без дублів, in-order відсортований", () => {
  let tr = null; for (const v of [...A.SAMPLE, 50, 30]) tr = A.insert(tr, v);
  assert.equal(A.size(tr), A.SAMPLE.length);
  assert.deepEqual(A.traverse(tr, "in"), [...A.SAMPLE].sort((a, b) => a - b));
});
t("дерево: обходи pre/post/level на прикладі", () => {
  let tr = null; for (const v of [50, 30, 70, 20, 40]) tr = A.insert(tr, v);
  assert.deepEqual(A.traverse(tr, "pre"), [50, 30, 20, 40, 70]);
  assert.deepEqual(A.traverse(tr, "post"), [20, 40, 30, 70, 50]);
  assert.deepEqual(A.traverse(tr, "level"), [50, 30, 70, 20, 40]);
});
t("дерево: пошук повертає шлях порівнянь і знайдено/ні", () => {
  let tr = null; for (const v of A.SAMPLE) tr = A.insert(tr, v);
  assert.deepEqual(A.search(tr, 35), { path: [50, 30, 40, 35], found: true });
  assert.deepEqual(A.search(tr, 36), { path: [50, 30, 40, 35], found: false });
  assert.deepEqual(A.search(null, 1), { path: [], found: false });
});
t("дерево: видалення листка, вузла з однією дитиною й з двома", () => {
  let tr = null; for (const v of A.SAMPLE) tr = A.insert(tr, v);
  const ordered = (x) => A.traverse(x, "in");
  assert.deepEqual(ordered(A.remove(tr, 20)), [30, 35, 40, 50, 60, 65, 70, 80]);
  assert.deepEqual(ordered(A.remove(tr, 70)), [20, 30, 35, 40, 50, 60, 65, 80]);
  const r = A.remove(tr, 50); assert.equal(r.v, 60); assert.deepEqual(ordered(r), [20, 30, 35, 40, 60, 65, 70, 80]);
  assert.equal(A.size(A.remove(tr, 999)), 9);
});
t("дерево: висота й layout (кількість вузлів, x унікальні, y = глибина)", () => {
  let tr = null; for (const v of A.SAMPLE) tr = A.insert(tr, v);
  assert.equal(A.height(tr), 4);
  const L = A.layout(tr); assert.equal(L.length, 9); assert.equal(new Set(L.map((n) => n.x)).size, 9);
  assert.equal(L.find((n) => n.v === 50).y, 0); assert.equal(L.find((n) => n.v === 35).y, 3);
});
