// Еталонні рішення завдань Git, глава 02 (id завдання -> повний скрипт). У сайт не потрапляють
const sh = (s) => s.raw.join("").replace(/\\\$\{/g, "${").replace(/\\`/g, "`");

export const SOLUTIONS_02 = {
  "git-log-filter": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Додай README"
git -c user.name="Богдан" -c user.email="b@example.com" commit -q --allow-empty -m "Додай функцію"
echo 2 > f.txt && git commit -q -am "Виправ помилку"
git -c user.name="Богдан" -c user.email="b@example.com" commit -q --allow-empty -m "Онови документацію"

git log -2 --format=%s
echo "---"
git log --author=Богдан --format=%s
`,
  "git-log-graph": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo base > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo feat > g.txt && git add g.txt && git commit -q -m "Функція"
git switch -q main
echo fix > h.txt && git add h.txt && git commit -q -m "Виправлення"
git merge -q --no-ff -m "Злиття feature" feature

git log --graph --format=%s
git rev-list --count HEAD
git rev-list --merges --count HEAD
`,
  "git-show-version": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "версія 1" > doc.txt && git add doc.txt && git commit -q -m "Перша версія"
echo "версія 2" > doc.txt && git commit -q -am "Друга версія"
echo "версія 3" > doc.txt && git commit -q -am "Третя версія"

git show HEAD~1:doc.txt
git show -s --format=%s
`,
  "git-diff-forms": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo a > a.txt && echo b > b.txt && git add . && git commit -q -m "Старт"
echo a2 >> a.txt
echo b2 >> b.txt && git add b.txt

echo "не в індексі:"
git diff --name-only
echo "в індексі:"
git diff --staged --name-only
`,
  "git-revisions": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
for i in 1 2 3 4 5; do echo "$i" > f.txt; git add f.txt; git commit -q -m "Крок $i"; done

git log -1 --format=%s HEAD~2
git log -1 --format=%s HEAD~4
git log --format=%s HEAD~2..HEAD
`,
  "git-history-search": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo login > a.txt && git add a.txt && git commit -q -m "feat: вхід"
echo 2 >> a.txt && git commit -q -am "fix: пароль"
echo "secret=1" > cfg.txt && git add cfg.txt && git commit -q -m "Додай ключ"
echo search >> a.txt && git commit -q -am "feat: пошук"
echo 3 >> a.txt && git commit -q -am "fix: кнопка"
: > cfg.txt && git commit -q -am "Прибери ключ"

git log --grep='fix' --format=%s
echo "---"
git log -S'secret=1' --format=%s
`,
  "git-blame-line": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
printf 'один\nдва\n' > f.txt && git add f.txt && git commit -q -m "Додай два рядки"
printf 'один\nдва\nтри\n' > f.txt
git -c user.name="Богдан" -c user.email="b@example.com" commit -q -am "Допиши третій рядок"

git blame -L 3,3 --porcelain f.txt | grep -E '^(author|summary) '
`,
  "git-object-types": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
mkdir src && echo "код" > src/app.sh && echo "# Проєкт" > README.md
git add . && git commit -q -m "Проєкт"

git cat-file -t HEAD
git cat-file -t 'HEAD^{tree}'
git cat-file -t HEAD:README.md
git ls-tree HEAD | wc -l
`,
};
