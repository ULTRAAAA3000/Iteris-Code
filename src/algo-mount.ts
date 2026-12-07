// Поведінка сторінок «Алгоритми наочно»: сітка пошуку шляху (малювання стін, перетягування старту й фінішу, анімація) і структури даних.
import { tr } from "./i18n.ts";
import * as A from "./algo-logic.ts";

const $ = <T extends HTMLElement>(id: string): T | null => document.getElementById(id) as T | null;
const once = (el: HTMLElement | null): el is HTMLElement => { if (!el || el.dataset.ready) return false; el.dataset.ready = "1"; return true; };
const DELAY = [220, 150, 100, 70, 45, 30, 20, 12, 8, 4];

/* ---------- Пошук шляху ---------- */
const pathfinding = (): void => {
  const root = $("pf"), box = $("pf-grid");
  if (!root || !box || !once(root)) return;
  for (const id of ["pf-bar", "pf-stats", "pf-actions"]) { const e = $(id); if (e) e.hidden = false; }
  const algo = $<HTMLSelectElement>("pf-algo")!, speed = $<HTMLInputElement>("pf-speed")!, runBtn = $<HTMLButtonElement>("pf-run")!;
  const cols = Math.max(10, Math.min(30, Math.floor((box.clientWidth || 600) / 22))) | 1, rows = cols > 20 ? 15 : 13;
  box.style.setProperty("--pf-cols", String(cols));
  let walls = new Set<number>(), start = A.idx({ cols }, Math.floor(rows / 2), 1), end = A.idx({ cols }, Math.floor(rows / 2), cols - 2), timer = 0, mode: "wall" | "erase" | "start" | "end" | null = null, seed = 1;
  const cells: HTMLElement[] = [];
  for (let i = 0; i < rows * cols; i++) { const d = document.createElement("div"); d.className = "pth-c"; d.dataset.i = String(i); cells.push(d); }
  box.replaceChildren(...cells);
  const paint = (i: number): void => { cells[i].className = "pth-c" + (i === start ? " s" : i === end ? " e" : walls.has(i) ? " w" : ""); };
  const paintAll = (): void => cells.forEach((_, i) => paint(i));
  const stop = (): void => { clearInterval(timer); timer = 0; runBtn.textContent = tr("Знайти шлях", "Find path"); };
  const stats = (v: number, l: number | null, msg = ""): void => { $("pf-vis")!.textContent = String(v); $("pf-len")!.textContent = l === null ? "–" : String(l); $("pf-state")!.textContent = msg; };
  const clearPath = (): void => { stop(); paintAll(); stats(0, 0); };
  const grid = (): A.Grid => ({ rows, cols, walls, start, end });
  const run = (): void => {
    if (timer) { stop(); return; }
    clearPath();
    const r = A.findPath(grid(), algo.value as A.PathAlgo);
    let k = 0;
    runBtn.textContent = tr("Стоп", "Stop");
    const tick = (): void => {
      if (!document.body.contains(root)) { stop(); return; }
      const burst = Number(speed.value) >= 9 ? 4 : Number(speed.value) >= 7 ? 2 : 1;
      for (let n = 0; n < burst && k < r.visited.length; n++) { const i = r.visited[k++]; if (i !== start && i !== end) cells[i].classList.add("v"); }
      stats(k, null);
      if (k < r.visited.length) return;
      stop();
      if (r.path) { r.path.forEach((i) => { if (i !== start && i !== end) cells[i].classList.add("p"); }); stats(r.visited.length, r.path.length - 1, tr("Шлях знайдено", "Path found")); }
      else stats(r.visited.length, null, tr("Шляху немає", "No path"));
    };
    timer = window.setInterval(tick, DELAY[Number(speed.value) - 1] ?? 20);
  };
  const at = (e: PointerEvent): number | null => { const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null; return el && box.contains(el) && el.dataset.i ? Number(el.dataset.i) : null; };
  const apply = (i: number): void => {
    if (mode === "start" && i !== end && !walls.has(i)) { const o = start; start = i; paint(o); paint(i); }
    else if (mode === "end" && i !== start && !walls.has(i)) { const o = end; end = i; paint(o); paint(i); }
    else if ((mode === "wall" || mode === "erase") && i !== start && i !== end) { if (mode === "wall") walls.add(i); else walls.delete(i); paint(i); }
  };
  box.addEventListener("pointerdown", (e) => {
    const i = at(e); if (i === null) return;
    clearPath(); box.setPointerCapture?.(e.pointerId);
    mode = i === start ? "start" : i === end ? "end" : walls.has(i) ? "erase" : "wall";
    apply(i); e.preventDefault();
  });
  box.addEventListener("pointermove", (e) => { if (!mode) return; const i = at(e); if (i !== null) apply(i); });
  const up = (): void => { mode = null; };
  box.addEventListener("pointerup", up); box.addEventListener("pointercancel", up);
  runBtn.addEventListener("click", run);
  $("pf-maze")!.addEventListener("click", () => {
    stop(); seed = (seed * 7919 + Math.floor(Math.random() * 1e6)) >>> 0;
    const R = rows % 2 ? rows : rows - 1, C = cols % 2 ? cols : cols - 1;
    walls = A.maze(R, C, seed);
    // сітка зі зсувом на непарні розміри: переносимо стіни в координати основної сітки, останній рядок/стовпець відкриті
    const mapped = new Set<number>(); walls.forEach((w) => mapped.add(Math.floor(w / C) * cols + (w % C))); walls = mapped;
    start = A.idx({ cols }, 1, 1); end = A.idx({ cols }, R - 2, C - 2); walls.delete(start); walls.delete(end);
    paintAll(); stats(0, 0);
  });
  $("pf-clear")!.addEventListener("click", () => { stop(); walls = new Set(); paintAll(); stats(0, 0); });
  $("pf-reset")!.addEventListener("click", clearPath);
  paintAll(); stats(0, 0);
};

/* ---------- Структури даних ---------- */
const MSG: Readonly<Record<string, [string, string]>> = {
  overflow: ["Місця немає: максимум " + A.CAP + " елементів.", "No room: at most " + A.CAP + " items."],
  empty: ["Порожньо: нічого видаляти.", "Empty: nothing to remove."],
};
const num = (ctl: Element): number | null => { const v = Number((ctl.querySelector(".ds-in") as HTMLInputElement).value); return Number.isFinite(v) && v >= 0 && v <= 99 && (ctl.querySelector(".ds-in") as HTMLInputElement).value !== "" ? Math.floor(v) : null; };
const say = (id: string, t: string): void => { const m = $(id); if (m) m.textContent = t; };

const linear = (kind: "stack" | "queue"): void => {
  const sec = $("ds-" + kind), view = $("ds-" + kind + "-v");
  const ctl = sec?.querySelector<HTMLElement>(".ds-ctl");
  if (!sec || !view || !ctl || !once(sec)) return;
  ctl.hidden = false;
  let items: number[] = kind === "stack" ? [3, 8, 1] : [3, 8, 1];
  const draw = (hi = -1): void => {
    view.innerHTML = items.map((v, i) => `<span class="ds-i${i === hi ? " hi" : ""}">${v}</span>`).join("") || `<span class="dash-muted">${tr("порожньо", "empty")}</span>`;
    view.dataset.kind = kind;
  };
  ctl.addEventListener("click", (e) => {
    const op = (e.target as HTMLElement).closest<HTMLElement>("[data-op]")?.dataset.op; if (!op) return;
    if (op === "clear") { items = []; say("ds-" + kind + "-m", ""); draw(); return; }
    if (op === "add") {
      const v = num(ctl); if (v === null) { say("ds-" + kind + "-m", tr("Введіть число від 0 до 99.", "Enter a number from 0 to 99.")); return; }
      const r = kind === "stack" ? A.stackPush(items, v) : A.queuePush(items, v); items = r.items;
      say("ds-" + kind + "-m", r.msg in MSG ? tr(...MSG[r.msg]) : kind === "stack" ? tr(`push(${v}): ${v} тепер на вершині.`, `push(${v}): ${v} is now on top.`) : tr(`enqueue(${v}): ${v} стало в кінець черги.`, `enqueue(${v}): ${v} joined the back of the queue.`));
      draw(r.msg in MSG ? -1 : items.length - 1); return;
    }
    const r = kind === "stack" ? A.stackPop(items) : A.queuePop(items); items = r.items;
    say("ds-" + kind + "-m", r.msg in MSG ? tr(...MSG[r.msg]) : kind === "stack" ? tr(`pop(): знято ${r.out} з вершини.`, `pop(): took ${r.out} off the top.`) : tr(`dequeue(): першим вийшло ${r.out}.`, `dequeue(): ${r.out} left first.`));
    draw();
  });
  draw();
};

const treeView = (): void => {
  const sec = $("ds-tree"), view = $("ds-tree-v");
  const ctl = sec?.querySelector<HTMLElement>(".ds-ctl"), trav = $("ds-trav");
  if (!sec || !view || !ctl || !trav || !once(sec)) return;
  ctl.hidden = false; trav.hidden = false;
  let tree: A.Tree = null, hl: ReadonlySet<number> = new Set(), found: number | null = null, anim = 0;
  for (const v of [50, 30, 70, 20, 40, 60, 80]) tree = A.insert(tree, v);
  const draw = (): void => {
    const L = A.layout(tree), W = Math.max(1, L.length), X = 36, Y = 54, w = W * X + 20, h = Math.max(1, A.height(tree)) * Y + 20;
    const px = (x: number): number => x * X + 20, py = (y: number): number => y * Y + 26;
    const lines = L.filter((n) => n.px !== null).map((n) => `<line x1="${px(n.px as number)}" y1="${py(n.py as number)}" x2="${px(n.x)}" y2="${py(n.y)}"/>`).join("");
    const nodes = L.map((n) => `<g class="${found === n.v ? "f" : hl.has(n.v) ? "h" : ""}"><circle cx="${px(n.x)}" cy="${py(n.y)}" r="15"/><text x="${px(n.x)}" y="${py(n.y) + 5}" text-anchor="middle">${n.v}</text></g>`).join("");
    view.innerHTML = L.length ? `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" focusable="false" aria-hidden="true">${lines}${nodes}</svg>` : `<span class="dash-muted">${tr("Дерево порожнє", "The tree is empty")}</span>`;
  };
  const play = (seq: number[], done: () => void): void => {
    clearInterval(anim); let k = 0; const acc: number[] = [];
    anim = window.setInterval(() => {
      if (!document.body.contains(sec)) { clearInterval(anim); return; }
      if (k >= seq.length) { clearInterval(anim); done(); return; }
      acc.push(seq[k++]); hl = new Set(acc); draw();
    }, 450);
  };
  const info = (): string => tr(` Вузлів: ${A.size(tree)}, висота: ${A.height(tree)}.`, ` Nodes: ${A.size(tree)}, height: ${A.height(tree)}.`);
  ctl.addEventListener("click", (e) => {
    const op = (e.target as HTMLElement).closest<HTMLElement>("[data-op]")?.dataset.op; if (!op) return;
    clearInterval(anim); hl = new Set(); found = null;
    if (op === "clear") { tree = null; say("ds-tree-m", ""); draw(); return; }
    if (op === "sample") { tree = null; for (const v of A.SAMPLE) tree = A.insert(tree, v); say("ds-tree-m", tr("Завантажено приклад.", "Sample loaded.") + info()); draw(); return; }
    const v = num(ctl); if (v === null) { say("ds-tree-m", tr("Введіть число від 0 до 99.", "Enter a number from 0 to 99.")); return; }
    if (op === "add") {
      if (A.search(tree, v).found) { say("ds-tree-m", tr(`${v} уже є в дереві: дублі не додаються.`, `${v} is already in the tree: duplicates are not added.`)); draw(); return; }
      const path = A.search(tree, v).path; tree = A.insert(tree, v);
      say("ds-tree-m", tr(`Вставка ${v}: порівнянь ${path.length}.`, `Insert ${v}: ${path.length} comparisons.`) + info()); draw(); return;
    }
    if (op === "find") {
      const r = A.search(tree, v);
      say("ds-tree-m", r.found ? tr(`Знайдено ${v} за ${r.path.length} порівнянь.`, `Found ${v} in ${r.path.length} comparisons.`) : tr(`${v} немає (порівнянь: ${r.path.length}).`, `${v} is not here (${r.path.length} comparisons).`));
      play(r.path, () => { found = r.found ? v : null; draw(); }); return;
    }
    if (!A.search(tree, v).found) { say("ds-tree-m", tr(`${v} немає, видаляти нічого.`, `${v} is not here, nothing to delete.`)); draw(); return; }
    tree = A.remove(tree, v); say("ds-tree-m", tr(`Видалено ${v}.`, `Deleted ${v}.`) + info()); draw();
  });
  trav.addEventListener("click", (e) => {
    const o = (e.target as HTMLElement).closest<HTMLElement>("[data-tr]")?.dataset.tr as A.Order | undefined; if (!o) return;
    found = null; const seq = A.traverse(tree, o);
    say("ds-tree-m", seq.length ? tr("Порядок обходу: ", "Visit order: ") + seq.join(" → ") : tr("Дерево порожнє.", "The tree is empty."));
    play(seq, () => { hl = new Set(); draw(); });
  });
  draw();
};

export function mountAlgo(): void { pathfinding(); linear("stack"); linear("queue"); treeView(); }
