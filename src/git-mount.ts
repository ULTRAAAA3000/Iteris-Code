// Поведінка «Git-тренажера»: термінал, швидкі команди, граф комітів (SVG), місії й підказка наступного кроку.
import { tr } from "./i18n.ts";
import * as G from "./git-logic.ts";
import { esc, store } from "./util.ts";

const KEY = "ic-gitlab-flags";
const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const CHIPS = ["git init", "touch a.txt", "git add .", 'git commit -m "update"', "git switch -c feature", "git switch main", "git merge feature", "git log --oneline", "git status"];

function graphSvg(s: G.GitState): string {
  const L = G.layout(s);
  if (!L.nodes.length) return `<p class="dash-muted">${tr("Граф з'явиться після першого коміту.", "The graph appears after the first commit.")}</p>`;
  const X = 64, Y = 54, lanes = Math.max(1, s.order.length), W = L.nodes.length * X + 40, H = lanes * Y + 40;
  const px = (x: number): number => 40 + x * X, py = (y: number): number => 44 + y * Y;
  const lane = (y: number): string => ["#1E8E4E", "#2F6FDE", "#C0392B", "#8E44AD", "#D68910"][y % 5];
  const edges = L.edges.map((e) => `<path d="M${px(e.x1)} ${py(e.y1)} C ${px(e.x1) + X / 2} ${py(e.y1)} ${px(e.x2) - X / 2} ${py(e.y2)} ${px(e.x2)} ${py(e.y2)}" stroke="${lane(Math.max(e.y1, e.y2))}"/>`).join("");
  const nodes = L.nodes.map((n) => `<g><circle cx="${px(n.x)}" cy="${py(n.y)}" r="${n.merge ? 10 : 8}" class="${n.merge ? "m" : ""}" fill="${lane(n.y)}"><title>${esc(n.id + " " + n.msg)}</title></circle><text x="${px(n.x)}" y="${py(n.y) + 26}" text-anchor="middle" class="id">${n.id.slice(0, 4)}</text></g>`).join("");
  const pos = new Map(L.nodes.map((n) => [n.id, n]));
  const tags = L.tags.map((t) => { const n = pos.get(t.id); if (!n) return ""; const label = [...(t.head ? ["HEAD"] : []), ...t.names].join(" · "), w = Math.max(40, label.length * 7 + 12); return `<g><rect x="${px(n.x) - w / 2}" y="${py(n.y) - 36}" width="${w}" height="18" rx="9" class="tag${t.head ? " head" : ""}"/><text x="${px(n.x)}" y="${py(n.y) - 23}" text-anchor="middle" class="tg">${esc(label)}</text></g>`; }).join("");
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" focusable="false" aria-hidden="true">${edges}${nodes}${tags}</svg>`;
}

export function mountGit(): void {
  const root = document.getElementById("gx");
  if (!root || root.dataset.ready) return;
  root.dataset.ready = "1";
  for (const id of ["gx-term", "gx-chips", "gx-actions"]) $(id).hidden = false;
  const out = $("gx-out"), input = $<HTMLInputElement>("gx-in"), prompt = $("gx-prompt"), graph = $("gx-graph"), hint = $("gx-hint"), prog = $("gx-prog");
  let st = G.initial(), history: string[] = [], hi = 0;
  const saved = store.get<unknown>(KEY, []), done = new Set<string>(Array.isArray(saved) ? saved.filter((x): x is string => typeof x === "string") : []);
  const print = (text: string, cls = ""): void => { const d = document.createElement("div"); d.className = "gx-l" + (cls ? " " + cls : ""); d.textContent = text || " "; out.append(d); out.scrollTop = out.scrollHeight; };
  const missions = (): void => {
    for (const f of st.flags) done.add(f);
    store.set(KEY, [...done]);
    let n = 0, next: G.Mission | null = null;
    for (const m of G.MISSIONS) {
      const ok = done.has(m.flag); if (ok) n++; else if (!next) next = m;
      const li = document.querySelector<HTMLElement>(`[data-m="${m.id}"]`);
      if (li) { li.classList.toggle("ok", ok); (li.firstElementChild as HTMLElement).textContent = ok ? "✓" : "○"; }
    }
    prog.textContent = `${n} / ${G.MISSIONS.length}`;
    hint.hidden = false;
    hint.innerHTML = next ? `${tr("Підказка:", "Hint:")} <code>${esc(next.cmd)}</code>` : esc(tr("Усі місії виконано. Ви вмієте працювати з гілками й злиттям.", "All missions complete. You can work with branches and merges."));
  };
  const refresh = (): void => {
    const hb = G.headBranch(st);
    prompt.textContent = st.init ? `~/repo (${hb ?? "detached"}) $` : "~/repo $";
    graph.innerHTML = graphSvg(st); missions();
  };
  const exec = (line: string): void => {
    print(`${prompt.textContent} ${line}`, "cmd");
    if (line.trim() === "clear") { out.replaceChildren(); return; }
    if (line.trim()) { history.push(line); hi = history.length; }
    const r = G.run(st, line);
    st = r.state; for (const l of r.out) print(l, r.err ? "err" : "");
    refresh();
  };
  const intro = (): void => { print(tr("Ласкаво просимо! Це безпечна модель git: нічого не зламається. Введіть help, щоб побачити команди, або почніть з git init.", "Welcome! This is a safe model of git: nothing can break. Type help to see the commands, or start with git init."), "dim"); };
  $("gx-form").addEventListener("submit", (e) => { e.preventDefault(); const v = input.value; input.value = ""; exec(v); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && history.length) { e.preventDefault(); hi = Math.max(0, hi - 1); input.value = history[hi] ?? ""; }
    else if (e.key === "ArrowDown" && history.length) { e.preventDefault(); hi = Math.min(history.length, hi + 1); input.value = history[hi] ?? ""; }
  });
  const chips = $("gx-chips");
  chips.innerHTML = CHIPS.map((c) => `<button type="button" class="gx-chip" data-c="${esc(c)}">${esc(c)}</button>`).join("");
  chips.addEventListener("click", (e) => { const c = (e.target as HTMLElement).closest<HTMLElement>("[data-c]")?.dataset.c; if (c) exec(c); });
  hint.addEventListener("click", (e) => { const code = (e.target as HTMLElement).closest("code"); if (code) { input.value = code.textContent ?? ""; input.focus(); } });
  $("gx-reset").addEventListener("click", () => { st = G.initial(); history = []; hi = 0; out.replaceChildren(); intro(); refresh(); });
  intro(); refresh();
}
