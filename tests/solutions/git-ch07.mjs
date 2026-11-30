// Еталонні рішення завдань Git, глава 07 (id завдання -> повний скрипт). У сайт не потрапляють
const sh = (s) => s.raw.join("").replace(/\\\$\{/g, "${").replace(/\\`/g, "`");

export const SOLUTIONS_07 = {
  "git-stash-cycle": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "стабільно" > f.txt && git add f.txt && git commit -q -m "Старт"
echo "чернетка функції" >> f.txt
echo "новий" > new.txt

git stash push -q -u -m "чернетка"
git status --short | wc -l
cat f.txt
git stash pop -q
cat f.txt
ls
git stash list | wc -l
`,
  "git-tag-release": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Реліз"

git tag -a v1.0 -m "Реліз 1.0"
echo 2 > g.txt && git add g.txt && git commit -q -m "Після релізу"
echo 3 > h.txt && git add h.txt && git commit -q -m "Ще один"
git cat-file -t v1.0
git tag
git describe | sed 's/-g[0-9a-f]*$//'
`,
  "git-cherry-pick-fix": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git branch release
echo 2 > a.txt && git add a.txt && git commit -q -m "Нова функція"
echo 3 > fix.txt && git add fix.txt && git commit -q -m "Виправ помилку"

fix=$(git log --format=%H --grep='Виправ помилку')
git switch -q release
git cherry-pick -x "$fix" > /dev/null
git log --format=%s
ls
git log -1 --format=%b | grep -c 'cherry picked from commit'
`,
  "git-bisect-manual": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
for i in 1 2 3 4 5 6 7 8; do
  echo "$i" > f.txt
  [ "$i" -ge 5 ] && echo bug > bug.txt
  git add -A
  git commit -q -m "Коміт $i"
done

git bisect start HEAD HEAD~7 > /dev/null
for step in 1 2 3 4 5; do
  if [ -f bug.txt ]; then out=$(git bisect bad); else out=$(git bisect good); fi
  case "$out" in *"first bad commit"*) break ;; esac
done
git log -1 --format=%s refs/bisect/bad
git bisect reset > /dev/null 2>&1
git branch --show-current
`,
  "git-rebase-main": sh`#!/usr/bin/env bash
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

git switch -q feature
git rebase -q main
git log --format=%s
git rev-list --merges --count HEAD
git switch -q main
git merge --ff-only -q feature
git log --format=%s
`,
  "git-rebase-conflict": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "привіт" > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo "з feature" > f.txt && git commit -q -am "Зміна у feature"
git switch -q main
echo "з main" > f.txt && git commit -q -am "Зміна у main"

git switch -q feature
git rebase main > /dev/null 2>&1 || true
git status --short
printf 'з main і з feature\n' > f.txt
git add f.txt
GIT_EDITOR=true git rebase --continue > /dev/null 2>&1
git log --format=%s
cat f.txt
`,
  "git-rebase-interactive": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 0 > f.txt && git add f.txt && git commit -q -m "Основа"
echo 1 > a.txt && git add a.txt && git commit -q -m "Функція: початок"
echo 2 > b.txt && git add b.txt && git commit -q -m "WIP"
echo 3 > c.txt && git add c.txt && git commit -q -m "Ще правка"

GIT_SEQUENCE_EDITOR="sed -i '2,3s/^pick/squash/'" GIT_EDITOR=true git rebase -q -i HEAD~3 > /dev/null
git log --format=%s
ls
`,
  "git-autosquash": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 0 > f.txt && git add f.txt && git commit -q -m "Основа"
echo 1 > a.txt && git add a.txt && git commit -q -m "Функція A"
echo 2 > b.txt && git add b.txt && git commit -q -m "Функція B"

echo "виправлено" > a.txt
git add a.txt
git commit -q --fixup=HEAD~1
GIT_SEQUENCE_EDITOR=true git rebase -q -i --autosquash HEAD~3
git log --format=%s
cat a.txt
`,
  "git-rebase-onto": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 0 > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature-a
echo 1 > a.txt && git add a.txt && git commit -q -m "A: крок"
git switch -q -c feature-b
echo 2 > b.txt && git add b.txt && git commit -q -m "B: крок"
git switch -q main

git rebase -q --onto main feature-a feature-b
git log --format=%s main..feature-b
git log --format=%s feature-b
`,
  "git-bisect-run": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
for i in 1 2 3 4 5 6 7 8; do
  echo "$i" > f.txt
  [ "$i" -ge 5 ] && echo bug > bug.txt
  git add -A
  git commit -q -m "Коміт $i"
done
git rm -q bug.txt && git commit -q -m "Видали bug.txt"
git branch base-main

git bisect start HEAD~1 HEAD~8 > /dev/null
git bisect run test ! -f bug.txt > /dev/null
git log -1 --format=%s refs/bisect/bad
git bisect reset > /dev/null 2>&1
git switch -q -c feature
echo 1 > a.txt && git add a.txt && git commit -q -m "Крок 1"
echo 2 > b.txt && git add b.txt && git commit -q -m "Крок 2"
git rebase -q -x 'test -f f.txt' main > /dev/null && echo ok
`,
};
