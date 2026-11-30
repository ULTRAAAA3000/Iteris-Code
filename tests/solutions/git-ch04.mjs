// Еталонні рішення завдань Git, глава 04 (id завдання -> повний скрипт). У сайт не потрапляють
const sh = (s) => s.raw.join("").replace(/\\\$\{/g, "${").replace(/\\`/g, "`");

export const SOLUTIONS_04 = {
  "git-branch-pointer": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Перший"

cat .git/HEAD
git branch feature
echo 2 >> f.txt && git commit -q -am "Другий"
[ "$(git rev-parse main)" != "$(git rev-parse feature)" ] && echo "feature відстала"
git log -1 --format=%s feature
`,
  "git-switch-create": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"

git switch -q -c feature
echo 2 > g.txt && git add g.txt && git commit -q -m "Функція"
git branch --show-current
git switch -q main
git branch --show-current
ls
`,
  "git-branch-cleanup": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Старт"
git branch done
git switch -q -c wip
echo 2 > g.txt && git add g.txt && git commit -q -m "Незлита робота"
git switch -q main

git branch --format='%(refname:short)' --merged
echo "---"
git branch --format='%(refname:short)' --no-merged
git branch -d done > /dev/null
git branch --format='%(refname:short)'
`,
  "git-detached-rescue": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
for i in 1 2 3; do echo "$i" > f.txt; git add f.txt; git commit -q -m "Крок $i"; done

git switch -q --detach HEAD~2
cat f.txt
git branch --show-current | wc -l
echo 9 > g.txt && git add g.txt && git commit -q -m "Експеримент"
git switch -q -c rescue
git switch -q main
git log -1 --format=%s rescue
`,
  "git-fast-forward": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo 2 > g.txt && git add g.txt && git commit -q -m "Функція"

git switch -q main
git merge -q feature
git log --format=%s
git rev-list --merges --count HEAD
`,
  "git-merge-commit": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo 2 > g.txt && git add g.txt && git commit -q -m "Функція"
git switch -q main
echo 3 > h.txt && git add h.txt && git commit -q -m "Зміна в main"

git merge -q -m "Злий feature" feature
git rev-list --parents -1 HEAD | wc -w
git rev-list --merges --count HEAD
git log --first-parent --format=%s
`,
  "git-conflict-detect": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "привіт" > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo "привіт із feature" > f.txt && git commit -q -am "feature"
git switch -q main
echo "привіт із main" > f.txt && git commit -q -am "main"

git merge feature > /dev/null || true
git status --short
git diff --name-only --diff-filter=U
grep -c '^<<<<<<<' f.txt
`,
  "git-conflict-resolve": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "привіт" > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo "привіт із feature" > f.txt && git commit -q -am "feature"
git switch -q main
echo "привіт із main" > f.txt && git commit -q -am "main"

git merge feature > /dev/null || true
printf 'привіт із main\nпривіт із feature\n' > f.txt
git add f.txt
git commit -q --no-edit
git rev-list --merges --count HEAD
cat f.txt
grep -c '^<<<<<<<' f.txt || true
`,
  "git-range-compare": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo 2 > a.txt && git add a.txt && git commit -q -m "feature: крок 1"
echo 3 > b.txt && git add b.txt && git commit -q -m "feature: крок 2"
git switch -q main
echo 4 > c.txt && git add c.txt && git commit -q -m "main: крок"

git log --format=%s main..feature
echo "---"
git rev-list --left-right --count main...feature | tr '\t' ' '
`,
  "git-worktree": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
main_dir=$(pwd)

wt=$(mktemp -d)/hotfix
git worktree add -q "$wt" -b fix-login
cd "$wt"
echo fix > fix.txt && git add fix.txt && git commit -q -m "Виправ вхід"
cd "$main_dir"
git log -1 --format=%s fix-login
git worktree list | wc -l
`,
  "git-rerere": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "привіт" > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo "A" > f.txt && git commit -q -am "feature"
git switch -q main
echo "B" > f.txt && git commit -q -am "main"

git config rerere.enabled true
git merge feature > /dev/null 2>&1 || true
printf 'A і B\n' > f.txt
git add f.txt
git commit -q --no-edit
git reset -q --hard HEAD~1
git merge feature > /dev/null 2>&1 || true
cat f.txt
grep -c '^<<<<<<<' f.txt || true
`,
};
