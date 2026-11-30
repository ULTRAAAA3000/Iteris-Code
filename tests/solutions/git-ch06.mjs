// Еталонні рішення завдань Git, глава 06 (id завдання -> повний скрипт). У сайт не потрапляють
const sh = (s) => s.raw.join("").replace(/\\\$\{/g, "${").replace(/\\`/g, "`");

export const SOLUTIONS_06 = {
  "git-restore-source": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "стабільно" > a.txt && echo "версія 1" > doc.txt && git add . && git commit -q -m "Версія 1"
echo "версія 2" > doc.txt && git commit -q -am "Версія 2"
echo "версія 3" > doc.txt && git commit -q -am "Версія 3"
echo "експеримент" > a.txt

git restore a.txt
git restore --source=HEAD~2 doc.txt
cat a.txt
cat doc.txt
git status --short | wc -l
`,
  "git-reset-modes": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > a.txt && git add a.txt && git commit -q -m "Перший"
echo 2 > b.txt && git add b.txt && git commit -q -m "Другий"
echo 3 > c.txt && git add c.txt && git commit -q -m "Третій"

git reset -q --soft HEAD~1
git status --short
git commit -q -m "Третій знову"
git reset -q --mixed HEAD~1
git status --short
git add c.txt
git commit -q -m "Третій"
git reset -q --hard HEAD~1
ls
git log --format=%s
`,
  "git-revert-pushed": sh`#!/usr/bin/env bash
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
git config pull.rebase false
echo "добре" > f.txt && git add f.txt && git commit -q -m "Робочий стан"
echo "поломка" >> f.txt && git commit -q -am "Хибна зміна"
git push -q -u origin main

git revert --no-edit HEAD > /dev/null
git push -q origin main
git --git-dir="$srv/origin.git" log --format=%s main | wc -l
cat f.txt
git log -1 --format=%s | cut -c1-6
`,
  "git-amend-fix": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > a.txt && git add a.txt && git commit -q -m "Допис фічі"
echo 2 > b.txt && git add b.txt

git commit -q --amend -m "Додай a.txt і b.txt"
git log --format=%s
git rev-list --count HEAD
git show --name-only --format= HEAD
`,
  "git-clean-safe": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && echo "*.log" > .gitignore && git add . && git commit -q -m "Старт"
echo "чернетка" > draft.txt
mkdir tmp && echo 1 > tmp/out.o
echo "лог" > run.log

git clean -nd
git clean -fdq
ls
`,
  "git-reflog-recover": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
for i in 1 2 3; do echo "$i" > f.txt; git add f.txt; git commit -q -m "Крок $i"; done

git reset -q --hard HEAD~2
git log --format=%s
git reset -q --hard HEAD@{1}
git log --format=%s
`,
  "git-remove-secret": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > app.txt && git add app.txt && git commit -q -m "Додай програму"
echo "ключ=abc123" > secret.env && git add secret.env && git commit -q -m "Додай конфіг"
echo 2 >> app.txt && git commit -q -am "Оновлення"

git log -S'abc123' --all --format=%s | wc -l
export FILTER_BRANCH_SQUELCH_WARNING=1
git filter-branch -f --index-filter 'git rm -q --cached --ignore-unmatch secret.env' -- --all > /dev/null 2>&1
git update-ref -d refs/original/refs/heads/main
git log -S'abc123' --all --format=%s | wc -l
git log --format=%s | wc -l
`,
  "git-fsck-recover": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Перший"
echo 2 > g.txt && git add g.txt && git commit -q -m "Цінний коміт"

git reset -q --hard HEAD~1
git reflog expire --expire=now --all
hash=$(git fsck --no-reflogs 2> /dev/null | awk '/dangling commit/ {print $3}')
git branch recovered "$hash"
git log -1 --format=%s recovered
git branch --format='%(refname:short)'
`,
  "git-disaster-recovery": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
echo 2 > g.txt && git add g.txt && git commit -q -m "Функція (помилково в main)"

git branch feature
git reset -q --hard HEAD~1
git switch -q feature
git log --format=%s main
git log --format=%s feature
git switch -q main
git branch -D feature > /dev/null
git branch feature "$(git rev-parse HEAD@{1})"
git log -1 --format=%s feature
`,
};
