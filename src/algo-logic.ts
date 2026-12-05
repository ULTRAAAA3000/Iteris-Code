// «Алгоритми наочно»: пошук шляху на сітці (BFS, DFS, жадібний, A*), генератор лабіринту й структури даних (стек, черга, дерево пошуку).
// Чиста логіка без DOM, повністю детермінована: однакові дані дають однакові кроки, тож усе тестується.

/* ---------- Сітка й пошук шляху ---------- */
export type PathAlgo = "bfs" | "dfs" | "greedy" | "astar";
export const PATH_ALGOS: readonly PathAlgo[] = ["bfs", "dfs", "greedy", "astar"];
export interface Grid { rows: number; cols: number; walls: ReadonlySet<number>; start: number; end: number }
export interface PathResult { visited: number[]; path: number[] | null }

export const idx = (g: { cols: number }, r: number, c: number): number => r * g.cols + c;
const rc = (g: { cols: number }, i: number): [number, number] => [Math.floor(i / g.cols), i % g.cols];
const manh = (g: { cols: number }, a: number, b: number): number => { const [r1, c1] = rc(g, a), [r2, c2] = rc(g, b); return Math.abs(r1 - r2) + Math.abs(c1 - c2); };
/** Сусіди в стабільному порядку: вгору, праворуч, вниз, ліворуч */
export function neighbors(g: Grid, i: number): number[] {
  const [r, c] = rc(g, i), out: number[] = [];
  const add = (rr: number, cc: number): void => { if (rr >= 0 && rr < g.rows && cc >= 0 && cc < g.cols && !g.walls.has(idx(g, rr, cc))) out.push(idx(g, rr, cc)); };
  add(r - 1, c); add(r, c + 1); add(r + 1, c); add(r, c - 1);
  return out;
}

/** Повертає порядок відвіданих клітинок і найкоротший (для BFS і A*) або знайдений шлях; null, якщо шляху немає */
export function findPath(g: Grid, algo: PathAlgo): PathResult {
  const from = new Map<number, number>(), seen = new Set<number>([g.start]), visited: number[] = [];
  const done = (): PathResult => {
    if (!seen.has(g.end) || (!from.has(g.end) && g.end !== g.start)) return { visited, path: null };
    const path = [g.end]; let cur = g.end;
    while (cur !== g.start) { cur = from.get(cur) as number; path.push(cur); }
    return { visited, path: path.reverse() };
  };
  if (g.walls.has(g.start) || g.walls.has(g.end)) return { visited, path: null };
  if (algo === "bfs" || algo === "dfs") {
    const open = [g.start];
    while (open.length) {
      const cur = algo === "bfs" ? (open.shift() as number) : (open.pop() as number);
      if (algo === "dfs") { if (visited.includes(cur)) continue; }
      visited.push(cur);
      if (cur === g.end) break;
      const ns = neighbors(g, cur);
      for (const n of algo === "dfs" ? [...ns].reverse() : ns) {
        if (algo === "bfs") { if (seen.has(n)) continue; seen.add(n); from.set(n, cur); open.push(n); }
        else if (!visited.includes(n)) { seen.add(n); from.set(n, cur); open.push(n); }
      }
    }
    return done();
  }
  // greedy / A*: проста відкрита множина; ключ = h (жадібний) або g + h (A*), далі стабільно за порядком додавання
  const gs = new Map<number, number>([[g.start, 0]]), open: { i: number; k: number; o: number }[] = [{ i: g.start, k: manh(g, g.start, g.end), o: 0 }], closed = new Set<number>();
  let order = 1;
  while (open.length) {
    let b = 0;
    for (let j = 1; j < open.length; j++) if (open[j].k < open[b].k || (open[j].k === open[b].k && open[j].o < open[b].o)) b = j;
    const cur = open.splice(b, 1)[0].i;
    if (closed.has(cur)) continue;
    closed.add(cur); visited.push(cur);
    if (cur === g.end) break;
    for (const n of neighbors(g, cur)) {
      if (closed.has(n)) continue;
      const ng = (gs.get(cur) as number) + 1;
      if (algo === "astar" && gs.has(n) && (gs.get(n) as number) <= ng) continue;
      if (algo === "greedy" && seen.has(n)) continue;
      gs.set(n, ng); seen.add(n); from.set(n, cur);
      open.push({ i: n, k: manh(g, n, g.end) + (algo === "astar" ? ng : 0), o: order++ });
    }
  }
  return done();
}

/** Детермінований генератор випадкових чисел (mulberry32) */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Лабіринт «рекурсивний відкат» на непарних клітинках: завжди зв'язний. Старт і фініш лишаються вільними */
export function maze(rows: number, cols: number, seed: number): Set<number> {
  const R = rng(seed), open = new Set<number>(), at = (r: number, c: number): number => r * cols + c;
  const stack: [number, number][] = [[1, 1]];
  open.add(at(1, 1));
  while (stack.length) {
    const [r, c] = stack[stack.length - 1];
    const ds = ([[-2, 0], [0, 2], [2, 0], [0, -2]] as const).filter(([dr, dc]) => { const rr = r + dr, cc = c + dc; return rr > 0 && rr < rows - 1 && cc > 0 && cc < cols - 1 && !open.has(at(rr, cc)); });
    if (!ds.length) { stack.pop(); continue; }
    const [dr, dc] = ds[Math.floor(R() * ds.length)];
    open.add(at(r + dr / 2, c + dc / 2)); open.add(at(r + dr, c + dc)); stack.push([r + dr, c + dc]);
  }
  const walls = new Set<number>();
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (!open.has(at(r, c))) walls.add(at(r, c));
  return walls;
}

/* ---------- Стек і черга ---------- */
export const CAP = 8;
export interface Linear { items: number[]; msg: string }
export function stackPush(s: readonly number[], v: number): Linear { return s.length >= CAP ? { items: [...s], msg: "overflow" } : { items: [...s, v], msg: "push" }; }
export function stackPop(s: readonly number[]): Linear & { out?: number } { return s.length ? { items: s.slice(0, -1), msg: "pop", out: s[s.length - 1] } : { items: [], msg: "empty" }; }
export function queuePush(q: readonly number[], v: number): Linear { return q.length >= CAP ? { items: [...q], msg: "overflow" } : { items: [...q, v], msg: "enqueue" }; }
export function queuePop(q: readonly number[]): Linear & { out?: number } { return q.length ? { items: q.slice(1), msg: "dequeue", out: q[0] } : { items: [], msg: "empty" }; }

/* ---------- Двійкове дерево пошуку ---------- */
export interface Node { v: number; l: Node | null; r: Node | null }
export type Tree = Node | null;
export const insert = (t: Tree, v: number): Tree => !t ? { v, l: null, r: null } : v < t.v ? { ...t, l: insert(t.l, v) } : v > t.v ? { ...t, r: insert(t.r, v) } : t;
/** Шлях пошуку від кореня: значення, які порівнювали, і чи знайдено */
export function search(t: Tree, v: number): { path: number[]; found: boolean } {
  const path: number[] = [];
  for (let n = t; n; n = v < n.v ? n.l : n.r) { path.push(n.v); if (n.v === v) return { path, found: true }; }
  return { path, found: false };
}
const minOf = (n: Node): number => (n.l ? minOf(n.l) : n.v);
export function remove(t: Tree, v: number): Tree {
  if (!t) return null;
  if (v < t.v) return { ...t, l: remove(t.l, v) };
  if (v > t.v) return { ...t, r: remove(t.r, v) };
  if (!t.l) return t.r;
  if (!t.r) return t.l;
  const m = minOf(t.r);
  return { v: m, l: t.l, r: remove(t.r, m) };
}
export const height = (t: Tree): number => (t ? 1 + Math.max(height(t.l), height(t.r)) : 0);
export const size = (t: Tree): number => (t ? 1 + size(t.l) + size(t.r) : 0);
export type Order = "in" | "pre" | "post" | "level";
export function traverse(t: Tree, o: Order): number[] {
  if (o === "level") { const out: number[] = [], q: Node[] = t ? [t] : []; while (q.length) { const n = q.shift() as Node; out.push(n.v); if (n.l) q.push(n.l); if (n.r) q.push(n.r); } return out; }
  const go = (n: Tree): number[] => !n ? [] : o === "in" ? [...go(n.l), n.v, ...go(n.r)] : o === "pre" ? [n.v, ...go(n.l), ...go(n.r)] : [...go(n.l), ...go(n.r), n.v];
  return go(t);
}
/** Координати вузлів для малювання: x за порядком обходу «зліва направо», y за глибиною */
export function layout(t: Tree): { v: number; x: number; y: number; px: number | null; py: number | null }[] {
  const xs = new Map<number, number>(), out: { v: number; x: number; y: number; px: number | null; py: number | null }[] = [];
  traverse(t, "in").forEach((v, i) => xs.set(v, i));
  const go = (n: Tree, d: number, p: Node | null): void => { if (!n) return; out.push({ v: n.v, x: xs.get(n.v) as number, y: d, px: p ? (xs.get(p.v) as number) : null, py: p ? d - 1 : null }); go(n.l, d + 1, n); go(n.r, d + 1, n); };
  go(t, 0, null);
  return out;
}
/** Стабільний набір для кнопки «Приклад» */
export const SAMPLE = [50, 30, 70, 20, 40, 60, 80, 35, 65] as const;
