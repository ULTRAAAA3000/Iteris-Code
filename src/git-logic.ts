// «Git-тренажер»: учбова модель git (init, add, commit, branch, switch/checkout, merge, reset, log, status) без файлової системи.
// Чиста логіка: команда + стан → новий стан + рядки виводу. Вивід імітує справжній git (англійською), щоб навичка переносилась на реальний термінал.
import { hash } from "./return-logic.ts";

export interface Commit { id: string; parents: string[]; msg: string; lane: string }
export interface GitState {
  init: boolean; commits: Commit[]; branches: Record<string, string>; order: string[];
  head: string; // ім'я гілки або "detached:<id>"
  wt: string[]; idx: string[]; flags: string[]; n: number;
}
export const initial = (): GitState => ({ init: false, commits: [], branches: {}, order: [], head: "main", wt: [], idx: [], flags: [], n: 0 });
export interface Out { state: GitState; out: string[]; err?: boolean }

const OK = (state: GitState, ...out: string[]): Out => ({ state, out });
const ERR = (state: GitState, ...out: string[]): Out => ({ state, out, err: true });
const flag = (s: GitState, f: string): GitState => (s.flags.includes(f) ? s : { ...s, flags: [...s.flags, f] });

/** Розбір рядка на слова з лапками: git commit -m "my message" */
export function tokenize(line: string): string[] | null {
  const out: string[] = []; let cur = "", q = "", has = false;
  for (const ch of line.trim()) {
    if (q) { if (ch === q) q = ""; else cur += ch; }
    else if (ch === '"' || ch === "'") { q = ch; has = true; }
    else if (/\s/.test(ch)) { if (cur || has) out.push(cur); cur = ""; has = false; }
    else cur += ch;
  }
  if (q) return null;
  if (cur || has) out.push(cur);
  return out;
}

export const byId = (s: GitState, id: string): Commit | undefined => s.commits.find((c) => c.id === id);
export const headBranch = (s: GitState): string | null => (s.head.startsWith("detached:") ? null : s.head);
export const headId = (s: GitState): string | null => { const b = headBranch(s); return b ? s.branches[b] ?? null : s.head.slice(9); };
export function ancestors(s: GitState, id: string | null): Set<string> {
  const seen = new Set<string>(), st = id ? [id] : [];
  while (st.length) { const x = st.pop() as string; if (seen.has(x)) continue; seen.add(x); st.push(...(byId(s, x)?.parents ?? [])); }
  return seen;
}
export const isAncestor = (s: GitState, a: string, b: string): boolean => ancestors(s, b).has(a);

const mkId = (s: GitState, msg: string, parents: string[]): string => { let id = "", k = 0; do { id = hash(`${s.n}|${msg}|${parents.join(",")}|${k++}`).toString(16).padStart(8, "0").slice(0, 7); } while (byId(s, id)); return id; };
const validName = (n: string): boolean => /^[\w][\w./-]*$/.test(n) && !n.endsWith("/") && !n.includes("..");
const addLane = (s: GitState, lane: string): string[] => (s.order.includes(lane) ? s.order : [...s.order, lane]);

/** Мітки біля коміту для `git log`: (HEAD -> main, feature) */
export function decorate(s: GitState, id: string): string {
  const names = Object.keys(s.branches).filter((b) => s.branches[b] === id), hb = headBranch(s), parts: string[] = [];
  if (hb && s.branches[hb] === id) parts.push(`HEAD -> ${hb}`);
  else if (!hb && headId(s) === id) parts.push("HEAD");
  for (const b of names) if (b !== hb) parts.push(b);
  return parts.length ? ` (${parts.join(", ")})` : "";
}

function resolve(s: GitState, ref: string): string | null {
  const m = /^(.+?)~(\d+)$/.exec(ref);
  if (m) { let id = resolve(s, m[1]); for (let i = 0; i < Number(m[2]) && id; i++) id = byId(s, id)?.parents[0] ?? null; return id; }
  if (ref === "HEAD") return headId(s);
  if (s.branches[ref]) return s.branches[ref];
  const hit = s.commits.filter((c) => c.id.startsWith(ref) && ref.length >= 4);
  return hit.length === 1 ? hit[0].id : null;
}

function doCommit(s: GitState, args: string[]): Out {
  const i = args.indexOf("-m"), msg = i >= 0 ? args[i + 1] : undefined;
  if (msg === undefined || msg === "") return ERR(s, "Aborting commit due to empty commit message. Use: git commit -m \"message\"");
  if (!s.idx.length) return ERR(s, s.wt.length ? "no changes added to commit (use \"git add\" first)" : "nothing to commit, working tree clean");
  const parent = headId(s), parents = parent ? [parent] : [], branch = headBranch(s), lane = branch ?? "(detached)", id = mkId(s, msg, parents), nFiles = s.idx.length;
  let st: GitState = { ...s, commits: [...s.commits, { id, parents, msg, lane }], order: addLane(s, lane), idx: [], n: s.n + 1,
    branches: branch ? { ...s.branches, [branch]: id } : s.branches, head: branch ? s.head : "detached:" + id };
  st = flag(st, "commit");
  if (branch && branch !== st.order[0]) st = flag(st, "branch-commit");
  return OK(st, `[${branch ?? "detached HEAD"}${parent ? "" : " (root-commit)"} ${id}] ${msg}`, ` ${nFiles} file${nFiles === 1 ? "" : "s"} changed`);
}

function doBranch(s: GitState, args: string[]): Out {
  const del = args.find((a) => a === "-d" || a === "-D"), names = args.filter((a) => !a.startsWith("-"));
  if (!names.length) {
    if (del) return ERR(s, "fatal: branch name required");
    const hb = headBranch(s), all = Object.keys(s.branches).sort();
    return OK(s, ...(hb && !all.includes(hb) ? [`* ${hb}`] : []), ...all.map((b) => `${b === hb ? "*" : " "} ${b}`));
  }
  const name = names[0];
  if (del) {
    if (!s.branches[name]) return ERR(s, `error: branch '${name}' not found.`);
    if (headBranch(s) === name) return ERR(s, `error: cannot delete branch '${name}' used by worktree at the current directory`);
    const tip = s.branches[name], hid = headId(s);
    if (del === "-d" && !(hid && isAncestor(s, tip, hid))) return ERR(s, `error: the branch '${name}' is not fully merged.`, `If you are sure you want to delete it, run 'git branch -D ${name}'.`);
    const rest = { ...s.branches }; delete rest[name];
    return OK(flag({ ...s, branches: rest }, "delete"), `Deleted branch ${name} (was ${tip}).`);
  }
  if (!validName(name)) return ERR(s, `fatal: '${name}' is not a valid branch name`);
  if (s.branches[name]) return ERR(s, `fatal: a branch named '${name}' already exists`);
  const hid = headId(s);
  if (!hid) return ERR(s, `fatal: not a valid object name: '${headBranch(s) ?? "HEAD"}'`);
  return OK(flag({ ...s, branches: { ...s.branches, [name]: hid }, order: addLane(s, name) }, "branch"));
}

function doSwitch(s: GitState, cmd: string, args: string[]): Out {
  const create = args.find((a) => a === "-c" || a === "-b"), name = args.filter((a) => !a.startsWith("-"))[0];
  if (!name) return ERR(s, "fatal: missing branch or commit argument");
  if (create) {
    if (!validName(name)) return ERR(s, `fatal: '${name}' is not a valid branch name`);
    if (s.branches[name]) return ERR(s, `fatal: a branch named '${name}' already exists`);
    const hid = headId(s);
    // до першого коміту нова гілка лише змінює ім'я майбутньої гілки
    if (!hid) return OK(flag({ ...s, head: name, order: addLane(s, name) }, "branch"), `Switched to a new branch '${name}'`);
    return OK(flag(flag({ ...s, branches: { ...s.branches, [name]: hid }, order: addLane(s, name), head: name }, "branch"), "switch"), `Switched to a new branch '${name}'`);
  }
  if (s.branches[name] || (!s.commits.length && headBranch(s) === name)) {
    if (headBranch(s) === name) return OK(s, `Already on '${name}'`);
    return OK(flag({ ...s, head: name }, "switch"), `Switched to branch '${name}'`);
  }
  const id = cmd === "checkout" ? resolve(s, name) : null;
  if (id) return OK(flag({ ...s, head: "detached:" + id }, "switch"), `Note: switching to '${name}'.`, `HEAD is now at ${id} ${byId(s, id)?.msg ?? ""}`);
  return ERR(s, cmd === "switch" ? `fatal: invalid reference: ${name}` : `error: pathspec '${name}' did not match any file(s) known to git`);
}

function doMerge(s: GitState, args: string[]): Out {
  const noff = args.includes("--no-ff"), name = args.find((a) => !a.startsWith("-"));
  if (!name) return ERR(s, "fatal: No commit specified and merge.defaultToUpstream not set.");
  const hb = headBranch(s), hid = headId(s), tip = s.branches[name];
  if (!tip) return ERR(s, `merge: ${name} - not something we can merge`);
  if (!hb || !hid) return ERR(s, "fatal: cannot merge into a detached HEAD in this trainer");
  if (hb === name || isAncestor(s, tip, hid)) return OK(s, "Already up to date.");
  if (isAncestor(s, hid, tip) && !noff) return OK(flag({ ...s, branches: { ...s.branches, [hb]: tip } }, "merge"), `Updating ${hid}..${tip}`, "Fast-forward");
  const msg = `Merge branch '${name}'`, id = mkId(s, msg, [hid, tip]);
  const st = flag(flag({ ...s, commits: [...s.commits, { id, parents: [hid, tip], msg, lane: hb }], branches: { ...s.branches, [hb]: id }, n: s.n + 1 }, "merge"), "merge-commit");
  return OK(st, "Merge made by the 'ort' strategy.");
}

function doReset(s: GitState, args: string[]): Out {
  const hard = args.includes("--hard"), soft = args.includes("--soft"), ref = args.find((a) => !a.startsWith("-")) ?? "HEAD", id = resolve(s, ref), hb = headBranch(s);
  if (!id) return ERR(s, `fatal: ambiguous argument '${ref}': unknown revision or path not in the working tree.`);
  if (!hb) return ERR(s, "fatal: cannot reset a detached HEAD in this trainer");
  const rest = hard ? { wt: [], idx: [] } : soft ? {} : { wt: [...new Set([...s.wt, ...s.idx])], idx: [] };
  const st = flag({ ...s, branches: { ...s.branches, [hb]: id }, ...rest }, "reset");
  return OK(st, hard ? `HEAD is now at ${id} ${byId(s, id)?.msg ?? ""}` : "Unstaged changes after reset:");
}

function doLog(s: GitState, args: string[]): Out {
  const hid = headId(s);
  if (!hid) return ERR(s, `fatal: your current branch '${headBranch(s) ?? "main"}' does not have any commits yet`);
  const set = ancestors(s, hid), list = s.commits.filter((c) => set.has(c.id)).reverse(), one = args.includes("--oneline");
  return OK(s, ...(one ? list.map((c) => `${c.id}${decorate(s, c.id)} ${c.msg}`) : list.flatMap((c) => [`commit ${c.id}${decorate(s, c.id)}`, ...(c.parents.length > 1 ? [`Merge: ${c.parents.join(" ")}`] : []), "", `    ${c.msg}`, ""])));
}

function doStatus(s: GitState): Out {
  const hb = headBranch(s), out = [hb ? `On branch ${hb}` : `HEAD detached at ${headId(s)}`];
  if (!headId(s)) out.push("", "No commits yet");
  if (s.idx.length) out.push("", "Changes to be committed:", ...s.idx.map((f) => `\tnew file/modified:   ${f}`));
  if (s.wt.length) out.push("", "Changes not staged for commit:", ...s.wt.map((f) => `\tmodified:   ${f}`));
  if (!s.idx.length && !s.wt.length) out.push(headId(s) ? "nothing to commit, working tree clean" : "nothing to commit (create/copy files and use \"git add\" to track)");
  return OK(s, ...out);
}

export const HELP = [
  "Команди тренажера:", "  git init                      створити репозиторій", "  touch <файл>                  створити або змінити файл",
  "  git status                    стан репозиторію", "  git add <файл> | .            додати зміни в індекс", "  git commit -m \"текст\"         зробити коміт",
  "  git log [--oneline]           історія", "  git branch [ім'я]             список або нова гілка", "  git branch -d <ім'я>          видалити злиту гілку",
  "  git switch [-c] <гілка>       перейти (або створити й перейти)", "  git checkout <гілка|коміт>    те саме, плюс коміт", "  git merge <гілка> [--no-ff]   злити гілку в поточну",
  "  git reset --hard <HEAD~1|id>  відкотити гілку", "  clear                         очистити екран",
];

/** Виконує один рядок; `clear` обробляє інтерфейс */
export function run(s: GitState, line: string): Out {
  const tk = tokenize(line);
  if (tk === null) return ERR(s, "error: unterminated quote");
  if (!tk.length) return OK(s);
  const [cmd, ...a] = tk;
  if (cmd === "help") return OK(s, ...HELP);
  if (cmd === "touch" || cmd === "edit") {
    if (!s.init) return ERR(s, "fatal: not a git repository (or any of the parent directories): .git");
    if (!a.length) return ERR(s, `${cmd}: missing file operand`);
    const bad = a.find((f) => !/^[\w][\w./-]*$/.test(f));
    if (bad) return ERR(s, `${cmd}: invalid file name '${bad}'`);
    return OK({ ...s, wt: [...new Set([...s.wt, ...a.filter((f) => !s.idx.includes(f))])] });
  }
  if (cmd !== "git") return ERR(s, `${cmd}: command not found. Type help to see the commands.`);
  const [sub = "", ...args] = a;
  if (sub === "init") return OK(flag({ ...s, init: true }, "init"), s.init ? "Reinitialized existing Git repository" : "Initialized empty Git repository in .git/");
  if (!s.init) return ERR(s, "fatal: not a git repository (or any of the parent directories): .git");
  switch (sub) {
    case "status": return doStatus(s);
    case "add": {
      if (!args.length) return ERR(s, "Nothing specified, nothing added.");
      const files = args.includes(".") || args.includes("-A") ? s.wt : args, miss = files.find((f) => !s.wt.includes(f) && !s.idx.includes(f));
      if (miss) return ERR(s, `fatal: pathspec '${miss}' did not match any files`);
      return OK({ ...s, idx: [...new Set([...s.idx, ...files])], wt: s.wt.filter((f) => !files.includes(f)) });
    }
    case "commit": return doCommit(s, args);
    case "log": return doLog(s, args);
    case "branch": return doBranch(s, args);
    case "switch": case "checkout": return doSwitch(s, sub, args);
    case "merge": return doMerge(s, args);
    case "reset": return doReset(s, args);
    default: return ERR(s, `git: '${sub}' is not a git command in this trainer. Type help.`);
  }
}

export interface Mission { id: string; flag: string; uk: string; en: string; cmd: string }
export const MISSIONS: readonly Mission[] = [
  { id: "m1", flag: "init", uk: "Створіть репозиторій", en: "Create a repository", cmd: "git init" },
  { id: "m2", flag: "commit", uk: "Зробіть перший коміт: створіть файл, додайте його й закомітьте", en: "Make a first commit: create a file, add it and commit", cmd: "touch a.txt" },
  { id: "m3", flag: "branch", uk: "Створіть гілку feature й перейдіть на неї", en: "Create a feature branch and switch to it", cmd: "git switch -c feature" },
  { id: "m4", flag: "branch-commit", uk: "Зробіть коміт на гілці feature", en: "Make a commit on the feature branch", cmd: "touch b.txt" },
  { id: "m5", flag: "merge", uk: "Поверніться на main і злийте feature", en: "Go back to main and merge feature", cmd: "git switch main" },
  { id: "m6", flag: "merge-commit", uk: "Створіть розходження: коміти в обох гілках, а потім злиття з комітом злиття", en: "Make the branches diverge, then merge with a merge commit", cmd: "git merge feature" },
  { id: "m7", flag: "delete", uk: "Видаліть злиту гілку feature", en: "Delete the merged feature branch", cmd: "git branch -d feature" },
  { id: "m8", flag: "reset", uk: "Відкотіть гілку на коміт назад", en: "Roll the branch back by one commit", cmd: "git reset --hard HEAD~1" },
];
export const missionsDone = (s: GitState): number => MISSIONS.filter((m) => s.flags.includes(m.flag)).length;

/** Розкладка графа: x = порядок створення, y = доріжка гілки, у якій створено коміт */
export function layout(s: GitState): { nodes: { id: string; x: number; y: number; msg: string; merge: boolean }[]; edges: { x1: number; y1: number; x2: number; y2: number }[]; tags: { id: string; names: string[]; head: boolean }[] } {
  const pos = new Map<string, { x: number; y: number }>();
  s.commits.forEach((c, i) => pos.set(c.id, { x: i, y: Math.max(0, s.order.indexOf(c.lane)) }));
  const nodes = s.commits.map((c) => ({ id: c.id, ...(pos.get(c.id) as { x: number; y: number }), msg: c.msg, merge: c.parents.length > 1 }));
  const edges = s.commits.flatMap((c) => c.parents.map((p) => { const a = pos.get(p) as { x: number; y: number }, b = pos.get(c.id) as { x: number; y: number }; return { x1: a.x, y1: a.y, x2: b.x, y2: b.y }; }));
  const hid = headId(s), tags = s.commits.map((c) => ({ id: c.id, names: Object.keys(s.branches).filter((b) => s.branches[b] === c.id), head: hid === c.id })).filter((t) => t.names.length || t.head);
  return { nodes, edges, tags };
}
