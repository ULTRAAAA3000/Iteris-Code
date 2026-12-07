// «Git-тренажёр»: модель git (чиста логіка).
import assert from "node:assert/strict";
import * as G from "../src/git-logic.ts";
const t = (n, f) => { f(); console.log("ok  -", n); };
const play = (lines, s = G.initial()) => { let last; for (const l of lines) { last = G.run(s, l); s = last.state; } return { s, last }; };
const base = ["git init", "touch a.txt", "git add .", 'git commit -m "first"'];

t("tokenize: лапки, порожній рядок у лапках, незакриті лапки", () => {
  assert.deepEqual(G.tokenize('git commit -m "two words"'), ["git", "commit", "-m", "two words"]);
  assert.deepEqual(G.tokenize("git commit -m ''"), ["git", "commit", "-m", ""]);
  assert.equal(G.tokenize('git commit -m "oops'), null);
});
t("без init команди git дають fatal", () => { const r = G.run(G.initial(), "git status"); assert.ok(r.err); assert.match(r.out[0], /not a git repository/); });
t("init, файл, add, commit: перший коміт root-commit, гілка main", () => {
  const { s, last } = play(base);
  assert.equal(s.commits.length, 1); assert.equal(s.branches.main, s.commits[0].id); assert.match(last.out[0], /root-commit/);
  assert.ok(s.flags.includes("init") && s.flags.includes("commit")); assert.deepEqual([s.wt, s.idx], [[], []]);
});
t("commit без індексу й без повідомлення", () => {
  const { s } = play(["git init", "touch a.txt"]);
  assert.match(G.run(s, 'git commit -m "x"').out[0], /no changes added/);
  assert.match(G.run(play(base).s, 'git commit -m "x"').out[0], /nothing to commit/);
  assert.ok(G.run(play(["git init", "touch a", "git add ."]).s, "git commit").err);
});
t("add: неіснуючий файл і порожній виклик", () => {
  const { s } = play(["git init"]);
  assert.match(G.run(s, "git add nope.txt").out[0], /did not match/); assert.match(G.run(s, "git add").out[0], /Nothing specified/);
});
t("status показує гілку, індекс і незакомічене", () => {
  const { s } = play(["git init", "touch a.txt", "touch b.txt", "git add a.txt"]);
  const o = G.run(s, "git status").out.join("\n");
  assert.match(o, /On branch main/); assert.match(o, /No commits yet/); assert.match(o, /to be committed[\s\S]*a\.txt/); assert.match(o, /not staged[\s\S]*b\.txt/);
});
t("гілка: створення, дублікат, перемикання, коміт у гілці", () => {
  let { s } = play([...base, "git switch -c feature", "touch b.txt", "git add .", 'git commit -m "feat"']);
  assert.equal(G.headBranch(s), "feature"); assert.notEqual(s.branches.feature, s.branches.main); assert.ok(s.flags.includes("branch-commit"));
  assert.match(G.run(s, "git branch feature").out[0], /already exists/);
  ({ s } = play(["git switch main"], s)); assert.equal(G.headBranch(s), "main");
  assert.match(G.run(s, "git switch nope").out[0], /invalid reference/);
});
t("merge fast-forward: main зсувається на кінець feature без нового коміту", () => {
  const { s, last } = play([...base, "git switch -c feature", "touch b.txt", "git add .", 'git commit -m "feat"', "git switch main", "git merge feature"]);
  assert.equal(s.branches.main, s.branches.feature); assert.equal(s.commits.length, 2); assert.equal(last.out[1], "Fast-forward"); assert.ok(s.flags.includes("merge") && !s.flags.includes("merge-commit"));
});
t("merge з розходженням створює коміт злиття з двома батьками", () => {
  const { s } = play([...base, "git switch -c feature", "touch b.txt", "git add .", 'git commit -m "feat"', "git switch main", "touch c.txt", "git add .", 'git commit -m "main work"', "git merge feature"]);
  const m = G.byId(s, s.branches.main); assert.equal(m.parents.length, 2); assert.equal(m.msg, "Merge branch 'feature'"); assert.ok(s.flags.includes("merge-commit"));
});
t("merge: вже актуально, --no-ff, неіснуюча гілка", () => {
  let { s } = play([...base, "git branch dev"]); assert.equal(G.run(s, "git merge dev").out[0], "Already up to date.");
  ({ s } = play(["git switch dev", "touch d.txt", "git add .", 'git commit -m "d"', "git switch main", "git merge --no-ff dev"], s)); assert.equal(G.byId(s, s.branches.main).parents.length, 2);
  assert.match(G.run(s, "git merge zzz").out[0], /not something we can merge/);
});
t("branch -d: заборона для незлитої й поточної, дозвіл для злитої, -D примусово", () => {
  let { s } = play([...base, "git switch -c feature", "touch b.txt", "git add .", 'git commit -m "feat"', "git switch main"]);
  assert.match(G.run(s, "git branch -d feature").out[0], /not fully merged/);
  assert.match(G.run(s, "git branch -D feature").out[0], /Deleted branch feature/);
  ({ s } = play(["git merge feature", "git branch -d feature"], s)); assert.ok(s.flags.includes("delete")); assert.ok(!s.branches.feature);
  assert.match(G.run(s, "git branch -d main").out[0], /cannot delete branch/);
});
t("reset --hard HEAD~1 відкочує гілку й чистить зміни", () => {
  const { s } = play([...base, "touch b.txt", "git add .", 'git commit -m "second"', "touch c.txt", "git reset --hard HEAD~1"]);
  assert.equal(s.branches.main, s.commits[0].id); assert.deepEqual(s.wt, []); assert.ok(s.flags.includes("reset"));
  assert.ok(G.run(s, "git reset --hard nonsense").err);
});
t("log --oneline: нові коміти зверху, мітки HEAD -> main", () => {
  const { s } = play([...base, "touch b.txt", "git add .", 'git commit -m "second"', "git branch dev"]);
  const o = G.run(s, "git log --oneline").out; assert.equal(o.length, 2); assert.match(o[0], /\(HEAD -> main, dev\) second$/); assert.match(o[1], /first$/);
  assert.ok(G.run(play(["git init"]).s, "git log").err);
});
t("checkout коміту дає detached HEAD; id унікальні", () => {
  const { s } = play([...base, "touch b.txt", "git add .", 'git commit -m "second"']);
  assert.equal(new Set(s.commits.map((c) => c.id)).size, 2);
  const r = G.run(s, `git checkout ${s.commits[0].id}`); assert.equal(G.headBranch(r.state), null); assert.equal(G.headId(r.state), s.commits[0].id);
});
t("невідомі команди й help", () => { assert.match(G.run(G.initial(), "ls").out[0], /command not found/); assert.ok(G.run(G.run(G.initial(), "git init").state, "git rebase").err); assert.ok(G.run(G.initial(), "help").out.length > 8); });
t("місії: усі 8 проходяться послідовністю команд; прогрес рахується", () => {
  const { s } = play([...base, "git switch -c feature", "touch b.txt", "git add .", 'git commit -m "feat"', "git switch main", "git merge feature",
    "touch c.txt", "git add .", 'git commit -m "m1"', "git switch feature", "touch d.txt", "git add .", 'git commit -m "f2"', "git switch main", "git merge feature", "git branch -d feature", "git reset --hard HEAD~1"]);
  assert.equal(G.missionsDone(s), G.MISSIONS.length);
});
t("layout: кількість вузлів і ребер, доріжки гілок, мітки", () => {
  const { s } = play([...base, "git switch -c feature", "touch b.txt", "git add .", 'git commit -m "feat"']);
  const L = G.layout(s); assert.equal(L.nodes.length, 2); assert.equal(L.edges.length, 1); assert.deepEqual(L.nodes.map((n) => n.y), [0, 1]);
  assert.ok(L.tags.some((x) => x.head && x.names.includes("feature")));
});
