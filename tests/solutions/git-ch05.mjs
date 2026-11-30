// Еталонні рішення завдань Git, глава 05 (id завдання -> повний скрипт). У сайт не потрапляють
const sh = (s) => s.raw.join("").replace(/\\\$\{/g, "${").replace(/\\`/g, "`");

export const SOLUTIONS_05 = {
  "git-remote-first-push": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
echo 1 > f.txt && git add f.txt && git commit -q -m "Перший"

git remote add origin "$srv/origin.git"
git push -q -u origin main
git remote
git branch -r --format='%(refname:short)'
git log -1 --format=%s origin/main
`,
  "git-clone-project": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
echo 1 > f.txt && git add f.txt && git commit -q -m "Перший"
git push -q "$srv/origin.git" main

copy=$(mktemp -d)/проєкт
git clone -q "$srv/origin.git" "$copy"
git -C "$copy" remote
git -C "$copy" log --format=%s
git -C "$copy" config --get branch.main.remote
`,
  "git-fetch-review": sh`#!/usr/bin/env bash
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
git config pull.rebase false
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git clone -q "$srv/origin.git" "$work/bohdan"
git -C "$work/bohdan" config user.name "Богдан"
git -C "$work/bohdan" config user.email "bohdan@example.com"
echo 2 > "$work/bohdan/b.txt"
git -C "$work/bohdan" add b.txt
git -C "$work/bohdan" commit -q -m "Від Богдана"
git -C "$work/bohdan" push -q origin main

git fetch -q
git log --format=%s main..origin/main
git rev-list --count HEAD..@{u}
git log -1 --format=%s
`,
  "git-pull-merge": sh`#!/usr/bin/env bash
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
git config pull.rebase false
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git clone -q "$srv/origin.git" "$work/bohdan"
git -C "$work/bohdan" config user.name "Богдан"
git -C "$work/bohdan" config user.email "bohdan@example.com"
echo 2 > "$work/bohdan/b.txt"
git -C "$work/bohdan" add b.txt
git -C "$work/bohdan" commit -q -m "Від Богдана"
git -C "$work/bohdan" push -q origin main
echo 3 > o.txt && git add o.txt && git commit -q -m "Від Олени"

git pull -q --no-edit
git rev-list --merges --count HEAD
git log --no-merges --format=%s | sort
git status --short | wc -l
`,
  "git-push-upstream": sh`#!/usr/bin/env bash
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
git config pull.rebase false
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main

git switch -q -c feature
echo 2 > g.txt && git add g.txt && git commit -q -m "Функція"
git push -q -u origin feature
git rev-parse --abbrev-ref @{u}
git log --format=%s @{u}..HEAD | wc -l
echo 3 > h.txt && git add h.txt && git commit -q -m "Ще один"
git log --format=%s @{u}..HEAD
`,
  "git-push-rejected": sh`#!/usr/bin/env bash
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
git config pull.rebase false
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git clone -q "$srv/origin.git" "$work/bohdan"
git -C "$work/bohdan" config user.name "Богдан"
git -C "$work/bohdan" config user.email "bohdan@example.com"
echo 2 > "$work/bohdan/b.txt"
git -C "$work/bohdan" add b.txt
git -C "$work/bohdan" commit -q -m "Від Богдана"
git -C "$work/bohdan" push -q origin main
echo 3 > o.txt && git add o.txt && git commit -q -m "Від Олени"

git push -q origin main 2> /dev/null || echo "push відхилено"
git pull -q --no-edit
git push -q origin main
git --git-dir="$srv/origin.git" log --no-merges --format=%s main | sort
`,
  "git-force-lease": sh`#!/usr/bin/env bash
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
git config pull.rebase false
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git switch -q -c feature
echo 2 > g.txt && git add g.txt && git commit -q -m "Функція (чернетка)"
git push -q -u origin feature

git commit -q --amend -m "Функція"
git push -q origin feature 2> /dev/null || echo "звичайний push відхилено"
git push -q --force-with-lease origin feature
git --git-dir="$srv/origin.git" log -1 --format=%s feature
`,
  "git-upstream-remote": sh`#!/usr/bin/env bash
base=$(mktemp -d)
git init -q --bare -b main "$base/upstream.git"
seed=$(mktemp -d)
git clone -q "$base/upstream.git" "$seed/s" 2> /dev/null
git -C "$seed/s" config user.name "Автор"
git -C "$seed/s" config user.email "author@example.com"
echo 1 > "$seed/s/f.txt" && git -C "$seed/s" add f.txt && git -C "$seed/s" commit -q -m "Перший"
git -C "$seed/s" push -q origin main
git clone -q --bare "$base/upstream.git" "$base/origin.git"
work=$(mktemp -d)
git clone -q "$base/origin.git" "$work/my"
echo 2 > "$seed/s/g.txt" && git -C "$seed/s" add g.txt && git -C "$seed/s" commit -q -m "Новий в оригіналі"
git -C "$seed/s" push -q origin main

cd "$work/my"
git remote add upstream "$base/upstream.git"
git fetch -q upstream
git merge -q --ff-only upstream/main
git push -q origin main
git log --format=%s
git --git-dir="$base/origin.git" log -1 --format=%s main
`,
};
