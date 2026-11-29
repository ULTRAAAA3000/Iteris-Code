// Еталонні рішення завдань Git, глава 03 (id завдання -> повний скрипт). У сайт не потрапляють
const sh = (s) => s.raw.join("").replace(/\\\$\{/g, "${").replace(/\\`/g, "`");

export const SOLUTIONS_03 = {
  "git-three-areas": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo v1 > a.txt && git add a.txt && git commit -q -m "Старт"

echo v2 > a.txt
git add a.txt
echo v3 > a.txt
git status --short
git commit -q -m "Зафіксуй v2"
git show HEAD:a.txt
cat a.txt
`,
  "git-add-select": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo a > a.txt && git add a.txt && git commit -q -m "Старт"
echo a2 >> a.txt
echo new > new.txt

git add -u
git status --short
git add -A
git status --short
`,
  "git-unstage-file": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo a > a.txt && git add a.txt && git commit -q -m "Старт"
echo a2 >> a.txt
echo debug > debug.log
git add .

git restore --staged debug.log
git status --short
cat debug.log
`,
  "git-ignore-rules": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > app.log && echo 2 > keep.log && echo 3 > cache.tmp && echo 4 > main.sh
mkdir build && echo 5 > build/out.js

printf '*.log\n!keep.log\n*.tmp\nbuild/\n' > .gitignore
git status --short
git check-ignore app.log
`,
  "git-rm-mv": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
printf 'один\nдва\nтри\nчотири\n' > a.txt
printf 'Земля\nМісяць\nСонце\nЗорі\n' > b.txt
printf 'ключ=1\n' > secret.env
git add . && git commit -q -m "Старт"

git rm -q a.txt
git mv b.txt c.txt
git rm -q --cached secret.env
git status --short
ls secret.env
`,
  "git-add-patch": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
seq 1 20 > f.txt && git add f.txt && git commit -q -m "Старт"
sed -i '2s/.*/ДВА/' f.txt
sed -i '19s/.*/ДЕВЯТНАДЦЯТЬ/' f.txt

printf 'y\nn\n' | git add -p f.txt > /dev/null
git commit -q -m "Виправ другий рядок"
git log -1 --format=%s
git diff --name-only
git diff | grep -c '^+[^+]'
`,
  "git-ls-files": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo '*.log' > .gitignore
mkdir src && echo a > a.txt && echo b > src/b.txt
git add . && git commit -q -m "Старт"
echo n > n.txt && echo x > x.log

git ls-files
echo "---"
git ls-files --others --exclude-standard
`,
};
